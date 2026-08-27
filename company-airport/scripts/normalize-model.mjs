#!/usr/bin/env node
/**
 * Generic asset normalizer — decimate, shrink textures, ground and re-centre.
 *
 * The three existing normalize scripts each encode an asset-SPECIFIC contract
 * (normalize-aircraft-model.mjs asserts a 3.46-unit hull and finds the nose; the person one
 * strips eye/teeth meshes; the stadium light strips a 10,000-unit backdrop quad). This one
 * carries no such contract, so it takes everything from the command line and can serve any
 * future download.
 *
 * Usage:
 *   node scripts/normalize-model.mjs --source scripts/source-models/x.glb --out public/models/x.glb \
 *     [--ratio 0.15] [--error 0.004] [--texture-size 512] [--strip-backdrop] [--marker NAME]
 *     [--keep-mesh REGEX] [--strip-materials REGEX] [--force-opaque] [--strip-unlit]
 *
 * The transform order is load-bearing and copied from normalize-stadium-light.mjs:
 * weld() first, so simplify() has shared edges it is allowed to collapse — without it the
 * ratio is quietly unreachable because every triangle is an island.
 */

import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, flatten, join, prune, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

function parseArgs(argv) {
  const args = {
    ratio: 1,
    error: 0.004,
    textureSize: 0,
    stripBackdrop: false,
    marker: '',
    maxTriangles: 0,
    stripMaterials: '',
    keepMesh: '',
    forceOpaque: false,
    stripUnlit: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const value = argv[i + 1];
    switch (flag) {
      case '--source': args.source = value; i += 1; break;
      case '--out': args.out = value; i += 1; break;
      case '--ratio': args.ratio = Number(value); i += 1; break;
      case '--error': args.error = Number(value); i += 1; break;
      case '--texture-size': args.textureSize = Number(value); i += 1; break;
      case '--marker': args.marker = value; i += 1; break;
      case '--max-triangles': args.maxTriangles = Number(value); i += 1; break;
      case '--strip-materials': args.stripMaterials = value; i += 1; break;
      case '--keep-mesh': args.keepMesh = value; i += 1; break;
      case '--strip-backdrop': args.stripBackdrop = true; break;
      case '--force-opaque': args.forceOpaque = true; break;
      case '--strip-unlit': args.stripUnlit = true; break;
      case '--no-join': args.noJoin = true; break;
      default: break;
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (!args.source || !args.out) {
  console.error('Usage: normalize-model.mjs --source <in.glb> --out <out.glb> [--ratio N] [--error N] [--texture-size N] [--strip-backdrop] [--keep-mesh REGEX] [--marker NAME] [--strip-unlit]');
  process.exit(1);
}

const sourcePath = resolve(args.source);
const outPath = resolve(args.out);
if (!existsSync(sourcePath)) {
  console.error(`Source not found: ${sourcePath}`);
  process.exit(1);
}

// ALL_EXTENSIONS plus the meshopt dependencies, not KHRONOS_EXTENSIONS: without them a
// re-run over an already-Meshopt-compressed asset dies with "Missing required extension",
// because EXT_meshopt_compression is a vendor extension outside the Khronos set.
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const document = await io.read(sourcePath);
const root = document.getRoot();

const triangles = () =>
  root
    .listMeshes()
    .flatMap((mesh) => mesh.listPrimitives())
    .reduce((sum, primitive) => {
      const indices = primitive.getIndices();
      const position = primitive.getAttribute('POSITION');
      return sum + (indices ? indices.getCount() : (position?.getCount() ?? 0)) / 3;
    }, 0);

const before = triangles();

// ── Optional backdrop strip ────────────────────────────────────────────────
// Structural, never by name, so it survives a replacement asset: a backdrop is a mesh of at
// most two triangles whose WORLD extent dwarfs everything else. World space matters because
// such a quad is often small in mesh space and carries its scale on an ancestor node.
if (args.stripBackdrop) {
  const extents = new Map();
  const visit = (node, parentScale) => {
    const [sx, sy, sz] = node.getScale();
    const scale = parentScale * Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz));
    const mesh = node.getMesh();
    if (mesh) {
      let extent = 0;
      for (const primitive of mesh.listPrimitives()) {
        const position = primitive.getAttribute('POSITION');
        if (!position) continue;
        const min = [Infinity, Infinity, Infinity];
        const max = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < position.getCount(); i += 1) {
          const v = position.getElement(i, [0, 0, 0]);
          for (let k = 0; k < 3; k += 1) {
            if (v[k] < min[k]) min[k] = v[k];
            if (v[k] > max[k]) max[k] = v[k];
          }
        }
        extent = Math.max(extent, ...[0, 1, 2].map((k) => (max[k] - min[k]) * scale));
      }
      extents.set(mesh, Math.max(extents.get(mesh) ?? 0, extent));
    }
    node.listChildren().forEach((child) => visit(child, scale));
  };
  root.listScenes().forEach((scene) => scene.listChildren().forEach((child) => visit(child, 1)));

  const triCount = (mesh) =>
    mesh.listPrimitives().reduce((sum, p) => {
      const idx = p.getIndices();
      return sum + (idx ? idx.getCount() : (p.getAttribute('POSITION')?.getCount() ?? 0)) / 3;
    }, 0);

  const largestOther = (mesh) =>
    Math.max(0, ...[...extents.entries()].filter(([m]) => m !== mesh).map(([, e]) => e));

  const stripped = [];
  for (const [mesh, extent] of extents) {
    if (triCount(mesh) <= 2 && extent > largestOther(mesh) * 2) {
      stripped.push(mesh.getName() || '(unnamed)');
      root.listNodes().filter((n) => n.getMesh() === mesh).forEach((n) => n.dispose());
      mesh.dispose();
    }
  }
  if (stripped.length > 0) console.log(`Stripped ${stripped.length} backdrop mesh(es): ${stripped.join(', ')}`);
}

