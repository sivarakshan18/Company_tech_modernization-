'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import type { Group, Mesh, Object3D } from 'three';

import { CheckInCanopy } from '@/components/scene/CheckInCanopy';
import { TerminalSignLights } from '@/components/scene/TerminalSignLights';
import { TerminalGates } from '@/components/scene/TerminalGates';
import { AIRPORT_ZONES, TERMINAL_BAY, TERMINAL_FOOTPRINT } from '@/lib/three/airportLayout';
import { useFittedModel } from '@/lib/three/fittedModel';
import { useFocusHandlers } from '@/components/scene/useFocusable';
import { useScenePalette, useThemedStructureTint } from '@/lib/three/sceneTheme';
import { FLIGHT_STATUS_COLOR } from '@/lib/hud/flightStatus';
import { useAppStore } from '@/store';

// Terminal building (step 2: Check-In).
//
// The shell is now assetfactory's "Airport Buildings" — a real glazed terminal — rather
// than the generated box that stood here before. It is MEASURED and fitted at runtime
// (useFittedModel), and every anchor below is derived from that measurement, so a
// replacement building needs no code change.
//
// The digital flight screen's per-flight status bars stay procedural on top, because their
// count/width/colour is driven by live `Flight` data and cannot be baked into a fixed GLB.
// The check-in desks were later split back out of that shell into their own
// checkin-desk.glb (see CheckInDesks) so a third-party desk asset can replace them
// without regenerating the whole building.
//
// No 3D <Text> anywhere in this component — drei's <Text> (troika-three-text)
// reliably loses the WebGL context under this environment's software renderer (see
// the CLAUDE.md gotcha). Signage reads as colored bars/blocks instead of literal
// glyphs; the 2D HUD panels already carry the real text.
const TERMINAL_MODEL_URL = '/models/terminal-building.glb';

/**
 * The rotation that makes the building fit its zone.
 *
 * The asset (assetfactory's "Airport Buildings", module `07.Modulo1`) measures
 * 42.2 x 32.42 x 70.6 — its LONG axis is Z. The checkIn zone runs east-west, so baking -90
 * degrees about Y puts that length on X and the facade faces the apron.
 *
 * The bay itself lives in lib/three/airportLayout.ts alongside TERMINAL_FOOTPRINT, because
 * the desks and queues are measured off the resulting facade and a world dimension belongs
 * to the layout module. It names ONE axis on purpose: useFittedModel scales uniformly by
 * Math.min over the axes supplied, so a second axis can only shrink the building. The bay
 * used to read `{ width: 44, depth: 22, height: 12 }` of which only `depth` ever bound.
 */
const TERMINAL_AUTHORING_ROTATION: [number, number, number] = [0, -Math.PI / 2, 0];

// Anchored to the checkIn zone rather than a hand-typed coordinate — see
// lib/three/airportLayout.ts. The building is GROUNDED by useFittedModel (min y = 0), so
// unlike the old generated shell there is no half-height offset to keep in sync by hand.
const BUILDING_POSITION: [number, number, number] = [
  AIRPORT_ZONES.checkIn.centre[0],
  0,
  AIRPORT_ZONES.checkIn.centre[2],
];

/**
 * Live flight rows, sized against the facade they are mounted on.
 *
 * Fractions of the measured building rather than absolute units: at 4.8 units wide against
 * a 44-unit facade the rows read as three stray coloured slivers floating on the glass.
 */
const SCREEN_WIDTH_FRACTION = 0.26;
const SCREEN_ROW_HEIGHT = 0.9;
const SCREEN_PADDING = 0.7;

