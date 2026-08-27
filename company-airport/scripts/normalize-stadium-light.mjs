// Prepares public/models/stadium-light.glb for use as airfield floodlighting.
//
// The downloaded asset is authored for a close-up viewer: 67k faces and full-resolution
// textures for a single tower. The scene places six to ten of them as mid-distance scenery,
// so most of that detail is sub-pixel and all of it is paid for once per tower. Left as-is
// that is over half a million triangles of light fixtures alone.
//
// This pass simplifies the mesh, resizes the textures and marks the result, so the tower
// keeps its silhouette — which is the only part of it the camera ever resolves — at a
// fraction of the cost.
//
//   node scripts/normalize-stadium-light.mjs      (then compress-glb-assets.mjs)
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MODEL_PATH = join(__dirname, '..', 'public', 'models', 'stadium-light.glb');

/** Fraction of the original triangle count to keep. 67k -> roughly 10k. */
const SIMPLIFY_RATIO = 0.15;
/** How far simplify() may deviate from the original surface, as a fraction of model size. */
const SIMPLIFY_ERROR = 0.004;
const MAX_TEXTURE_SIZE = 512;

if (!existsSync(MODEL_PATH)) {
  console.error(
    `${MODEL_PATH} does not exist.\n` +
      'Fetch it first: SKETCHFAB_API_TOKEN=xxx npm run models:fetch -- <model-url> stadium-light',
  );
  process.exit(1);
}

// ALL_EXTENSIONS, not KHRONOS_EXTENSIONS: EXT_meshopt_compression is a vendor extension, so
// re-running this over an already-compressed asset fails without it (and without a
// registered decoder) with "Missing required extension".
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const document = await io.read(MODEL_PATH);
const before = document
  .getRoot()
  .listMeshes()
  .flatMap((mesh) => mesh.listPrimitives())
  .reduce((total, primitive) => total + (primitive.getIndices()?.getCount() ?? 0) / 3, 0);

// Asset packs frequently ship a BACKDROP: a two-triangle quad, far larger than the model
// itself, used as a floor or shadow catcher in the author's viewer. This one spans
// 10000 x 10000 units — dropped into the scene it would blanket the entire airport, and it
// also poisons the Box3 that lib/three/fittedModel.ts measures to scale and ground the
// tower, so the visible mast would shrink to nothing.
//
// The rule is structural, not by name, so it keeps working for a replacement asset: a mesh
// of two triangles or fewer that is dramatically larger than everything else is a backdrop,
// never geometry.
function worldExtents(root) {
  // Extent must be measured in WORLD space: this asset carries its scale on an ancestor
  // group, so the backdrop quad measures 2 units in mesh space and 10000 in the scene. A
  // raw per-mesh measurement misses it entirely.
  const extents = new Map();
  const bounds = new Map();

  const visit = (node, parent) => {
    const t = node.getTranslation();
    const s = node.getScale();
    const [qx, qy, qz, qw] = node.getRotation();
    const r = [
      [1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qz * qw), 2 * (qx * qz + qy * qw)],
      [2 * (qx * qy + qz * qw), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qx * qw)],
      [2 * (qx * qz - qy * qw), 2 * (qy * qz + qx * qw), 1 - 2 * (qx * qx + qy * qy)],
    ];
    const toWorld = (v) => {
      const scaled = [v[0] * s[0], v[1] * s[1], v[2] * s[2]];
      const rotated = [
        r[0][0] * scaled[0] + r[0][1] * scaled[1] + r[0][2] * scaled[2],
        r[1][0] * scaled[0] + r[1][1] * scaled[1] + r[1][2] * scaled[2],
        r[2][0] * scaled[0] + r[2][1] * scaled[1] + r[2][2] * scaled[2],
      ];
      return parent([rotated[0] + t[0], rotated[1] + t[1], rotated[2] + t[2]]);
    };

    const mesh = node.getMesh();
    if (mesh) {
      const box = bounds.get(mesh) ?? { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
      const vertex = [0, 0, 0];
      for (const primitive of mesh.listPrimitives()) {
        const position = primitive.getAttribute('POSITION');
        if (!position) continue;
        for (let i = 0; i < position.getCount(); i += 1) {
          position.getElement(i, vertex);
          const world = toWorld([vertex[0], vertex[1], vertex[2]]);
          for (let axis = 0; axis < 3; axis += 1) {
            if (world[axis] < box.min[axis]) box.min[axis] = world[axis];
            if (world[axis] > box.max[axis]) box.max[axis] = world[axis];
          }
        }
      }
      bounds.set(mesh, box);
    }

    for (const child of node.listChildren()) visit(child, toWorld);
  };

  for (const scene of root.listScenes()) {
    for (const node of scene.listChildren()) visit(node, (v) => v);
  }

  for (const [mesh, box] of bounds) {
    extents.set(mesh, Math.max(box.max[0] - box.min[0], box.max[1] - box.min[1], box.max[2] - box.min[2]));
  }
  return extents;
}

function triangleCount(mesh) {
  return mesh.listPrimitives().reduce((total, primitive) => total + (primitive.getIndices()?.getCount() ?? 0) / 3, 0);
}

const extentByMesh = worldExtents(document.getRoot());
const backdrops = document
  .getRoot()
  .listMeshes()
  .filter((mesh) => {
    if (triangleCount(mesh) > 2) return false;
    const extent = extentByMesh.get(mesh) ?? 0;
    const others = [...extentByMesh].filter(([other]) => other !== mesh).map(([, value]) => value);
    return others.length > 0 && extent > Math.max(...others) * 2;
  });

for (const mesh of backdrops) {
  for (const node of document.getRoot().listNodes()) {
    if (node.getMesh() === mesh) node.dispose();
  }
  mesh.dispose();
}
if (backdrops.length > 0) {
  console.log(`Stripped ${backdrops.length} backdrop mesh(es): ${backdrops.map((m) => m.getName() || '(unnamed)').join(', ')}`);
}

await document.transform(
  // simplify() collapses edges, so vertices split only by duplicated attributes have to be
  // merged first or the decimator has nothing it is allowed to collapse across.
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: SIMPLIFY_RATIO, error: SIMPLIFY_ERROR }),
  textureCompress({ encoder: sharp, resize: [MAX_TEXTURE_SIZE, MAX_TEXTURE_SIZE] }),
  dedup(),
  prune(),
);

// Marker + the same clobber guard the other replaceable slots use, so a later
// `npm run models:generate` can never overwrite a downloaded asset. Node names live in the
// glb's uncompressed JSON chunk and survive the Meshopt pass, which rewrites buffers rather
// than the node graph.
const root = document.getRoot();
const scene = root.listScenes()[0];
if (scene && !root.listNodes().some((node) => node.getName() === 'AERIS_ASSET_STADIUM_LIGHT')) {
  scene.addChild(document.createNode('AERIS_ASSET_STADIUM_LIGHT'));
}

await io.write(MODEL_PATH, document);

const after = document
  .getRoot()
  .listMeshes()
  .flatMap((mesh) => mesh.listPrimitives())
  .reduce((total, primitive) => total + (primitive.getIndices()?.getCount() ?? 0) / 3, 0);

console.log(`Triangles: ${Math.round(before)} -> ${Math.round(after)}`);
console.log(
  `Remaining: ${root.listMeshes().length} meshes, ${root.listMaterials().length} materials, ${root.listTextures().length} textures`,
);
console.log('Next: node scripts/compress-glb-assets.mjs');
