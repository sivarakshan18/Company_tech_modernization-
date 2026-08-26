# CLAUDE.md

Guidance for Claude Code in this repo. It is the **only** planning/architecture doc here —
there is no separate `ARCHITECTURE.md`; keep all architectural detail current inline below
rather than splitting it into another file.

## What this is

Company Airport is a functional enterprise application — employee directory, project
tracking, tech-stack governance, delivery analytics — delivered as a 3D WebGL experience
instead of conventional dashboards. Users navigate one seamless 3D scene (an airport)
through 10 camera modes; every visual is *derived* from real project/employee/technology
data, never hand-authored per business meaning.

## Repository structure

Three independent sibling projects under `AERIS/` — no shared package manager or workspace
tooling. Each has its own dependencies and must be entered (`cd`) separately.

- `company-airport` — Next.js 16 (App Router) + React 19 + TS + Tailwind v4. React Three
  Fiber / three.js / drei for the scene, GSAP for camera tweening, Zustand for state.
- `company-airport-api` — NestJS + Prisma 7 + PostgreSQL.
- `company-airport-ai` — Python FastAPI microservice for deterministic velocity/recommendation scoring.

```
company-airport/
  app/(experience)/         route group hosting the experience (maps to `/`)
  components/scene/         Airport, Airfield, AirfieldLighting, Terminal, TerminalGates,
                            CheckInCanopy, TerminalSignLights, ControlTower,
                            DepartureBoardStructure, FuelFarm, UpgradeHangar, EmployeeCrowd,
                            QueueBarriers, AircraftInstances, ExplodedAircraft, CreateGate,
                            PortfolioFleet, PortfolioDestinations, ClientAirport,
                            ClientReception, CompanyStatsBoard,
                            DeliveryDestination, ServiceVehicles, ConstructionTrucks, Vegetation,
                            PerimeterFence, StadiumLights, RoofTrim, Clouds
  components/experience/    ExperienceRoot, SceneCanvas (ssr:false), CameraDirector,
                            PanControls, ExposureSync, ShadowFocus, StoryDirector,
                            QualityGovernor, PostProcessing
  components/hud/           TopFilterBar, NavRail, RightPanel (+ sections/*), DeliveryRecorder,
                            ThemeDissolve,
                            CameraCluster, StoryCaption, CheckInPanel, DashboardPanel,
                            FeatureLibraryPanel, ProjectForm, EmployeeForm, ClearanceBanner,
                            QualityControl, PerfOverlay, formStyles.ts
  components/ui/ops/        Panel, Tabs, Icon, Primitives, SceneCallout/SceneMiniCard/ScenePartLabel
  store/                    scene, selection, data, uiOverlay, instancing, quality, story slices
  lib/three/                airportLayout.ts (THE master plan — read first), gateLayout,
                            airfieldMarkings, airframeGeometry, bakedGeometry, instancedModel,
                            fittedModel, personModel, aircraftLayout, cameraKeyframes,
                            departureLayout, explodedAircraftLayout, portfolioLayout,
                            checkInLayout, terrainSurface, terrainTexture, departureBoardFace,
                            companyStatsFace, signFace, palette, sceneTheme, quality,
                            detectQuality, composer, damp, dragGesture
  lib/{api,gsap,hud}/       typed API client + adapters + mutations, GSAP factories, HUD helpers
                            (readiness, lifecycle, projectFilter, storyScript, companyStats,
                            fullscreen)
  scripts/                  generate/compress-glb-assets, normalize-model (+ aircraft/person/
                            stadium-light variants), measure-model, extract-model-region,
                            fetch-sketchfab-model, verify/{routes,focus,lifecycle,reception}
  public/models/, public/hdri/   assets, Meshopt-compressed (CREDITS.md for third-party)
company-airport-api/
  src/{employees,projects,technologies,analytics,business-capabilities}/   feature modules
  src/ai-integration/       AiClientService + scheduled batch to FastAPI
  src/prisma/               PrismaService
  prisma/schema.prisma      authoritative real-domain schema
company-airport-ai/
  app/{routers,models,services}/   predict_velocity.py, recommendations.py, deterministic scoring
```

## Architecture

### Layer boundaries

| Layer | Owns | Never does |
|---|---|---|
| **React DOM (HUD)** | All text, panels, buttons, forms. `position:absolute` siblings over the `<Canvas>`, not inside WebGL. | Touch three.js objects. Reads/writes only through Zustand actions/selectors. |
| **R3F / three.js** | The scene graph: geometry, instanced employees/aircraft, the de-instanced hero aircraft, camera, materials, lighting. `useFrame` is the only per-frame imperative mutation site. | Own business data or make network calls. |
| **NestJS backend** | Source of truth for Employee/Project/Technology in PostgreSQL, status derivation, the one internal caller of the Python AI service. | Know anything about 3D — it serves plain JSON. |

Zustand is the **only** bridge between DOM and R3F (`subscribeWithSelector` + slice pattern,
so R3F can subscribe without forcing React re-renders). GSAP is the **only** owner of
camera/scene tween sequencing, driving a plain JS proxy that `useFrame` applies to the real
`PerspectiveCamera`; GSAP never touches an `Object3D` directly. **Continuous per-frame
scalars (explode amount, walk phase, departure progress) stay local to the R3F/GSAP layer
and are never written to Zustand** — only discrete, UI-relevant state (step, selection,
exploded on/off, instance state) crosses the bridge.

### Data model

**The database schema is real-domain, not airport-metaphor.**
`company-airport-api/prisma/schema.prisma` is the single source of truth and contains no
airport/aircraft/passenger/runway/gate/fuel vocabulary. `Flight` is `Project`;
`techSlotId`/`parkingSlotPosition`/`gate`/`aircraftType`/`assignedLaneIndex` are frontend/3D
presentation only (deterministic placement from `id`, `PART_SLOT_BY_TECH_CATEGORY`),
computed client-side and never persisted. The frontend's `types/` keep the `Flight`-style
names; `lib/api/adapters.ts` reconciles the two, so `Flight`/`FlightStatus` remain correct
vocabulary in scene/HUD code.

```prisma
enum Department { Engineering Product Design DataAi @map("Data/AI") Operations Sales Executive }
enum Priority { Low Medium High Critical }
enum ProjectStatus { Planning OnTrack AtRisk Delayed Active Delivered }
enum ProjectType { ClientProject @map("Client Project") CompanyProduct @map("Company Product") }
enum TechCategory { frontend backend database infrastructure aiMl @map("ai-ml") devops security }
enum TechLifecycleState { Supported Deprecated }
enum ModernizationReadiness { Ready NeedsUpgrade @map("Needs Upgrade") }
enum RecommendationStatus { Pending Accepted Rejected Superseded }

Employee            id name email(unique) avatarUrl? department team role experienceYears
                    isAvailableForAssignment deletedAt? -> skills(EmployeeSkill 1..5),
                    projectAssignments, managedProjects, statusChangesMade
BusinessCapability  id name slug(unique) description? -> projects   // replaces "destination city"
Project             id code(unique) name description? projectType? status priority
                    startDate targetDate actualDeliveryDate? predictedDeliveryDate?(AI)
                    completionPct(0..100, STORED) healthScore(AI, STORED)
                    businessCriticalityRating(1..5) projectManagerId? businessCapabilityId?
                    deletedAt? -> technologies, teamEmployees, statusHistory
ProjectStatusHistory  append-only: id projectId status note? changedAt changedById?
Technology          id name version category logoUrl? isModern modernizationScore(AI)
                    healthPct securityRating reliabilityScore lifecycleState
                    modernizationReadiness eolDate? latestVersion? deletedAt?
                    @@unique([name, version])   // version lives ONLY here
TechnologyRecommendation  currentTechnologyId + recommendedTechnologyId, both real FKs
ProjectTechnology / ProjectEmployee   join tables (roleOnProject?, assignedAt, unassignedAt?)
Feature / FeatureTechnology           catalog of reusable delivery knowledge
MetricDefinition / MetricValue        time-series fact table
```

Key invariants: `status` is a stored current value **plus** a full `ProjectStatusHistory`
audit trail — never overwrite it without inserting a history row (a service-layer invariant;
Prisma cannot enforce it). `predictedDeliveryDate`/`healthScore` are the two fields owned by
the Python AI service and cached onto the row so the frontend never calls it. Any "speed"
visualization is derived at read time, never persisted. All core entities are soft-deleted
(`deletedAt`) so join/history/recommendation rows survive.

Three derivations live on the API so the scene, dashboard and CSV export cannot disagree:
`technologies/tech-risk.ts`, `projects/skill-gap.ts` (required skills DERIVED from the
project's technologies), `projects/readiness.ts` (Ready/Review/Hold), and
`projects/velocity.ts` (schedule adherence, skill coverage, team size vs stack, relevant
experience, status — unavailable components are dropped from the weighting, not scored zero).

### State machine (10 camera modes)

One Zustand `SceneStep` enum, a **finite state machine with non-linear jumps**, not a scroll
timeline. Phase 28 changed what it IS, not how it works: the numbered step strip is gone and
the nav is an always-on dashboard, but the enum survives as the camera/interaction mode
machine (`CameraDirector`, `CAMERA_KEYFRAMES`, `STEP_FOCUS_ZONE`, `ShadowFocus`, the
departure sequence, tow logic and `DEINSTANCED_STEPS` all key on it).

`goToStep()` is the only entry point, with three drivers: the **nav rail** (6 of 10 modes are
rail destinations), **selection** (picking an aircraft/board row/timeline track enters
`SelectFlight`; panel actions reach `FlightBreakdown`, `Optimization`, `TakeoffDestination` —
these four are contextual, have no rail entry, and the rail highlights Fleet while in them),
and the **story sequencer**. Every mode is reachable, so no keyframe is dead.

```ts
enum SceneStep { OpenAirport, CheckIn, OurFlights, SelectFlight, FlightBreakdown,
                 DepartureBoard, ControlTower, RefuelUpgrade /* = Optimization */,
                 TakeoffDestination, Portfolio }
```

Every mode is anchored to a **zone** in `lib/three/airportLayout.ts`; camera targets derive
from `zone.centre + zone.approach`, never hand-typed world coordinates.

| Step | Zone | Mechanic |
|---|---|---|
| 1 Open Airport | — (`OVERVIEW_POSE` fitted to `CONTENT_BOUNDS`) | Cinematic low-oblique establishing shot |
| 2 Check-In | `checkIn` | Instanced crowd queueing behind rope barriers; whoever reaches the front walks through the terminal doors, is hidden, and rejoins the back from landside |
| 3 Our Flights | `gateApron` | Instanced fleet at numbered gates on a painted apron; labels stand up to the tier's `labelBudget`, hover promotes one to a full callout; the padded grid's spare slot is the glowing "+" CREATE gate; camera distance fitted to fleet size |
| 4 Select Flight | `heroStand` | Selected aircraft de-instanced, scaled by `HERO_SCALE`, towed from its gate |
| 5 Flight Breakdown | `heroStand` | GSAP-tweened `explodeAmount`; camera orbits |
| 6 Departure Board | `departureBoard` | The physical board IS the interface: canvas-texture face with live rows that SCROLL by `texture.offset.y`; each row clickable, picking one selects the project without leaving the mode |
| 7 Control Tower | `controlTower` | Canvas opacity crossfade to the DOM dashboard (canvas stays mounted) |
| 8 Optimization | `servicePad` | Aircraft taxis to the service stand; team/velocity/capability levers |
| 9 Takeoff & Destination | follows the aircraft → `CLIENT_AIRPORT` → the destination | The whole delivery journey: taxi, roll south, climb, cruise, descend, **land at the client's airport**, taxi onto their stand — the client party walks out, receives it and BOARDS — then the onward leg: backtrack up the client strip, a low hop east, land inside the project's destination disc and stop. `DeliveryRecorder` then auto-writes `Delivered`. A delivered project opens standing at the destination instead of re-flying |
| 10 Portfolio | — (`portfolioTarget()`) | Every project in the air at once, each as far along its route as it is along its delivery |

`STEP_FOCUS_ZONE` in `cameraKeyframes.ts` is the shared step→zone map and also drives the
zone-fitted shadow camera in `ShadowFocus.tsx`. `CameraDirector` reacts to `sceneStep` by
building/interrupting a GSAP timeline over a proxy object; non-adjacent jumps auto-route
through an elevated overview via-point rather than N² bespoke paths.

### HUD shell (the ops dashboard)

| Region | Component | Carries |
|---|---|---|
| Top bar | `TopFilterBar` | Six single-active portfolio filter chips with live counts, Tour button, four-way time-of-day switch |
| Left rail | `NavRail` (62px) | Six camera-mode destinations, New project, Features, Reports (real CSV via `app/api/export/[name]`), Settings (scene layers + `QualityControl`), Recenter |
| Right panel | `RightPanel` (340px) | Open **iff a project is selected** — derived from `selectedFlightId`, never stored. Tabs from `components/hud/sections/*`: Overview, Team, Technology, Timeline, Metrics |
| Bottom-right | `CameraCluster` | Airport clock, zoom, fullscreen, 3D/2D |

(There is no `FlightTimeline` bottom strip any more — the fleet-wide row list lives on the
physical departure board, and the per-project milestone rail is the right panel's Timeline
tab. Comments referring to "the timeline strip" predate that removal.)

`CheckInPanel` keeps its own column beside the rail (it is about people, not a project).
`DashboardPanel` stays always-mounted for the step-7 crossfade; the right panel and timeline
hide on `dashboardVisible`. `DashboardPanel` is four headline cards, the lifecycle bar, and a
segmented control over **Needs attention · Delivery · Team & tech** — the first two bands
never tab away because `verify:e2e` reads their `data-tower-stat` hooks. Its tab strip is
hand-rolled on `data-tower-tab` rather than reusing `ui/ops/Tabs.tsx` (see Gotchas).

**The filter is single-active and visibility-only.** `lib/hud/projectFilter.ts` owns the
semantics; the three status buckets partition the fleet so their counts sum to All. It is
applied at render time, downstream of stand allocation (see Gotchas).

### Storytelling mode

Two cinematics, both **sequencers over the existing FSM**. `store/storySlice.ts` holds only
what the DOM reacts to (mode, beat index, subject id, return step); `StoryDirector.tsx` owns
timing — go to the beat's mode, wait for `isTransitioning` to clear, dwell, advance.
`lib/hud/storyScript.ts` is the single owner of narrative content and every caption is a
function of the live store. `StoryBeat.until` (predicate + timeout) makes a beat event-ended
rather than dwell-guessed. `?storyDwell=` scales dwell times for headless verification.

- **Tour** (top bar): overview → crew → fleet → departures → tower → portfolio.
- **Project story** (right panel): intro → breakdown → crew/velocity → departure.

**Readiness decides the project script at BUILD time, and this must not be "fixed" into a
fake takeoff later.** A `hold` project's story omits the departure beat and ends on its stand
with the real hold reasons; a `ready` but incomplete project ends on a `stillBuilding` beat;
a `review` project keeps the beat and stops at the hold-short, exactly as `departureCeiling()`
dictates. A grounded aircraft sent to the takeoff mode gives a chase shot of empty runway.

While a story plays a full-screen shield sits above everything including the always-mounted
dashboard; any pointer-down on it (or Escape) exits. Only the caption's controls sit above it.

### 3D mechanics

- **`lib/three/airportLayout.ts` owns every world coordinate** — zones, clearance rings,
  runway/taxiway/service-road geometry, site bounds, the overview pose. Read it before
  touching anything positional. Nothing else hard-codes a world coordinate.
  `assertZonesDisjoint()` must keep passing. `lib/three/terrainSurface.ts` owns world Y the
  same way, and relief is identically zero inside `CONTENT_BOUNDS + LEVEL_MARGIN`.
- **The site plan (`layout.png`) is the authority on placement, and it is a PLAN drawing.**
  Terminal, Tower and Departure Board adjacent in a row across the top; the gate apron below
  them on the left; the hero stand a round pad between apron and runways; company operations
  bottom-left; two runways as a vertical parallel pair down the right. Floating labels over
  buildings were tried and removed at the user's request — the arrangement reads from the
  geometry and the HUD names whatever is selected.
- **Two runways, two delivery streams, running NORTH-SOUTH along Z.** `RUNWAY_1` (primary,
  260 x 5 at x = 100, 18R/36L) and `RUNWAY_2` (secondary at x = 122, z ∈ [−145, 100],
  18L/36R); `RUNWAY` aliases the primary. `RUNWAY_WAYPOINTS` derives each runway's hold
  short / threshold / rotate / departure end. `runwayFor(origin)` in `departureLayout.ts` is
  the ONE place that decides: gate departures (the standard stream, and everything the
  portfolio simulates) take runway 1, service-pad departures take runway 2. Departures roll
  SOUTH from the northern threshold so the roll passes the aprons.
- **Two routes to two different truths, and both must stay.** `getDepartureRoute` flies to
  `getDestinationPosition()`, whose DISTANCE encodes `completionPct` (`journeyFraction()`,
  banded 0/20/50/80/99/100) — that is the portfolio view's entire language, and a project at
  30% must never be seen landing. `getDeliveryRoute` is the step-9 cinematic: this project
  flown the whole way to the customer. A delivery run requires 100% completion, and that gate
  lives in `deliveryCeiling`, a **wrapper** around `departureCeiling` — teaching the wrapped
  function about completion would clamp every sub-100% portfolio flight at the hold-short.
  Do not unify these.
- **The client's airport is an Envelope and constants, NOT a Zone** (the `WORKS_AREA`,
  `AERODROME_AREA`, `CLIENT_RECEPTION` precedent). A Zone carries a camera approach and a
  clearance ring and feeds `CONTENT_BOUNDS`; promoting it would drag the establishing shot
  150+ units west and churn every exhaustive `Record<ZoneId, …>`.
