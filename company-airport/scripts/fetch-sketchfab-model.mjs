// Downloads a Sketchfab model into public/models/ as a single binary .glb.
//
// Sketchfab's `GET /v3/models/{uid}/download` endpoint is auth-gated even for models
// whose metadata says `isDownloadable: true` — an unauthenticated request returns
// 401 "Authentication credentials were not provided." So this script needs a personal
// API token, which is per-account and must never be committed:
//
//   SKETCHFAB_API_TOKEN=... npm run models:fetch -- <model-uid-or-url> <output-name>
//
// The token lives at https://sketchfab.com/settings/password (field "API Token").
//
// The download endpoint hands back short-lived (~1h) signed S3 URLs keyed by format.
// `glb` is preferred when the model offers it; otherwise the `gltf` archive is a zip
// of scene.gltf + scene.bin + textures/, which we convert to a single .glb via
// @gltf-transform/cli (already a dependency of the compress step) so the runtime only
// ever fetches one file — matching how every other asset in public/models/ ships.
//
// Output is NOT compressed here. Run `node scripts/compress-glb-assets.mjs` (or the
// full `npm run models:generate`) afterwards to Meshopt-compress it in place, so
// third-party assets go through the same pipeline as the generated ones.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MODELS_DIR = join(__dirname, '..', 'public', 'models');

const [rawTarget, rawName] = process.argv.slice(2);
const token = process.env.SKETCHFAB_API_TOKEN;

if (!token) {
  console.error(
    'Missing SKETCHFAB_API_TOKEN.\n' +
      'Get one at https://sketchfab.com/settings/password (field "API Token"), then:\n' +
      '  SKETCHFAB_API_TOKEN=xxx npm run models:fetch -- <model-uid-or-url> <output-name>',
  );
  process.exit(1);
}
if (!rawTarget || !rawName) {
  console.error('Usage: SKETCHFAB_API_TOKEN=xxx npm run models:fetch -- <model-uid-or-url> <output-name>');
  process.exit(1);
}

// Accept either a bare 32-char uid or a full sketchfab.com model URL (the uid is the
// trailing hex segment of the slug).
const uidMatch = rawTarget.match(/([0-9a-f]{32})/i);
if (!uidMatch) {
  console.error(`Could not find a 32-character model uid in "${rawTarget}".`);
  process.exit(1);
}
const uid = uidMatch[1];
const outName = rawName.replace(/\.glb$/i, '');
const outPath = join(MODELS_DIR, `${outName}.glb`);

const authHeaders = { Authorization: `Token ${token}` };

