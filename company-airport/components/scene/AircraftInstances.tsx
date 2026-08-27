'use client';

import { useRef, type ComponentProps } from 'react';
import { Html, Instance, Instances } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { Object3D } from 'three';

import { Meter } from '@/components/ui/ops/Primitives';
import { SceneCallout, SceneMiniCard } from '@/components/ui/ops/SceneCallout';
import {
  AIRCRAFT_PARK_HEIGHT,
  AIRCRAFT_SCALE,
  AIRFRAME_EXTENT,
  FLEET_SCALE,
  HERO_SCALE,
} from '@/lib/three/aircraftLayout';
import { aircraftBounds } from '@/lib/three/focusFraming';
import { HERO_STAND_POSITION } from '@/lib/three/airportLayout';
import { useAirframe } from '@/lib/three/airframeGeometry';
import { consumeDragFlag } from '@/lib/three/dragGesture';
import { PALETTE } from '@/lib/three/palette';
import { useQuality } from '@/lib/three/quality';
import { liveryAccentFor, liveryColorFor } from '@/lib/three/sceneTheme';
import { PORTFOLIO_STEP } from '@/components/scene/PortfolioFleet';
import { FLIGHT_STATUS_COLOR, FLIGHT_STATUS_LABEL } from '@/lib/hud/flightStatus';
import { visibleFlightIds } from '@/lib/hud/projectFilter';
import { SceneStep, useAppStore } from '@/store';

type InstanceEventProps = Pick<ComponentProps<typeof Instance>, 'onClick' | 'onPointerOver' | 'onPointerOut'>;

/** Seconds for a stand-to-stand glide when the grid reshapes under the fleet. */
const TOW_SECONDS = 2.8;
/** Seconds for a newly created aircraft's taxi onto its stand. */
const TAXI_IN_SECONDS = 5;
/** How far up its own centreline (+Z, into open apron) a new aircraft spawns. */
const TAXI_IN_DISTANCE = 16;

