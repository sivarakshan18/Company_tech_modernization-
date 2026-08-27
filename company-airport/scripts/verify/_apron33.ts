import { computeStandLayout, gateApronFootprint, createGateStand } from '../../lib/three/gateLayout.ts';
import { AIRPORT_ZONES, zoneEnvelope } from '../../lib/three/airportLayout.ts';
for (const n of [32]) {
  const stands = computeStandLayout(n);
  const [w, d] = gateApronFootprint(n);
  const c = AIRPORT_ZONES.gateApron.centre;
  console.log(`fleet ${n}: ${stands.length} stands, apron ${w.toFixed(0)} x ${d.toFixed(0)}`);
  console.log(`  paving x ${(c[0]-w/2).toFixed(0)}..${(c[0]+w/2).toFixed(0)}  z ${(c[2]-d/2).toFixed(0)}..${(c[2]+d/2).toFixed(0)}`);
  const rows = new Map<string, number>();
  for (const s of stands) {
    const row = s.id[0];
    rows.set(row, (rows.get(row) ?? 0) + 1);
  }
  console.log('  per row:', [...rows.entries()].map(([r, n2]) => `${r}=${n2}`).join(' '));
  const hero = zoneEnvelope(AIRPORT_ZONES.heroStand);
  console.log(`  apron paving maxX ${(c[0]+w/2).toFixed(1)} vs heroStand env minX ${hero.minX} -> ${(hero.minX - (c[0]+w/2)).toFixed(1)} clear`);
  const plus = createGateStand(n);
  console.log(`  create gate at (${plus.position[0].toFixed(0)}, ${plus.position[2].toFixed(0)})`);
}