async function getJson(url) {
  const response = await fetch(url, { headers: authHeaders });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${url} responded ${response.status}: ${body.slice(0, 300)}`);
  }
  return response.json();
}

const meta = await getJson(`https://api.sketchfab.com/v3/models/${uid}`);
console.log(`Model: "${meta.name}" by ${meta.user?.username} — license: ${meta.license?.label}`);
if (!meta.isDownloadable) {
  console.error('This model is not marked downloadable by its author.');
  process.exit(1);
}

// Signed URLs here expire quickly — fetch and consume them in the same run.
const download = await getJson(`https://api.sketchfab.com/v3/models/${uid}/download`);
const chosen = download.glb ?? download.gltf;
if (!chosen?.url) {
  console.error(`No glb/gltf download available. Formats offered: ${Object.keys(download).join(', ') || '(none)'}`);
  process.exit(1);
}
const isArchive = !download.glb;

const archiveResponse = await fetch(chosen.url);
if (!archiveResponse.ok) throw new Error(`Asset download responded ${archiveResponse.status}`);
const bytes = Buffer.from(await archiveResponse.arrayBuffer());

mkdirSync(MODELS_DIR, { recursive: true });

if (!isArchive) {
  writeFileSync(outPath, bytes);
} else {
  const work = mkdtempSync(join(tmpdir(), 'sketchfab-'));
  try {
    const zipPath = join(work, 'model.zip');
    writeFileSync(zipPath, bytes);
    execFileSync('unzip', ['-q', '-o', zipPath, '-d', work], { stdio: 'inherit' });

    // Walk the extracted tree — Sketchfab archives sometimes nest the scene one
    // directory deep rather than putting scene.gltf at the archive root.
    const found = [];
    const walk = (dir) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (['.gltf', '.glb'].includes(extname(entry.name).toLowerCase())) found.push(full);
      }
    };
    walk(work);
    if (found.length === 0) throw new Error('Archive contained no .gltf or .glb file.');
    const source = found.find((f) => f.toLowerCase().endsWith('.glb')) ?? found[0];

    // `copy` rewrites to whatever the output extension implies, inlining scene.bin and
    // textures into one binary .glb (same extension-drives-format rule as the meshopt step).
    execFileSync('npx', ['--yes', '@gltf-transform/cli', 'copy', source, outPath], { stdio: 'inherit' });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (!existsSync(outPath)) throw new Error(`Expected ${outPath} to exist after download.`);

// Asset-pack exports (this model included) commonly ship an invisible collision proxy
// mesh next to the visible geometry — here `08.Collider`, whose `COLLIDERS` material is
// alphaMode BLEND with baseColorFactor alpha 0. It draws zero pixels, but it is still a
// doubleSided blended primitive the renderer has to sort and rasterize every frame, and
// it doubles this asset's draw calls for nothing.
//
// It also feeds Box3: CheckInDesks.tsx measures the loaded scene to derive the model's
// scale and grounding, so a collider larger than the geometry would silently shrink the
// visible desk. This particular collider happens to match the desk's extents, so
// stripping it left the bounding box unchanged — but that is a property of this asset,
// not a guarantee, and it is exactly the kind of thing a replacement asset can break.
//
// The rule is "fully transparent", not "named Collider", deliberately: it stays correct
// for whatever replacement asset someone later drops through this same script, and a
// mesh that renders zero pixels is never worth keeping regardless of what it is called.
async function stripInvisibleMeshes(path) {
  const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS);
  const document = await io.read(path);
  const root = document.getRoot();

  const isInvisible = (mesh) => {
    const primitives = mesh.listPrimitives();
    if (primitives.length === 0) return false;
    return primitives.every((primitive) => {
      const material = primitive.getMaterial();
      return material?.getAlphaMode() === 'BLEND' && material.getAlpha() === 0;
    });
  };

  const doomed = root.listMeshes().filter(isInvisible);
  if (doomed.length === 0) return [];

  const names = doomed.map((mesh) => mesh.getName() || '(unnamed)');
  for (const mesh of doomed) {
    for (const node of root.listNodes()) {
      if (node.getMesh() === mesh) node.dispose();
    }
    mesh.dispose();
  }

  // Sweep up what the removal orphaned: the now-childless parent nodes, plus the
  // material/accessors/buffer views only the collider referenced.
  await document.transform(prune());
  await io.write(path, document);
  return names;
}

const stripped = await stripInvisibleMeshes(outPath);
if (stripped.length > 0) {
  console.log(`Stripped ${stripped.length} fully-transparent mesh(es): ${stripped.join(', ')}`);
}

// Record attribution next to the asset — the Sketchfab Free Standard license permits
// commercial use, and crediting the author alongside the file keeps that traceable
// without depending on anyone remembering where a binary came from.
const creditsPath = join(MODELS_DIR, 'CREDITS.md');
const credit =
  `- **${outName}.glb** — "${meta.name}" by [${meta.user?.displayName ?? meta.user?.username}]` +
  `(https://sketchfab.com/${meta.user?.username}), ${meta.license?.label} license. ` +
  `Source: ${meta.viewerUrl}\n`;
const existing = existsSync(creditsPath) ? readFileSync(creditsPath, 'utf8') : '# Third-party model credits\n\n';
if (!existing.includes(`**${outName}.glb**`)) writeFileSync(creditsPath, existing + credit);

console.log(`Wrote ${outPath}`);
console.log('Next: node scripts/compress-glb-assets.mjs   (Meshopt-compress it in place)');
