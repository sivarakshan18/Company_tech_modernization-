import type { PortfolioFilter } from '@/lib/hud/projectFilter';
import type { SceneTheme } from '@/lib/three/palette';
import type { QualityTier } from '@/lib/three/quality';
import type { Employee, Feature, Flight, Technology } from '@/types';
import type { FocusKind } from '@/lib/three/focusFraming';
import type { FocusBounds } from '@/lib/three/objectBounds';

/** Tabs on the right contextual project panel. */
export type RightPanelTab = 'overview' | 'team' | 'technology' | 'timeline' | 'metrics';

/** Nav-rail popovers. One at a time, so this is a single field rather than two booleans. */
export type RailPopover = 'settings' | 'reports' | null;

// See ARCHITECTURE.md Section E — the 9-step storyboard.
export enum SceneStep {
  OpenAirport = 0,
  CheckIn = 1,
  OurFlights = 2,
  SelectFlight = 3,
  FlightBreakdown = 4,
  DepartureBoard = 5,
  ControlTower = 6,
  Optimization = 7,
  TakeoffDestination = 8,
  /**
   * The management view: every project shown at once, each aircraft positioned along its
   * own journey by completion. A real step rather than a toggle because CAMERA_KEYFRAMES
   * and STEP_FOCUS_ZONE are exhaustive Records — making it a step means the compiler
   * enumerates every place that has to account for it, which a boolean would not.
   */
  Portfolio = 9,
}

/** What the camera is framed on: an id, how to frame it, and its measured world bounds. */
export interface FocusRequest {
  id: string;
  kind: FocusKind;
  bounds: FocusBounds;
}

export interface SceneSlice {
  sceneStep: SceneStep;
  previousStep: SceneStep | null;
  isTransitioning: boolean;
  transitionProgress: number;
  /**
   * Viewer dolly on top of whatever pose the step's keyframe (or per-frame mechanic)
   * produced: 1 is the authored framing, >1 is closer, <1 is further out. It is a
   * multiplier rather than an absolute distance precisely because steps 4/5/8/9
   * compute their own camera pose from the selected project — an absolute distance
   * would have to be re-derived per step, while a multiplier composes with all of them.
   * CameraDirector applies it along the camera->lookAt axis; nothing else writes it.
   */
  zoom: number;
  /**
   * Viewer pan on top of the step's framing, in world units on the ground plane.
   * Applied by CameraDirector to BOTH the eye and the lookAt, so it translates the
   * view without rotating it — which is what lets it compose with the authored
   * keyframes, the step-5 orbit and the step-9 chase without any of them knowing it
   * exists. Written only by PanControls' drag gesture (and reset by goToStep).
   */
  pan: { x: number; z: number };
  /**
   * True whenever `pan` is off-centre. Deliberately a separate boolean rather than
   * having the HUD subscribe to `pan` itself: `panBy` fires at pointermove rate, so a
   * component watching `pan` would re-render ~60x/s, while this flips at most twice
   * per drag. The Recenter button is its only consumer.
   */
  isPanned: boolean;
  /**
   * Viewer orbit on top of the step's framing: `yaw` swings the eye around the lookAt
   * point, `pitch` raises or lowers it. Both are OFFSETS from the authored angle rather
   * than absolute angles, for the same reason `zoom` is a multiplier — steps 4/5/8/9
   * compute their own pose, and an absolute angle would have to be re-derived per step
   * while an offset composes with all of them. CameraDirector applies it in spherical
   * space around the lookAt, after the base pose and before zoom and pan.
   */
  orbit: { yaw: number; pitch: number };
  /** True whenever `orbit` is off its authored angle. Separate boolean for the same
   *  re-render reason as `isPanned` — `orbitBy` fires at pointermove rate. */
  isOrbited: boolean;
  /**
   * The object the camera is currently framed on, or null for the step's authored keyframe.
   *
   * Camera state, so it lives here rather than in a slice of its own: it has to be cleared
   * ATOMICALLY with a step change, and it has to reset the viewer offsets in the same write —
   * both of which goToStep already does in one set().
   */
  focus: FocusRequest | null;
  /**
   * Scalar identity of the current focus, and the ONLY thing an effect may depend on.
   *
   * Depending on the `focus` OBJECT would repeat the trap that has already cost this repo
   * three bugs: the 60-second hydrate() poll rebuilds records wholesale, so an object
   * dependency restarts an in-flight camera timeline, and any transition slower than the
   * refresh interval then never completes. The key carries a sequence number so re-clicking
   * the same object re-frames it (its bounds may have moved) and so clearing to null is a
   * distinct value.
   */
  focusKey: string | null;
  focusOn: (request: FocusRequest) => void;
  clearFocus: () => void;
  /** Passing a focus writes it in the SAME set as the step, so the two cannot race. */
  goToStep: (step: SceneStep, focus?: FocusRequest | null) => void;
  setTransitioning: (isTransitioning: boolean) => void;
  setTransitionProgress: (progress: number) => void;
  setZoom: (zoom: number) => void;
  /** Multiplicative nudge — `zoomBy(1.1)` moves 10% closer. Wheel/buttons both use this. */
  zoomBy: (factor: number) => void;
  resetZoom: () => void;
  /** Additive nudge in world units — the drag gesture's only writer. */
  panBy: (dx: number, dz: number) => void;
  resetPan: () => void;
  /** Additive nudge in radians — the orbit drag gesture's only writer. */
  orbitBy: (dYaw: number, dPitch: number) => void;
  resetOrbit: () => void;
}

