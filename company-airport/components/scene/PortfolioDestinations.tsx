'use client';

import { Instance, Instances } from '@react-three/drei';
import { useMemo } from 'react';

import { PORTFOLIO_STEP } from '@/components/scene/PortfolioFleet';
import { READINESS_COLOR } from '@/lib/hud/readiness';
import { getReadiness } from '@/lib/hud/readiness';
import { getDestinationPosition } from '@/lib/three/departureLayout';
import { DISC_RADIUS, destinationTowers } from '@/lib/three/destinationCity';
import { PALETTE } from '@/lib/three/palette';
import { useAppStore } from '@/store';

// Every project's destination at once — the goals the portfolio is flying toward.
//
// Where step 9 flies ONE project all the way to the client's airport and lands it, this
// draws every project's GOAL cheaply: three instanced blocks for the whole field, and NO
// point lights. One light per destination would put a dozen dynamic lights in a scene whose
// entire airfield deliberately runs on two draw calls of instanced masts plus additive
// ground pools (see AirfieldLighting) — emissive materials at toneMapped={false} carry the
// glow instead.
//
// Ring colour is READINESS, so a scan across the sky answers "which of these is actually
// cleared to get there" without reading a single label.

export function PortfolioDestinations() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const flightOrder = useAppStore((state) => state.flightOrder);
  const flights = useAppStore((state) => state.flights);

  const active = sceneStep === PORTFOLIO_STEP;

  // Derived in the body, never in a selector (CLAUDE.md's Zustand rule).
  const destinations = useMemo(() => {
    return flightOrder
      .map((id) => flights[id])
      .filter(Boolean)
      .map((flight) => {
        const [x, y, z] = getDestinationPosition(flight.id, flight.progressPct);
        return {
          id: flight.id,
          position: [x, y, z] as [number, number, number],
          accent: READINESS_COLOR[getReadiness(flight).level],
          towers: destinationTowers(flight.id, x, z),
        };
      });
  }, [flightOrder, flights]);

  if (!active || destinations.length === 0) return null;

  const towers = destinations.flatMap((destination) => destination.towers);

  return (
    <group>
      {/* Ground discs. The destinations lie beyond SITE_BOUNDS, so without these the towers
          stand on nothing — the same reason the client's airport carries its own paving rather
          than the main ground plane being grown west. */}
      <Instances
        key={`destinations-${destinations.length}`}
        limit={destinations.length}
        range={destinations.length}
        frustumCulled={false}
      >
        <circleGeometry args={[DISC_RADIUS, 32]} />
        <meshStandardMaterial color={PALETTE.obsidian} roughness={1} metalness={0} />
        {destinations.map((destination) => (
          <Instance
            key={destination.id}
            position={[destination.position[0], 0.05, destination.position[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        ))}
      </Instances>

      {/* Skylines — one instanced block for every tower of every destination. */}
      <Instances
        key={`dest-towers-${Math.max(towers.length, 1)}`}
        limit={Math.max(towers.length, 1)}
        range={towers.length}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#101a20"
          emissive={PALETTE.cyan}
          emissiveIntensity={0.3}
          roughness={0.6}
          metalness={0.3}
        />
        {towers.map((tower, index) => (
          <Instance key={index} position={tower.position} scale={tower.scale} />
        ))}
      </Instances>

      {/* Arrival rings, at the destination's own altitude — that is where the aircraft
          meets it. Per-destination colour, so these cannot be one instanced block with a
          shared material; they are cheap torus meshes instead. */}
      {destinations.map((destination) => (
        <mesh key={destination.id} position={destination.position}>
          <torusGeometry args={[6, 0.4, 10, 26]} />
          <meshStandardMaterial
            color={destination.accent}
            emissive={destination.accent}
            emissiveIntensity={0.7}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
