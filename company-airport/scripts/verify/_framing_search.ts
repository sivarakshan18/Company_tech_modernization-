import { PerspectiveCamera, Vector3 } from 'three';
import {
  AIRPORT_ZONES, ZONE_IDS, CONTENT_BOUNDS, SITE_CENTRE, CONTENT_WIDTH, CONTENT_DEPTH,
} from '../../lib/three/airportLayout.ts';

const VIEW_W = 1440, VIEW_H = 900;
const SAFE = { left: 78 / VIEW_W, right: 0.995, top: 48 / VIEW_H, bottom: 1 - 64 / VIEW_H };

interface Pose { position: [number, number, number]; lookAt: [number, number, number]; fov: number }

function project(pose: Pose, p: [number, number, number]) {
  const cam = new PerspectiveCamera(pose.fov, VIEW_W / VIEW_H, 0.5, 900);
  cam.position.set(...pose.position);
  cam.lookAt(new Vector3(...pose.lookAt));
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new Vector3(...p).project(cam);
  return { u: (v.x + 1) / 2, v: (1 - v.y) / 2 };
}

const corners: [number, number, number][] = [
  [CONTENT_BOUNDS.minX, 0, CONTENT_BOUNDS.minZ],
  [CONTENT_BOUNDS.maxX, 0, CONTENT_BOUNDS.minZ],
  [CONTENT_BOUNDS.minX, 0, CONTENT_BOUNDS.maxZ],
  [CONTENT_BOUNDS.maxX, 0, CONTENT_BOUNDS.maxZ],
];

function score(pose: Pose) {
  const pts = corners.map((c) => project(pose, c));
  const us = pts.map((p) => p.u), vs = pts.map((p) => p.v);
  const minU = Math.min(...us), maxU = Math.max(...us);
  const minV = Math.min(...vs), maxV = Math.max(...vs);
  // Hard requirement: nothing cropped, with a little margin.
  // Real MARGIN, not merely "inside the frame". At 0.02 the corners sat on the frame edge
  // and the rendered view clipped them: the probe's aspect is the window's, while the live
  // canvas also carries the intro swoop and any viewer zoom. 0.08 buys that back.
  if (minU < 0.08 || maxU > 0.92 || minV < 0.08 || maxV > 0.92) return null;
  // Every zone centre must sit in the area the chrome does not cover.
  for (const id of ZONE_IDS) {
    const { u, v } = project(pose, AIRPORT_ZONES[id].centre);
    if (u < SAFE.left || u > SAFE.right || v < SAFE.top || v > SAFE.bottom) return null;
  }
  return (maxU - minU) * (maxV - minV);
}

let best: { pose: Pose; area: number } | null = null;
for (let dist = 260; dist <= 460; dist += 10) {
  for (let hf = 0.60; hf <= 1.15; hf += 0.05) {
    for (const fov of [42, 46, 50, 54]) {
      for (let lookDz = -60; lookDz <= 60; lookDz += 10) {
        for (let lookDx = -40; lookDx <= 40; lookDx += 10) {
          const pose: Pose = {
            position: [SITE_CENTRE[0] + dist * 0.06, dist * hf, SITE_CENTRE[2] + dist * 0.86],
            lookAt: [SITE_CENTRE[0] + lookDx, 0, SITE_CENTRE[2] + lookDz],
            fov,
          };
          const area = score(pose);
          if (area !== null && (!best || area > best.area)) best = { pose, area };
        }
      }
    }
  }
}

if (!best) {
  console.log('no pose fits — widen the search');
} else {
  const { pose, area } = best;
  console.log(`content ${CONTENT_WIDTH.toFixed(0)} x ${CONTENT_DEPTH.toFixed(0)}`);
  console.log('BEST POSE');
  console.log('  position', pose.position.map((n) => +n.toFixed(1)));
  console.log('  lookAt  ', pose.lookAt.map((n) => +n.toFixed(1)));
  console.log('  fov     ', pose.fov);
  console.log(`  frame area ${(area * 100).toFixed(0)}%`);
  const d = Math.hypot(pose.position[0] - SITE_CENTRE[0], pose.position[2] - SITE_CENTRE[2]);
  console.log(`  derived: distance ${(d / 0.862).toFixed(0)}, heightFactor ${(pose.position[1] / (d / 0.862)).toFixed(3)}`);
  for (const id of ZONE_IDS) {
    const { u, v } = project(pose, AIRPORT_ZONES[id].centre);
    console.log(`    ${id.padEnd(15)} u ${u.toFixed(3)} v ${v.toFixed(3)}`);
  }
}