export interface SelectionSlice {
  selectedEmployeeId: string | null;
  selectedFlightId: string | null;
  hoveredFlightId: string | null;
  /**
   * Transient — set while the pointer is over a person in the scene OR over their roster
   * row, so the two halves of the check-in step highlight each other. Mirrors
   * hoveredFlightId, which does the same job for the fleet and the departure board.
   */
  hoveredEmployeeId: string | null;
  explodedViewActive: boolean;
  /** Persistent — set by clicking an exploded part, cleared by clicking it again or leaving the step. Drives the Tech Stack HUD detail card. */
  explodedPartId: string | null;
  /** Transient — set only while the pointer is over a part; clears on pointer-out. Drives the 3D<->legend hover sync. */
  hoveredPartId: string | null;
  selectEmployee: (id: string | null) => void;
  setHoveredEmployee: (id: string | null) => void;
  selectFlight: (id: string | null) => void;
  setHoveredFlight: (id: string | null) => void;
  setExplodedView: (active: boolean) => void;
  setExplodedPart: (partId: string | null) => void;
  setHoveredPart: (partId: string | null) => void;
}

export interface HydratePayload {
  employees: Employee[];
  flights: Flight[];
  technologies: Technology[];
  /** The reusable-feature catalog. Optional so an older payload still hydrates. */
  features?: Feature[];
}

export interface AiInsight {
  velocityScore?: number;
  eta?: string | null;
  modernizationScore?: number;
  recommendedReplacementId?: string;
}

/**
 * `empty` is the app's FIRST-RUN state and is distinct from `idle`.
 *
 * `idle` means the bootstrap has not finished looking; `empty` means it looked and there is
 * no dataset — nobody has imported a workbook yet. The HUD has to tell those apart, because
 * one shows nothing and the other asks for a file, and showing the prompt while IndexedDB
 * is still being read would flash it on every reload of a loaded session.
 */
export type DataStatus = 'idle' | 'loading' | 'empty' | 'ready' | 'error';

export interface DataSlice {
  employees: Record<string, Employee>;
  flights: Record<string, Flight>;
  technologies: Record<string, Technology>;
  features: Record<string, Feature>;
  employeeOrder: string[];
  flightOrder: string[];
  featureOrder: string[];
  status: DataStatus;
  hydrate: (payload: HydratePayload) => void;
  setStatus: (status: DataStatus) => void;
  applyAiInsight: (flightId: string, insight: AiInsight) => void;
  setEmployeeReadyToBoard: (employeeId: string, ready: boolean) => void;
}