- **The delivery is a chain of discrete EVENTS.** Instance state runs
  `parked → taxiing → holding → airborne → landing → arrived → boarding → onward →
  finalApproach → atDestination → delivered`. The hand-over dwell promotes `arrived` to
  `boarding` (the client party boards, `CLIENT_BOARDING_SECONDS`); `getOnwardRoute(flightId)`
  flies the second leg to the destination's GROUND point; **`markFlightArrived` fires only at
  `'atDestination'`** — it once fired at the client and the flip of `alreadyDelivered`
  aborted the run mid-journey. `atDestination`/`delivered` are the terminal states the
  abandon reset never rewinds (`arrived` deliberately is no longer terminal — the client
  stand is mid-route now). `DeliveryRecorder` (DOM layer — the scene makes no network calls)
  watches the `atDestination` EDGE and auto-writes `Delivered`, once, never during a story;
  a story-flown or failed write leaves an "unrecorded" toast with the one deliberate-click
  path left. Progress stays a per-frame local scalar; the discrete states are what
  `StoryBeat.until` and `data-departure-state` key off.
- **Leg 2 needs no ceiling and must start FORWARD.** Only a completed, cleared flight can
  physically reach the client stand (`deliveryCeiling` pins everything else at the
  hold-short), so `getOnwardRoute` carries no gate — and its first legs leave the stand
  heading SOUTH, continuous with the delivery route's final +Z leg, because the settled
  aircraft is nose-south and a northbound first leg snaps it through half a turn.
  `destinationStandPose(flightId)` is the settle pose AND the reopen pose — the route's
  last leg is a straight line along the approach direction, so the two agree by
  construction (`verify:routes` asserts it). **The stand sits `ONWARD_STAND_SETBACK` (30)
  short of the destination's CENTRE, in front of the skyline** — stopped at the centre the
  aircraft parked inside the hash-scattered towers and the arrival camera filmed the back
  of one; the touchdown lands on `DeliveryDestination`'s approach pad short of the stand,
  and `verify:routes` asserts the landing roll clears every tower. The destination site in step 9 is
  `DeliveryDestination`, sharing its skyline derivation with `PortfolioDestinations`
  through `lib/three/destinationCity.ts`.
- **Every ground move is a TAXI on the paving, including the ones between stands.**
  `getTaxiRoute(from, to, gatePos)` in `departureLayout.ts` routes over the chain
  `gate apron — single-flight pad — company compound`, which is the paving Airfield already
  draws (each zone's `link`, plus `COMPOUND_TO_STAND`); a route is the legs between two links
  of it, and the return journey is the same list reversed. GSAP tweens the arc-length
  fraction on a plain proxy and `ExplodedAircraft`'s `useFrame` reads the pose off the path —
  the same division of labour the camera uses. Duration is `length / TOW_SPEED` clamped to
  1.2–7 s, so a long haul across the apron takes longer than a hop instead of every move
  taking the same two seconds. The heading comes off the tangent and eases on to
  `FEATURE_STAND_HEADING` over the last of the run, because an aircraft is turned on to its
  stand. `assertGroundRouteClear()` covers these too, excusing every zone ON the chain rather
  than just the two ends.
- **A departure starts where the aircraft IS.** `resolveDepartureStart` answers `heroStand`
  for a take-off launched from `SelectFlight`/`FlightBreakdown` — the commonest path into
  step 9 — and that route leaves EAST along the pad's own taxiway arm to Alpha before turning
  north to runway 1. It used to answer `gate` for everything non-service, so pressing Take off
  teleported the aeroplane back across the apron to a stand it had visibly left. `runwayFor`
  keeps runway 2 for the service stream only; `groundWaypointsFor` is the one place an origin
  becomes ground legs, so a new origin cannot be taught to the departure route and forgotten
  by the delivery run.
- **The rendered heading is EASED on to the route's, and the bank is airborne-only.**
  `applyHeading` in `ExplodedAircraft` owns the aircraft's orientation for every leg of every
  journey. Pointing the hull straight down the tangent was fine only while every departure
  began by rolling forward; the pad's departure leaves east while the aircraft is parked
  nose-north, and the old code snapped it through ninety degrees on its first frame. Roll is
  driven by the heading actually rendered and is zero on the ground — a taxiing aeroplane does
  not lean into a corner.
- **A delivered project can be flown AGAIN, and only on an explicit instruction.**
  Re-entering step 9 still opens it standing at its destination — that rule is intact — but
  `uiOverlaySlice.replayFlightId` (session-only, single-valued) excuses one flight while it is
  set, in the three places that ask "already delivered?": the aircraft, the chase camera and
  the step-9 keyframe. Take off sets it, the abandon effect clears it. A replay is also exempt
  from `deliveryCeiling` (fourth argument) and from `deploymentEligibility` at the button,
  because it is a recording of a delivery that happened, not a request for clearance — without
  those two exemptions the one journey worth watching was unwatchable, which is what it was.
  Nothing is written by a replay: `DeliveryRecorder` already refuses a project whose status is
  `Arrived`.
- **Click-to-focus frames an object from its MEASURED bounds, through the one camera
  controller.** `store.focus` + `focusKey` (in `sceneSlice`, so it clears atomically with a
  step change) feed `CameraDirector`, which branches `computeFocusTarget` against
  `resolveCameraTarget` and tweens with the same `tweenCameraTo` every keyframe uses. Zoom/
  pan/orbit compose on top because focus writes the base proxy. Three load-bearing details:
  the effect depends on the SCALAR `focusKey`, never the focus object; the step-5 orbit and
  step-9 chase per-frame overwrites are gated on `!focus`; and a long focus routes through the
  overview via-point on TRAVEL distance, since a focus does not change `sceneStep`.
- **`worldBoundsOf` is a manual walk, NOT `Box3.setFromObject`** — three's version includes
  invisible objects and uses an `InstancedMesh` bounding box computed once and never
  invalidated. `scripts/verify/focus.ts` carries that regression test. The focus fit projects
  the subject's corners onto the camera basis (width against the HORIZONTAL fov, height
  against the vertical, plus half-depth toward the camera); `FOCUS_PROFILES` is an exhaustive
  `Record<FocusKind, FocusProfile>`.
- **Camera transitions**: `CAMERA_KEYFRAMES: Record<SceneStep, CameraTarget>` derived from the
  zones. `resolveCameraTarget(step, selectedFlight, fleetSize)` handles the dynamic cases.
  `isTransitioning`/`transitionProgress` live in Zustand so the HUD can disable nav.
  Interrupting kills the in-flight timeline and starts from the camera's current position.
- **Viewer controls**: `zoom` (0.25..8), `pan` (±160 on the ground plane) and
  `orbit {yaw,pitch}`, all applied at the END of `CameraDirector`'s `useFrame` (never tweened
  into the GSAP proxy) and all eased toward their store values. `PanControls` owns input only.
  `goToStep` resets all three.
- **Lighting**: one shadow-casting directional light whose target/position/frustum follow the
  active zone (`ShadowFocus`), with `normalBias`/`radius` derived per-frame from the live
  frustum's texel density. `AirfieldLighting` adds instanced masts with emissive heads plus
  additive ground light pools (two draw calls) and one real point light per zone — fixtures
  and illumination are separate on purpose.
- **Exploded view (step 5)**: procedural meshes placed from `explodedAircraftLayout.ts`
  (keyed by `TechCategory` via `PART_SLOT_BY_TECH_CATEGORY`), sharing a group with the
  airframe so `HERO_SCALE` scales both. Offsets are authored against the airframe's measured
  3.46-unit length. Position is `restPosition + explodeVector * explodeDistance * explodeAmount`;
  leader lines run back to the rest position. Parts render only in steps 5 and 8.
- **Third-party assets** are fitted by MEASURING them (`lib/three/fittedModel.ts` —
  `useFittedModel(url, bay)`), never by hard-coded transforms. Raw geometry for instancing
  goes through `airframeGeometry.ts` / `bakedGeometry.ts` / `instancedModel.ts` instead —
  reading `nodes[name].geometry` directly is wrong on any compressed glb.
- **Instancing**: employees and aircraft use drei `<Instances>` driven by a Zustand array of
  lightweight per-instance state, with **one `useFrame` per crowd/fleet component** — never
  per-instance hooks. Crowd figures are baked to flat instanceable geometry by
  `personModel.ts` (three.js cannot GPU-instance a `SkinnedMesh`). **Every `<Instances>` sets
  `frustumCulled={false}` — required for correctness (see Gotchas).** Clicking resolves
  `event.instanceId` → business id → one discrete Zustand action. The selected aircraft in
  steps 4/5/8/9 renders as a full non-instanced GLTF while its instanced counterpart hides.
- **Quality tiers** (`lib/three/quality.ts`, `detectQuality.ts`, `qualitySlice`,
  `QualityGovernor`): scored hardware detection with hard `low` overrides for software
  renderers and mobile; frame-time watchdog (EMA α 0.05, 24 fps down / 70 fps up, asymmetric
  dwell, two-downgrade ratchet, frozen during transitions and while hidden); `?tier=`
  override; localStorage persistence. **Two setters for one field**: `setQualityTier` is the
  user and clears `qualityAuto`; `adaptQualityTier` is the watchdog and no-ops when it is
  false. **HOT settings** (dpr, shadows, counts, passes) may change any frame; **COLD** ones
  (asset URLs, HDRI resolution) are read once into a module snapshot, because changing one
  re-suspends `useGLTF` and blanks the shared boundary.
- **`frameloop="demand"` is NOT reachable and that goal is withdrawn.** `setFrameloop()`
  resets `clock.elapsedTime` to 0, and five components subtract a stored start time — a reset
  sends departure elapsed time negative and desyncs the chase. The render-stride gate in
  `QualityGovernor` is the replacement: it skips the DRAW while leaving every clock running.
