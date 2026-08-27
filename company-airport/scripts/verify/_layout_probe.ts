import {
  AIRPORT_ZONES, ZONE_IDS, zoneEnvelope, CONTENT_BOUNDS, SITE_BOUNDS,
  SITE_CENTRE, CONTENT_WIDTH, CONTENT_DEPTH, OVERVIEW_POSE, RUNWAYS,
  TAXIWAY_ALPHA, SERVICE_ROAD, WORKS_AREA, CLIENT_AIRPORT, RUNWAY_WAYPOINTS,
} from '../../lib/three/airportLayout.ts';

console.log('CONTENT_BOUNDS', CONTENT_BOUNDS, `${CONTENT_WIDTH.toFixed(0)} x ${CONTENT_DEPTH.toFixed(0)}`);
console.log('SITE_BOUNDS   ', SITE_BOUNDS);
console.log('SITE_CENTRE   ', SITE_CENTRE.map(n => +n.toFixed(1)));
console.log('OVERVIEW eye  ', OVERVIEW_POSE.position.map(n => +n.toFixed(1)), 'look', OVERVIEW_POSE.lookAt.map(n => +n.toFixed(1)), 'fov', OVERVIEW_POSE.fov);
console.log('WORKS_AREA    ', WORKS_AREA);
console.log('\nzones:');
for (const id of ZONE_IDS) {
  const e = zoneEnvelope(AIRPORT_ZONES[id]);
  console.log(`  ${id.padEnd(15)} centre ${String(AIRPORT_ZONES[id].centre[0]).padStart(5)},${String(AIRPORT_ZONES[id].centre[2]).padStart(5)}  env x ${e.minX.toFixed(0).padStart(5)}..${e.maxX.toFixed(0).padStart(5)}  z ${e.minZ.toFixed(0).padStart(5)}..${e.maxZ.toFixed(0).padStart(5)}`);
}
console.log('\nairfield:');
for (const r of RUNWAYS) console.log(`  ${r.id} x ${r.centreX} (${(r.centreX-r.width).toFixed(0)}..${(r.centreX+r.width).toFixed(0)})  z ${r.minZ}..${r.maxZ}  ${r.designators.join('/')}`);
console.log(`  alpha  x ${TAXIWAY_ALPHA.centreX}  z ${TAXIWAY_ALPHA.minZ}..${TAXIWAY_ALPHA.maxZ}`);
console.log(`  road   z ${SERVICE_ROAD.centreZ}  x ${SERVICE_ROAD.minX}..${SERVICE_ROAD.maxX}`);
console.log('\nwaypoints:');
for (const k of ['runway1','runway2'] as const) {
  const w = RUNWAY_WAYPOINTS[k];
  console.log(`  ${k}: hold ${w.holdShort.map(n=>+n.toFixed(0))} thr ${w.threshold.map(n=>+n.toFixed(0))} rot ${w.rotate.map(n=>+n.toFixed(0))} end ${w.departureEnd.map(n=>+n.toFixed(0))}`);
}
console.log('\nclient strip x', CLIENT_AIRPORT.strip.centreX, 'z', CLIENT_AIRPORT.strip.minZ, '..', CLIENT_AIRPORT.strip.maxZ, 'stand', CLIENT_AIRPORT.stand);

// Does Taxiway Alpha cross any zone envelope? (It is exempt from assertZonesDisjoint, but a
// taxiway running through an apron's reserved ring is still wrong.)
const ax0 = TAXIWAY_ALPHA.centreX - TAXIWAY_ALPHA.width, ax1 = TAXIWAY_ALPHA.centreX + TAXIWAY_ALPHA.width;
for (const id of ZONE_IDS) {
  const e = zoneEnvelope(AIRPORT_ZONES[id]);
  if (ax0 < e.maxX && e.minX < ax1 && TAXIWAY_ALPHA.minZ < e.maxZ && e.minZ < TAXIWAY_ALPHA.maxZ) {
    console.log(`  !! Taxiway Alpha passes through ${id}'s envelope`);
  }
}
for (const r of RUNWAYS) {
  const rx0 = r.centreX - r.width, rx1 = r.centreX + r.width;
  for (const id of ZONE_IDS) {
    const e = zoneEnvelope(AIRPORT_ZONES[id]);
    if (rx0 < e.maxX && e.minX < rx1 && r.minZ < e.maxZ && e.minZ < r.maxZ) {
      console.log(`  !! ${r.id} passes through ${id}'s envelope`);
    }
  }
}
console.log('\n(assertZonesDisjoint ran at import — no throw means every zone is clear of every other)');