export interface UiOverlaySlice {
  dashboardVisible: boolean;
  canvasInteractive: boolean;
  /**
   * Which slice of the portfolio the fleet shows — type OR delivery state, one at a time.
   * A filter, not a selection: it changes what is VISIBLE, never what exists, so the
   * store's flights record is untouched and every derived count still reflects the real
   * portfolio. See lib/hud/projectFilter.ts for why single-active.
   */
  portfolioFilter: PortfolioFilter;
  /** Which tab the right contextual project panel is showing. */
  rightPanelTab: RightPanelTab;
  /** The one open nav-rail popover, if any — mutually exclusive by construction. */
  railPopover: RailPopover;
  /** Whether the Feature Hangar (reusable-capability catalog) overlay is open. */
  featureLibraryOpen: boolean;
  /** Whether the create-project form (opened from the apron's "+" gate) is up. */
  createProjectOpen: boolean;
  /** The import/export dialog behind the nav rail's Data popover. */
  dataPanelOpen: boolean;
  /** Puts the right panel's Team tab into its assign-crew checklist mode. */
  assignTeamOpen: boolean;
  /** Scene display toggles surfaced on the drawer's Settings tab. These are pure
   * presentation state — they never touch project/employee/technology data. */
  showGateMarkings: boolean;
  showTaxiwayLights: boolean;
  showSceneAnchors: boolean;
  showAtmosphere: boolean;
  /** Local, session-only "upgrade queued" flags keyed by technologyId for the Refuel
   * & Upgrade picker (step 8) — there is no backend upgrade endpoint yet (Phase 8
   * isn't built), so this never mutates Technology/Flight data. */
  queuedUpgrades: Record<string, boolean>;
  /** Flights the Control Tower has cleared for departure this session.
   *
   * Session-only, exactly like queuedUpgrades and for the same reason: there is no backend
   * clearance endpoint, and inventing one would put a UI decision into the delivery data.
   * A project at readiness 'hold' can never be added — grantClearance refuses it. */
  towerClearances: Record<string, boolean>;
  /**
   * Flights whose delivery journey has physically completed this session — the aircraft is
   * stopped at the project's FINAL destination, past the client hand-over and the onward
   * leg.
   *
   * Session-only and discrete, exactly like towerClearances. It exists so re-entering step 9
   * for a project that has already been delivered SHOWS it at its destination rather than
   * replaying the whole flight from the stand, and so the story's delivery beat has an
   * event to end on. The durable record of a delivery is the project's own status in
   * Postgres, which DeliveryRecorder writes automatically on this same edge; this is the
   * in-session physical fact.
   */
  arrivedFlights: Record<string, boolean>;
  /**
   * The one flight whose completed journey is being FLOWN AGAIN, because the user asked for
   * it by pressing Take off on a project that is already delivered.
   *
   * The default for such a project stays what it was — re-entering step 9 shows it standing
   * at its destination, because a re-run would claim the delivery had not happened yet. But
   * that made the delivery impossible to WATCH once it had been recorded: the aircraft was
   * simply there, and every attempt to see it fly did nothing. Take off is an explicit
   * instruction, so it sets this, and every consumer of "already delivered" (the aircraft,
   * the chase camera and the step-9 keyframe) excuses this one flight while it is set.
   *
   * Session-only, single-valued, and cleared the moment the departure run ends or the user
   * leaves step 9 — it is a request to replay, not a fact about the project. No data is
   * written by a replay: DeliveryRecorder already refuses a project whose status is Arrived.
   */
  replayFlightId: string | null;
  /** Scene lighting theme. Drives both the 3D rig and the DOM chrome's token set. */
  theme: SceneTheme;
  /**
   * A theme the user has asked for but which has NOT been applied yet.
   *
   * A theme change is an all-at-once swap — every material, a re-baked 1024px terrain
   * texture, a remounted environment probe and a rebuilt composer — so it is covered by a
   * cross-dissolve rather than animated. `ThemeDissolve` watches this, fades a veil in,
   * applies `setTheme` under it and fades out. Nothing else should read it: `theme` remains
   * the single answer to "what does the airport look like right now".
   */
  pendingTheme: SceneTheme | null;
  setDashboardVisible: (visible: boolean) => void;
  setCanvasInteractive: (interactive: boolean) => void;
  setPortfolioFilter: (filter: PortfolioFilter) => void;
  setRightPanelTab: (tab: RightPanelTab) => void;
  setRailPopover: (popover: RailPopover) => void;
  setFeatureLibraryOpen: (open: boolean) => void;
  setCreateProjectOpen: (open: boolean) => void;
  setDataPanelOpen: (open: boolean) => void;
  setAssignTeamOpen: (open: boolean) => void;
  /** Drop every session-only, flight-keyed fact. Used when the dataset is removed. */
  resetFlightSession: () => void;
  toggleSceneSetting: (
    key: 'showGateMarkings' | 'showTaxiwayLights' | 'showSceneAnchors' | 'showAtmosphere',
  ) => void;
  toggleQueuedUpgrade: (technologyId: string) => void;
  grantClearance: (flightId: string) => void;
  revokeClearance: (flightId: string) => void;
  /** Called once by the scene when the aircraft comes to rest at the final destination. */
  markFlightArrived: (flightId: string) => void;
  /** Ask for (or cancel) a re-run of an already-delivered project's journey. */
  setReplayFlight: (flightId: string | null) => void;
  setTheme: (theme: SceneTheme) => void;
  /** Ask for a theme. The dissolve applies it; controls call this, never setTheme. */
  requestTheme: (theme: SceneTheme) => void;
  /** Step to the next theme in the day cycle — sunrise, day, sunset, night, round again. */
  toggleTheme: () => void;
}

