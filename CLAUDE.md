# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. It is the **only** planning/architecture doc for this repo — there is no separate `ARCHITECTURE.md`; all architectural detail lives inline below and should be kept current here, not split into another file.

## What this is

Company Airport is a functional enterprise application — employee directory, project tracking, tech-stack governance, delivery analytics — delivered as a 3D WebGL experience instead of conventional dashboards. Users navigate a single seamless 3D scene (an airport) through 9 fixed steps; every visual is *derived* from real project/employee/technology data, never hand-authored per business meaning.

## Repository structure

Three independent sibling projects under `AERIS/` — no shared package manager or workspace tooling. Each has its own dependencies and must be entered (`cd`) separately before running its commands.

- `company-airport` — Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4 frontend. React Three Fiber / Three.js / drei for the 3D scene, GSAP for camera tweening, Zustand for state.
- `company-airport-api` — NestJS + Prisma 7 + PostgreSQL backend.
- `company-airport-ai` — Python FastAPI microservice for deterministic velocity/recommendation scoring.

```
AERIS/
├── CLAUDE.md
├── company-airport/
│   ├── app/(experience)/            # route group hosting the 3D experience (maps to `/`)
│   ├── components/
│   │   ├── scene/                   # Airport (ground), Airfield (runway/taxiways/aprons), AirfieldLighting,
│   │   │                            #   Terminal + CheckInDesks, ControlTower, DepartureBoardStructure,
│   │   │                            #   FuelFarm, UpgradeHangar, JetBridges,
│   │   │                            #   EmployeeCrowd + QueueBarriers (the check-in queue),
│   │   │                            #   StadiumLights, RoofTrim, Trees,
│   │   │                            #   AircraftInstances, ExplodedAircraft,
│   │   │                            #   ClientAirport (the delivery destination),
│   │   │                            #   ClientReception (the client's building, SW corner),
│   │   │                            #   CompanyStatsBoard, PortfolioDestinations
│   │   ├── experience/              # 'use client' root + ssr:false Canvas wrapper: ExperienceRoot, SceneCanvas,
│   │   │                            #   CameraDirector, PanControls, ExposureSync, ShadowFocus
│   │   ├── hud/                     # the dashboard shell: TopFilterBar, NavRail, RightPanel (+ sections/*),
│   │   │                            #   FlightTimeline, CameraCluster, StoryCaption; plus CheckInPanel,
│   │   │                            #   DashboardPanel, FeatureLibraryPanel, ProjectForm, EmployeeForm,
│   │   │                            #   ClearanceBanner, QualityControl, PerfOverlay
│   │   └── ui/                      # shared primitives (components/ui/ops/*: Panel, Tabs, Icon,
│   │                                #   Primitives, SceneCallout/SceneMiniCard/ScenePartLabel)
│   ├── store/                       # Zustand slices: scene, selection, data, uiOverlay, instancing,
│   │                                #   quality, story
│   ├── lib/three/                   # airportLayout.ts (THE master plan — read this first), gateLayout,
│   │                                #   airfieldMarkings, airframeGeometry, personModel, fittedModel,
│   │                                #   aircraftLayout, cameraKeyframes, departureLayout,
│   │                                #   explodedAircraftLayout, checkInLayout, palette, sceneTheme,
│   │                                #   dragGesture
│   ├── lib/{api,gsap,hud}/          # typed NestJS API client + adapters, GSAP timeline factories, HUD helpers
│   ├── types/                       # shared TS interfaces (still Flight-named — see Data model below)
│   ├── scripts/                     # generate-glb-assets, compress-glb-assets, normalize-aircraft-model,
│   │                                #   normalize-person-model, normalize-stadium-light,
│   │                                #   fetch-sketchfab-model
│   └── public/models/               # .glb assets, Meshopt-compressed (see CREDITS.md for third-party ones)
├── company-airport-api/
│   ├── src/{employees,projects,technologies,analytics}/   # feature modules (Roadmap Phase 8, done)
│   ├── src/ai-integration/          # AiClientService, scheduled batch job to FastAPI
│   ├── src/prisma/                  # PrismaService
│   └── prisma/schema.prisma         # authoritative real-domain schema
└── company-airport-ai/
    └── app/{routers,models,services}/   # predict_velocity.py, recommendations.py, pydantic schemas, deterministic scoring
```

## Architecture

### Layer boundaries

Three cleanly separated layers, each with one owner and one job:

| Layer | Owns | Never does |
|---|---|---|
| **React DOM (HUD overlays)** | All text, panels, buttons, forms — Department/Team/Role/Skills cards, flight detail panels, departure board, refuel UI. Rendered as `position:absolute` siblings over the `<Canvas>`, not inside WebGL. | Touch Three.js objects directly. Reads/writes only through Zustand actions/selectors. |
| **R3F/Three.js "roster"** | The scene graph: airport geometry, instanced employees/aircraft, the single exploded aircraft, camera object, materials/lighting. `useFrame` is the only place per-frame imperative mutation happens. | Own business data or make network calls. Reads Zustand selectors for *what* to render; GSAP for *how* to tween the camera. |
| **NestJS backend** | Source of truth for Employee/Project/Technology data in PostgreSQL, status derivation, the one internal caller of the Python AI service. | Know anything about 3D — it serves plain JSON. |

Zustand is the **only** bridge between DOM and R3F (`subscribeWithSelector` + slice pattern so R3F can subscribe without forcing React re-renders) — don't reach into Three.js objects from React components outside that pattern. GSAP is the **only** owner of camera/scene tween sequencing, imperatively driving a plain JS proxy object that `useFrame` applies to the real `THREE.PerspectiveCamera` — GSAP never touches a `THREE.Object3D` directly except through that one camera-rig proxy. One deliberate exception: continuous per-frame scalars (explode amount, instance walk-phase) stay local to the R3F/GSAP layer and are *not* written to Zustand every frame — only discrete, UI-relevant state (which step, which project/employee is selected, exploded-view on/off) crosses the bridge, to avoid re-render storms.

### Data model

**The database schema is real-domain, not airport-metaphor.** `company-airport-api/prisma/schema.prisma` is the single source of truth and contains no airport/aircraft/passenger/runway/gate/fuel vocabulary. `Flight` is `Project`; `techSlotId`/`parkingSlotPosition`/`gate`/`aircraftType`/`assignedLaneIndex` do not exist as columns anywhere — they are a frontend/3D presentation concern only (deterministic hash-from-`id` placement, `PART_SLOT_BY_TECH_CATEGORY` convention), computed client-side and never persisted. Don't reintroduce visualization vocabulary into the backend schema. The frontend's own `types/` still use `Flight`-style airport-metaphor names — Phase 8 ("Backend & DB Integration", see Roadmap, now ✅) reconciles the two via `company-airport/lib/api/adapters.ts` rather than renaming the frontend types themselves, so `Flight`/`FlightStatus`/etc. remain the correct vocabulary to use in scene/HUD code.

```prisma
enum Department { Engineering Product Design DataAi @map("Data/AI") Operations Sales Executive }
enum Priority { Low Medium High Critical }
enum ProjectStatus { Planning OnTrack AtRisk Delayed Active Delivered }
enum ProjectType { ClientProject @map("Client Project") CompanyProduct @map("Company Product") }
enum TechCategory { frontend backend database infrastructure aiMl @map("ai-ml") devops security }
enum TechLifecycleState { Supported Deprecated }
enum ModernizationReadiness { Ready NeedsUpgrade @map("Needs Upgrade") }
enum RecommendationStatus { Pending Accepted Rejected Superseded }

model Employee {
  id, name, email (unique), avatarUrl?, department, team, role, skills[]
  experienceYears: Int
  isAvailableForAssignment: Boolean        // real staffing concept — replaces the old "readyToBoard" HUD toggle
  deletedAt: DateTime?                     // soft-delete; never hard-deleted
  projectAssignments -> ProjectEmployee[]
  managedProjects    -> Project[] (as ProjectManager)
  statusChangesMade  -> ProjectStatusHistory[]
}

model BusinessCapability {                 // the business/product area a Project serves — replaces "destination city"
  id, name, slug (unique), description?
  projects -> Project[]
}

model Project {                            // was "Flight"
  id, code (unique), name, description?
  projectType: ProjectType?                // Client Project | Company Product; nullable = Unclassified
  status: ProjectStatus                    // current value, denormalized for fast filtering
  priority: Priority
  startDate, targetDate: DateTime
  actualDeliveryDate?: DateTime            // set once delivered
  predictedDeliveryDate?: DateTime         // AI-SERVICE-DERIVED (was `eta`)
  completionPct: Float @default(0)         // STORED — 0..100
  healthScore: Float @default(1)           // STORED, AI-SERVICE-DERIVED — "takeoff speed" is computed from this on read, NEVER persisted
  businessCriticalityRating: Int           // 1..5
  projectManagerId?: Employee, businessCapabilityId?: BusinessCapability
  deletedAt: DateTime?                     // soft-delete
  technologies -> ProjectTechnology[], teamEmployees -> ProjectEmployee[], statusHistory -> ProjectStatusHistory[]
}

model ProjectStatusHistory {               // append-only — every status transition, never overwritten in place
  id, projectId, status: ProjectStatus, note?, changedAt: DateTime @default(now()), changedById?: Employee
}

model Technology {                         // one row per (name, version) — version lives ONLY here, never duplicated onto Project
  id, name, version, category: TechCategory, logoUrl?
  isModern: Boolean, modernizationScore: Float        // AI-SERVICE-DERIVED
  healthPct, securityRating, reliabilityScore: Float
  lifecycleState: TechLifecycleState, modernizationReadiness: ModernizationReadiness
  deletedAt: DateTime?
  @@unique([name, version])
}

model TechnologyRecommendation {           // retains BOTH sides as real FKs — no bare `recommendedReplacementId` string
  id, currentTechnologyId -> Technology, recommendedTechnologyId -> Technology
  rationale?, confidenceScore?: Float, status: RecommendationStatus @default(Pending)
}

model ProjectTechnology { projectId, technologyId, createdAt }        // join: many technologies per project
model ProjectEmployee   { projectId, employeeId, assignedAt, unassignedAt?, roleOnProject? }  // join: many employees per project

model MetricDefinition { id, key (unique), displayName, unit?, description?, isActive }
model MetricValue { id, metricDefinitionId, recordedAt: DateTime, value: Float, dimension?: Json }  // time-series fact table
```

