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
│   │   ├── experience/              # 'use client' root, next/dynamic({ssr:false}) Canvas wrapper
│   │   ├── scene/                   # Airport (ground), Airfield (runway/taxiways/aprons), AirfieldLighting,
│   │   │                            #   Terminal + CheckInDesks, ControlTower, DepartureBoardStructure,
│   │   │                            #   FuelFarm, UpgradeHangar, JetBridges,
│   │   │                            #   EmployeeCrowd + QueueBarriers (the check-in queue),
│   │   │                            #   StadiumLights, RoofTrim, Trees,
│   │   │                            #   AircraftInstances, ExplodedAircraft, DestinationBeacon
│   │   ├── experience/              # SceneCanvas, CameraDirector, PanControls, ExposureSync, ShadowFocus
│   │   ├── hud/                     # CheckInPanel, FlightDetailsPanel, FlightBreakdownPanel, DepartureBoardPanel,
│   │   │                            #   DashboardPanel, RefuelPanel, OpsToolbar, StatusCluster, LegendPanel,
│   │   │                            #   ClearanceBanner
│   │   └── ui/                      # shared primitives (components/ui/ops/*)
│   ├── store/                       # Zustand slices: scene, selection, data, uiOverlay, instancing
│   ├── lib/three/                   # airportLayout.ts (THE master plan — read this first), gateLayout,
│   │                                #   airfieldMarkings, airframeGeometry, personModel, fittedModel,
│   │                                #   aircraftLayout, cameraKeyframes, departureLayout,
│   │                                #   explodedAircraftLayout, checkInLayout, palette, sceneTheme,
│   │                                #   personModel, dragGesture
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

### State machine (9 storyboard steps)

A single Zustand `SceneStep` enum drives everything; it is a **finite state machine with non-linear jumps** (user can go step 4 → 8 directly), not a linear scroll timeline:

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
| 3. Our Flights | `gateApron` | Project name labels | Instanced fleet parked nose-in; camera distance fitted to the fleet size; hover→`hoveredFlightId` |
| 4. Select Flight | `heroStand` | Start/Target Date, Progress, Priority | Selected aircraft de-instanced, scaled by `HERO_SCALE`, and **towed** from its gate to the isolated hero stand |
| 5. Flight Breakdown | `heroStand` | Tech-to-part labels | GSAP-tweened `explodeAmount`; camera orbits the hero stand |
| 6. Departure Board | `departureBoard` | All projects: status, progress, ETA | A real board on the airside plaza, with live status rows on its face |
| 7. Control Tower | `controlTower` | 2D analytics dashboard | Canvas opacity crossfade to DOM dashboard (canvas stays mounted) |
| 8. Refuel & Upgrade | `servicePad` | Part/tech picker | Aircraft taxis to the service stand in front of the upgrade hangar; part highlight on hover |
| 9. Takeoff & Destination | — (follows the aircraft) | — | Push back, taxi to Alpha, backtrack, line up on runway 27, roll west, climb out; chase camera easing into a pull-back over the whole airport |

`STEP_FOCUS_ZONE` in `lib/three/cameraKeyframes.ts` is the shared step→zone map; it also
drives the zone-fitted shadow camera in `components/experience/ShadowFocus.tsx`.

`goToStep()` is the only entry point; `CameraDirector` (one R3F component) reacts to `sceneStep` changes by building/interrupting a GSAP timeline over a plain proxy object, applied to the real camera inside `useFrame`. Non-adjacent jumps (e.g. 2→8) auto-route through a shared elevated "overview" via-point rather than requiring N² bespoke paths.

### 3D mechanics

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

1. **App Foundation** ✅ — Zustand/TS models in `company-airport`; `company-airport-api`/`company-airport-ai` scaffolded as siblings.
2. **3D Foundation** ✅ — R3F `<Canvas>` (client-only, `next/dynamic({ssr:false})`), camera, lighting, primitive placeholders for airport/terminal/tarmac.
3. **Steps 1 & 2** ✅ — cinematic open, terminal instanced-employee crowd + Check-In HUD panel. `CameraDirector` (`components/experience/CameraDirector.tsx`) and `EmployeeCrowd` (`components/scene/EmployeeCrowd.tsx`) are the reusable pieces later phases build on.
4. **Steps 3 & 4** ✅ — tarmac instanced aircraft, project labels, camera lock + Flight Details panel wired to real (mock) `Flight` data.
5. **Step 5** ✅ — exploded-view mechanics: GLTF part convention, explode tween, tech-to-part labeling (signature interaction).
6. **Steps 6 & 7** ✅ — Departure Board list, Control Tower canvas↔dashboard crossfade.
   - **Depth pass** (post-Phase 6): steps 0–4 got a substantial visual/data-model enrichment beyond the original Phase 2–5 scope — procedural (non-primitive) terminal/tarmac/aircraft geometry, the cyan/emerald/coral/amber design-token palette, floating 3D status anchors with gate/progress/status telemetry, camera focus-dim on select, category-keyed exploded-part placement (`PART_SLOT_BY_TECH_CATEGORY`) with neon hover outlines, and a persistent Technology detail card. Still frontend-only mock data at the time. Steps 5–8 (Departure Board onward) were explicitly out of scope for this pass.