export interface EmployeeInstanceState {
  employeeId: string;
  pathT: number;
  phaseOffset: number;
  laneIndex: number;
}

export interface AircraftInstanceState {
  flightId: string;
  taxiT: number;
  /**
   * The delivery journey, in order. 'holding' is a flight stopped at the hold-short
   * awaiting Control Tower clearance. 'landing' is wheels-down at the CLIENT's airport —
   * rolling out or taxiing to their stand; 'arrived' is stopped on that stand. Then the
   * onward leg: 'boarding' while the client party walks out and boards, 'onward' from the
   * moment the aircraft moves off the client stand, 'finalApproach' on the descent to the
   * destination, 'atDestination' stopped on the destination's own ground — the journey's
   * physical end, and the edge DeliveryRecorder auto-writes the database on. 'delivered'
   * is the recorded fact (or a delivered project reopened). Every value is discrete and
   * written once per transition, which is what lets the story and the headless driver wait
   * on the journey instead of guessing at dwell times. 'atDestination' and 'delivered' are
   * TERMINAL — the abandon reset in ExplodedAircraft never rewinds them.
   */
  state:
    | 'parked'
    | 'taxiing'
    | 'holding'
    | 'airborne'
    | 'landing'
    | 'arrived'
    | 'boarding'
    | 'onward'
    | 'finalApproach'
    | 'atDestination'
    | 'delivered';
  speed: number;
}

export interface InstancingSlice {
  employeeInstances: EmployeeInstanceState[];
  aircraftInstances: AircraftInstanceState[];
  /** The id-set the instance arrays were last built from. See seatCast. */
  castKey: string;
  setEmployeeInstances: (instances: EmployeeInstanceState[]) => void;
  setAircraftInstances: (instances: AircraftInstanceState[]) => void;
  /** Discrete per-flight patch (state/speed transitions only — never called per-frame). */
  updateAircraftInstance: (flightId: string, patch: Partial<Omit<AircraftInstanceState, 'flightId'>>) => void;
  /**
   * Re-seat the crowd and the fleet from a freshly hydrated cast.
   *
   * A no-op unless the set of ids actually changed, because rewriting the instance arrays
   * resets each aircraft's taxi state and each figure's queue slot — which would visibly
   * restart a departure in progress on every polling tick.
   */
  seatCast: (employees: Employee[], flights: Flight[]) => void;
}


/**
 * Rendering budget. A separate slice from uiOverlay because it is a different concern —
 * it carries persistence, an auto/manual policy and two setters for one field.
 */
export interface QualitySlice {
  qualityTier: QualityTier;
  /** When true the runtime watchdog may move the tier. A manual choice clears it. */
  qualityAuto: boolean;
  /** What detection decided, kept so the HUD can show "Auto — high". */
  qualityDetected: QualityTier;
  /** False until the client mount effect runs. The store is evaluated during SSR. */
  qualityResolved: boolean;
  /** Downgrades taken this session; two disables upgrading (the anti-oscillation ratchet). */
  qualityDowngrades: number;
  /** Client-only, idempotent: restore a manual choice, else detect. */
  resolveQuality: () => void;
  /** The user picked a tier. Clears auto, persists. */
  setQualityTier: (tier: QualityTier) => void;
  /** Back to adaptive; re-applies the detected tier. */
  setQualityAuto: () => void;
  /** The watchdog. No-ops when qualityAuto is false; never persists. */
  adaptQualityTier: (tier: QualityTier) => void;
}

/** Which cinematic is playing, if any. */
export type StoryMode = 'tour' | 'project' | null;

/**
 * The storytelling animatic (Phase 28).
 *
 * Discrete state only — which cinematic, which beat, which project. The BEAT TIMING lives
 * in StoryDirector, not here, for the same reason explodeAmount and the instance walk
 * phase stay local: a per-frame or per-tick value written to the store re-renders every
 * subscriber. What crosses the bridge is only what the DOM has to react to.
 */
export interface StorySlice {
  storyMode: StoryMode;
  storyBeatIndex: number;
  /** The subject project, held by ID — never the object, which the 60s poll replaces. */
  storyFlightId: string | null;
  /** Where the viewer was before the cinematic started, restored on exit. */
  storyReturnStep: SceneStep | null;
  startTour: () => void;
  startProjectStory: (flightId: string) => void;
  advanceStoryBeat: () => void;
  exitStory: () => void;
}

export type AppState = SceneSlice &
  SelectionSlice &
  DataSlice &
  UiOverlaySlice &
  InstancingSlice &
  QualitySlice &
  StorySlice;