- **Post-processing ships on three's OWN composer** (`three/examples/jsm/postprocessing/`),
  never `@react-three/postprocessing` (see Gotchas). `QualityGovernor` owns the ONLY
  `useFrame(cb, 1)` in the app — R3F disables its own render above priority 0, so two
  priority-1 subscribers would each draw the frame. `PostProcessing` publishes its composer
  through `lib/three/composer.ts` and the governor calls it. The composer is built in an
  effect inside `try/catch` (never `useMemo` — a throw during render unmounts the tree),
  smoke-tested with one render plus a `gl.getError()` check against `37442`, and listens for
  `webglcontextlost`; on any failure it is dropped and the scene renders plain.

### Backend & AI

- **NestJS modules**: `EmployeesModule` (CRUD + assignments, soft delete, resurrect-on-email),
  `ProjectsModule` (status derivation + history writes, `PATCH /projects/:id/status`,
  `PATCH /projects/:id/progress`, `POST /projects`, `POST /projects/:id/technologies`),
  `TechnologiesModule`, `AnalyticsModule` (`/analytics/overview`, `/analytics/trends`),
  `BusinessCapabilitiesModule`, `/features`, `GET /export/*.csv` for Power BI, and an
  internal-only `AiIntegrationModule` — the frontend never calls the Python service directly.
  DTO validation is a **manual runtime check**; there is no `class-validator`/`ValidationPipe`.
- **NestJS ↔ Python contract**: plain REST/JSON. A 30-minute `@nestjs/schedule` batch calls
  `POST /predict/velocity` and persists `{healthScore, predictedDeliveryDate}` back onto
  `Project` rows. The batch never writes `status`, so it is exempt from the history invariant.
  Modernization recommendations are synchronous (deterministic rules, not a slow model); only
  move to a queue if it proves slow — avoid premature infra.
- **Persistence**: Prisma over TypeORM, for end-to-end type safety from schema to DTOs.
  AI-derived fields are plain columns written only by the AI-integration path.
- **Python service**: stateless, deterministic scoring — rules/heuristics over progress
  velocity and historical date slippage, structured so a real model can replace the scoring
  function without changing the API contract. Includes a graduated EOL penalty.

## Roadmap — shipped scope index

**All phases 1–35 are complete.** The rules each phase established live in Architecture
above, Day/night below, and Gotchas — those are the sections that change behaviour. This list
exists so a phase reference in a commit message or a `/implement-phase` invocation resolves.

1. **App Foundation** — Zustand/TS models; the three sibling projects scaffolded.
2. **3D Foundation** — client-only R3F `<Canvas>`, camera, lighting, placeholders.
3. **Steps 1 & 2** — cinematic open, instanced crowd, Check-In panel.
4. **Steps 3 & 4** — instanced fleet, project labels, camera lock, flight details.
5. **Step 5** — exploded view: explode tween, tech-to-part labeling.
6. **Steps 6 & 7** — departure board list, tower canvas↔dashboard crossfade.
7. **Steps 8 & 9** — upgrade picker (session-only `uiOverlaySlice.queuedUpgrades`), data-driven taxi/takeoff speed, destination arrivals.
8. **Backend & DB Integration** — real-domain Prisma schema, the four Nest modules, `npm run db:seed`, `lib/api/client.ts` + `adapters.ts` replacing deleted mock fixtures.
9. **AI Integration** — FastAPI velocity/recommendation scoring, the 30-minute batch, `npm run ai:batch`.
10. **Visual Polish** (scoped) — static geometry baked to Meshopt-compressed `.glb`; data-driven parts stay procedural on purpose. There is no 3D-art pipeline here: "final assets" means generated or downloaded, never authored.
11. **Ops UI Reskin** — sampled tokens, Plus Jakarta Sans, `components/ui/ops/` primitives, 3D-anchored callouts. **Sentence case everywhere — keep `components/` free of `uppercase` and letter-spaced tracking on text.**
12. **Viewer Controls & Day/Night** — the day/night rig, working zoom, HUD pruned to controls that do something.
13. **Airport Master Plan** — the scene rebuilt at realistic scale (1 unit ≈ 9 m) around `airportLayout.ts`: zones with clearance rings, fleet-driven apron with index-based gate assignment, real runway/taxiway geometry, orbit controls, the check-in queue.
14. **Performance** (tier half; see 25) — draw-call audit, LOD, low-tier fallback, quality tiers.
15. **Colour & Legibility** — the `IDENTITY` family alongside `PALETTE`, green belt, stadium floodlights, a day rig rebalanced by cutting fill.
16. **Living Airfield** — the departure as a `CurvePath` of straight legs and fillets with explicit Euler orientation, Ready/Review/Hold readiness obeyed physically, tower clearance (`uiOverlaySlice.towerClearances`, session-only), floodlights, approach strobes.
17. **Intelligence Data Foundation** — `EmployeeSkill` (rated 1..5, replacing the free-text array), `Technology.eolDate`/`latestVersion`, the `Feature` catalog, the three API-side derivations, `/export/*.csv`, real `AnalyticsService` aggregates, and a 60 s refresh poll so a new DB row appears without a reload.
18. **Intelligence HUD** — governance surfaced where decisions are made; `FeatureLibraryPanel`. **Dead code deleted**: `TopBar`, `AnalyticsDrawer`, `Drawer`, `StatusBadge`, `lib/hud/insights.ts` (a SECOND client-side derivation of project health — two implementations of one judgement drift).
19. **Living Portfolio** — `journeyFraction()` as THE progress encoding, `SceneStep.Portfolio` as a real 10th mode, `portfolioLayout.ts`, `PortfolioFleet`, `PortfolioDestinations`.
20. **Environment & Motion** — `ServiceVehicles`, `Clouds`, one framer-motion enter transition on the shared `Panel` shell (no exit half — a self-gating panel unmounts before `AnimatePresence` could see it).
21. **Downloaded Scenery** (partial) — `dump-truck.glb`, `terminal-building.glb`; the generic pipeline (`normalize-model.mjs`, `measure-model.mjs`, `extract-model-region.mjs`) and runtime (`bakedGeometry.ts`, `instancedModel.ts`). Rejected: the "Airport" model (a flat painted apron, no buildings) and "RTS Airport" (welded, military sci-fi). Trees integrated then removed at the user's request; source kept at `scripts/source-models/maple-tree.glb`.
22. **Terminal, Check-In & Employee Management** — the terminal made full size, check-in geometry derived from `TERMINAL_FOOTPRINT`, the crowd posed out of its A-pose, employee CRUD on the existing join (no migration), `seatCast` moved into `instancingSlice`. **Then simplified to gates on user direction**: a lane IS a gate, five doorways on the measured facade, people walk through the doors and rejoin from landside. `CheckInDesks.tsx` deleted.
23. **The Board Is The Interface** — `DepartureBoardPanel` deleted; the physical board carries the data via `departureBoardFace.ts`, rows clickable, `resolveDepartureStart` making take-off depart from the GATE.
24. **The Apron Is The Interface** — jet-bridge piers deleted (they read as shelves and departures taxied through them); `createApronMarkingTexture` paints the whole apron as ONE texture; stable gates via `createdAt` ordering; the padded "+" create gate; animated stand changes; `POST /projects` + `ProjectForm`; the assign-team flow. **Readiness policy change**: an empty team is a HOLD, never tower-clearable.
25. **Cinematic Quality** — quality tiers; geometry 378,028 → 121,872 triangles (floodlight LOD proxies, `business-person-lod.glb`); bloom on three's own composer; real HDRI IBL composed WITH the authored Lightformers; per-role material response; shadow bias/normalBias derived per-frame; the fleet finally casts.
26. **Environment: terrain, vegetation, boundary** — ground reaching 1250 units as ONE mesh, procedural `terrainTexture.ts` painted FROM the palette, `terrainSurface.ts`, instanced `Vegetation`, `PerimeterFence`. The survey grid deleted. New tier knobs
    (`treeCount`, `shrubCount`, `fencePosts`) **thin** on a weak machine rather than vanishing —
    a bare horizon reads as a bug.
