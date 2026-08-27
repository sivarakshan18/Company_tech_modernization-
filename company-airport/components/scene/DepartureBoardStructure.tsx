'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

import { AIRPORT_ZONES } from '@/lib/three/airportLayout';
import {
  BOARD_PAGE_ROWS, buildBoardFace, rowsOffsetFor, type BoardRow,
} from '@/lib/three/departureBoardFace';
import { consumeDragFlag } from '@/lib/three/dragGesture';
import { dampTo } from '@/lib/three/damp';
import { visibleFlightIds } from '@/lib/hud/projectFilter';
import { useFittedModel } from '@/lib/three/fittedModel';
import type { Group, Mesh, MeshBasicMaterial } from 'three';
import { useFocusHandlers } from '@/components/scene/useFocusable';
import { useScenePalette, useThemedStructureTint } from '@/lib/three/sceneTheme';
import { LIFECYCLE_COLOR, lifecycleLabel, lifecycleStage } from '@/lib/hud/lifecycle';
import { PALETTE } from '@/lib/three/palette';
import { useAppStore } from '@/store';

// Step 6's landmark: a departure board standing on the airside plaza between check-in and
// the gate apron — the thing you pass on the way to a gate.
//
// THE BOARD IS THE INTERFACE. It used to carry five anonymous coloured bars while a 560px
// DOM table floating in front of it did the actual work, which made the step read as a
// dashboard with a 3D backdrop rather than as an airport. The board now carries the real
// rows — project, status, progress, gate, predicted delivery — as a canvas texture (see
// lib/three/departureBoardFace.ts for why a canvas and not drei's <Text>), and each row is
// clickable: picking one selects that project and opens a small contextual panel WITHOUT
// leaving the board.
//
// The board itself is a downloaded asset (public/models/CREDITS.md); the generator script
// keeps a guarded procedural gantry at the same path as a fallback. Nothing here is coupled
// to either — it is fitted by measuring whatever geometry is loaded.
//
// The board is monumental rather than life-sized on purpose. At this site's scale
// (1 unit ~ 9 m) a real 3-metre board is a third of a unit and simply invisible from the
// step-6 camera; this is a data landmark, not a simulator prop.
//
// IT SCROLLS. Eight rows fit legibly; the portfolio is thirty-odd projects, and the board used
// to draw the first eight and print "+24 more in the control tower" — which made the step
// whose entire job is listing the portfolio the one place you could not see it. The rows now
// slide upward through a fixed window, resting long enough on each page to be read and
// clicked, and then move on by themselves. There are deliberately NO controls on the face:
// scrolling is what a real departure board DOES, so the metaphor carries it, and a board that
// drives itself and also carries buttons asks the viewer to operate something already
// working. It pauses while the pointer is on it and while one of its projects is selected,
// which is the only interaction it needs.
//
// The MECHANISM is a texture-offset animation, not a redraw — see the header of
// lib/three/departureBoardFace.ts. Every project is drawn once into a tall strip and the face
// shows a window onto it, so a frame of scrolling costs one float, not a 2048-wide upload.
const BOARD_MODEL_URL = '/models/departure-board.glb';
const BOARD_TARGET_WIDTH = 24;

/**
 * Seconds a page is held still before the board scrolls to the next one.
 *
 * Long, deliberately: a page is eight rows of five columns read from ~34 units away, so
 * anything brisk enough to feel like an animation is too fast to read. It is also the only
 * window in which the rows are pickable — see `settled` below.
 */
const PAGE_DWELL_SECONDS = 6;

/**
 * Roughly how long one page of scrolling takes to settle.
 *
 * Eased with `dampTo`, never a per-frame constant: this scene renders anywhere between ~1 and
 * 120 fps and a per-frame easing rate would crawl at one and snap at the other.
 */
const SCROLL_SECONDS = 0.9;

/** Within this many rows of the target the board counts as still, and its rows become pickable. */
const SETTLED_EPSILON = 0.02;

