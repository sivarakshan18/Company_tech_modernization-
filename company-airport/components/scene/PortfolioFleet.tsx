'use client';

import { Html, Instance, Instances } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Object3D } from 'three';

import { SceneMiniCard } from '@/components/ui/ops/SceneCallout';
import { READINESS_COLOR } from '@/lib/hud/readiness';
import { AIRCRAFT_SCALE, FLEET_SCALE } from '@/lib/three/aircraftLayout';
import { useAirframe } from '@/lib/three/airframeGeometry';
import { consumeDragFlag } from '@/lib/three/dragGesture';
import { PALETTE } from '@/lib/three/palette';
import { computePortfolioPoses } from '@/lib/three/portfolioLayout';
import { visibleFlightIds } from '@/lib/hud/projectFilter';
import { liveryColorFor } from '@/lib/three/sceneTheme';
import { useQuality } from '@/lib/three/quality';
import { SceneStep, useAppStore } from '@/store';

// Step 10 — the whole portfolio in flight at once.
//
// Every project is drawn from ONE <Instances> block and advanced by ONE useFrame, the same
// rule the crowd and the parked fleet follow: per-instance useFrame hooks would cost a
// callback per project, and per-frame store writes would re-render the HUD sixty times a
// second (CLAUDE.md's continuous-scalars rule).
//
// Aircraft stay INSTANCED even while flying. Nothing here needs to be individually
// addressable — that is what step 5's de-instanced hero is for — so a flying fleet costs
// exactly the same one draw call as a parked one.

/** The step this component owns. Imported by AircraftInstances so the two cannot disagree
 *  about who is drawing the fleet — the mistake that renders an aircraft twice. */
export const PORTFOLIO_STEP = SceneStep.Portfolio;

/** Seconds for the staggered reveal when the view opens. */
const LAUNCH_DURATION = 5;
const LAUNCH_STAGGER = 0.45;

