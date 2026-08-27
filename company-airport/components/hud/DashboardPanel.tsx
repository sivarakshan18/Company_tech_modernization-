'use client';

import { useState, type ReactNode } from 'react';

import { Icon, type IconName } from '@/components/ui/ops/Icon';
import { Chip, Meter, OpsButton, StatusDot } from '@/components/ui/ops/Primitives';
import { FLIGHT_STATUS_COLOR, FLIGHT_STATUS_LABEL, FLIGHT_STATUS_ORDER } from '@/lib/hud/flightStatus';
import { getReadiness, READINESS_COLOR, READINESS_LABEL } from '@/lib/hud/readiness';
import {
  LIFECYCLE_COLOR, LIFECYCLE_LABEL, LIFECYCLE_ORDER, isMotionState, lifecycleStage,
} from '@/lib/hud/lifecycle';
import type { LifecycleStage } from '@/lib/hud/lifecycle';
import { portfolioCounts } from '@/lib/hud/projectFilter';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';

// Step 7 (Control Tower) — the 2D analytics dashboard the R3F canvas crossfades to.
// Always mounted; ExperienceRoot drives its opacity off `dashboardVisible` so the fade
// has something to animate rather than a hard cut.
//
// The tower is not a viewer. It is where a technology project is judged ready to move
// forward: the Departure clearance card is the decision point, and step 9 obeys it — a
// Review project taxis out and holds short until someone clears it here.
//
// ── THE LAYOUT IS THREE FIXED BANDS PLUS ONE TABBED BAND, AND THAT SPLIT IS THE POINT ──
//
// This screen used to be a single scroll of ten stat tiles, nine more lifecycle tiles and
// eight cards, all at 10.5–12px, with every question given identical weight. It rendered
// every fact the store held and answered none of them, because nothing said what to look at
// first. The rebuild puts the answer in reading order:
//
//   1  four headline numbers      what the company IS
//   2  the lifecycle strip        where every project is, as one bar rather than nine tiles
//   3  tabs                       Needs attention · Delivery · Team & tech
//
// The first two bands are ALWAYS rendered, and that is load-bearing beyond taste:
// `npm run verify:e2e` reads `[data-tower-stat]` and sums `[data-tower-stat^="lifecycle-"]`
// against `[data-tower-stat="projects"]` the moment the dashboard opens, so a stat parked
// behind an inactive tab would leave the DOM and the check would silently compare against
// nothing. Every `data-tower-stat` id the driver names — projects, active, deliveries, crew,
// teams, technologies, client, product and the nine lifecycle stages — therefore lives in a
// band that is never tabbed away, and the clearance queue (`data-tower-project`) is in the
// DEFAULT tab for the same reason.
//
// The tab strip's own hook is `data-tower-tab`, deliberately NOT the `data-panel-tab` that
// components/ui/ops/Tabs.tsx emits: this panel is always mounted, so reusing that hook would
// give a driver looking for the right panel's tabs an invisible second set to find. That is
// the documented always-mounted trap, and it is why this strip is hand-rolled rather than
// borrowed.
//
// SKILL GAPS ARE GONE FROM THIS SCREEN, at the user's request — the card that listed every
// under-covered project, its coverage meter and the "scarcest across the portfolio" chips.
// The API still derives a skill gap and still weighs it when it decides readiness, so
// nothing about which aircraft may fly has changed; `getReadiness` keeps the phrasing out of
// the reason strings the clearance queue quotes.

type TowerTab = 'attention' | 'delivery' | 'capability';

/** Queue order: what needs a decision now, then what is stuck, then everything settled. */
const QUEUE_RANK = { needsDecision: 0, held: 1, cleared: 2, ready: 3 } as const;