/** Ground-track state for one aircraft, eased in useFrame. Continuous — never in Zustand. */
interface StandPose {
  /** The stand this pose is heading for (detects hydrate moving the stand). */
  targetX: number;
  targetZ: number;
  fromX: number;
  fromZ: number;
  /** 0..1 along from->target. */
  t: number;
  duration: number;
  /** Where the aircraft IS this frame — the retarget origin when a stand moves again. */
  currentX: number;
  currentZ: number;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

// Instanced fleet on the tarmac (step 3: Our Flights). Clicking an instance resolves
// event.instanceId -> flightId -> a single discrete Zustand action, matching
// the EmployeeCrowd pattern (ARCHITECTURE.md Section F). The selected flight (steps
// 4/5) is hidden from the InstancedMesh here — its "de-instanced" representation is
// owned by ExplodedAircraft so it can be individually addressed (and exploded in
// step 5). The airframe is ONE merged, textured node (Phase 12 — see
// lib/three/aircraftLayout.ts), so the whole fleet is a single <Instances> block and a
// single draw call, and every instance is directly clickable rather than only its
// fuselage sub-part.
//
// STAND CHANGES ARE ANIMATED, NEVER TELEPORTED. The pose map below is keyed by flight id
// (EmployeeCrowd's walk-in pattern), so it survives the capacity-keyed <Instances>
// remount when the fleet grows. A stand that MOVES (the padded grid reshaping at a count
// threshold) glides there as a tow; an id that APPEARS after the first frame (a project
// just created at the "+" gate) taxis in along its own centreline from open apron — the
// new stand is always the appended, taxilane-most slot, so the approach path is clear by
// construction.
export function AircraftInstances() {
  const quality = useQuality();
  const allFlightOrder = useAppStore((state) => state.flightOrder);
  const portfolioFilter = useAppStore((state) => state.portfolioFilter);
  const flights = useAppStore((state) => state.flights);
  const sceneStep = useAppStore((state) => state.sceneStep);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const hoveredFlightId = useAppStore((state) => state.hoveredFlightId);
  const selectFlight = useAppStore((state) => state.selectFlight);
  const setHoveredFlight = useAppStore((state) => state.setHoveredFlight);
  const goToStep = useAppStore((state) => state.goToStep);

  // Read once here rather than per instance: liveryColorFor is a plain function precisely
  // so it can be called inside the instance map, where a hook cannot go.
  const theme = useAppStore((state) => state.theme);

  const anchorsEnabled = useAppStore((state) => state.showSceneAnchors);
  const isDeinstanced =
    sceneStep === SceneStep.SelectFlight ||
    sceneStep === SceneStep.FlightBreakdown ||
    sceneStep === SceneStep.Optimization ||
    sceneStep === SceneStep.TakeoffDestination;
  // PortfolioFleet draws every aircraft in the portfolio step, so this component must draw
  // NONE of them there. The two decide independently, exactly like the DEINSTANCED_STEPS
  // pairing with ExplodedAircraft — hence the shared constant rather than a repeated
  // literal, so they cannot drift into rendering the fleet twice.
  // Step 6 picks projects on the physical departure board, and the apron has to answer:
  // the aircraft the picked row belongs to lights up and names itself, so the board and the
  // fleet read as one system rather than two lists of the same projects.
  const boardFocusId = sceneStep === SceneStep.DepartureBoard ? selectedFlightId : null;
  const boardFocusFlight = boardFocusId ? flights[boardFocusId] : null;

  // Derived in the component body, never inside a selector — a selector returning a fresh
  // array trips subscribeWithSelector into an infinite update loop (CLAUDE.md).
  // Filtering happens HERE, after stand allocation, so a filtered aircraft keeps the gate
  // it owns instead of every gate renumbering the moment the filter changes.
  const flightOrder = visibleFlightIds(allFlightOrder, flights, portfolioFilter);

  const portfolioActive = sceneStep === PORTFOLIO_STEP;
  const instancedFlightIds = portfolioActive
    ? []
    : flightOrder.filter((id) => !(isDeinstanced && id === selectedFlightId));
  // Every other parked aircraft recedes visually once the camera focuses on one flight
  // (ARCHITECTURE.md Section E: "dims/unfocuses surrounding tarmac assets").
  const dimOpacity = isDeinstanced ? 0.28 : 1;

  // Labels stand by default now (Phase 28): the reference dashboard names every parked
  // aircraft, and a gate you have to hover to identify is not a gate.
  //
  // ONLY on the apron view, though. The establishing shot stands ~290 units back to frame
  // the whole site, where the gates are a few dozen pixels apart — and because these cards
  // render at a CONSTANT screen size (no distanceFactor, deliberately, so their text stays
  // crisp), four of them there collapse into one unreadable clump. The apron camera is
  // fitted to the fleet, so the same cards have room by construction. Hover still labels
  // any aircraft from any distance.
  //
  // Two further limits. The quality tier's labelBudget caps how many DOM cards may be
  // reprojected per frame, and the low tier sets it to 0 — the Settings toggle CANNOT
  // override that, because the tier is a statement about what the machine can afford. The
  // surviving cards are the first N in fleet order, which is stable, so cards do not
  // flicker between aircraft as the camera moves.
  const labelStep =
    sceneStep === SceneStep.OurFlights || sceneStep === SceneStep.OpenAirport;
  const standingIds =
    sceneStep === SceneStep.OurFlights && anchorsEnabled
      ? flightOrder.slice(0, quality.labelBudget)
      : [];
  const cardIds = labelStep
    ? hoveredFlightId && !standingIds.includes(hoveredFlightId)
      ? [...standingIds, hoveredFlightId]
      : standingIds
    : [];

  // Stands that get a type-accent ring. Unclassified projects are skipped rather than
  // given a neutral ring — see the block that renders these.
  const accentStands = instancedFlightIds.flatMap((id) => {
    const flight = flights[id];
    if (!flight) return [];
    const accent = liveryAccentFor(flight.projectType);
    if (!accent) return [];
    return [{ id, accent, position: flight.parkingSlotPosition }];
  });

  // Node transform baked in — see lib/three/airframeGeometry.ts for why reading
  // nodes[name].geometry directly is wrong.
  const { geometry: airframeGeometry, liveryMap } = useAirframe();

  const poseRef = useRef<Map<string, StandPose>>(new Map());
  const instanceRefs = useRef<Map<string, Object3D>>(new Map());
  const firstFrameRef = useRef(true);

  useFrame((_, delta) => {
    const poses = poseRef.current;
    const isFirstFrame = firstFrameRef.current;
    firstFrameRef.current = false;

    for (const id of instancedFlightIds) {
      const flight = flights[id];
      if (!flight) continue;
      const [targetX, , targetZ] = flight.parkingSlotPosition;

      let pose = poses.get(id);
      if (!pose) {
        // First frame: everyone is already parked. Later: a brand-new aircraft taxis in
        // nose-first along its own centreline from the taxilane side of open apron.
        const spawnZ = isFirstFrame ? targetZ : targetZ + TAXI_IN_DISTANCE;
        pose = {
          targetX,
          targetZ,
          fromX: targetX,
          fromZ: spawnZ,
          t: isFirstFrame ? 1 : 0,
          duration: TAXI_IN_SECONDS,
          currentX: targetX,
          currentZ: spawnZ,
        };
        poses.set(id, pose);
      } else if (pose.targetX !== targetX || pose.targetZ !== targetZ) {
        // The stand itself moved (grid reshape on a create). Glide from wherever the
        // aircraft currently is — a tow, not a teleport.
        pose.fromX = pose.currentX;
        pose.fromZ = pose.currentZ;
        pose.targetX = targetX;
        pose.targetZ = targetZ;
        pose.t = 0;
        pose.duration = TOW_SECONDS;
      }

      if (pose.t < 1) {
        pose.t = Math.min(1, pose.t + delta / pose.duration);
      }
      const eased = smoothstep(pose.t);
      pose.currentX = pose.fromX + (pose.targetX - pose.fromX) * eased;
      pose.currentZ = pose.fromZ + (pose.targetZ - pose.fromZ) * eased;

      const node = instanceRefs.current.get(id);
      if (node) {
        node.position.set(
          pose.currentX,
          flight.parkingSlotPosition[1] + AIRCRAFT_PARK_HEIGHT * FLEET_SCALE,
          pose.currentZ,
        );
      }
    }

    // Prune ids that left the fleet, so a deleted project cannot replay a taxi-in if the
    // id ever returns.
    for (const id of poses.keys()) {
      if (!flights[id]) poses.delete(id);
    }
  });

  return (
    <group>
      {/* frustumCulled={false} is REQUIRED, not an optimisation opt-out.
          three.js caches an InstancedMesh's bounding sphere the first time it is asked for
          and never invalidates it, while drei writes the instance matrices in useFrame —
          i.e. after that first test. The cached sphere is therefore the one computed while
          every instance was still at the origin, so the whole block is culled the moment
          the origin leaves the frustum. It went unnoticed while the gate grid sat a few
          units from the world origin; once Phase 13 moved the aprons 55+ units away, the
          entire fleet vanished at every close camera. Applies to every <Instances> here. */}
      <Instances
        // Keyed on capacity: drei sizes an InstancedMesh's attribute buffers when the block
          // mounts, so a limit that GROWS at runtime must remount or the extra instances
          // overflow the buffer ("bufferSubData: srcOffset + length too large") and the block
          // renders a stale frame. See EmployeeCrowd for the worked case.
        // Capacity follows the FULL portfolio, not the filtered view: growing an
        // <Instances> limit at runtime does not resize drei's buffers, and a filter that
        // shrank then grew it would overrun them and silently freeze the fleet.
        key={`fleet-${Math.max(allFlightOrder.length, 1)}`}
        limit={Math.max(allFlightOrder.length, 1)}
        range={instancedFlightIds.length}
        frustumCulled={false}
        // The fleet is the hero subject of the whole scene and cast NO directional shadow
        // until now — it was grounded only by the baked ContactShadows pool, which is why
        // parked aircraft read as stickers on the apron. An InstancedMesh casts in one
        // extra shadow-map draw for the entire block, not one per aircraft.
        castShadow={quality.fleetCastShadow}
        receiveShadow
      >
        <primitive object={airframeGeometry} attach="geometry" />
        {/* Textured, but still this component's own material instance: per-instance
            opacity (the focus dim) and per-instance colour (hover) are set here, and
            reusing the glb's shared material would leak those into ExplodedAircraft. */}
        <meshStandardMaterial
          map={liveryMap}
          // Sharpened for the ring/circle emitters added to the environment: at 0.55 the
          // elongated highlights that make a fuselage read as curved metal smear out into
          // a flat sheen. envMapIntensity is what makes the probe visible on the hull at
          // all — it defaults to 1 and the fleet is the surface that most needs more.
          roughness={0.42}
          metalness={0.15}
          envMapIntensity={1.4}
          transparent
          opacity={dimOpacity}
        />
        {instancedFlightIds.map((id) => {
          const flight = flights[id];
          if (!flight) return null;
          const [tierX, tierY, tierZ] = AIRCRAFT_SCALE[flight.aircraftType];
          const scale: [number, number, number] = [tierX * FLEET_SCALE, tierY * FLEET_SCALE, tierZ * FLEET_SCALE];
          // The prop is the DESTINATION; the eased pose overwrites it in useFrame. A
          // re-render mid-glide re-applies this destination at commit time, but commits
          // land between draws and useFrame runs before every draw, so the eased position
          // always wins the frame that actually reaches the screen.
          const position: [number, number, number] = [
            flight.parkingSlotPosition[0],
            flight.parkingSlotPosition[1] + AIRCRAFT_PARK_HEIGHT * FLEET_SCALE,
            flight.parkingSlotPosition[2],
          ];
          return (
            <Instance
              key={id}
              ref={(node: Object3D | null) => {
                if (node) instanceRefs.current.set(id, node);
                else instanceRefs.current.delete(id);
              }}
              position={position}
              // Parked aircraft face the apron taxilane, nose ready to taxi. Nothing ever
              // set a rotation before, so the whole fleet pointed +X regardless of which
              // row it was in — the single biggest reason the apron did not read as one.
              rotation={[0, flight.parkingHeading, 0]}
              scale={scale}
              // Instance colour MULTIPLIES the livery texture. White would leave the paint
              // alone, which is what the fleet used to do — and four identical Air France
              // A318s on one apron are impossible to tell apart. The hull now carries the
              // project's TYPE: blue for client work, violet for internal product, bare
              // metal for unclassified. The gate ring and label card still carry STATUS,
              // so hull answers "what kind of work" and ring answers "how is it doing".
              // HOVER NO LONGER RECOLOURS THE HULL. Washing the aircraft cyan on hover threw
              // away the one thing its colour is for — client blue vs product violet vs bare
              // metal — every time the pointer crossed it, and at a fleet of thirty-two the
              // apron flickered between classifications as the cursor moved. The pointer
              // cursor and the label card are the hover affordance; colour stays data.
              // A board selection still accents, because that is a chosen state, not a
              // passing one.
              color={
                id === boardFocusId ? PALETTE.accent : liveryColorFor(theme, flight.projectType)
              }
            />
          );
        })}
      </Instances>

      {/* Type accent rings.
          An InstancedMesh carries ONE per-instance colour attribute, which multiplies the
          material's base colour — there is no per-instance emissive on MeshStandardMaterial,
          and splitting the hull material per project type would double the fleet's draw
          calls and glow the whole fuselage besides. So the type's accent lives on geometry
          of its own: an unlit MeshBasicMaterial, where the per-instance colour IS the
          emitted look and the bloom pass picks it up. One extra draw call for the fleet.

          Unclassified projects get no ring, which is the point — an unpainted aircraft on
          an unlit stand is what "nobody has classified this" should look like. */}
      <Instances
        key={`fleet-accent-${Math.max(allFlightOrder.length, 1)}`}
        limit={Math.max(allFlightOrder.length, 1)}
        range={accentStands.length}
        frustumCulled={false}
      >
        <ringGeometry args={[3.6, 3.95, 40]} />
        <meshBasicMaterial toneMapped={false} transparent opacity={0.75} depthWrite={false} />
        {accentStands.map(({ id, accent, position }) => (
          <Instance
            key={`accent-${id}`}
            position={[position[0], position[1] + 0.05, position[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
            color={accent}
          />
        ))}
      </Instances>

      {/* Per-stand pick discs. These give each gate a generous, invisible pointer target
          (opacity 0, never visible={false}: a non-visible object is skipped by the
          raycaster) so an aircraft is easy to hit without aiming at its fuselage. */}
      {instancedFlightIds.map((id) => {
        const flight = flights[id];
        if (!flight) return null;
        const eventProps: InstanceEventProps = {
          onClick: (event) => {
            event.stopPropagation();
            // A drag that happens to finish over an aircraft is the user looking
            // around, not picking a project — PanControls raises the flag once the
            // pointer passes its drag threshold, and consuming it clears it.
            if (consumeDragFlag()) return;
            selectFlight(id);
            // Step and focus in ONE call, so they cannot race. Step 4 tows this aircraft to
            // the hero stand and rescales it to HERO_SCALE, so the framing is computed for
            // where it is GOING, not the gate it is leaving — framing the gate and then
            // watching the FSM move the subject away would be incoherent.
            goToStep(SceneStep.SelectFlight, {
              id,
              kind: 'heroAircraft',
              bounds: aircraftBounds(
                HERO_STAND_POSITION,
                AIRFRAME_EXTENT,
                AIRCRAFT_SCALE[flight.aircraftType][0] * HERO_SCALE,
                AIRCRAFT_PARK_HEIGHT,
              ),
            });
          },
          onPointerOver: (event) => {
            event.stopPropagation();
            setHoveredFlight(id);
            document.body.style.cursor = 'pointer';
          },
          onPointerOut: (event) => {
            event.stopPropagation();
            setHoveredFlight(null);
            document.body.style.cursor = '';
          },
        };
        return (
          <mesh
            key={`pick-${id}`}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[flight.parkingSlotPosition[0], 0.04, flight.parkingSlotPosition[2]]}
            {...eventProps}
          >
            <circleGeometry args={[(AIRCRAFT_SCALE[flight.aircraftType][2] * FLEET_SCALE * 3.74) / 2 + 1, 24]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        );
      })}

      {/* Step 6's answer on the apron: a ring on the stand and a card naming the project,
          for whichever row was clicked on the departure board. The board sits ~95 units west
          of the apron, so this is what makes "that row is this aeroplane" legible once the
          user orbits or zooms out to look. */}
      {boardFocusFlight && (
        <group>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[
              boardFocusFlight.parkingSlotPosition[0],
              boardFocusFlight.parkingSlotPosition[1] + 0.06,
              boardFocusFlight.parkingSlotPosition[2],
            ]}
          >
            <ringGeometry args={[4.2, 4.7, 48]} />
            <meshBasicMaterial color={PALETTE.accent} transparent opacity={0.85} depthWrite={false} />
          </mesh>
          <Html
            position={[
              boardFocusFlight.parkingSlotPosition[0],
              boardFocusFlight.parkingSlotPosition[1] + AIRCRAFT_PARK_HEIGHT * FLEET_SCALE + 3.4,
              boardFocusFlight.parkingSlotPosition[2],
            ]}
            center
            // Same conventions as the step-3 anchors: constant screen size (no
            // distanceFactor, which softens the text badly) and no occlusion test.
            zIndexRange={[40, 30]}
            occlude={false}
          >
            <SceneMiniCard
              title={boardFocusFlight.name}
              identity={boardFocusFlight.projectManager}
              subtitle={`Gate ${boardFocusFlight.gate} · ${Math.round(boardFocusFlight.progressPct)}%`}
              accent={FLIGHT_STATUS_COLOR[boardFocusFlight.status]}
            />
          </Html>
        </group>
      )}

      {cardIds.map((id) => {
        const flight = flights[id];
        if (!flight) return null;
        // With the pin toggle off, only the hovered flight has a card and it renders the
        // full callout; with it on, the hovered card is the full callout and the rest are
        // mini-cards — the pre-existing all-labels behaviour.
        const isActive = id === hoveredFlightId;
        const statusColor = FLIGHT_STATUS_COLOR[flight.status];
        return (
          <Html
            key={id}
            position={[
              flight.parkingSlotPosition[0],
              flight.parkingSlotPosition[1] + AIRCRAFT_PARK_HEIGHT * FLEET_SCALE + 2.6,
              flight.parkingSlotPosition[2],
            ]}
            center
            // Deliberately no `distanceFactor`: these anchors render at a constant
            // screen size so their text stays crisp at any camera distance (scaling
            // DOM by depth softens it badly). Hovered anchors sort above the rest.
            zIndexRange={isActive ? [30, 20] : [19, 10]}
            occlude={false}
          >
            {isActive ? (
              <div onPointerEnter={() => setHoveredFlight(id)} onPointerLeave={() => setHoveredFlight(null)}>
              <SceneCallout
                title={flight.name}
                active
                accent={statusColor}
                meta={[
                  { icon: 'pin', value: `Gate ${flight.gate}` },
                  { icon: 'alert', value: FLIGHT_STATUS_LABEL[flight.status], color: statusColor },
                  { icon: 'users', value: `${flight.teamEmployeeIds.length}` },
                ]}
                action={{
                  label: 'Explore',
                  onClick: () => {
                    selectFlight(id);
                    goToStep(SceneStep.SelectFlight);
                  },
                }}
              >
                <div className="flex items-center justify-between text-[9.5px] text-text-muted">
                  <span>Progress</span>
                  <span className="text-text-primary tabular-nums">{Math.round(flight.progressPct)}%</span>
                </div>
                <div className="mt-1">
                  <Meter value={flight.progressPct} color={statusColor} />
                </div>
              </SceneCallout>
              </div>
            ) : (
              <SceneMiniCard
                title={flight.name}
                identity={flight.projectManager}
                // Gate badge, completion and status wording — the reference's parked-
                // aircraft label, and the three things you would want without clicking.
                badge={flight.gate}
                subtitle={`${Math.round(flight.progressPct)}%`}
                status={FLIGHT_STATUS_LABEL[flight.status]}
                accent={statusColor}
                onPointerEnter={() => setHoveredFlight(id)}
                onPointerLeave={() => setHoveredFlight(null)}
                onClick={() => {
                  selectFlight(id);
                  goToStep(SceneStep.SelectFlight);
                }}
              />
            )}
          </Html>
        );
      })}
    </group>
  );
}
