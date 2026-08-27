// Prepares public/models/business-person.glb for the check-in crowd.
//
// The downloaded asset is a Ready Player Me style avatar: a rigged, ten-mesh, nine-material
// character with sixteen textures, authored for a close-up viewer. The crowd renders it at
// roughly one unit tall, seen from tens of units away, and instanced once per employee — so
// most of that detail is invisible and every material costs a draw call for the whole crowd.
//
// This pass keeps the asset asset-agnostic at runtime (nothing downstream knows a node name)
// while removing what cannot be seen:
//
//   * meshes whose material is eyeballs or teeth — a few hundred triangles each, occluded or
//     sub-pixel at the check-in camera distance, and two draw calls per crowd;
//   * textures above 512px, resized in place (the 1024px albedo maps were over half the file).
//
// It deliberately does NOT bake the skeleton away. The pose lives in the glTF node hierarchy
// and three.js reproduces it exactly; lib/three/personModel.ts bakes the bind pose into static
// instanceable geometry at load time, which is both less code and less risk than reimplementing
// four-bone blend skinning in a build script.
//
//   node scripts/normalize-person-model.mjs      (then compress-glb-assets.mjs)
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MODEL_PATH = join(__dirname, '..', 'public', 'models', 'business-person.glb');

/** Material names whose geometry is not resolvable at crowd scale. */
const INVISIBLE_AT_DISTANCE = /eye|teeth/i;
const MAX_TEXTURE_SIZE = 512;

/**
 * Optional LOD pass: `--lod <out.glb> [--lod-triangles N]`.
 *
 * The crowd is the largest vertex load in the entire scene and nothing flagged it. The
 * source figure is 17,632 triangles — authored for a close-up viewer — and it is rendered
 * at roughly forty pixels tall, once per employee. At a twelve-person roster that is
 * ~211,000 triangles, more than the rest of the airport put together.
 *
 * A humanoid decimates far better than the lattice assets that floored out here (large
 * smooth surfaces, few border edges), so a real reduction is available.
 *
 * IMPORTANT: weld() per-mesh, and NEVER join(). join() merges by MATERIAL, which would
 * collapse the seven meshes whose names lib/three/personModel.ts uses to assign per-part
 * roles (outfit vs skin vs hair vs footwear). Losing those roles breaks the per-instance
 * outfit tinting — the crowd would go back to being a row of identical mannequins.
 */
const LOD_TRIANGLES = 2500;

if (!existsSync(MODEL_PATH)) {
  console.error(
    `${MODEL_PATH} does not exist.\n` +
      'Fetch it first: SKETCHFAB_API_TOKEN=xxx npm run models:fetch -- <model-url> business-person',
  );
  process.exit(1);
}

// ALL_EXTENSIONS, not KHRONOS_EXTENSIONS: EXT_meshopt_compression is a vendor extension, so
// re-running this over an already-compressed asset fails without it (and without a registered
// decoder) with "Missing required extension".
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const document = await io.read(MODEL_PATH);
const root = document.getRoot();

function countTriangles(doc) {
  let total = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const indices = primitive.getIndices();
      const position = primitive.getAttribute('POSITION');
      total += Math.floor((indices ? indices.getCount() : (position?.getCount() ?? 0)) / 3);
    }
  }
  return total;
}

const dropped = [];
for (const mesh of root.listMeshes()) {
  const primitives = mesh.listPrimitives();
  const hidden =
    primitives.length > 0 &&
    primitives.every((primitive) => INVISIBLE_AT_DISTANCE.test(primitive.getMaterial()?.getName() ?? ''));
  if (!hidden) continue;

  dropped.push(mesh.getName() || '(unnamed)');
  for (const node of root.listNodes()) {
    if (node.getMesh() === mesh) node.dispose();
  }
  mesh.dispose();
}

const lodOutIndex = process.argv.indexOf('--lod');
const lodOut = lodOutIndex > -1 ? process.argv[lodOutIndex + 1] : null;
const lodTriIndex = process.argv.indexOf('--lod-triangles');
const lodTriangles = lodTriIndex > -1 ? Number(process.argv[lodTriIndex + 1]) : LOD_TRIANGLES;

await document.transform(
  textureCompress({ encoder: sharp, resize: [MAX_TEXTURE_SIZE, MAX_TEXTURE_SIZE] }),
  dedup(),
  // prune() sweeps up what the mesh removal orphaned — the now-childless parent nodes and the
  // materials, accessors and textures only those meshes referenced.
  prune(),
);

await io.write(MODEL_PATH, document);

if (lodOut) {
  const before = countTriangles(document);
  await document.transform(
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: lodTriangles / Math.max(before, 1), error: 0.03 }),
    prune(),
  );
  const after = countTriangles(document);
  await io.write(lodOut, document);
  console.log(`LOD: ${before.toLocaleString()} -> ${after.toLocaleString()} triangles -> ${lodOut}`);
  if (after > lodTriangles * 1.6) {
    console.warn(
      `WARNING: LOD landed at ${after.toLocaleString()}, well above the ${lodTriangles.toLocaleString()} target.\n` +
        'simplify() stops early when `error` binds — raise it rather than lowering the ratio.',
    );
  }
}

const after = document.getRoot();
console.log(`Dropped ${dropped.length} mesh(es): ${dropped.join(', ') || '(none)'}`);
console.log(
  `Remaining: ${after.listMeshes().length} meshes, ${after.listMaterials().length} materials, ${after.listTextures().length} textures`,
);
console.log('Next: node scripts/compress-glb-assets.mjs');
