'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';
import type { Object3D } from 'three';

import { TERMINAL_FOOTPRINT } from '@/lib/three/airportLayout';
import { GATE_FLOOR_Y, GATE_X_OFFSETS } from '@/lib/three/checkInLayout';
import { PALETTE } from '@/lib/three/palette';
import { useScenePalette } from '@/lib/three/sceneTheme';

// The terminal's automatic entrance doors — they open and close.
//
// Terminal-local, like the desks: this renders inside Terminal.tsx's group at the checkIn
// zone centre, and every coordinate comes off TERMINAL_FOOTPRINT rather than being typed,
// so the doorways stay on the facade if the building or its bay ever changes.
//
// ONE DOORWAY PER LANE, on the lane's own centreline. The queues lead straight to them —
// a lane IS a gate now that the check-in counters are gone — so the person at the head of
// each line is standing directly in front of the door they are about to walk through.
//
// The motion is a plain per-frame sine with a dwell, not a GSAP timeline: it never starts,
// stops or gets interrupted, so there is no sequencing to own and nothing to kill on
// unmount. Each doorway carries its own phase offset so the row does not pulse in unison,
// which reads as a mechanism rather than as a building breathing.

// SIZED AGAINST THE PEOPLE, not against the building. The facade is 44 units wide and 20
// tall, so a doorway scaled to look right against IT came out as an opening four or five
// figures wide and twice a person's height — the crowd queueing at it read as ants. A
// terminal entrance is generous, not monumental: this is a double door a little under two
// figures wide and about one and a half tall, against the 1.7-unit baked crowd.
const DOOR_HEIGHT = 2.5;
const DOOR_PANEL_WIDTH = 1;
const DOOR_THICKNESS = 0.1;
/** Frame reveal around the opening. */
const FRAME_MARGIN = 0.22;
const FRAME_DEPTH = 0.34;

/** Seconds for one full open-hold-close-hold cycle. */
const CYCLE_SECONDS = 9;
/** Door lighting: a header strip over the opening and a pool of light on the threshold. */
const HEADER_HEIGHT = 0.26;
const THRESHOLD_GLOW_DEPTH = 2.4;
/** Fraction of the cycle spent fully open, and fully closed. */
const OPEN_DWELL = 0.22;
const SHUT_DWELL = 0.24;

