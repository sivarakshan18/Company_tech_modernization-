// Turns a downloaded airliner .glb into the shape the scene's instanced fleet needs.
//
//   npm run models:normalize
//   node scripts/normalize-aircraft-model.mjs [--source <in.glb>] [--out <out.glb>]
//
// WHY THIS STEP EXISTS
//
// AircraftInstances renders the fleet with drei's <Instances>, which needs a single raw
// BufferGeometry — not a positioned sub-tree. A model downloaded from Sketchfab is the
// opposite of that: dozens of separately-transformed meshes, authored at real-world
// scale (this A318 is 31m long), in whatever orientation and origin the author used,
// under a Z-up->Y-up conversion matrix on the root node. Feeding that straight to
// <Instances> gives you one arbitrary sub-mesh of an aeroplane, 31 units long, pointing
// the wrong way.
//
// So this script bakes every node transform into vertex data, merges everything sharing
// a material into one primitive, and re-frames the result into the scene's aircraft
// convention (below). The output is interchangeable with what
// scripts/generate-glb-assets.mjs produces, so either source satisfies the same runtime
// contract: ONE node named `airframe`.
//
// THE SCENE'S AIRCRAFT CONVENTION (must match lib/three/aircraftLayout.ts)
//   - nose along +X, wingspan along Z, fin up
//   - length (X extent) exactly AIRFRAME_LENGTH_X
//   - centred on X/Z, with the belly at AIRFRAME_MIN_Y
// Those last two are what let a swapped-in aircraft keep every downstream number valid:
// the gate grid's spacing, the step-4/5 camera distances, and the exploded tech-part
// offsets in lib/three/explodedAircraftLayout.ts are all authored against this envelope.
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { clearNodeTransform, dedup, flatten, join as joinMeshes, prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MODELS_DIR = join(__dirname, '..', 'public', 'models');
// Sources live OUTSIDE public/ on purpose: the raw download is a build input, not a
// runtime asset, and anything under public/models/ is served to every visitor (and
// swept up by scripts/compress-glb-assets.mjs, which compresses every .glb it finds).
const SOURCE_DIR = join(__dirname, 'source-models');

// Matches the envelope scripts/generate-glb-assets.mjs bakes for its fallback airframe,
// which in turn is what lib/three/aircraftLayout.ts and the gate grid are tuned to.
// Changing these means re-checking the step 4/5 camera framing and the exploded-part
// offsets, so they live here as named constants rather than inline magic numbers.
const AIRFRAME_LENGTH_X = 3.46;
const AIRFRAME_MIN_Y = -0.46;

// Written into the output's node name so scripts/generate-glb-assets.mjs can tell a
// normalized third-party airframe from its own generated one and refuse to clobber it —
// the same guard checkin-desk.glb uses.
const NORMALIZED_MARKER = 'AERIS_NORMALIZED_AIRFRAME';

function parseArgs(argv) {
  const args = { source: join(SOURCE_DIR, 'aircraft-airframe-source.glb'), out: join(MODELS_DIR, 'aircraft-airframe.glb') };
  for (let i = 0; i < argv.length; i += 2) {
    if (argv[i] === '--source') args.source = argv[i + 1];
    else if (argv[i] === '--out') args.out = argv[i + 1];
  }
  return args;
}

/**
 * Which end of the length axis is the nose?
 *
 * Measured, not assumed, because it varies per author and a 180-degree error is not
 * obvious until the whole fleet is parked backwards at the gates. The test is the one
 * thing that is true of every airliner: a nose tapers to a point, while the tail end
 * carries a horizontal stabiliser that is far wider than the fuselage. So compare the
 * cross-axis width of a thin slab at each end — the narrower end is the nose.
 */
function findNoseSign(document, lengthAxis, crossAxis) {
  const root = document.getRoot();
  const bounds = getBounds(root.listScenes()[0]);
  const min = bounds.min[lengthAxis];
  const max = bounds.max[lengthAxis];
  const slab = (max - min) * 0.12;

  let minEndWidth = 0;
  let maxEndWidth = 0;
  const position = [0, 0, 0];

  for (const mesh of root.listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const attribute = primitive.getAttribute('POSITION');
      if (!attribute) continue;
      for (let i = 0; i < attribute.getCount(); i += 1) {
        attribute.getElement(i, position);
        const along = position[lengthAxis];
        const across = Math.abs(position[crossAxis]);
        if (along <= min + slab) minEndWidth = Math.max(minEndWidth, across);
        if (along >= max - slab) maxEndWidth = Math.max(maxEndWidth, across);
      }
    }
  }

  // Narrower end wins. Ties (a symmetric or unrecognisable shape) fall back to +1 and
  // are reported, so a wrong guess shows up in the log rather than silently shipping.
  const noseSign = maxEndWidth <= minEndWidth ? 1 : -1;
  return { noseSign, minEndWidth, maxEndWidth };
}

