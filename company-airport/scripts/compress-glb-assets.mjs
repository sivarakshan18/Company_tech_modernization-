// Meshopt-compresses every .glb in public/models/ in place (via @gltf-transform/cli).
// Meshopt over Draco because its decoder ships inside three-stdlib/drei with no CDN
// dependency — Draco's default decoder path in drei's useGLTF is CDN-hosted, which
// this repo's sandboxed/offline dev environment can't always reach (see CLAUDE.md
// Gotchas). Run after scripts/generate-glb-assets.mjs, or whenever public/models/*.glb
// changes.
import { execFileSync } from 'node:child_process';
import { readdirSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MODELS_DIR = join(__dirname, '..', 'public', 'models');

// --only <substring> compresses ONE asset. Use it.
//
// Running this over the whole directory re-compresses assets that are ALREADY compressed,
// and a second quantize pass changes an asset's runtime extents even though its
// TRS-composed measurement is unchanged — which silently broke the terminal's fit
// assertion (it re-fitted to 44.00 x 33.80 x 73.63 against an expected
// 44.00 x 20.21 x 26.30) and had to be repaired by regenerating from source. Meshopt is
// not idempotent; treat this script as write-once per asset.
const onlyIndex = process.argv.indexOf('--only');
const only = onlyIndex > -1 ? process.argv[onlyIndex + 1] : null;

const files = readdirSync(MODELS_DIR)
  .filter((name) => name.endsWith('.glb'))
  .filter((name) => (only ? name.includes(only) : true));

if (!only) {
  console.warn(
    'WARNING: compressing EVERY model. Meshopt is not idempotent — re-compressing an\n' +
      'already-compressed asset can shift its runtime bounding box. Prefer --only <name>.',
  );
}

for (const file of files) {
  const inPath = join(MODELS_DIR, file);
  // Output path must still end in .glb — gltf-transform infers the binary-vs-JSON+.bin
  // output format from the extension, not from a --binary flag.
  const outPath = join(MODELS_DIR, file.replace(/\.glb$/, '.compressed.glb'));
  execFileSync('npx', ['--yes', '@gltf-transform/cli', 'meshopt', inPath, outPath, '--level', 'medium'], {
    stdio: 'inherit',
  });
  renameSync(outPath, inPath);
  console.log(`compressed ${file}`);
}
