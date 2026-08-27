'use client';

import { useMemo } from 'react';

import { TERMINAL_FOOTPRINT } from '@/lib/three/airportLayout';
import { GATE_FLOOR_Y, GATE_LOCAL_Z, GATE_X_OFFSETS } from '@/lib/three/checkInLayout';
import { IDENTITY, PALETTE } from '@/lib/three/palette';
import { identityFor, useScenePalette } from '@/lib/three/sceneTheme';
import { useAppStore } from '@/store';

// The check-in hall's lighting, mounted ON the facade.
//
// The building read as an old shed: a dark slab of glazing with doors cut into it and
// nothing lit. The first attempt at fixing that hung a canopy over the queue — and it hid
// the gates completely. Step 2's camera looks DOWN at about twenty degrees, so anything
// roofed at head height occludes roughly thirteen units of floor behind its leading edge:
// the doorways, the heads of the queues, and the whole interaction the step exists to show.
// There is no overhang depth that avoids this; the geometry simply does not allow a roof
// and a view of what is under it from the same angle.
//
// So the light is on the WALL instead, which is where an airport's entrance lighting mostly
// is anyway:
//
//   * a lit VALANCE above the gate line — the soffit strip a real terminal entrance has,
//     and what reads as the ceiling of the hall spilling out through the doors;
//   * a painted BAND above it, so the facade is a maintained building rather than one flat
//     value from ground to roof;
//   * lit GLAZING higher up, so the hall is bright from within;
//   * a POOL of light on the apron in front of each gate;
//   * and two real point lights, which are the only things here that actually light the
//     people standing in the queues.
//
// Two lights, not twenty. AirfieldLighting sets the rule for this scene: fixtures and
// illumination are separate, because forty dynamic lights cost more than everything else in
// the frame. Emissive geometry does the look; a pair of point lights do the work.
//
// Terminal-local, like the gates — every coordinate comes off TERMINAL_FOOTPRINT.

/** The lit soffit strip over the doors. */
const VALANCE_Y = 4.1;
const VALANCE_HEIGHT = 0.46;
/** Painted band above the valance. */
const BAND_Y = 4.85;
const BAND_HEIGHT = 0.62;

/** Lit glazing above the band. */
const GLAZING_BOTTOM = 6.0;
const GLAZING_TOP = 12.2;
const GLAZING_PANELS = 7;

/** The apron pool each gate throws. */
const POOL_WIDTH = 6.4;
const POOL_DEPTH = 7.0;

export function CheckInCanopy() {
  const palette = useScenePalette();
  const theme = useAppStore((state) => state.theme);
  // See ScenePalette.fixtureGlow. `isNight` was a two-theme proxy for "are the lights on";
  // this is the same question with an answer between 0 and 1.
  const glow = palette.fixtureGlow;

  const width = useMemo(() => TERMINAL_FOOTPRINT.width * 0.97, []);
  // A hair proud of the facade so nothing z-fights the building's own glazing.
  const faceZ = GATE_LOCAL_Z + 0.05;

  return (
    <group>
      {/* Lit valance over the gate line. Unlit material (meshBasic) on purpose: it is meant
          to read as the light source, not as a surface that happens to be lit. */}
      <mesh position={[0, GATE_FLOOR_Y + VALANCE_Y, faceZ + 0.02]}>
        <planeGeometry args={[width, VALANCE_HEIGHT]} />
        <meshBasicMaterial
          color={palette.windowGlow}
          toneMapped={false}
          transparent
          // Near-inert by day — a lit soffit blazing under a midday sun reads as someone
          // having left it on, the rule every other fixture in this scene follows.
          // 0.62, not 0.9: at full strength the strip clips to flat white and takes the
          // gate headers under it with it. A valance should light the doors, not outshine
          // them.
          opacity={0.18 + 0.44 * glow}
        />
      </mesh>

      {/* Painted band. IDENTITY, not a status hue and not the accent: it is what the
          building is PAINTED, and accent has to keep meaning "you selected this". */}
      <mesh position={[0, GATE_FLOOR_Y + BAND_Y, faceZ]}>
        <planeGeometry args={[width, BAND_HEIGHT]} />
        <meshStandardMaterial
          color={identityFor(theme, 'steel')}
          emissive={IDENTITY.steel}
          emissiveIntensity={palette.identityEmissive * 0.5}
          roughness={0.5}
          toneMapped={palette.identityEmissive === 0}
        />
      </mesh>

      {/* Lit glazing — the hall bright from within. Deliberately faint: at full strength it
          flares out the AIRPORT lettering above it. */}
      {Array.from({ length: GLAZING_PANELS }, (_, i) => {
        const step = width / GLAZING_PANELS;
        const x = -width / 2 + step * (i + 0.5);
        return (
          <mesh
            key={`glazing-${i}`}
            position={[x, GATE_FLOOR_Y + (GLAZING_BOTTOM + GLAZING_TOP) / 2, faceZ]}
          >
            <planeGeometry args={[step * 0.86, GLAZING_TOP - GLAZING_BOTTOM]} />
            <meshBasicMaterial
              color={palette.windowGlow}
              toneMapped={false}
              transparent
              opacity={0.1 + 0.2 * glow}
            />
          </mesh>
        );
      })}

      {/* The pool each gate throws onto the apron. Additive-ish flat patches rather than a
          spotlight per door: four more dynamic lights for a detail that only has to read as
          a glow is not a trade worth making. */}
      {glow > 0 &&
        GATE_X_OFFSETS.map((x) => (
          <mesh
            key={`pool-${x}`}
            position={[x, GATE_FLOOR_Y + 0.02, GATE_LOCAL_Z + POOL_DEPTH / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <circleGeometry args={[POOL_WIDTH / 2, 24]} />
            <meshBasicMaterial
              color={palette.windowGlow}
              toneMapped={false}
              transparent
              opacity={0.12 * glow}
              depthWrite={false}
            />
          </mesh>
        ))}

      {/* The only real lights in the hall, and the only reason the queueing figures are lit
          rather than silhouetted. Shadowless, two of them, and dimmed with every other
          fixture at dawn and dusk. */}
      {glow > 0 && (
        <>
          <pointLight
            position={[-width * 0.26, GATE_FLOOR_Y + VALANCE_Y, GATE_LOCAL_Z + 3.5]}
            color={PALETTE.windowGlow}
            intensity={110 * glow}
            distance={40}
            decay={1.7}
            castShadow={false}
          />
          <pointLight
            position={[width * 0.26, GATE_FLOOR_Y + VALANCE_Y, GATE_LOCAL_Z + 3.5]}
            color={PALETTE.windowGlow}
            intensity={110 * glow}
            distance={40}
            decay={1.7}
            castShadow={false}
          />
        </>
      )}
    </group>
  );
}