Full field list/indexes: `company-airport-api/prisma/schema.prisma` directly. Key invariants: `status` is a stored current value plus a full `ProjectStatusHistory` audit trail — never overwrite it without also inserting a history row (Prisma has no declarative way to enforce this, it's a service-layer invariant). `predictedDeliveryDate`/`healthScore` are the two fields genuinely owned by the Python AI service and cached back onto the row so the frontend never calls it directly. `completionPct`/`healthScore` are stored, but any "speed" visualization is derived at read time, never persisted. All core entities (`Employee`/`Project`/`Technology`) are soft-deleted (`deletedAt`) so join/history/recommendation rows are never destroyed by a cascade.

### State machine (10 camera modes)

A single Zustand `SceneStep` enum drives everything; it is a **finite state machine with
non-linear jumps** (4 → 8 directly), not a linear scroll timeline.

**Phase 28 changed what it IS, not how it works.** These were the nine steps of a guided
storyboard, advanced by a numbered strip of buttons. The navigation UX is now a single
always-on dashboard (see *HUD shell* below), and the enum survives underneath as the
**camera/interaction mode machine** — `CameraDirector`, `CAMERA_KEYFRAMES`,
`STEP_FOCUS_ZONE`, `ShadowFocus`, the departure sequence, the tow logic and
`DEINSTANCED_STEPS` all still key on it and are untouched. What changed is who calls
`goToStep`. It now has **three** drivers, all funnelling through that one action:

1. **The nav rail** — six of the ten modes are rail destinations (Overview, Fleet, Crew,
   Departures, Portfolio, Dashboard).
2. **Selection** — picking an aircraft, a board row or a timeline track enters
   `SelectFlight`; the right panel's actions reach `FlightBreakdown`, `Optimization` and
   `TakeoffDestination`. Those four are *contextual*: they have no rail entry because they
   have no meaning without a selected project, and the rail highlights **Fleet** while the
   viewer is in one.
3. **The story sequencer** (`StoryDirector`) — a timed script of modes.

Every mode is still reachable, so no keyframe is dead.

```ts
enum SceneStep {
  OpenAirport, CheckIn, OurFlights, SelectFlight, FlightBreakdown,
  DepartureBoard, ControlTower, RefuelUpgrade, TakeoffDestination,
}
```

Every step is anchored to a **zone** in `lib/three/airportLayout.ts`. Camera targets are
derived from `zone.centre + zone.approach`, never hand-typed world coordinates — that is
what keeps the nine steps in agreement with the layout when the layout moves.

| Step | Zone | Data shown | 3D mechanic |
|---|---|---|---|
| 1. Open Airport | — (`OVERVIEW_POSE`, framed on `CONTENT_BOUNDS`) | — | Cinematic low-oblique establishing shot over the whole site |
| 2. Check-In | `checkIn` | Employee cards (Dept/Team/Role/Skills) | Instanced crowd — one baked character per employee — QUEUEING behind rope barriers at the desks, the line stepping forward in lockstep |
| 3. Our Flights | `gateApron` | Painted gate numbers; a standing label card per aircraft | Instanced fleet parked at NUMBERED gates on a painted apron (lead-ins, taxilane, staging boxes, and the "Create new project" legend — one canvas texture); labels STAND by default up to the tier's `labelBudget` and hover promotes one to the full callout; the padded grid's spare slot is the glowing "+" CREATE gate (click → `ProjectForm`); a created project's aircraft taxis in live; camera distance fitted to the fleet size |
| 4. Select Flight | `heroStand` | Start/Target Date, Progress, Priority | Selected aircraft de-instanced, scaled by `HERO_SCALE`, and **towed** from its gate to the isolated hero stand |
| 5. Flight Breakdown | `heroStand` | Tech-to-part labels | GSAP-tweened `explodeAmount`; camera orbits the hero stand |
| 6. Departure Board | `departureBoard` | Project, status, progress, gate, predicted — **on the board itself** | The physical board IS the interface: a canvas-texture face carries the live rows, each row is clickable, and picking one selects the project (highlighting its parked aircraft) and opens the right panel **without leaving the mode** |
| 7. Control Tower | `controlTower` | 2D analytics dashboard | Canvas opacity crossfade to DOM dashboard (canvas stays mounted) |
| 8. Optimization | `servicePad` | Team, velocity concerns, capability coverage | Aircraft taxis to the service stand in front of the upgrade hangar; part highlight on hover |
| 9. Takeoff & Destination | — (follows the aircraft, ends at `CLIENT_AIRPORT`) | — | **The delivery run.** Push back, taxi to Alpha, backtrack north to the threshold of the assigned runway (1 from a gate, 2 from the service pad), roll south past the whole airport, climb, cruise, descend, **land at the client's airport**, roll out and taxi onto their stand, where the client comes out to receive it; chase camera easing into the arrival shot from just before touchdown. A project already delivered opens standing there instead of re-flying |

`STEP_FOCUS_ZONE` in `lib/three/cameraKeyframes.ts` is the shared step→zone map; it also
drives the zone-fitted shadow camera in `components/experience/ShadowFocus.tsx`.

`goToStep()` is the only entry point; `CameraDirector` (one R3F component) reacts to `sceneStep` changes by building/interrupting a GSAP timeline over a plain proxy object, applied to the real camera inside `useFrame`. Non-adjacent jumps (e.g. 2→8) auto-route through a shared elevated "overview" via-point rather than requiring N² bespoke paths.

### HUD shell (the ops dashboard)

One always-on layout over the canvas, mounted by `ExperienceRoot`. Five regions:

| Region | Component | Carries |
|---|---|---|
| Top bar | `TopFilterBar` | Six single-active portfolio filter chips with live counts, the Tour button, the day/night switch. Nothing else — no search, bell or avatar, because none of them would do anything |
| Left rail | `NavRail` (62px) | Six camera-mode destinations, New project, Features, Reports (real CSV downloads via `app/api/export/[name]`), Settings (scene layers + `QualityControl`), and Recenter |
| Right panel | `RightPanel` (340px) | Open **iff a project is selected** — visibility is derived from `selectedFlightId`, never stored. Five tabs from `components/hud/sections/*`: Overview, Team, Technology, Timeline, Metrics |
| Bottom strip | `FlightTimeline` | One track per visible project, aircraft marker at `progressPct`, status legend. Click selects |
| Bottom-right | `CameraCluster` | Airport clock, zoom, 3D/2D |

`CheckInPanel` keeps a column of its own beside the rail: it is about people rather than a
project, so it is not a tab on the project panel. `DashboardPanel` stays always-mounted for
the step-7 opacity crossfade, and the right panel and timeline hide on `dashboardVisible`.

**The filter is single-active and visibility-only.** `lib/hud/projectFilter.ts` owns the
semantics; the three status buckets partition the fleet so their counts sum to All. It is
applied at render time, downstream of stand allocation — see the Gotchas.

### Storytelling mode

Two cinematics, both **sequencers over the existing FSM** rather than new camera machinery.
`store/storySlice.ts` holds only what the DOM reacts to (mode, beat index, subject id,
return step); `components/experience/StoryDirector.tsx` owns the timing — go to the beat's
mode, wait for `isTransitioning` to clear, dwell, advance. `lib/hud/storyScript.ts` is the
single owner of narrative content, and every caption is a **function of the live store**, so
the tour narrates the portfolio that exists. `?storyDwell=` scales dwell times for headless
verification.

- **Tour** (top bar): overview → crew → fleet → departures → tower → portfolio.
- **Project story** (right panel): intro → breakdown → crew/velocity → departure.

**Readiness decides the project script at BUILD time, and this must not be "fixed" into a
fake takeoff later.** A `hold` project's story omits the departure beat entirely and ends on
its stand with the real hold reasons — a grounded aircraft sent to the takeoff mode gives a
chase shot of an empty runway. A `review` project keeps the beat and stops at the
hold-short, exactly as `departureCeiling()` dictates, with a real "Review in tower" action.

While a story plays, a full-screen shield sits above **everything including the
always-mounted dashboard** and any pointer-down on it exits; only the caption's own controls
sit above the shield. Escape exits too.

### 3D mechanics

- **The site plan is the authority on placement, and it is a PLAN drawing.** `layout.png`
  arranges the airport as: Terminal, Tower and Departure Board adjacent in a ROW across the
  top; the gate apron ("group of flights") as a block below them on the left; the hero stand
  ("single flight") as a round pad between that apron and the runways; the company's own
  operations bottom-left; and the two runways as a VERTICAL parallel pair down the right.
  The scene is built to it literally. The plan's own captions stay ON the plan: floating
  labels over the buildings were tried and removed at the user's request — the arrangement
  has to read from the geometry, and the HUD already names whatever is selected.
- **Two runways, two delivery streams, running NORTH-SOUTH along Z.** `RUNWAYS` holds
  `RUNWAY_1` (primary, 260 x 5 at x = 100, designators 18R/36L) and `RUNWAY_2` (secondary at
  x = 122, staggered to z ∈ [−145, 100], 18L/36R); `RUNWAY` is a back-compat alias for the
  primary and every consumer that predates the pair genuinely means it. `RunwaySpec` names
  its fields `centreX`/`minZ`/`maxZ` deliberately, so anything written against the old
  east-west model fails to COMPILE rather than silently drawing a runway across the aprons. `RUNWAY_WAYPOINTS` derives each runway's hold
  short / threshold / rotate / departure end. `runwayFor(origin)` in `departureLayout.ts` is
  the ONE place that decides which is used — gate departures (the standard delivery stream,
  and everything the portfolio simulates) take runway 1, service-pad departures (the
  Optimization stream) take runway 2. Departures roll SOUTH, entering at the northern
  threshold, so the whole take-off roll passes the aprons and continues on toward the
  client. Both `ExplodedAircraft` and `CameraDirector` derive it
  from the same state, for the same reason `departureCeiling` and `resolveDepartureStart`
  are shared: two consumers of one route need one answer, or the chase films empty concrete.
- **Two routes to two different truths, and both must stay.** `getDepartureRoute` flies to
  `getDestinationPosition()`, whose DISTANCE encodes the project's completion — that is the
  portfolio view's entire language, where every project is in the air at once, each as far
  along its route as it is along its delivery, and a project at 30% must never be seen
  landing. `getDeliveryRoute` is the step-9 cinematic: this project, flown the whole way to
  the customer and handed over, ending on the client's stand. Step 9 has always flown its
  route to completion regardless of the project's percentage; what changed is that the end
  of it is a real place. Do not "unify" these — collapsing them either makes the portfolio
  lie or makes the delivery never arrive.
- **The client's airport is an Envelope and constants, NOT a Zone.** A Zone carries a camera
  approach and a clearance ring and it feeds `CONTENT_BOUNDS`, which the establishing shot
  and the portfolio framing are both fitted to; promoting `CLIENT_AIRPORT` would drag the
  overview 150+ units west to frame a site it is not about, and churn every exhaustive
  `Record<ZoneId, …>`. `WORKS_AREA` is the established precedent. `terrainSurface.ts` gained
  a second level zone for it so the strip is not laid over procedural relief.
- **The delivery is a discrete EVENT, and that is what the story waits on.** The instance
  state union runs `parked → taxiing → holding → airborne → landing → arrived → delivered`;
  `'arrived'` fires `markFlightArrived`, and `'delivered'` follows a short hand-over dwell
  during which the client party walks out. Progress itself stays a per-frame local scalar
  (the architecture rule), so these states are the only thing that crosses the bridge — and
  they are what let `StoryBeat.until` end a beat on the arrival instead of guessing a dwell,
  and what `data-departure-state` publishes for the headless driver.
- **Click-to-focus frames an object from its MEASURED bounds, through the one camera
  controller.** `store.focus` + `focusKey` (in `sceneSlice`, because it is camera state and
  must clear atomically with a step change) feed `CameraDirector`, which branches
  `computeFocusTarget(...)` against `resolveCameraTarget(...)` and tweens the result with the
  same `tweenCameraTo` every authored keyframe uses. Viewer zoom/pan/orbit still compose on
  top, because focus writes the base proxy and never those offsets. Three things are
  load-bearing: the effect depends on the SCALAR `focusKey`, never the focus object (the
  hydrate-poll identity trap); the step-5 orbit and step-9 chase per-frame proxy overwrites
  are gated on `!focus` or they stomp the pose the frame after the tween lands; and a long
  focus routes through the overview via-point on TRAVEL distance, since a focus does not
  change `sceneStep` and the step-distance test would read zero.
- **`worldBoundsOf` is a manual walk, NOT `Box3.setFromObject`.** three's version includes
  invisible objects, and for an `InstancedMesh` it uses a bounding box it computes once and
  never invalidates — the same stale cache that forces `frustumCulled={false}` on every
  `<Instances>` here, because drei writes instance matrices in `useFrame`, i.e. after the
  cache is filled. A bounds walk built on it silently returns a box at the world origin.
  `scripts/verify/focus.ts` carries that exact regression test.
- **The focus fit projects the subject's corners onto the camera basis** — width against the
  HORIZONTAL fov, height against the vertical, plus the half-depth toward the camera. The
  naive `maxDimension * multiplier` is wrong twice: it over-pulls by the aspect ratio (the
  documented gotcha), and it is direction-blind — runway 1 is 260 long but subtends ~39 units
  of screen height down its own axis, with ~122 of depth. Profiles live in
  `FOCUS_PROFILES` as an exhaustive `Record<FocusKind, FocusProfile>` so the compiler
  enumerates every kind when one is added.
- **The master plan**: `lib/three/airportLayout.ts` owns every world coordinate — zones, their clearance rings, the runway/taxiway/service-road geometry, the site bounds and the overview pose. Read it before touching anything positional. Nothing else should hard-code a world coordinate; the twelve files that used to are what let the terminal end up 3 units from the fleet.
- **Camera transitions**: `CAMERA_KEYFRAMES: Record<SceneStep, CameraTarget>` is derived from the zones rather than hand-typed. `resolveCameraTarget(step, selectedFlight, fleetSize)` handles the two dynamic cases: step 3's distance is fitted to the actual apron size so "our flights" reads the same at four projects or twenty, and step 9 lands where the per-frame chase picks up. GSAP tweens a plain proxy; `useFrame` applies it; `isTransitioning`/`transitionProgress` live in Zustand so the HUD can disable nav during a move. Interrupting a transition kills the in-flight timeline and starts from the camera's current interpolated position. Jumps of more than one step route through `OVERVIEW_POSE` via `tweenCameraVia` — across a 336-unit site a straight line either clips the terminal or reads as a teleport.
- **Viewer controls**: three composable offsets on top of whatever pose the step produced — `zoom` (a multiplier, 0.25..8), `pan` (ground-plane translation, ±160) and `orbit` (`{yaw, pitch}` offsets). All three are applied at the END of `CameraDirector`'s `useFrame`, never tweened into the GSAP proxy, so the tween can't fight the user's input; and all three are eased toward their store values rather than applied raw, so a wheel notch glides. `CameraDirector` rebuilds the eye vector in spherical space, which makes orbit and zoom one composed move; with a neutral orbit it round-trips exactly to the old behaviour. `PanControls` owns input only: left-drag pans by raycasting the ground plane, right-drag (or shift+left) orbits, pinch zooms. `goToStep` resets all three.
- **Lighting**: one shadow-casting directional light whose target, position and frustum follow the active zone (`ShadowFocus`) — a single fixed frustum cannot hold usable shadow resolution across the site. `AirfieldLighting` adds instanced light masts with emissive heads plus additive ground light pools (two draw calls for the whole airfield), and one real point light per zone. Fixtures and illumination are separate on purpose: forty dynamic lights would cost more than the rest of the scene.
- **Exploded view (step 5)**: the tech parts are procedural meshes placed from `lib/three/explodedAircraftLayout.ts` (keyed by `TechCategory` via `PART_SLOT_BY_TECH_CATEGORY`), not authored GLTF nodes — the airframe is one merged real airliner mesh and has no seams to address. They share a group with the airframe, so `HERO_SCALE` scales geometry and part offsets together with no second multiplier. Their offsets are authored against the airframe's documented 3.46-unit length, which is why anything that silently changes the loaded hull's size (see the compressed-glb gotchas) makes them float outside the aircraft. On entering step 5, GSAP tweens a local `explodeAmount` 0→1; each part's render position is `restPosition + explodeVector * explodeDistance * explodeAmount`. `techSlotId` resolves (by frontend convention/`PART_SLOT_BY_TECH_CATEGORY`, not a DB column) to the project's actual `Technology`, so the same physical "engine" part can be labeled differently per project, with material treatment (glow vs. desaturated/cracked) driven by `modernizationScore`. `explodeAmount` itself stays local to the component (not written to Zustand every frame); only `explodedViewActive`/`explodedPartId` cross the bridge.
- **Third-party assets**: anything downloaded is fitted by MEASURING it (`lib/three/fittedModel.ts` — `useFittedModel(url, bay)`), never by hard-coded transforms, so a replacement asset drops into a slot with no code change. Assets that ship as a raw geometry for instancing go through `lib/three/airframeGeometry.ts` instead, which de-quantizes, bakes node transforms and merges — reading `nodes[name].geometry` directly is wrong on any compressed glb.
- **Instancing**: employees and aircraft each use drei `<Instances>` blocks, driven by a Zustand-held array of lightweight per-instance state (`employeeId`/`projectId`, path progress, phase offset, lane index). A single `useFrame` per crowd/fleet component advances all instances — never per-instance `useFrame` hooks. Each crowd figure is a real character asset baked into flat instanceable geometry by `lib/three/personModel.ts` — three.js cannot GPU-instance a `SkinnedMesh`, so the standing pose is pushed through `SkinnedMesh.applyBoneTransform` once at load and the skeleton is then never touched. That costs one draw call per material for the WHOLE crowd, where cloning the loaded scene per person would have cost that many each. All parts are driven from one pose computation. **Every `<Instances>` sets `frustumCulled={false}`; that is required for correctness, not performance — see Gotchas.** Clicking an instance resolves `event.instanceId` → business id → a single discrete Zustand action (`selectFlight`/`selectEmployee`). The selected aircraft in steps 4/5/8 is temporarily rendered as a full non-instanced GLTF (required for addressable exploded parts) while its instanced counterpart is hidden — instancing for "many, glanceable," de-instancing for "one, detailed."
- **Control Tower handoff (step 7)**: the R3F `<Canvas>` stays mounted (avoids WebGL context re-init cost/flash); GSAP crossfades canvas opacity down while the DOM dashboard fades in, sequenced so there's never a blank frame. `frameloop="demand"` globally reclaims render budget once the backgrounded scene stops invalidating — deferred to the performance phase; today `SceneCanvas.tsx` uses `frameloop="always"` because continuous crowd/aircraft animation needs it.

### Backend & AI

- **NestJS modules** (built — Roadmap Phase 8): `EmployeesModule`, `ProjectsModule` (status derivation + `ProjectStatusHistory` writes, `PATCH /projects/:id/status`, `POST /projects/:id/technologies` for upgrade/modernization actions), `TechnologiesModule` (catalog + AI-populated `modernizationScore`, `TechnologyRecommendation`), `AnalyticsModule` (`GET /analytics/overview` reading `MetricDefinition`/`MetricValue` for the tower dashboard), and an internal-only `AiIntegrationModule` wrapping an `AiClientService` — the frontend never calls the Python service directly.
- **NestJS ↔ Python contract**: plain REST/JSON. Velocity/ETA predictions run as a scheduled batch (`@nestjs/schedule`, e.g. every 15–30 min or on significant progress update) calling `POST /predict/velocity` on FastAPI and persisting `{healthScore, predictedDeliveryDate}` back onto `Project` rows — the frontend only ever reads the cached fields. Whenever a batch run or manual action changes `Project.status`, the same request must also insert a `ProjectStatusHistory` row. The heavier "modernization recommendation" workload starts as a synchronous call for v1 (deterministic rules-based, not a slow model), writing `TechnologyRecommendation` rows, and only moves to a queue (`@nestjs/bull` + Redis) if it proves slow — avoid premature infra.
- **Persistence**: Prisma over TypeORM — small, well-defined data model; Prisma's generated client gives strong end-to-end type safety from schema to Nest DTOs. AI-derived fields (`modernizationScore`, `healthScore`, `predictedDeliveryDate`, recommendation `confidenceScore`) are plain columns, written only by the AI-integration path.
- **Python service** (FastAPI): stateless, deterministic scoring — no model hosting required for v1 (rules/heuristics over progress velocity and historical date slippage), keeping it cheap to run and easy to reason about; structured so an actual ML model can replace the scoring function later without changing the API contract.

## Roadmap

**All phases below are complete (1–29).** The rules each
completed phase established live in Architecture above, Day/night colour system below, and
Gotchas — those are the sections that change behaviour. This list is a shipped-scope index.

1. **App Foundation** ✅ — Zustand/TS models; the three sibling projects scaffolded.
2. **3D Foundation** ✅ — client-only R3F `<Canvas>`, camera, lighting, primitive placeholders.
3. **Steps 1 & 2** ✅ — cinematic open, instanced employee crowd, Check-In HUD panel.
4. **Steps 3 & 4** ✅ — instanced fleet, project labels, camera lock, Flight Details panel.
5. **Step 5** ✅ — exploded-view mechanics: explode tween, tech-to-part labeling.
6. **Steps 6 & 7** ✅ — Departure Board list, Control Tower canvas↔dashboard crossfade. A later
   depth pass enriched steps 0–4 (procedural geometry, the design-token palette, 3D status
   anchors, `PART_SLOT_BY_TECH_CATEGORY` part placement).
7. **Steps 8 & 9** ✅ — `RefuelPanel` upgrade picker (session-only `uiOverlaySlice.queuedUpgrades`,
   since no backend upgrade endpoint exists), data-driven taxi/takeoff speed, destination arrivals.
8. **Backend & DB Integration** ✅ — the real-domain Prisma schema (see Data model above),
   `Employees`/`Projects`/`Technologies`/`Analytics` Nest modules, `npm run db:seed`, and
   `lib/api/client.ts` + `lib/api/adapters.ts` replacing the deleted mock fixtures. DTO
   validation is a manual runtime check — there is no `class-validator`/`ValidationPipe` here.
9. **AI Integration** ✅ — deterministic FastAPI velocity/recommendation scoring, the
   `AiIntegrationModule` 30-minute batch writing `healthScore`/`predictedDeliveryDate` and
   `modernizationScore` back, and `npm run ai:batch` to trigger one run.
10. **Visual Polish** ✅ (scoped) — static geometry baked to Meshopt-compressed `.glb` via
    `npm run models:generate`; data-driven parts (exploded tech parts, per-flight status bars)
    stay procedural on purpose. Lighting/particle pass. There is no 3D-art pipeline in this
    repo — "final assets" means generated or downloaded, never authored.
11. **Ops UI Reskin** ✅ — HUD chrome rebuilt in the reference ops design language: sampled
    tokens in `app/globals.css`/`lib/three/palette.ts`, Plus Jakarta Sans, `components/ui/ops/`
    primitives, `OpsToolbar`/`StatusCluster`, and 3D-anchored `SceneCallout`s. **Sentence case
    everywhere — keep `components/` free of `uppercase` and letter-spaced tracking on text.**
12. **Viewer Controls & Day/Night** ✅ — the real Sketchfab check-in desk, the day/night rig,
    a working zoom, and the HUD mounted and pruned to controls that do something.
13. **Airport Master Plan** ✅ — the scene rebuilt at realistic scale (1 unit ≈ 9 m) around
    `lib/three/airportLayout.ts` as the sole owner of world coordinates: seven zones with
    clearance rings enforced by `assertZonesDisjoint()`, a fleet-driven apron with index-based
    (not hashed) gate assignment, real runway/taxiway geometry, new structures for steps 6
    and 8, orbit controls, and the check-in queue (`checkInLayout.ts` + `QueueBarriers`).
    *Not done, deliberately:* the Phase 13C HUD work (`IconRail`, `KpiStrip`,
    `DestinationPanel`, `ReadinessPanel`, and deleting the dead `TopBar`/`AnalyticsDrawer`/
    `Drawer`/`StatusBadge` code) — the HUD is still Phase 12 chrome.
17. **Intelligence Data Foundation** ✅ — the governance signals the airport metaphor
    always implied but never had. `EmployeeSkill` (rated 1..5, replacing the free-text
    `Employee.skills` array), `Technology.eolDate`/`latestVersion`, and a `Feature`/
    `FeatureTechnology` catalog of reusable delivery knowledge. Three derivations live on
    the API so the 3D scene, the dashboard and the Power BI export cannot disagree:
    `technologies/tech-risk.ts` (eol/approaching/deprecated/supported, computed at read
    time), `projects/skill-gap.ts` (stack-vs-team coverage; required skills are DERIVED
    from the project's technologies, never hand-maintained) and `projects/readiness.ts`
    (Ready/Review/Hold, moved off the frontend). New routes: `POST /projects/:id/technologies`
    (the modernization action — it was documented here but had never been built),
    `GET /features`, `GET /analytics/trends`, and `GET /export/*.csv` for Power BI.
    `AnalyticsService` now computes real aggregates instead of passing through the latest
    `MetricValue`. The AI service gained a graduated EOL penalty. `lib/hud/readiness.ts` is
    now a thin accessor over the API's decision, and `app/api/refresh/route.ts` + a 60 s poll
    in `ExperienceRoot` let a project added to PostgreSQL appear without a page reload.
18. **Intelligence HUD** ✅ — the governance signals surfaced where the decision is made.
    `lib/hud/intelligence.ts` holds the presentation (risk/gap labels and colours) for the
    API's decisions. `CheckInPanel` shows proficiency dots per skill; `FlightDetailsPanel`
    gained a Governance section (business goal, skill-gap coverage, stack risk) and a
    readiness chip; `FlightBreakdownPanel` shows "EOL since Apr 2022" and duplicate-version
    warnings, and its "Plan replacement" button — dead since Phase 11 — now routes to the
    upgrade station; `RefuelPanel` gained **Apply upgrade**, which POSTs the swap and
    refetches so readiness recomputes (verified in-browser: a Hold project became Review the
    moment its EOL runtime was replaced). `DashboardPanel` gained Lifecycle alerts, Duplicate
    technologies, Skill gaps and Feature reuse cards. New `FeatureLibraryPanel` (the Feature
    Hangar) is a searchable catalog reachable from the toolbar and the tower.
    **Dead code deleted** (the deferred Phase 13C list): `TopBar`, `AnalyticsDrawer`,
    `Drawer`, `StatusBadge`, `lib/hud/insights.ts` and the `drawerOpen`/`drawerTab`/
    `hudVisible` store fields. `insights.ts` went rather than being revived because it was a
    SECOND client-side derivation of project health — the API now owns that, and two
    implementations of one judgement drift. The three orphaned scene toggles
    (`showGateMarkings`/`showTaxiwayLights`/`showAtmosphere`) drive real geometry, so they
    moved into `LegendPanel` as a Scene layers group rather than being deleted.
19. **Living Portfolio** ✅ — progress made physical, and every project in the air at once.
    `journeyFraction()` in `lib/three/departureLayout.ts` is now THE progress encoding: a
    destination's DISTANCE is a function of `completionPct` (banded 0/20/50/80/99/100), while
    heading and altitude stay hash-varied so similar projects do not stack. Because route
    length already encodes completion, "far along its route" and "far from the airport" are
    one quantity and progress is never encoded twice. New `SceneStep.Portfolio` (a real 10th
    step, not a toggle — `CAMERA_KEYFRAMES`/`STEP_FOCUS_ZONE` are exhaustive Records, so the
    compiler enumerates every integration point), `lib/three/portfolioLayout.ts`,
    `PortfolioFleet` (one `<Instances>` + one `useFrame` for the whole flying fleet — flying
    aircraft stay instanced) and `PortfolioDestinations` (all beacons in 3 instanced draw
    calls, no per-beacon lights). Readiness is obeyed physically here as in step 9: Ready
    flies, Review queues on Alpha behind the hold-short, Hold stays on its stand.
    `portfolioTarget()` fits the camera to where aircraft ACTUALLY are, including a
    destination only once something is flying to it.
20. **Environment & Motion** ✅ — `ServiceVehicles` (instanced two-way traffic on the
    perimeter service road, painted from the IDENTITY family so a moving amber shape can
    never read as "at risk") and `Clouds` (12 flat translucent puffs; count and width are
    tuned down because their cost is fill rate, not vertices). `framer-motion` drives one
    enter transition on the shared `Panel` shell, which covers every left-rail panel at once
    and honours `prefers-reduced-motion`; there is no exit half, because a self-gating panel
    unmounts before `AnimatePresence` could see it.
21. **Downloaded Scenery Assets** ✅ (partial) — real models for the ground fleet and the
    terminal, plus the generic pipeline they needed.
    - **Shipped**: `dump-truck.glb` (ElectroNick, CC-BY — 34,307 → 8,620 tris, 4K → 512
      textures) driving the perimeter road in `ServiceVehicles` and parked in the new
      `ConstructionTrucks`; `terminal-building.glb` (assetfactory, Free Standard — a real
      glazed terminal) replacing the generated shell in `Terminal.tsx`.
    - **New pipeline**: `scripts/normalize-model.mjs` (parameterised decimate/texture-resize/
      strip/marker, the generic counterpart to the three asset-specific normalizers),
      `scripts/measure-model.mjs` (world-space dimension report — composes the full node TRS)
      and `scripts/extract-model-region.mjs` (cuts one building out of a pack welded into a
      single mesh, by plan-view footprint).
    - **New runtime**: `lib/three/bakedGeometry.ts` — the de-quantize/bake/merge core that
      `airframeGeometry.ts` and `personModel.ts` each used to carry privately, now extracted
      and shared by all three; `lib/three/instancedModel.ts`'s `useInstancedParts(url, fit)`
      buckets a glb by MATERIAL (the actual unit of a draw call) and fits it as one body,
      sitting between `useAirframe` (merges everything) and `usePersonModel` (one part per
      mesh). `WORKS_AREA` + `PARKED_TRUCKS` in `airportLayout.ts` — an Envelope, not a Zone,
      because a Zone carries a camera approach and feeds `CONTENT_BOUNDS`.
    - **Rejected, with reasons**: the "Airport" model (nermin) is a FLAT painted apron — 25
      of its 40 meshes have zero height and it contains no terminal, tower or hangar, so it
      cannot supply buildings and offers strictly less than the generated, data-driven
      airfield. The "RTS Airport" model does contain a control tower, but welded into one
      mesh with a hangar, and it is olive-drab military sci-fi against this scene's clean
      palette — left unintegrated pending a decision.
    - **Trees**: a decimated maple was integrated and then removed at the user's request.
      `components/scene/Trees.tsx`, `TREE_BANDS` and `TreeBand` are deleted; the source model
      is kept at `scripts/source-models/maple-tree.glb` if it is ever wanted back.
22. **Terminal, Check-In Correctness & Employee Management** ✅ — the check-in step made
    right, and the roster made editable.
    - **The terminal was half-size because of a polluted bounding box.**
      `terminal-building.glb` measured 42.2 x 32.41 x **151.8** where the source module
      `07.Modulo1` measures 42.2 x 32.42 x **70.6**: a plan-view cut left a sliver of the
      neighbouring module and `join()` welded the two, so the box spanned the 81.7-unit gap
      between them. `useFittedModel` scales by `Math.min` over the bay, so the visible
      building came out at 47% of the size the bay asked for. `scripts/normalize-model.mjs`
      gained `--keep-mesh <regex>`, which selects by mesh NAME **before** `flatten()`/`join()`.
    - **The terminal is now the main building**: 44.0 x 20.2 x 26.3 world units, against
      22.0 x 4.70 x 6.12 before. `TERMINAL_MODEL_SIZE`/`TERMINAL_BAY`/`TERMINAL_FOOTPRINT`
      live in `airportLayout.ts`, and `Terminal.tsx` asserts the runtime fit against them in
      dev. The bay names ONE axis deliberately — see the Gotchas.
    - **Check-in geometry is derived, not typed.** `DESK_X_OFFSETS`, `DESK_PITCH`, `DESK_Z`
      and `QUEUE_AISLE_OFFSET` all come off `TERMINAL_FOOTPRINT`, so desks can no longer
      overhang the building or stand on open apron. Only staffed bays render, bay signs
      moved to the queue side of the desk (they faced the building), and sign hue is keyed
      on `deskIndex` so a bay keeps its colour when the roster resizes.
    - **The crowd stood in an A-pose.** `business-person.glb` carries **no animation clips**,
      so the bind pose it bakes is the Ready Player Me A-pose — hands 0.45 either side of a
      1.68-unit figure. `personModel.ts` now poses `LeftArm`/`RightArm`/`ForeArm` before
      `updateMatrixWorld`, and asserts the baked silhouette is under 55% as wide as tall.
      Cabin bags also moved behind their owners (they used a +Z-forward convention against
      a -Z-forward model).
    - **Employee CRUD**, on the existing `ProjectEmployee` join — **no schema change, no
      migration**. `GET/POST/PATCH/DELETE /employees`, `POST|DELETE /employees/:id/assignments`,
      manual DTO guards in `src/employees/dto/`, soft delete only, and a create against a
      soft-deleted email **resurrects** that row. Browser proxies under `app/api/employees/*`,
      writes in `lib/api/mutations.ts`, UI in `CheckInPanel` + `EmployeeForm`.
    - **`seatCast`** moved the cast-rebuild out of `ExperienceRoot`'s polling closure and into
      `instancingSlice`, because a roster write changes the cast too and a closure-local key
      never saw it.
    - **Clicking a person shows their employee ID** on a tethered `SceneCallout`, and the
      roster row shows the same id. The click gained the `consumeDragFlag()` guard and a
      cursor, which it had always lacked.
    - **Animation**: rows spring in and collapse out (framer-motion `layout`/`AnimatePresence`),
      a new employee **walks in** from landside over 3.6 s instead of appearing, and
      `tweenCameraTo` now stages a step move as look-at → position → fov rather than one
      lerp, within the same duration.
    - **A real WebGL bug fell out of it**: growing an `<Instances>` block's `limit` does not
      resize its buffers — see the Gotchas.
    - **Then, on user direction, the check-in step was simplified to gates.** The downloaded
      kiosk was replaced by a procedural counter, and the counter then removed too: a LANE IS
      A GATE now. Five doorways spread across the measured facade, one roped queue each, and
      whoever reaches the front **walks straight ahead through the doors into the terminal**
      (`walkOut`), is hidden while inside, and rejoins the back of the line from landside
      (`walkIn`). `QUEUE_AWAY_SLOTS` went to 2 to give that journey room.
      `components/scene/CheckInDesks.tsx` is deleted; `checkin-desk.glb` still ships,
      credited, and nothing loads it.
    - **The building was lit.** `TerminalGates` (sliding doors on a real open-hold-close
      cycle, cyan headers, threshold glow), `CheckInCanopy` (lit valance, painted band, lit
      glazing, apron pools, and the hall's only two point lights) and `TerminalSignLights`
      (a chasing marquee under the roof lettering with a red uplight wash). `SIGN_RED` is a
      documented, deliberate exception to the status-colour rule — see that file.
    - **Selecting a person was made smooth**: one generous invisible pick proxy per employee
      instead of hunting a sleeve, `hoveredEmployeeId` shared so the roster row and the
      figure highlight each other, and eased ground rings for hover and selection.
    - **The crowd had been facing backwards the whole time** — see the +Z-forward gotcha.
23. **The Board Is The Interface** ✅ — step 6 stopped being a dashboard with a 3D backdrop.
    - **The floating table is gone.** `components/hud/DepartureBoardPanel.tsx` is deleted. It
      was a 560px DOM table pinned over the scene, showing the same projects as the structure
      standing behind it — two departure boards competing, and the physical one losing.
    - **The physical board carries the data.** `lib/three/departureBoardFace.ts` draws the
      live rows (project, status, progress, gate, predicted) to a 2D canvas and
      `DepartureBoardStructure` maps it onto the board's face at `toneMapped={false}`, one
      draw call for the lot. The board grew from 18 to 24 units wide. Its canvas HEIGHT is a
      function of the row count and the plane is sized from the returned aspect — see the
      gotcha; a fixed eight-row face left two thirds of the board empty at four projects.
      The face is top-aligned under the .glb's own baked yellow header and carries no title
      of its own.
    - **Rows are clickable.** One invisible pick plane per row (opacity 0, not
      `visible={false}` — an invisible object is skipped by the raycaster). A click selects
      the project and **does not change step**: the board is the place, so
      `ProjectContextPanel` opens in the left rail beside it while the parked aircraft out on
      the apron takes an accent ring, an accent hull and a `SceneMiniCard`. Hover syncs both
      ways through the existing `hoveredFlightId`.
    - **Take off now departs from the GATE.** `resolveDepartureStart(previousStep, flight)`
      in `departureLayout.ts` is the single source: `RefuelUpgrade` → the service pad as
      before, anything else → the aircraft's own stand on the `'gate'` route that already
      existed for the portfolio view. All four consumers derive it from the same function —
      `ExplodedAircraft`, `CameraDirector`'s chase, `resolveCameraTarget`'s step-9 arrival
      tween, and the tow effect (which now SKIPS the tween for a gate departure, or it would
      drag the aircraft toward the service stand and then snap it back).
      `assertGroundRouteClear()` gained the gate routes, checked against the real
      `computeStandLayout` rather than the apron's padded envelope.
    - **Requirements already met, verified not rebuilt**: completion % → destination distance
      (`journeyFraction`) and the taxi/runway path itself were already correct.
    - **Camera**: the step-6 approach moved from `[14, 14, 44]` to `[3, 10, 29]` at fov 42,
      and the `offsetLookAt` dodge shrank from −28 to −2 — that offset existed only to clear
      the deleted DOM table, and now only clears the 300px left rail.
24. **The Apron Is The Interface** ✅ — real gates, a "+" gate, and full project creation.
    - **The jet-bridge pier slabs are deleted** (`components/scene/JetBridges.tsx` and its
      helpers `PIER_OFFSET_Z`/`standRowsZ`/`standById`). They read as display shelves, and
      gate departures taxied straight through them — nothing asserted against pier
      geometry. What makes a stand read as a numbered gate is now PAINT:
      `createApronMarkingTexture` in `lib/three/airfieldMarkings.ts` draws the whole
      apron's markings — white edge line, amber taxilane, ochre lead-ins + stop bars
      (fixing the old lead-in meshes, whose rotation lay the stripe ACROSS the nose),
      accent-cyan gate numerals (~2.4 units, upright for the step-3 camera with plain
      fillText — canvas +v maps to world +Z, so no rotation), and dashed staging boxes —
      as ONE texture on one plane, memoized on fleetSize, disposed on rebuild.
    - **Stable gates.** `getFlights()` sorts by `createdAt` (id tiebreak) before assigning
      stand indices, so a new project APPENDS instead of alphabetically reshuffling every
      gate, livery and board row. `ApiProject`/`Flight` gained `code` and `createdAt`.
    - **The grid is padded by one slot** (`gateLayout.ts`): stands lay out for `count + 1`,
      and the spare slot is the "+" CREATE gate (`createGateStand`, `CreateGate.tsx` —
      breathing accent cross + ring, invisible pick disc, hover mini-card), which is BY
      CONSTRUCTION exactly where the next aircraft parks.
    - **Stand changes are animated, never teleported.** `AircraftInstances` keeps an
      id-keyed pose map (EmployeeCrowd's walk-in pattern — survives the capacity-keyed
      `<Instances>` remount): a stand that moves (grid reshape at a count threshold)
      glides as a ~2.8 s tow; a NEW id taxis in nose-first along its own centreline from
      16 units of open apron over ~5 s. The `position` prop stays the destination — React
      commits land between draws and `useFrame` runs before every draw, so the eased pose
      always wins the rendered frame.
    - **Labels are hover-only by default** (`showSceneAnchors` defaulted false and the
      pin toggle meant "show ALL labels"); per-stand invisible pick discs + a pointer
      cursor keep aircraft easy to hit without cards. `PortfolioFleet` shares the flag.
      *(Phase 28 reversed the default — labels now stand on the apron view, capped by the
      tier's `labelBudget`.)*
    - **`POST /projects`** (`create-project.dto.ts` manual guard; `ProjectsService.create`
      in one interactive `$transaction`: project → initial `ProjectStatusHistory` row →
      `ProjectTechnology` → team (closing other active assignments, the
      one-project-per-employee rule) → optional `Feature`/`FeatureTechnology` rows).
      `code` is SERVER-generated (`PRJ-<STEM>-NN`, deduped INCLUDING soft-deleted rows —
      `@unique` spans them) and `healthScore`/`predictedDeliveryDate` are never read from
      the body (AI-owned; the 30-minute batch picks the new row up). Response = the
      `findAll()`-enriched row. New minimal `BusinessCapabilitiesModule`
      (`GET /business-capabilities`) feeds the form's picker.
    - **Readiness policy change** (`src/projects/readiness.ts`, documented in the file):
      an EMPTY TEAM is the third grounding condition — hold reason `'No crew assigned —
      assignment required'`, never tower-clearable. Without it a freshly created,
      unstaffed project derived `ready` and would fly. `readiness.spec.ts` guards all
      three grounding rules; `teamSize` joined `ReadinessInput`.
    - **`ProjectForm.tsx`** — a modal (Feature Hangar chrome), NOT a permanent dashboard:
      Basics / Schedule / Stack / Team / Features sections; shared field styling extracted
      to `components/hud/formStyles.ts`. The UI states the derivation rules instead of
      collecting the derived things: skills/risks come from the stack, health from the AI
      service, the code from the server. On success: `createProject` (refreshStore =
      hydrate + seatCast) → select the new flight → step 4.
    - **Assign-team flow**: the store's `assignTeamOpen` flag is the mode's ONLY owner
      (no setState-in-effect — the React Compiler lint forbids it; the checklist seeds
      via adjust-state-during-render). `FlightDetailsPanel` renders the checklist
      (current crew pre-checked, poach warnings), confirms via sequential assignment
      POSTs + one `refreshStore()`; the server-recomputed readiness is what clears the
      amber `data-assignment-required` banner. `ProjectContextPanel` gained [Assign team];
      crew chips gained per-person unassign.
    - **`FlightDetailsPanel` enrichment**: Health (velocityScore %, coloured on the API's
      0.45 hold threshold), project `code`, feature count, and a [Take off] action
      (`data-takeoff`, disabled on hold) — gate-origin departure already worked from step 4
      via `resolveDepartureStart`.
    - **Mutations**: `createProject`, `assignEmployeesToProject` (sequential on purpose —
      each backend call runs its own close-other-assignments transaction), and
      `unassignEmployee` in `lib/api/mutations.ts`, plus `sendJson` (send() discards
      bodies; create needs the new id back). Proxies: `app/api/projects/route.ts`,
      `app/api/business-capabilities/route.ts` (lazy-fetched by the form; deliberately
      NOT in the hydrate payload).

14. **Performance Profiling & Optimization** ✅ (the tier half; see Phase 25) — draw-call
    budget audit, LOD, low-tier fallback, quality tiers. **CORRECTION: `frameloop="demand"`
    is NOT reachable globally and that goal is withdrawn.** `setFrameloop()` resets
    `clock.elapsedTime` to 0, and five components (`ExplodedAircraft`, `CameraDirector`,
    `PortfolioFleet`, `PortfolioDestinations`, plus every `sin(elapsedTime)` phase) subtract a
    stored start time — a reset sends the departure's elapsed time NEGATIVE and desyncs the
    chase from the aircraft. Demand mode also needs something to call `invalidate()`, and
    this scene animates unconditionally. The render-stride gate in `QualityGovernor` is the
    replacement: it skips the DRAW while leaving every clock running.
25. **Cinematic Quality: tiers, geometry, bloom, HDRI** ✅ (phases 0-3 of the program)
    - **Quality tiers** (`lib/three/quality.ts`, `detectQuality.ts`, `store/qualitySlice.ts`,
      `QualityGovernor.tsx`, `QualityControl.tsx`). Scored hardware detection with hard
      overrides to `low` for software renderers and mobile; a frame-time watchdog
      (EMA α 0.05, 24 fps down / 70 fps up, asymmetric dwell, two-downgrade ratchet, frozen
      during transitions and while hidden); `?tier=` override; localStorage persistence.
      **Two setters for one field** is the whole trick: `setQualityTier` is the user and
      clears `qualityAuto`; `adaptQualityTier` is the watchdog and no-ops when it is false.
    - **HOT vs COLD settings.** Hot (dpr, shadows, counts, passes) may change any frame.
      Cold (asset URLs, HDRI resolution) are read ONCE into a module snapshot — changing one
      re-suspends `useGLTF` and blanks the shared boundary. The watchdog only moves hot.
    - **Geometry: 378,028 → 121,872 triangles, 0.60 → 1.30 fps** (measured, same machine).
      The floodlights were **67,034 triangles each once their in-file instancing expands —
      ~268,000 across four**, and `simplify()` could not reduce them at ANY error (the
      documented closed-shell floor). LOD proxy instead: `<Detailed distances={[0, 70]}>`
      with a ~120-triangle silhouette beyond 70 units. The crowd was the other unflagged
      hog — `business-person-lod.glb` at **17,632 → 2,583 triangles**, chosen as a cold
      setting per tier. `normalize-person-model.mjs` gained `--lod`, welding per-mesh and
      deliberately NOT calling `join()` (it merges by material and would destroy the
      per-part roles `personModel.ts` needs for outfit tinting).
    - **Bloom** on three's own composer — see the Day/night section. Verified by pixel
      signature: 2.7x more bright pixels and 2.8x more emissive-hue pixels at unchanged
      peak luminance, which is bloom's signature rather than a brightness change.
    - **Real HDRI IBL** (`public/hdri/`, CC0 Poly Haven "puresky" probes, 1k). Composed
      WITH the authored Lightformers, not instead of them: drei routes to
      `EnvironmentPortal` when children are present, so the probe is the virtual
      background and the emitters bake on top. `background` stays false — the HDRI is
      light only, and the authored `palette.background` and fog band remain the sky. The
      five rect emitters drop to 0.6x to avoid double-counting; new **ring and circle**
      emitters give the crisp elongated glints that make a fuselage read as metal.
    - **Material response**: `useThemedStructureTint` now takes `envMapIntensity`/
      `roughness`/`metalness` per structure role, and its originals `WeakMap` caches all
      four — it existed because `useGLTF` shares one `Object3D` per URL, and writing new
      properties without caching them drifts on every remount.
    - **Shadows**: `shadow-bias` −0.0006 → −0.00015 with `normalBias` and `radius` now
      DERIVED per-frame in `ShadowFocus` from the live frustum's texel density (the only
      place that knows it). **The fleet finally casts** — the hero subject of the scene was
      grounded only by the baked contact pool.
26. **Environment: terrain, vegetation, boundary** ✅ (phase 2 of the visual-quality
    program; phases 3-11 outstanding) — the establishing shot used to be a flat green slab
    floating in a pale void with its own rim visible against the sky. Four causes, all fixed.
    - **The edge and the seam.** The site is 456 x 288 units, so its rim sat ~228 from centre
      while day fog starts at 260 — fog could never hide it. Ground now reaches 1250 units,
      past `fogFar` in both themes. A first attempt kept the site plane and added a horizon
      plane behind it, which merely moved the problem: two materials meeting on a hard line
      is as legible as a slab edge. It is ONE mesh now.
    - **`lib/three/terrainTexture.ts`** generates the ground's albedo, normal and roughness
      from seeded value noise — dry patches, exposed soil, tonal drift, stones and debris —
      painted FROM the palette's own hexes, so both themes get a correct ground and the
      authored day/night colour language survives. Procedural rather than a downloaded PBR
      set precisely because a photographed albedo brings its own colour and baked lighting to
      fight with. New palette tokens: `groundDry`/`groundSoil`/`groundStone` per theme.
    - **`lib/three/terrainSurface.ts`** owns world Y (see Gotchas), including gentle relief
      outside the operational envelope and exactly zero inside it.
    - **`components/scene/Vegetation.tsx`** — instanced trees (two species, two silhouettes),
      scrub and grass tufts, all deterministically placed by a seeded PRNG, cluster-weighted
      toward the airfield boundary, five draw calls for the whole environment. Trees are
      procedural rather than the maple asset removed in Phase 21: no pipeline risk, no
      licence question, and at 1 unit ~ 9 m a tree is small anyway.
    - **`components/scene/PerimeterFence.tsx`** — four long alpha-tested runs plus instanced
      posts. A fence states the SCALE of everything else, which is what the environment most
      lacked, and draws the airside/landside line the scene never expressed.
    - **The survey grid is deleted.** It was a design element from when this was a dark
      abstract plane; blueprint squares scored across grass was the most "developer
      prototype" mark left in frame. `gridOpacity` remains in the palette, now unused.
    - New quality-tier knobs: `treeCount`, `shrubCount`, `grassTufts`, `fencePosts`. They
      THIN on a weak machine rather than vanishing — a bare horizon reads as a bug.

27. **Project Intelligence pivot** ✅ — the airport stopped answering "which technologies
    are outdated?" and started answering "which projects are progressing, why at that
    speed, who is on them, and what do they use?".
    - **`Project.projectType`** (`ProjectType?`, nullable so nothing is silently
      classified) plus a toolbar filter that changes what is DRAWN, never what exists —
      filtering happens after stand allocation in `AircraftInstances`, so an aircraft
      keeps its own gate rather than every gate renumbering when the filter moves. One
      hand-written migration, backfilled with the owner's own classification; no reset,
      no data loss.
    - **`src/projects/velocity.ts` — the core of the phase.** `velocityScore` was a lie of
      naming: `adapters.ts` read `velocityScore: api.healthScore` while `ai-batch.service`
      wrote `healthScore: prediction.velocityScore`. One number, two names, so team size,
      skills and experience had **zero** effect on how fast any aircraft moved. Velocity is
      now derived at read time from schedule adherence, skill coverage (reusing
      `deriveSkillGap`, never a second implementation), team size against stack size,
      RELEVANT experience, and status. Unavailable components are dropped from the
      weighting rather than scored zero, which is what lets "Why is this project slow?"
      return *"Insufficient project data to determine the cause"* instead of inventing one.
      `computeDepartureSpeed`/`computeDepartureProgress` consume it, so completion drives
      the aircraft's POSITION and velocity drives its SPEED — different quantities, different
      sources. Measured end to end: adding a 7-year employee with no stack overlap left
      velocity at 0.711 exactly, while adding a 9-year employee holding AWS:5 + PostgreSQL:3
      moved it 0.711 → 0.821 and Steady → High. That is the "senior ≠ automatically fast"
      rule working.
    - **Readiness lost its three technology-lifecycle rules.** EOL no longer grounds,
      approaching/deprecated no longer send to review. It is now purely delivery failure,
      health floor, empty team and skill gap. `readiness.spec.ts` carries a REGRESSION test
      for exactly this, because it is the change most likely to be reintroduced by accident.
    - **`RefuelPanel` → `ProjectOptimizationPanel`**, `SceneStep.RefuelUpgrade` →
      `SceneStep.Optimization` (the exhaustive `Record`s made the compiler enumerate every
      site). The old station swapped deprecated technologies; the new one shows overview,
      team, technologies, capability and the velocity concerns, with add/remove team member
      as the lever.
    - **Technology is adoption, both directions.** `Project → Technologies` already existed;
      `technologies.service.ts` now returns `usedByProjects`, rendered in the breakdown
      detail. No new table — the `ProjectTechnology` join already held it.
    - **Deleted**: `lib/hud/intelligence.ts` (tech-risk labels/colours), the dashboard's
      Lifecycle alerts / Duplicate technologies / Tech modernization cards, the legend's
      "Stack condition" rows, the exploded parts' deprecated emissive pulse. `getTechMaterial`
      now paints by CATEGORY from the IDENTITY family, so no part can read as "at risk".
      **Every lifecycle column survives in the database** — analytics and the CSV export
      still read them; they simply no longer decide anything the user sees.
    - **`lib/three/damp.ts`** — frame-rate-correct exponential smoothing, replacing the
      per-FRAME easing constants in `CreateGate` and `ExplodedAircraft`'s bank.

28. **Ops Command Center + storytelling** ✅ — the ten-step guided storyboard replaced by a
    single always-on dashboard, and two cinematics added on top of it.
    - **The step strip is gone.** `OpsToolbar`, `StatusCluster`, `LegendPanel`,
      `ProjectContextPanel`, the dead `TopBar` and `lib/hud/stepMeta.ts` are deleted;
      `FlightDetailsPanel`, `ProjectOptimizationPanel` and `FlightBreakdownPanel` were
      **gutted into `components/hud/sections/*`** and their shells deleted. What replaced
      them: `TopFilterBar`, `NavRail`, `RightPanel`, `FlightTimeline`, `CameraCluster` — see
      *HUD shell* above. The `SceneStep` FSM survives untouched as the camera-mode machine.
    - **One unified filter.** `portfolioFilter` (all/client/product/inProgress/atRisk/
      completed) replaces `projectTypeFilter`; single-active, visibility-only, and the three
      status buckets partition the fleet so their counts sum to All.
    - **Glass chrome**, reversing Phase 12's flat-chrome decision — see the Day/night
      section for the tokens and the two things that make it work.
    - **`TYPE_LIVERY`** — aircraft wear client-blue / product-violet / unclassified-bare
      rather than a per-project IDENTITY hue, which also removed the filtered-index colour
      bug. Accents ride instanced stand rings, because per-instance emissive does not exist.
    - **Labels stand by default**, capped by a new `labelBudget` quality knob (0 on `low`,
      which the Settings toggle cannot override). The create gate says "Create new project"
      in apron paint; the fuel farm got a lit `BuildingSign` (new `lib/three/signFace.ts`).
      Exploded parts are labelled with bracket-cornered `ScenePartLabel`s, all of them, not
      just the hovered one.
    - **Story mode** — `store/storySlice.ts`, `StoryDirector`, `StoryCaption`,
      `lib/hud/storyScript.ts`. See *Storytelling mode* above; the readiness-honest script
      rule is the part most likely to be "fixed" into a lie later.
    - **`statusHistory` finally leaves the database.** It had been written on every status
      change since Phase 8 and read by nothing. One line added to `findAll()`'s include, one
      adapter field, and the Timeline tab renders it — no new endpoint, no migration.
    - **New settle hook**: `data-transitioning` on the root shell. The documented
      `[data-step-index="0"]` probe died with OpsToolbar.
    - **Layout moved to match the reference arrangement**: the control tower crossed to the
      terminal side (x +96 → −96 — three tall structures had been stacked in the eastern
      third), the departure board came in from the site's western edge to the plaza between
      terminal and gates, and the fuel farm moved inboard so its sign sits inside frame.
      `heroStand` shifted 4 units west after the fuel-farm move exposed a 0.3-unit margin
      against the service pad's taxi route — see the Gotchas.
    - **A real data bug fell out of the crew panel**: soft-deleted employees were still
      staffing projects, inflating readiness, velocity and skill gap. Also in the Gotchas.

29. **Two runways, the client's airport, and a delivery that is recorded** ✅ — the story
    finally reaches its end. The experience could show a project being built, crewed and
    launched, and then the aircraft hovered beside a floating ring several hundred units up,
    forever, and reset the whole flight the next time anyone looked at it. Nothing in the
    database ever recorded that a project had been delivered.
    - **The site was rebuilt to the plan drawing, and the airfield turned through 90°.**
      `layout.png` is the authority: Terminal, Tower and Departure Board adjacent in a row
      across the top; the gate apron below them on the left; the hero stand as a round pad
      between that apron and the runways; the company's operations bottom-left; and the two
      runways as a vertical pair down the right. `RunwaySpec` changed shape with the axis
      (`centreZ/minX/maxX` → `centreX/minZ/maxZ`) *deliberately*, so all eight consumers had
      to be revisited instead of quietly drawing their geometry across the aprons.
      Floating captions over the buildings were tried and removed — the geometry carries it.
    - **A second runway.** `RunwaySpec` / `RUNWAY_1` / `RUNWAY_2` / `RUNWAYS` in
      `airportLayout.ts`, with `RUNWAY` kept as an alias because every pre-existing consumer
      genuinely means the primary. Runway 1 sits at x = 100, runway 2 at x = 122 with its
      northern end staggered fifteen units clear of runway 1's so the service stream's
      crossing is over grass — see the Gotchas. `RUNWAY_WAYPOINTS` derives each runway's hold
      short, threshold, rotate point and departure end; departures roll SOUTH from the
      northern threshold, so the take-off roll passes the whole airport.
    - **The two runways are two delivery STREAMS**, not decoration. `runwayFor(origin)`:
      a gate departure (the standard stream, and everything the portfolio simulates) uses
      runway 1; a departure from the Optimization service pad uses runway 2. That also fixed
      the service route, which used to backtrack 25 units east along Alpha before rolling the
      whole length back west.
    - **`CLIENT_AIRPORT`** — a strip, one stand, one small building, the client party and a
      delivered ring, south-west of runway 1's departure end: the plan drawing's bottom-left
      "Airport" block, reached by flying the length of the site and easing west on descent. **An Envelope and constants, NOT a
      Zone**, deliberately: a Zone feeds `CONTENT_BOUNDS`, and making this one would drag the
      establishing shot 150 units west to frame a site it is not about. Deliberately minimal
      — every rich aerodrome component stays on the company side, because the contrast is
      what makes it read as the customer's airport.
    - **`getDeliveryRoute`** — taxi, roll, climb, cruise, descend, land, roll out and taxi
      onto the client's stand, with a `touchdownProgress` mark alongside the existing
      `rotateProgress` and `holdShortProgress`. It sits BESIDE `getDepartureRoute` rather
      than replacing it: the portfolio view still encodes completion as destination distance,
      and must keep doing so. See the Architecture note below.
    - **Readiness is unchanged and still physical.** `holdShortProgress < rotateProgress <
      touchdownProgress`, so `departureCeiling()` clamping a `review` flight at the hold
      short makes reaching the landing phase impossible by construction rather than by care.
    - **The delivery is an EVENT now.** The instance-state union gained `'landing'` and
      `'delivered'`; `arrivedFlights` + `markFlightArrived` joined `uiOverlaySlice` beside
      `towerClearances`. `'arrived'` had existed since Phase 19 and was read by nothing.
      Re-entering step 9 for a delivered project now shows it standing at the client's
      airport instead of replaying the flight — in `ExplodedAircraft`, in `CameraDirector`'s
      chase guard and in `resolveCameraTarget`, all three.
    - **The camera lands with it.** The pull-back over the origin airport is gone; the chase
      now eases into `CLIENT_AIRPORT.cameraArrival` from just before touchdown and holds
      there through the hand-over.
    - **The story waits instead of guessing.** `StoryBeat.until` (predicate + timeout) makes
      a beat event-ended; `StoryDirector` subscribes rather than arming a dwell timer. The
      old 12-second departure beat exited mid-climb for any project slower than average — the
      viewer was told a project had been delivered while watching it halfway there. A new
      `delivered` beat follows the arrival.
    - **`Delivered` reaches Postgres**, by explicit confirmation rather than automatically:
      `DeliveryConfirmation` offers it when the aircraft is on the client's stand and the
      project is genuinely finished and was genuinely cleared to fly, and never during a
      story. `updateStatus` stamps `actualDeliveryDate` once and **refuses any project below
      100%** — a rule enforced only in the DOM is not enforced. New `PATCH` proxy at
      `app/api/projects/[id]/status`, `updateProjectStatus` in `lib/api/mutations.ts`. No
      migration: the column has existed since Phase 8 and nothing had ever written it.
    - **The tower answers the company-level questions**: total vs active projects, deliveries,
      crew, teams, technologies, the client/product split, most-used technologies RANKED by
      their real `ProjectTechnology` counts, unstaffed projects, and how many aircraft are
      moving. All derived client-side from data the store already holds — counts, not second
      opinions; every judgement they lean on stays API-owned. `/analytics/overview` remains
      unwired on purpose (Reports/CSV/Power BI read it).
    - **The terminal says what the company is.** `CompanyStatsBoard` on the forecourt, drawn
      by `companyStatsFace.ts` from `companyStats.ts` — which is the single owner of those
      values, so the board and the tower cannot disagree.
    - **Fixed along the way**: `WORKS_AREA` was a ZERO-WIDTH rectangle (clamped to its
      neighbours' clearance rings instead of their footprints), so the contractor's compound
      had no hardstanding and trees could plant through the parked plant. `grantClearance`
      did not actually refuse a `hold` flight despite `store/types.ts` claiming it did.
      The fake, hash-picked `destinationCity` — referenced by nothing — is deleted.
    - **Verification became real.** `npm run verify:routes` checks the route geometry in
      plain node in milliseconds; `npm run verify:e2e` drives the app in a browser against
      the live database. `playwright` is now a real devDependency.
      `scripts/verify/_framing_search.ts` is the other half: it projects every zone centre
      and all four site corners through a real `PerspectiveCamera` across a grid of candidate
      establishing shots and returns the best one that crops nothing and leaves no zone under
      the chrome. That is how `OVERVIEW_POSE` was re-derived when the site changed shape from
      335 x 168 to 277 x 278 — a search costing milliseconds against a screenshot costing two
      minutes a candidate.

30. **The client reception building** ✅ — the last genuinely empty ground inside the site
    given a building, on the user's direction, with an illuminated sign, a lobby alcove and
    the two roads that put it on the network.
    - **`client-reception.glb`** — "Low-poly Building" by grox777, CC Attribution, 818
      triangles, one opaque material, no animation clips. Fitted to a 30-unit frontage
      (`CLIENT_RECEPTION_BAY`, ONE axis) giving 30 x 18.9 x 14.6 against the terminal's
      44 x 20.2 x 26.3 — substantial, still clearly secondary.
    - **`CLIENT_RECEPTION` is an Envelope and constants, NOT a Zone**, the `WORKS_AREA` /
      `AERODROME_AREA` / `CLIENT_AIRPORT` precedent. A `ZoneId` feeds `CONTENT_BOUNDS`, which
      sets `SITE_CENTRE` and therefore re-aims `OVERVIEW_POSE` — and it would auto-generate an
      apron slab, a taxiway link strip, four light masts and a point light around a building
      that wants none of them.
    - **It stands at the END OF THE GROUND — just past the western edge of everything built —
      and its z is chosen by the ROAD, not by the building.** The doors open onto one straight
      leg that goes DIRECTLY to runway 1: unbroken, with no stop at the operations compound and
      no detour through the fuel centre. It passes SOUTH of the upgrade hangar and the fuel
      tanks, along the southern strip of the compound's shared hardstanding, and is still abeam
      the runway when it gets there. The alternatives are not: the clear lane between the apron's
      ring and the compound sits barely 20 units behind the group of flights, and past z = 130
      runway 1 has ended, leaving three units between the compound's yard and the threshold —
      too little for a road. `centreZ` is therefore derived as the southernmost of the two
      compound zones' clearance rings plus a stated margin, and `centreX` off
      `CONTENT_BOUNDS.minX`. Two dev asserts guard it: the line must stay abeam runway 1, and the
      building must stay well behind the group of flights (81 units of open ground today, which
      `verify:reception` also asserts). Because the building sits exactly abeam the runway, the
      bearing to it is due east EXACTLY — the grid snap is not an approximation of the direction,
      it IS the direction.
    - **The ground was extended west to receive it.** `GREEN_BELT_BOUNDS` gained a
      `GREEN_BELT_WEST_SKIRT` of 30 units — asymmetric on purpose, because nothing stands off any
      other edge and widening all four would move the four corner floodlights outward for no
      reason. Without it the belt's own rim ran past the building's front door, and the
      establishing shot read as the site simply ending there.
    - **Two roads, each a single straight axial run, meeting at a ROUNDABOUT.**
      `RECEPTION_ROUTES.toRunway` runs east on the building's own door axis to runway 1's western
      pavement edge, crossing Taxiway Alpha on the way; `fromApron` runs south on the gate
      apron's OWN centreline and meets it at right angles. The apron link branches off the road
      rather than starting at the doors, because the reception stands past the apron's column and
      a link from its doors would have to turn a corner. Several earlier routings were rejected in
      turn — stopping at the compound and relying on the pre-existing chain, terminating at
      Taxiway Alpha, and calling at the fuel centre en route — so a dogleg, a detour or a hand-off
      is the signal that the BUILDING is on the wrong line, not that a road needs another
      waypoint.
    - **The junction is a roundabout with a GATE GUARD on it.** `RECEPTION_ROUTES.junction` is
      derived from the crossing itself so the island cannot drift off it, and
      `JunctionGateGuard` stands a retired airframe on a plinth in the middle. A crossroads drawn
      as two overlapping strips reads as a fault in the paving; an island with something standing
      on it reads as a junction somebody designed. That aircraft is the ONE hull in the scene
      that is scenery rather than a project, and it is marked as such: no `TYPE_LIVERY` paint, no
      gate numeral, no label, no pointer handler, no place in the fleet's instanced block —
      painting it client-blue would make the apron's classification language lie about a thing
      with no project behind it, so it wears the bare metal `TYPE_LIVERY` already gives an
      unclassified project. Its nose is at +X, straight down the road to the runway, so no yaw is
      applied; the nose-up pitch is an explicit Euler, never `lookAt`. The junction has its own
      `PAVED_STRIPS` entry — 11 units of paving in open grass, and without it the seeder scatters
      tufts up the plinth.
    - **The reception stands on hardstanding of its own.** It used to sit on bare belt grass
      with a 3-unit road and a circle drawn across it, which read as something dropped on a
      field beside the compound's proper slab. `Airfield.tsx` now paves
      `CLIENT_RECEPTION.footprint` exactly as it paves `AERODROME_AREA`, from the same envelope
      the grass seeder is already excluded from — so the paving and the exclusion cannot
      disagree about where the ground ends.
    - **The alcove is built, not revealed.** An 818-triangle shell has no hole in it and no
      door mesh, so the entrance is a flush unlit panel with proud jambs and a lintel, a lit
      accent header, a threshold glow and four STATIC figures standing in the opening. See the
      Gotchas for why it is neither a recess behind the wall nor a porch in front of it.
    - **A plaque beside the door** carries the client side of the portfolio, drawn by the
      existing `buildCompanyStatsFace` from a new `clientReceptionLines()` in
      `lib/hud/companyStats.ts` — the single owner of those counts, so the building, the stats
      board and the tower cannot disagree.
    - **`zonePointLights` is wired for the first time.** It was declared in
      `lib/three/quality.ts` and read NOWHERE in the repo (as are `floodlightSpots` and
      `airfieldLightRadius` still). The alcove's two point lights gate on it, so they drop on
      the `low` tier.
    - **New pipeline flag**: `normalize-model.mjs --strip-unlit`.
    - **New verification**: `scripts/verify/reception.ts` — grid squareness, the door bearing,
      the gap to the group of flights, the building standing outside the built site with real
      belt beyond it, every leg clearing the building and every zone envelope, the two east legs
      stopping at the compound's edges rather than running through it, the chain connecting end
      to end, and every leg being axial rather than diagonal.

15. **Colour & Legibility** ✅ — the `IDENTITY` colour family alongside `PALETTE` (per-project
    liveries, crew clothing, bay signage, roof trim), the green belt, stadium floodlights, and
    a day rig rebalanced by cutting fill rather than raising exposure. See Day/night colour
    system below.
16. **Living Airfield** ✅ — the departure rebuilt as a `CurvePath` of straight legs and
    fillets with explicit Euler orientation, Ready/Review/Hold readiness (`lib/hud/readiness.ts`)
    that step 9 obeys physically, a Control Tower that grants clearance
    (`uiOverlaySlice.towerClearances`, session-only), four floodlights, instanced trees, and
    sequenced approach strobes.

### Day/night colour system

Both themes describe the same airport under different light; neither is "the other one with
the exposure changed". `lib/three/palette.ts` is the single source and `app/globals.css`
mirrors it for the DOM — keep both in sync.

**Roles, not objects.** Every `.glb` structure used to be tinted toward one `palette.slate`
value, which is exactly why the scene read as a single material: all slate at night, all
near-white by day, with the terminal indistinguishable from the hangar.
`useThemedStructureTint(scene, colour, blend)` now takes the target as a **parameter**, and
each component passes its own role (`structureTerminal`, `structureTower`,
`structureHangar`, `structureTank`, `structurePier`, `structureMast`). Add a new structure
family, add a role.

**Night** — a dark, physically-plausible airfield, not a neon one. Infrastructure is dark,
buildings and aircraft are the bright things, and saturated colour is rationed:

| Surface | Value |
|---|---|
| Sky / fog | `#05080C` |
| Undeveloped ground | `#0A0F14` (below the paving, so the airfield sits *on* something) |
| Apron / paving | `#141B21` / `#161D24` |
| Terminal | `#202A33` — the brightest structure, with warm-white `#DCEBFF` lit windows |
| Control tower | `#101820` — the darkest, carried by its cyan `#00D9FF` cab glazing |
| Hangar / fuel | `#27333D` with amber safety lighting |
| Piers / masts | `#18222B` |
| Aircraft | pearl white `#E8EEF2` over the model's own livery texture |

**Day** — a daylight counterpart with its own hue separation: dry airfield grass `#8A9873`
underfoot, warm concrete `#AEB4B6` aprons, distinctly darker asphalt `#6F767B`, and pale
structures that are light **but not white**. Lit windows and lamp heads switch off, because
lamps blazing under a midday sun read as someone having forgotten them.

**Three families, not one.** `PALETTE`'s saturated tokens are a DATA channel. `IDENTITY`
(indigo `#4C6FD6`, ochre `#C89A3C`, rust `#C2673F`, sage `#5E9B7A`, plum `#8A5AA8`, steel
`#4E7C93`) is the MATERIAL channel — what a thing is painted, as opposed to how it is doing.
`TYPE_LIVERY` is the CLASSIFICATION channel, for aircraft only. Two rules keep all three
working:

1. **Hue-disjoint from status.** No identity or livery hue is a green, a pure amber or a
   red, so a coloured hull can never be misread as "delayed". Sage is the closest call in
   IDENTITY and is deliberately desaturated and blue-shifted well clear of `emerald`; the
   livery magenta is the closest in `TYPE_LIVERY` and sits well clear of `coral`.
2. **Mid-value, every one.** Each sits around L\* 50–62, which is what lets one hex read
   against a near-black night apron AND a near-white day one — a pastel disappears on white,
   a neon glares on it. Themes then adjust **lightness only**, never hue or saturation, via
   `identityFor()` / `liveryColorFor()` in `lib/three/sceneTheme.ts` (`identityShift`:
   +0.08 night, −0.08 day). A colour that moved with the time of day would stop being that
   thing's colour.

**`TYPE_LIVERY` — aircraft wear their project TYPE (Phase 28).**

| Type | Hull | Accent |
|---|---|---|
| Client Project | `#4A6FC9` deep blue | `#35D6F0` cyan |
| Company Product | `#6E4BC4` dark violet | `#E14FD0` magenta |
| Unclassified | `#7C8794` bare metal | *none* |

Hulls previously drew a per-project hue from `IDENTITY` by fleet index. That made every
aircraft individually identifiable and made the fleet as a whole say nothing — you could
tell A1 from A2 but not client work from internal product, which is the split the business
manages by. Per-project identification moved to the gate numeral and the label card, which
carry the project's *name* and never ran out at seven. The change also removed a live bug:
`AircraftInstances` passes the FILTERED order, so an index-derived colour renumbered every
hull the moment a filter chip was clicked.

Unclassified is deliberately **unpainted**, not a sixth colour: bare metal is the honest
reading of "nobody has said what this is", and it makes the classification gap visible on
the apron rather than hiding it behind a pretty hue.

**Where the accent can and cannot go.** An `InstancedMesh` carries ONE per-instance colour
attribute, which multiplies the material's base colour; there is **no per-instance
emissive**, and splitting the hull material per type would double the fleet's draw calls and
glow the whole fuselage besides. So the accent lives on geometry of its own — an instanced
stand ring in unlit `MeshBasicMaterial` at `toneMapped={false}`, where the per-instance
colour *is* the emitted look and bloom picks it up — plus the de-instanced hero aircraft,
which has a material of its own.

`IDENTITY` keeps everything else: crew clothing, check-in bay signage, roof trim, service
vehicles. It is no longer used for hulls.

**Accent and status are fixed across both themes**, because they encode data and a status
colour that shifts with the time of day stops being readable as status:

| Token | Value | Means |
|---|---|---|
| `accent` | `#00E5FF` | selection / active / focus / gate signage — **never** a status |
| `emerald` | `#35E07F` | on time, delivered |
| `amber` | `#FFB52E` | at risk, in progress, **and all hazard/taxiway markings** |
| `coral` | `#FF4D5A` | delayed, error |
| `violet` | `#5B3FBF` | DOM chrome only — see below |

The old rule "violet is reserved for account/collaboration affordances and never encodes
status" is **superseded in the viewport**: violet now means "internal product" there, via
`TYPE_LIVERY`. The DOM's `--color-brand-violet*` tokens are unaffected, because they were
only ever used by account chrome this dashboard does not have.

**The DOM chrome is GLASS (Phase 28), reversing Phase 12.** That phase recorded "the
reference chrome is FLAT and near-opaque — there is no frosted glass, no backdrop blur"; it
was sampled from a different reference, and the current one is glassmorphic throughout.
Chrome tokens in `app/globals.css` are now translucent (night panel `rgba(15,23,42,0.62)`,
border `rgba(255,255,255,0.10)`) and are layered by ALPHA rather than by three flat greys —
night lifts a surface by adding white, day by adding ink, because the scene behind is bright
rather than near-black. Two consequences worth knowing:

- **A chrome token alone is not glass.** It only makes a surface translucent; without the
  blur the scene reads straight through and the panel looks washed out. Background and blur
  ship together as the `.ops-glass` / `.ops-glass-bar` / `.ops-glass-toolbar` utilities, and
  a component must never hand-roll `backdrop-filter`.
- **The low quality tier drops the blur.** It is a per-frame compositor pass over a live
  WebGL canvas. `ExperienceRoot` mirrors `qualityTier` to `data-quality` on `<html>` and the
  CSS pays for legibility with opacity instead.

Two surfaces stay near-opaque on purpose: `--color-chrome-callout` (a 3D-anchored card must
read against arbitrary scene content and sits over moving geometry, where a blur is both
expensive and unstable) and the modal scrims.

Two deliberate consequences: taxiway centrelines are amber rather than the accent (real
taxiway markings are yellow, and it keeps cyan meaning "you selected this"), and runway edge
lights are cool white while taxiway edge lights are cyan — the same split a real airfield
uses, which makes the runway legible from the establishing shot without any labelling.

The token formerly called `teal` is now `accent`: it is a role, and its value moved to cyan.

**Bloom SHIPS — on three's own composer.** This paragraph used to read "bloom and ambient
occlusion were requested and cannot ship". That was true only of the
`@react-three/postprocessing` wrapper, which does crash this three.js version (the Gotcha
below still stands and that package must not come back). **three ships its own
`EffectComposer`, `UnrealBloomPass`, `GTAOPass`, `BokehPass`, `SMAAPass` and `SSRPass` in
`three/examples/jsm/postprocessing/`, already installed, on a completely different code
path.** `components/experience/PostProcessing.tsx` builds that stack; it is verified
working here, on the software renderer, at `?tier=medium`.
Two structural rules make it safe:
* **`QualityGovernor` owns the ONLY `useFrame(cb, 1)` in the app.** R3F disables its own
  render for any priority above 0, so two priority-1 subscribers would each draw the frame.
  `PostProcessing` publishes its composer through `lib/three/composer.ts` and the governor
  calls it. Never give a second component render priority.
* **A composer failure degrades, it does not blank.** It is constructed in an effect inside
  `try/catch` (never `useMemo` — a throw during render is rethrown by `CanvasImpl` and
  unmounts the whole tree), smoke-tested with one render plus a `gl.getError()` check
  against the documented `37442`, and it listens for `webglcontextlost`. On any failure the
  composer is dropped and the scene renders plain.
Emissive materials at `toneMapped={false}` and the additive light pools remain — they are
what bloom now has something to bloom.

## Commands

### company-airport (frontend)
- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` — ESLint, no `--fix`
- `npm run verify:focus` — click-to-focus geometry, in plain node: bounds measurement
  (nested groups, invisible objects, an InstancedMesh whose matrices were written after a
  cached box, degenerate inputs) and camera framing (every kind inside the frame, the
  distance ladder monotonic, the aspect rule, and agreement with the authored keyframes).
- `npm run verify:reception` — the client reception's siting and its two roads, in plain node:
  grid squareness, the door bearing, the gap to the group of flights, both roads clearing the
  building and every zone envelope, the two east legs stopping at the operations compound's edges
  rather than running through it, the chain connecting end to end, and every leg being axial.
- `npm run verify:routes` — departure/delivery route geometry, in plain node (no browser).
  Marker ordering, ground contact, centreline adherence, touchdown on the client strip and
  runway separation. Milliseconds, where a screenshot of the same claim costs minutes.
- `npm run verify:e2e` — the browser end-to-end pass. Needs Postgres up, the backend on 3001
  (started FIRST) and `npm run dev` on 3000, plus a one-time `npx playwright install
  chromium`. Drives the real app against the real database: tower numbers vs the API,
  progress agreement, readiness behaviour, the full delivery run, and the eight required
  screenshots (written to `verification-shots/`).
- `npx tsc --noEmit` — standalone typecheck
- `node scripts/normalize-model.mjs --strip-unlit` — drops `KHR_materials_unlit` from a
  downloaded asset so it becomes a normal PBR material (see Gotchas).
- `npm run models:generate` / `models:fetch` / `models:normalize` / `models:person` /
  `models:floodlight` — asset pipeline (generate + Meshopt; fetch a Sketchfab model; normalize
  the airliner, the character, the stadium light)

### company-airport-api (backend)
- `docker compose up -d` — **must run first**; starts local Postgres on port **5433** (not the host's own Postgres on 5432). Prisma commands and `npm run start`/`start:dev` fail without it.
- `npm run build` / `npm run start` / `npm run start:dev`
- `npm test` / `npm run test:e2e`
- `npm run format` — Prettier (`singleQuote: true, trailingComma: "all"`)
- `npm run lint` — ESLint with `--fix`
- `./node_modules/.bin/prisma <command>` — no npm script wrapper for Prisma

### company-airport-ai (AI service)
- `./.venv/bin/python -m uvicorn app.main:app --port 8000`
- `./.venv/bin/python -m pytest -q`
- `./.venv/bin/python -m ruff check .` / `./.venv/bin/python -m ruff format .`

### Repo tooling (`.claude/`)
- `/verify-repo` — the cross-project build/lint/test pass (brings the Postgres container up first).
  Prefer it over running the three projects' checks by hand. It proves the code COMPILES;
  it cannot prove an aircraft reaches the client or that the tower agrees with the database.
  `npm run verify:e2e` in `company-airport` is the other half, and neither subsumes the
  other — run `/verify-repo` first, the driver second.
- `/implement-phase` — the roadmap-phase workflow; scopes work to one phase of the Roadmap above.
- `/website-cloner` — visual design cloning. Its `scripts/` also hold `video-frames.mjs`, which
  frame-samples a video by seeking a `<video>` in headless Chromium (there is no ffmpeg here).
- `.claude/settings.json` runs a `PostToolUse` hook that Prettier-formats any edited
  `company-airport-api/src/**/*.ts`. Expect those files to change right after an edit; don't
  hand-run `npm run format` on them.

## Gotchas

- **Light fixtures read as scattered unless every run shares one cadence.** The perimeter road
  and Taxiway Alpha were lit at 34 and 46 units with setbacks of 2.2 and 4, and the road's masts
  alternated sides by index — a deliberate zig-zag, on the reasoning that it reads as a road
  rather than a fence. It does not; it reads as untidy, which is the check-in-queue lesson again
  (offsetting every lane the SAME way is what looks laid out). `AirfieldLighting` now shares one
  `ROAD_MAST_SPACING`, one `MAST_SETBACK` and one `ZONE_MAST_INSET`, places every run single-
  sided, ROUNDS the mast count rather than flooring it (flooring always lands the realised step
  above the nominal, and by a different amount on every run), and runs a merge pass that drops
  any mast within `MAST_MERGE_RADIUS` of one already placed — road runs, taxiway columns, zone
  corners and runway approaches are each even on their own but overlap each other. Note the
  merge makes the count data-dependent, so the capacity had to move into each `<Instances>`
  key; without that, a fleet change would overrun drei's buffers and freeze the masts.
  **Adding lighting ALONG the roads themselves was asked for and then withdrawn** — street lamps
  first, then ground lights — so do not reintroduce either without asking.
- **When a building must have a straight road to somewhere, the ROAD picks the building's
  line — not the other way round.** The reception was sited first (a corner that looked empty)
  and its road then had nowhere straight to go: the operations compound straddles z = 105 and
  blocks every line through it, and the three units between that compound's yard and runway 1's
  southern end cannot hold a road. Half a dozen sitings were tried before the right one. Site a
  landmark that needs a route by solving the route first, and read a dogleg, a detour or a
  hand-off to existing paving as "the building is in the wrong place", never as "the road needs
  another waypoint".
- **A structure on bare grass reads as dropped, however well it is placed.** The reception was
  correctly sited, correctly rotated and correctly connected, and still looked wrong beside the
  operations compound's paved slab, because it had only a 3-unit road and a 9-unit circle drawn
  across belt grass. Pave the same envelope that `PAVED_STRIPS` already excludes planting from —
  reusing the one rectangle means the paving and the exclusion cannot drift apart — and note
  that the exclusion entry alone is invisible: it stops grass growing there and draws nothing.
- **A downloaded asset may be UNLIT, and nothing about it looks wrong until it is in the
  scene.** `client-reception.glb` shipped `KHR_materials_unlit`, which three loads as a
  `MeshBasicMaterial`: it ignores every light, takes no shadow, and carries no
  `roughness`/`metalness`/`envMapIntensity` for `useThemedStructureTint` to write — so the
  building would have looked identical at noon and midnight and sat outside the day/night
  colour system entirely. `gltf-transform inspect` reports it under `extensionsUsed`, which is
  worth reading on every download for exactly this. `normalize-model.mjs --strip-unlit` drops
  the extension (and its `extensionsUsed` declaration, or a reader may still take the unlit
  path); the base colour texture is unaffected.
- **You cannot cut a hole in a downloaded shell, so an entrance is built in FRONT of the wall,
  never behind it.** The obvious move — model the recess as a box set back into the facade —
  fails twice over: the shell's own wall is opaque and simply occludes it, and the recess's
  front face is coincident with that wall and z-fights. The working shape is a flush unlit
  panel a hair proud of the facade (`+0.03`) reading as the dark interior, with jambs and a
  lintel standing PROUD of it to give the opening its edge thickness. Unlit matters: a
  standard material there picks up the key light and turns the doorway into a pale patch
  brighter than the wall around it.
- **`CheckInCanopy`'s roof-occlusion arithmetic applies to the FOCUS elevation too, not just
  to step 2.** A roof at height h hides about `h / tan(elevation)` of the floor behind it. The
  `clientReception` focus profile views the building from 22 degrees up, so a 3-unit porch
  roof would hide 7.3 units of floor — more than any sensible porch is deep, i.e. it would
  roof the people out of the one view that exists to look at them. Check a new profile's
  elevation against any overhang before authoring one, and prefer figures standing AT the
  threshold, where nothing can occlude them from any angle.
- **The focus distance ladder catches real errors, twice in one phase.** `scripts/verify/focus.ts`
  asserts that bigger subjects are framed further away, and it fired both times a
  `clientReception` profile was authored by eye: first framing a 22-unit building INSIDE the
  14-unit control tower's distance, then — after the building was enlarged — outside the
  44-unit terminal's. Treat a ladder failure as "the profile is wrong", not "the ladder needs
  reordering". Note also that a rotated building's `SUBJECTS` entry must use its ROTATED
  extents: `worldBoundsOf` measures the turned box at runtime, so a subject built from the raw
  width and depth tunes the profile against a building shaped differently from the one on
  screen.
- **A route's bounding box is the wrong grass exclusion for anything that turns a corner.**
  `PAVED_STRIPS` is `Envelope[]`, and `CREW_WALK` gets away with one box only because its legs
  are nearly axis-aligned. The reception's first, diagonal routing would have stripped the
  grass from a 28 x 50 rectangle of open field to pave a 3-unit road across it. `pavingAlong()`
  steps small envelopes along each leg instead. (The straight, grid-aligned routes that
  replaced it would have been fine either way — but the helper is what makes that a choice
  rather than luck.)
- **A road is ALLOWED to touch the thing it connects to, and an assertion that forgets it
  fails on correct geometry.** Two of the reception's route checks failed on their first run:
  the apron road starts inside the gate apron's clearance ring, and the fuel road ends on the
  compound's edge. Both are what "connects" means. `collectRouteOffenders()` already encodes
  this by excluding a departure route's own origin zone; a new route check needs the same
  exclusion, or it reports a fault that is actually the feature.
- **Reusing a canvas face builder brings its HARD-CODED heading with it.**
  `buildCompanyStatsFace` drew the literal string `'COMPANY AERODROME'`, so the client
  reception's plaque — three real counts, correctly derived, correctly memoized — announced
  the wrong building. It now takes a `title` parameter defaulting to the terminal board's own,
  so the original call site is unchanged and any new one must state what it is. Nothing about
  this is visible in a type signature, a typecheck or a lint pass; it is only visible in a
  rendered frame, which is exactly what the SCREENSHOT convention is for.
- **A sign small enough to be unreadable is worse than no sign.** The same plaque shipped at
  3.4 units first and rendered as an illegible smudge against the door jamb — which reads as a
  texture fault rather than as signage. Size a canvas-texture panel against the distance its
  focus profile actually views it from (76 units here), and give it an opaque backing board:
  light lettering laid straight onto a photographic concrete facade disappears into the wall,
  which is why `TerminalSignLights` mounts its name panel on a board too.
- **The terminal asset's name is baked in, so the building is re-named with a PANEL.**
  `terminal-building.glb` carries the word "AIRPORT" as moulded geometry plus texture — there
  are no glyph nodes to address and no way to re-letter it in place. `TerminalSignLights`
  therefore mounts an opaque dark board over it carrying lit "TERMINAL" lettering, drawn with
  `signFace.ts` (the 2D-canvas path — the ban is on drei's `<Text>`/troika SDF pipeline, not
  on glyphs). Two things that took a render each to get right, and could not be reasoned out
  from the constants: the board must be **34 wide**, because the baked word spans ~29 of the
  44-unit facade and a 27-wide board left the leading "A" and trailing "RT" showing; and it
  sits at **0.85 of the building height**, because the lettering is high on the facade just
  under the roofline and a board at 0.8 sat three units below it. The board is also NOT
  theme-gated, unlike the marquee — hiding it by day would put the wrong word back on the
  building.
- **Scene geometry is sized against the PEOPLE, not against the building.** The check-in
  gates were 3.5 units wide by 3.4 tall, which looks right against a 44-unit facade and is
  four to five figures wide against the 1.7-unit baked crowd — the queue read as ants at a
  hangar door. Anything a person stands next to, walks through or queues at gets checked
  against `PERSON_HEIGHT`, not against the structure it belongs to.
- **Rotating the airfield's axis is a TYPE change, deliberately.** `RunwaySpec` went from
  `{centreZ, minX, maxX}` to `{centreX, minZ, maxZ}` when the field turned north-south. That
  is what made the compiler enumerate all eight consumers — paving, paint, edge lights,
  strobes, approach masts, routes, the portfolio framing and the client strip — instead of
  letting each one keep compiling while drawing its geometry across the aprons. Renaming the
  fields was the cheap half; the value was that nothing could survive the rotation silently.
- **A ground plane rotated −90° about X maps its own width to world X and its own height to
  world Z.** So a Z-aligned runway is `planeGeometry(width, length)`, not
  `planeGeometry(length, width)` — and its marking texture, drawn long-side-along-the-canvas,
  needs `texture.center.set(0.5,0.5); texture.rotation = -Math.PI/2` to match. Without the
  turn every stripe and numeral is painted ACROSS the strip and it reads as a ladder.
- **The staggered threshold is load-bearing, in either orientation.** Runway 2 starts at
  z = −145, fifteen units north of runway 1's end, so the service stream's eastward crossing
  to reach it passes over grass rather than over runway 1's pavement. `verify:routes`
  asserts exactly that clearance — pull runway 2's northern end back level with runway 1's
  and the assertion is what tells you why you cannot.
- **The hero stand sits between the apron and the taxiway, so gate departures cannot taxi
  straight at Alpha.** That is the site plan's arrangement and it is correct; the consequence
  is that every gate route runs NORTH out of the apron first, onto a clear lane between the
  apron's envelope and the landside row's, and crosses to Alpha there. The service stream has
  the mirror problem (the fuel farm sits directly east of the service pad) and uses its own
  lane to the south. Both lanes are named constants in `departureLayout.ts`, and
  `assertGroundRouteClear()` is what catches it if a zone moves into one.
- **A derived hold short must be abeam its threshold, or `roundedPath` renders a wobble.**
  Runway 1's authored hold short sits 2 units east of its threshold for historical reasons.
  Reproducing that offset on runway 2 gave a 2-unit jog between two nearby x values, which
  the fillet logic turns into a visible S-bend on the taxiway. Derived runways put the hold
  short directly abeam, and the service route's turn column then IS the hold short.
- **Route markers are sampled, so the sample count is a correctness parameter.** The
  delivery path is ~900 units long; at the departure route's 600 samples the rotate mark
  landed a fraction PAST the true wheels-up point, which put the "still on the ground" phase
  a few centimetres in the air. `getDeliveryRoute` samples at 2400. Sampling happens once
  per route and is cached, so precision here is nearly free — and a mis-sampled marker is
  silent, because the aircraft still flies a plausible-looking path.
- **`WORKS_AREA` was a zero-width rectangle for two phases and nothing said so.** It clamped
  its x range to the departure board's and gate apron's CLEARANCE envelopes, which are 4
  units apart, and then inset 2 from each side — leaving `minX === maxX === −74`. The
  consequences were entirely silent: the hardstanding entry in `PAVED_STRIPS` covered no
  ground, so the tree band could plant through the parked plant, and `PARKED_TRUCKS` (which
  offsets ±5.5 from that centre) stood outside its own compound. It derives from FOOTPRINTS
  now, with a dev assert that `maxX > minX`. **When one derived envelope is clamped between
  two others, check the arithmetic against their actual spacing rather than trusting that
  the expression looks reasonable.**
- **A store invariant stated in a comment is not enforced.** `store/types.ts` said "a project
  at readiness 'hold' can never be added — grantClearance refuses it", and `grantClearance`
  did no such thing; only `ClearanceBanner` hiding its button kept it true. Physics was safe
  because `canDepart` independently returns false for a hold, but any other caller — a story
  action, a driver, a future panel — could have cleared a grounded project past its own hold
  reason. The guard is in the slice now. **The store owns its invariants, not the DOM.**
- **The right panel renders only the ACTIVE tab, which makes a missing hook look like a
  passing check.** `[data-takeoff]` lives on the Overview tab. A driver that navigates
  through the breakdown and then reads `el.hasAttribute('disabled')` gets `null` for "the
  element is not there" — which is not "the button is enabled" and is not "the button is
  disabled" either. Click `[data-panel-tab="overview"]` first. `ClearanceBanner` has the
  same shape of trap for a different reason: it is scoped to the Optimization and
  TakeoffDestination modes, so it is genuinely absent anywhere else and must be looked for
  where it lives.
- **A geometry claim should be checked in node, not in a browser.** `npm run verify:routes`
  imports the real layout and route modules under node's native type stripping (via
  `scripts/verify/_resolve-hook.mjs`, which resolves the `@/` alias and stubs `@/store` —
  the only thing the layout modules take from it is the `SceneStep` enum) and asserts marker
  ordering, ground contact, centreline adherence and touchdown placement in milliseconds.
  Two notes: node's strip-only mode REJECTS TypeScript `enum`s, so the stub uses a frozen
  object; and `tsconfig.json` excludes `scripts/verify` because those files import with
  explicit `.ts` extensions, which the app's `bundler` resolution rejects.

- **The headless settle probe is now `[data-transitioning]` on the root shell.**
  `[data-step-index="0"]` died with `OpsToolbar`. Wait for the attribute to APPEAR (the
  opening cinematic starting) and then to disappear; a check run immediately after `goto`
  passes spuriously, in the window before the transition begins. The rest of the
  browser-verification advice below still applies verbatim — `deviceScaleFactor: 1`,
  multi-minute timeouts, `el.click()` inside `page.evaluate`, and `data-*` hooks rather
  than text search. The current hooks are `data-portfolio-filter`, `data-rail-item`,
  `data-panel-tab`, `data-timeline-flight`, `data-project-panel` (also
  `data-board-project-panel`), `data-camera`, `data-takeoff`, `data-play-story`,
  `data-story-beat` / `data-story-skip` / `data-story-exit` / `data-story-shield`,
  `data-assign-employee` / `data-assign-confirm`, and — added in Phase 29 —
  `data-departure-state` (the selected aircraft's discrete delivery-run state, on the root
  shell), `data-flight-status` / `data-progress-pct` (on the right panel),
  `data-delivery-banner` / `data-confirm-delivery`, `data-tower-stat` /
  `data-tower-stat-value`, and `data-unstaffed-project`.
  **`data-departure-state` is the hook that makes an arrival checkable at all.** Departure
  PROGRESS is a per-frame scalar and deliberately never enters the store, so before it a
  driver could only guess a number of seconds and hope; the discrete instance states are
  already store values written only on change, so mirroring them onto the DOM costs nothing
  and turns "did it reach the client?" into something a script can wait for.
- **A zone envelope that a taxi route clears by a fraction of a unit is a trap primed to
  fire.** The service pad's departure route swung west to x = 113.7 while `heroStand`'s
  envelope ended at x = 114 — three tenths of a unit, declared nowhere. Moving the FUEL
  FARM (a zone the route never goes near) changed `CONTENT_BOUNDS`, which moved
  `SITE_CENTRE`, which moved the destination, which re-shaped the route's fillets and
  pushed that excursion 0.4 units west — and `assertGroundRouteClear()` failed naming
  `heroStand`, a zone nobody had touched. **Read the assert's zone name as "where the route
  ends up", not "what you just edited".** When it fires after an unrelated move, print the
  crossing point (`collectRouteOffenders` is four lines from being able to log it) rather
  than bisecting edits; the coordinate says immediately which end of which zone is tight.
  `heroStand` now sits at x = 72 with 3.7 units of margin.
- **A soft-deleted employee stays on every project crew unless the JOIN filters for it.**
  `ProjectEmployee` rows survive a soft delete on purpose — history is never destroyed —
  so `where: { unassignedAt: null }` alone kept departed people staffing projects forever.
  That is not a display bug: team size, their skills and their experience all feed
  `deriveReadiness`, `deriveVelocity` and `deriveSkillGap`, so a project could read fully
  crewed and flyable with nobody actually on it. Filtering it (`employee: { deletedAt:
  null }`) moved one project from `review` with one member to `hold` with none — the empty
  team grounding rule finally firing on a project that had always deserved it. The symptom
  that exposed it was the right panel showing "Team 4" beside "Crew · 1", because the tab
  count used `teamEmployeeIds.length` while the list resolved ids against `employees`.
  **Any future read that joins through a soft-deletable entity needs the same filter.**
- **The establishing shot's distance is set by the site's WIDTH, and pulling the camera in
  does not fill the frame — it crops.** The content is 335 units across and 168 deep; at
  fov 46 on a 16:9.5 viewport, fitting the width needs 234 units of standoff and fitting
  the depth needs 127, so width binds at every elevation. Coming in from 290 to 232 duly
  cropped the terminal off the left edge. Fill comes from ELEVATION instead, because depth
  projects to screen height by `sin(elevation)`: 31° → 40° took the built strip from 33% of
  the frame to 45% at the same standoff. Also note the look-at's sign — aiming NEARER
  (larger z) pushes distant geometry UP the frame; raising the look-at's Y does the
  opposite and fills the top third with sky.
- **Verify a camera framing by PROJECTION before spending a screenshot cycle on it.** At
  one frame per second a settle costs two minutes, so eyeballing a pose is several hours of
  guesses. Build a throwaway script that constructs a `PerspectiveCamera` with the candidate
  pose and calls `.project()` on each zone centre — it reports in seconds which components
  fall outside the chrome-free area and what the vertical fill is, across a dozen candidates
  at once. The screenshot then confirms one answer instead of searching for it.
- **A verification hook must live on the element whose content it describes.**
  `StoryCaption` put `data-story-beat` on the wrapper and the caption text inside an
  `<AnimatePresence mode="wait">`. The wrapper re-renders at the new beat index
  immediately, while the outgoing caption stays mounted through its exit animation — so
  for the length of that exit the hook named beat N while the DOM still showed beat N−1's
  text, and the driver faithfully recorded the wrong caption for the beat. Since the beat
  SEQUENCE is the correctness claim for story mode, that made the whole check untrustworthy.
  Hooks go on the animated child. The same applies to any `AnimatePresence`-wrapped content
  a driver reads.
- **A story beat with no camera move is nearly invisible to a polling driver.** `goToStep`
  early-returns when the step is unchanged, so two consecutive beats on the same mode (the
  hold script's `crew` then `grounded`, both `Optimization`) produce no transition to wait
  on — `StoryDirector`'s synchronous fallback starts the dwell immediately. Under
  `?storyDwell=0.1` that beat lasts ~700 ms, which fell between a driver polling at 1200 ms,
  and the run recorded `intro,breakdown,crew` for a script the beat dots plainly showed as
  four long. Compressing dwells and polling slowly are the same mistake twice: size the poll
  interval against the SHORTEST scaled dwell, not against the transition time.
- **Editing any file while a headless driver is mid-run restarts what it is measuring.**
  Fast Refresh remounts the tree, the opening cinematic replays, and a settle that was
  nearly done goes back to zero — at ~1 fps that is two minutes lost per edit, and a story
  run in progress is simply invalidated. Batch edits and apply them between runs. Editing
  `airportLayout.ts` is the worst case, since almost everything imports it.
- **`next dev` writes its errors to the terminal that launched it.** If a dev server is
  already running when you start work, its output is unreachable — a 500 shows you the
  overlay HTML and nothing else. `curl -s localhost:3000/ | grep -oE "Error: [^<\"]{0,200}"`
  extracts the message from the error page, which is enough to tell a layout-invariant
  throw from a syntax error; for anything needing server-side `console.log`, kill it and
  relaunch with `npm run dev > some.log 2>&1` so stdout is yours.
- **`sed`/`cp` surgery on a nested object literal drops the opening line silently.**
  Rewriting `heroStand`'s comment block with an Edit whose `old_string` began below the
  `heroStand: { id: 'heroStand',` opener deleted those two lines, leaving a syntactically
  invalid file whose reported error was 45 lines further down (`'const' declarations must
  be initialized` at `servicePad`). tsc and the parser both blame the point where the
  structure finally breaks, not where it broke. When editing inside `AIRPORT_ZONES`, keep
  the zone's opening line inside the matched text.

- **`useFittedModel` scales UNIFORMLY by `Math.min` over the bay axes you supply, so every
  extra axis can only SHRINK the model.** A bay naming all three axes is not "more
  constrained", it is a silent minimum: the terminal's `{ width: 44, depth: 22, height: 12 }`
  had only `depth` binding, and raising the other two to suit a wide flat building would have
  bound instead and handed back a 19-unit terminal. Bind the ONE axis you care about and let
  the asset's own proportions follow — or bound every axis deliberately, as `ModelBay` exists
  to allow for the check-in desk. Either is fine; a bay that names axes it does not mean is
  not.
- **A model's bounding box is a claim about the FILE, not about the building.** Two separate
  passes now have to agree: `scripts/measure-model.mjs` on the shipped asset, and
  `TERMINAL_MODEL_SIZE` in `airportLayout.ts`, which `Terminal.tsx` checks the runtime fit
  against in dev. This is the third asset in this repo whose `Box3` was poisoned by geometry
  nobody could see (after the stadium light's backdrop quad and the Sketchfab collision
  proxy), and the first where the pollution came from **our own build pipeline**:
  `extract-model-region.mjs` cuts by plan-view footprint in GEOMETRY space, and
  `normalize-model.mjs` then runs `flatten()` + `join()`, which merges by material — so a few
  hundred stray triangles from a neighbouring building get welded in with their world offset
  baked, and the box grows to span the gap between the two. Prefer `--keep-mesh <regex>` when
  the pack keeps one named mesh per structure; keep the footprint cut for packs genuinely
  welded into one mesh.
- **Growing a drei `<Instances>` block's `limit` does NOT resize its attribute buffers.**
  drei sizes the `InstancedMesh` when the block mounts, so the frame after the roster gained
  a ninth employee wrote past the end of an eight-slot buffer. The symptom is
  `WebGL: INVALID_VALUE: bufferSubData: srcOffset + length too large` in the console and then
  **a frozen crowd** — the block keeps drawing its last good frame, so it looks like the
  animation stopped rather than like a buffer fault, and nothing throws. Put the capacity in
  the **key** (`` key={`${part.key}-${limit}`} ``) so a change remounts and reallocates. Every
  block whose limit is data-driven needs this: the crowd, the queue barriers, the fleet, the
  jet bridges, the portfolio fleet and its destinations. Blocks sized by a constant do not.
- **A rigged character with no animation clips bakes its BIND pose, which is usually an
  A-pose.** `normalize-person-model.mjs` asserted the opposite in a comment ("the pose lives
  in the glTF node hierarchy and three.js reproduces it exactly") and was wrong:
  `gltf-transform inspect` reports "No animations found", and the scene bbox is 2.0 wide by
  2.0 tall — arms as wide as the figure is tall. `personModel.ts` poses the arms down before
  `updateMatrixWorld` and then checks the SILHOUETTE (width/height under 0.55), because a
  wrong rotation axis still renders a plausible person from above. Two things about that rig
  that are not guessable: the swing axis is the bone's local **X** (Y twists, Z lifts), and
  **both arms take the same sign** — the right-side bones carry a mirrored local frame, so
  negating the angle for the right arm swings it further out and up. Solve it against the
  real bone chain, do not reason about it.
- **This machine renders the scene at roughly 0.7-1.0 fps headless**, so any animation
  shorter than a few seconds gets one or two frames and CANNOT be verified from screenshots.
  Two consequences for a driver: shots taken closer together than a frame time return the
  SAME image (five shots 450 ms apart produced a byte-identical set, which reads exactly like
  a frozen scene and is not one), and a pixel diff is the only honest way to tell motion from
  stillness — crop the scene region, count differing pixels, and expect roughly 1% between
  frames a second apart. Measure the real rate first with a `requestAnimationFrame` counter
  before concluding anything about motion.
- **Do not run `npm run build` while `next dev` is serving — it breaks the dev server, and the
  symptom points nowhere.** The production build rewrites `.next` under the running dev server,
  which then answers its own chunk requests with **500 and an empty body**. The page still
  returns 200, the HUD still renders (the rail, the filter chips, all of it), and the only
  visible difference is that `<canvas>` is never created and every project count reads 0 — which
  looks exactly like a data-layer failure or a WebGL crash, and is neither. Two further traps:
  the failing chunk name appears only in the browser's network log, not in the page HTML, so the
  documented `curl … | grep -oE "Error: …"` probe finds nothing; and if the dev server was
  started outside this session its stderr is unreachable. `rm -rf .next` and relaunch. This is
  the Next.js twin of the `nest build` gotcha below — same cause, same shape.
- **Do not run `nest build` while `nest start --watch` is running.** The build rewrites
  `dist/` under the watcher, which dies with a `requireStack` module-resolution error against
  `dist/main.js`. The port then goes quiet and every request fails with a connection error
  that looks like a code fault. Stop the watcher, build, restart.
- **A create DTO and an update DTO disagree about `null` unless you make them agree.** The
  roster form's project picker sends `projectId: null` for "Unassigned";
  `isValidUpdateEmployee` accepted null and `isValidCreateEmployee` did not, so adding an
  employee without a project failed with a 400 the user could do nothing about — while adding
  one WITH a project worked, which is why it survived three passes of manual testing. When a
  form can submit a field as absent, a value, or explicitly empty, all three have to be
  spelled out in both guards.
- **`Employee.email` is `@unique` with no soft-delete-aware partial index**, so a soft-deleted
  employee still occupies their address. `EmployeesService.create` therefore RESURRECTS that
  row (clears `deletedAt`, applies the new values, keeps the id) rather than failing on a
  constraint the user cannot see or clear. Any future soft-deleted entity with a natural key
  needs the same decision made explicitly.


- `prisma migrate dev` fails outright in this environment with "environment is non-interactive" (no TTY) — even `--create-only` errors if the diff has any destructive-change warning (e.g. a new `@unique` constraint). Workflow that works here: `prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > prisma/migrations/<name>/migration.sql` to hand-generate the SQL, then `prisma migrate deploy` to apply it non-interactively. For a full schema replacement on the local dev DB (safe only because it's empty/disposable), drop and recreate the `public` schema first (`DROP SCHEMA public CASCADE; CREATE SCHEMA public;` via `docker exec ... psql`) rather than trying to get `migrate dev` to reconcile drastically different old/new schemas.
- **Prisma 7 config is deliberate, not a mistake** — don't "simplify" it back to Prisma 6-style defaults. `prisma/schema.prisma` has no `url` in the `datasource` block (it lives in `prisma.config.ts`'s `DATABASE_URL` instead); the generator sets `moduleFormat = "cjs"` and outputs to `src/generated/prisma` (not the default location); `PrismaService` constructs `PrismaClient` with a `@prisma/adapter-pg` driver adapter. These work around real Prisma 7 breaking changes (removed inline datasource URLs, ESM-only default codegen).
- `tsconfig.build.json` in `company-airport-api` excludes `prisma.config.ts`. Without that exclusion, tsc's inferred rootDir spans the project root and `dist/main.js` lands at `dist/src/main.js` instead, breaking `npm run start:prod`.
- `company-airport-api`'s `.env` is only ever read by `prisma.config.ts` (which does `import "dotenv/config"` itself) — nothing in `src/` loaded it, so `PrismaService`'s `process.env.DATABASE_URL` was `undefined` at runtime for `npm run start:dev`/`start:prod` until `src/main.ts` gained its own `import 'dotenv/config'` as the first line (Phase 8). Any other standalone entry point that touches `PrismaService`/`PrismaClient` outside of Nest's bootstrap (e.g. `src/seed/seed.ts`) needs that same `import 'dotenv/config'` first line, or it fails with a misleading `SASL: ... client password must be a string` error instead of a clear "DATABASE_URL is undefined."
- The Prisma 7 generated client (`src/generated/prisma/`) is emitted as `.ts` source files whose *relative imports* already use `.js` extensions (`from "./internal/class.js"`), per TypeScript's `nodenext`/`node16` module convention — this only resolves correctly when the whole tree is compiled by `tsc` (as `nest build`/`nest start --watch` already do, since every sibling `.ts` becomes a real `.js` file that the `.js`-suffixed require can find). Do not try to run any script that imports from `src/generated/prisma` via `ts-node`'s raw `--transpile-only` require hook (or plain `ts-node script.ts`) — it throws `Cannot find module './internal/class.js'` because ts-node never emits those sibling `.js` files. If you need a one-off script against the generated client (like the seed script), put it under `src/` so `nest build` compiles it too, and run the compiled `dist/.../*.js` output with plain `node` instead.
- Prisma's `@map(...)` on an enum value only renames that value's *database* representation — the JSON/runtime string the generated client (and therefore the NestJS API response) uses is always the schema-defined member name. Concretely: `DataAi @map("Data/AI")` means `GET /employees` returns `"department": "DataAi"`, never `"Data/AI"`; same for `aiMl @map("ai-ml")` and `NeedsUpgrade @map("Needs Upgrade")`. Any consumer that needs the display-friendly string (the frontend's `company-airport/lib/api/adapters.ts` is the canonical example) must relabel these three enums explicitly rather than assuming the API already returns the mapped value.
- `company-airport-ai/.venv` was created with `python3 -m venv --system-site-packages --without-pip .venv` because `python3-venv`'s ensurepip isn't installed and there's no sudo access on this machine. A plain `python3 -m venv .venv` fails the same way — reuse the same workaround.
- `company-airport/app/(experience)/` is a Next.js route group (maps to `/`, not a URL segment). The root `app/page.tsx` was deliberately deleted in favor of it.
- Never derive a new array/object *inside* a Zustand selector (e.g. `useAppStore((state) => Object.values(state.flights))`) — it returns a new reference every render, which trips `subscribeWithSelector`'s change detection into an infinite update loop ("Maximum update depth exceeded", surfaced first as a `getServerSnapshot should be cached` warning). Select the underlying record/primitive instead and derive the array in the component body — every existing store consumer in this repo already follows that split (e.g. select `flightOrder` and `flights` separately, iterate in JSX) for exactly this reason.
- `eslint-config-next`'s React-Compiler-prep `react-hooks/immutability` rule flags R3F's standard imperative-mutation-in-`useFrame` pattern (e.g. mutating a `camera` destructured from `useThree()`). Fix used throughout this repo: read the live object off the `useFrame((state) => { state.camera... })` callback parameter instead of a top-level `useThree()` destructure — don't "fix" this by disabling the rule or reverting to the naive pattern. This will recur in every future `useFrame`-based scene component.
- `SceneCanvas.tsx`'s R3F `<Canvas>` uses `frameloop="always"`, not `"demand"` — continuous crowd/aircraft animation needs it. `"demand"` mode is deferred to the performance phase.
- `AERIS/` itself is the git repo (remote `github.com:sivarakshan18/Company_tech_modernization-`),
  and **`company-airport` is not actually tracked by it**. The index holds a gitlink for it
  (`git ls-files -s company-airport` → mode `160000`, commit `f87c8e9`), but there is no
  `.gitmodules` and no `.git` inside the directory — an orphaned submodule entry left behind
  when the nested repo was removed. So `git status` at the root reports NOTHING for the whole
  frontend, `git add company-airport/...` fails with "is in submodule", and every change to
  the 3D experience is invisible to version control. `company-airport-api` and
  `company-airport-ai` ARE tracked normally. Fixing it means `git rm --cached company-airport`
  and re-adding the directory as ordinary files (or re-registering it as a real submodule) —
  a repo-structure decision, so do not do it silently as part of another task.
  `company-airport` also carries a nested `CLAUDE.md` (just `@AGENTS.md`) and `AGENTS.md`,
  auto-regenerated by Next.js's own dev tooling on `next dev` — unrelated to this file, leave
  them as-is.
- This machine has no `chromium-cli` and `company-airport` has no `playwright` devDependency, so browser-verifying a frontend change means `npx playwright install chromium` (downloads to `~/.cache/ms-playwright`, one-time) then running a driver script. Node's ESM resolver won't find the npx-cached `playwright` package via `NODE_PATH` — either add `playwright` as a real devDependency, or copy the driver `.mjs` into the npx cache dir (`~/.npm/_npx/<hash>/`, found via `find ~/.npm/_npx -maxdepth 4 -name playwright`) and run `node` from there so plain ESM resolution finds it.
- drei's `<Text>` (troika-three-text, which parses/rasterizes a font on a worker + canvas and uploads an SDF texture) reliably crashes the WebGL context (`THREE.WebGLRenderer: Context Lost`, `gl.getError()` → 37442/INVALID_OPERATION) in this machine's headless/software-rendered browser (SwiftShader-class GL, confirmed via Playwright + `--no-sandbox`) — reproduced with as few as 1-2 `<Text>` instances mounted, unrelated to shadow maps or overall scene complexity (isolated by bisection). Real GPU-backed browsers render troika-three-text fine; this is specific to the sandboxed verification environment. Don't use drei's `<Text>` (or anything else that renders glyphs via an SDF/canvas texture pipeline) for in-scene 3D signage here — use flat colored geometry (bars/blocks/rings) instead and let the 2D DOM HUD carry literal text. If you need to re-verify this in the browser, watch for the same context-loss signature before concluding a change is broken — the crash is the text pipeline, not necessarily your code.
- **drei's `<Environment files>` HDRI path renders this scene PURE WHITE on the software
  renderer** — measured mean RGB 242 across the frame, with or without the post-processing
  composer, and with **no console error at all**. Both probes load, `frames={1}` bakes, no
  exception is thrown, and the canvas is simply white. It is the same class of
  environment-specific failure as drei's `<Text>`/troika losing the context here, and it is
  NOT evidence that the HDRI is wrong on real hardware. The machinery is kept and wired
  (`public/hdri/`, `SceneCanvas`'s `<Environment files>`, `HDRI_WRAP`, the credits) but
  `COLD_PRESETS` sets `hdriResolution: null` at every tier, because a white canvas is the
  worst possible failure mode and it cannot be verified fixed on anything available here.
  Flip one tier's value to `'1k'` to try it on a real GPU. **Related trap:** the first probe
  chosen was `kloppenheim_02_puresky` on the strength of its name — it is a bright DAYTIME
  sky, and using it as the night probe washed the airfield out on its own. Check a probe's
  actual `evs_cap` from the Poly Haven API, not its slug; the night probe is now
  `satara_night_no_lamps` (EV 8), a no-artificial-lamps capture, because every light in
  this scene is meant to come from the airfield's own fixtures.
- **`compress-glb-assets.mjs` is NOT idempotent — never run it over the whole directory.**
  Re-compressing an already-compressed asset runs a second `quantize` pass, and while the
  TRS-composed measurement (`measure-model.mjs`) is unchanged, the RUNTIME `Box3` shifts:
  it silently re-fitted the terminal to 44.00 x 33.80 x 73.63 against its expected
  44.00 x 20.21 x 26.30 and tripped the dev assertion in `Terminal.tsx`. Repair meant
  regenerating from `scripts/source-models/airport-buildings-src.glb` with
  `--keep-mesh '07\.Modulo1' --force-opaque --texture-size 256`. The script now warns
  loudly without `--only <name>`; use `--only` and treat compression as write-once.
- **A plain 2D-canvas texture IS a sanctioned way to put text in this scene — troika is
  not.** The ban above is on the SDF/worker pipeline specifically, not on glyphs as such:
  `ctx.fillText` into a `<canvas>` uploaded as a `CanvasTexture` is an ordinary texture
  upload and has been verified working headlessly here. Two sites rely on it —
  `lib/three/airfieldMarkings.ts` (the runway 09/27 numerals) and
  `lib/three/departureBoardFace.ts` (the whole departure board) — and a third should follow
  their conventions: draw with `sans-serif` rather than the HUD webfont (a face that
  finishes loading AFTER the canvas is drawn leaves the texture in the fallback with nothing
  to trigger a redraw), memoize the texture on a signature of what it actually SHOWS rather
  than on the data object's identity (the 60s refresh poll rebuilds that record wholesale),
  and dispose the old texture — ones we create are ours, the `useGLTF` originals are shared
  and are not.
- **A canvas-texture plane's proportions must be DERIVED from the canvas, never assumed.**
  The board's canvas height is a function of its row count, so a plane sized from a constant
  aspect stretches every glyph the moment the fleet changes size. `buildBoardFace()` returns
  its `aspect` along with the texture, and the component computes `height = width / aspect`
  from it. It returns the row band fractions for the same reason: the invisible pick planes
  and the drawn rows are then the same numbers, and a layout change cannot leave the two
  disagreeing about where row 3 is — which is silent, because a click still lands on *a* row.
- **An invisible pick plane must be `opacity={0}`, not `visible={false}`.** three.js skips a
  non-visible object in the raycaster entirely, so `visible={false}` gives you a mesh that
  cannot be clicked; a fully transparent material still raycasts (material opacity is not
  consulted). Pair it with `depthWrite={false}` so it cannot punch a hole in what is behind.
- `@react-three/postprocessing` (tested at 3.0.5) + `postprocessing` (6.39.4) throw `TypeError: Cannot read properties of null (reading 'alpha')` inside `<EffectComposer>` on mount with this repo's `three@^0.185.1` / `@react-three/fiber@^9.7.0` — a version-compat issue with this very recent three.js release, not a usage bug (reproduced with a minimal `<EffectComposer><Bloom/></EffectComposer>`, no other scene content). The error unmounts the whole `<Canvas>` tree (blank scene, DOM HUD unaffected). Don't reach for this package pairing for Bloom/DepthOfField/Vignette-style effects until the ecosystem catches up to this three.js version — achieve "dim unfocused background" via per-material `opacity`/emissive changes instead (see `AircraftInstances.tsx`'s `dimOpacity` pattern).
- Three.js's `GLTFExporter` (`three/examples/jsm/exporters/GLTFExporter.js`) works fine headlessly in plain Node (no DOM/WebGL needed — it only serializes an `Object3D` graph), but it calls browser-only `FileReader` internally (`new FileReader(); reader.readAsArrayBuffer(blob); reader.onloadend = ...`) to turn its internal `Blob` back into an `ArrayBuffer`/base64 string — Node has no global `FileReader`. `scripts/generate-glb-assets.mjs` polyfills a minimal one backed by Node's native `Blob.arrayBuffer()`. Two traps when writing that polyfill: (1) it must fire `onloadend`, not `onload` — `GLTFExporter` only ever sets `reader.onloadend`, so an `onload`-only polyfill silently never resolves (the exporter's callback just never fires, no error); (2) `exporter.parse(...)` doesn't return a Promise in the version bundled here — wrap it in `new Promise((resolve, reject) => exporter.parse(scene, resolve, reject, opts))` and `await` that, with a real dependency chain reaching top-level `await`, or the Node process exits before the polyfill's async `Blob.arrayBuffer()` resolves (an un-awaited `.then()` chain does not keep bare-script Node alive on its own).
- `@gltf-transform/cli`'s output *format* (single binary `.glb` vs. JSON `.gltf` + sidecar `.bin`) is inferred entirely from the output path's file extension, not from any `meshopt`/`draco` subcommand flag — `gltf-transform meshopt in.glb out.compressed` (no `.glb` suffix) silently writes `out.compressed` as a JSON glTF plus a same-named `.bin` file instead of one binary glb. Always give the output path an explicit `.glb` extension (`scripts/compress-glb-assets.mjs` uses `file.replace(/\.glb$/, '.compressed.glb')` for exactly this reason) and delete any stray `.bin` sidecar if you hit this.
- drei's `<Html>` scales its DOM child by camera distance when given `distanceFactor`, which visibly **softens/blurs text** on far anchors. For label/callout chrome that must stay legible, omit `distanceFactor` entirely so the card renders at a constant screen size, and use `zIndexRange` to sort focused anchors above the rest (`AircraftInstances.tsx` does both). Also note that 3D objects are often small, awkward hover targets — make the anchored DOM card itself the hover/click target rather than relying on a pointer hit against the mesh.
- React's `react-hooks/set-state-in-effect` rule (React Compiler prep, on by default via `eslint-config-next`) rejects the common `useEffect(() => setState(new Date()), [])` clock/mount pattern as a cascading render. Use `useSyncExternalStore` instead for any external mutating source (wall-clock time, media queries, browser APIs) — see `components/hud/CameraCluster.tsx`'s airport clock. Two traps: `getSnapshot` **must** return a value that is stable within a render (floor `Date.now()` to whole seconds; returning raw `Date.now()` loops forever), and supply a `getServerSnapshot` returning `null`/a placeholder so SSR doesn't emit server-time markup that mismatches the client's first paint.
- **A browser-only visibility gate cannot be written with `typeof window`, in EITHER polarity.**
  `app/(experience)/page.tsx` is a Server Component that renders `ExperienceRoot`, so every
  HUD component's first render happens on the server — only `SceneCanvas` is `ssr:false`.
  `PerfOverlay` gated itself with
  `if (typeof window !== 'undefined' && !params.has('perf')) return null;`, which on the
  server short-circuits to **false**, SKIPS the return, and emits the div while the client
  renders `null` — a hydration failure. Inverting it to `typeof window === 'undefined'`
  produces the exact mirror bug: the server always renders `null` while a client with
  `?perf=1` renders the div, i.e. it breaks precisely the mode the overlay exists for. The
  only correct mechanism is `useSyncExternalStore`'s **`getServerSnapshot`**, which React
  uses for the server render AND the client hydration render, then re-renders with the real
  value after hydration commits — so a value the server cannot know is legal by
  construction. `dynamic(..., { ssr: false })` is the other valid answer, at the cost of a
  chunk. Two diagnostic notes: React blames **the parent whose child list differs**, so the
  reported line was `ExperienceRoot.tsx`'s outer `<div>` and not the culprit twenty lines
  below it; and a `getSnapshot` used this way must return a **primitive** (a fresh object
  every call loops forever), which a boolean satisfies for free.
- **`velocityScore` was `healthScore` under a second name, and that class of bug is nearly
  invisible.** `lib/api/adapters.ts` read `velocityScore: api.healthScore` while
  `ai-batch.service.ts` wrote `healthScore: prediction.velocityScore` — a round trip through
  two files that made one column look like two concepts. Everything typechecked, every panel
  rendered a plausible number, and the product's central promise (assign the right person,
  the project speeds up) was quietly false for the whole life of the feature. When a field is
  renamed as it crosses a layer boundary, check whether the rename is describing a real
  second quantity or inventing one.
- **`prisma migrate diff` writes the @map'd DATABASE values into the SQL, but the generated
  client returns the MEMBER name.** A new `ProjectType` enum with
  `ClientProject @map("Client Project")` produces `CREATE TYPE ... AS ENUM ('Client Project',
  ...)` and backfill SQL must use that spelling — while `GET /projects` hands the frontend
  `"ClientProject"`. Both halves are right and they look wrong next to each other; the
  adapter relabels, exactly as it already does for `DataAi` and `aiMl`.
- **A filter must never run before index-based allocation.** Gates, liveries and board rows
  are assigned by fleet INDEX, so filtering `flightOrder` upstream of `adaptProject` would
  renumber every gate the moment someone clicked "Client projects" — and a gate that moves is
  not a gate. `visibleFlightIds()` is applied in the component body at render time instead,
  and the `<Instances>` `limit`/`key` stay pinned to the FULL portfolio length, because a
  filter that shrank then grew the limit would overrun drei's buffers and silently freeze the
  fleet.
- **Per-frame easing constants are frame-rate bugs.** `value += (target - value) * 0.08` is
  a rate per FRAME, so the same code snaps at 120 Hz and crawls at the ~1 fps this scene
  renders at headless. `lib/three/damp.ts` (`target + (current - target) * exp(-lambda * dt)`)
  is the fix and is now the only sanctioned way to ease a scalar toward a target; two sites
  had the bug independently, which is why it lives in one module.

- **A tiled ground texture is exactly as obvious as its CONTRAST and its FEATURE SIZE.** The
  first procedural terrain used coarse noise lattices (sizes 3-5), which put metre-scale
  blobs into a 16-unit tile repeated ~150 times — the ground came back reading as wallpaper,
  the same shape marching across the whole site. Two rules fix it and both are needed. (1)
  The tiled map carries **high frequency only** (lattices 12-128, so one feature is about a
  world unit); all large variation moves to a **macro layer sampled in WORLD space** over the
  single ground mesh, which therefore never repeats — here that is a per-vertex `color`
  attribute, which multiplies the map for three floats a vertex, no second texture and no
  shader patch. (2) A repeated **normal** map is far worse than a repeated albedo, because
  lighting amplifies it: drop the coarse octaves from it entirely and keep the strength low.
- **An alpha-tested cutout is MINIFIED, and minification averages alpha — thin features
  silently vanish.** Grass tufts drawn as tapered strokes fading to 0.15 alpha at the tip,
  under `alphaTest={0.42}`, were placed correctly (thousands of them, deterministically, in
  the right envelope) and never rendered a single visible pixel at any distance or any tier.
  Nothing throws, nothing warns, and the instanced block reports its full count — it just
  draws nothing. Wide strokes with a high alpha floor (>= 0.7 at the tip) and a low
  `alphaTest` (~0.18) survive minification; get the sense of taper from the blade SHAPE, not
  by fading alpha toward zero. Suspect this first whenever instanced foliage is "placed but
  invisible", before doubting the placement maths.
- **Vegetation follows the GROUND palette, never the IDENTITY family.** Foliage was first
  derived from `IDENTITY.sage` on the reasoning that identity is the material channel and is
  hue-disjoint from every status colour. Both true, and still wrong: `identityFor()` shifts
  lightness UP at night (+0.08) because it exists for painted trim that must stay legible in
  the dark. Against a `#0A0F14` night airfield the entire treeline glowed pale mint, breaking
  the palette's own rule that infrastructure is dark and the buildings and aircraft are the
  bright things. `palette.groundBelt` is the authored planted-ground green for each theme, so
  deriving foliage from it is theme-correct by construction.
- **`lib/three/terrainSurface.ts` owns world Y the way `airportLayout.ts` owns X and Z.** The
  ground mesh, trees, shrubs, grass and the perimeter fence all have to agree about the
  height of a point; the moment two of them compute it separately, one floats or sinks.
  Anything that stands on the ground calls `terrainHeightAt()`. It also owns the policy that
  relief is identically zero inside `CONTENT_BOUNDS + LEVEL_MARGIN` — every paved surface in
  this scene is a flat plane at y = 0, so any rise under the runway or an apron pushes
  geometry straight through it.
- **`isPlantable` and `isGrassable` are deliberately different tests.** `isPlantable`
  excludes every zone footprint, which is right for trees — nothing grows in the middle of an
  operational zone. Several of those zones are open ground with a small pad in them, though:
  the check-in forecourt is lawn with a queue on it, and the departure board and control
  tower each stand on a slab in a field. Using the strict test for grass left the terminal
  frontage — the exact ground step 2's camera looks at — completely bare, which reads as the
  grass system not working at all.
- **A screenshot taken a few seconds after a transition settles can be BLACK on this machine
  and mean nothing.** At ~0.6 fps a six-second dwell is about four frames, and the night
  establishing shot came back fully black once between two runs that both rendered correctly.
  Before treating a blank frame as a regression, re-shoot with a 30 s dwell — and note that
  this is the same class of artefact as the byte-identical-screenshots trap already
  documented above.
- drei's `useGLTF` throws a Promise on first load (standard React Suspense pattern) but R3F's `<Canvas>` does **not** supply an implicit Suspense boundary — any component that calls `useGLTF` needs an ancestor `<Suspense fallback={null}>` inside the `<Canvas>` tree, or the app crashes with "A component suspended while responding to synchronous input... no fallback UI was specified." `SceneCanvas.tsx` wraps its `useGLTF` consumers (`Terminal`, `ControlTower`, `AircraftInstances`, `ExplodedAircraft`) in one shared boundary for this reason.
- Sketchfab: **check `/v3/models/{uid}` before planning around a model, every time** — several
  requested ones have failed. `isDownloadable: false` means there is no path to the geometry at
  all (the SFO, "Airport objects" and `10x Business People Treapl Vol01` `aeba399d…` models all
  fail this, the last under a paid *Standard* licence) and `license: "None"` means no rights are
  granted even if there were; substitute a CC-licensed downloadable equivalent rather than
  abandoning the feature. Even when `isDownloadable` is true, `GET /v3/models/{uid}/download` is
  **auth-gated** — unauthenticated it returns `401 {"detail":"Authentication credentials were not
  provided."}` — and there is no unauthenticated fallback: the public model page is a JS viewer
  app, so `WebFetch` returns an empty document and the `website-cloner` skill can only capture
  Sketchfab's *page chrome*, never the mesh. It needs a personal API token
  (https://sketchfab.com/settings/password) exported as `SKETCHFAB_API_TOKEN`.
  `scripts/fetch-sketchfab-model.mjs` wraps that path: it takes a uid or full URL, prefers the
  `glb` download and otherwise converts the `gltf` zip via `@gltf-transform/cli copy`, and appends
  a credit line to `public/models/CREDITS.md`. Its signed S3 URLs expire in **300 seconds**, so
  fetch and consume them in the same run rather than caching them.
- `scripts/generate-glb-assets.mjs` must never silently clobber a downloaded asset. `checkin-desk.glb` is the one generated asset a user may replace with a download, so its block is guarded: the generated desk's root node is named `AERIS_GENERATED_CHECKIN_DESK`, and the generator skips the file when it exists but does not contain that marker. Node names live in the glb's uncompressed JSON chunk and survive the Meshopt pass (which rewrites buffers, not the node graph), so a plain substring check over the file is sufficient. Apply the same guard to any future asset slot meant to be filled from outside this repo. Note when checking such a marker by hand that `grep -c` on a `.glb` reports nothing useful — use `grep -ac`, or parse the JSON chunk.
- Prefer Meshopt over Draco compression for any `.glb` this repo ships (`scripts/compress-glb-assets.mjs`'s choice) — drei's `useGLTF` bundles `MeshoptDecoder` from `three-stdlib` with no external dependency, but its `DRACOLoader` defaults to a CDN-hosted decoder path (`https://www.gstatic.com/draco/...`) unless you call `useGLTF.setDecoderPath` to self-host one. In this machine's sandboxed/offline-leaning dev environment, a CDN-dependent Draco decoder is a real risk; Meshopt has no such dependency.
- glTF has no shadow-casting/receiving concept (it's not part of the spec), so `mesh.castShadow`/`receiveShadow` set on the original procedural primitives before a GLB swap does **not** survive an export/reload round-trip — a loaded `useGLTF` scene's meshes default to `castShadow: false`. Set these flags explicitly after load (`scene.traverse(...)`, once, inside a `useEffect` keyed on `scene` — not per-render, since `useGLTF` returns the same cached `Object3D` across every call for a given URL) if the original geometry cast/received shadows, as `Terminal.tsx`/`ControlTower.tsx` do.
- `company-airport-api/.env` sets `PORT=3001` and `main.ts` does `import 'dotenv/config'` on line
  1, so the backend binds 3001 regardless of launch order; `company-airport/.env.local`'s
  `API_BASE_URL=http://localhost:3001` is the other half of that pairing — don't remove either, and
  don't reintroduce a bare `PORT=3001 npm run start:dev` as the documented way to launch. Without
  it the backend takes Nest's 3000 default and collides with `next dev`, which then lands on 3001
  itself and makes the frontend's own server-side `fetch()` loop back onto **itself**. That failure
  reads exactly like a backend bug and is not one: `Error: http://localhost:3001/technologies
  responded 404` thrown from `fetchJson`, with `GET /technologies 404` in the *Next* dev log —
  Next's own 404 page answering its own request. A stray process squatting on 3000 still
  reproduces it, and `next dev`'s detached `next-server` child often survives
  `lsof -ti:3000 -sTCP:LISTEN | xargs kill`. Diagnose with `ss -ltnp | grep -E ':3000|:3001'` for
  what is actually bound, `kill -9` the real PID, and start the backend before the frontend.
- Whenever `Project.status` changes (batch job or manual action), the same request must also insert a `ProjectStatusHistory` row — Prisma has no declarative way to enforce this, so a `ProjectsModule` write path that updates `status` without writing history is a bug, not a valid shortcut. (`AiBatchService`'s scheduled run is exempt from this — it only ever writes `healthScore`/`predictedDeliveryDate`, never `status`.)
- `nest start --watch` can end up with two instances briefly racing on the same port after several rapid file saves — the old process hasn't released the port yet when the new compiled instance tries to `listen()`, so the log shows a `NestApplication successfully started` immediately followed by `Error: listen EADDRINUSE: address already in use`. The crashed instance exits, but don't assume the *surviving* one is running your latest edit — same ambiguity as the `next-server`/port-3000 gotcha below. If you need certainty that a running dev server reflects the current code (e.g. before verifying a change), `ss -ltnp | grep :<port>` for the real PID, `kill -9` it, and start fresh rather than trusting an old watch-mode instance.
- Derivation functions like a future `computeTakeoffSpeed` must clamp defensively and never propagate `NaN` into a 3D transform — `healthScore`/`predictedDeliveryDate` are nullable until the first AI batch run completes.
- GSAP timelines must be killed in the same `useEffect` that creates them, with late callbacks guarded by a captured transition id — rapid step-skipping (e.g. mashing `StepNav`) otherwise leaks timelines and can apply a stale tween after a newer one has already started.
- `lib/three/airportLayout.ts` is the single source of truth for world coordinates. A new structure declares a zone (or is anchored to one) — it does not hard-code a position, and it does not read another component's constant. If two files need the same number, it belongs in the layout module. `assertZonesDisjoint()` must keep passing.
- Zustand slices must stay as literal separate files, one per concern (scene/selection/data/uiOverlay/instancing), with only slice-exported actions allowed to call `set()` — this is what keeps 9 steps of feature work from turning the store into an unreviewable free-for-all.
- A future GLTF part-authoring CI check should assert every `part_*` node has the required `extras` fields (`explodeDir`, `explodeDistance`, `techSlotId`) matching a valid `TechCategory` — art/engineering drift here fails silently (a missing extra just doesn't explode/label) rather than throwing, so it's easy to ship unnoticed.
- Whenever a new step needs the selected aircraft "de-instanced" (following steps 4/5/8/9's pattern), it must be added to **both** `ExplodedAircraft.tsx`'s `DEINSTANCED_STEPS` set **and** `AircraftInstances.tsx`'s `isDeinstanced` check — missing one causes the selected aircraft to render twice (once instanced in the fleet's `<Instances>` block, once de-instanced), since the two components make that decision independently rather than sharing one selector.
- R3F treats `<Canvas gl={{...}}>` as **constructor options**: the object is read once when the `WebGLRenderer` is created and never re-applied, so changing e.g. `toneMappingExposure` there after mount silently does nothing. Anything that must change a renderer-level setting at runtime needs an imperative bridge inside the canvas — `components/experience/ExposureSync.tsx` is the pattern (read `state.gl` off the `useFrame` callback parameter, compare, assign only on change). Reading the renderer from a top-level `useThree()` destructure and assigning to it instead trips `react-hooks/immutability`, the same rule that governs `useFrame` camera mutation.
- drei helpers that bake once (`<Environment frames={1}>`, `<ContactShadows frames={1}>`) do **not** re-render when their inputs change — that is the entire point of `frames={1}`. To make them follow a runtime switch like the day/night theme, give them a `key` that changes with it so React remounts and re-bakes. Two such helpers are siblings in `SceneCanvas.tsx`, so their keys must be distinct strings (`` key={`environment-${theme}`} `` / `` key={`contact-shadows-${theme}`} ``) — a bare `key={theme}` on both produces a duplicate-key warning and React may drop one.
- Sketchfab asset-pack models frequently ship an **invisible collision proxy mesh** alongside the visible geometry (a material with `alphaMode: BLEND` and `baseColorFactor` alpha `0`). It renders nothing, but it is still a doubleSided blended primitive the renderer sorts every frame, and — the trap — it counts toward `Box3.setFromObject`, so any component that derives scale/grounding by measuring the loaded scene (`CheckInDesks.tsx` does exactly this) will silently shrink or float the visible model. `scripts/fetch-sketchfab-model.mjs` strips these automatically after download; keep that pass in place rather than special-casing node names in the runtime component, which is deliberately asset-agnostic.
- **`prisma migrate diff`'s flags changed in Prisma 7** and the recipe elsewhere in this
  file is for the older CLI. `--from-url` was REMOVED, and `--to-schema-datamodel` is now
  `--to-schema`. The working incantation here is
  `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script`
  (the datasource comes from `prisma.config.ts`), then `prisma migrate deploy`. The old
  flags fail with a usage dump rather than a clear error, and if you redirect stdout to the
  migration file you get a **zero-byte migration** that `migrate deploy` happily "applies".
- **`simplify()` STOPS EARLY when the next collapse would exceed `error`** — the requested
  `ratio` is a request, not a guarantee, and missing it is silent. Always assert a triangle
  ceiling (`--max-triangles`) and, when it trips, raise `--error` rather than lowering
  `--ratio`: error is what is binding. Also `flatten()` + `join()` must run BEFORE
  `simplify()`, because it cannot collapse an edge spanning two meshes — the maple ships 449
  branch meshes and plateaued at 2,813 triangles at ANY error until they were joined. Some
  assets still have a hard floor after that (this maple 3,563, the dump truck 8,620): a soup
  of closed shells is nearly all border edges. When decimation is spent, instance count is
  the only lever left.
- **A Sketchfab/SketchUp export carries its Z-up→Y-up correction on a ROOT NODE**, so a
  geometry-space axis check reports nonsense — a maple plainly 175 units tall measured
  "longest axis = z". Measure in WORLD space with the full node TRS composed
  (`scripts/measure-model.mjs`) before deciding any orientation. The dump truck is authored
  length-along-Z and needs a baked -90° about Y to match this repo's +X-forward convention;
  without it every truck drives sideways, which is silent and plausible from above.
- **Painting a part must strip its EMISSIVE map, not just its base colour map.** The maple's
  leaf material ships an `emissiveTexture`, so the canopy glowed flat pale white at night
  whatever colour the instance asked for. This is the third form of the same rule: for a
  per-instance tint to land, the surface's own contribution has to be neutral — white base
  colour, no base map, AND no self-illumination.
- **A scene pack welded into ONE material cannot be part glass and part wall.** The terminal
  building ships a single `AIRPORT` material with `alphaMode: BLEND`, which made the entire
  building see-through (and doubleSided blending on top of that gives depth-sorting chaos).
  `--force-opaque` in the normalizer is the fix; the glazing still reads as its painted
  colour in the base texture.
- **Give decorative assets their OWN `<Suspense>` boundary.** Adding the trucks to the shared
  one made the terminal, tower, hangar and entire fleet render the `null` fallback until the
  1.4 MB truck finished loading — the whole airport waiting on scenery. One boundary per
  "must be there" vs "can pop in late".
- **`useFittedModel` reports the UNROTATED extent.** If you bake an authoring rotation into a
  wrapper group, its `size.x`/`size.z` are swapped relative to the world, so anything anchored
  off them lands on the wrong face — it put the terminal's flight screen on the back wall and
  drew its roof trim as a frame floating in front of the building. Swap the axes yourself, or
  measure after rotating.
- **A grounded model changes what "local ground" means.** `checkInLayout.DESK_FLOOR_Y` was
  `-2.5` to compensate for the old generated shell being placed at half its height; the
  downloaded building is grounded by `useFittedModel`, so that same constant sank the desks
  and the entire check-in queue underground. When a building's placement convention changes,
  every terminal-local constant has to be re-derived with it.
- **A periodic data refresh must not be a dependency of the camera-transition effect.**
  `hydrate()` rebuilds the flights record, so any effect subscribing to `state.flights` gets
  a new object identity on every poll. `CameraDirector`'s transition effect did, which killed
  and restarted the GSAP timeline every 60 seconds — and whenever a transition takes longer
  than the refresh interval (trivially true on a software renderer) the camera then NEVER
  arrives, leaving every nav button stuck `disabled`. It reads exactly like the
  `lagSmoothing` stall and is a different bug. Read that data with
  `useAppStore.getState()` inside the effect instead, and keep the dep array to step and
  selection.
- **drei writes an `<Instance>`'s OWN transform into the InstancedMesh matrix.** Wrapping each
  `<Instance>` in a `<group>` and animating the group compiles, lints, throws nothing — and
  leaves every instance at the world origin, i.e. invisible. Put the ref on the `<Instance>`
  itself and mutate `node.position`/`node.rotation`, and give it a starting `position` prop so
  the first frame is correct before `useFrame` runs.
- **Fit a camera's WIDTH against the horizontal fov, not the vertical one.** Dividing a
  half-width by `tan(fov/2)` over-pulls by the aspect ratio — about 58% at 16:10 — which
  frames a correctly-computed subject as a small patch in a mostly empty frame. Take the max
  of `halfWidth / (tan(halfFov) * aspect)` and `halfDepth / tan(halfFov)`.
- **Verify HUD changes without waiting for the camera.** Panels render off `sceneStep`,
  which `goToStep` sets synchronously — only the tween is slow. So a headless driver should
  wait for the opening cinematic ONCE (it is unavoidable: step buttons are `disabled` while
  it runs, and a click on a disabled button is silently dropped — which looks exactly like a
  broken driver), then navigate through affordances that are never disabled: the nav rail
  (`[data-rail-item]`), the timeline (`[data-timeline-flight]`), the right panel's tabs
  (`[data-panel-tab]`) and its actions (`[data-open-breakdown]`, `[data-open-optimize]`,
  `[data-takeoff]`), `ClearanceBanner`'s "Review in tower", and step 6's
  `[data-board-project-panel]`. (The old list named `FlightDetailsPanel`, the detail card's
  "Plan replacement" and the toolbar's legend/anchors toggles — all deleted in Phase 28.)
  Screenshot on a fixed delay after each. Also prefer dispatching clicks
  with `el.click()` inside `page.evaluate` over `locator.click()`, whose actionability and
  "waiting for scheduled navigations" auto-waits hang on this canvas app.
- **Step 6 has no DOM row hook any more** — `[data-flight-row]` went with
  `DepartureBoardPanel`, because the rows are now painted on the 3D board. A driver picks one
  by clicking the CANVAS and watching for `[data-board-project-panel]` to appear: scan a few
  points down the band where the rows are drawn, with `mouse.down()` and `mouse.up()` at the
  SAME point so `PanControls`' drag threshold is never crossed, and stop at the first hit.
  Do not hand-compute the row's screen position from the keyframe — it silently stops
  meaning anything the next time the framing is tuned.
- Playwright browsers orphaned by a timed-out driver keep running and compound the problem —
  each one holds a software-rendered WebGL context. Clean them with
  `pkill -f 'ms-playwrigh[t]'` (bracket trick, per the `pkill` gotcha below) before
  concluding a page is broken, and check `uptime`: this scene's settle time tracks system
  load closely.
- The GSAP `lagSmoothing` stall documented below is **not only about `deviceScaleFactor`** —
  it is about frame time, so a loaded machine reproduces it at scale factor 1 and at any
  viewport. Measured here at load average ~9: the opening transition took **121 s** at
  1100x700 and 124 s at 1280x800 (shrinking the viewport did nothing, because the cost is
  frames not pixels — at ~1 fps GSAP advances only 33 ms of tween per frame, so a 2.6 s
  transition needs ~80 frames). Two consequences for any headless driver: give each
  transition a multi-minute timeout, and note that a settle check run immediately after
  `goto` **passes spuriously** — the step buttons are still enabled in the window before the
  opening cinematic starts. Wait for `[data-step-index="0"]` to become disabled FIRST, then
  wait for it to re-enable.
- When browser-verifying this scene headlessly, keep Playwright's `deviceScaleFactor` at **1**. At 1.5 the software (SwiftShader) renderer has to fill 2400x1500 of a shadow-mapped, IBL-lit scene per frame, frame times blow past GSAP's `lagSmoothing` threshold (500ms), and GSAP then advances the camera timeline by only ~33ms of tween time per real frame. A 2.4s transition can take minutes of wall clock to finish, `isTransitioning` stays true the whole time, and every step button in `OpsToolbar` renders `disabled` — which looks exactly like a broken/never-wired toolbar. It is a verification-environment artifact, not an app bug: at `deviceScaleFactor: 1` the same page settles in a couple of seconds. Confirm by polling the buttons' `disabled` attribute before concluding the nav is broken.
- The HUD contains only controls that actually do something, by explicit user preference. `components/hud/TopBar.tsx` was the reference dashboard's top bar, faithfully reproduced, whose search/notifications/messages/help/settings/Invite/avatar controls had no behaviour behind them; it and `OpsToolbar`'s "Auto" dropdown chip are **deleted** (Phase 18/28) rather than merely unmounted. Don't recreate them or add placeholder affordances for compositional balance; if a control has no handler and no feature behind it, leave it out.
- Two R3F components that must stay in lockstep during a continuous per-frame sequence spanning a whole step (e.g. step 9's `CameraDirector` chase and `ExplodedAircraft`'s flight path, both driven by the same `lib/three/departureLayout.ts` progress math) can each independently capture their own `state.clock.elapsedTime` into a local "start" ref on the first `useFrame` tick after `isTransitioning` flips false, instead of writing a shared start-time into Zustand — R3F runs every mounted component's `useFrame` callback off the same clock within one requestAnimationFrame tick, so both refs land on the identical elapsedTime and stay perfectly in sync without a per-frame store write (ARCHITECTURE.md Section B's "continuous scalars stay local" rule extends to this cross-component case too).

- **drei `<Instances>` needs `frustumCulled={false}` — for correctness, not performance.**
  three.js caches an `InstancedMesh`'s bounding sphere the first time it is asked for and
  never invalidates it, while drei writes the instance matrices in `useFrame` — i.e. after
  that first test. The cached sphere is therefore the one computed while every instance was
  still at the origin, so the whole block is culled the moment the world origin leaves the
  frustum. This was invisible while the gate grid sat a few units from the origin; the
  moment Phase 13 moved the aprons 55+ units away, **the entire fleet vanished at every
  close camera angle** while the ground markings under it stayed. Every `<Instances>` in
  `components/scene/` sets it; a new one must too.
- **Never read `nodes[name].geometry` off a compressed .glb and discard the node.** This
  cost the most debugging time in Phase 13 and produced no error at any point. The Meshopt
  pipeline in `scripts/compress-glb-assets.mjs` runs a `quantize` pass, and three separate
  things follow from it:
  1. **`quantize` moves scale onto the NODE.** Positions are rescaled into a fixed range and
     compensated with a node transform, so the bare geometry measured 2.0 units where the
     model measured 3.46. Everything downstream — fleet scale, gate spacing, camera
     distances — then got tuned around an aircraft 58% of its documented size.
  2. **Decoded geometry is INTERLEAVED.** `attribute.array` is the shared buffer holding
     position, normal and uv together, so indexing it as `array[i * itemSize + axis]` reads
     across neighbouring attributes and returns nonsense. Use `getX/getY/getZ`, which
     resolve interleaving *and* normalization.
  3. **`quantize` PADS attributes.** NORMAL commonly arrives as four components with a dead
     w. Preserving that item size hands the shader a vec4 where it expects a vec3, and the
     geometry renders as a perfectly-shaped, completely unlit **black silhouette** — correct
     outline, zero lighting response, no warning.
  Also note `BufferGeometry.applyMatrix4` writes transformed floats back through `setXYZ`,
  so baking a world matrix into a still-quantized Int16 attribute truncates every vertex:
  **de-quantize first, then bake.** `lib/three/airframeGeometry.ts` does all of this — it
  traverses the scene, de-quantizes with the accessor API, bakes each mesh's own
  `matrixWorld`, merges, and recomputes vertex normals. Do not "simplify" it back.
- Step 5's exploded parts carry **leader lines** back to their rest position on the hull —
  one `LineSegments` for the whole set, endpoints written in the same `useFrame` pass that
  positions the parts, opacity faded in with `explodeAmount` (a line between two coincident
  points at rest is a stray pixel on the fuselage). Without them the step read as a cluster
  of coloured boxes hovering beside an aeroplane; with them it reads as what it is. Anything
  that changes how a part's position is computed has to keep writing both endpoints.
- The exploded tech parts render **only in steps 5 and 8** (`isInteractive` in
  `ExplodedAircraft.tsx`), the two steps that are about the tech stack. They used to render
  in every de-instanced step, which left a row of coloured boxes glued to the fuselage roof
  through step 4's hero detail shot and step 9's departure — that reads as broken geometry,
  not as a component diagram. The same flag already gated pointer events, so nothing is
  pickable that is not also visible.
- **`DashboardPanel` is ALWAYS MOUNTED** — `ExperienceRoot` animates its opacity so the
  step-7 crossfade has something to tween — so every control inside it, including the
  clearance queue's "Clear for takeoff" buttons, is in the DOM at every step. A headless
  driver that searches the whole document for a button by its text will find the invisible
  dashboard's copy, not the one on screen, and silently act on a different project. It cost
  two wrong verification runs. Scope queries to a test hook (`[data-clearance-banner]`,
  `[data-step-index]`, `[data-board-project-panel]`) rather than to text, and note that
  `[...document.querySelectorAll('div')].find(d => d.textContent.includes(...))` returns the
  OUTERMOST matching ancestor — usually the root — which has the same effect.
- **A gated animation must freeze its clock, not just clamp its output.** The departure holds
  a Review flight at the hold-short by clamping progress, and the elapsed clock kept running
  behind that clamp — so granting clearance after a wait snapped the aircraft from the
  hold-short into mid-climb. Both `ExplodedAircraft` and `CameraDirector` now advance their
  `takeoffStartRef` by `delta` while held, so the sequence resumes from exactly where it
  stopped.
- **Never use `Object3D.lookAt` to orient the aircraft.** `lookAt` aims an object's **+Z**
  axis at the target. The airframe's nose is at **+X** (3.46 long on x, 3.74 of wingspan on
  z), so `group.lookAt(position + tangent)` flew it wing-first down the runway for an entire
  phase — visible in every frame, invisible to tsc, lint and the console. Orient it with an
  explicit Euler instead: `yaw = atan2(-t.z, t.x)`, `pitch = asin(t.y)`, applied in order
  `'YZX'` so roll composes about the longitudinal axis. The CAMERA is a genuine -Z-forward
  object and is the one thing in this scene that may use `lookAt`.
- **A `CatmullRomCurve3` smooths THROUGH its waypoints, so it cuts corners.** That is right
  for a flight path and wrong for anything that has to follow paint: the departure swung
  diagonally across the runway threshold and drifted off the centreline during the roll, even
  though the centreline was a waypoint. Use a `CurvePath` of `LineCurve3` legs joined by
  small `QuadraticBezierCurve3` fillets when the straights matter — `lib/three/departureLayout.ts`
  is the worked example, and its `roundedPath()` never eats more than half a leg so adjacent
  fillets cannot overlap.
- **Derive path gate fractions from arc length, never by hand.** `rotateProgress` and
  `holdShortProgress` are found by sampling the built `CurvePath` for the nearest point to a
  world position. A hand-tuned "0.42" silently stops meaning what it meant the moment a zone
  moves and a leg changes length.
- **Two consumers of one animated path need ONE gate.** `ExplodedAircraft` and
  `CameraDirector` run separate per-frame clocks over the same departure route. Clamping the
  aircraft's progress for a held flight without clamping the camera's produced a chase shot of
  an empty runway — the camera flew the whole departure while the aeroplane sat on its stand.
  `departureCeiling()` in `lib/hud/readiness.ts` is shared by both, for the same reason
  `liveryColorFor` is shared by the fleet and the hero aircraft.
- **The departure now has TWO origins, and every consumer must resolve it the same way.**
  A flight reached through the refuel stand pushes back off the service pad; one launched
  from the departure board pushes back off its own gate, on the `'gate'` route that already
  existed for the portfolio view. `resolveDepartureStart(previousStep, flight)` in
  `departureLayout.ts` is the single answer — derived, not stored, so the aircraft, the
  chase, the step-9 arrival tween and the tow effect cannot disagree. Two traps that are
  entirely silent: **(1)** `getDeparturePose` takes an `origin` parameter that DEFAULTS to
  `'servicePad'`, so a caller that passes its origin to `getDepartureRoute` but forgets it
  here measures gates and ceilings on one route while flying another; **(2)** the tow effect
  in `ExplodedAircraft` must SKIP its tween for a gate departure, or it drags the aircraft
  toward the service stand for the length of the camera's arrival tween and the departure
  branch then snaps it back to the gate on the first un-transitioning frame.
- **An effect that retargets the camera must depend on the selected flight's ID, never on
  the flight OBJECT.** `hydrate()` rebuilds the flights record every 60 seconds, so an object
  dependency kills and restarts the GSAP timeline on every poll — and any transition slower
  than the refresh interval (trivially true on this software renderer) then NEVER completes,
  leaving `isTransitioning` stuck true and every nav button `disabled`. The flights *list*
  had already been moved to `getState()` for exactly this reason; `selectedFlight` was missed
  and stayed a dependency until the departure board shipped, where it showed up immediately
  because board → takeoff is a three-step jump routed through the overview via-point, i.e.
  the longest timeline in the app. It reads exactly like the GSAP `lagSmoothing` stall and is
  a different bug: read the object with `useAppStore.getState()` inside the effect and keep
  the dep array to `[sceneStep, selectedFlightId, fleetSize]`.
  THE SAME TRAP took a THIRD victim: `ExplodedAircraft`'s tow effect depended on the flight
  object, and every `refreshStore()` after a write (creating a project fires several in a
  row) re-ran it — and since `previousStep` still said "came from the fleet", each re-run
  re-seeded the pose at the GATE and restarted the 2 s tow, so the hero stand sat empty
  while the aircraft waited at its gate. Any GSAP-owning effect near flight data gets the
  id-dependency treatment by default now.
- **A generated .glb's nominal dimensions are not its shipped ones.** `terminal.glb` is
  documented (and generated) as 34 x 5 x 16, but the built file measures **35.2 x 7.28 x 21.8
  with its roof at local y = 3.2**, not 2.5 — the generator's roofline, signage band and
  entrance canopy all extend past the nominal shell. A roof band placed at `SHELL_HEIGHT / 2`
  was therefore buried inside the building and rendered nothing at all, silently.
  `Terminal.tsx` now derives the roof from a `Box3` over the loaded scene. Measure the asset;
  do not trust the constant that was used to author it. (Note the same measurement shows the
  depth is asymmetric — the canopy runs to z = +13.2 against a shell edge at -8.6 — so
  anything tracing the footprint should use twice the NEARER half, not the raw extent.)
- **Per-instance colour MULTIPLIES — it can only ever darken.** That is why the crowd's
  original per-person "tints" did nothing: they multiplied near-white values into a dark suit
  texture and varied brightness by a few percent. To actually colour a textured garment the
  base colour map has to be REMOVED (`lib/three/personModel.ts` clones the material and nulls
  `map` for `'outfit'` parts only), after which the instance colour sets it outright. Skin,
  hair, legwear and footwear keep their maps — a flat-shaded face reads as a mannequin, and
  the dark trousers next to a coloured top are what make the colour legible. Cloned materials
  are ours to dispose; the `useGLTF` originals are shared and must not be.
- **A palette of N colours must be assigned by INDEX, not by hash, when N is small.** The
  first rendered frame of the identity liveries gave two of four projects near-identical
  hues. This is the same collision that made gate assignment index-based in Phase 13: with
  six hues and a handful of entities a hash has no way to avoid a clash, and an index cannot
  produce one until the seventh. Hash is right for large spaces (destinations, phase offsets),
  wrong for small palettes.
- **An index-assigned layout is only stable if the ORDER it indexes is.** Stands (and
  therefore gate ids, liveries and board rows) are assigned by fleet index, and the API
  returns projects `orderBy: { name: 'asc' }` — so creating a project whose name sorted
  mid-alphabet used to renumber every gate after it. `getFlights()` now sorts by
  `createdAt` (id tiebreak) before assigning indices: new projects append, existing
  aircraft keep their gates. Anything else that derives per-project visuals from
  `flightOrder.indexOf(id)` inherits this stability — do not reintroduce a name sort.
- **The apron grid is padded by ONE slot** (`gateLayout.ts` lays out `count + 1` stands and
  `createGateStand(fleetSize)` returns the spare): the "+" create gate is always exactly
  where the next aircraft will park, so a create fills the promise it made. The grid can
  still RESHAPE at count thresholds (`gridShape` row steps) — `AircraftInstances` eases
  every aircraft to its new stand (id-keyed pose map, tow glide) rather than letting the
  hydrate teleport them. The pose map is keyed by flight id, NOT index, for the same
  reason EmployeeCrowd's walk-in map is: the index changes exactly when the fleet does.
- **Tailwind v4's automatic source detection walks the world in this repo, and it broke
  `npm run build`.** `company-airport` has no `.git` directory (the orphaned-gitlink
  situation above), so the oxide scanner does not honour `.gitignore` and crawled the
  ~350MB `.next` tree on every compile — ~78 s for one CSS pass, long enough that
  Turbopack SIGKILLed the postcss loader as unresponsive and the production build failed
  with `Node.js subprocess crashed while evaluating loaders [postcss]` (it read as an OOM
  kill and mostly was not one). `app/globals.css` now pins sources explicitly
  (`@import "tailwindcss" source(none)` + `@source` for `app`/`components`/`lib` — 122 ms).
  Any new directory that carries class names must be added to that `@source` list, or its
  classes silently produce no CSS.
- **A `<select>`'s options need an explicit dark background** (`bg-[#11161b]`) or native
  dropdowns render white-on-white; and there is deliberately no input/select/date-picker
  primitive — `components/hud/formStyles.ts` holds the only field styling, shared by
  EmployeeForm and ProjectForm. A create DTO's server guard is the backstop, not the UX:
  mirror the rules client-side and disable submit.
- **`code` and `Feature.slug` are `@unique` across ALL rows including soft-deleted ones**
  (the `Employee.email` trap, third and fourth instances). Server-side generation dedupes
  against the full table, never `deletedAt: null` — filtering deleted rows out of the
  collision query 500s on a P2002 the user cannot see or clear.
- **An unstaffed project derives readiness `ready` unless the empty team is an explicit
  rule.** `deriveSkillGap` short-circuits to `none` when there are no required skills, so
  a techless, teamless project sailed through every gate. The empty-team HOLD in
  `src/projects/readiness.ts` is a deliberate, documented policy amendment (the file used
  to state only delivery failure and EOL tech can ground) — and it is what makes "assign
  employees → project becomes flyable" a mechanism instead of copy. Never make it
  tower-clearable.
- **A washed-out daylight rig is usually too much FILL, not too little key.** Day mode carried
  ambient 0.5 + hemisphere 0.9 + environment 2.4 on top of a strong directional key; that much
  omnidirectional light means every surface receives nearly the same energy from every
  direction, form disappears, and no amount of repainting the materials brings it back. Cut
  the fill and lean on the single key. Raising exposure makes it worse, not better.
- **Downloaded assets frequently ship a BACKDROP** — a two-triangle quad, far larger than the
  model, used as a floor or shadow catcher in the author's viewer. The stadium light's spans
  10 000 units and would have blanketed the entire airport, as well as poisoning the `Box3`
  that `lib/three/fittedModel.ts` measures. `scripts/normalize-stadium-light.mjs` strips it
  structurally (≤2 triangles AND more than twice the extent of everything else), not by name,
  so the rule survives a replacement asset. Measure in **world** space when doing this: this
  quad is 2 units in mesh space and carries its scale on an ancestor node.
- **Exploded-part offsets must be authored against the MEASURED airframe**, never against a
  remembered figure. The shipped hull is x ∈ [-1.73, +1.73] with the **nose at +x** (fin apex
  at x = -1.55), y ∈ [-0.46, +0.84], z ∈ ±1.87, and the **wing root at x ≈ -0.43** — so
  `lib/three/explodedAircraftLayout.ts` had navigation resting at x = 1.9 (past the nose) and
  engines and wings at x = +0.15 (a wingspan forward of the actual wing box). Two further
  rules the current table follows: no part may travel further than about two thirds of the
  hull's half-length, and **no two slots may leave along the same axis** — several slots all
  pushing +x delivered them as one clump ahead of the aircraft rather than as an aeroplane
  taken apart. Measure the .glb before touching these numbers; the whole table is silent when
  wrong, and it is wrong in step 8 (parts at rest, sitting off the hull) as well as step 5.
- A HUD panel that reserves screen width for a component that is not mounted can **hide the
  geometry its own step is about**. `DepartureBoardPanel` spanned `left-216px` to
  `right-384px` — the right inset held space for the never-mounted `AnalyticsDrawer` — which
  put the board structure squarely behind it, so step 6 appeared to show nothing. That panel
  is now DELETED and the board carries the step itself, so the compensating camera dodge went
  with it: step 6's `offsetLookAt` shrank from −28 units to −2, which is only clearing the
  300px left rail. The general rule survives its original case — moving the look-at rather
  than the camera keeps the approach angle authored for the zone.
  Step 2 uses the same helper for a related reason: the subject of check-in is the queue,
  which stands a dozen units nearer the camera than the checkIn zone centre, so a centred
  framing left it on the bottom edge with half the frame given over to terminal roof. When a
  step's subject is not its zone's centroid, offset the look-at — do not move the zone.
- **Step 9's pull-back must look at the AIRPORT, not at where the aircraft is going.** Aiming
  it 50 units past the west threshold at altitude 30 centred the frame on empty sky: the
  airport fell into the bottom-right corner, the aircraft was a speck in the opposite one and
  the middle of the shot was nothing. `PULLBACK_LOOK_AT` now frames the site's west end, which
  is what puts the whole airport under a climbing aircraft — the shot the step exists for.
- **The destination in step 9 lies outside `SITE_BOUNDS`** — 120–200 units beyond the west
  threshold, well past the ground plane — so anything placed there stands on nothing.
  the portfolio destinations' skylines read as blocks hanging in the sky until they got their own ground
  disc. Do not fix this class of problem by growing the main ground plane: that drags the
  establishing shot's framing west for scenery only one step ever sees.
- **three.js cannot GPU-instance a `SkinnedMesh`** — instancing supplies one matrix per
  instance, skinning needs a whole skeleton per pose, and the two do not compose. A rigged
  character with no animation (a single pose held by the glTF node hierarchy) is therefore
  baked to static geometry once at load: `scene.updateMatrixWorld(true)`, then
  `SkinnedMesh.applyBoneTransform(i, v)` per vertex. Two things about that call:
  `updateMatrixWorld` is mandatory because it reads the BONES' world matrices, and the graph
  is never added to the R3F tree so nothing else will ever update them; and it returns the
  vertex in the mesh's own LOCAL space (it ends with `bindMatrixInverse`), so `mesh.matrixWorld`
  still has to be applied on top. `lib/three/personModel.ts` does this. Cloning the loaded
  scene per person is the alternative and costs one draw call per material *per person*.
- **Meshopt `quantize` is skin-aware, and that is what makes the above safe.** For a skinned
  mesh it cannot push the dequantize scale onto the node (skinned meshes ignore node
  transforms), so it folds it into the inverse bind matrices instead — the mesh nodes come
  back with scale 1 and positions normalized into [-1, 1]. `applyBoneTransform` is the
  standard skinning path and reproduces it exactly, but only if attributes are read through
  the accessor API (`fromBufferAttribute`/`getX`); the same interleaving and normalization
  traps as `airframeGeometry.ts` apply verbatim.
- **The BAKED crowd figure faces +Z**, and this entry said the opposite for two phases.
  Ready-Player-Me-style assets are commonly authored -Z-forward, so `FACING_..._YAW` was 0
  and walkers took the tangent yaw plus `Math.PI` — and the whole queue stood with its back
  to what it was queueing for the entire time. The reason the file's own convention does not
  decide this: `lib/three/personModel.ts` does not RENDER the asset, it bakes it, pushing
  every vertex through `mesh.matrixWorld`, and this glb carries a half-turn on an ancestor
  node. So the geometry that reaches the `InstancedMesh` points at +Z whatever the source
  says. A queueing figure therefore needs a **half turn**, and a walker needs the plain
  `Math.atan2(tangent.x, tangent.z)` with **no** offset.
  Three things follow. Anything else derived from "forward" flips with it — the cabin bags
  were placed against the -Z assumption and sat in front of their owners, between them and
  the gate. A low-angle screenshot is **not** sufficient to check it: from any elevated
  angle a person facing away and a person facing you are the same silhouette, which is
  exactly how this survived. Crop and magnify until collars, shirt fronts and bag positions
  are legible, and check those.
- **Nothing roofed at head height survives step 2's camera.** The check-in canopy — a slab
  at 4.6 units with recessed ceiling panels — hid the gates, the heads of every queue and
  the whole interaction the step exists to show. Step 2 looks DOWN at roughly twenty
  degrees, so a roof at height h occludes about `h / tan(20°)` ≈ 13 units of floor behind
  its leading edge, and there is no overhang depth that avoids it: the gates are 13 units
  back from the canopy's front by construction. Entrance lighting therefore lives ON the
  facade (`CheckInCanopy` is a valance, a painted band, lit glazing and apron pools, despite
  its name), not over the floor. The same arithmetic applies to any future soffit, gantry or
  jet-bridge roof near a downward-looking step.
- Alternating a per-item lateral offset "so neighbours do not collide" can do the opposite at
  a fixed pitch. The check-in queues sit on a 6-unit desk pitch with a 2.8-unit return aisle:
  swinging lane *n* right and lane *n+1* left put the two aisles **0.4 units apart** and two
  people walked through each other. Offsetting every lane the same way puts each aisle in its
  own gap. Check the arithmetic against the pitch rather than trusting the symmetry.
- A model can contain **several nodes sharing one name**. `scripts/normalize-aircraft-model.mjs`
  renames every mesh child to `airframe`, and `join()` merges by material — so a model with
  two materials ships two nodes both called `airframe`. drei's `nodes` map is keyed by name,
  so the second silently overwrites the first and the runtime renders *half the aeroplane*.
  Traverse and merge; never trust a name to be unique.
- `mergeGeometries` refuses inputs whose backing arrays differ in type, and `quantize`
  encodes each mesh's UVs however suits that mesh — so two halves of the same model arrive
  with UVs in different integer formats and the merge fails with "BufferAttribute.array must
  be of consistent array types". De-quantize everything to Float32 first, and drop attributes
  not present on every input.
- `NodeIO` needs `ALL_EXTENSIONS`, not `KHRONOS_EXTENSIONS`, plus a registered
  `meshopt.decoder`, to read anything this repo has already compressed —
  `EXT_meshopt_compression` is a vendor extension and is absent from the Khronos set. Without
  both, re-running `npm run models:normalize` on a shipped asset fails with "Missing required
  extension". `scripts/normalize-aircraft-model.mjs` registers them.
- When asserting a model's dimensions in a build script, measure the **union** across every
  primitive, not each one: `join()` merges by material, so a multi-material model ships
  several primitives and each covers only part of the hull.
- The headless verification driver must detect "transition running" from a button that is
  **only** disabled during a transition — `[data-step-index="0"]`. `OpsToolbar` also disables
  steps 4/5/8/9 whenever no project is selected (`meta.needsFlight`), so a check that watches
  *every* step button reports "busy" forever before a project is picked, and every settle
  times out. That looks exactly like the GSAP `lagSmoothing` symptom below and is not it.
  With a correct check, transitions settle in 4-6 s against authored durations of 1.6-2.6 s,
  which is simply the cost of software rendering.
- `pkill -f "node <script>.mjs"` **kills its own shell**: `-f` matches full command lines, and
  the bash process running the compound command contains that string. Use the bracket trick
  (`pkill -f 'shoo[t].mjs'`), which matches the target but not the literal `[t]` in the
  pattern's own command line.
- A camera framing derived from a padded bounds box frames the padding. Keep `CONTENT_BOUNDS`
  (what is built) separate from `SITE_BOUNDS` (the ground plane): the establishing shot fits
  the former, the ground extends to the latter. Framing the padded box put the airport in the
  top-left corner with a quarter of the screen given over to bare ground.
- Fitting a downloaded asset by scaling `max(size.x, size.z)` to a target width applies the
  target to whichever axis happens to be larger — for the shipped check-in desk that was its
  DEPTH, so the desk overran its bay and intersected the terminal facade. Bound **every** axis
  the caller cares about (`lib/three/fittedModel.ts`'s `ModelBay`), which makes that class of
  collision impossible for any replacement asset.

## Conventions

- Commit messages should reference the Roadmap phase they implement, e.g. "Phase 3: airport-open sequence + terminal crowd instancing".
- Verify scene changes by SCREENSHOT, not by reasoning about the code. Every significant bug in Phase 13 — a culled fleet, half an aeroplane, unlit black silhouettes, a camera framing the back of a hangar — typechecked cleanly, linted cleanly, threw no console error, and was only ever visible in a rendered frame. Drive the page headlessly (see the browser-verification gotchas) and look at the result.
- When a phase's scope changes or completes, update the Roadmap section above (in this file) to match — there is no separate architecture doc to keep in sync.
- Architectural detail (data model, state machine, 3D mechanics, backend/AI boundaries) lives in the Architecture section above, in this same file — don't split it back out into a separate `ARCHITECTURE.md` or similar. Keep it current as the system evolves rather than letting it drift from the code.