7. **Steps 8 & 9** ✅ — Refuel/upgrade picker (`RefuelPanel` — the selected aircraft's tech-stack list with 3D hover-sync, same as `FlightBreakdownPanel`'s pattern, plus a "queue upgrade" affordance on deprecated tech; this is local, session-only UI state in `uiOverlaySlice.queuedUpgrades` since no backend upgrade endpoint exists yet), data-driven taxi/takeoff speed (`lib/three/departureLayout.ts`'s `computeDepartureProgress`/`computeDepartureSpeed`, driven by `Flight.velocityScore`, clamped defensively), and destination arrivals (deterministic per-flight destination point, a chase-then-pullback camera in `CameraDirector`, and a `DestinationBeacon` arrival marker that brightens as the flight approaches).
8. **Backend & DB Integration** ✅ — NestJS modules live against PostgreSQL/Prisma, frontend switches from mock to real API.
   - **Real-domain schema reframe** ✅ (pre-Phase-8 groundwork) — `company-airport-api/prisma/schema.prisma` was rebuilt from the original `Flight`-named, visualization-coupled model to the real-domain schema in Data model above (no airport/aircraft/passenger/runway/gate/fuel tables, no duplicated technology-version strings, status history preserved, metrics as time-series, `completionPct`/`healthScore` stored with "speed" left as a read-time derivation). Migration `20260821000000_real_domain_schema` applied locally.
   - **NestJS feature modules** ✅ — `EmployeesModule` (`GET /employees`), `ProjectsModule` (`GET /projects`, `PATCH /projects/:id/status` writing a paired `ProjectStatusHistory` row), `TechnologiesModule` (`GET /technologies`, including each tech's pending `TechnologyRecommendation`), `AnalyticsModule` (`GET /analytics/overview`, latest `MetricValue` per `MetricDefinition`). All four live in `src/<name>/` and are registered in `AppModule`; `main.ts` calls `app.enableCors()` since the frontend may fetch from a different origin/port. No `class-validator` dependency was added — DTO validation is a manual runtime check (see `projects/dto/update-project-status.dto.ts`'s `isValidProjectStatus`) since the project doesn't otherwise use `ValidationPipe`.
   - **Seed script** ✅ — `company-airport-api/src/seed/seed.ts` (run via `npm run db:seed`, which does `nest build && node dist/seed/seed.js`) seeds 4 `BusinessCapability` rows, 8 employees, 11 technologies (+ 3 `TechnologyRecommendation`s), 4 projects (each with an initial `ProjectStatusHistory` row, `ProjectTechnology`/`ProjectEmployee` joins), and 2 `MetricDefinition`s with sample `MetricValue` time series — deliberately mirroring the old mock-data fixture's names/numbers so the visual result is unchanged from Phase 1–7, just now DB-backed. The seed script lives under `src/seed/`, not top-level `prisma/`, for the same rootDir reason `prisma.config.ts` is excluded from `tsconfig.build.json` (see Gotchas) — anything outside `src/` that needs the generated Prisma client must either be excluded from the build or moved inside `src/`.
   - **Frontend wiring** ✅ — `company-airport/lib/api/client.ts` now does real `fetch()` calls (`cache: 'no-store'`, since it runs in the Server Component at `app/(experience)/page.tsx`) against `API_BASE_URL` (`.env.local`, defaults to `http://localhost:3001`) instead of returning `mockData.ts` fixtures (deleted — nothing else imported it). `lib/api/adapters.ts` holds the `ApiProject`/`ApiEmployee`/`ApiTechnology` → `Flight`/`Employee`/`Technology` translation: enum relabeling (Prisma's `@map` only renames the *database* column value, not the JSON the API returns, so `DataAi`→`"Data/AI"`, `aiMl`→`"ai-ml"`, `NeedsUpgrade`→`"Needs Upgrade"` must be mapped explicitly), a `ProjectStatus`→`FlightStatus` semantic mapping (`Planning`→`Boarding`, `OnTrack`→`OnTime`, `Active`→`Departed`, `Delivered`→`Arrived`, `AtRisk`/`Delayed` pass through), and the hash-from-`id` presentation fields (`gate`/`aircraftType`/`destinationCity`/`parkingSlotPosition`) computed via a new shared `lib/hash.ts` (`departureLayout.ts`'s private hash was promoted there since two files now need it). `techSlotId` is simply set to `technologyId` — it only needs to be a stable unique key per mapping for React keys/hover-sync, since part *position* is resolved from the technology's `category` via `PART_SLOT_BY_TECH_CATEGORY`, not from `techSlotId` itself.
9. **AI Integration** ✅ — FastAPI velocity/recommendation endpoints, NestJS scheduled batch job wiring.
   - **FastAPI scoring** ✅ — `app/services/velocity.py`'s `predict_velocity` is real deterministic scoring now (previously a stub always returning `velocity_score=1.0`): it compares actual `progress_pct` against the linear-schedule expectation between `start_date`/`target_date` to derive a `velocity_score` (clamped `[0.2, 2.0]`), then projects an `eta` from the observed daily progress rate (100% progress short-circuits to `eta=today`, `velocity_score=2.0`). `app/services/recommendations.py`'s `score_technology` derives `modernization_score` from a weighted read of the technology's own `health_pct`/`security_rating`/`reliability_score` plus a `Deprecated` lifecycle penalty and `is_modern` bonus, and only recommends a same-category peer as a replacement when the score is below `MODERNIZATION_THRESHOLD` (0.6) *and* the caller supplied at least one peer with `is_modern=true` — the AI service has no DB access, so replacement candidates must be passed in on each request, not looked up. The `/recommendations` router changed from a single-item POST to a batch shape (`{items: [...]} -> {results: [...]}`), matching `/predict/velocity`'s batch shape, since the NestJS batch scores every technology in one call.
   - **NestJS `AiIntegrationModule`** ✅ — `src/ai-integration/`: `AiClientService` (plain `fetch()` against `AI_SERVICE_URL`, no `@nestjs/axios`/queue — matches the "avoid premature infra" guidance) and `AiBatchService` (`@Cron(CronExpression.EVERY_30_MINUTES)`, added via the new `@nestjs/schedule` dependency and `ScheduleModule.forRoot()` in `AppModule`). Each run: (1) fetches every non-`Delivered`, non-deleted `Project`, calls `/predict/velocity`, writes `healthScore`/`predictedDeliveryDate` back — no status changes, so no `ProjectStatusHistory` write is needed here; (2) fetches every non-deleted `Technology` grouped by `category`, calls `/recommendations` with each tech's same-category peers, writes `modernizationScore` back, and creates a `TechnologyRecommendation` row only when none is already `Pending` for that exact (current, recommended) pair — reruns don't pile up duplicate recommendations.
   - **Manual trigger** ✅ — `src/ai-integration/run-batch-once.ts` (run via `npm run ai:batch`, which does `nest build && node dist/ai-integration/run-batch-once.js`) boots a standalone Nest application context (`NestFactory.createApplicationContext`, no HTTP listener) and calls `AiBatchService.runBatch()` once — the same pattern as `src/seed/seed.ts` — so the batch can be exercised on demand instead of waiting for the real 30-minute interval. `company-airport-ai` must already be running (`AI_SERVICE_URL`, `.env`, defaults to `http://localhost:8000`) or the trigger throws.
10. **Visual Polish** ✅ (scoped) — swap primitives for final compressed GLB assets, lighting/particle pass.
    - **Scope note**: this repo has no 3D-art pipeline (no Blender/modeling tool, no artist-authored source files), so "final compressed GLB assets" means real, valid, Meshopt-compressed `.glb` files generated by baking the existing procedural primitive geometry — not new artwork. Only *static, non-data-driven* geometry was converted: the aircraft airframe shell (fuselage/tailFin/wings — shared by `AircraftInstances`' instanced fleet and `ExplodedAircraft`'s base body), the terminal building shell, and the control tower (fully static). The per-project exploded tech parts (`lib/three/explodedAircraftLayout.ts`) and the terminal's per-flight departure-screen status bars stay procedural on purpose — their count/position/color is driven by live `Flight`/`Technology` data per project, which doesn't fit a fixed-hierarchy GLB, and rearchitecting that data-driven mechanic wasn't asked for.
    - **Generator pipeline** — `company-airport/scripts/generate-glb-assets.mjs` (run via `npm run models:generate`, which also runs `scripts/compress-glb-assets.mjs`) constructs the static geometry in three.js, exports via `GLTFExporter`, then Meshopt-compresses via `@gltf-transform/cli`. Output lands in `public/models/`: `aircraft-airframe.glb`, `terminal.glb`, `control-tower.glb`, plus the replaceable `checkin-desk.glb` placeholder (see Third-party asset slot below). Node names in each GLB (`fuselage`, `tailFin`, `wingLeft`, `wingRight`; `shell`, `roofline`, `glazedBand`, `signageBand`, `screenBackingGroup`/`screenBacking`, `floorGuide0-2` — the `desk*` nodes moved out to `checkin-desk.glb`, which is looked up by scene graph rather than by node name; `towerBase`, `towerTop`, `towerBeacon`) are looked up by name at runtime via `useGLTF`'s `nodes` map — renaming a mesh in the generator script without updating the consuming component (or vice versa) breaks the lookup silently (`nodes[name]` is `undefined`). The generator's numeric constants (box/cylinder sizes, offsets) intentionally duplicate `lib/three/aircraftLayout.ts`/`components/scene/Terminal.tsx`/`components/scene/ControlTower.tsx` rather than importing them, since this project has no `ts-node`/`tsx` for a plain `.mjs` script to import `.ts` sources — keep both in sync by hand if either changes.
    - **Runtime wiring** ✅ — `AircraftInstances.tsx`/`ExplodedAircraft.tsx` load `aircraft-airframe.glb` via `useGLTF` and read bare `nodes[key].geometry` (not the whole node) into their own `<Instances>`/`<mesh>` — GPU instancing and the exploded-view mechanic both need raw `BufferGeometry`, not a positioned sub-tree, so each part's offset (`lib/three/aircraftLayout.ts`'s `AIRCRAFT_PART_OFFSETS`) is still applied manually in JSX exactly as before the GLB swap. `Terminal.tsx`/`ControlTower.tsx` instead render the loaded `gltf.scene` directly via `<primitive object={scene} />` since their static parts don't need individual addressing. `SceneCanvas.tsx` wraps every `useGLTF` consumer in one `<Suspense fallback={null}>` (previously absent — `useGLTF` suspends on first load and R3F's `<Canvas>` does not supply an implicit Suspense boundary of its own).
    - **Check-in desks / replaceable asset slot** — the check-in desks were later split back *out* of `terminal.glb` into their own `public/models/checkin-desk.glb`, rendered by `components/scene/CheckInDesks.tsx` (a child of `Terminal`) at three bays (`x=-3/0/3`, `z=4.0`). The geometry is modelled after the low-poly Sketchfab reference *airport-check-in-desk-d5efee1fedff4dfab4a89357b7bacb61* — its **form** only (stepped counter with recessed front slots, twin baggage belts between raised rails, two scanner heads with dome lights on a back panel, an agent monitor, a pole-mounted display). The reference's pale blue is deliberately not reproduced: this scene is near-black with teal as its only saturated accent, so colours map onto `lib/three/palette.ts` instead, with the reference's orange dome becoming the existing `amber` token. **As of the Phase 12 pass this slot now holds the real downloaded asset**, not that stand-in: with a `SKETCHFAB_API_TOKEN` supplied, `npm run models:fetch` pulled assetfactory's actual "Airport Check In Desk" mesh (Free Standard licence, credited in `public/models/CREDITS.md`), and the placeholder geometry described above is no longer what ships. The description is kept because it still documents what the generator would re-create if the file were ever deleted. It is also the one asset in `public/models/` designed to be *replaced* by a download rather than regenerated: `scripts/fetch-sketchfab-model.mjs` (`npm run models:fetch -- <sketchfab-url> checkin-desk`) overwrites it in place. Because it may hold arbitrary third-party geometry, `CheckInDesks` renders `gltf.scene` via `<primitive>` and derives scale/grounding from a runtime `Box3` (fit to `DESK_TARGET_WIDTH`, lifted by `box.min.y`, re-centred on `box.getCenter()`) instead of hard-coded transforms or `nodes[name]` lookups — so a replacement asset needs no code change, whatever its authoring scale, origin, or hierarchy. Attribution goes in `public/models/CREDITS.md`, written by the fetch script. Two placement constants (`DESK_TARGET_WIDTH = 2.4`, `ENTRANCE_Z = 4.0`) are tuned to this geometry: 2.4 keeps three bays clear of each other at spacing 3, and 4.0 keeps the ~1.5-deep assembly from intersecting the terminal facade at `z=3`. `ENTRANCE_Z` is duplicated in the generator's terminal block (for the queue floor guides, placed at `ENTRANCE_Z + 2.0` on the customer side) — keep the two in sync by hand.
    - **Lighting/particle pass** ✅ — two new `pointLight`s in `SceneCanvas.tsx` (a cyan bounce light near the terminal's glazed band, a warm accent near the control tower) plus a pulsing `pointLight` on the tower's beacon (`ControlTower.tsx`, intensity oscillated in `useFrame`), and one drei `<Sparkles>` field for ambient tarmac dust motes.
11. **Ops UI Reskin** ✅ — rebuild the HUD chrome in the reference "AI-powered airport interface" design language, driven by the real 3D scene and live DB data.
    - **Source & method** — the reference is a Dribbble motion shot (an airport operations dashboard). `.claude/skills/website-cloner`'s capture script pulled the page, and the shot's own `.mp4` was frame-sampled (`scripts/video-frames.mjs`, added for this — no ffmpeg on this machine, so frames are grabbed by seeking a `<video>` in headless Chromium) to catalogue every distinct UI state. Only the *design language* was adopted — this is not a clone of the Dribbble page, and nothing ships under the original site's identity.
    - **Design tokens** — `app/globals.css` + `lib/three/palette.ts` now carry the sampled palette: near-black scene (`#0E1216`), translucent blurred chrome (`rgba(12,11,16,.72)` + `blur(24px)`), one **opaque** surface (`--color-chrome-callout` `#0C0B10`) for 3D-anchored cards, teal `#00BEB8` as the single ops accent, and violet reserved for account affordances (never status). Type is **Plus Jakarta Sans** (`app/layout.tsx`) — the reference sets a geometric-humanist face, and Inter reads too grotesk for it.
    - **Typography rule** — the reference uses **no uppercase and no letter-spaced tracking anywhere**; every label is sentence case. `components/` is kept free of `uppercase`/`tracking-[…]` on text for this reason (the one `tracking` left is dot-spacing on criticality pips, not text).
    - **New chrome** — `components/ui/ops/` holds the shared primitives (`Icon` — a hand-rolled inline-SVG set, no icon package; `Panel`/`PanelSection`/`DataRow`; `Primitives` with `OpsButton`/`StatusDot`/`Chip`/`Meter`/`StatGrid`/`StatTile`; `SceneCallout`/`SceneMiniCard`). `components/hud/` gained `TopBar` (floating inset bar, live clock), `OpsToolbar` (icon-dense step nav — replaced `StepNav`) and `StatusCluster` (bearing/velocity pill + FAB). `DebugHud` was deleted.
    - **3D-anchored anchors** — the signature interaction. Every parked aircraft carries a `SceneMiniCard`; hovering (or hovering its card — the 3D aircraft are small and awkward to hit, so the DOM card is itself the target) promotes it to a full `SceneCallout` with a solid triangle tail, meta row, progress meter and white "Explore" CTA. These use drei `<Html>` **without `distanceFactor`** on purpose: constant screen size keeps the text crisp, since scaling DOM by depth softens it badly.
    - **Clock state** — `TopBar` reads wall-clock time via `useSyncExternalStore`, not `setState`-in-effect (which `react-hooks/set-state-in-effect` correctly rejects as a cascading render). The snapshot is floored to whole seconds so repeated `getSnapshot()` calls in one render are identical, and the server snapshot is `null` so SSR emits a placeholder rather than mismatching server-time markup.
12. **Viewer Controls & Day/Night** ✅ — a real check-in-desk asset, a day/night switch, a working zoom, and a HUD cut back to controls that do something.
    - **Real Sketchfab asset** ✅ — `public/models/checkin-desk.glb` is now assetfactory's actual mesh rather than the generated stand-in (see the Phase 10 note above). `scripts/fetch-sketchfab-model.mjs` gained a post-download `stripInvisibleMeshes` pass built on `@gltf-transform/core`/`functions` (both promoted from transitive deps of the CLI to explicit devDependencies): asset-pack exports routinely ship a collision proxy next to the visible geometry — this one is `08.Collider`, material `COLLIDERS`, alphaMode BLEND with baseColorFactor alpha 0 — which draws nothing but still costs a doubleSided blended primitive per frame and feeds the `Box3` that `CheckInDesks.tsx` measures for scale/grounding. The rule is "every primitive's material is fully transparent", not "the node is named Collider", so it keeps working for a replacement asset.
    - **Day/night** ✅ — `lib/three/palette.ts` gained `SceneTheme`/`SCENE_THEMES`, a night (the existing look) and day rig covering background, fog band, structure/apron/airframe values, ambient/key/hemisphere lights, environment intensity, contact-shadow opacity, grid opacity and tone-mapping exposure. `lib/three/sceneTheme.ts` exposes `useScenePalette()` plus `useThemedStructureTint()`, which re-tints the baked materials of the `.glb` structures (terminal, control tower) since those can't read a colour prop — originals are remembered in a module-level `WeakMap` keyed by material, because `useGLTF` returns one shared cached `Object3D` per URL and a per-mount ref would re-capture already-tinted colours and drift lighter on every remount. The DOM half is a `:root[data-theme='day']` token block in `app/globals.css`, mirrored onto `<html>` by `ExperienceRoot`. Scene accent colours (teal/coral/amber/…) are deliberately identical across themes because they encode status; only the chrome's teal is darkened in day mode for contrast against white.
    - **Zoom** ✅ — `sceneSlice` holds a `zoom` multiplier (1 = the step's authored framing, clamped `[0.4, 3]` by `ZOOM_MIN`/`ZOOM_MAX`) with `setZoom`/`zoomBy`/`resetZoom`; `goToStep` resets it to 1 so a 3x dolly is never carried into the next step's keyframe. `CameraDirector` applies it at the end of its `useFrame` by scaling the camera→lookAt vector, *not* by tweening it into the GSAP proxy — GSAP owns the proxy during a transition, so writing zoom there would have the tween fight the user's wheel. Applying it at the end instead composes automatically with the authored keyframes, the step-5 orbit and the step-9 chase. Wheel input is bound to `gl.domElement` (non-passive, so the page can't scroll) and run through `Math.exp` so equal wheel movement gives equal proportional zoom at any distance.
    - **HUD mounted and pruned** ✅ — `TopBar`, `OpsToolbar` and `StatusCluster` existed since Phase 11 but were never rendered by `ExperienceRoot`, so the app shipped with no step navigation at all. `OpsToolbar` and `StatusCluster` are now mounted and `OpsToolbar` carries the zoom cluster and the day/night toggle. `TopBar` is deliberately left unmounted, and the toolbar's fake "Auto" dropdown chip was deleted: both were decorative reproductions of the reference dashboard whose controls (search, notifications, messages, help, settings, Invite, avatar) have no behaviour behind them. **Do not mount `TopBar` or re-add placeholder affordances** — the standing preference is that the HUD contains only controls that actually do something.
13. **Airport Master Plan** ✅ — the scene rebuilt as a real, navigable airport at a realistic scale, with every zone given its own architectural space.
    - **Master layout** ✅ — `company-airport/lib/three/airportLayout.ts` is now the single source of truth for world coordinates, replacing constants that were scattered across eleven files (`GATE_ROW_Z` alone was duplicated verbatim in three). It declares seven `Zone`s (checkIn, departureBoard, gateApron, heroStand, controlTower, fuelFarm, servicePad), each with a `centre`, a `footprint`, a **`clearance` ring no other zone may intrude on**, a camera `approach` and a `link` onto the airfield network. `assertZonesDisjoint()` enforces the clearance rule in development and throws on overlap — that invariant is what stops the spacing silently regressing to the pre-Phase-13 state, where the terminal sat **3 units** from the nearest parked aircraft and faced away from it. The runway and taxiways are deliberately exempt: they are the connective network, and real towers and aprons sit hard against a taxiway.
    - **Scale convention** — **1 unit ~ 9 m**, fixed by the normalised 3.46-unit airframe standing in for a 31 m A318. Runway 09/27 is 300 x 5 (2.7 km x 45 m), Taxiway Alpha runs its full length, and a perimeter service road links the zones aircraft do not taxi to. The built site spans 336 x 168 units (`CONTENT_BOUNDS`), inside a 426 x 258 ground plane (`SITE_BOUNDS`) — the two are separate because the camera has to frame the content while the ground has to extend past it.
    - **Fleet-driven apron** ✅ — `lib/three/gateLayout.ts` lays out exactly `flightOrder.length` stands instead of a fixed 3x4 grid, with spacing derived from the scaled wingspan and clamped so the apron always fits inside its zone budget. Gate assignment moved from `pickFromHash` to **index-based**, which removes a real collision bug (two projects could hash to the same bay and park inside each other). Stands carry a `heading` so aircraft park **nose-in** to their pier; nothing ever set a rotation before, so the whole fleet pointed +X regardless of row.
    - **Airfield** ✅ — `components/scene/Airfield.tsx` replaces `Tarmac.tsx`, generating runway, taxiway, service road, per-zone link strips and apron slabs by mapping over `AIRPORT_ZONES`. Markings are `CanvasTexture`s (`lib/three/airfieldMarkings.ts`) — one draw call per surface, and specifically NOT drei `<Text>`, which loses the WebGL context here.
    - **New structures** ✅ — `DepartureBoardStructure` (step 6 previously had *no geometry at all*: its camera keyframe pointed at open ground), `FuelFarm` and `UpgradeHangar` (step 8 previously reused step 4's camera offset verbatim, with no servicing geometry anywhere). `AirfieldLighting` adds instanced light masts with emissive heads, additive ground light pools and one real point light per zone.
    - **Hero aircraft** ✅ — the selected project is towed out of the fleet onto an isolated stand at `HERO_SCALE`, taxis to the service pad in step 8, and departs down the real runway in step 9. `lib/three/departureLayout.ts` now flies a physical path (push-back, taxi, backtrack, line up on runway 27, roll west, climb out over the airport) instead of an invented curve past an imaginary threshold.
    - **Viewer controls** ✅ — orbit added alongside the existing pan/zoom (right-drag or shift+left-drag), all three smoothed toward their targets in `CameraDirector` rather than applied raw. Zoom range widened to 0.25..8; `PAN_LIMIT` raised to 160.
    - **Colour system** ✅ — a premium night rig plus a real daylight counterpart. See **Day/night colour system** below.
    - **Assets** ✅ — `public/models/departure-board.glb` is a downloaded board (Ellis Fossett, CC Attribution); `fuel-farm.glb` and `upgrade-hangar.glb` are new generated assets; `terminal.glb` was regenerated at 34 x 5 x 16 with five check-in bays, and `control-tower.glb` came down from 18.9 units (~170 m) to 12.5. Every generated asset that a download may replace carries an `AERIS_GENERATED_*` root-node marker and the existing clobber guard, so `npm run models:generate` skips it once a real asset is in place — verified: the aircraft, check-in desk and departure board are all skipped.
    - **Bugs this phase fixed, all pre-existing and all silent** — the fleet was rendering *half an aeroplane at 58% scale* (see the compressed-glb gotchas); every `<Instances>` block vanished whenever the world origin left the frustum; `pickFromHash` could park two projects on the same stand; the camera's `far = 300` clipped step 9's arrivals, which started 338 units out; the ground plane stopped at `z = -80` while those arrivals began at `z = -105`; the check-in desks were fitted on the wrong axis and intersected the terminal facade; and step 6's camera pointed at empty ground.
    - **Check-in queue** ✅ (follow-up) — the crowd now *waits* instead of circulating. `lib/three/checkInLayout.ts` owns the hall: the desk bays (moved out of `CheckInDesks.tsx`, since the queue has to be measured against the same numbers), one lane per staffed desk sized from the roster, and the pose maths. `components/scene/QueueBarriers.tsx` adds the rope-and-post line that makes a group of standing figures read as a queue — instanced posts plus every rope span merged into one geometry, since the ropes never move. Figures are `public/models/business-person.glb` (pendekaralahmad, CC Attribution, fetched with `npm run models:fetch` and reduced by `npm run models:person`), baked to instanceable geometry by `lib/three/personModel.ts`. `lib/three/terminalWalkPath.ts` was deleted — nothing walks a concourse loop any more.

      The queue is a **ring** of `size + 1` slots and the whole line advances one slot every `QUEUE_STEP_PERIOD` seconds, in lockstep. That is not decoration: because each person holds a distinct integer offset on the ring and they all share one sub-step easing, two people can never converge on a slot. The obvious alternative — giving each person their own phase along a shared path — does let two people overlap, and the spare slot is what the person who has just been served walks the loop back to the tail on.

    - **Not done in this phase**, deliberately — the Phase 13C HUD work from the plan (`IconRail`, `KpiStrip`, `DestinationPanel`, `ReadinessPanel`, and removing the dead `TopBar`/`AnalyticsDrawer`/`Drawer`/`StatusBadge` code and unread store fields) has **not** been implemented; the HUD is still the Phase 12 chrome. The "Airport Pack Total" model was never downloaded or split, so `scripts/split-model-pack.mjs` does not exist — every structure is either generated or an individually-fetched asset.
15. **Colour & Legibility** ✅ — a scene that reads in both themes.
    - **The problem** — day mode was one pale sheet. Every structure sat in a 40-value band
      (`#B3BEC5`..`#DCE6EE`) and the aircraft were `#FFFFFF` on `#AEB4B6` concrete; sampled
      from a rendered day frame, a building read only **32 luminance levels** off the ground
      it stood on, where night manages 179 between aircraft and apron. Separately, saturation
      was rationed so hard for the ops language that the airport itself had no colour at all:
      four projects shared one Air France livery, and the crowd was one man in a dark suit
      eight times.
    - **Two colour families** ✅ — `lib/three/palette.ts` gained `IDENTITY` (indigo, ochre,
      rust, sage, plum, steel) alongside `PALETTE`. See **Day/night colour system** below for
      the rule that makes the same hex work on a near-black apron and a near-white one.
    - **Where the colour went** ✅ — per-project aircraft liveries (`liveryColorFor`, index-based
      so four projects can never collide), crew clothing (`EmployeeCrowd`), check-in bay
      signage derived from `buildCheckInQueues` (`CheckInDesks`), and roofline trim on the
      terminal, hangar and fuel farm (`components/scene/RoofTrim.tsx`, emissive at night and
      plain paint by day).
    - **Green belt** ✅ — `GREEN_BELT_BOUNDS` in `airportLayout.ts` is `CONTENT_BOUNDS` plus a
      30-unit margin, rendered by `Airport.tsx` between the neutral plain and the paving. One
      rectangle yields both the surround and every pocket of infield grass, because everything
      paved draws on top of it. Its rim is an alpha-faded `CanvasTexture` — a hard-edged green
      rectangle in a plain reads as a decal.
    - **Stadium floodlights** ✅ — `public/models/stadium-light.glb` (thundermind, CC
      Attribution) at nine anchors declared in `airportLayout.ts`, all inside existing zone
      footprints so `assertZonesDisjoint()` is untouched. `scripts/normalize-stadium-light.mjs`
      strips the asset's backdrop plane, simplifies 67k faces to 23k and resizes textures;
      330 KB shipped. The ~40 slim instanced masts in `AirfieldLighting` stay — they are two
      draw calls for the whole field and forty copies of a real tower would be a million
      triangles of scenery.
    - **Day rig rebalanced** ✅ — the wash was too much FILL, not too little contrast: ambient
      0.5→0.34, hemisphere 0.9→0.6, environment 2.4→1.4, key 3.1→3.4, contact shadows
      0.38→0.5. Structure values were spread from a 40-wide band to ~100 and each family given
      a hue rather than another shade of grey.

16. **Living Airfield** ✅ — correct flight motion, a Control Tower that decides, and a night miniature.
    - **The departure was broken in three ways**, all confirmed frame-by-frame from a screen
      recording before anything was changed:
      1. It **flew through the fuel farm**. `servicePad`'s taxiway link is at x = 152 and so is
         the fuel farm, so the taxi leg was a straight line through the tanks.
      2. It **crabbed sideways down the runway**. `ExplodedAircraft` oriented the aircraft with
         `group.lookAt(position + tangent)`, and `Object3D.lookAt` aims an object's **+Z** —
         but this airframe's nose is at **+X** and ±Z is its wingspan. It flew wing-first.
      3. It **cut corners**, because one `CatmullRomCurve3` smooths *through* its waypoints, so
         the aircraft never actually lined up on the centreline.
    - **The route is now a `CurvePath`** ✅ — straight `LineCurve3` legs joined by
      `QuadraticBezierCurve3` fillets, then a `CubicBezierCurve3` climb. Straights are the
      point: the take-off roll stays exactly on the paint. The taxi steps west of the fuel
      farm's envelope before turning south, and `assertGroundRouteClear()` samples the ground
      portion at module load and throws if it enters any zone but its own — the taxi twin of
      `assertZonesDisjoint()`.
    - **Orientation is explicit Euler** ✅ — `getDeparturePose` returns `{ yaw, pitch }` for a
      +X-forward hull (`yaw = atan2(-t.z, t.x)`), applied in order `'YZX'` so roll composes
      about the longitudinal axis, plus a rate-driven bank so turns read as flown.
      `rotateProgress`/`holdShortProgress` are **computed from the built path's arc length**,
      never hand-tuned fractions.
    - **Ready / Review / Hold** ✅ — `lib/hud/readiness.ts` derives readiness from delivery
      status, AI health score and deprecated stack entries. It is not a label: step 9 obeys it
      physically. Ready flies; **Review taxis out and stops at the hold-short**; Hold never
      pushes back. `ClearanceBanner` explains the stop and links to the tower.
    - **The Control Tower decides** ✅ — `DashboardPanel` gained a Departure clearance queue
      with a working "Clear for takeoff" per Review project; Hold rows state they cannot be
      cleared. The 3D tower itself is clickable and flies you there. Clearances live in
      `uiOverlaySlice.towerClearances`, session-only, exactly like `queuedUpgrades`.
    - **Four floodlights, not nine** ✅ — `FLOODLIGHT_ANCHORS` is the four green-belt corners,
      towers fitted to 20 units, each with one real shadowless `SpotLight` plus a fake
      volumetric beam (an open `BackSide` cone, additive, depth-write off). Bloom and
      tilt-shift still cannot ship — the postprocessing crash is unchanged — so the beam is
      geometry, not an effect.
    - **Trees** ✅ — `components/scene/Trees.tsx`, ~220 instanced trees in `TREE_BANDS` declared
      in `airportLayout.ts`, rejected against zone envelopes and `PAVED_STRIPS`. Trunk plus two
      canopy tiers is **three draw calls** for the whole boundary.
    - **Animated airfield lighting** ✅ — sequenced approach strobes off the runway 27 threshold
      (one instanced block, `setColorAt` per frame), and a slow out-of-phase breathe on the
      floodlights. Runway edge lights stay cool white and taxiway cyan — that separation is
      deliberate and unchanged. **No green threshold or red end lights**, real though they are:
      green and red are status colours here and would read as project state.

14. **Performance Profiling & Optimization** — draw-call budget audit, LOD, mobile/low-tier fallback, switch `frameloop` to `"demand"`. *(not started)*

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

**Two families, not one.** `PALETTE`'s saturated tokens are a DATA channel. `IDENTITY`
(indigo `#4C6FD6`, ochre `#C89A3C`, rust `#C2673F`, sage `#5E9B7A`, plum `#8A5AA8`, steel
`#4E7C93`) is the MATERIAL channel — what a thing is painted, as opposed to how it is doing.
Liveries, crew clothing, check-in signage and roof trim draw from it; rings, cards and meters
never do. Two rules keep it working:

1. **Hue-disjoint from status.** No identity hue is a green, a pure amber or a red, so a
   coloured hull can never be misread as "delayed". Sage is the closest call and is
   deliberately desaturated and blue-shifted well clear of `emerald`.
2. **Mid-value, every one.** Each sits around L\* 50–62, which is what lets one hex read
   against a near-black night apron AND a near-white day one — a pastel disappears on white,
   a neon glares on it. Themes then adjust **lightness only**, never hue or saturation, via
   `identityFor()` in `lib/three/sceneTheme.ts` (`identityShift`: +0.08 night, −0.08 day).
   A project whose colour moved with the time of day would stop being that project's colour.

**Accent and status are fixed across both themes**, because they encode data and a status
colour that shifts with the time of day stops being readable as status:

| Token | Value | Means |
|---|---|---|
| `accent` | `#00E5FF` | selection / active / focus / gate signage — **never** a status |
| `emerald` | `#35E07F` | on time, delivered |
| `amber` | `#FFB52E` | at risk, in progress, **and all hazard/taxiway markings** |
| `coral` | `#FF4D5A` | delayed, error |
| `violet` | `#5B3FBF` | account affordances only |

Two deliberate consequences: taxiway centrelines are amber rather than the accent (real
taxiway markings are yellow, and it keeps cyan meaning "you selected this"), and runway edge
lights are cool white while taxiway edge lights are cyan — the same split a real airfield
uses, which makes the runway legible from the establishing shot without any labelling.

The token formerly called `teal` is now `accent`: it is a role, and its value moved to cyan.

**Not applicable:** bloom and ambient occlusion were requested and cannot ship.
`@react-three/postprocessing` crashes the canvas with this repo's three.js version (see
Gotchas). Glow is approximated with emissive materials at `toneMapped={false}` plus the
additive light pools in `AirfieldLighting`.

## Commands

### company-airport (frontend)
- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` — ESLint, no `--fix`
- `npx tsc --noEmit` — standalone typecheck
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

## Gotchas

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
- `company-airport` has its own nested `CLAUDE.md` (just `@AGENTS.md`) and `AGENTS.md`, auto-regenerated by Next.js's own dev tooling on `next dev` — unrelated to this file, leave it as-is.
- `company-airport` also has its own nested git repo (from `create-next-app`'s default `git init`) with uncommitted changes. `company-airport-api` and `company-airport-ai` have no git repo of their own, and the `AERIS` root itself is not a git repo.
- This machine has no `chromium-cli` and `company-airport` has no `playwright` devDependency, so browser-verifying a frontend change means `npx playwright install chromium` (downloads to `~/.cache/ms-playwright`, one-time) then running a driver script. Node's ESM resolver won't find the npx-cached `playwright` package via `NODE_PATH` — either add `playwright` as a real devDependency, or copy the driver `.mjs` into the npx cache dir (`~/.npm/_npx/<hash>/`, found via `find ~/.npm/_npx -maxdepth 4 -name playwright`) and run `node` from there so plain ESM resolution finds it.
- drei's `<Text>` (troika-three-text, which parses/rasterizes a font on a worker + canvas and uploads an SDF texture) reliably crashes the WebGL context (`THREE.WebGLRenderer: Context Lost`, `gl.getError()` → 37442/INVALID_OPERATION) in this machine's headless/software-rendered browser (SwiftShader-class GL, confirmed via Playwright + `--no-sandbox`) — reproduced with as few as 1-2 `<Text>` instances mounted, unrelated to shadow maps or overall scene complexity (isolated by bisection). Real GPU-backed browsers render troika-three-text fine; this is specific to the sandboxed verification environment. Don't use drei's `<Text>` (or anything else that renders glyphs via an SDF/canvas texture pipeline) for in-scene 3D signage here — use flat colored geometry (bars/blocks/rings) instead and let the 2D DOM HUD carry literal text. If you need to re-verify this in the browser, watch for the same context-loss signature before concluding a change is broken — the crash is the text pipeline, not necessarily your code.
- `@react-three/postprocessing` (tested at 3.0.5) + `postprocessing` (6.39.4) throw `TypeError: Cannot read properties of null (reading 'alpha')` inside `<EffectComposer>` on mount with this repo's `three@^0.185.1` / `@react-three/fiber@^9.7.0` — a version-compat issue with this very recent three.js release, not a usage bug (reproduced with a minimal `<EffectComposer><Bloom/></EffectComposer>`, no other scene content). The error unmounts the whole `<Canvas>` tree (blank scene, DOM HUD unaffected). Don't reach for this package pairing for Bloom/DepthOfField/Vignette-style effects until the ecosystem catches up to this three.js version — achieve "dim unfocused background" via per-material `opacity`/emissive changes instead (see `AircraftInstances.tsx`'s `dimOpacity` pattern).
- Three.js's `GLTFExporter` (`three/examples/jsm/exporters/GLTFExporter.js`) works fine headlessly in plain Node (no DOM/WebGL needed — it only serializes an `Object3D` graph), but it calls browser-only `FileReader` internally (`new FileReader(); reader.readAsArrayBuffer(blob); reader.onloadend = ...`) to turn its internal `Blob` back into an `ArrayBuffer`/base64 string — Node has no global `FileReader`. `scripts/generate-glb-assets.mjs` polyfills a minimal one backed by Node's native `Blob.arrayBuffer()`. Two traps when writing that polyfill: (1) it must fire `onloadend`, not `onload` — `GLTFExporter` only ever sets `reader.onloadend`, so an `onload`-only polyfill silently never resolves (the exporter's callback just never fires, no error); (2) `exporter.parse(...)` doesn't return a Promise in the version bundled here — wrap it in `new Promise((resolve, reject) => exporter.parse(scene, resolve, reject, opts))` and `await` that, with a real dependency chain reaching top-level `await`, or the Node process exits before the polyfill's async `Blob.arrayBuffer()` resolves (an un-awaited `.then()` chain does not keep bare-script Node alive on its own).
- `@gltf-transform/cli`'s output *format* (single binary `.glb` vs. JSON `.gltf` + sidecar `.bin`) is inferred entirely from the output path's file extension, not from any `meshopt`/`draco` subcommand flag — `gltf-transform meshopt in.glb out.compressed` (no `.glb` suffix) silently writes `out.compressed` as a JSON glTF plus a same-named `.bin` file instead of one binary glb. Always give the output path an explicit `.glb` extension (`scripts/compress-glb-assets.mjs` uses `file.replace(/\.glb$/, '.compressed.glb')` for exactly this reason) and delete any stray `.bin` sidecar if you hit this.
- drei's `<Html>` scales its DOM child by camera distance when given `distanceFactor`, which visibly **softens/blurs text** on far anchors. For label/callout chrome that must stay legible, omit `distanceFactor` entirely so the card renders at a constant screen size, and use `zIndexRange` to sort focused anchors above the rest (`AircraftInstances.tsx` does both). Also note that 3D objects are often small, awkward hover targets — make the anchored DOM card itself the hover/click target rather than relying on a pointer hit against the mesh.
- React's `react-hooks/set-state-in-effect` rule (React Compiler prep, on by default via `eslint-config-next`) rejects the common `useEffect(() => setState(new Date()), [])` clock/mount pattern as a cascading render. Use `useSyncExternalStore` instead for any external mutating source (wall-clock time, media queries, browser APIs) — see `components/hud/TopBar.tsx`. Two traps: `getSnapshot` **must** return a value that is stable within a render (floor `Date.now()` to whole seconds; returning raw `Date.now()` loops forever), and supply a `getServerSnapshot` returning `null`/a placeholder so SSR doesn't emit server-time markup that mismatches the client's first paint.
- drei's `useGLTF` throws a Promise on first load (standard React Suspense pattern) but R3F's `<Canvas>` does **not** supply an implicit Suspense boundary — any component that calls `useGLTF` needs an ancestor `<Suspense fallback={null}>` inside the `<Canvas>` tree, or the app crashes with "A component suspended while responding to synchronous input... no fallback UI was specified." `SceneCanvas.tsx` wraps its `useGLTF` consumers (`Terminal`, `ControlTower`, `AircraftInstances`, `ExplodedAircraft`) in one shared boundary for this reason.
- Sketchfab's `GET /v3/models/{uid}/download` is **auth-gated even when the model's own metadata says `isDownloadable: true`** — unauthenticated it returns `401 {"detail":"Authentication credentials were not provided."}`. There is no unauthenticated path to the mesh: the public model page is a JS viewer app, so `WebFetch` returns an empty document and the `website-cloner` skill can only capture Sketchfab's *page chrome* (CSS/fonts/screenshots), never the geometry. Getting a model therefore needs a personal API token (https://sketchfab.com/settings/password) exported as `SKETCHFAB_API_TOKEN`, or a file the user downloads by hand. `scripts/fetch-sketchfab-model.mjs` wraps the token path: it accepts a uid or full model URL, prefers the `glb` download when offered and otherwise converts the `gltf` zip to a single binary `.glb` via `@gltf-transform/cli copy`, and appends a credit line to `public/models/CREDITS.md`. The signed S3 URLs it receives expire in **300 seconds** (not the hour originally documented), so fetch and consume them in the same run rather than caching them.
- `scripts/generate-glb-assets.mjs` must never silently clobber a downloaded asset. `checkin-desk.glb` is the one generated asset a user may replace with a download, so its block is guarded: the generated desk's root node is named `AERIS_GENERATED_CHECKIN_DESK`, and the generator skips the file when it exists but does not contain that marker. Node names live in the glb's uncompressed JSON chunk and survive the Meshopt pass (which rewrites buffers, not the node graph), so a plain substring check over the file is sufficient. Apply the same guard to any future asset slot meant to be filled from outside this repo. Note when checking such a marker by hand that `grep -c` on a `.glb` reports nothing useful — use `grep -ac`, or parse the JSON chunk.
- Prefer Meshopt over Draco compression for any `.glb` this repo ships (`scripts/compress-glb-assets.mjs`'s choice) — drei's `useGLTF` bundles `MeshoptDecoder` from `three-stdlib` with no external dependency, but its `DRACOLoader` defaults to a CDN-hosted decoder path (`https://www.gstatic.com/draco/...`) unless you call `useGLTF.setDecoderPath` to self-host one. In this machine's sandboxed/offline-leaning dev environment, a CDN-dependent Draco decoder is a real risk; Meshopt has no such dependency.
- glTF has no shadow-casting/receiving concept (it's not part of the spec), so `mesh.castShadow`/`receiveShadow` set on the original procedural primitives before a GLB swap does **not** survive an export/reload round-trip — a loaded `useGLTF` scene's meshes default to `castShadow: false`. Set these flags explicitly after load (`scene.traverse(...)`, once, inside a `useEffect` keyed on `scene` — not per-render, since `useGLTF` returns the same cached `Object3D` across every call for a given URL) if the original geometry cast/received shadows, as `Terminal.tsx`/`ControlTower.tsx` do.
- `company-airport-api/.env` now sets `PORT=3001`, so `npm run start`/`start:dev` bind 3001 regardless of launch order — `main.ts` already does `import 'dotenv/config'` on line 1 and reads `process.env.PORT ?? 3000`, so the `.env` entry is all that was needed. Before that entry existed the backend took Nest's 3000 default, colliding with `next dev`, and every run needed a manual `PORT=3001` prefix that was easy to forget (it caused the loopback failure below three times). Don't remove the `.env` line or reintroduce a bare `npm run start:dev` as the documented way to launch the backend; `company-airport/.env.local`'s `API_BASE_URL=http://localhost:3001` is the other half of this pairing.
- `next dev`'s actual `next-server` process sometimes survives `lsof -ti:3000 -sTCP:LISTEN | xargs kill` — the npm wrapper dies but a detached `next-server` child keeps the port bound, and the next `npm run dev` then fails with "Another next dev server is already running" pointing at a *different* port with that PID. If a dev-server restart fails that way, `ss -ltnp | grep :3000` to find the real PID and `kill -9` it directly (`pkill -f "next dev"` also works but is broad — avoid it if anything else in the shell history matches that string).
- (Largely fixed by the `PORT=3001` `.env` entry above — kept because the failure signature is easy to misdiagnose, and a stray process squatting on 3000 can still reproduce it.) If the frontend and backend are started in the "wrong" order, `next dev` can itself land on port 3001 instead of 3000 — and since `company-airport/.env.local`'s `API_BASE_URL` hardcodes `http://localhost:3001`, the frontend's own server-side `fetch()` calls in `lib/api/client.ts` then loop back onto **itself** instead of reaching the real NestJS backend. The failure signature is distinctive and easy to misdiagnose as a backend bug: the browser/server console shows `Error: http://localhost:3001/technologies responded 404` thrown from `fetchJson`, and the dev server's own request log shows `GET /technologies 404`, `GET /projects 404`, `GET /employees 404` — those are Next.js's *own* 404 page answering its *own* incoming requests, not a real backend responding. Fix by checking `ss -ltnp | grep -E ':3000|:3001'` for what's actually bound to each port, killing whatever's on the wrong one, and restarting backend (`PORT=3001`) before frontend — confirming each one's actual bound port with `ss` before starting the next, rather than assuming `npm run dev`/`start:dev` landed where expected.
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
- When browser-verifying this scene headlessly, keep Playwright's `deviceScaleFactor` at **1**. At 1.5 the software (SwiftShader) renderer has to fill 2400x1500 of a shadow-mapped, IBL-lit scene per frame, frame times blow past GSAP's `lagSmoothing` threshold (500ms), and GSAP then advances the camera timeline by only ~33ms of tween time per real frame. A 2.4s transition can take minutes of wall clock to finish, `isTransitioning` stays true the whole time, and every step button in `OpsToolbar` renders `disabled` — which looks exactly like a broken/never-wired toolbar. It is a verification-environment artifact, not an app bug: at `deviceScaleFactor: 1` the same page settles in a couple of seconds. Confirm by polling the buttons' `disabled` attribute before concluding the nav is broken.
- The HUD contains only controls that actually do something, by explicit user preference. `components/hud/TopBar.tsx` still exists but is **intentionally not mounted** — it is a faithful reproduction of the reference dashboard's top bar whose search/notifications/messages/help/settings/Invite/avatar controls have no behaviour behind them — and `OpsToolbar`'s "Auto" dropdown chip was removed for the same reason. Don't mount `TopBar`, restore that chip, or add placeholder affordances for compositional balance; if a control has no handler and no feature behind it, leave it out.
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
  `[data-step-index]`, `[data-flight-row]`) rather than to text, and note that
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
  put the board structure squarely behind it, so step 6 appeared to show nothing. It is now a
  bounded-width card, and step 6's keyframe pans its look-at 28 units west and widens its fov
  (`offsetLookAt` in `cameraKeyframes.ts`) so the board lands in the clear right-hand third.
  Moving the look-at rather than the camera keeps the approach angle authored for the zone.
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
  `DestinationBeacon`'s skyline read as blocks hanging in the sky until it got its own ground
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
- Character assets from Ready-Player-Me-style pipelines face **-Z**, not the +Z that
  `Object3D.lookAt` and `Math.atan2(tangent.x, tangent.z)` assume. A figure that should face
  a desk to its -Z therefore needs yaw **0**, and a walking one needs the tangent yaw plus
  `Math.PI`. Getting this backwards is silent and looks plausible from above — verify by
  screenshot from a low angle, where a queue of people facing away from the desk is obvious.
- Alternating a per-item lateral offset "so neighbours do not collide" can do the opposite at
  a fixed pitch. The check-in queues sit on a 6-unit desk pitch with a 2.8-unit return aisle:
  swinging lane *n* right and lane *n+1* left put the two aisles **0.4 units apart** and two
  people walked through each other. Offsetting every lane the same way puts each aisle in its
  own gap. Check the arithmetic against the pitch rather than trusting the symmetry.
- Sketchfab metadata must be checked before planning around a model, every time — several
  requested ones have failed. `10x Business People Treapl Vol01` (`aeba399d…`) is
  `isDownloadable: false` under a paid *Standard* licence, as are the SFO and "Airport
  objects" models: there is no path to the geometry and no rights granted. The check is two
  fields of `/v3/models/{uid}`; do it before promising an asset, and substitute a
  CC-licensed downloadable equivalent rather than abandoning the feature.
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
- Sketchfab models are not uniformly usable and the metadata must be checked before planning
  around one. `isDownloadable: false` means there is no path to the geometry at all (the SFO
  and "Airport objects" models both fail this), and `license: "None"` means no rights are
  granted even if there were. Check `/v3/models/{uid}` for both before promising an asset.
  Also: the signed download URLs expire in **300 seconds**, not the ~1 hour previously
  documented here — fetch and consume them in a single run.

## Conventions

- Commit messages should reference the Roadmap phase they implement, e.g. "Phase 3: airport-open sequence + terminal crowd instancing".
- Verify scene changes by SCREENSHOT, not by reasoning about the code. Every significant bug in Phase 13 — a culled fleet, half an aeroplane, unlit black silhouettes, a camera framing the back of a hangar — typechecked cleanly, linted cleanly, threw no console error, and was only ever visible in a rendered frame. Drive the page headlessly (see the browser-verification gotchas) and look at the result.
- When a phase's scope changes or completes, update the Roadmap section above (in this file) to match — there is no separate architecture doc to keep in sync.
- Architectural detail (data model, state machine, 3D mechanics, backend/AI boundaries) lives in the Architecture section above, in this same file — don't split it back out into a separate `ARCHITECTURE.md` or similar. Keep it current as the system evolves rather than letting it drift from the code.
