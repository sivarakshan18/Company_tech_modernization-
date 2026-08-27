// Camera framing check by PROJECTION, not by screenshot.
//
// At roughly one frame per second a settle costs two minutes, so eyeballing a pose is hours
// of guesses. This constructs the real PerspectiveCamera and projects every zone centre and
// each site corner through it, reporting what falls outside the chrome-free area and how
// much of the frame the built site fills. The screenshot then CONFIRMS one answer instead of
// searching for it.
import { PerspectiveCamera, Vector3 } from 'three';
import {
  AIRPORT_ZONES, ZONE_IDS, CONTENT_BOUNDS, OVERVIEW_POSE, CONTENT_WIDTH, CONTENT_DEPTH,
} from '../../lib/three/airportLayout.ts';

const VIEW_W = 1440, VIEW_H = 900;
// The dashboard chrome eats these edges: top bar 48, left rail 78, camera cluster ~64,
// right panel 340 (only when a project is selected, so the overview is judged without it).
// The bottom progress strip was removed from the interface, which gave back ~90px.
const SAFE = { left: 78 / VIEW_W, right: 1, top: 48 / VIEW_H, bottom: 1 - 64 / VIEW_H };

function project(pose: typeof OVERVIEW_POSE, p: [number, number, number]) {
  const cam = new PerspectiveCamera(pose.fov, VIEW_W / VIEW_H, 0.5, 900);
  cam.position.set(...(pose.position as [number, number, number]));
  cam.lookAt(new Vector3(...(pose.lookAt as [number, number, number])));
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new Vector3(...p).project(cam);
  return { u: (v.x + 1) / 2, v: (1 - v.y) / 2 };
}

console.log(`content ${CONTENT_WIDTH.toFixed(0)} x ${CONTENT_DEPTH.toFixed(0)}`);
console.log('pose eye', OVERVIEW_POSE.position.map((n) => +n.toFixed(1)), 'look', OVERVIEW_POSE.lookAt.map((n) => +n.toFixed(1)), 'fov', OVERVIEW_POSE.fov);
console.log('\nzone centres in frame (u,v as fractions; safe area u 0.05..1, v 0.05..0.83):');
let worst = '';
for (const id of ZONE_IDS) {
  const { u, v } = project(OVERVIEW_POSE, AIRPORT_ZONES[id].centre);
  const off = u < SAFE.left || u > SAFE.right || v < SAFE.top || v > SAFE.bottom;
  if (off) worst += ` ${id}`;
  console.log(`  ${id.padEnd(15)} u ${u.toFixed(3)}  v ${v.toFixed(3)} ${off ? '  << OUTSIDE SAFE AREA' : ''}`);
}
const corners: [number, number, number][] = [
  [CONTENT_BOUNDS.minX, 0, CONTENT_BOUNDS.minZ],
  [CONTENT_BOUNDS.maxX, 0, CONTENT_BOUNDS.minZ],
  [CONTENT_BOUNDS.minX, 0, CONTENT_BOUNDS.maxZ],
  [CONTENT_BOUNDS.maxX, 0, CONTENT_BOUNDS.maxZ],
];
const pts = corners.map((c) => project(OVERVIEW_POSE, c));
const us = pts.map((p) => p.u), vs = pts.map((p) => p.v);
console.log('\nsite corners  u', us.map((n) => n.toFixed(2)).join(' '), ' v', vs.map((n) => n.toFixed(2)).join(' '));
const fillU = Math.min(1, Math.max(...us)) - Math.max(0, Math.min(...us));
const fillV = Math.min(1, Math.max(...vs)) - Math.max(0, Math.min(...vs));
console.log(`frame fill: ${(fillU * 100).toFixed(0)}% wide x ${(fillV * 100).toFixed(0)}% tall`);
const clipped = Math.min(...us) < 0 || Math.max(...us) > 1 || Math.min(...vs) < 0 || Math.max(...vs) > 1;
console.log(clipped ? 'SITE IS CROPPED at the frame edge' : 'whole site inside the frame');
console.log(worst ? `zones outside the chrome-free area:${worst}` : 'every zone centre is in the chrome-free area');