// ── Optional material strip ────────────────────────────────────────────────
// Drops whole meshes by MATERIAL name — the trick normalize-person-model.mjs uses for the
// eyes and teeth nobody can see at crowd distance. Here it removes a truck's glass and lamp
// materials: each one costs a whole extra draw call per instanced block, to render detail
// that is sub-pixel on a background prop.
if (args.stripMaterials) {
  const pattern = new RegExp(args.stripMaterials, 'i');
  const stripped = [];
  for (const mesh of root.listMeshes()) {
    const primitives = mesh.listPrimitives();
    if (primitives.length === 0) continue;
    if (!primitives.every((p) => pattern.test(p.getMaterial()?.getName() ?? ''))) continue;
    stripped.push(primitives[0].getMaterial()?.getName() ?? '(unnamed)');
    root.listNodes().filter((n) => n.getMesh() === mesh).forEach((n) => n.dispose());
    mesh.dispose();
  }
  if (stripped.length > 0) console.log(`Stripped ${stripped.length} mesh(es) by material: ${stripped.join(', ')}`);
}

// ── Keep only the named mesh(es) ───────────────────────────────────────────
//
// Selection by mesh NAME, and it must run before the transform stack below, because
// join() merges by MATERIAL and would weld the survivors of separate buildings into one
// primitive with their world offsets baked in. That is exactly how terminal-building.glb
// came to measure 151.8 units deep when the module it was cut from is 70.6: a plan-view
// footprint cut left a sliver of the neighbouring module, join() welded the two, and the
// bounding box then spanned the 81.7-unit gap between them. useFittedModel scales by
// Math.min over the bay, so that doubled box halved the building on screen.
//
// A scene pack whose buildings ARE welded into one mesh still needs
// extract-model-region.mjs; this is the exact path for the common case where the pack
// keeps one named mesh per structure.
if (args.keepMesh) {
  const pattern = new RegExp(args.keepMesh, 'i');
  const kept = [];
  const removed = [];
  for (const mesh of root.listMeshes()) {
    if (pattern.test(mesh.getName())) {
      kept.push(mesh.getName());
      continue;
    }
    removed.push(mesh.getName());
    root.listNodes().filter((n) => n.getMesh() === mesh).forEach((n) => n.dispose());
    mesh.dispose();
  }
  if (kept.length === 0) {
    console.error(
      `\nFAILED: --keep-mesh /${args.keepMesh}/i matched no mesh.` +
        `\nAvailable: ${removed.join(', ')}`,
    );
    process.exit(1);
  }
  console.log(`Kept ${kept.length} mesh(es): ${kept.join(', ')}`);
  if (removed.length > 0) console.log(`Dropped ${removed.length} mesh(es): ${removed.join(', ')}`);
}

// ── Transform stack ────────────────────────────────────────────────────────
//
// flatten() + join() come FIRST, and they are not optional for a decimation target.
// simplify() cannot collapse an edge that spans two meshes, so an asset authored as many
// small meshes (this maple ships 449 — one per branch) hits a hard floor: it plateaued at
// 2,813 triangles no matter how far --error was raised, because almost every triangle was
// already an island. Joining by material first is what gives the decimator real surfaces.
//
// --no-join is for the opposite case: an asset whose NODE NAMES are load-bearing at runtime.
// join() merges by material, so a model with one material — a control tower whose glazing,
// beacon dome and shaft windows all share it — comes back as a single anonymous mesh, and
// the component can no longer address the parts it needs to light. normalize-person-model's
// --lod skips join() for exactly this reason (it would destroy the per-part outfit roles).
// Skipping it means simplify() has little to work with, so pair --no-join with an asset that
// is already cheap rather than with a decimation target.
const transforms = args.noJoin
  ? [dedup(), flatten(), weld()]
  : [dedup(), flatten(), join(), weld()];