export function Terminal() {
  const flightOrder = useAppStore((state) => state.flightOrder);
  const flights = useAppStore((state) => state.flights);
  const screenFlightIds = flightOrder.slice(0, 3);

  // Measured and fitted, never assumed. Every anchor below comes off this, which is what
  // lets a replacement building drop in without re-typing a single constant — the standing
  // lesson from the generated terminal, whose nominal 34 x 5 x 16 shipped as 35.2 x 7.28
  // x 21.8 and left a roof band buried inside the building.
  const { scene, scale, offset, size } = useFittedModel(TERMINAL_MODEL_URL, TERMINAL_BAY);

  const anchors = useMemo(() => {
    // useFittedModel reports the UNROTATED extent, and this building carries a -90 degree
    // authoring rotation about Y — so its world width is the model's depth and vice versa.
    // Using the raw values put the flight screen on the wrong face and at the wrong offset.
    const [rawWidth, height, rawDepth] = size;
    const width = rawDepth;
    const depth = rawWidth;

    // The runtime fit must agree with the layout module's TERMINAL_FOOTPRINT, because the
    // check-in desks, the queue and the barriers are all placed from those numbers without
    // ever loading the model. A replacement asset with different proportions would slide
    // them off the facade silently — the exact failure this building already shipped once,
    // when a polluted bounding box halved it. Fail loudly in dev instead.
    if (process.env.NODE_ENV !== 'production') {
      const drift = Math.max(
        Math.abs(width - TERMINAL_FOOTPRINT.width),
        Math.abs(height - TERMINAL_FOOTPRINT.height),
        Math.abs(depth - TERMINAL_FOOTPRINT.depth),
      );
      if (drift > 0.5) {
        console.error(
          `Terminal fit drifted from TERMINAL_FOOTPRINT by ${drift.toFixed(2)} units. ` +
            `Fitted ${width.toFixed(2)} x ${height.toFixed(2)} x ${depth.toFixed(2)}, ` +
            `expected ${TERMINAL_FOOTPRINT.width.toFixed(2)} x ` +
            `${TERMINAL_FOOTPRINT.height.toFixed(2)} x ${TERMINAL_FOOTPRINT.depth.toFixed(2)}. ` +
            'Re-measure the asset (node scripts/measure-model.mjs) and update ' +
            'TERMINAL_MODEL_SIZE in lib/three/airportLayout.ts.',
        );
      }
    }

    return {
      roofY: height,
      roofWidth: width,
      roofDepth: depth,
      // Flight screen: on the CONCOURSE face (+z), which is the side the check-in queue
      // stands on and the side step 2's camera looks at. A third of the way up, offset left
      // of centre so it does not sit over the entrance.
      screen: [-width * 0.22, height * 0.42, depth / 2 + 0.08] as [number, number, number],
      screenBarWidth: width * SCREEN_WIDTH_FRACTION,
    };
  }, [size]);

  // Baked-in .glb materials can't read a palette prop — re-tint them per theme.
  const palette = useScenePalette();
  useThemedStructureTint(scene, palette.structureTerminal, { envMapIntensity: 1.5, roughness: 0.35, metalness: 0.25 });

  // glTF has no shadow-casting concept — set it once on the cached scene graph
  // (useGLTF returns the same Object3D across every call for this URL) rather than
  // per-render.
  useEffect(() => {
    scene.traverse((object: Object3D) => {
      const mesh = object as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [scene]);

  // The ref goes on the FITTED MODEL's group, not on the outer one. The outer group also
  // carries the canopy, the gates, the sign lights and the flight screens; measuring it would
  // hand the camera a box far larger than the building and frame the forecourt instead.
  const focusRef = useRef<Group | null>(null);
  const focusHandlers = useFocusHandlers({ id: 'terminal', kind: 'terminal', targetRef: focusRef });

  return (
    <group position={BUILDING_POSITION}>
      {/* Scaled and grounded as one group: useFittedModel returns the offset to apply
          INSIDE the scaled group, so re-centring on x/z and lifting min y to 0 survive the
          zone's own yaw. */}
      <group ref={focusRef} {...focusHandlers} scale={scale} rotation={TERMINAL_AUTHORING_ROTATION}>
        <group position={offset}>
          <primitive object={scene} />
        </group>
      </group>

      {/* No RoofTrim on this building. The trim exists to give a plain generated box an
          identity edge; this terminal has its own architectural roofline, and a coloured
          band traced over real geometry read as a frame floating in front of the building.
          (It also cannot be measured naively here: useFittedModel reports the UNROTATED
          extent, so with the -90 degree authoring rotation its width and depth are swapped.)
          The hangar and fuel farm keep their trim — they are still boxes. */}

      {/* The hall's ceiling and its lighting — canopy, lit glazing, two real lights. */}
      <CheckInCanopy />

      {/* Automatic entrance doors, one per queue lane. */}
      <TerminalGates />

      {/* Chasing marquee under the AIRPORT lettering. */}
      <TerminalSignLights />

      {/* The procedural lit-window strip that used to run along this facade is gone: the
          downloaded building carries its own full-height glazing, and a second row of fake
          windows floating in front of real ones read as a rendering fault. Night legibility
          now comes from the building's own glass plus the apron lighting. */}

      {/* Digital flight screen — live status rows as colored progress bars (no text glyphs).
          It gets a dark backing panel so the rows read as a mounted board rather than as
          loose colour floating on the glazing, and every dimension comes off the measured
          facade so it stays a board at any building size. */}
      <group position={anchors.screen}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry
            args={[
              anchors.screenBarWidth + SCREEN_PADDING * 2,
              SCREEN_ROW_HEIGHT * screenFlightIds.length + SCREEN_PADDING * 2,
            ]}
          />
          <meshStandardMaterial color={palette.structureTower} roughness={0.5} metalness={0.2} />
        </mesh>
        {screenFlightIds.map((id, index) => {
          const flightRecord = flights[id];
          if (!flightRecord) return null;
          const color = FLIGHT_STATUS_COLOR[flightRecord.status];
          const widthFraction = Math.max(flightRecord.progressPct / 100, 0.08);
          const barWidth = anchors.screenBarWidth * widthFraction;
          const rowTop = (SCREEN_ROW_HEIGHT * (screenFlightIds.length - 1)) / 2;
          return (
            <group key={id} position={[0, rowTop - index * SCREEN_ROW_HEIGHT, 0.02]}>
              {/* Unfilled track, so a project at 8% still reads as a ROW and not as a speck. */}
              <mesh>
                <planeGeometry args={[anchors.screenBarWidth, SCREEN_ROW_HEIGHT * 0.42]} />
                <meshStandardMaterial color={palette.structurePier} roughness={0.8} />
              </mesh>
              <mesh position={[-anchors.screenBarWidth / 2 + barWidth / 2, 0, 0.01]}>
                <planeGeometry args={[barWidth, SCREEN_ROW_HEIGHT * 0.42]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

useGLTF.preload(TERMINAL_MODEL_URL);
