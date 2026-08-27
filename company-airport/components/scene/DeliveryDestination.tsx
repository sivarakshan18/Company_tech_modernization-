'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances } from '@react-three/drei';
import type { Mesh, MeshBasicMaterial } from 'three';

import { damp } from '@/lib/three/damp';
import { destinationStandPose, getDestinationPosition } from '@/lib/three/departureLayout';
import { DISC_RADIUS, destinationTowers } from '@/lib/three/destinationCity';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';

// THE SELECTED PROJECT'S FINAL DESTINATION — where the onward leg ends.
//
// The portfolio view draws EVERY project's destination at once (PortfolioDestinations);
// this draws ONE, for step 9, because the onward leg now lands there and an aircraft
// touching down on empty grass outside SITE_BOUNDS would stand on nothing — the same
// reason the client's airport carries its own paving. Both derive the skyline from
// lib/three/destinationCity.ts, so the destination a project flies to in step 9 IS the
// destination the portfolio shows for it.
//
// The arrival marker is a GROUND ring — the client stand's emerald ring, repeated at the
// far end of the journey — not the portfolio's ring-at-altitude: that torus marks a fly-to
// point in the sky, and this arrival is a landing.

const RING_INNER = 6.5;
const RING_OUTER = 7.3;
/** Below the client site's Y_PAVING (0.006): the ~4% of hash-placed destinations that
 *  overlap the client airport must let its paving draw on top. */
const Y_DISC = 0.004;
const Y_PAD = 0.005;
const Y_RING = 0.012;
/** The approach pad the onward leg touches down on: long enough to cover the touchdown
 *  (14 short of the stand) with margin at both ends, laid along the approach direction. */
const PAD_LENGTH = 34;
const PAD_WIDTH = 7;

export function DeliveryDestination() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);

  const active = sceneStep === SceneStep.TakeoffDestination && Boolean(selectedFlightId);

  // Derived in the body, never inside a selector (the Zustand rule).
  const departureState = selectedFlightId
    ? aircraftInstances.find((instance) => instance.flightId === selectedFlightId)?.state
    : undefined;
  const settled = departureState === 'atDestination' || departureState === 'delivered';

  const site = useMemo(() => {
    if (!selectedFlightId) return null;
    // The 100% position: the onward leg is only ever flown by a completed project, and the
    // reopen pose must not drift with a later progress write.
    const [x, , z] = getDestinationPosition(selectedFlightId, 100);
    const stand = destinationStandPose(selectedFlightId);
    return {
      x,
      z,
      stand: stand.position,
      standYaw: stand.yaw,
      towers: destinationTowers(selectedFlightId, x, z),
    };
  }, [selectedFlightId]);

  const ringMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const ringRef = useRef<Mesh | null>(null);

  // ONE useFrame for the site — it only eases the arrival ring.
  useFrame((_, delta) => {
    const target = settled ? 1 : 0;
    if (ringMaterialRef.current) {
      ringMaterialRef.current.opacity = damp(ringMaterialRef.current.opacity, target * 0.85, 4, delta);
    }
    if (ringRef.current) {
      const eased = ringMaterialRef.current ? ringMaterialRef.current.opacity / 0.85 : target;
      ringRef.current.scale.setScalar(0.85 + eased * 0.15);
    }
  });

  if (!active || !site) return null;

  return (
    <group>
      {/* Ground disc — the destination lies beyond SITE_BOUNDS, so without this the
          aircraft would land on nothing. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[site.x, Y_DISC, site.z]} receiveShadow>
        <circleGeometry args={[DISC_RADIUS, 32]} />
        <meshStandardMaterial color={PALETTE.obsidian} roughness={1} metalness={0} />
      </mesh>

      {/* The approach pad — the touchdown and roll happen SHORT of the stand, partly off
          the disc, and wheels on grass read as a bug. Laid along the approach direction:
          the group's yaw is the stand's own (+X-forward) heading, so the pad's long axis
          is exactly the final leg the route flies. */}
      <group position={[site.stand[0], 0, site.stand[2]]} rotation={[0, site.standYaw, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-PAD_LENGTH / 2 + 8, Y_PAD, 0]} receiveShadow>
          <planeGeometry args={[PAD_LENGTH, PAD_WIDTH]} />
          <meshStandardMaterial color={PALETTE.obsidian} roughness={0.96} metalness={0.04} />
        </mesh>
      </group>

      {/* The skyline — the same hash-derived towers the portfolio draws for this id. */}
      <Instances limit={site.towers.length} range={site.towers.length} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#101a20"
          emissive={PALETTE.cyan}
          emissiveIntensity={0.3}
          roughness={0.6}
          metalness={0.3}
        />
        {site.towers.map((tower, index) => (
          <Instance key={index} position={tower.position} scale={tower.scale} />
        ))}
      </Instances>

      {/* Arrival ring around the settled aircraft — emerald IS the status family's
          "delivered", and this ring means exactly that. */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[site.stand[0], Y_RING, site.stand[2]]}
      >
        <ringGeometry args={[RING_INNER, RING_OUTER, 48]} />
        <meshBasicMaterial
          ref={ringMaterialRef}
          color={PALETTE.emerald}
          transparent
          opacity={0}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