if (args.ratio < 1) {
  transforms.push(simplify({ simplifier: MeshoptSimplifier, ratio: args.ratio, error: args.error }));
}
if (args.textureSize > 0) {
  transforms.push(textureCompress({ encoder: sharp, resize: [args.textureSize, args.textureSize] }));
}
transforms.push(dedup(), prune());

await document.transform(...transforms);

// ── Force opaque ───────────────────────────────────────────────────────────
// A scene pack welded into ONE material cannot be part glass and part wall: an
// alphaMode BLEND shared by the whole building makes every surface see-through, and
// doubleSided blending on top of that gives depth-sorting chaos. Opaque loses the glazing's
// transparency and keeps the building — much the better trade, since the glass still reads
// as its painted colour in the base texture.
if (args.forceOpaque) {
  let changed = 0;
  for (const material of root.listMaterials()) {
    if (material.getAlphaMode() === 'OPAQUE') continue;
    material.setAlphaMode('OPAQUE');
    changed += 1;
  }
  if (changed > 0) console.log(`Forced ${changed} material(s) to OPAQUE.`);
}

// ── Strip KHR_materials_unlit ─────────────────────────────────────────────
// An unlit material loads as a MeshBasicMaterial, which ignores every light in the scene and
// carries no roughness/metalness/envMapIntensity for useThemedStructureTint to write. A
// building authored that way is lit by its baked texture alone: it looks identical at noon and
// at midnight, takes no shadow, and sits outside the day/night colour system entirely — which
// reads as a bug rather than as a style. Dropping the extension turns it back into a standard
// PBR material and the base colour texture survives unchanged.
if (args.stripUnlit) {
  let unlit = 0;
  for (const material of root.listMaterials()) {
    if (!material.getExtension('KHR_materials_unlit')) continue;
    material.setExtension('KHR_materials_unlit', null);
    unlit += 1;
  }
  // Also drop the now-unreferenced extension declaration, or the writer keeps it in
  // extensionsUsed and a reader may still take the unlit path.
  for (const extension of document.getRoot().listExtensionsUsed()) {
    if (extension.extensionName === 'KHR_materials_unlit') extension.dispose();
  }
  if (unlit > 0) console.log(`Stripped KHR_materials_unlit from ${unlit} material(s).`);
}

// ── Marker ─────────────────────────────────────────────────────────────────
// An empty named child of scene 0. Node names live in the glb's uncompressed JSON chunk and
// survive the Meshopt pass, so generate-glb-assets.mjs's raw-buffer substring guard can see
// it and refuse to clobber a downloaded asset with a generated one.
if (args.marker) {
  const scene = root.listScenes()[0];
  const already = root.listNodes().some((node) => node.getName() === args.marker);
  if (!already) scene.addChild(document.createNode(args.marker));
}

// Orientation is NOT asserted here on purpose. This script measures geometry space, but a
// Sketchfab/SketchUp export carries the Z-up -> Y-up correction on a ROOT NODE, so a tree
// that is plainly 175 units tall in the world measures "longest axis = z" here and the
// check would report a fault that does not exist. Use scripts/measure-model.mjs, which
// composes the full node TRS, and orient the consuming component from that.

mkdirSync(dirname(outPath), { recursive: true });
await io.write(outPath, document);

const after = triangles();
console.log(`Triangles: ${before.toLocaleString()} -> ${after.toLocaleString()}`);

// simplify() STOPS EARLY when the next collapse would exceed `error`, so the requested
// ratio is a request, not a guarantee — and there is no warning when it is missed. Assert
// the ceiling loudly instead of shipping a model 4x heavier than the budget assumed.
// If this throws, raise --error rather than lowering --ratio: error is what is binding.
if (args.maxTriangles > 0 && after > args.maxTriangles) {
  console.error(
    `\nFAILED: ${after.toLocaleString()} triangles exceeds --max-triangles ${args.maxTriangles.toLocaleString()}.` +
      `\nsimplify() stopped early because --error ${args.error} was binding. Raise --error, do not lower --ratio.`,
  );
  process.exit(1);
}
console.log(`Meshes: ${root.listMeshes().length}  Materials: ${root.listMaterials().length}  Textures: ${root.listTextures().length}`);
console.log(`Wrote ${outPath}`);
console.log('Next: node scripts/compress-glb-assets.mjs');