27. **Project Intelligence pivot** — `Project.projectType` + toolbar filter; **`src/projects/velocity.ts`**, fixing `velocityScore` having been `healthScore` under a second name (team, skills and experience had had ZERO effect on aircraft speed); readiness lost its three technology-lifecycle rules (a regression test guards this); `RefuelPanel` → `ProjectOptimizationPanel`; `lib/three/damp.ts`. Deleted `lib/hud/intelligence.ts` and every "at risk tech" visual — the lifecycle columns survive in the DB for analytics and CSV.
28. **Ops Command Center + storytelling** — the step strip gone, replaced by `TopFilterBar`/`NavRail`/`RightPanel`/`FlightTimeline`/`CameraCluster`; one unified `portfolioFilter`; glass chrome; `TYPE_LIVERY`; labels standing by default under `labelBudget`; story mode; `statusHistory` finally rendered (Timeline tab); layout moved to match the plan drawing; `data-transitioning` settle hook.
29. **Two runways, the client's airport, a recorded delivery** — the airfield turned 90°, `RUNWAY_1`/`RUNWAY_2` as two streams, `CLIENT_AIRPORT`, `getDeliveryRoute`, the delivery as an event, `DeliveryConfirmation` writing `Delivered` + `actualDeliveryDate` (refused below 100%), the tower's company-level counts, `CompanyStatsBoard`. Verification became real: `verify:routes`, `verify:e2e`, `_framing_search.ts`.
30. **The client reception building** — sited so ONE straight road reaches runway 1, hardstanding of its own, a built-in-front-of-the-wall alcove, a plaque from `clientReceptionLines()`, a plain crossing where its two roads meet, `verify:reception`. (That crossing was a roundabout carrying `JunctionGateGuard`, a retired airframe as a gate guard; both were **removed at the user's request** — the junction is now ordinary taxiway, and the component is deleted.)
31. **One project lifecycle** — `PATCH /projects/:id/progress` (the missing write path; deliberately writes NO history row), `deploymentEligibility` as the ONE completion gate with five consumers, `lib/hud/lifecycle.ts` as the single owner of "where is this project?" (nine stages, first-match-wins, TOTAL; **no `testing` stage and no stored "tested" flag** — the testing STATION is the Test flight action, which asks the server), the board's Status column carrying the lifecycle stage. Verified end to end against the real database.
32. **A real control tower, and a crew that stays with the work** — downloaded `control-tower.glb` lit from its own cloned-material parts; `--no-join` for assets whose node names are load-bearing; the crew walk now ENDS at the aircraft of the project they are assigned to, one figure per ASSIGNMENT; 20 employees added, moving the portfolio 1 ready / 30 hold → 15 / 3 / 14. "Delivery health" removed from the HUD at the user's request (Phase 36 then removed the rule itself).
33. **The Control Tower made readable** — three fixed bands plus a tabbed one, bigger type, one `.ops-glass` sheet, the clearance queue sorted by what the operator must DO. **Skill-gap reporting removed from the interface** at the user's request — the API is untouched and still derives and weighs it; `getReadiness` filters the phrasing out of reason strings at the accessor (six surfaces render them), falling back to `READINESS_SUMMARY` when that empties a list. `export/skill-gaps.csv` and its `app/api/export/[name]` allow-list entry stay, because Power BI reads them directly; `PROFICIENT_AT` stays because the Team and Technology tabs use it to say who is relevant to a stack. `StatGrid`/`StatTile` deleted.
34. **The departure board scrolls** — the whole portfolio drawn once into a strip, windowed by `texture.offset.y`, three planes because the middle one moves; pauses on hover and selection; the camera re-aimed (the old offset was dodging a panel deleted in Phase 28).
35. **The apron at work** — `CREW_WORK_POSTS` replacing an offset that put crew 8 units behind the tail; `CrewStation` carrying yaw and patrol amplitude; the arrival-gate float bug fixed; cabin cases deleted (staff, not travellers); crew with a post drawn first under `crowdMaxVisible`. Grass tufts removed at the user's request, along with `plantGrass`, `createGrassTexture`, the `grassTufts` knob and `terrainSurface.isGrassable`.
36. **One continuous delivery journey (Scenario 1)** — the step-9 run extended past the client: four new instance states (`boarding`/`onward`/`finalApproach`/`atDestination`) and four lifecycle stages (`clientHandover`/`onwardFlight`/`finalApproach`/`atDestination`); `getOnwardRoute` + `destinationStandPose` + `CLIENT_BOARDING_SECONDS` in `departureLayout.ts`; the client party now walks out of the BUILDING and boards (scale-to-zero); `DeliveryDestination` (skyline shared via `destinationCity.ts`); `CLIENT_AIRPORT.turnPad`; `DeliveryRecorder` replacing `DeliveryConfirmation` — the DB write is automatic at final arrival, never during a story; `destinationArrivalCamera`; the take-off button's in-transit lock; the story's `handover`/`onward` beats. **Delivery health removed as a FUNCTION** at the user's direction: the `HOLD_HEALTH_THRESHOLD` rule is gone from `src/projects/readiness.ts` (a regression test guards it, like the tech-lifecycle rules before it), `healthScore` stays a column the AI batch writes and analytics read, the frontend's `HIDDEN_REASON` filter backstops the phrasing, and **Test flight is always enabled** (below 100% it is the only deployment action; Take off stays gated on 100% + readiness). Fixed en passant: `markFlightArrived` at the client aborted the live run (the `alreadyDelivered` flip), and `DashboardPanel` hand-listed the motion states instead of using `isMotionState`.

37. **The aircraft actually flies, and the airport can fill the screen** — the straight-line
    tow replaced by `getTaxiRoute` over the paved chain; `heroStand` as a departure origin so
    Take off leaves the stand the aircraft is standing on, east along the pad's own arm;
    `applyHeading` easing the heading and banking only in the air; `replayFlightId` letting a
    delivered project be flown again on an explicit Take off (exempt from `deliveryCeiling`
    and `deploymentEligibility`, both of which had made the finished journey unwatchable);
    `lib/hud/fullscreen.ts` plus the `CameraCluster` toggle, with the shell on `h-dvh`.
    Verified end to end: the replayed delivery runs
    `parked -> taxiing -> airborne -> landing -> arrived -> boarding -> onward ->
    finalApproach -> atDestination` where it previously did nothing at all.

38. **Sunrise and sunset** — `SceneTheme` widened to a four-theme day cycle with two new
    `ScenePalette` records; `fixtureGlow`, `sunOffset`, `environmentTint` and the three cloud
    fields replacing the nine separately-derived `theme === 'night'` checks and
    `ShadowFocus`'s hardcoded `SUN_OFFSET`; `ThemeDissolve` covering the swap;
    `TopFilterBar`'s sun/moon toggle replaced by a four-way segmented control
    (`data-theme-option`, replacing `data-theme-toggle`); light chrome shared by day and
    sunrise, dark by night and sunset. Dead `gridOpacity` deleted. Day and night verified
    pixel-unchanged (0.1% of the frame, all of it animated content).

## Time-of-day colour system

**Four themes — sunrise, day, sunset, night** — each describing the same airport under
different light; none is "another one with the exposure changed". `lib/three/palette.ts` is
the single source and `app/globals.css` mirrors it for the DOM — keep both in sync.
`SCENE_THEME_ORDER` is the day cycle the switch and `toggleTheme` both step through.

**The scene needs four palettes; the CHROME needs two.** Dawn light and noon light fall
differently on the same concrete, so every surface is authored per theme. The DOM only has to
stay legible over whatever is behind it, and there are two answers to that: `globals.css`
authors a light chrome (day, shared by sunrise) and a dark one (night's bare `:root`, shared
by sunset), and the two new themes then move a short list of values to carry their warmth.

**Three fields carry a theme's LIGHT rather than its colours.** `fixtureGlow` (0..1) is how
hard the airfield's own lamps, pools, floodlights, strobes, lit glazing and marquee are
burning — 1 at night, 0 by day, 0.55/0.7 at dawn and dusk. It replaced `theme === 'night'`,
which nine components each derived separately and which cannot express the two hours when a
field is lit AND the sky still has colour in it. `sunOffset` is the sun's direction, moved out
of `ShadowFocus`'s constant; `environmentTint` multiplies every `<Lightformer>`, so the
procedural dome can be warm without re-authoring nine emitters. Night and day read back
values that reproduce their old hardcoded behaviour exactly — verified by pixel-diffing
before and after.

**A theme change is COVERED, not interpolated** (`components/hud/ThemeDissolve.tsx`). It is
every material, the fog, the whole light rig, a re-baked 1024px terrain texture, a remounted
environment probe and a rebuilt composer, all at once; three of those are discrete rebuilds
that cannot be blended, so animating the rest would show a scene half-way between two themes
with its terrain already switched. `requestTheme` sets `pendingTheme`, a veil in the incoming
sky colour fades in over 280 ms, `setTheme` applies under it, and it fades out over 420 ms —
which also hides the terrain-bake hitch that existed before. The veil sits above the canvas
and BELOW the HUD; the chrome grades in place instead, on the 400 ms token transitions in
`globals.css`. Reduced motion skips the veil entirely and applies the theme at once.

**Roles, not objects.** `useThemedStructureTint(scene, colour, blend)` takes the target as a
**parameter** and each component passes its own role (`structureTerminal`, `structureTower`,
`structureHangar`, `structureTank`, `structurePier`, `structureMast`) — tinting every `.glb`
toward one slate value is exactly why the scene once read as a single material. It also takes
`envMapIntensity`/`roughness`/`metalness` per role, and its originals `WeakMap` caches all
four, because `useGLTF` shares one `Object3D` per URL. Add a structure family, add a role.

**Sunrise and sunset are the two that have to earn their keep**, because the establishing
shot is mostly ground with a sliver of sky — the sky colour alone cannot carry an hour. What
does: a LOW sun (`sunOffset` ~138 units at ~40 elevation, east at dawn and west at dusk), a
warm key against a COOL fill, lit-but-dimmed fixtures, and a warmed ground family. Sunrise is
a warm yellow-green field under a peach horizon; sunset is orange rake on plum, with the
runway lights up.

**Night** — dark and physically plausible, not neon. Infrastructure is dark, buildings and
aircraft are the bright things, saturated colour is rationed: sky/fog `#05080C`, undeveloped
ground `#0A0F14`, apron/paving `#141B21`/`#161D24`, terminal `#202A33` (brightest structure,
warm-white `#DCEBFF` windows), control tower `#101820` (darkest, carried by cyan `#00D9FF`
cab glazing), hangar/fuel `#27333D` with amber safety lighting, piers/masts `#18222B`,
aircraft pearl white `#E8EEF2`.

**Day** — its own hue separation: dry grass `#8A9873`, warm concrete `#AEB4B6`, distinctly
darker asphalt `#6F767B`, structures light **but not white**. Lit windows and lamp heads
switch off — lamps blazing under a midday sun read as someone having forgotten them.

**Three families, not one.** `PALETTE`'s saturated tokens are a DATA channel. `IDENTITY`
(indigo `#4C6FD6`, ochre `#C89A3C`, rust `#C2673F`, sage `#5E9B7A`, plum `#8A5AA8`, steel
`#4E7C93`) is the MATERIAL channel — what a thing is painted. `TYPE_LIVERY` is the
CLASSIFICATION channel, aircraft only. Two rules keep all three working:

1. **Hue-disjoint from status** — no identity or livery hue is a green, a pure amber or a red,
   so a coloured hull can never be misread as "delayed".
2. **Mid-value, every one** (L\* 50–62), which is what lets one hex read against a near-black
   night apron AND a near-white day one. Themes adjust **lightness only**, never hue or
   saturation, via `identityFor()`/`liveryColorFor()` (`identityShift`: +0.08 night, −0.08 day).

| `TYPE_LIVERY` | Hull | Accent |
|---|---|---|
| Client Project | `#4A6FC9` deep blue | `#35D6F0` cyan |
| Company Product | `#6E4BC4` dark violet | `#E14FD0` magenta |
| Unclassified | `#7C8794` bare metal | *none* |

Hulls used to draw a per-project `IDENTITY` hue by fleet index: that made every aircraft
individually identifiable and the fleet as a whole say nothing, and it renumbered every hull
when a filter was clicked. Per-project identification lives on the gate numeral and the label
card. Unclassified is deliberately **unpainted** — bare metal is the honest reading of "nobody
has said what this is", and it makes the classification gap visible. `IDENTITY` keeps
everything else: crew clothing, bay signage, roof trim, service vehicles.

**Where the accent can and cannot go.** An `InstancedMesh` carries ONE per-instance colour
attribute which MULTIPLIES the base colour; there is **no per-instance emissive**. So the
accent lives on geometry of its own — an instanced stand ring in unlit `MeshBasicMaterial` at
`toneMapped={false}`, where the per-instance colour *is* the emitted look and bloom picks it
up — plus the de-instanced hero aircraft, which has a material of its own.

**Accent and status are fixed across ALL FOUR themes**, because they encode data:

| Token | Value | Means |
|---|---|---|
| `accent` | `#00E5FF` | selection / active / focus / gate signage — **never** a status |
| `emerald` | `#35E07F` | on time, delivered |
| `amber` | `#FFB52E` | at risk, in progress, **and all hazard/taxiway markings** |
| `coral` | `#FF4D5A` | delayed, error |
| `violet` | `#5B3FBF` | DOM chrome only |

Violet now also means "internal product" in the viewport via `TYPE_LIVERY`; the DOM's
`--color-brand-violet*` tokens are unaffected. Two deliberate consequences: taxiway
centrelines are amber rather than accent (real markings are yellow, and it keeps cyan meaning
"you selected this"), and runway edge lights are cool white while taxiway edge lights are
cyan — the same split a real airfield uses. `SIGN_RED` in `TerminalSignLights` is a
documented exception to the status-colour rule.

**The DOM chrome is GLASS (Phase 28), reversing Phase 12's flat-chrome decision.** Chrome
tokens are translucent (night panel `rgba(15,23,42,0.62)`, border `rgba(255,255,255,0.10)`)
and layered by ALPHA — night lifts a surface by adding white, day by adding ink. Two
consequences: **a chrome token alone is not glass** (background and blur ship together as the
`.ops-glass` / `.ops-glass-bar` / `.ops-glass-toolbar` utilities — a component must never
hand-roll `backdrop-filter`), and **the low tier drops the blur** (it is a per-frame
compositor pass over a live WebGL canvas; `ExperienceRoot` mirrors `qualityTier` to
`data-quality` on `<html>` and the CSS pays for legibility with opacity instead). Two surfaces
stay near-opaque on purpose: `--color-chrome-callout` and the modal scrims.

## Commands

### company-airport (frontend)
- `npm run dev` / `build` / `start`; `npm run lint` (no `--fix`); `npx tsc --noEmit`
- `npm run verify:focus` — click-to-focus geometry in plain node: bounds measurement (nested
  groups, invisible objects, an InstancedMesh whose matrices were written after a cached box)
  and camera framing (every kind inside the frame, the distance ladder monotonic, the aspect
  rule, agreement with the authored keyframes).
- `npm run verify:lifecycle` — 2,880 cases sweeping status × completion × readiness ×
  clearance × aircraft state: the stage function is TOTAL, the database beats every session
  fact, nothing claims to be moving without an aircraft moving it, and — load-bearing — the
  deployment GATE and the lifecycle LABEL agree on every parked, undelivered case.
- `npm run verify:reception` — the reception's siting and its two roads: grid squareness, door
  bearing, gap to the fleet, clearance of every zone envelope, chain connectivity, axiality.
- `npm run verify:routes` — departure/delivery/taxi route geometry in plain node: marker
  ordering, ground contact, centreline adherence, touchdown on the client strip, runway
  separation, and every stand-to-stand taxi (endpoints, ground contact, turn rate, pacing).
  Milliseconds, where a screenshot of the same claim costs minutes.
- `npm run verify:e2e` — the browser pass. Needs Postgres up, the backend on 3001 (started
  FIRST) and `npm run dev` on 3000, plus a one-time `npx playwright install chromium`. Drives
  the real app against the real database and writes eight screenshots to `verification-shots/`.
- `npm run models:generate` / `models:fetch` / `models:normalize` / `models:person` /
  `models:floodlight`; `node scripts/normalize-model.mjs` flags include `--strip-unlit`
  (drops `KHR_materials_unlit`), `--no-join` (keeps per-mesh node names), `--keep-mesh <regex>`
  (selects by name BEFORE `flatten()`/`join()`), `--force-opaque`, `--max-triangles`, `--error`.

### company-airport-api (backend)
- `docker compose up -d` — **must run first**; local Postgres on port **5433** (not the host's
  own 5432). Prisma commands and `npm run start`/`start:dev` fail without it.
- `npm run build` / `start` / `start:dev`; `npm test` / `test:e2e`; `npm run format`
  (Prettier, `singleQuote`, `trailingComma: all`); `npm run lint` (`--fix`)
- `./node_modules/.bin/prisma <command>` — no npm script wrapper.

### company-airport-ai
- `./.venv/bin/python -m uvicorn app.main:app --port 8000`
- `./.venv/bin/python -m pytest -q`; `-m ruff check .` / `-m ruff format .`

### Repo tooling (`.claude/`)
- `/verify-repo` — the cross-project build/lint/test pass (brings Postgres up first). Prefer
  it over running the three projects' checks by hand. It proves the code COMPILES; it cannot
  prove an aircraft reaches the client. `npm run verify:e2e` is the other half; neither
  subsumes the other — run `/verify-repo` first, the driver second.
- `/implement-phase` — the roadmap-phase workflow.
- `/website-cloner` — visual design cloning; its `scripts/` also hold `video-frames.mjs`,
  which frame-samples a video in headless Chromium (there is no ffmpeg here).
- `.claude/settings.json` runs a `PostToolUse` hook that Prettier-formats any edited
  `company-airport-api/src/**/*.ts`. Expect those files to change right after an edit.

## Gotchas

Each entry is a bug that shipped, typechecked, linted, threw nothing, and was only visible in
a rendered frame or a live database. Grouped by where they bite.

### Site layout, routes and scene geometry

- **`airportLayout.ts` is the single source of truth for world coordinates.** A new structure
  declares a zone (or is anchored to one) — it does not hard-code a position and does not read
  another component's constant. If two files need the same number it belongs in the layout module.
- **When a building must have a straight road to somewhere, the ROAD picks the building's
  line — not the other way round.** The reception was sited first and its road then had nowhere
  straight to go; half a dozen sitings were tried. Read a dogleg, a detour or a hand-off to
  existing paving as "the building is in the wrong place", never as "the road needs a waypoint".
- **Two coplanar road legs that miter by overlapping z-fight, and a decoration can hide it.**
  The reception's roads are each drawn overlength by their own width so corners miter, which
  leaves them coplanar over the crossing square. The roundabout island covered exactly that
  square, so removing it exposed a fight nobody had known was there. The crossing now carries
  a plain paving pad 0.002 proud of both legs. Suspect this whenever deleting scenery makes
  the paving under it start to shimmer.
- **A structure on bare grass reads as dropped, however well it is placed.** Pave the same
  envelope `PAVED_STRIPS` already excludes planting from — reusing one rectangle means paving
  and exclusion cannot drift. The exclusion entry alone is invisible: it stops grass and draws nothing.
- **A route's bounding box is the wrong grass exclusion for anything that turns a corner.**
  `CREW_WALK` gets away with one box only because its legs are near-axial; a diagonal route
  would strip a 28 x 50 rectangle to pave a 3-unit road. `pavingAlong()` steps small envelopes
  along each leg instead.
- **A road is ALLOWED to touch the thing it connects to**, and an assertion that forgets it
  fails on correct geometry. `collectRouteOffenders()` already excludes a departure route's own
  origin zone; a new route check needs the same exclusion.
- **Scene geometry is sized against the PEOPLE, not the building.** 3.5 x 3.4-unit check-in
  gates look right against a 44-unit facade and are four figures wide against the 1.7-unit
  crowd. Anything a person stands next to, walks through or queues at is checked against
  `PERSON_HEIGHT`.
- **Rotating the airfield's axis is a TYPE change, deliberately.** `RunwaySpec` went
  `{centreZ,minX,maxX}` → `{centreX,minZ,maxZ}` so the compiler enumerated all eight consumers
  instead of letting each keep compiling while drawing across the aprons.
- **A ground plane rotated −90° about X maps its own width to world X and its height to world
  Z.** A Z-aligned runway is `planeGeometry(width, length)`, and its marking texture needs
  `texture.center.set(0.5,0.5); texture.rotation = -Math.PI/2`. Without the turn every stripe
  and numeral is painted ACROSS the strip and it reads as a ladder.
- **The staggered threshold is load-bearing.** Runway 2 starts 15 units north of runway 1's
  end so the service stream's crossing passes over grass; `verify:routes` asserts that clearance.
- **The hero stand sits between the apron and the taxiway**, so gate departures cannot taxi
  straight at Alpha: every gate route runs NORTH out of the apron onto a clear lane and crosses
  there. The service stream mirrors it to the south. Both lanes are named constants in
  `departureLayout.ts`, and `assertGroundRouteClear()` catches a zone moving into one.
- **A derived hold short must be abeam its threshold**, or `roundedPath`'s fillets turn a
  2-unit jog into a visible S-bend on the taxiway.
- **Route markers are sampled, so the sample count is a correctness parameter.** The ~900-unit
  delivery path at the departure route's 600 samples put the rotate mark past the true wheels-up
  point; `getDeliveryRoute` samples at 2400. Sampling is cached, so precision is nearly free —
  and a mis-sampled marker is silent, because the aircraft still flies a plausible path.
- **A zone envelope that a taxi route clears by a fraction of a unit is a trap primed to fire.**
  Moving the fuel farm — a zone the route never goes near — changed `CONTENT_BOUNDS`, hence
  `SITE_CENTRE`, hence the destination, hence the fillets, and `assertGroundRouteClear()` failed
  naming `heroStand`, which nobody had touched. **Read the assert's zone name as "where the route
  ends up", not "what you just edited"**, and print the crossing point rather than bisecting edits.
- **`WORKS_AREA` was a ZERO-WIDTH rectangle for two phases and nothing said so** — it clamped
  its x range to two clearance envelopes 4 units apart and then inset 2 from each side. Silent:
  the hardstanding covered no ground and trees planted through the parked plant. When one derived
  envelope is clamped between two others, check the arithmetic against their actual spacing.
- **Crew standing at a stand must clear the aircraft's own silhouette.** At 5.2 units from the
  stand centre they stood inside a hull reaching 3.7 with a 3.75 wing — exactly where they
  belonged and invisible.
- **A progress gate built from `1 - x` will not close.** `(1 - 0.78) / 0.22` is
  `0.9999999999999999`, so `legT < 1` stayed true forever and NOBODY was ever considered arrived:
  every figure at a stand walked on the spot facing the wrong way for several phases, because
  from an elevated camera that has the same silhouette as standing still. Test the gate on the
  SOURCE quantity, and suspect this first whenever an end state is unreachable.
- **Alternating a per-item lateral offset "so neighbours do not collide" can do the opposite.**
  At a 6-unit desk pitch with a 2.8-unit aisle, swinging lane *n* right and *n+1* left put two
  aisles 0.4 units apart and people walked through each other. Offset every lane the SAME way.
- **A `CatmullRomCurve3` smooths THROUGH its waypoints, so it cuts corners** — right for a
  flight path, wrong for anything following paint. Use a `CurvePath` of `LineCurve3` legs joined
  by small `QuadraticBezierCurve3` fillets; `roundedPath()` never eats more than half a leg so
  adjacent fillets cannot overlap.
- **Derive path gate fractions from arc length, never by hand.** `rotateProgress` and
  `holdShortProgress` are found by sampling the built path for the nearest point to a world
  position; a hand-tuned "0.42" silently stops meaning anything when a zone moves.
- **Two consumers of one animated path need ONE gate.** `ExplodedAircraft` and `CameraDirector`
  run separate clocks over the same route; clamping the aircraft without the camera gave a chase
  shot of an empty runway. `departureCeiling()` is shared by both.
- **A single duration over a CurvePath taxis at cruise speed.** Progress is uniform by ARC
  LENGTH, so one flat duration for a ~900-unit route ran the whole ground phase in ~5 s on a
  fast project and the user read it as the aircraft never using the taxiway. `phasedProgress`
  in `departureLayout.ts` (TAXI/AIR/ROLLOUT speeds, shared by `computeDeliveryProgress` and
  `computeOnwardProgress`) is the only sanctioned journey clock — do not reintroduce a flat
  duration, and keep both consumers (aircraft + camera) on the same function.
- **A gate shared with the portfolio must be wrapped, not amended** — the completion rule lives
  in `deliveryCeiling`, because `portfolioLayout.ts` also consumes `departureCeiling` and would
  have had its whole sky clamped at the hold-short.
- **The departure has TWO origins and every consumer must resolve it the same way**, via
  `resolveDepartureStart(previousStep, flight)`. Two silent traps: `getDeparturePose` takes an
  `origin` that DEFAULTS to `'servicePad'`, so a caller that passes origin to `getDepartureRoute`
  and forgets it here measures one route while flying another; and the tow effect must SKIP its
  tween for a gate departure, or it drags the aircraft toward the service stand and snaps back.
- **A gated animation must freeze its clock, not just clamp its output.** Both
  `ExplodedAircraft` and `CameraDirector` advance `takeoffStartRef` by `delta` while held, or
  granting clearance after a wait snaps the aircraft into mid-climb.
- **Never use `Object3D.lookAt` to orient the aircraft.** `lookAt` aims **+Z**; the airframe's
  nose is at **+X**, so it flew wing-first down the runway for an entire phase. Use an explicit
  Euler: `yaw = atan2(-t.z, t.x)`, `pitch = asin(t.y)`, order `'YZX'` so roll composes about the
  longitudinal axis. The CAMERA is genuinely -Z-forward and is the one thing that may use `lookAt`.
- **The step-9 destination lies outside `SITE_BOUNDS`** (120–200 units past the west threshold),
  so anything placed there stands on nothing and needs its own ground disc. Do not fix this by
  growing the main ground plane — that drags the establishing shot west for scenery one step sees.
- **Exploded-part offsets must be authored against the MEASURED airframe.** The hull is
  x ∈ [−1.73, +1.73] with the **nose at +x**, y ∈ [−0.46, +0.84], z ∈ ±1.87, **wing root at
  x ≈ −0.43**. Two rules the table follows: no part travels more than ~⅔ of the half-length, and
  **no two slots leave along the same axis** (several pushing +x delivered them as one clump).
- **`isPlantable` excludes every ZONE FOOTPRINT**, which is right for trees and was wrong for
  ground cover — several zones are open ground with a small pad in them, and the strict test left
  the terminal frontage bare. Anything scattered over the belt needs that distinction made
  deliberately rather than inheriting the tree rule.
- **Vegetation follows the GROUND palette, never `IDENTITY`.** `identityFor()` shifts lightness
  UP at night for painted trim, so an IDENTITY-derived treeline glowed pale mint against a
  `#0A0F14` airfield. `palette.groundBelt` is theme-correct by construction.

### Cameras and framing

- **The establishing shot's distance is set by the site's WIDTH; pulling in does not fill the
  frame, it crops.** Fill comes from ELEVATION, because depth projects to screen height by
  `sin(elevation)`: 31° → 40° took the built strip from 33% of the frame to 45% at the same
  standoff. Note the look-at's sign — aiming NEARER pushes distant geometry UP the frame, while
  raising the look-at's Y fills the top third with sky.
- **Verify a camera framing by PROJECTION before spending a screenshot cycle.** At ~1 fps a
  settle costs two minutes. Construct a `PerspectiveCamera` with the candidate pose and
  `.project()` each zone centre — a dozen candidates in seconds. `scripts/verify/_framing_search.ts`
  is the shipped version and is how `OVERVIEW_POSE` was re-derived when the site changed shape.
- **Fit a camera's WIDTH against the horizontal fov.** Dividing half-width by `tan(fov/2)`
  over-pulls by the aspect ratio (~58% at 16:10). Take
  `max(halfWidth / (tan(halfFov) * aspect), halfDepth / tan(halfFov))`.
- **A framing derived from a padded bounds box frames the padding.** Keep `CONTENT_BOUNDS`
  (what is built) separate from `SITE_BOUNDS` (the ground plane).
- **Step 9's pull-back must look at the AIRPORT, not at where the aircraft is going.**
  `PULLBACK_LOOK_AT` frames the site's west end; aiming past the threshold centred the shot on
  empty sky with the airport in one corner and the aircraft in the other.
- **Nothing roofed at head height survives a downward-looking step.** Step 2 looks down ~20°, so
  a roof at height h occludes about `h / tan(20°)` ≈ 13 units of floor behind its leading edge —
  and the gates are 13 units back by construction. Entrance lighting lives ON the facade
  (`CheckInCanopy` is a valance and lit glazing despite its name). The same arithmetic applies to
  a focus profile: `clientReception` views from 22° up, so a 3-unit porch roof would hide 7.3
  units of floor. Prefer figures standing AT the threshold.
- **The focus distance ladder catches real errors** — `verify:focus` asserts bigger subjects are
  framed further away, and fired twice on profiles authored by eye. Treat a ladder failure as
  "the profile is wrong". A rotated building's `SUBJECTS` entry must use its ROTATED extents,
  since `worldBoundsOf` measures the turned box at runtime.
- **When a step's subject is not its zone's centroid, offset the look-at — do not move the
  zone.** It keeps the approach angle authored for the zone.
- **A look-at offset outlives the panel it was dodging.** Step 6's `offsetLookAt` read −4.5 to
  clear a panel deleted in Phase 28, so it pushed the board under the RIGHT panel and off the
  edge — and the comment made it look deliberate for two phases. When a panel moves, grep the
  camera keyframes for the dodges sized to it.
- **A HUD panel that reserves width for a component that is not mounted can hide the geometry
  its own step is about.** `DepartureBoardPanel` spanned to `right-384px` for a never-mounted
  drawer and sat squarely over the board.

### HUD, panels and the DOM

- **The HUD contains only controls that actually do something, by explicit user preference.**
  `TopBar` and the "Auto" chip were deleted rather than unmounted. Do not add placeholder
  affordances for compositional balance.
- **`DashboardPanel` is ALWAYS MOUNTED** (its opacity is tweened for the step-7 crossfade), so
  every control inside it — including the clearance queue's buttons — is in the DOM at every
  step. A driver searching the document by text finds the invisible copy. Scope to a hook, and
  note `[...querySelectorAll('div')].find(d => d.textContent.includes(...))` returns the
  OUTERMOST match — usually the root.
- **An always-mounted panel must not reuse another panel's verification hook.** `ui/ops/Tabs.tsx`
  hard-codes `data-panel-tab`, so giving the tower a `<Tabs>` would hand a driver a second,
  invisible set to find first. The tower's strip is hand-rolled on `data-tower-tab`; any future
  always-mounted surface needs its own hook namespace.
- **Tabbing a panel REMOVES the inactive tabs' content from the DOM, and any hook inside goes
  with it.** The tower's asserted numbers live in bands that never tab away. The right panel has
  the same trap: `[data-takeoff]` is on Overview, so a driver elsewhere reads `null`, which is
  neither "enabled" nor "disabled". Click `[data-panel-tab="overview"]` first. `ClearanceBanner`
  is scoped to the Optimization and TakeoffDestination modes and is genuinely absent elsewhere.
- **A row that is both a navigation target and a container for its own action needs the BUTTON
  on the name, not on the row.** A clickable `div` wrapping "Clear for takeoff" meant granting
  clearance also selected the project and left the tower. Making the name a real `<button>` fixes
  the behaviour and the nested-interactive accessibility problem, with no `stopPropagation`.
- **A verification hook must live on the element whose content it describes.** `data-story-beat`
  on the wrapper named beat N while an `AnimatePresence mode="wait"` exit still showed beat N−1.
  Hooks go on the animated child.
- **A `<select>`'s options need an explicit dark background** (`bg-[#11161b]`) or native
  dropdowns render white-on-white. There is deliberately no input/select primitive —
  `components/hud/formStyles.ts` holds the only field styling. A server guard is the backstop,
  not the UX: mirror the rules client-side and disable submit.
- **drei's `<Html>` blurs text when given `distanceFactor`.** Omit it so cards render at constant
  screen size and use `zIndexRange` to sort focused anchors. 3D objects are awkward hover targets
  — make the anchored DOM card itself the target rather than relying on a hit against the mesh.

### React, R3F and the store

- **Never derive a new array/object *inside* a Zustand selector** (`state => Object.values(...)`)
  — a new reference every render trips `subscribeWithSelector` into an infinite update loop
  ("Maximum update depth exceeded", first surfaced as a `getServerSnapshot should be cached`
  warning). Select the record/primitive and derive in the component body; every store consumer
  here follows that split.
- **Zustand slices stay literal separate files, one per concern**, with only slice-exported
  actions calling `set()`. **The store owns its invariants, not the DOM** — `grantClearance` did
  not actually refuse a `hold` flight despite a comment saying it did; only a hidden button kept
  it true.
- **`react-hooks/immutability` (React Compiler prep) flags R3F's standard mutation-in-`useFrame`
  pattern.** Read the live object off the `useFrame((state) => ...)` callback parameter instead of
  a top-level `useThree()` destructure. Do not disable the rule. The same rule rejects mutating a
  `useMemo` result inside `useFrame` — which is what animating a memoized texture looks like: put
  a ref on the MESH and read the texture back off `mesh.material.map`. Writing the memo's texture
  into a ref during render is `react-hooks/refs`.
- **`react-hooks/set-state-in-effect` rejects the `useEffect(() => setState(new Date()), [])`
  pattern.** Use `useSyncExternalStore` for any external mutating source. Two traps: `getSnapshot`
  must return a value stable within a render (floor `Date.now()` to seconds — raw `Date.now()`
  loops forever), and supply a `getServerSnapshot` so SSR does not mismatch.
- **Fullscreen targets the DOCUMENT ELEMENT, never the canvas.** The HUD is a stack of
  absolutely positioned DOM siblings ABOVE the `<canvas>`, so fullscreening the canvas alone
  would take every panel, the rail and the toolbar off the screen with it. `<html>` keeps the
  whole composition and simply removes the browser around it. `lib/hud/fullscreen.ts` reads
  the state with `useSyncExternalStore` over `fullscreenchange` — it is an external mutating
  source (the user can leave with Escape or F11 with no React involvement) and the
  setState-in-an-effect version is what the lint rejects. The shell is `h-dvh`, not
  `h-screen`: the dynamic viewport height follows browser chrome appearing and disappearing,
  which is exactly what entering and leaving fullscreen does. `requestFullscreen` also needs a
  TRUSTED gesture, so a headless check must use a real `locator.click()` — the repo's usual
  `el.click()` inside `page.evaluate` is silently refused.
- **A browser-only visibility gate cannot be written with `typeof window`, in EITHER polarity.**
  Every HUD component's first render happens on the server (only `SceneCanvas` is `ssr:false`).
  `typeof window !== 'undefined' && !params.has('perf')` emits the div on the server and `null` on
  the client; inverting it breaks exactly the mode the overlay exists for. The only correct
  mechanism is `getServerSnapshot` (used for the server render AND the hydration render, then
  re-rendered with the real value), or `dynamic(..., {ssr:false})` at the cost of a chunk. React
  blames **the parent whose child list differs**, so the reported line is not the culprit.
- **R3F treats `<Canvas gl={{...}}>` as constructor options** — read once, never re-applied.
  Runtime renderer settings need an imperative bridge inside the canvas (`ExposureSync.tsx`).
- **drei helpers that bake once (`<Environment frames={1}>`, `<ContactShadows frames={1}>`) do
  not re-render when inputs change** — that is the point of `frames={1}`. Give them a `key` that
  changes with the theme, and make the two siblings' keys **distinct strings** or React drops one.
- **`useGLTF` suspends and `<Canvas>` supplies no implicit Suspense boundary** — any consumer
  needs an ancestor `<Suspense fallback={null}>` inside the canvas tree. Give **decorative** assets
  their OWN boundary: adding a 1.4 MB truck to the shared one made the entire airport wait for it.
- **An effect that retargets the camera must depend on the selected flight's ID, never on the
  flight OBJECT — and must read the flights list via `getState()`.** `hydrate()` rebuilds those
  records every 60 s, so an object dependency kills and restarts the GSAP timeline on every poll;
  any transition slower than the interval then NEVER completes and every nav button stays
  `disabled`. It reads exactly like the GSAP `lagSmoothing` stall and is a different bug. This
  trap took **three** victims: the flights list, `selectedFlight`, and `ExplodedAircraft`'s tow
  effect (where each `refreshStore()` re-seeded the pose at the gate and restarted the tow).
  Keep dep arrays to `[sceneStep, selectedFlightId, fleetSize]`.
- **GSAP timelines must be killed in the same `useEffect` that creates them**, with late callbacks
  guarded by a captured transition id, or rapid step-skipping applies a stale tween.
- **Per-frame easing constants are frame-rate bugs.** `value += (target - value) * 0.08` is a rate
  per FRAME, so it snaps at 120 Hz and crawls at ~1 fps. `lib/three/damp.ts` is the only sanctioned
  way to ease a scalar; two sites had the bug independently, which is why it lives in one module.
- **A forward-only state machine needs an explicit way back, or it lies forever.** The aircraft
  instance union was only ever written FORWARD, so abandoning a delivery run left the store
  claiming that aircraft was airborne all session — silently over-counting the tower's "flights
  moving" until the board started printing lifecycle stages. The reset effect parks an abandoned
  run, tracking WHICH flight the state was written for (a run can be abandoned two ways), and
  never resets `arrived`/`delivered`, which are terminal facts.
- **A theme change is a discrete SWAP with a veil over it, so nothing may animate through
  it.** `ThemeDissolve` applies `setTheme` on a `setTimeout` at the veil's peak; the veil is
  kept alive through its exit by `AnimatePresence`, NOT by a second copy of the state in a
  `useState` — mirroring store state into local state inside an effect is exactly what
  `react-hooks/set-state-in-effect` rejects. The switch highlights `pendingTheme ?? theme`, so
  it responds on click rather than lagging behind the fade.
- **A filter must never run before index-based allocation.** Gates, liveries and board rows are
  assigned by fleet INDEX, so filtering `flightOrder` upstream would renumber every gate when a
  chip is clicked. `visibleFlightIds()` is applied at render time, and the `<Instances>`
  `limit`/`key` stay pinned to the FULL portfolio length.
- **A palette of N colours must be assigned by INDEX, not by hash, when N is small** — with six
  hues and a handful of entities a hash has no way to avoid a clash. Hash is right for large
  spaces (destinations, phase offsets).
- **An index-assigned layout is only stable if the ORDER it indexes is.** `getFlights()` sorts by
  `createdAt` (id tiebreak) so new projects append; do not reintroduce a name sort.
- **The apron grid is padded by ONE slot** so the "+" gate is exactly where the next aircraft
  parks. The grid can RESHAPE at count thresholds, so `AircraftInstances` keeps an **id-keyed**
  pose map (not index-keyed — the index changes exactly when the fleet does) and eases each
  aircraft to its new stand instead of letting the hydrate teleport it.
- **Two R3F components that must stay in lockstep can each capture their own
  `state.clock.elapsedTime`** on the first `useFrame` after `isTransitioning` clears — R3F runs
  every callback off the same clock within one rAF tick, so both refs land identically and no
  per-frame store write is needed.
- **A newly de-instanced step must be added to BOTH `ExplodedAircraft`'s `DEINSTANCED_STEPS`
  and `AircraftInstances`'s `isDeinstanced` check** — the two decide independently, so missing one
  renders the aircraft twice.

### Instancing and three.js internals

- **drei `<Instances>` needs `frustumCulled={false}` — for correctness, not performance.**
  three caches an `InstancedMesh`'s bounding sphere on first use and never invalidates it, while
  drei writes matrices in `useFrame` — i.e. after that test. The cached sphere is the one computed
  with every instance at the origin, so the whole block is culled once the origin leaves the
  frustum. Invisible while the grid sat near the origin; **the entire fleet vanished** the moment
  Phase 13 moved the aprons 55+ units away.
- **Growing a drei `<Instances>` block's `limit` does NOT resize its attribute buffers.** The
  symptom is `WebGL: INVALID_VALUE: bufferSubData: srcOffset + length too large` and then a
  **frozen** block still drawing its last good frame — it looks like the animation stopped, and
  nothing throws. Put the capacity in the **key** (`` key={`${part.key}-${limit}`} ``). Every
  block whose limit is data-driven needs this; ones sized by a constant do not.
- **drei writes an `<Instance>`'s OWN transform into the matrix.** Wrapping each in a `<group>`
  and animating the group compiles, lints, throws nothing, and leaves every instance at the world
  origin. Put the ref on the `<Instance>` and give it a starting `position` prop.
- **Per-instance colour MULTIPLIES — it can only ever darken.** To actually colour a textured
  garment the base colour map must be REMOVED (`personModel.ts` clones the material and nulls
  `map` for `'outfit'` parts only). Skin, hair and legwear keep their maps — a flat-shaded face
  reads as a mannequin. Cloned materials are ours to dispose; `useGLTF` originals are shared.
- **three.js cannot GPU-instance a `SkinnedMesh`.** A rigged character with no animation is baked
  once: `scene.updateMatrixWorld(true)` (mandatory — `applyBoneTransform` reads the BONES' world
  matrices and the graph is never in the R3F tree), then `applyBoneTransform` per vertex, then
  `mesh.matrixWorld` on top (the call returns the vertex in the mesh's LOCAL space). Cloning per
  person costs one draw call per material *per person*.
- **Meshopt `quantize` is skin-aware**, which is what makes that safe: it folds the dequantize
  scale into the inverse bind matrices rather than the node, so mesh nodes come back at scale 1.
  Only correct if attributes are read through the accessor API.
- **An invisible pick plane must be `opacity={0}`, not `visible={false}`** — three skips a
  non-visible object in the raycaster entirely, while a fully transparent material still raycasts.
  Pair with `depthWrite={false}`. **And it must go INERT, never unmount**: unmounting the board's
  row targets while scrolling let the click fall through to the board frame's click-to-focus
  handler. Keep it mounted and return early from `onClick` — swallowing the ray is half its job.
- **Never read `nodes[name].geometry` off a compressed .glb and discard the node.** Three things
  follow from the Meshopt `quantize` pass, none of which error: (1) it moves **scale onto the
  NODE**, so bare geometry measured 2.0 where the model measures 3.46 and everything downstream
  was tuned around an aircraft 58% of its size; (2) decoded geometry is **INTERLEAVED**, so
  `array[i * itemSize + axis]` reads across neighbouring attributes — use `getX/getY/getZ`, which
  also resolve normalization; (3) it **PADS** attributes (NORMAL often arrives with a dead w),
  and handing the shader a vec4 renders a perfectly-shaped, completely **unlit black
  silhouette**. Also `applyMatrix4` writes back through `setXYZ`, so **de-quantize before baking**.
  `airframeGeometry.ts` does all of this; do not "simplify" it.
- **`mergeGeometries` refuses inputs whose backing arrays differ in type** — `quantize` encodes
  each mesh's UVs however suits that mesh. De-quantize everything to Float32 first and drop
  attributes not present on every input.
- **A model can contain several nodes sharing one name**, and drei's `nodes` map is keyed by
  name — the second silently overwrites the first and the runtime renders *half the aeroplane*.
  Traverse and merge; never trust a name to be unique.
- **The BAKED crowd figure faces +Z** (this entry said the opposite for two phases). The asset
  may be authored −Z-forward, but `personModel.ts` pushes every vertex through `mesh.matrixWorld`
  and this glb carries a half-turn on an ancestor node. A queueing figure needs a **half turn**;
  a walker needs plain `Math.atan2(tangent.x, tangent.z)` with **no** offset. Anything derived
  from "forward" flips with it (the cabin bags sat in front of their owners). A low-angle
  screenshot is **not** sufficient to check: from an elevated angle a person facing away and one
  facing you have the same silhouette. Crop until collars and shirt fronts are legible.
- **Step 5's exploded parts carry leader lines** back to their rest position — one `LineSegments`
  for the whole set, endpoints written in the same `useFrame` that positions the parts, opacity
  faded in with `explodeAmount` (a line between coincident points is a stray pixel). Anything
  changing how a part's position is computed must keep writing both endpoints.

### Assets and the glb pipeline

- **`useFittedModel` scales UNIFORMLY by `Math.min` over the bay axes you supply, so every extra
  axis can only SHRINK the model.** A bay naming all three is not "more constrained", it is a
  silent minimum. Bind the ONE axis you care about (`TERMINAL_BAY` = width, `CONTROL_TOWER_BAY` =
  height, `CLIENT_RECEPTION_BAY` = frontage) or bound every axis deliberately.
- **`useFittedModel` reports the UNROTATED extent.** Bake an authoring rotation into a wrapper
  group and `size.x`/`size.z` are swapped relative to the world — it put the terminal's flight
  screen on the back wall. Swap the axes yourself, or measure after rotating.
- **A model's bounding box is a claim about the FILE, not about the building.** Two passes must
  agree: `scripts/measure-model.mjs` on the shipped asset, and the constant in `airportLayout.ts`
  that the component asserts the runtime fit against in dev. Three assets here had a `Box3`
  poisoned by geometry nobody could see — a backdrop quad, a collision proxy, and (from **our own
  pipeline**) a plan-view cut that left a sliver of a neighbouring building for `join()` to weld
  in, so the box spanned an 81.7-unit gap and the terminal rendered at 47% size. Prefer
  `--keep-mesh <regex>` (selects by NAME before `flatten()`/`join()`) when the pack keeps one
  named mesh per structure.
- **A generated .glb's nominal dimensions are not its shipped ones.** `terminal.glb` is generated
  as 34 x 5 x 16 and measures 35.2 x 7.28 x 21.8 with its roof at y = 3.2 — a band placed at
  `SHELL_HEIGHT / 2` was buried inside the building and rendered nothing, silently. Measure the
  asset. (Its depth is also asymmetric, so anything tracing a footprint should use twice the
  NEARER half.)
- **`compress-glb-assets.mjs` is NOT idempotent — never run it over the whole directory.** A
  second `quantize` pass leaves `measure-model.mjs` unchanged but shifts the RUNTIME `Box3`
  (it re-fitted the terminal to 44.00 x 33.80 x 73.63 and tripped the dev assertion). Use
  `--only <name>` and treat compression as write-once.
- **`scripts/generate-glb-assets.mjs` must never silently clobber a downloaded asset.** Slots
  meant to be filled from outside carry a marker node name (`AERIS_GENERATED_CHECKIN_DESK`, and
  the same guard for the tower); node names live in the uncompressed JSON chunk and survive
  Meshopt. Note `grep -c` on a `.glb` reports nothing useful — use `grep -ac`.
- **Prefer Meshopt over Draco** for anything this repo ships: drei bundles `MeshoptDecoder` with
  no external dependency, while its `DRACOLoader` defaults to a CDN-hosted decoder path.
- **`@gltf-transform/cli` infers output format from the path's extension**, not from the
  subcommand — `gltf-transform meshopt in.glb out.compressed` silently writes JSON glTF plus a
  `.bin` sidecar. Always give the output an explicit `.glb`.
- **`NodeIO` needs `ALL_EXTENSIONS`, not `KHRONOS_EXTENSIONS`, plus a registered
  `meshopt.decoder`** to read anything already compressed — `EXT_meshopt_compression` is a vendor
  extension. Without both, re-normalizing a shipped asset fails with "Missing required extension".
- **`simplify()` STOPS EARLY when the next collapse would exceed `error`** — the `ratio` is a
  request, and missing it is silent. Assert a triangle ceiling (`--max-triangles`) and raise
  `--error` rather than lowering `--ratio`. `flatten()` + `join()` must run BEFORE `simplify()`
  (it cannot collapse an edge spanning two meshes — 449 branch meshes plateaued at 2,813 triangles
  at ANY error until joined). Some assets have a hard floor after that; when decimation is spent,
  instance count is the only lever left.
- **three's `GLTFExporter` works headlessly in Node but calls browser-only `FileReader`.** The
  polyfill must fire **`onloadend`**, not `onload` (an `onload`-only polyfill silently never
  resolves), and `exporter.parse(...)` returns no Promise here — wrap it and `await` with a real
  dependency chain to top-level `await`, or Node exits before the async `Blob.arrayBuffer()`
  resolves.
- **When asserting a model's dimensions in a build script, measure the UNION across every
  primitive** — `join()` merges by material, so a multi-material model ships several primitives
  each covering part of the hull.
- **Sketchfab: check `/v3/models/{uid}` before planning around a model, every time.**
  `isDownloadable: false` means no path to the geometry; `license: "None"` means no rights.
  Even when downloadable, `GET /v3/models/{uid}/download` is auth-gated (401 unauthenticated) and
  there is no fallback — the public page is a JS viewer, so `WebFetch` returns an empty document.
  Needs `SKETCHFAB_API_TOKEN`. `scripts/fetch-sketchfab-model.mjs` wraps the path; its signed S3
  URLs expire in **300 seconds**, so fetch and consume in the same run.
- **Sketchfab asset packs frequently ship an invisible collision proxy** (`alphaMode: BLEND`,
  base colour alpha 0). It renders nothing, is still sorted every frame, and counts toward
  `Box3.setFromObject`. The fetch script strips these; keep that pass rather than special-casing
  node names in an asset-agnostic runtime component.
- **Downloaded assets frequently ship a BACKDROP** — a two-triangle quad far larger than the
  model. The stadium light's spans 10,000 units. Strip structurally (≤2 triangles AND more than
  twice the extent of everything else), not by name, and measure in **world** space: that quad is
  2 units in mesh space and carries its scale on an ancestor node.
- **A Sketchfab/SketchUp export carries its Z-up→Y-up correction on a ROOT NODE**, so a
  geometry-space axis check reports nonsense (a maple plainly 175 units tall measured "longest
  axis = z"). Measure in world space with the full node TRS composed before deciding orientation.
- **A downloaded asset may be UNLIT.** `KHR_materials_unlit` loads as a `MeshBasicMaterial`: it
  ignores every light, takes no shadow, and carries no `roughness`/`metalness`/`envMapIntensity`
  for `useThemedStructureTint` to write — so the building sits outside the day/night system
  entirely. `gltf-transform inspect` reports it under `extensionsUsed`; read that on every
  download. `--strip-unlit` drops the extension *and* its `extensionsUsed` declaration.
- **A scene pack welded into ONE material cannot be part glass and part wall.** A single
  `alphaMode: BLEND` material made the whole terminal see-through, with doubleSided depth-sorting
  chaos on top. `--force-opaque` is the fix; glazing still reads as its painted colour.
- **`--no-join` is for assets whose NODE NAMES are load-bearing at runtime** — `join()` merges by
  material, so the tower's 21 same-material meshes would have become one anonymous mesh with
  nothing addressable to light. (`normalize-person-model --lod` skips join for the same reason:
  it would destroy the per-part roles `personModel.ts` needs for outfit tinting.)
- **A rigged character with no animation clips bakes its BIND pose, usually an A-pose.** Check
  `gltf-transform inspect` for "No animations found". `personModel.ts` poses the arms before
  `updateMatrixWorld` and then checks the **silhouette** (width/height under 0.55), because a
  wrong rotation axis still renders a plausible person from above. Two non-guessable facts about
  that rig: the swing axis is the bone's local **X**, and **both arms take the same sign** (the
  right-side bones carry a mirrored local frame). Solve against the real bone chain.
- **A grounded model changes what "local ground" means.** `DESK_FLOOR_Y = -2.5` compensated for a
  generated shell placed at half its height; the downloaded building is grounded by
  `useFittedModel`, so the same constant sank the desks and the whole queue underground.
- **glTF has no shadow-casting concept**, so `castShadow`/`receiveShadow` do not survive an
  export/reload round trip. Set them after load in a `useEffect` keyed on `scene` — not per
  render, since `useGLTF` returns the same cached `Object3D` for a URL.
- **Painting a part must strip its EMISSIVE map, not just its base colour map** — the maple's
  leaves glowed flat white at night whatever colour the instance asked for. For a per-instance
  tint to land the surface's own contribution must be neutral: white base colour, no base map,
  AND no self-illumination.
- **You cannot cut a hole in a downloaded shell, so an entrance is built in FRONT of the wall,
  never behind it.** A recess is occluded by the opaque wall and z-fights against it. The working
  shape is a flush **unlit** panel a hair proud (`+0.03`) reading as the dark interior, with jambs
  and a lintel standing proud of that. Unlit matters: a standard material turns the doorway into a
  pale patch brighter than the wall.
- **A baked-in asset name is re-lettered with a PANEL, not in place.** `terminal-building.glb`
  carries "AIRPORT" as moulded geometry plus texture. `TerminalSignLights` mounts an opaque dark
  board with lit lettering drawn by `signFace.ts`. Two things that took a render each: the board
  must be **34 wide** (the baked word spans ~29 of the 44-unit facade) and sit at **0.85 of the
  building height**; and it is **not** theme-gated, unlike the marquee, or the wrong word returns.
- **Reusing a canvas face builder brings its HARD-CODED heading with it.** `buildCompanyStatsFace`
  drew the literal `'COMPANY AERODROME'`, so the reception's plaque announced the wrong building —
  invisible to types, tsc and lint, visible only in a rendered frame. It takes a `title` now.
- **A sign small enough to be unreadable is worse than no sign.** Size a canvas-texture panel
  against the distance its focus profile actually views it from, and give it an opaque backing
  board — light lettering on a photographic facade disappears into the wall.

### Textures, materials and lighting

- **A plain 2D-canvas texture IS a sanctioned way to put text in this scene; troika is not.**
  The ban is on the SDF/worker pipeline, not on glyphs. `ctx.fillText` into a `<canvas>` uploaded
  as a `CanvasTexture` is verified working headlessly (`airfieldMarkings.ts`, `departureBoardFace.ts`,
  `signFace.ts`, `companyStatsFace.ts`). Follow their conventions: draw with `sans-serif` rather
  than the HUD webfont (a face that loads after the draw leaves the texture in the fallback with
  nothing to trigger a redraw), memoize on a signature of what it SHOWS rather than the data
  object's identity (the 60 s poll rebuilds that record wholesale), and dispose the old texture —
  ones we create are ours, `useGLTF` originals are shared.
- **A canvas-texture plane's proportions must be DERIVED from the canvas.** The board's canvas
  height is a function of its row-slot count, so a plane sized from a constant aspect stretches
  every glyph when the fleet changes. `buildBoardFace()` returns its `aspect`, its band fractions
  and its window-slot centres, so the drawn rows and the invisible pick planes cannot disagree
  about where row 3 is — which would be silent, since a click still lands on *a* row.
- **A canvas-texture board scrolls by texture OFFSET, never by redrawing** — rebuilding a
  2048-wide face per frame costs more than the rest of the scene, while a frame of scrolling is
  two float writes. Two consequences: anything that must NOT scroll (headers, the range line)
  needs its own canvas and plane, and the strip needs `RepeatWrapping` so the window wraps instead
  of rewinding.
- **A tiled ground texture is exactly as obvious as its CONTRAST and FEATURE SIZE.** Two rules,
  both needed: the tiled map carries **high frequency only** (one feature ≈ one world unit), and
  all large variation moves to a **macro layer sampled in WORLD space** over the single ground
  mesh (here a per-vertex `color` attribute — three floats a vertex, no second texture, no shader
  patch). A repeated **normal** map is far worse than a repeated albedo, because lighting
  amplifies it: drop the coarse octaves from it entirely.
- **An alpha-tested cutout is MINIFIED, and minification averages alpha — thin features silently
  vanish.** Tufts fading to 0.15 alpha at the tip under `alphaTest={0.42}` were placed correctly
  and never rendered a single pixel; nothing throws and the block reports its full count. Use wide
  strokes with a high alpha floor (≥0.7) and a low `alphaTest` (~0.18), and get taper from the
  SHAPE. Suspect this first whenever instanced foliage is "placed but invisible".
- **A NEW theme's first draft will be flat, and it will be the fill.** Both sunrise and
  sunset came back as a single tinted sheet twice before this was believed: warming the key
  AND the ambient AND the hemisphere AND the environment together does not make golden hour,
  it makes a filter. A low sun is a HARD light — warm key, COOL fill (sunrise's ambient is
  `#C6D2E4`, sunset's `#6E6C99`), and the fill cut to roughly half of day's so the key has
  something left to model. The same lesson as the entry below, learned again per theme.
- **`background` is the sky AND the fog, so a saturated sky paints the whole frame.**
  Sunrise's first fog band (near 200 / far 820) over a ground plane reaching 1250 units fogged
  the entire site peach and turned the grass olive — it read as a sepia photograph, not as
  morning. Pushed to 320/1250 the warmth sits at the horizon where it belongs and the airfield
  stays clear. Judge a new theme's fog against the GROUND PLANE's extent, not the site's.
- **A washed-out daylight rig is usually too much FILL, not too little key.** Ambient 0.5 +
  hemisphere 0.9 + environment 2.4 on top of a strong key means every surface receives nearly the
  same energy from every direction and form disappears. Cut the fill; raising exposure makes it worse.
- **Light fixtures read as scattered unless every run shares one cadence.** `AirfieldLighting`
  shares one spacing, one setback and one inset, places every run single-sided, **ROUNDS** the mast
  count rather than flooring it (flooring lands the realised step above the nominal, differently on
  every run), and runs a merge pass dropping any mast within `MAST_MERGE_RADIUS` of one already
  placed. The merge makes the count data-dependent, so the capacity must be in each `<Instances>`
  key. **Lighting ALONG the roads was asked for and then withdrawn** — do not reintroduce it.
- **Three quality knobs are declared and read nowhere**: `floodlightSpots` and
  `airfieldLightRadius` still are; `zonePointLights` was finally wired by the reception alcove's
  two point lights. Check a knob has a consumer before tuning it.
- **drei's `<Text>` (troika) reliably crashes the WebGL context here** (`Context Lost`,
  `gl.getError()` → 37442), with as few as 1–2 instances, unrelated to scene complexity. Real GPU
  browsers are fine; this is the sandboxed verification environment. Watch for that signature
  before concluding a change is broken.
- **drei's `<Environment files>` HDRI path renders this scene PURE WHITE on the software
  renderer** — mean RGB 242, no console error at all. The machinery is kept and wired but
  `COLD_PRESETS` sets `hdriResolution: null` at every tier, because a white canvas is the worst
  failure mode and cannot be verified fixed on anything available here. Flip one tier to `'1k'` to
  try it on a real GPU. **Related trap**: check a probe's actual `evs_cap` from the Poly Haven API,
  not its slug — `kloppenheim_02_puresky` is a bright DAYTIME sky and washed the night airfield out.
- **`@react-three/postprocessing` (3.0.5) + `postprocessing` (6.39.4) throw
  `TypeError: Cannot read properties of null (reading 'alpha')`** on mount with this repo's
  `three@^0.185` / `@react-three/fiber@^9.7`, unmounting the whole `<Canvas>` tree. Reproduced with
  a minimal `<EffectComposer><Bloom/></EffectComposer>`. That package pairing must not come back;
  use three's own composer (see Architecture).

### Backend, Prisma and the environment

- **Prisma 7 config is deliberate, not a mistake** — don't "simplify" it to Prisma 6 defaults.
  No `url` in the `datasource` block (it lives in `prisma.config.ts`'s `DATABASE_URL`);
  `moduleFormat = "cjs"`; output to `src/generated/prisma`; `PrismaService` constructs
  `PrismaClient` with a `@prisma/adapter-pg` driver adapter. These work around real breaking changes.
- **`prisma migrate dev` fails outright here** ("environment is non-interactive", no TTY) — even
  `--create-only` errors if the diff has any destructive-change warning. The working recipe is
  `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script >
  prisma/migrations/<name>/migration.sql`, then `prisma migrate deploy`. **The flags changed in
  Prisma 7**: `--from-url` was REMOVED and `--to-schema-datamodel` is now `--to-schema`; the old
  ones fail with a usage dump, and redirecting that to the migration file yields a **zero-byte
  migration** that `migrate deploy` happily "applies". For a full schema replacement on the local
  disposable DB, `DROP SCHEMA public CASCADE; CREATE SCHEMA public;` first.
- **`prisma migrate diff` writes the @map'd DATABASE values into the SQL while the generated
  client returns the MEMBER name.** `ClientProject @map("Client Project")` means backfill SQL uses
  `'Client Project'` and `GET /projects` returns `"ClientProject"`. Both are right and look wrong
  side by side; the adapter relabels, as it already does for `DataAi` and `aiMl`.
- **`@map(...)` on an enum value only renames its *database* representation** — the JSON string
  the API returns is always the schema member name. Any consumer needing the display string
  (`lib/api/adapters.ts` is canonical) must relabel `DataAi`, `aiMl` and `NeedsUpgrade` explicitly.
- **`.env` is only read by `prisma.config.ts`**, so anything touching `PrismaService`/`PrismaClient`
  outside Nest's bootstrap needs `import 'dotenv/config'` as its **first** line — otherwise it
  fails with a misleading `SASL: ... client password must be a string` rather than a clear
  "DATABASE_URL is undefined". `src/main.ts` and `src/seed/seed.ts` both have it.
- **`tsconfig.build.json` excludes `prisma.config.ts`** — without it tsc's inferred rootDir spans
  the project root and `dist/main.js` lands at `dist/src/main.js`, breaking `start:prod`.
- **The Prisma 7 generated client is `.ts` source whose relative imports already use `.js`
  extensions** (`nodenext` convention), which only resolves when the whole tree is compiled by
  tsc. Never run a script importing it through `ts-node --transpile-only` — it throws
  `Cannot find module './internal/class.js'`. Put one-off scripts under `src/` so `nest build`
  compiles them, and run the `dist/` output with plain `node`.
- **Whenever `Project.status` changes, the same request must insert a `ProjectStatusHistory`
  row.** Prisma cannot enforce it, so a write path that updates `status` without history is a bug,
  not a shortcut. (`AiBatchService` is exempt — it only ever writes `healthScore`/
  `predictedDeliveryDate`. `PATCH /progress` deliberately writes no row: the invariant binds
  STATUS writes, and a row there would fill the timeline with entries saying nothing changed.)
- **`Employee.email`, `Project.code` and `Feature.slug` are `@unique` across ALL rows including
  soft-deleted ones**, with no soft-delete-aware partial index. So `EmployeesService.create`
  **resurrects** a soft-deleted row (clears `deletedAt`, applies the new values, keeps the id)
  rather than failing on a constraint the user cannot see; and server-side code generation dedupes
  against the **full** table — filtering deleted rows out of the collision query 500s on a P2002.
  Any future soft-deletable entity with a natural key needs the same decision made explicitly.
- **A soft-deleted employee stays on every project crew unless the JOIN filters for it.**
  `ProjectEmployee` rows survive on purpose, so `where: { unassignedAt: null }` alone kept departed
  people staffing projects — and team size, skills and experience feed readiness, velocity and
  skill gap, so a project read fully crewed and flyable with nobody on it. Add
  `employee: { deletedAt: null }`. **Any read that joins through a soft-deletable entity needs it.**
- **An unstaffed project derives readiness `ready` unless the empty team is an explicit rule** —
  `deriveSkillGap` short-circuits to `none` when there are no required skills, so a techless,
  teamless project sailed through every gate. The empty-team HOLD is a deliberate policy amendment
  and is what makes "assign employees → project becomes flyable" a mechanism instead of copy.
  Never make it tower-clearable.
- **A create DTO and an update DTO disagree about `null` unless you make them agree.** The roster
  form sends `projectId: null` for "Unassigned"; the update guard accepted null and the create
  guard did not, so adding an employee *without* a project 400'd while *with* one worked — which
  is why it survived three passes of manual testing. Spell out absent / value / explicitly-empty
  in both guards.
- **`velocityScore` was `healthScore` under a second name**, round-tripping through two files
  (`adapters.ts` read `velocityScore: api.healthScore`; the batch wrote
  `healthScore: prediction.velocityScore`). Everything typechecked, every panel showed a plausible
  number, and the product's central promise was quietly false for the life of the feature. When a
  field is renamed as it crosses a layer boundary, check whether the rename describes a real second
  quantity or invents one.
- **Derivations must clamp defensively and never propagate `NaN` into a 3D transform** —
  `healthScore`/`predictedDeliveryDate` are nullable until the first AI batch completes.
- **`company-airport-api/.env` sets `PORT=3001`** and `main.ts` imports `dotenv/config` on line 1,
  so the backend binds 3001 regardless of launch order; `company-airport/.env.local`'s
  `API_BASE_URL=http://localhost:3001` is the other half. Without it Nest takes 3000, collides with
  `next dev`, which lands on 3001, and the frontend's server-side `fetch()` loops back onto
  **itself** — reading exactly like a backend bug: `responded 404` from `fetchJson` with
  `GET /technologies 404` in the *Next* log. Diagnose with `ss -ltnp | grep -E ':3000|:3001'`,
  `kill -9` the real PID (detached `next-server` children often survive a plain kill), and start
  the backend first.
- **Do not run `nest build` while `nest start --watch` is running** — the build rewrites `dist/`
  under the watcher, which dies with a `requireStack` error and the port goes quiet. Also,
  `--watch` can leave two instances racing a port after rapid saves (`successfully started`
  immediately followed by `EADDRINUSE`); don't assume the survivor runs your latest edit.
- **Do not run `npm run build` while `next dev` is serving** — the production build rewrites
  `.next` under the dev server, which then answers its own chunk requests with **500 and an empty
  body**. The page still returns 200 and the HUD still renders; the only visible difference is that
  `<canvas>` is never created and every count reads 0, which looks like a data-layer failure or a
  WebGL crash and is neither. The failing chunk name appears only in the browser network log.
  `rm -rf .next` and relaunch.
- **Tailwind v4's automatic source detection walks the world in this repo** — `company-airport`
  has no `.git`, so the scanner ignores `.gitignore` and crawled the ~350 MB `.next` tree (~78 s a
  pass), long enough for Turbopack to SIGKILL the postcss loader and fail the production build with
  `Node.js subprocess crashed while evaluating loaders [postcss]`. `globals.css` pins sources
  (`@import "tailwindcss" source(none)` + `@source` for `app`/`components`/`lib` — 122 ms). **Any
  new directory carrying class names must be added to that `@source` list.**
- **`AERIS/` is the git repo, and `company-airport` is NOT tracked by it** — the index holds an
  orphaned gitlink (mode `160000`) with no `.gitmodules` and no nested `.git`. So `git status`
  reports nothing for the whole frontend and `git add company-airport/...` fails with "is in
  submodule". Fixing it (`git rm --cached` + re-add, or re-register as a real submodule) is a
  repo-structure decision — do not do it silently as part of another task. The nested
  `company-airport/CLAUDE.md` and `AGENTS.md` are auto-regenerated by Next.js tooling; leave them.
- **`company-airport-ai/.venv` was created with
  `python3 -m venv --system-site-packages --without-pip .venv`** because ensurepip is not installed
  and there is no sudo. A plain `python3 -m venv` fails the same way; reuse the workaround.
- `company-airport/app/(experience)/` is a route group (maps to `/`); the root `app/page.tsx` was
  deliberately deleted in favour of it.
- **A future CI check should assert every `part_*` GLTF node has the required `extras`**
  (`explodeDir`, `explodeDistance`, `techSlotId` matching a valid `TechCategory`) — drift here
  fails silently rather than throwing.
- **`sed`/`cp` surgery on a nested object literal drops the opening line silently.** An Edit whose
  `old_string` began below `heroStand: { id: 'heroStand',` deleted those lines and the reported
  error landed 45 lines further down. tsc blames where the structure finally breaks. When editing
  inside `AIRPORT_ZONES`, keep the zone's opening line inside the matched text.

### Headless verification and dev-server operations

- **Verify scene changes by SCREENSHOT, not by reasoning about the code.** Every significant bug
  in Phase 13 — a culled fleet, half an aeroplane, unlit black silhouettes, a camera framing the
  back of a hangar — typechecked, linted, threw nothing, and was visible only in a rendered frame.
- **A geometry claim should be checked in node, not a browser.** `verify:routes` imports the real
  layout modules under node's native type stripping (`scripts/verify/_resolve-hook.mjs` resolves
  `@/` and stubs `@/store`) and asserts in milliseconds. Two notes: strip-only mode **rejects
  TypeScript `enum`s**, so the stub uses a frozen object; and `tsconfig.json` excludes
  `scripts/verify` because those files import with explicit `.ts` extensions.
- **The headless settle probe is `[data-transitioning]` on the root shell.** Wait for it to
  APPEAR (the opening cinematic starting) and then to disappear — a check run immediately after
  `goto` passes spuriously. Current hooks: `data-portfolio-filter`, `data-rail-item`,
  `data-panel-tab`, `data-timeline-flight`, `data-project-panel` / `data-board-project-panel`,
  `data-camera`, `data-takeoff`, `data-takeoff-blocked`, `data-play-story`, `data-story-beat` /
  `-skip` / `-exit` / `-shield`, `data-assign-employee` / `data-assign-confirm`,
  `data-departure-state`, `data-flight-status`, `data-progress-pct`, `data-progress-input` /
  `data-set-progress`, `data-test-flight` / `data-test-flight-result`, `data-delivery-banner` /
  `data-confirm-delivery`, `data-lifecycle-stage`, `data-tower-stat` / `-value` /
  `="lifecycle-*"`, `data-tower-tab`, `data-tower-project`, `data-unstaffed-project`,
  `data-clearance-banner`, `data-assignment-required`.
  **`data-departure-state` is what makes an arrival checkable at all** — departure progress never
  enters the store, so before it a driver could only guess a number of seconds.
- **Verify HUD changes without waiting for the camera.** Panels render off `sceneStep`, which
  `goToStep` sets synchronously; only the tween is slow. Wait for the opening cinematic ONCE (it is
  unavoidable — nav is `disabled` while it runs and a click on a disabled button is silently
  dropped, which looks exactly like a broken driver), then navigate through affordances that are
  never disabled. Prefer `el.click()` inside `page.evaluate` over `locator.click()`, whose
  actionability auto-waits hang on this canvas app.
- **Step 6 has no DOM row hook** — the rows are painted on the 3D board. Pick one by clicking the
  CANVAS and watching for `[data-board-project-panel]`: scan a few points down the band, with
  `mouse.down()` and `mouse.up()` at the SAME point so `PanControls`' drag threshold is never
  crossed. Do not hand-compute the row's screen position from the keyframe.
- **A headless check that reads the DOM once, straight after a write, races the React commit.**
  The write goes to the API and returns through `refreshStore()`, so the DOM is eventually
  consistent: poll for the expected value with a timeout. The tell is a failure whose own detail
  string contradicts it.
- **A story beat with no camera move is nearly invisible to a polling driver.** `goToStep`
  early-returns when the step is unchanged, so two consecutive beats on the same mode produce no
  transition to wait on and the dwell starts immediately (~700 ms under `?storyDwell=0.1`). Size
  the poll interval against the SHORTEST scaled dwell, not against the transition time.
- **Keep Playwright's `deviceScaleFactor` at 1, and give every transition a multi-minute
  timeout.** The stall is about frame time, not pixels: at ~1 fps GSAP's `lagSmoothing` advances
  only ~33 ms of tween per frame, so a 2.6 s transition needs ~80 frames (measured: 121 s at
  1100x700 and 124 s at 1280x800 under load ~9 — shrinking the viewport does nothing).
  `isTransitioning` stays true throughout and every nav control renders `disabled`, which looks
  exactly like an unwired HUD.
- **This machine renders at ~0.7–1.0 fps headless**, so any animation shorter than a few seconds
  gets one or two frames and CANNOT be verified from screenshots. Shots taken closer together than
  a frame time return the SAME image (five shots 450 ms apart were byte-identical, which reads as a
  frozen scene and was not one). Crop the scene region and count differing pixels — expect ~1%
  between frames a second apart — and measure the real rate with a `requestAnimationFrame` counter
  first. **A screenshot a few seconds after a transition settles can also be fully BLACK and mean
  nothing**; re-shoot with a 30 s dwell before treating a blank frame as a regression.
- **A person is ~12 screen pixels at the Fleet camera, and "not visible" is not "not rendered".**
  Four rounds of screenshots concluded the apron crowd was broken; a probe reading the instances'
  own transforms showed correct positions, and scaling them 5x made them unmistakable. Crop at
  NATIVE resolution before believing an absence (LANCZOS upscaling plus a brightness lift buries
  small dark geometry), and read the object's own position/scale from the running app rather than
  inferring from the frame.
- **When a scene claim cannot be settled from screenshots, make the app say it.** A temporary
  `console.log` in the `useFrame` loop, counting how many poses reported `atStation` each second,
  answered in one run what four rounds of crops could not. Playwright already captures console
  output — reach for this before a fifth screenshot.
- **Editing any file while a driver is mid-run restarts what it is measuring.** Fast Refresh
  remounts the tree and the opening cinematic replays — two minutes lost per edit, and a story run
  invalidated. Batch edits between runs. Editing `airportLayout.ts` is the worst case.
- **`next dev` writes its errors to the terminal that launched it.** If a server was already
  running, `curl -s localhost:3000/ | grep -oE "Error: [^<\"]{0,200}"` extracts the message from
  the error page — enough to tell a layout-invariant throw from a syntax error. For server-side
  `console.log`, relaunch with `npm run dev > some.log 2>&1`.
- **Playwright orphans compound the problem** — each holds a software-rendered WebGL context.
  Clean with `pkill -f 'ms-playwrigh[t]'` and check `uptime`; settle time tracks system load
  closely. **`pkill -f "node script.mjs"` kills its own shell** (`-f` matches the compound
  command's own line) — always use the bracket trick.
- This machine has no `chromium-cli`; browser verification needs `npx playwright install chromium`
  (one-time, to `~/.cache/ms-playwright`). Node's ESM resolver will not find the npx-cached package
  via `NODE_PATH` — add `playwright` as a real devDependency (it now is) or run the driver from
  inside the npx cache dir.

## Conventions

- Commit messages reference the Roadmap phase they implement, e.g. "Phase 3: airport-open
  sequence + terminal crowd instancing".
- Verify scene changes by screenshot; verify geometry claims in node; verify data claims against
  the live database. `/verify-repo` proves the code compiles and nothing more.
- When a phase's scope changes or completes, update the Roadmap index above — there is no separate
  architecture doc to keep in sync. Add new gotchas to the matching subsection rather than to the
  end, and keep entries to the rule plus the minimum detail that identifies it.
- Architectural detail lives in the Architecture section of this same file. Don't split it back
  out into an `ARCHITECTURE.md`.