/** Smootherstep — flat at both ends, so the panels ease out of and into their stops. */
function ease(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * How far open a door is at time `t`, 0..1.
 *
 * Rise, hold open, fall, hold shut — a real automatic door spends most of its time at one
 * end or the other, and a pure sine (which spends most of its time mid-travel) reads as a
 * door that never quite decides.
 */
function openness(cyclePosition: number): number {
  const travel = (1 - OPEN_DWELL - SHUT_DWELL) / 2;
  if (cyclePosition < travel) return ease(cyclePosition / travel);
  if (cyclePosition < travel + OPEN_DWELL) return 1;
  if (cyclePosition < travel * 2 + OPEN_DWELL) {
    return 1 - ease((cyclePosition - travel - OPEN_DWELL) / travel);
  }
  return 0;
}

export function TerminalGates() {
  const palette = useScenePalette();

  const doorways = useMemo(
    () =>
      GATE_X_OFFSETS.map((x, index) => ({
        x,
        // Irrational-ish stride so no two doorways share a phase at any cycle length.
        phase: (index * 0.37) % 1,
      })),
    [],
  );

  const leftRefs = useRef<(Object3D | null)[]>([]);
  const rightRefs = useRef<(Object3D | null)[]>([]);
  const clockRef = useRef(0);

  useFrame((_, delta) => {
    clockRef.current += delta;
    for (let i = 0; i < doorways.length; i += 1) {
      const cycle = (clockRef.current / CYCLE_SECONDS + doorways[i].phase) % 1;
      // Panels retract into the reveal either side, never past it.
      const slide = openness(cycle) * (DOOR_PANEL_WIDTH - 0.06);
      const left = leftRefs.current[i];
      const right = rightRefs.current[i];
      if (left) left.position.x = -DOOR_PANEL_WIDTH / 2 - slide;
      if (right) right.position.x = DOOR_PANEL_WIDTH / 2 + slide;
    }
  });

  // Flush with the glazing, a hair proud so the panels never z-fight the facade.
  const z = TERMINAL_FOOTPRINT.frontFaceZ + 0.06;
  // The door glass lerps between the two structure values rather than switching, so a
  // half-lit hour renders as half-lit glass instead of picking one of the extremes.
  const litPanel = `#${new Color(palette.structureTower)
    .lerp(new Color(palette.structureTerminal), palette.fixtureGlow)
    .getHexString()}`;
  // See ScenePalette.fixtureGlow: 1 at night, 0 by day, part-way at dawn and dusk. Each
  // magnitude below is written as `unlit + (lit - unlit) * glow`, so the two original
  // themes read back exactly the numbers they were authored with.
  const glow = palette.fixtureGlow;

  return (
    <>
      {doorways.map((doorway, index) => (
        <group key={`gate-${doorway.x}`} position={[doorway.x, GATE_FLOOR_Y, z]}>
          {/* Reveal: a dark recess the panels slide into, plus a lintel over the opening.
              Without it the doors read as two rectangles stuck on the glass. */}
          <mesh
            position={[0, DOOR_HEIGHT / 2, -FRAME_DEPTH / 2]}
            castShadow={false}
            receiveShadow
          >
            <boxGeometry
              args={[
                DOOR_PANEL_WIDTH * 4 + FRAME_MARGIN * 2,
                DOOR_HEIGHT + FRAME_MARGIN,
                FRAME_DEPTH,
              ]}
            />
            <meshStandardMaterial color={palette.structureTower} roughness={0.7} metalness={0.2} />
          </mesh>

          {/* Threshold plate — grounds the doorway against the floor. */}
          <mesh position={[0, 0.015, 0.04]} receiveShadow>
            <boxGeometry args={[DOOR_PANEL_WIDTH * 2.3, 0.03, 0.5]} />
            <meshStandardMaterial color={palette.structureMast} roughness={0.5} metalness={0.45} />
          </mesh>

          {/* Header light over the opening. ACCENT is correct here and nowhere near a
              status: CLAUDE.md reserves it for selection, focus and GATE SIGNAGE, and a lit
              entrance header is exactly gate signage. It is also what makes a doorway read
              as a working entrance rather than a hole in a wall. */}
          <mesh position={[0, DOOR_HEIGHT + HEADER_HEIGHT / 2 + 0.04, 0.06]}>
            <planeGeometry args={[DOOR_PANEL_WIDTH * 2.1, HEADER_HEIGHT]} />
            <meshBasicMaterial
              color={PALETTE.accent}
              toneMapped={false}
              transparent
              opacity={0.32 + 0.63 * glow}
            />
          </mesh>

          {/* The light that header throws onto the floor. An additive patch rather than a
              real light — one spot per doorway would be four more dynamic lights for a
              detail that only has to read as a glow. */}
          <mesh position={[0, 0.03, THRESHOLD_GLOW_DEPTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[DOOR_PANEL_WIDTH * 2.2, THRESHOLD_GLOW_DEPTH]} />
            <meshBasicMaterial
              color={PALETTE.windowGlow}
              toneMapped={false}
              transparent
              opacity={0.17 * glow}
              depthWrite={false}
            />
          </mesh>

          {/* The two sliding panels. Glazed, so a lit interior reads through them at night —
              which is what makes an open door legible from the camera's distance. */}
          {([-1, 1] as const).map((side) => (
            <group
              key={side}
              ref={(object: Object3D | null) => {
                if (side < 0) leftRefs.current[index] = object;
                else rightRefs.current[index] = object;
              }}
              position={[(side * DOOR_PANEL_WIDTH) / 2, 0, 0]}
            >
              <mesh position={[0, DOOR_HEIGHT / 2, 0]} castShadow>
                <boxGeometry args={[DOOR_PANEL_WIDTH, DOOR_HEIGHT, DOOR_THICKNESS]} />
                <meshStandardMaterial
                  color={litPanel}
                  // Lit from the hall behind, so an open doorway reads as a way IN rather
                  // than as a darker patch of an already dark wall.
                  emissive={PALETTE.windowGlow}
                  // 0.22, not 0.42. Higher and the panels render as near-white slabs — the
                  // door stops reading as glass with a lit hall behind it and starts
                  // reading as a painted board, which is the exact "old building" look this
                  // was meant to fix.
                  emissiveIntensity={0.04 + 0.18 * glow}
                  roughness={0.12}
                  metalness={0.55}
                  transparent
                  opacity={0.6}
                />
              </mesh>
              {/* Leading-edge stile: the vertical post a sliding door closes onto. It is
                  what makes the travel readable — a plain slab sliding sideways at this
                  distance is almost impossible to see moving. */}
              <mesh
                position={[(-side * (DOOR_PANEL_WIDTH - 0.07)) / 2, DOOR_HEIGHT / 2, 0.02]}
                castShadow
              >
                <boxGeometry args={[0.07, DOOR_HEIGHT, DOOR_THICKNESS + 0.05]} />
                <meshStandardMaterial
                  color={palette.structureMast}
                  roughness={0.35}
                  metalness={0.6}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  );
}