export function DashboardPanel() {
  const dashboardVisible = useAppStore((state) => state.dashboardVisible);
  const flightOrder = useAppStore((state) => state.flightOrder);
  const towerClearances = useAppStore((state) => state.towerClearances);
  const grantClearance = useAppStore((state) => state.grantClearance);
  const revokeClearance = useAppStore((state) => state.revokeClearance);
  const flightsById = useAppStore((state) => state.flights);
  const employeesById = useAppStore((state) => state.employees);
  const technologiesById = useAppStore((state) => state.technologies);
  const featuresById = useAppStore((state) => state.features);
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);
  const arrivedFlights = useAppStore((state) => state.arrivedFlights);
  const goToStep = useAppStore((state) => state.goToStep);
  const setFeatureLibraryOpen = useAppStore((state) => state.setFeatureLibraryOpen);
  const selectFlight = useAppStore((state) => state.selectFlight);
  const setRightPanelTab = useAppStore((state) => state.setRightPanelTab);
  const setAssignTeamOpen = useAppStore((state) => state.setAssignTeamOpen);

  // Local, not store state: nothing outside this panel steers which view is showing, and the
  // store's rule is that only UI-relevant state shared across the DOM/R3F bridge lives there.
  const [tab, setTab] = useState<TowerTab>('attention');

  const flights = Object.values(flightsById);
  const employees = Object.values(employeesById);
  const technologies = Object.values(technologiesById);

  const avgProgress = average(flights.map((f) => f.progressPct));
  const atRiskFlights = flights.filter((f) => f.status === 'AtRisk' || f.status === 'Delayed');

  const statusCounts = FLIGHT_STATUS_ORDER.map((status) => ({
    status,
    count: flights.filter((f) => f.status === status).length,
  })).filter(({ count }) => count > 0);

  const departmentCounts = Object.entries(
    employees.reduce<Record<string, number>>((acc, employee) => {
      acc[employee.department] = (acc[employee.department] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  // ── The governance signals the tower exists to surface ───────────────
  // All derived in the component body, never inside a selector — a selector returning a
  // fresh array trips subscribeWithSelector into an update loop (see CLAUDE.md).

  // Adoption: how widely each technology is used. The reverse of a project's own
  // "technologies used" list, and the only question the product now asks of the catalogue.
  const technologyAdoption = [...technologies]
    .sort((a, b) => b.projectCount - a.projectCount || a.name.localeCompare(b.name))
    .slice(0, 8);
  const topAdoption = technologyAdoption[0]?.projectCount ?? 0;

  // ── Company roll-up ──────────────────────────────────────────────────
  // portfolioCounts is the SINGLE owner of the portfolio buckets — the top filter chips
  // read the same function, so the tower and the chips can never disagree about how many
  // projects are in progress or delivered. These are counts over data the store already
  // holds, not second opinions: every judgement they lean on (status, readiness) is
  // computed by the data layer and carried on the row.
  const counts = portfolioCounts(flightOrder, flightsById);
  const teamCount = new Set(employees.map((employee) => employee.team).filter(Boolean)).size;
  // Projects with nobody on them. The empty team is already a hard grounding condition in
  // the API's readiness rules, so this is the list of projects that cannot fly at all.
  const unstaffed = flights.filter((flight) => flight.teamEmployeeIds.length === 0);
  // Aircraft actually moving right now. Session state from the instancing slice rather than
  // a database fact, which is exactly what "in the air at this moment" is.
  // isMotionState rather than a hand-listed union: the union grew once (the onward leg)
  // and a local copy here would silently under-count the moment it grows again.
  const activeFlights = aircraftInstances.filter((instance) => isMotionState(instance.state)).length;

  // Every project placed at its station in the journey. Derived in the body, from the same
  // module the departure board and the right panel read, so the three cannot disagree.
  // lifecycleStage is a total function, so these counts partition the portfolio and sum to
  // counts.all — which is exactly what the e2e driver asserts.
  const lifecycleCounts = LIFECYCLE_ORDER.reduce(
    (tally, stage) => ({ ...tally, [stage]: 0 }),
    {} as Record<LifecycleStage, number>,
  );
  for (const flight of flights) {
    const stage = lifecycleStage(
      flight,
      aircraftInstances.find((instance) => instance.flightId === flight.id)?.state ?? null,
      Boolean(arrivedFlights[flight.id]),
      Boolean(towerClearances[flight.id]),
    );
    lifecycleCounts[stage] += 1;
  }

  const reusableFeatures = Object.values(featuresById);
  const readyForReuse = reusableFeatures.filter((f) => f.reusabilityStatus === 'ReadyForReuse').length;

  // The clearance queue — derived in the component body, never inside a selector (a selector
  // returning a fresh array trips subscribeWithSelector into an update loop).
  //
  // Sorted by what the operator has to DO about it rather than by the portfolio's own order:
  // the queue lists every project, so an unsorted one buries the three that need a decision
  // among thirty that do not.
  const queue = flightOrder
    .map((id) => flightsById[id])
    .filter(Boolean)
    .map((flight) => {
      const readiness = getReadiness(flight);
      const cleared = Boolean(towerClearances[flight.id]);
      const rank =
        readiness.level === 'review' && !cleared
          ? QUEUE_RANK.needsDecision
          : readiness.level === 'hold'
            ? QUEUE_RANK.held
            : readiness.level === 'review'
              ? QUEUE_RANK.cleared
              : QUEUE_RANK.ready;
      return { flight, readiness, cleared, rank };
    })
    .sort((a, b) => a.rank - b.rank || a.flight.name.localeCompare(b.flight.name));

  const awaiting = queue.filter((row) => row.rank === QUEUE_RANK.needsDecision).length;
  const held = queue.filter((row) => row.rank === QUEUE_RANK.held).length;
  const needsAttention = awaiting + held;

  const openProject = (id: string) => {
    selectFlight(id);
    goToStep(SceneStep.SelectFlight);
  };

  const TABS: { id: TowerTab; label: string; icon: IconName; count?: number; tone?: string }[] = [
    { id: 'attention', label: 'Needs attention', icon: 'alert', count: needsAttention, tone: PALETTE.amber },
    { id: 'delivery', label: 'Delivery', icon: 'board' },
    { id: 'capability', label: 'Team & tech', icon: 'users' },
  ];

  return (
    <div
      className="ops-scroll pointer-events-none absolute inset-0 z-10 overflow-y-auto px-4 pt-14 pb-24 transition-opacity duration-1000"
      style={{ opacity: dashboardVisible ? 1 : 0 }}
    >
      <div
        className={`ops-glass mx-auto w-full max-w-6xl rounded-2xl border border-chrome-border p-5 shadow-[0_24px_60px_rgba(0,0,0,0.5)] ${
          dashboardVisible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* ── Title ─────────────────────────────────────────────────── */}
        <header className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-[19px] leading-tight font-semibold text-text-primary">
              <Icon name="tower" size={18} className="text-brand-accent" />
              Control tower
            </h2>
            <p className="mt-1 text-[12.5px] text-text-muted">
              Where every project is, and what needs a decision today.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeFlights > 0 && (
              <Chip color={PALETTE.accent}>
                {activeFlights} {activeFlights === 1 ? 'flight' : 'flights'} moving
              </Chip>
            )}
            <Chip color={needsAttention > 0 ? PALETTE.amber : PALETTE.emerald}>
              {needsAttention > 0
                ? `${needsAttention} ${needsAttention === 1 ? 'project needs' : 'projects need'} attention`
                : 'Nothing needs attention'}
            </Chip>
          </div>
        </header>

        {/* ── Band 1: what the company IS ────────────────────────────
            Four headline numbers, each with the secondary facts that belong to it on a
            footer line rather than in a tile of their own. The old six-across strip gave
            "Teams" the same visual weight as "Projects"; nesting them says which is the
            number and which is the detail, and keeps every verification hook in the DOM —
            `Fact` carries a `data-tower-stat` of its own, so four cards hold the eight
            numbers the e2e driver checks against the database.
            FOUR, not five: at five across a 1440 viewport a card is ~205px, which wrapped
            "behind plan" onto a second line and dragged the whole row taller for one word. */}
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <KpiCard
            statId="projects"
            label="Projects"
            value={String(counts.all)}
            icon="plane"
            footer={
              <>
                <Fact statId="client" value={String(counts.client)} label="client" />
                <Dot />
                <Fact statId="product" value={String(counts.product)} label="product" />
              </>
            }
          />
          <KpiCard
            statId="active"
            label="In progress"
            value={String(counts.inProgress)}
            icon="orbit"
            color={PALETTE.amber}
            footer={<Fact value={`${Math.round(avgProgress)}%`} label="average completion" />}
          />
          <KpiCard
            statId="deliveries"
            label="Delivered"
            value={String(counts.completed)}
            icon="check"
            color={PALETTE.emerald}
            /* The velocity average that stood here went with the rest of the execution
               velocity reporting, at the user's request. Its replacement is a ratio of two
               numbers already on this strip rather than a new quantity. */
            footer={
              <Fact
                value={`${counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0}%`}
                label="of the portfolio"
              />
            }
          />
          <KpiCard
            statId="crew"
            label="Crew"
            value={String(employees.length)}
            icon="users"
            footer={
              <>
                <Fact statId="teams" value={String(teamCount)} label="teams" />
                <Dot />
                <Fact statId="technologies" value={String(technologies.length)} label="technologies" />
              </>
            }
          />
        </div>

        {/* ── Band 2: where every project is ─────────────────────────
            Nine stat tiles became one proportional bar and a legend. The bar is the answer
            ("most of the portfolio is building, a chunk is held"); the legend carries the
            exact counts, and every stage keeps a row even at zero so the strip reads as a
            fixed journey rather than a list that reshuffles as work moves. */}
        <section className="mt-2.5 rounded-xl border border-chrome-border bg-chrome-inset p-4">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <div>
              <h3 className="flex items-center gap-1.5 text-[13.5px] font-semibold text-text-primary">
                <Icon name="route" size={14} className="text-text-muted" />
                Delivery lifecycle
              </h3>
              <p className="mt-0.5 text-[11.5px] text-text-muted">
                Every project sits at exactly one stage, so these add up to the whole portfolio.
              </p>
            </div>
            <Chip>{flights.length} projects</Chip>
          </div>

          <div className="mt-3 flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full bg-white/[0.07]">
            {LIFECYCLE_ORDER.filter((stage) => lifecycleCounts[stage] > 0).map((stage) => (
              <div
                key={stage}
                title={`${LIFECYCLE_LABEL[stage]} — ${lifecycleCounts[stage]}`}
                className="h-full first:rounded-l-full last:rounded-r-full"
                style={{
                  width: `${(lifecycleCounts[stage] / Math.max(flights.length, 1)) * 100}%`,
                  backgroundColor: LIFECYCLE_COLOR[stage],
                }}
              />
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {LIFECYCLE_ORDER.map((stage) => {
              const count = lifecycleCounts[stage];
              const empty = count === 0;
              return (
                <span
                  key={stage}
                  data-tower-stat={`lifecycle-${stage}`}
                  data-tower-stat-value={String(count)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] ${
                    empty
                      ? 'border-transparent text-text-faint'
                      : 'border-chrome-border bg-chrome-recessed text-text-secondary'
                  }`}
                >
                  <StatusDot color={empty ? 'var(--color-text-faint)' : LIFECYCLE_COLOR[stage]} />
                  {LIFECYCLE_LABEL[stage]}
                  <span
                    className={`font-semibold tabular-nums ${empty ? 'text-text-faint' : 'text-text-primary'}`}
                  >
                    {count}
                  </span>
                </span>
              );
            })}
          </div>
        </section>

        {/* ── Band 3: the tab strip ──────────────────────────────────
            A segmented control rather than an underline strip: three destinations that
            partition the rest of the screen, so they should read as one control with a
            selected segment, not as a filter over a list below. */}
        <div
          role="tablist"
          aria-label="Control tower views"
          className="mt-4 flex items-center gap-1 rounded-xl border border-chrome-border bg-chrome-recessed p-1"
        >
          {TABS.map((item) => {
            const active = item.id === tab;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-tower-tab={item.id}
                data-active={active || undefined}
                onClick={() => setTab(item.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'bg-chrome-raised text-text-primary ring-1 ring-inset ring-chrome-border'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <Icon name={item.icon} size={13} />
                {item.label}
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className="rounded px-1.5 py-[1px] text-[10.5px] font-semibold tabular-nums"
                    style={{ color: item.tone, backgroundColor: `${item.tone}26` }}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5">
          {/* ── Needs attention ─────────────────────────────────────
              The tower's actual job. It does not merely watch flights: this is where a
              project is judged ready to move forward, and a Review project physically will
              not leave the hold-short until it is cleared here. */}
          {tab === 'attention' && (
            <div className="grid gap-2.5 lg:grid-cols-3">
              <Card
                className="lg:col-span-2"
                title="Departure clearance"
                icon="alert"
                hint="Projects needing a decision first. Pick one to open it in the scene."
                action={
                  <Chip color={awaiting > 0 ? PALETTE.amber : PALETTE.emerald}>
                    {awaiting > 0 ? `${awaiting} awaiting clearance` : 'Queue clear'}
                  </Chip>
                }
              >
                <ul className="ops-scroll -mx-1 flex max-h-[340px] flex-col overflow-y-auto px-1">
                  {queue.map(({ flight, readiness, cleared }) => {
                    const color = READINESS_COLOR[readiness.level];
                    return (
                      <li
                        key={flight.id}
                        className="flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-chrome-recessed"
                      >
                        {/* The NAME is the button, not the whole row: the clearance action
                            sits in the same row, and nesting it inside a clickable row meant
                            granting clearance also navigated away from the queue. */}
                        <button
                          type="button"
                          data-tower-project={flight.id}
                          // The queue is ranked by what the operator must DO, so its first
                          // row is often a DELIVERED project. `verify:e2e` needs a project
                          // that can still fly, and the readiness it is ranked by is the
                          // answer — published here rather than inferred from the label text.
                          data-tower-readiness={readiness.level}
                          onClick={() => openProject(flight.id)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                        >
                          <span
                            className="w-[58px] shrink-0 rounded-md px-1.5 py-[3px] text-center text-[11px] font-semibold"
                            style={{ color, backgroundColor: `${color}1F` }}
                          >
                            {READINESS_LABEL[readiness.level]}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium text-text-primary">
                              {flight.name}
                            </span>
                            <span className="block truncate text-[11.5px] text-text-muted">
                              {readiness.reasons.join(' · ')}
                            </span>
                          </span>
                        </button>
                        {readiness.level === 'review' && !cleared && (
                          <OpsButton variant="accent" onClick={() => grantClearance(flight.id)}>
                            Clear for takeoff
                          </OpsButton>
                        )}
                        {readiness.level === 'review' && cleared && (
                          <button
                            type="button"
                            onClick={() => revokeClearance(flight.id)}
                            className="shrink-0 cursor-pointer text-[11.5px] text-text-muted transition-colors hover:text-text-primary"
                          >
                            Cleared · revoke
                          </button>
                        )}
                        {readiness.level === 'ready' && (
                          <span className="shrink-0 text-[11.5px] text-text-faint">Cleared by default</span>
                        )}
                        {readiness.level === 'hold' && (
                          <span className="shrink-0 text-[11.5px] text-text-faint">Cannot be cleared</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 border-t border-chrome-border pt-2.5 text-[11px] text-text-faint">
                  Clearances apply to this session — there is no clearance endpoint on the API yet.
                </p>
              </Card>

              <div className="flex flex-col gap-2.5">
                {/* Projects with NO crew — the API's readiness rules treat an empty team as
                    a hard grounding condition, so every project here physically cannot
                    depart until somebody is assigned to it. */}
                <Card
                  title="No crew assigned"
                  icon="users"
                  hint="These cannot depart at all. Assigning anyone clears the hold."
                  action={
                    unstaffed.length > 0 ? <Chip color={PALETTE.coral}>{unstaffed.length}</Chip> : undefined
                  }
                >
                  <ul className="flex flex-col">
                    {unstaffed.map((flight) => (
                      <li key={flight.id}>
                        <button
                          type="button"
                          data-unstaffed-project={flight.id}
                          onClick={() => {
                            selectFlight(flight.id);
                            setRightPanelTab('team');
                            setAssignTeamOpen(true);
                            goToStep(SceneStep.SelectFlight);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors hover:bg-chrome-recessed"
                        >
                          <span className="truncate text-text-primary">{flight.name}</span>
                          <span className="shrink-0 whitespace-nowrap text-[11.5px] text-brand-accent">
                            Assign crew
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {unstaffed.length === 0 && <Empty>Every project has a crew.</Empty>}
                </Card>

                <Card
                  title="Delivery risk"
                  icon="alert"
                  hint="Reported as at risk or already slipping."
                  action={
                    atRiskFlights.length > 0
                      ? <Chip color={PALETTE.amber}>{atRiskFlights.length}</Chip>
                      : undefined
                  }
                >
                  <ul className="flex flex-col">
                    {atRiskFlights.map((flight) => (
                      <li key={flight.id}>
                        <button
                          type="button"
                          onClick={() => openProject(flight.id)}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors hover:bg-chrome-recessed"
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            <StatusDot color={FLIGHT_STATUS_COLOR[flight.status]} pulse />
                            <span className="truncate text-text-primary">{flight.name}</span>
                          </span>
                          <span
                            className="shrink-0 text-[11.5px]"
                            style={{ color: FLIGHT_STATUS_COLOR[flight.status] }}
                          >
                            {FLIGHT_STATUS_LABEL[flight.status]}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {atRiskFlights.length === 0 && (
                    <Empty>Every active delivery is tracking to its target date.</Empty>
                  )}
                </Card>
              </div>
            </div>
          )}

          {/* ── Delivery ────────────────────────────────────────────── */}
          {tab === 'delivery' && (
            <div className="grid gap-2.5 lg:grid-cols-2">
              <Card title="Reported status" icon="board" hint="How the portfolio describes itself.">
                <div className="flex flex-col gap-3">
                  {statusCounts.map(({ status, count }) => (
                    <div key={status} className="flex items-center gap-3">
                      <span
                        className="flex w-[80px] shrink-0 items-center gap-1.5 text-[12px]"
                        style={{ color: FLIGHT_STATUS_COLOR[status] }}
                      >
                        <StatusDot color={FLIGHT_STATUS_COLOR[status]} />
                        {FLIGHT_STATUS_LABEL[status]}
                      </span>
                      <Meter
                        value={(count / Math.max(flights.length, 1)) * 100}
                        color={FLIGHT_STATUS_COLOR[status]}
                      />
                      <span className="w-6 shrink-0 text-right text-[12px] text-text-primary tabular-nums">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* A per-project velocity ranking stood here and was removed at the user's
                  request, as "Tech modernization" was before it; the portfolio-level average
                  on the Delivered headline card has since gone the same way, with the rest of
                  the execution velocity reporting. This screen is the roll-up, and a second
                  ranked list of project names beside the clearance queue was the density the
                  rebuild set out to remove. */}
              <Card
                title="Project mix"
                icon="plane"
                hint="Unclassified projects fly unpainted until somebody says what they are."
                action={<Chip>{flights.length} total</Chip>}
              >
                <div className="flex flex-col gap-3">
                  {(['Client Project', 'Company Product', 'Unclassified'] as const).map((type) => {
                    const count = flights.filter(
                      (flight) => (flight.projectType ?? 'Unclassified') === type,
                    ).length;
                    return (
                      <div key={type} className="flex items-center gap-3">
                        <span className="w-[112px] shrink-0 truncate text-[12px] text-text-secondary">
                          {type}
                        </span>
                        <Meter value={(count / Math.max(flights.length, 1)) * 100} />
                        <span className="w-6 shrink-0 text-right text-[12px] text-text-primary tabular-nums">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* ── Team & tech ─────────────────────────────────────────── */}
          {tab === 'capability' && (
            // Two columns with the right one STACKED, the same shape the attention tab uses.
            // As three grid cells the department chips (three lines) sat beside an eight-row
            // ranking and left 150px of empty panel, and a full-width Feature reuse card put
            // its right-aligned button straight under the fixed bottom-right camera cluster.
            <div className="grid items-start gap-2.5 lg:grid-cols-2">
              {/* Most-used technologies, RANKED. The counts were always real — they come
                  from the ProjectTechnology join, not an estimate — but an unnumbered list
                  reads as a catalogue rather than as an answer to "what is this company
                  actually built on". */}
              <Card
                title="Most used technologies"
                icon="layers"
                hint="Ranked by how many projects depend on them."
                action={technologies.length > 0 ? <Chip>{technologies.length} in catalogue</Chip> : undefined}
              >
                <div className="flex flex-col gap-3">
                  {technologyAdoption.map((technology, index) => (
                    <div key={technology.id} className="flex items-center gap-2.5 text-[12px]">
                      <span className="w-3.5 shrink-0 text-right text-text-faint tabular-nums">
                        {index + 1}
                      </span>
                      <span className="w-[36%] shrink-0 truncate text-text-primary">
                        {technology.name} {technology.version}
                      </span>
                      <span className="min-w-0 flex-1">
                        <Meter
                          value={topAdoption > 0 ? (technology.projectCount / topAdoption) * 100 : 0}
                          color={PALETTE.accent}
                        />
                      </span>
                      <span className="w-6 shrink-0 text-right text-text-primary tabular-nums">
                        {technology.projectCount}
                      </span>
                    </div>
                  ))}
                  {technologyAdoption.length === 0 && <Empty>No technologies recorded yet.</Empty>}
                </div>
              </Card>

              <div className="flex flex-col gap-2.5">
              <Card title="Crew by department" icon="users" hint={`${employees.length} people across ${teamCount} teams.`}>
                <div className="flex flex-wrap gap-1.5">
                  {departmentCounts.map(([department, count]) => (
                    <span
                      key={department}
                      className="flex items-center gap-2 rounded-lg border border-chrome-border bg-chrome-recessed px-2.5 py-1.5 text-[12px] text-text-secondary"
                    >
                      {department}
                      <span className="font-semibold text-text-primary tabular-nums">{count}</span>
                    </span>
                  ))}
                  {departmentCounts.length === 0 && <Empty>No crew on the roster yet.</Empty>}
                </div>
              </Card>

              <Card
                title="Feature reuse"
                icon="board"
                hint="Capabilities already built that a new project can start from."
                action={<Chip color={PALETTE.emerald}>{readyForReuse} ready</Chip>}
              >
                <p className="text-[12.5px] text-text-secondary">
                  {reusableFeatures.length} catalogued capabilities across the portfolio,{' '}
                  {readyForReuse} of them ready to reuse as-is.
                </p>
                <OpsButton
                  variant="outline"
                  className="mt-2.5 w-full"
                  onClick={() => {
                    setFeatureLibraryOpen(true);
                    goToStep(SceneStep.Optimization);
                  }}
                >
                  <Icon name="layers" size={13} />
                  Open feature hangar
                </OpsButton>
              </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * A headline number with its supporting facts underneath.
 *
 * `statId` is the verification hook the e2e driver reads back against the database; the
 * footer's own `Fact`s carry their own, which is what lets five cards hold eight checked
 * numbers without eight equally-loud tiles.
 */
function KpiCard({
  statId,
  label,
  value,
  icon,
  color,
  footer,
}: {
  statId: string;
  label: string;
  value: string;
  icon: IconName;
  color?: string;
  footer: ReactNode;
}) {
  return (
    <div
      data-tower-stat={statId}
      data-tower-stat-value={value}
      className="rounded-xl border border-chrome-border bg-chrome-inset p-4"
    >
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-text-muted">
        <span className="shrink-0" style={{ color: color ?? 'var(--color-brand-accent)' }}>
          <Icon name={icon} size={14} />
        </span>
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-2 text-[30px] leading-none font-bold text-text-primary tabular-nums">
        {value}
      </div>
      <div className="mt-2 flex flex-wrap items-center text-[11.5px] leading-snug text-text-muted">
        {footer}
      </div>
    </div>
  );
}

/** One supporting number on a KPI card's footer, optionally carrying its own hook. */
function Fact({ statId, value, label }: { statId?: string; value: string; label: string }) {
  return (
    <span data-tower-stat={statId} data-tower-stat-value={statId ? value : undefined}>
      <span className="font-semibold text-text-secondary tabular-nums">{value}</span> {label}
    </span>
  );
}

function Dot() {
  return <span className="px-1 text-text-faint">·</span>;
}

function Card({
  title,
  icon,
  hint,
  action,
  className = '',
  children,
}: {
  title: string;
  icon: IconName;
  /** One line saying what the card is for. Cards without one made the reader guess. */
  hint?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`rounded-xl border border-chrome-border bg-chrome-inset p-4 ${className}`}>
      <header className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-[13.5px] font-semibold text-text-primary">
            <Icon name={icon} size={14} className="shrink-0 text-text-muted" />
            {title}
          </h3>
          {hint && <p className="mt-0.5 text-[11.5px] leading-snug text-text-muted">{hint}</p>}
        </div>
        {action && <span className="shrink-0">{action}</span>}
      </header>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-[12px] text-text-muted">{children}</p>;
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
