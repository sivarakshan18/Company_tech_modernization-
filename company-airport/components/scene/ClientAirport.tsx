'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances } from '@react-three/drei';
import { useGLTF } from '@react-three/drei';
import type { Group, Mesh, MeshBasicMaterial, Object3D } from 'three';

import { CLIENT_AIRPORT } from '@/lib/three/airportLayout';
import { useFocusHandlers } from '@/components/scene/useFocusable';
import { boundsFromEnvelope } from '@/lib/three/objectBounds';
import { damp } from '@/lib/three/damp';
import { PALETTE } from '@/lib/three/palette';
import { usePersonModel } from '@/lib/three/personModel';
import { getColdQuality } from '@/lib/three/quality';
import { useScenePalette } from '@/lib/three/sceneTheme';
import { SceneStep, useAppStore } from '@/store';

// THE CLIENT'S AIRPORT — the far end of the delivery story.
//
// The company aerodrome builds and tests a project; when it is ready the aircraft flies it
// here, lands, taxis onto the customer's one stand, and the customer comes out to receive
// it. That hand-over is the payoff the experience was missing: step 9 used to end with the
// aircraft hovering beside a floating ring, several hundred units up, forever.
//
// DELIBERATELY MINIMAL, and that is the design rather than a shortcut. Everything that
// makes an airport rich — a real terminal, a tower, a departure board, hangars, a fuel
// farm, lighting masts, crowds, signage — belongs to the COMPANY side. The contrast is the
// point: this must read as the customer's small airport, plainly subordinate to the
// aerodrome that built the thing. A strip, a stand, one building and the people meeting the
// aircraft is the whole site, at roughly ten draw calls, mounted only in step 9.
//
// Coordinates all come from CLIENT_AIRPORT in airportLayout.ts — the master-plan rule holds
// out here too.

const PERSON_MODEL_URL = getColdQuality().personModelUrl;
const PERSON_HEIGHT = 1.7;

/** How long the client party takes to walk out to the aircraft. */
const WALK_SECONDS = 3;
/** Two people: enough to read as "the client", few enough to stay a footnote. */
const PARTY = [-1.3, 1.3];
/** Seconds between one figure setting off to board and the next — a file, not a rush. */
const BOARD_STAGGER = 1.1;
/** Each figure's walk from the meet point to the aircraft's door. */
const BOARD_WALK_SECONDS = 3.6;
/** The final shrink as a figure steps aboard and out of sight. */
const BOARD_ENTER_SECONDS = 0.5;
/**
 * Standing at the meet point — south of the hull — the party faces NORTH (-Z) toward the
 * aircraft. The baked figure faces +Z, and a walker's yaw is atan2(dx, dz) with no offset
 * (the checkInLayout rule), so facing -Z is yaw = PI.
 */
const FACING_AIRCRAFT_YAW = Math.PI;

const STRIP = CLIENT_AIRPORT.strip;
const STRIP_LENGTH = STRIP.maxZ - STRIP.minZ;
const STRIP_CENTRE_Z = (STRIP.minZ + STRIP.maxZ) / 2;
const EDGE_LIGHT_SPACING = 8;

/** Y-stack, mirroring Airfield.tsx's so the client site layers the same way. */
const Y_PAVING = 0.006;
const Y_MARKING = 0.014;
const Y_RING = 0.02;
const Y_LIGHT = 0.08;

