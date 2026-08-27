import { computeStandLayout, gateApronFootprint, createGateStand } from '../../lib/three/gateLayout.ts';
for (const n of [5, 6]) {
  const stands = computeStandLayout(n);
  const fp = gateApronFootprint(n);
  console.log(`fleet ${n}: apron footprint ${fp[0].toFixed(0)} x ${fp[1].toFixed(0)}, ${stands.length} stands`);
  for (const s of stands) console.log(`   ${s.id.padEnd(4)} (${s.position[0].toFixed(1)}, ${s.position[2].toFixed(1)}) heading ${s.heading.toFixed(2)}`);
  const plus = createGateStand(n);
  console.log(`   +    (${plus.position[0].toFixed(1)}, ${plus.position[2].toFixed(1)})`);
}
