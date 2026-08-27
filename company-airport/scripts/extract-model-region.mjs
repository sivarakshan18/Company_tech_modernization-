#!/usr/bin/env node
/**
 * Cut one building out of a model that ships several merged into a single mesh.
 *
 * Sketchfab scene packs are frequently welded into one primitive per material, so there is
 * no node to look up and nothing for a name-based split to grab. This selects triangles by
 * their PLAN-VIEW footprint instead — the one thing that reliably separates two buildings
 * standing apart on the same ground — and writes just those out.
 *
 * Usage:
 *   node scripts/extract-model-region.mjs --source in.glb --out out.glb \
 *     --min-a -28.2 --max-a -8.8 --min-b -87.6 --max-b -68.4 [--up z] [--pad 1] [--marker NAME]
 *
 * `--up` names the asset's VERTICAL axis, because the plan view is the other two. Getting it
 * wrong is silent: this RTS pack is Z-up, and measuring its height on Y reported the "tall"
 * geometry as spanning the whole model rather than one tower.
 */

import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

function parseArgs(argv) {
  const args = { up: 'y', pad: 1, marker: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const [flag, value] = [argv[i], argv[i + 1]];
    const numeric = {
      '--min-a': 'minA', '--max-a': 'maxA', '--min-b': 'minB', '--max-b': 'maxB', '--pad': 'pad',
    };
    if (numeric[flag]) { args[numeric[flag]] = Number(value); i += 1; continue; }
    if (flag === '--source') { args.source = value; i += 1; continue; }
    if (flag === '--out') { args.out = value; i += 1; continue; }
    if (flag === '--up') { args.up = value; i += 1; continue; }
    if (flag === '--marker') { args.marker = value; i += 1; continue; }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (!args.source || !args.out || [args.minA, args.maxA, args.minB, args.maxB].some((v) => !Number.isFinite(v))) {
  console.error('Usage: extract-model-region.mjs --source in.glb --out out.glb --min-a N --max-a N --min-b N --max-b N [--up x|y|z] [--pad N] [--marker NAME]');
  process.exit(1);
}
if (!existsSync(resolve(args.source))) {
  console.error(`Source not found: ${resolve(args.source)}`);
  process.exit(1);
}

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const document = await io.read(resolve(args.source));
const root = document.getRoot();

// The two plan axes are whichever two are not vertical.
const AXIS = { x: 0, y: 1, z: 2 };
const upAxis = AXIS[args.up];
const [axisA, axisB] = [0, 1, 2].filter((a) => a !== upAxis);

let kept = 0;
let dropped = 0;

for (const mesh of root.listMeshes()) {
  for (const primitive of mesh.listPrimitives()) {
    const position = primitive.getAttribute('POSITION');
    const indices = primitive.getIndices();
    if (!position || !indices) continue;

    const keepIndices = [];
    for (let t = 0; t < indices.getCount(); t += 3) {
      // Centroid rather than all-three-vertices: a wall panel shared with the neighbouring
      // building would otherwise be dropped and leave the extracted piece open.
      let a = 0;
      let b = 0;
      for (let k = 0; k < 3; k += 1) {
        const v = position.getElement(indices.getScalar(t + k), [0, 0, 0]);
        a += v[axisA] / 3;
        b += v[axisB] / 3;
      }
      const inside =
        a >= args.minA - args.pad && a <= args.maxA + args.pad &&
        b >= args.minB - args.pad && b <= args.maxB + args.pad;
      if (inside) {
        keepIndices.push(indices.getScalar(t), indices.getScalar(t + 1), indices.getScalar(t + 2));
        kept += 1;
      } else {
        dropped += 1;
      }
    }

    if (keepIndices.length === 0) {
      // Nothing of this primitive is in the region — drop it whole.
      primitive.dispose();
      continue;
    }
    indices.setArray(new Uint32Array(keepIndices));
  }
}

// prune() drops the vertices no surviving triangle references, plus any now-empty mesh.
await document.transform(dedup(), prune());

if (args.marker) {
  const scene = root.listScenes()[0];
  if (!root.listNodes().some((n) => n.getName() === args.marker)) {
    scene.addChild(document.createNode(args.marker));
  }
}

mkdirSync(dirname(resolve(args.out)), { recursive: true });
await io.write(resolve(args.out), document);

console.log(`Kept ${kept} triangles, dropped ${dropped}.`);
console.log(`Meshes: ${root.listMeshes().length}  Materials: ${root.listMaterials().length}`);
console.log(`Wrote ${resolve(args.out)}`);