export function ClientAirport() {
  const palette = useScenePalette();
  const parts = usePersonModel(PERSON_MODEL_URL, PERSON_HEIGHT);

  const sceneStep = useAppStore((state) => state.sceneStep);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);

  const active = sceneStep === SceneStep.TakeoffDestination && Boolean(selectedFlightId);

  // Derived in the body, never inside a selector (the Zustand rule): a selector returning a
  // fresh object each render trips subscribeWithSelector into an update loop.
  const departureState = selectedFlightId
    ? aircraftInstances.find((instance) => instance.flightId === selectedFlightId)?.state
    : undefined;
  // The aircraft is physically standing on THIS stand. 'delivered' no longer counts: under
  // the extended journey a delivered project stands at its final destination, and lighting
  // the client's ring for it would claim an aircraft that is not there.
  const present = departureState === 'arrived' || departureState === 'boarding';
  const boarded =
    departureState === 'onward' ||
    departureState === 'finalApproach' ||
    departureState === 'atDestination' ||
    departureState === 'delivered';

  const walkRef = useRef(0);
  const boardingElapsedRef = useRef(0);
  const timeRef = useRef(0);
  const partyRefs = useRef<(Object3D | null)[][]>([]);
  const ringRef = useRef<Mesh | null>(null);
  const ringMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const groupRef = useRef<Group | null>(null);

  // Reset the hand-over whenever the site is not on screen, so a second visit plays it
  // again from the top rather than opening with the party already at the aircraft.
  useEffect(() => {
    if (!active) {
      walkRef.current = 0;
      boardingElapsedRef.current = 0;
    }
  }, [active]);

  const edgeLights = useMemo(() => {
    const count = Math.floor(STRIP_LENGTH / EDGE_LIGHT_SPACING) + 1;
    const edge = STRIP.width / 2 + 0.4;
    return Array.from({ length: count }, (_, i) => STRIP.minZ + i * EDGE_LIGHT_SPACING).flatMap(
      (z) => [
        [STRIP.centreX - edge, Y_LIGHT, z] as [number, number, number],
        [STRIP.centreX + edge, Y_LIGHT, z] as [number, number, number],
      ],
    );
  }, []);

  // ONE useFrame for the whole site — the crowd rule. It advances the walk-out, the
  // boarding file and the delivered marker; all continuous per-frame scalars, all local,
  // never written to the store.
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    const time = timeRef.current;

    // Walk-out: from the building door to the meet point beside the stand while the
    // aircraft is present, back home when it is not.
    const target = present ? 1 : 0;
    walkRef.current =
      target > walkRef.current
        ? Math.min(1, walkRef.current + delta / WALK_SECONDS)
        : Math.max(0, walkRef.current - delta / WALK_SECONDS);
    const t = walkRef.current;
    // Ease-in-out, so the party sets off and arrives without a mechanical constant speed.
    const eased = t * t * (3 - 2 * t);

    // Boarding clock — a local accumulator, reset whenever boarding is not in progress.
    if (departureState === 'boarding') boardingElapsedRef.current += delta;
    else if (!boarded) boardingElapsedRef.current = 0;

    const block = CLIENT_AIRPORT.terminalBlock;
    const doorFrontZ = block.centre[2] + block.size[2] / 2 + 0.4;

    for (let person = 0; person < PARTY.length; person += 1) {
      // Out of the building's own doorway, not conjured beside the stand.
      const homeX = block.centre[0] + (person === 0 ? -0.55 : 0.55);
      const homeZ = doorFrontZ;
      const meetX = CLIENT_AIRPORT.stand[0] + PARTY[person];
      const meetZ = CLIENT_AIRPORT.stand[2] + 3.4;
      // The forward door, port side — the hull noses +Z on this stand, so port is +X.
      const aircraftDoorX = CLIENT_AIRPORT.stand[0] + 1.4;
      const aircraftDoorZ = CLIENT_AIRPORT.stand[2] + PARTY[person] * 0.3;

      let x = homeX + (meetX - homeX) * eased;
      let z = homeZ + (meetZ - homeZ) * eased;
      let dirX = meetX - homeX;
      let dirZ = meetZ - homeZ;
      let moving = t > 0 && t < 1;
      let scale = 1;

      // Boarding: each figure leaves the meet point in file, walks to the door and steps
      // aboard — shrinking out of sight, because a drei Instance has no visibility flag.
      const departAt = person * BOARD_STAGGER;
      const boardT = Math.min(
        1,
        Math.max(0, (boardingElapsedRef.current - departAt) / BOARD_WALK_SECONDS),
      );
      if (departureState === 'boarding' && boardT > 0) {
        const boardEased = boardT * boardT * (3 - 2 * boardT);
        x = meetX + (aircraftDoorX - meetX) * boardEased;
        z = meetZ + (aircraftDoorZ - meetZ) * boardEased;
        dirX = aircraftDoorX - meetX;
        dirZ = aircraftDoorZ - meetZ;
        moving = boardT < 1;
        const enter =
          (boardingElapsedRef.current - (departAt + BOARD_WALK_SECONDS)) / BOARD_ENTER_SECONDS;
        scale = 1 - Math.min(1, Math.max(0, enter));
      }
      if (boarded) scale = 0;

      // Walkers yaw along their travel (atan2(dx, dz), the +Z-facing rule); standers face
      // the aircraft with a small idle sway, or the apron while waiting at home.
      const phase = person * 1.7;
      const standingYaw = eased > 0.5 ? FACING_AIRCRAFT_YAW : 0;
      const yaw = moving
        ? Math.atan2(dirX, dirZ)
        : standingYaw + Math.sin(time * 0.55 + phase * 7) * 0.07;
      const stride = Math.abs(Math.sin(time * 6 + phase * 6));
      const bob = (moving ? 1 : 0) * stride * 0.045;

      for (const node of partyRefs.current[person] ?? []) {
        if (node) {
          node.position.set(x, bob, z);
          node.rotation.set(0, yaw, 0);
          node.scale.setScalar(scale);
        }
      }
    }

    if (ringMaterialRef.current) {
      ringMaterialRef.current.opacity = damp(ringMaterialRef.current.opacity, target * 0.85, 4, delta);
    }
    if (ringRef.current) {
      const scale = 0.85 + eased * 0.15;
      ringRef.current.scale.setScalar(scale);
    }
  });

  // The ENVELOPE, not a measurement: a Box3 over this group would swallow the client party
  // mid-walk and the eased delivered ring, and would change every frame.
  const focusHandlers = useFocusHandlers({
    id: 'clientAirport',
    kind: 'destination',
    bounds: boundsFromEnvelope(CLIENT_AIRPORT.bounds, 0, 6),
  });

  if (!active) return null;

  return (
    <group ref={groupRef} {...focusHandlers}>
      {/* ── The strip ─────────────────────────────────────────────────────────── */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[STRIP.centreX, Y_PAVING, STRIP_CENTRE_Z]}
        receiveShadow
      >
        <planeGeometry args={[STRIP.width, STRIP_LENGTH]} />
        <meshStandardMaterial color={palette.paving} roughness={0.94} metalness={0.05} />
      </mesh>
      {/* Centreline and a threshold bar at the east end, drawn as plain geometry rather than
          a canvas texture: at this size and this distance a texture would carry no detail a
          pair of thin planes does not, and the site is meant to stay cheap. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[STRIP.centreX, Y_MARKING, STRIP_CENTRE_Z]}>
        <planeGeometry args={[0.16, STRIP_LENGTH * 0.82]} />
        <meshBasicMaterial color={PALETTE.windowGlow} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[STRIP.centreX, Y_MARKING, STRIP.minZ + 1.6]}>
        <planeGeometry args={[STRIP.width * 0.8, 0.5]} />
        <meshBasicMaterial color={PALETTE.windowGlow} transparent opacity={0.6} depthWrite={false} />
      </mesh>

      {/* ── The stand ─────────────────────────────────────────────────────────── */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[CLIENT_AIRPORT.stand[0], Y_PAVING, CLIENT_AIRPORT.stand[2]]}
        receiveShadow
      >
        <planeGeometry args={[20, 14]} />
        <meshStandardMaterial color={palette.apron} roughness={0.95} metalness={0.05} />
      </mesh>
      {/* Taxi link from the strip to the stand — the same vacate leg getDeliveryRoute flies,
          so the aircraft is never seen taxiing across grass. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[
          (STRIP.centreX + CLIENT_AIRPORT.stand[0]) / 2,
          Y_PAVING,
          CLIENT_AIRPORT.strip.maxZ - 24,
        ]}
        receiveShadow
      >
        <planeGeometry args={[Math.abs(CLIENT_AIRPORT.stand[0] - STRIP.centreX) + 3, 3]} />
        <meshStandardMaterial color={palette.paving} roughness={0.95} metalness={0.05} />
      </mesh>
      {/* Turn pad under the onward leg's teardrop turnaround at the threshold — the
          backtracking aircraft swings east of the centreline there, and wheels on grass
          read as a bug. Same numbers PAVED_STRIPS excludes planting from. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[
          CLIENT_AIRPORT.turnPad.centre[0],
          Y_PAVING,
          CLIENT_AIRPORT.turnPad.centre[2],
        ]}
        receiveShadow
      >
        <circleGeometry args={[CLIENT_AIRPORT.turnPad.radius, 28]} />
        <meshStandardMaterial color={palette.paving} roughness={0.94} metalness={0.05} />
      </mesh>

      {/* ── Delivered marker ──────────────────────────────────────────────────── */}
      {/* Emerald, and that is deliberate rather than a palette slip: emerald IS the status
          family's "delivered / on time", and this ring means exactly that. Unlit basic
          material at toneMapped={false} so bloom picks it up as an emitter. */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[CLIENT_AIRPORT.stand[0], Y_RING, CLIENT_AIRPORT.stand[2]]}
      >
        <ringGeometry args={[5.4, 6.2, 48]} />
        <meshBasicMaterial
          ref={ringMaterialRef}
          color={PALETTE.emerald}
          transparent
          opacity={0}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      {/* ── The one building ──────────────────────────────────────────────────── */}
      <mesh
        position={[
          CLIENT_AIRPORT.terminalBlock.centre[0],
          CLIENT_AIRPORT.terminalBlock.size[1] / 2,
          CLIENT_AIRPORT.terminalBlock.centre[2],
        ]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={CLIENT_AIRPORT.terminalBlock.size} />
        <meshStandardMaterial color={palette.structureTerminal} roughness={0.8} metalness={0.1} />
      </mesh>
      {/* A lit glazing band on the apron-facing side — the only light on the site, and what
          makes the block read as somewhere staffed rather than as a crate. */}
      <mesh
        position={[
          CLIENT_AIRPORT.terminalBlock.centre[0],
          CLIENT_AIRPORT.terminalBlock.size[1] * 0.6,
          CLIENT_AIRPORT.terminalBlock.centre[2] + CLIENT_AIRPORT.terminalBlock.size[2] / 2 + 0.02,
        ]}
      >
        <planeGeometry args={[CLIENT_AIRPORT.terminalBlock.size[0] * 0.82, 0.7]} />
        <meshBasicMaterial color={PALETTE.windowGlow} toneMapped={false} />
      </mesh>

      {/* ── Strip edge lighting ───────────────────────────────────────────────── */}
      <Instances limit={edgeLights.length} range={edgeLights.length} frustumCulled={false}>
        <sphereGeometry args={[0.11, 6, 6]} />
        <meshStandardMaterial
          color={PALETTE.windowGlow}
          emissive={PALETTE.windowGlow}
          emissiveIntensity={2.4}
          toneMapped={false}
        />
        {edgeLights.map((position, i) => (
          <Instance key={`client-edge-${i}`} position={position} />
        ))}
      </Instances>

      {/* ── The client, coming out to receive the project ─────────────────────── */}
      {parts.map((part, partIndex) => (
        <Instances
          key={part.key}
          limit={PARTY.length}
          range={PARTY.length}
          geometry={part.geometry}
          material={part.material}
          frustumCulled={false}
        >
          {PARTY.map((_, person) => (
            <Instance
              key={`client-person-${person}`}
              ref={(node: Object3D | null) => {
                partyRefs.current[person] ??= [];
                partyRefs.current[person][partIndex] = node;
              }}
              // Position, yaw and scale are all owned by the frame loop (the walk-out, the
              // boarding file, the step-aboard shrink). This is only the first frame: at
              // the building's own door.
              position={[
                CLIENT_AIRPORT.terminalBlock.centre[0] + (person === 0 ? -0.55 : 0.55),
                0,
                CLIENT_AIRPORT.terminalBlock.centre[2] + CLIENT_AIRPORT.terminalBlock.size[2] / 2 + 0.4,
              ]}
            />
          ))}
        </Instances>
      ))}
    </group>
  );
}

useGLTF.preload(PERSON_MODEL_URL);