/** Fraction of the fitted board width the live face covers, leaving its frame visible. */
const FACE_WIDTH_RATIO = 0.9;
/**
 * Where the top of the live face sits, as a fraction of the board's height.
 *
 * The .glb bakes a yellow "Departures" header and an "All other airlines" strapline across
 * its top. The face is TOP-ALIGNED just under both — high enough to leave the header clean,
 * low enough not to slice the strapline in half — and grows downward with the row count, the
 * way a real board fills up as flights are added.
 */
const FACE_TOP_RATIO = 0.78;

export function DepartureBoardStructure() {
  const zone = AIRPORT_ZONES.departureBoard;
  const allFlightOrder = useAppStore((state) => state.flightOrder);
  const portfolioFilter = useAppStore((state) => state.portfolioFilter);
  const flights = useAppStore((state) => state.flights);
  // The lifecycle needs the session facts too. Raw records/arrays only — deriving inside a
  // selector returns a new reference every render and trips subscribeWithSelector.
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);
  const towerClearances = useAppStore((state) => state.towerClearances);
  const arrivedFlights = useAppStore((state) => state.arrivedFlights);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const hoveredFlightId = useAppStore((state) => state.hoveredFlightId);
  const selectFlight = useAppStore((state) => state.selectFlight);
  const setHoveredFlight = useAppStore((state) => state.setHoveredFlight);

  const { scene, scale, offset, size } = useFittedModel(BOARD_MODEL_URL, { width: BOARD_TARGET_WIDTH });
  const palette = useScenePalette();
  useThemedStructureTint(scene, palette.structureTerminal, { envMapIntensity: 1.2, roughness: 0.45, metalness: 0.3 });

  // The board obeys the same filter the apron does — it is the same portfolio seen from a
  // different place, and a board listing flights whose aircraft are not on the apron would
  // be the two-departure-boards problem again in a new form.
  const flightOrder = useMemo(
    () => visibleFlightIds(allFlightOrder, flights, portfolioFilter),
    [allFlightOrder, flights, portfolioFilter],
  );

  // ── Scrolling ──────────────────────────────────────────────────────────────
  //
  // THE BOARD NEVER STOPS. It scrolls from the moment it mounts, in every camera mode, and
  // there is NOTHING a viewer has to do to start it or keep it going — that is the whole
  // brief. It used to pause on hover, on selection, and outside the Departures mode, and each
  // of those pauses could latch: a selection made anywhere in the experience (the timeline,
  // the tower, an aircraft on the apron) persists, so after one click the board stopped for
  // the rest of the session and looked broken. The interaction problem those pauses were
  // solving is solved properly instead, by making the pick targets FOLLOW the rows — see the
  // slot planes at the bottom of this file.
  //
  // `page` is where the board is HEADING; the actual scroll position is a per-frame float in
  // `scrollRef` that eases toward it, and it deliberately never enters the store — a
  // continuous per-frame scalar stays local to the R3F layer (the same rule `explodeAmount`
  // and the instance walk-phase follow), and writing it every frame would re-render the whole
  // DOM HUD sixty times a second.
  //
  // It rests on each page and then glides, rather than crawling continuously: eight rows of
  // five columns are read, not watched, and text in constant motion is text nobody finishes.
  // The rest is not a pause in the cycle — the cycle is rest-and-glide.
  //
  // `page` is UNBOUNDED and monotonic rather than wrapped modulo the page count. That is what
  // makes the last page scroll onward INTO the first instead of rewinding through everything
  // in between: the strip's texture repeats, so advancing past the end simply brings the top
  // rows in from underneath. `rowsOffsetFor` resolves any value.
  const [page, setPage] = useState(0);
  const [seenSelection, setSeenSelection] = useState<string | null>(null);

  const total = flightOrder.length;
  const pageCount = Math.max(1, Math.ceil(total / BOARD_PAGE_ROWS));
  const canScroll = total > BOARD_PAGE_ROWS;

  // Follow the selection ONTO its page — a project picked from the timeline or the tower
  // should scroll into view rather than sitting somewhere off the window. This RETARGETS the
  // scroll, it does not stop it: the dwell runs on as normal once the board arrives, so a
  // selection still costs the viewer nothing. Keyed on the selection CHANGING, not on the
  // selection's page, or the board would snap back to it on every render for the rest of the
  // session — which is how the old pause-on-selection bug felt from the outside.
  //
  // The adjustment happens during RENDER rather than in an effect:
  // `react-hooks/set-state-in-effect` (React Compiler prep) rejects the effect form, and
  // adjust-during-render is what the assign-team checklist already uses for the same reason.
  let activePage = page;
  if (selectedFlightId !== seenSelection) {
    setSeenSelection(selectedFlightId);
    const index = selectedFlightId ? flightOrder.indexOf(selectedFlightId) : -1;
    if (index >= 0) {
      // Nearest equivalent of the target page, so the board takes the SHORT way round to it
      // rather than unwinding several pages of scroll.
      const wanted = Math.floor(index / BOARD_PAGE_ROWS);
      const target = page + wrapDelta(wanted - mod(page, pageCount), pageCount);
      if (target !== page) {
        setPage(target);
        activePage = target;
      }
    }
  }

  /** The 1-based index of the first row in the window, for the footer's range line. */
  const firstShown = total === 0 ? 0 : mod(activePage, pageCount) * BOARD_PAGE_ROWS + 1;

  const scrollRef = useRef(0);
  const dwellRef = useRef(0);

  // The Status column carries the LIFECYCLE stage, not the raw FlightStatus.
  //
  // FlightStatus is a relabelled ProjectStatus, so the board used to print things the scene
  // contradicted — "Departed" for an aircraft parked at its gate, because someone had set the
  // project's status to Active. The lifecycle stage is derived from what is actually true
  // (the database, readiness, the tower's clearance and the aircraft's own state), so the
  // board and the apron can no longer tell different stories about the same project.
  const rows = useMemo<BoardRow[]>(
    () =>
      flightOrder.flatMap((id) => {
        const flight = flights[id];
        if (!flight) return [];
        const late = flight.eta ? isLate(flight.eta, flight.targetDate) : false;
        const instanceState =
          aircraftInstances.find((instance) => instance.flightId === id)?.state ?? null;
        const stage = lifecycleStage(
          flight,
          instanceState,
          Boolean(arrivedFlights[id]),
          Boolean(towerClearances[id]),
        );
        return [
          {
            id: flight.id,
            name: flight.name,
            statusLabel: lifecycleLabel(stage, flight),
            statusColor: LIFECYCLE_COLOR[stage],
            progressPct: flight.progressPct,
            gate: flight.gate,
            predicted: flight.eta ? formatDate(flight.eta) : '—',
            predictedLate: late,
          },
        ];
      }),
    [flightOrder, flights, aircraftInstances, arrivedFlights, towerClearances],
  );

  // Redraw only when something the board actually SHOWS changes. The 60-second refresh poll
  // rebuilds the flights record wholesale, so a reference check would rebuild the textures
  // every minute for nothing. `firstShown` is in the signature because the footer states the
  // range — the SCROLL itself never rebuilds anything, which is the whole point of drawing
  // the strip once and animating an offset over it.
  const signature = `${firstShown}|${rows
    .map((row) =>
      [row.id, row.name, row.statusLabel, Math.round(row.progressPct), row.gate, row.predicted].join(':'),
    )
    .join('|')}`;

  const face = useMemo(
    () => buildBoardFace(rows, firstShown),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [signature],
  );

  // Textures we create are ours to dispose; the useGLTF scene's are shared and are not.
  useEffect(
    () => () => {
      face.headerTexture.dispose();
      face.rowsTexture.dispose();
      face.footerTexture.dispose();
    },
    [face],
  );

  const faceWidth = size[0] * FACE_WIDTH_RATIO;
  // Derived from the drawn canvases, never assumed: the face's height is a function of how
  // many row slots there are, and a plane whose proportions disagree with the canvas
  // stretches every glyph on it.
  const faceHeight = faceWidth / face.aspect;
  const faceTopY = size[1] * FACE_TOP_RATIO;
  // Just clear of the face so the rows never z-fight the board's own front plane.
  const faceZ = size[2] / 2 + 0.06;
  const rowHeight = faceHeight * face.rowHeightFraction;

  /** A band's height and centre, in the board's local space, from the fractions the face reported. */
  const band = (topFraction: number, heightFraction: number) => ({
    height: faceHeight * heightFraction,
    centreY: faceTopY - faceHeight * (topFraction + heightFraction / 2),
  });
  const headerBand = band(0, face.headerFraction);
  const rowsBand = band(face.headerFraction, face.rowsFraction);
  const footerBand = band(face.headerFraction + face.rowsFraction, face.footerFraction);

  const windowRows = face.windowRows;
  const stripRows = Math.max(face.totalRows, 1);
  const windowTopY = rowsBand.centreY + rowsBand.height / 2;
  const windowBottomY = rowsBand.centreY - rowsBand.height / 2;

  // ── The pick targets FOLLOW the rows ───────────────────────────────────────
  //
  // One plane per window slot plus ONE, because at any fractional scroll position a row is
  // half in at the top and another half in at the bottom; `windowRows + 1` is exactly what it
  // takes to cover the window at every position.
  //
  // They are positioned, scaled and hidden imperatively in the frame loop rather than
  // re-rendered: a click target that tracks a moving row has to move every frame, and
  // re-rendering nine meshes at 60 Hz to do it would be absurd. Each one is CLIPPED to the
  // window — scale.y against the visible fraction — so a half-visible row is clickable over
  // exactly the half you can see and nothing pokes into the header or the footer.
  //
  // Which project each plane currently stands for lives in a ref rather than in props,
  // because it changes as the scroll crosses a row boundary and it must be readable from a
  // click handler without a re-render. That is also why the handlers below close over the
  // plane's INDEX, never over a row.
  const slotCount = windowRows + 1;
  const slotMeshes = useRef<(Mesh | null)[]>([]);
  const slotFlightIds = useRef<(string | null)[]>([]);
  /** Which slot the pointer is currently over, so a row scrolling under it re-hovers. */
  const hoveredSlot = useRef(-1);
  const hoverMesh = useRef<Mesh | null>(null);
  const selectionGroup = useRef<Group | null>(null);
  const rowsMeshRef = useRef<Mesh | null>(null);

  // The frame loop drives the scroll and everything pinned to it. It writes two floats onto
  // the strip's texture and a transform onto each slot; there is no upload, no redraw and no
  // per-frame store write.
  //
  // The texture is read back off the MESH rather than out of `face`, and that is not
  // stylistic: `react-hooks/immutability` (React Compiler prep) rejects mutating anything a
  // hook was handed, and `face` came from a `useMemo`. Reading the live object out of the
  // scene graph is the same workaround the repo already uses for `useFrame`'s camera — see
  // the CLAUDE.md gotcha — and it has the same justification, that the scene graph is the
  // thing actually being animated.
  useFrame((_, delta) => {
    const texture = (rowsMeshRef.current?.material as MeshBasicMaterial | undefined)?.map;
    if (!texture) return;

    const target = activePage * BOARD_PAGE_ROWS;
    const at = scrollRef.current;
    const still = Math.abs(target - at) < SETTLED_EPSILON;
    const next = still ? target : dampTo(at, target, SCROLL_SECONDS, delta);
    scrollRef.current = next;

    texture.repeat.set(1, windowRows / stripRows);
    texture.offset.y = rowsOffsetFor(next, windowRows, stripRows);

    // Where each slot's row sits right now. `first` is the row at the top of the window and
    // `frac` how far it has already slid out of it — the same two numbers `rowsOffsetFor`
    // resolves, so the planes and the pixels cannot drift apart.
    const first = Math.floor(next);
    const frac = next - first;
    let selectedY: number | null = null;
    let selectedScale = 1;
    let hoveredY: number | null = null;
    let hoveredScale = 1;

    for (let slot = 0; slot < slotCount; slot += 1) {
      const mesh = slotMeshes.current[slot];
      const row = rows.length > 0 ? rows[mod(first + slot, rows.length)] : undefined;
      const id = row?.id ?? null;
      slotFlightIds.current[slot] = id;
      if (!mesh) continue;

      const top = windowTopY - (slot - frac) * rowHeight;
      const visibleTop = Math.min(top, windowTopY);
      const visibleBottom = Math.max(top - rowHeight, windowBottomY);
      const height = visibleTop - visibleBottom;
      if (height <= 0.001 || !id) {
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;
      mesh.position.y = (visibleTop + visibleBottom) / 2;
      mesh.scale.y = height / rowHeight;

      if (id === selectedFlightId) {
        selectedY = mesh.position.y;
        selectedScale = mesh.scale.y;
      } else if (id === hoveredFlightId) {
        hoveredY = mesh.position.y;
        hoveredScale = mesh.scale.y;
      }
    }

    // A row scrolling under a stationary pointer must become the hovered row. R3F raycasts on
    // pointer MOVE, so nothing fires when the geometry moves instead of the mouse — without
    // this the highlight stays on whichever project happened to be there when the pointer
    // arrived, and the panel a click opens would not be the row under the cursor.
    const underPointer = hoveredSlot.current >= 0 ? slotFlightIds.current[hoveredSlot.current] : null;
    if (underPointer && underPointer !== hoveredFlightId) setHoveredFlight(underPointer);

    if (hoverMesh.current) {
      hoverMesh.current.visible = hoveredY !== null;
      if (hoveredY !== null) {
        hoverMesh.current.position.y = hoveredY;
        hoverMesh.current.scale.y = hoveredScale;
      }
    }
    if (selectionGroup.current) {
      selectionGroup.current.visible = selectedY !== null;
      if (selectedY !== null) {
        selectionGroup.current.position.y = selectedY;
        selectionGroup.current.scale.y = selectedScale;
      }
    }

    // The dwell is the REST half of the cycle, not a pause in it: it only accumulates once the
    // glide has landed, so every page gets its full reading time. Nothing else can stop it.
    if (!canScroll || !still) {
      if (!still) dwellRef.current = 0;
      return;
    }
    dwellRef.current += delta;
    if (dwellRef.current < PAGE_DWELL_SECONDS) return;
    dwellRef.current = 0;
    setPage((current) => current + 1);
  });

  // The board FRAME is focusable; its rows keep their own handlers and their own meaning
  // (a row selects that project without leaving the mode). The row pick planes are children
  // of a different group, so a frame click and a row click never contend.
  const focusRef = useRef<Group | null>(null);
  const focusHandlers = useFocusHandlers({ id: 'departureBoard', kind: 'departureBoard', targetRef: focusRef });

  return (
    <group position={[zone.centre[0], 0, zone.centre[2]]} rotation={[0, zone.yaw, 0]}>
      <group ref={focusRef} {...focusHandlers} scale={scale}>
        <group position={offset}>
          <primitive object={scene} />
        </group>
      </group>

      {/* The live face, in THREE bands. meshBasicMaterial + toneMapped={false} so the board
          is self-lit and reads at full brightness under either theme's rig, like a real LED
          board.

          Three planes rather than one because the middle band SCROLLS and the other two must
          not: the column headers and the range line would be meaningless sliding away with
          the rows. The rows plane shows a window onto a strip holding every project, moved by
          `offset.y` in the frame loop above — so a scrolling board costs one float a frame
          rather than a 2048-wide canvas redraw. */}
      <mesh position={[0, headerBand.centreY, faceZ]}>
        <planeGeometry args={[faceWidth, headerBand.height]} />
        <meshBasicMaterial map={face.headerTexture} toneMapped={false} />
      </mesh>
      <mesh ref={rowsMeshRef} position={[0, rowsBand.centreY, faceZ]}>
        <planeGeometry args={[faceWidth, rowsBand.height]} />
        <meshBasicMaterial map={face.rowsTexture} toneMapped={false} />
      </mesh>
      <mesh position={[0, footerBand.centreY, faceZ]}>
        <planeGeometry args={[faceWidth, footerBand.height]} />
        <meshBasicMaterial map={face.footerTexture} toneMapped={false} />
      </mesh>

      {/* Hover and selection are geometry laid OVER the face rather than a redrawn texture: a
          pointer move must never trigger a full 2048-wide canvas redraw and upload. Both ride
          the scroll — the frame loop parks them on whichever slot currently holds their
          project and clips them to the window exactly as it clips the pick planes, so a
          highlight can never sit on a row that has moved on. */}
      <mesh ref={hoverMesh} visible={false} position={[0, rowsBand.centreY, faceZ + 0.01]}>
        <planeGeometry args={[faceWidth, rowHeight]} />
        <meshBasicMaterial color={PALETTE.accent} transparent opacity={0.09} toneMapped={false} />
      </mesh>

      <group ref={selectionGroup} visible={false} position={[0, rowsBand.centreY, faceZ + 0.012]}>
        <mesh>
          <planeGeometry args={[faceWidth, rowHeight]} />
          <meshBasicMaterial color={PALETTE.accent} transparent opacity={0.16} toneMapped={false} />
        </mesh>
        {/* Left-edge marker, so the selected row is identifiable even where the wash sits
            over an already-bright cell. */}
        <mesh position={[-faceWidth / 2 + 0.09, 0, 0.002]}>
          <planeGeometry args={[0.18, rowHeight]} />
          <meshBasicMaterial color={PALETTE.accent} toneMapped={false} />
        </mesh>
      </group>

      {/* One invisible pick plane per window slot, plus one for the row half-way out of the
          top. Opacity 0 rather than visible={false}: an invisible object is skipped by the
          raycaster entirely, a transparent one is not.
          The handlers close over the SLOT, never over a row: which project a slot stands for
          changes as the board scrolls, and it is read from the ref the frame loop keeps
          current. That is what lets the board scroll relentlessly and stay clickable at the
          same time — the alternative, stopping the board so the targets hold still, is the
          behaviour that was removed. */}
      {Array.from({ length: slotCount }, (_, slot) => (
        <mesh
          key={slot}
          ref={(node) => {
            slotMeshes.current[slot] = node;
          }}
          position={[0, rowsBand.centreY, faceZ + 0.02]}
          onClick={(event) => {
            event.stopPropagation();
            // A drag that happens to finish over the board is the user looking around, not
            // picking a project.
            if (consumeDragFlag()) return;
            const id = slotFlightIds.current[slot];
            // Deliberately no goToStep: the board IS the step, and a click on it opens the
            // contextual panel beside it rather than flying somewhere else.
            if (id) selectFlight(id);
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            hoveredSlot.current = slot;
            const id = slotFlightIds.current[slot];
            if (id) setHoveredFlight(id);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            if (hoveredSlot.current === slot) hoveredSlot.current = -1;
            setHoveredFlight(null);
            document.body.style.cursor = '';
          }}
        >
          <planeGeometry args={[faceWidth, rowHeight]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Positive modulo. JavaScript's `%` keeps the sign of the dividend, so `-1 % 4` is `-1` — and
 * the scroll position is deliberately unbounded and can go negative when the board is driven
 * upward past its first page.
 */
function mod(value: number, span: number): number {
  return ((value % span) + span) % span;
}

/**
 * The shortest signed number of pages from one page to another, going either way round.
 *
 * Selecting a project on page 1 while the board sits on page 4 of 4 should scroll DOWN by one
 * into the wrap, not back up through three pages of rows nobody asked to see.
 */
function wrapDelta(delta: number, span: number): number {
  const wrapped = mod(delta, span);
  return wrapped > span / 2 ? wrapped - span : wrapped;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function isLate(eta: string, target: string): boolean {
  const a = new Date(eta).getTime();
  const b = new Date(target).getTime();
  return Number.isFinite(a) && Number.isFinite(b) && a > b;
}

useGLTF.preload(BOARD_MODEL_URL);
