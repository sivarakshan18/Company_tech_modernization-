// One-off build tool (not part of the app runtime) — bakes this repo's Phase 1-9
// procedural primitive geometry into real .glb files under public/models/, per
// Phase 10 (Visual Polish). Run with `node scripts/generate-glb-assets.mjs`, then
// `npm run models:compress` to Meshopt-compress the output in place.
//
// Only STATIC, non-data-driven geometry is baked here: the aircraft airframe shell
// (fuselage/tailFin/wings — shared by the instanced tarmac fleet and the exploded
// view's base body), the terminal building shell, and the control tower. The
// per-project exploded tech parts (lib/three/explodedAircraftLayout.ts) stay
// procedural on purpose — their count/position/material is driven by each project's
// actual techStack at render time, which doesn't fit a fixed-hierarchy GLB. Likewise
// Terminal's per-flight departure-screen status bars stay procedural children layered
// on top of the loaded GLB shell.
//
// Dimensions below must stay in sync with lib/three/aircraftLayout.ts,
// components/scene/Terminal.tsx, and components/scene/ControlTower.tsx — this script
// intentionally duplicates those numbers rather than importing the .tsx/.ts sources
// (no ts-node/tsx in this project's toolchain), since it's a run-once generator, not
// app code.

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob
      .arrayBuffer()
      .then((buf) => {
        this.result = buf;
        this.onload?.({ target: this });
        this.onloadend?.({ target: this });
      })
      .catch((err) => this.onerror?.(err));
  }
  readAsDataURL(blob) {
    blob
      .arrayBuffer()
      .then((buf) => {
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${Buffer.from(buf).toString('base64')}`;
        this.onload?.({ target: this });
        this.onloadend?.({ target: this });
      })
      .catch((err) => this.onerror?.(err));
  }
};

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'public', 'models');
mkdirSync(OUT_DIR, { recursive: true });

const exporter = new GLTFExporter();

async function exportGLB(group, filename) {
  const result = await new Promise((resolve, reject) => {
    exporter.parse(group, resolve, reject, { binary: true });
  });
  const outPath = join(OUT_DIR, filename);
  writeFileSync(outPath, Buffer.from(result));
  console.log(`wrote ${outPath} (${result.byteLength} bytes)`);
}

function box(name, size, position = [0, 0, 0], rotation = [0, 0, 0], materialOpts = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.4, ...materialOpts }),
  );
  mesh.name = name;
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  return mesh;
}

function cylinder(name, args, position = [0, 0, 0], materialOpts = {}) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(...args),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.4, ...materialOpts }),
  );
  mesh.name = name;
  mesh.position.set(...position);
  return mesh;
}

// ── Aircraft airframe (lib/three/aircraftLayout.ts) ────────────────────────────────
//
// Like checkin-desk.glb, this is a REPLACEABLE asset slot: the shipped airframe is a
// downloaded airliner normalized by scripts/normalize-aircraft-model.mjs, and what this
// block builds is only the fallback used when no such asset is present. The marker guard
// below keeps `npm run models:generate` from silently overwriting the real aircraft.
// Both markers live in node names, which sit in the glb's uncompressed JSON chunk and
// survive the Meshopt pass, so a substring check over the file is enough.
const GENERATED_AIRFRAME_MARKER = 'AERIS_GENERATED_AIRCRAFT_AIRFRAME';
const NORMALIZED_AIRFRAME_MARKER = 'AERIS_NORMALIZED_AIRFRAME';
// Unscaled — AIRCRAFT_SCALE is still applied per-instance at runtime, unchanged.
//
// Phase 12 replaced the four-box stand-in with a real airliner silhouette: a tapered
// tube fuselage with nose and tail cones, swept tapered wings carrying underslung
// nacelles, and a swept vertical fin. The reference video's fleet is unmistakably
// aircraft-shaped at a glance, and box primitives were the single biggest tell that
// the scene was a diagram rather than a digital twin.
//
// Parts are built in ABSOLUTE aircraft coordinates (nose toward +X, fin up, wings
// along ±Z) and merged into one geometry, which is emitted un-recentred. That matters
// because the runtime reads bare `nodes.airframe.geometry` and positions it directly at
// parkingSlotPosition — a mesh transform baked into the GLB would simply be discarded,
// so the vertex data itself has to already sit on the aircraft's own origin.
const airframePath = join(OUT_DIR, 'aircraft-airframe.glb');
const existingAirframe = existsSync(airframePath) ? readFileSync(airframePath) : null;
if (existingAirframe && !existingAirframe.includes(GENERATED_AIRFRAME_MARKER)) {
  const normalized = existingAirframe.includes(NORMALIZED_AIRFRAME_MARKER);
  console.log(
    `skipped aircraft-airframe.glb — ${normalized ? 'a normalized third-party airframe' : 'a non-generated asset'} is already in place`,
  );
} else {
  const AIRFRAME_MATERIAL = { roughness: 0.55, metalness: 0.15 };

  // CylinderGeometry/BoxGeometry are indexed while ExtrudeGeometry is not, and
  // mergeGeometries refuses a mix — normalise everything to non-indexed first.
  const flat = (geometry) => (geometry.index ? geometry.toNonIndexed() : geometry);
  const merge = (geometries) => mergeGeometries(geometries.map(flat), false);

  /** Cylinder whose axis runs along X instead of three's default Y. */
  function tube(radiusFront, radiusRear, length, segments = 20) {
    const geometry = new THREE.CylinderGeometry(radiusFront, radiusRear, length, segments);
    geometry.rotateZ(-Math.PI / 2);
    return geometry;
  }

  /**
   * Flat aerofoil planform. `points` are [spanwise, chordwise] pairs; the result has
   * chord along X, thickness along Y and span along -Z, so it can be mirrored for the
   * opposite wing by negating Z.
   */
  function planform(points, thickness) {
    const shape = new THREE.Shape();
    points.forEach(([u, v], index) => (index === 0 ? shape.moveTo(u, v) : shape.lineTo(u, v)));
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    geometry.rotateY(Math.PI / 2);
    return geometry;
  }

  // `recentre: false` keeps a part on the aircraft's own origin. The fuselage must
  // stay there because the runtime positions it AT parkingSlotPosition with a zero
  // offset — recentring it would shift every other part's offset out of alignment.
  function partMesh(name, geometry, recentre = true) {
    geometry.computeBoundingBox();
    const centre = new THREE.Vector3();
    geometry.boundingBox.getCenter(centre);
    if (recentre) {
      geometry.translate(-centre.x, -centre.y, -centre.z);
    } else {
      centre.set(0, 0, 0);
    }
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: '#ffffff', ...AIRFRAME_MATERIAL }),
    );
    mesh.name = name;
    console.log(
      `  ${name} offset: [${centre.x.toFixed(3)}, ${centre.y.toFixed(3)}, ${centre.z.toFixed(3)}]`,
    );
    return mesh;
  }

  // Fuselage: constant-section barrel, tapered nose cone, upswept tail cone, and the
  // horizontal stabilisers (they belong to the tail body, not to the fin part).
  const barrel = tube(0.42, 0.42, 2.0);
  const nose = tube(0.1, 0.42, 0.62);
  nose.translate(1.31, 0, 0);
  const tailCone = tube(0.42, 0.13, 0.84);
  tailCone.translate(-1.42, 0.09, 0);
  const stabiliser = planform(
    [
      [0, 0.34],
      [0.72, 0.02],
      [0.72, -0.16],
      [0, -0.34],
    ],
    0.08,
  );
  const stabiliserRight = stabiliser.clone();
  stabiliserRight.translate(-1.5, 0.16, 0);
  const stabiliserLeft = stabiliser.clone();
  stabiliserLeft.scale(1, 1, -1);
  stabiliserLeft.translate(-1.5, 0.16, 0);

  const fuselage = merge([barrel, nose, tailCone, stabiliserRight, stabiliserLeft]);

  // Wing: swept, tapered planform with an underslung nacelle at mid-span.
  function wing(mirror) {
    const panel = planform(
      [
        [0, 0.82],
        [1.95, -0.06],
        [1.95, -0.5],
        [0, -0.78],
      ],
      0.13,
    );
    const nacelle = tube(0.16, 0.19, 0.56, 12);
    nacelle.translate(0.22, -0.24, -0.78);
    const pylon = new THREE.BoxGeometry(0.32, 0.2, 0.1);
    pylon.translate(0.1, -0.12, -0.78);
    const merged = merge([panel, nacelle, pylon]);
    // Root sits just outboard of the fuselage skin.
    merged.translate(0.12, -0.12, -0.34);
    if (mirror) merged.scale(1, 1, -1);
    return merged;
  }

  // Vertical fin: swept back, tapered toward the tip.
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0.42);
  finShape.lineTo(0.92, 0.12);
  finShape.lineTo(0.92, -0.2);
  finShape.lineTo(0, -0.46);
  finShape.closePath();
  const fin = new THREE.ExtrudeGeometry(finShape, { depth: 0.1, bevelEnabled: false });
  // Shape-space u is spanwise (here vertical) and v is chordwise, so the fin only
  // needs the extrusion axis swung from Z to Z-thin/vertical-span orientation.
  fin.rotateZ(Math.PI / 2);
  fin.translate(-1.42, 0.4, -0.05);

  // Emitted as ONE node named `airframe`, not four named parts.
  //
  // The runtime contract (lib/three/aircraftLayout.ts's AIRFRAME_NODE_NAME) is a single
  // merged airframe, because the shipped asset is now a real downloaded airliner that
  // arrives already assembled. This fallback has to satisfy the same contract or the two
  // sources would not be interchangeable. Every part below is already built in absolute
  // aircraft coordinates, so merging them needs no offsets — and the hand-maintained
  // AIRCRAFT_PART_OFFSETS table that used to mirror them is gone with them.
  const airframe = merge([fuselage, fin, wing(true), wing(false)]);

  const group = new THREE.Group();
  group.name = GENERATED_AIRFRAME_MARKER;
  group.add(partMesh('airframe', airframe, false));

  await exportGLB(group, 'aircraft-airframe.glb');
}

// ── Terminal building shell (components/scene/Terminal.tsx) ────────────────────────
// The digital flight-screen status bars are per-flight/dynamic and stay procedural;
// only the screen's backing panel ships in the GLB.
{
  // Gate/terminal signage is the cyan ops accent.
  const PALETTE_ACCENT = '#00e5ff';
  // Phase 13 sized the terminal to its zone in lib/three/airportLayout.ts (checkIn,
  // footprint 46 x 26). The old 10 x 4 x 6 shell was authored for a 48-unit site and read
  // as a shed once the airport spread out to 456 units. The check-in HALL itself did not
  // grow — desk bays are still human-scaled — the building around them did, and gained
  // five bays instead of three.
  //
  // Kept in sync with components/scene/CheckInDesks.tsx by hand (see the header note
  // about this script not being able to import the .ts sources).
  const SHELL_WIDTH = 34;
  const SHELL_HEIGHT = 5;
  const SHELL_DEPTH = 16;
  const FACADE_Z = SHELL_DEPTH / 2;
  const ENTRANCE_Z = 10.0;
  const DESK_OFFSETS = [
    [-12, ENTRANCE_Z],
    [-6, ENTRANCE_Z],
    [0, ENTRANCE_Z],
    [6, ENTRANCE_Z],
    [12, ENTRANCE_Z],
  ];

  const group = new THREE.Group();
  group.name = 'TerminalShell';

  group.add(
    box('shell', [SHELL_WIDTH, SHELL_HEIGHT, SHELL_DEPTH], [0, 0, 0], [0, 0, 0], {
      color: '#2a363e',
      roughness: 0.75,
      metalness: 0.12,
    }),
  );
  group.add(
    box('roofline', [SHELL_WIDTH + 1.2, 0.4, SHELL_DEPTH + 1.2], [0, SHELL_HEIGHT / 2 + 0.2, 0], [0, 0, 0], {
      color: '#48565f',
      roughness: 0.8,
      metalness: 0.08,
    }),
  );
  group.add(
    box('glazedBand', [SHELL_WIDTH - 1, 2.4, 0.05], [0, 0.2, FACADE_Z + 0.01], [0, 0, 0], {
      color: '#16232a',
      emissive: '#0d2b2a',
      emissiveIntensity: 0.22,
      roughness: 0.15,
      metalness: 0.75,
      transparent: true,
      opacity: 0.85,
    }),
  );
  group.add(
    box('signageBand', [14, 0.15, 0.06], [0, SHELL_HEIGHT / 2 + 0.6, FACADE_Z + 0.1], [0, 0, 0], {
      color: PALETTE_ACCENT,
      emissive: PALETTE_ACCENT,
      emissiveIntensity: 1.1,
    }),
  );

  const screenGroup = new THREE.Group();
  screenGroup.name = 'screenBackingGroup';
  screenGroup.position.set(-13, 1.2, FACADE_Z + 0.05);
  const screenBacking = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 4),
    new THREE.MeshStandardMaterial({ color: '#0a0f13', emissive: '#0a2f2b', emissiveIntensity: 0.35 }),
  );
  screenBacking.name = 'screenBacking';
  screenGroup.add(screenBacking);
  group.add(screenGroup);

  // The check-in desks themselves are NOT baked into the terminal shell any more —
  // they ship as their own checkin-desk.glb (see the placeholder block below) so a
  // downloaded third-party desk asset can replace them without regenerating this
  // building. components/scene/CheckInDesks.tsx places them at DESK_OFFSETS/ENTRANCE_Z,
  // which is why those constants stay here; the floor guides below still mark each bay.

  DESK_OFFSETS.forEach(([x], index) => {
    const guide = new THREE.Mesh(
      new THREE.PlaneGeometry(0.35, 3.2),
      new THREE.MeshStandardMaterial({
        color: PALETTE_ACCENT,
        emissive: PALETTE_ACCENT,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.5,
      }),
    );
    guide.name = `floorGuide${index}`;
    // Queue guides sit on the customer side, in front of the desks (which span
    // roughly ENTRANCE_Z +/- 0.76 once scaled), not between them and the building.
    guide.position.set(x, -SHELL_HEIGHT / 2 + 0.02, ENTRANCE_Z + 3.2);
    guide.rotation.set(-Math.PI / 2, 0, 0);
    group.add(guide);
  });

  await exportGLB(group, 'terminal.glb');
}

// ── Check-in desk (components/scene/CheckInDesks.tsx) ─────────────────────────────
// Modelled after the low-poly reference at
// https://sketchfab.com/3d-models/airport-check-in-desk-d5efee1fedff4dfab4a89357b7bacb61
// — its *form* only (stepped counter with recessed front slots, twin baggage belts
// running back between side rails, two scanner units with dome lights on a back panel,
// an agent monitor, and a display on a pole). The reference's pale blue is deliberately
// NOT reproduced: this scene is near-black with teal as its only saturated accent (see
// lib/three/palette.ts), and a light-blue prop reads as a foreign object in it. Colours
// map onto the existing palette instead, with the reference's orange dome becoming the
// amber "at risk" token, which already exists here.
//
// This is original geometry built from the reference's public thumbnail, not the
// author's mesh. To use the actual asset instead, run
//   npm run models:fetch -- <sketchfab-url> checkin-desk
// which overwrites this file — hence the marker guard below, which keeps a re-run of
// this generator from clobbering a downloaded asset. The marker is the root node's
// name; node names live in the glb's uncompressed JSON chunk and survive the Meshopt
// pass, so a plain substring check over the file is enough. (Check it with `grep -ac`,
// not `grep -c` — the latter reports nothing useful on a binary file.)
const GENERATED_DESK_MARKER = 'AERIS_GENERATED_CHECKIN_DESK';
{
  const deskPath = join(OUT_DIR, 'checkin-desk.glb');
  const existing = existsSync(deskPath) ? readFileSync(deskPath) : null;

  if (existing && !existing.includes(GENERATED_DESK_MARKER)) {
    console.log('skipped checkin-desk.glb — a non-generated asset is already in place');
  } else {
    // lib/three/palette.ts values, duplicated here for the same reason every other
    // constant in this script is (no ts-node to import the .ts source from a .mjs).
    const SLATE = '#242F36';
    const SLATE_LIGHT = '#48565F';
    const OBSIDIAN = '#070B0E';
    const TEAL = '#0FBFA8';
    const AMBER = '#FAB005';

    const light = { color: SLATE_LIGHT, roughness: 0.55, metalness: 0.28 };
    const dark = { color: SLATE, roughness: 0.7, metalness: 0.2 };
    const panel = { color: OBSIDIAN, roughness: 0.92, metalness: 0.05 };
    const screen = { color: OBSIDIAN, emissive: TEAL, emissiveIntensity: 0.16, roughness: 0.3 };
    const accent = { color: TEAL, emissive: TEAL, emissiveIntensity: 0.9 };
    const dome = { color: AMBER, emissive: AMBER, emissiveIntensity: 1.4, roughness: 0.35 };

    // Authored base-at-origin, facing -Z (the glTF forward convention that
    // CheckInDesks.tsx's Math.PI Y-rotation assumes, putting the customer side away
    // from the terminal facade). +Z is the back, toward the building.
    const group = new THREE.Group();
    group.name = GENERATED_DESK_MARKER;

    // Counter: plinth, body, overhanging top, two recessed front slots, teal reveal.
    group.add(box('deskPlinth', [2.4, 0.14, 0.62], [0, 0.07, -0.3], [0, 0, 0], dark));
    group.add(box('deskBody', [2.36, 0.74, 0.58], [0, 0.51, -0.3], [0, 0, 0], light));
    group.add(box('deskTop', [2.5, 0.07, 0.72], [0, 0.915, -0.3], [0, 0, 0], light));
    group.add(box('deskSlotLeft', [0.86, 0.1, 0.02], [-0.62, 0.6, -0.6], [0, 0, 0], panel));
    group.add(box('deskSlotRight', [0.86, 0.1, 0.02], [0.62, 0.6, -0.6], [0, 0, 0], panel));
    group.add(box('deskAccent', [2.36, 0.03, 0.02], [0, 0.4, -0.6], [0, 0, 0], accent));

    // Baggage belts: dark beds recessed between three raised rails, on a support box.
    group.add(box('beltSupport', [1.6, 0.85, 1.0], [0, 0.45, 0.35], [0, 0, 0], dark));
    group.add(box('beltLeft', [0.55, 0.05, 1.0], [-0.38, 0.9, 0.35], [0, 0, 0], panel));
    group.add(box('beltRight', [0.55, 0.05, 1.0], [0.38, 0.9, 0.35], [0, 0, 0], panel));
    group.add(box('beltRailMid', [0.12, 0.14, 1.0], [0, 0.95, 0.35], [0, 0, 0], light));
    group.add(box('beltRailLeft', [0.1, 0.14, 1.0], [-0.7, 0.95, 0.35], [0, 0, 0], light));
    group.add(box('beltRailRight', [0.1, 0.14, 1.0], [0.7, 0.95, 0.35], [0, 0, 0], light));

    // Back panel + the two scanner heads the belts feed into, each with a dome light.
    group.add(box('backPanel', [1.7, 1.15, 0.1], [0, 0.72, 0.92], [0, 0, 0], light));
    [-0.38, 0.38].forEach((x, i) => {
      const side = i === 0 ? 'Left' : 'Right';
      group.add(box(`scanner${side}`, [0.56, 0.42, 0.34], [x, 1.28, 0.8], [0, 0, 0], light));
      group.add(box(`scannerMouth${side}`, [0.46, 0.3, 0.02], [x, 1.22, 0.62], [0, 0, 0], panel));
      group.add(cylinder(`scannerDome${side}`, [0.012, 0.07, 0.13, 10], [x, 1.55, 0.8], dome));
    });

    // Agent monitor on the counter top, tilted back toward the operator.
    group.add(box('monitorStand', [0.05, 0.16, 0.05], [-0.85, 1.03, -0.25], [0, 0, 0], light));
    group.add(box('monitorBezel', [0.38, 0.28, 0.02], [-0.85, 1.22, -0.235], [-0.18, 0, 0], light));
    group.add(box('monitorScreen', [0.32, 0.22, 0.02], [-0.85, 1.22, -0.26], [-0.18, 0, 0], screen));

    // Freestanding display on a pole at the right-hand end.
    group.add(cylinder('signBase', [0.09, 0.09, 0.06, 12], [0.95, 0.03, 0.15], dark));
    group.add(cylinder('signPole', [0.045, 0.045, 1.55, 12], [0.95, 0.8, 0.15], light));
    group.add(box('signFrame', [0.72, 0.5, 0.06], [0.95, 1.78, 0.15], [0, 0, 0], light));
    group.add(box('signScreen', [0.64, 0.42, 0.02], [0.95, 1.78, 0.12], [0, 0, 0], screen));

    await exportGLB(group, 'checkin-desk.glb');
  }
}

// ── Control tower (components/scene/ControlTower.tsx) — fully static ───────────────
{
  const group = new THREE.Group();
  group.name = 'AERIS_GENERATED_CONTROL_TOWER';

  group.add(cylinder('towerBase', [1.4, 1.8, 16, 16], [0, 8, 0], { color: '#2a363e', roughness: 0.7, metalness: 0.12 }));
  group.add(cylinder('towerTop', [3, 3, 2.4, 16], [0, 17, 0], { color: '#3a4750', roughness: 0.6, metalness: 0.18 }));

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 16),
    new THREE.MeshStandardMaterial({ color: '#0fbfa8', emissive: '#0fbfa8', emissiveIntensity: 2.2 }),
  );
  beacon.name = 'towerBeacon';
  beacon.position.set(0, 12.3, 0);
  group.add(beacon);

  // Marker guard, the checkin-desk precedent: control-tower.glb is now a DOWNLOADED asset
  // (abass20's "Air Traffic Control Tower", CC-BY), and a re-run of this generator would
  // silently replace a real building with the primitive cylinders it superseded. The root
  // node's name is the marker; node names live in the glb's uncompressed JSON chunk and
  // survive the Meshopt pass, so a substring check over the file is enough.
  const towerPath = join(OUT_DIR, 'control-tower.glb');
  const existingTower = existsSync(towerPath) ? readFileSync(towerPath) : null;
  if (existingTower && !existingTower.includes('AERIS_GENERATED_CONTROL_TOWER')) {
    console.log('skipped control-tower.glb — a non-generated asset is already in place');
  } else {
    await exportGLB(group, 'control-tower.glb');
  }
}

// ── Departure board gantry (components/scene/DepartureBoardStructure.tsx) ─────────
// Step 6 used to have no geometry at all: its camera keyframe pointed at open ground.
// This is the landmark it now points at — a freestanding board on the airside plaza
// between check-in and the gate apron, the thing you walk past on the way to a gate.
// The live status ROWS stay procedural on top of it (their count/width/colour is driven
// by Flight data), exactly as the terminal's flight screen works.
{
  const marker = 'AERIS_GENERATED_DEPARTURE_BOARD';
  const path = join(OUT_DIR, 'departure-board.glb');
  const existing = existsSync(path) ? readFileSync(path) : null;
  if (existing && !existing.includes(marker)) {
    console.log('skipped departure-board.glb — a non-generated asset is already in place');
  } else {
    const SLATE = '#2a363e';
    const SLATE_LIGHT = '#48565f';
    const TEAL = '#0fbfa8';

    const group = new THREE.Group();
    group.name = marker;

    // Authored facing +Z, toward the terminal — the direction people arrive from.
    group.add(cylinder('boardPylonLeft', [0.4, 0.55, 4.5, 12], [-6, 2.25, 0], { color: SLATE, roughness: 0.7, metalness: 0.25 }));
    group.add(cylinder('boardPylonRight', [0.4, 0.55, 4.5, 12], [6, 2.25, 0], { color: SLATE, roughness: 0.7, metalness: 0.25 }));
    group.add(box('boardBeam', [13, 0.4, 0.9], [0, 4.7, 0], [0, 0, 0], { color: SLATE_LIGHT, roughness: 0.8, metalness: 0.1 }));
    group.add(box('boardHousing', [16, 5, 0.6], [0, 7.4, 0], [0, 0, 0], { color: SLATE, roughness: 0.75, metalness: 0.15 }));
    group.add(
      box('boardScreen', [14.8, 4.2, 0.06], [0, 7.3, 0.34], [0, 0, 0], {
        color: '#0a0f13',
        emissive: '#0a2f2b',
        emissiveIntensity: 0.4,
        roughness: 0.2,
        metalness: 0.5,
      }),
    );
    group.add(
      box('boardHeader', [14.8, 0.3, 0.08], [0, 9.6, 0.36], [0, 0, 0], {
        color: TEAL,
        emissive: TEAL,
        emissiveIntensity: 1.2,
      }),
    );
    // Plaza kerb, so the board reads as standing on something rather than floating.
    group.add(box('boardPlinth', [18, 0.3, 4], [0, 0.15, 0], [0, 0, 0], { color: SLATE, roughness: 0.9, metalness: 0.05 }));

    await exportGLB(group, 'departure-board.glb');
  }
}

// ── Fuel farm (components/scene/FuelFarm.tsx) ─────────────────────────────────────
// The "fuel" half of step 8. Storage tanks and bowsers, pushed to the site periphery and
// linked to the service pad by road rather than taxiway, the way a real fuel farm is.
{
  const marker = 'AERIS_GENERATED_FUEL_FARM';
  const path = join(OUT_DIR, 'fuel-farm.glb');
  const existing = existsSync(path) ? readFileSync(path) : null;
  if (existing && !existing.includes(marker)) {
    console.log('skipped fuel-farm.glb — a non-generated asset is already in place');
  } else {
    const SLATE = '#27333d';
    const SLATE_LIGHT = '#4a5a62';
    // Amber, not the ops accent: hazard and safety lighting is amber everywhere in the
    // real world, and cyan is reserved for "the user selected this".
    const AMBER = '#ffb52e';
    const metal = { color: SLATE_LIGHT, roughness: 0.4, metalness: 0.7 };

    const group = new THREE.Group();
    group.name = marker;

    const tankSpots = [
      [-7, -6],
      [7, -6],
      [-7, 4],
      [7, 4],
    ];
    tankSpots.forEach(([x, z], index) => {
      group.add(cylinder(`fuelTank${index}`, [3.2, 3.2, 5, 20], [x, 2.5, z], metal));
      group.add(cylinder(`fuelTankCap${index}`, [3.3, 3.3, 0.3, 20], [x, 5.15, z], { color: SLATE, roughness: 0.6, metalness: 0.4 }));
      // Hazard band, the one saturated colour on the farm.
      group.add(
        cylinder(`fuelTankBand${index}`, [3.25, 3.25, 0.2, 20], [x, 1.1, z], {
          color: AMBER,
          emissive: AMBER,
          emissiveIntensity: 1.1,
        }),
      );
    });

    // Pipe rack running between the tank rows.
    group.add(cylinder('fuelPipe', [0.3, 0.3, 22, 10], [0, 1.4, -1], { ...metal, roughness: 0.5 }));
    group.rotation.set(0, 0, 0);
    const pipe = group.getObjectByName('fuelPipe');
    if (pipe) pipe.rotation.set(0, 0, Math.PI / 2);
    for (let i = 0; i < 4; i += 1) {
      group.add(box(`fuelPipeSupport${i}`, [0.35, 1.4, 0.35], [-9 + i * 6, 0.7, -1], [0, 0, 0], { color: SLATE, roughness: 0.8, metalness: 0.15 }));
    }

    // Two bowsers waiting on the pad edge.
    [
      [-9, 9],
      [-3, 9],
    ].forEach(([x, z], index) => {
      group.add(cylinder(`bowserBarrel${index}`, [0.85, 0.85, 3.4, 12], [x, 1.15, z], metal));
      const barrel = group.getObjectByName(`bowserBarrel${index}`);
      if (barrel) barrel.rotation.set(0, 0, Math.PI / 2);
      group.add(box(`bowserCab${index}`, [1.4, 1.2, 1.5], [x + 2.5, 0.85, z], [0, 0, 0], { color: SLATE_LIGHT, roughness: 0.6, metalness: 0.3 }));
    });

    await exportGLB(group, 'fuel-farm.glb');
  }
}

// ── Upgrade hangar (components/scene/UpgradeHangar.tsx) ───────────────────────────
// The "upgrade" half of step 8, and the reason the aircraft taxis anywhere in that step:
// an open-fronted maintenance shed whose mouth faces the service stand.
{
  const marker = 'AERIS_GENERATED_UPGRADE_HANGAR';
  const path = join(OUT_DIR, 'upgrade-hangar.glb');
  const existing = existsSync(path) ? readFileSync(path) : null;
  if (existing && !existing.includes(marker)) {
    console.log('skipped upgrade-hangar.glb — a non-generated asset is already in place');
  } else {
    const SLATE = '#27333d';
    const SLATE_LIGHT = '#46545e';
    // Safety lighting on a maintenance hangar is amber for the same reason it is on the
    // fuel farm.
    const AMBER = '#ffb52e';

    const group = new THREE.Group();
    group.name = marker;

    // Authored with the opening facing -Z; the runtime component turns it to face its
    // service stand. Sized so the hero aircraft (about 7 units across the wings at
    // HERO_SCALE) clears the mouth with room for a work platform either side.
    const shell = { color: SLATE, roughness: 0.8, metalness: 0.12 };
    group.add(box('hangarBack', [18, 9, 0.6], [0, 4.5, 6], [0, 0, 0], shell));
    group.add(box('hangarSideLeft', [0.6, 9, 12], [-8.7, 4.5, 0], [0, 0, 0], shell));
    group.add(box('hangarSideRight', [0.6, 9, 12], [8.7, 4.5, 0], [0, 0, 0], shell));
    group.add(box('hangarRoof', [19, 0.7, 13], [0, 9.2, 0], [0, 0, 0], { color: SLATE_LIGHT, roughness: 0.85, metalness: 0.08 }));
    group.add(box('hangarLintel', [18, 1.6, 0.7], [0, 8.2, -6], [0, 0, 0], { color: SLATE_LIGHT, roughness: 0.8, metalness: 0.1 }));
    // Lit interior band — the hangar has to read as occupied from outside, and this is
    // the only thing that does it without a light source inside.
    group.add(
      box('hangarGlow', [17, 0.3, 0.1], [0, 1.2, 5.6], [0, 0, 0], {
        color: AMBER,
        emissive: AMBER,
        emissiveIntensity: 1.6,
      }),
    );
    group.add(
      box('hangarSignBand', [12, 0.28, 0.1], [0, 8.9, -6.4], [0, 0, 0], {
        color: AMBER,
        emissive: AMBER,
        emissiveIntensity: 1.3,
      }),
    );
    // Work platforms flanking the stand.
    group.add(box('hangarPlatformLeft', [1.6, 2.4, 5], [-6.6, 1.2, -1], [0, 0, 0], { color: SLATE_LIGHT, roughness: 0.7, metalness: 0.25 }));
    group.add(box('hangarPlatformRight', [1.6, 2.4, 5], [6.6, 1.2, -1], [0, 0, 0], { color: SLATE_LIGHT, roughness: 0.7, metalness: 0.25 }));

    await exportGLB(group, 'upgrade-hangar.glb');
  }
}

console.log('Done.');