/** Column-major mat4 for: translate * uniform-scale * rotate-about-Y(theta). */
function composeYawScaleTranslate(theta, scale, translation) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  return [
    scale * cos, 0, -scale * sin, 0,
    0, scale, 0, 0,
    scale * sin, 0, scale * cos, 0,
    translation[0], translation[1], translation[2], 1,
  ];
}

const { source, out } = parseArgs(process.argv.slice(2));
if (!existsSync(source)) {
  console.error(
    `No source model at ${source}.\n` +
      'Download one first, then move it here (models:fetch writes into public/models/):\n' +
      '  SKETCHFAB_API_TOKEN=xxx npm run models:fetch -- <model-url> aircraft-airframe-source\n' +
      '  mv public/models/aircraft-airframe-source.glb scripts/source-models/',
  );
  process.exit(1);
}

// ALL_EXTENSIONS, not KHRONOS_EXTENSIONS: EXT_meshopt_compression is a vendor extension and
// is absent from the Khronos set, so a compressed source fails to read at all.
//
// The decoder itself has to be registered too, not just the extension: a source .glb that has
// already been through scripts/compress-glb-assets.mjs declares EXT_meshopt_compression as
// REQUIRED, and NodeIO refuses to read it without a decoder — which makes re-normalizing an
// already-shipped asset fail with "Missing required extension".
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const document = await io.read(source);
const root = document.getRoot();

// Bake the scene graph down to plain world-space geometry. flatten() lifts meshes to be
// direct children of the scene (collapsing ancestor transforms into each node's own),
// clearNodeTransform() then bakes that node transform into the vertex data, and join()
// merges everything sharing a material into a single primitive. After this the model is
// a handful of primitives whose POSITION values are literal world coordinates — which is
// both what <Instances> wants and what makes the measurements below meaningful.
await document.transform(dedup(), flatten());
for (const node of root.listNodes()) {
  clearNodeTransform(node);
}
await document.transform(joinMeshes(), prune());

const beforeBounds = getBounds(root.listScenes()[0]);
const size = [0, 1, 2].map((axis) => beforeBounds.max[axis] - beforeBounds.min[axis]);
console.log(`source bounds  size=[${size.map((n) => n.toFixed(2)).join(', ')}]`);

// Aircraft models are conventionally authored nose-along-Z once converted to Y-up, which
// is what the Sketchfab exporter's root matrix produces. Assert it rather than trusting
// it: if the Z extent is not the longest horizontal axis, the assumption is wrong and a
// silent 90-degree error would follow.
if (size[2] < size[0] * 0.6) {
  console.warn(
    `WARNING: expected the length axis to be Z, but Z (${size[2].toFixed(2)}) is much ` +
      `shorter than X (${size[0].toFixed(2)}). The source may not follow the ` +
      'nose-along-Z convention; check the output orientation before shipping it.',
  );
}

const LENGTH_AXIS = 2;
const CROSS_AXIS = 0;
const { noseSign, minEndWidth, maxEndWidth } = findNoseSign(document, LENGTH_AXIS, CROSS_AXIS);
console.log(
  `nose detection end widths: -Z=${minEndWidth.toFixed(2)} +Z=${maxEndWidth.toFixed(2)} ` +
    `-> nose points ${noseSign > 0 ? '+Z' : '-Z'}`,
);

// Ry(+90) maps +Z to +X; Ry(-90) maps -Z to +X. Either way the nose ends up along +X.
const yaw = noseSign > 0 ? Math.PI / 2 : -Math.PI / 2;
const scale = AIRFRAME_LENGTH_X / size[LENGTH_AXIS];

// Work out the translation in POST-rotation, POST-scale space: the rotation swaps the
// X and Z extents, so the centre that needs zeroing on X is the source's Z centre.
const centreLength = (beforeBounds.min[LENGTH_AXIS] + beforeBounds.max[LENGTH_AXIS]) / 2;
const centreCross = (beforeBounds.min[CROSS_AXIS] + beforeBounds.max[CROSS_AXIS]) / 2;
const translation = [
  -centreLength * scale * noseSign,
  -beforeBounds.min[1] * scale + AIRFRAME_MIN_Y,
  centreCross * scale * noseSign,
];