export function PortfolioFleet() {
  const quality = useQuality();
  const sceneStep = useAppStore((state) => state.sceneStep);
  const flightOrder = useAppStore((state) => state.flightOrder);
  const flights = useAppStore((state) => state.flights);
  const towerClearances = useAppStore((state) => state.towerClearances);
  const hoveredFlightId = useAppStore((state) => state.hoveredFlightId);
  const setHoveredFlight = useAppStore((state) => state.setHoveredFlight);
  const selectFlight = useAppStore((state) => state.selectFlight);
  const goToStep = useAppStore((state) => state.goToStep);
  const showAnchors = useAppStore((state) => state.showSceneAnchors);
  const portfolioFilter = useAppStore((state) => state.portfolioFilter);
  const theme = useAppStore((state) => state.theme);

  const { geometry: airframeGeometry, liveryMap } = useAirframe();

  const active = sceneStep === PORTFOLIO_STEP;

  // Derived in the component body, not in a selector — a selector returning a fresh array
  // trips subscribeWithSelector into an update loop (CLAUDE.md).
  //
  // The portfolio obeys the same filter the apron and the board do. It used to ignore it,
  // so clicking "At risk" emptied the gates while every aircraft stayed in the air — one
  // filter, two answers. Note the <Instances> limit and key below stay pinned to the FULL
  // portfolio length: a limit that shrank and grew with the filter would overrun drei's
  // buffers and silently freeze the fleet.
  const poses = useMemo(() => {
    const visible = visibleFlightIds(flightOrder, flights, portfolioFilter);
    const list = visible.map((id) => flights[id]).filter(Boolean);
    return computePortfolioPoses(list, towerClearances);
  }, [flightOrder, flights, towerClearances, portfolioFilter]);

  // Refs on the <Instance> objects themselves. Wrapping each one in a <group> and moving
  // the group looks right and does nothing: drei composes the InstancedMesh matrix from the
  // Instance's own position/rotation, so every aircraft stayed at the world origin.
  const instanceRefs = useRef<Record<string, Object3D | null>>({});
  const startRef = useRef<number | null>(null);

  useFrame((state) => {
    if (!active) {
      startRef.current = null;
      return;
    }
    // One clock for the whole fleet, captured on the first frame of the step. R3F runs every
    // mounted useFrame off the same clock within a tick, so this stays in step with anything
    // else that captures it the same way.
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - startRef.current;

    poses.forEach((pose, index) => {
      const node = instanceRefs.current[pose.flightId];
      if (!node) return;

      // Staggered launch: each project eases from its stand out to its portfolio position,
      // so the view reads as the fleet departing rather than as a set of aircraft that were
      // always in the sky. Held locally — this is a continuous scalar and never goes to the
      // store.
      const local = pose.airborne
        ? clamp01((elapsed - index * LAUNCH_STAGGER) / LAUNCH_DURATION)
        : 1;
      const eased = local * local * (3 - 2 * local);
      const travelled = pose.progress * eased;

      const route = pose.route;
      const point = route.getPointAt(clamp01(travelled));
      const tangent = route.getTangentAt(clamp01(travelled));

      node.position.set(point.x, point.y, point.z);
      // Explicit Euler for a +X-forward hull, order YZX so any roll composes about the
      // longitudinal axis. NEVER Object3D.lookAt, which aims +Z and flies it wing-first.
      node.rotation.set(
        0,
        Math.atan2(-tangent.z, tangent.x),
        Math.asin(Math.min(1, Math.max(-1, tangent.y))),
        'YZX',
      );
    });
  });

  if (!active) return null;

  return (
    <group>
      {/* frustumCulled={false} is REQUIRED — three.js caches the bounding sphere from the
          frame before the matrices are written, so the block vanishes once the world origin
          leaves the frustum. Same as every other <Instances> in this scene. */}
      <Instances
        // Capacity follows the FULL portfolio, never the filtered poses: drei sizes an
        // InstancedMesh's attribute buffers when the block mounts, so a limit that shrank
        // with the filter and grew again would write past the end of them — which surfaces
        // as "bufferSubData: srcOffset + length too large" and then a frozen fleet, with
        // nothing thrown. `range` is what varies with the filter.
        key={`portfolio-${Math.max(flightOrder.length, 1)}`}
        limit={Math.max(flightOrder.length, 1)}
        range={poses.length}
        frustumCulled={false}
        // Flying aircraft cast too — a portfolio full of shadowless hulls reads as
        // stickers on a photograph.
        castShadow={quality.fleetCastShadow}
      >
        <primitive object={airframeGeometry} attach="geometry" />
        <meshStandardMaterial map={liveryMap} roughness={0.42} metalness={0.15} envMapIntensity={1.4} />
        {poses.map((pose) => {
          const flight = flights[pose.flightId];
          if (!flight) return null;
          const [tierX, tierY, tierZ] = AIRCRAFT_SCALE[flight.aircraftType];
          const isHovered = pose.flightId === hoveredFlightId;
          return (
              <Instance
                key={pose.flightId}
                ref={(node: Object3D | null) => {
                  instanceRefs.current[pose.flightId] = node;
                }}
                // Seeded at the stand so the first frame is correct even before useFrame
                // runs — otherwise every aircraft flashes at the world origin.
                position={[pose.position.x, pose.position.y, pose.position.z]}
                rotation={[0, pose.yaw, pose.pitch, 'YZX']}
                scale={[tierX * FLEET_SCALE, tierY * FLEET_SCALE, tierZ * FLEET_SCALE]}
                color={isHovered ? PALETTE.accent : liveryColorFor(theme, flight.projectType)}
                onClick={(event) => {
                  event.stopPropagation();
                  if (consumeDragFlag()) return;
                  selectFlight(pose.flightId);
                  goToStep(SceneStep.SelectFlight);
                }}
                onPointerOver={(event) => {
                  event.stopPropagation();
                  setHoveredFlight(pose.flightId);
                }}
                onPointerOut={(event) => {
                  event.stopPropagation();
                  setHoveredFlight(null);
                }}
              />
          );
        })}
      </Instances>

      {/* Labels. No distanceFactor: these anchors are 100-600 units out and scaling DOM by
          depth softens the text to mush. Constant screen size keeps them readable, and the
          card itself is the hover/click target because an aircraft at this range is a few
          pixels wide. */}
      {showAnchors &&
        poses.map((pose, index) => {
          const flight = flights[pose.flightId];
          if (!flight) return null;
          return (
            <Html
              key={pose.flightId}
              // Alternating height: at portfolio range several destinations project to
              // nearly the same screen point, and two cards on one pixel are unreadable.
              position={[pose.position.x, pose.position.y + 6 + (index % 3) * 12, pose.position.z]}
              center
              zIndexRange={pose.flightId === hoveredFlightId ? [100, 90] : [50, 40]}
              style={{ pointerEvents: 'auto' }}
            >
              <SceneMiniCard
                title={flight.name}
                identity={flight.projectManager}
                subtitle={`${Math.round(flight.progressPct)}% · gate ${flight.gate}`}
                // Readiness, not delivery status: this view is about which projects the
                // tower has actually let fly.
                accent={READINESS_COLOR[pose.readiness]}
                onPointerEnter={() => setHoveredFlight(pose.flightId)}
                onPointerLeave={() => setHoveredFlight(null)}
                onClick={() => {
                  selectFlight(pose.flightId);
                  goToStep(SceneStep.SelectFlight);
                }}
              />
            </Html>
          );
        })}
    </group>
  );
}

function clamp01(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}