const matrix = composeYawScaleTranslate(yaw, scale, translation);
for (const mesh of root.listMeshes()) {
  for (const primitive of mesh.listPrimitives()) {
    const { transformPrimitive } = await import('@gltf-transform/functions');
    transformPrimitive(primitive, matrix);
  }
}

// One node, one predictable name — the runtime contract AircraftInstances and
// ExplodedAircraft both look up.
//
// The NODE must be named exactly `airframe`: drei's useGLTF builds its `nodes` map by
// traversing the loaded scene and keying on each object's name, and a glTF node's name
// is what becomes the three.js Object3D name. Decorating it with the marker would make
// the runtime lookup `nodes.airframe_AERIS_NORMALIZED_AIRFRAME`, which is exactly the
// silent `nodes[name] === undefined` failure the generator's node-name convention warns
// about. So the marker rides on the MESH name instead — still a plain string in the
// glb's JSON chunk, so the generator's substring clobber guard finds it either way.
const meshes = root.listMeshes();
const scene = root.listScenes()[0];
for (const node of scene.listChildren()) {
  if (node.getMesh()) {
    node.setName('airframe');
    node.getMesh().setName(`airframe_${NORMALIZED_MARKER}`);
  }
}

// Bake any node transform that survived into the vertex data.
//
// This step is why AircraftInstances and ExplodedAircraft can read `nodes.airframe.geometry`
// and trust it. Both consumers need a raw BufferGeometry for GPU instancing and for the
// exploded view, so they take the geometry and DISCARD the node it hung off — which means
// anything left on that node silently disappears.
//
// The source A318 arrived with scale 1.87 and a y offset on its node. The matrix baked into
// the primitives above was computed from the SCENE bounds, which include that node
// transform, so the scene measured correctly at 3.46 units long while the geometry alone was
// 1.84 — 53% of it. Every downstream number (fleet scale, gate spacing, camera distances)
// was then tuned against an aircraft half the size it was supposed to be, and the exploded
// tech parts, whose offsets are authored against the full 3.46, floated outside the hull.
for (const node of root.listNodes()) {
  clearNodeTransform(node);
}

const afterBounds = getBounds(scene);

// The whole point of the pass above: the GEOMETRY alone must now measure the same as the
// scene, because that is all the runtime consumers read.
//
// Measured as a union across every primitive, not per primitive: join() merges by material,
// so a model with more than one material ships several primitives and each covers only part
// of the hull.
{
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const element = [0, 0, 0];
  for (const mesh of root.listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const position = primitive.getAttribute('POSITION');
      if (!position) continue;
      for (let i = 0; i < position.getCount(); i += 1) {
        position.getElement(i, element);
        for (let axis = 0; axis < 3; axis += 1) {
          min[axis] = Math.min(min[axis], element[axis]);
          max[axis] = Math.max(max[axis], element[axis]);
        }
      }
    }
  }
  const lengthX = max[0] - min[0];
  console.log(`geometry-only  size=[${[0, 1, 2].map((a) => (max[a] - min[a]).toFixed(2)).join(', ')}]`);
  if (Math.abs(lengthX - AIRFRAME_LENGTH_X) > 0.02) {
    throw new Error(
      `Geometry is ${lengthX.toFixed(3)} units along X but the runtime contract is ` +
        `${AIRFRAME_LENGTH_X}. A node transform is still un-baked — the consumers read the ` +
        'bare geometry and would render the airframe at the wrong size.',
    );
  }
  if (Math.abs(min[1] - AIRFRAME_MIN_Y) > 0.02) {
    throw new Error(
      `Geometry belly is at y=${min[1].toFixed(3)} but the runtime contract is ` +
        `${AIRFRAME_MIN_Y}; the aircraft would sit above or below the apron.`,
    );
  }
}

console.log(
  `normalized     min=[${afterBounds.min.map((n) => n.toFixed(2)).join(', ')}] ` +
    `max=[${afterBounds.max.map((n) => n.toFixed(2)).join(', ')}]`,
);
console.log(`meshes=${meshes.length} primitives=${meshes.reduce((n, m) => n + m.listPrimitives().length, 0)}`);

await io.write(out, document);
console.log(`Wrote ${out}`);
console.log('Next: node scripts/compress-glb-assets.mjs   (Meshopt-compress it in place)');
