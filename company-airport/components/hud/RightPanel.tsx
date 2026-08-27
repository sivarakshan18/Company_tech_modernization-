'use client';

import { motion, useReducedMotion } from 'framer-motion';

import { MetricsSection } from '@/components/hud/sections/MetricsSection';
import { OverviewSection } from '@/components/hud/sections/OverviewSection';
import { TeamSection } from '@/components/hud/sections/TeamSection';
import { TechnologySection } from '@/components/hud/sections/TechnologySection';
import { TimelineSection } from '@/components/hud/sections/TimelineSection';
import { Icon } from '@/components/ui/ops/Icon';
import { StatusDot } from '@/components/ui/ops/Primitives';
import { Tabs } from '@/components/ui/ops/Tabs';
import { FLIGHT_STATUS_COLOR, FLIGHT_STATUS_LABEL } from '@/lib/hud/flightStatus';
import { LIFECYCLE_COLOR, lifecycleLabel, lifecycleStage } from '@/lib/hud/lifecycle';
import { READINESS_COLOR, READINESS_LABEL, getReadiness } from '@/lib/hud/readiness';
import { SceneStep, useAppStore, type RightPanelTab } from '@/store';

// The right contextual panel — the dashboard's detail surface, open whenever a project is
// selected and closed when nothing is.
//
// Visibility is DERIVED from the selection rather than stored: two owners of "is the panel
// open" (a boolean and a selection) drift the moment one is set without the other, and
// every route into a project — an aircraft click, a departure-board row, the bottom
// timeline, the story sequencer — sets exactly one thing.
//
// It carries data-board-project-panel because the documented headless recipe for picking
// a departure-board row watches for that hook to appear.

const TAB_ORDER = ['overview', 'team', 'technology', 'timeline', 'metrics'] as const;

export function RightPanel() {
  const flight = useAppStore((state) =>
    state.selectedFlightId ? state.flights[state.selectedFlightId] : null,
  );
  const dashboardVisible = useAppStore((state) => state.dashboardVisible);
  const storyMode = useAppStore((state) => state.storyMode);
  const rightPanelTab = useAppStore((state) => state.rightPanelTab);
  const setRightPanelTab = useAppStore((state) => state.setRightPanelTab);
  const selectFlight = useAppStore((state) => state.selectFlight);
  const setAssignTeamOpen = useAppStore((state) => state.setAssignTeamOpen);
  const goToStep = useAppStore((state) => state.goToStep);
  const sceneStep = useAppStore((state) => state.sceneStep);
  // Raw records/arrays — deriving inside a selector returns a fresh reference every render.
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);
  const towerClearances = useAppStore((state) => state.towerClearances);
  const arrivedFlights = useAppStore((state) => state.arrivedFlights);
  const reduceMotion = useReducedMotion();

  // The 2D dashboard owns the whole frame at its step, and a cinematic owns it outright.
  if (!flight || dashboardVisible || storyMode) return null;

  const readiness = getReadiness(flight);
  const statusColor = FLIGHT_STATUS_COLOR[flight.status];
  const stage = lifecycleStage(
    flight,
    aircraftInstances.find((instance) => instance.flightId === flight.id)?.state ?? null,
    Boolean(arrivedFlights[flight.id]),
    Boolean(towerClearances[flight.id]),
  );

  const items = TAB_ORDER.map((id) => {
    switch (id) {
      case 'overview':
        return { id, label: 'Overview' };
      case 'team':
        return { id, label: 'Team', count: flight.teamEmployeeIds.length };
      // "Tech", not "Technology": five labelled tabs plus two counts overflowed the 340px
      // panel and clipped "Metrics" mid-word. The strip scrolls, but a half-drawn label
      // reads as broken rather than as scrollable.
      case 'technology':
        return { id, label: 'Tech', count: flight.techStack.length };
      case 'timeline':
        return { id, label: 'Timeline' };
      case 'metrics':
        return { id, label: 'Metrics' };
    }
  });

  return (
    <motion.aside
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={
        reduceMotion
          ? { duration: 0.2 }
          : { type: 'spring', stiffness: 320, damping: 34, mass: 0.9 }
      }
      data-board-project-panel
      data-project-panel={flight.id}
      data-flight-status={flight.status}
      data-progress-pct={Math.round(flight.progressPct)}
      className="ops-glass pointer-events-auto absolute top-14 right-3 bottom-[124px] z-30 flex w-[340px] flex-col overflow-hidden rounded-xl border border-chrome-border shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
    >
      <header className="shrink-0 px-3.5 pt-3 pb-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-[14px] leading-tight font-semibold text-text-primary">
              {flight.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10.5px]">
              <span className="flex items-center gap-1" style={{ color: statusColor }}>
                <StatusDot
                  color={statusColor}
                  pulse={flight.status === 'AtRisk' || flight.status === 'Delayed'}
                />
                {FLIGHT_STATUS_LABEL[flight.status]}
              </span>
              <span className="text-text-muted">·</span>
              <span className="font-mono text-text-secondary">Gate {flight.gate}</span>
              {flight.code && (
                <>
                  <span className="text-text-muted">·</span>
                  <span className="font-mono text-text-faint">{flight.code}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {/* WHERE this project is, beside WHETHER it may fly. The two answer different
                questions — readiness is a judgement about fitness, the lifecycle stage is a
                position in the journey — and a project can be Ready and still be Building. */}
            <span
              data-lifecycle-stage={stage}
              className="rounded px-1.5 py-[2px] text-[10px] font-medium"
              style={{
                color: LIFECYCLE_COLOR[stage],
                backgroundColor: `${LIFECYCLE_COLOR[stage]}1F`,
              }}
            >
              {lifecycleLabel(stage, flight)}
            </span>
            <span
              className="rounded px-1.5 py-[2px] text-[10px] font-medium"
              style={{
                color: READINESS_COLOR[readiness.level],
                backgroundColor: `${READINESS_COLOR[readiness.level]}1F`,
              }}
              title={readiness.reasons.join(' · ')}
            >
              {READINESS_LABEL[readiness.level]}
            </span>
            <button
              type="button"
              data-close-project-panel
              onClick={() => {
                // Closing clears assign mode too, or the flag reopens the checklist on the
                // next selection.
                setAssignTeamOpen(false);
                selectFlight(null);
                // Contextual camera modes have no subject once the selection is gone.
                if (sceneStep !== SceneStep.OurFlights && sceneStep !== SceneStep.Portfolio) {
                  goToStep(SceneStep.OurFlights);
                }
              }}
              aria-label="Close project panel"
              className="flex h-6 w-6 items-center justify-center rounded text-text-muted transition-colors hover:bg-white/[0.07] hover:text-text-primary"
            >
              <Icon name="close" size={13} />
            </button>
          </div>
        </div>
      </header>

      <Tabs
        items={items}
        active={rightPanelTab}
        onSelect={(tab: RightPanelTab) => setRightPanelTab(tab)}
        label="Project detail"
      />

      <div className="ops-scroll min-h-0 flex-1 overflow-y-auto px-3.5 py-3">
        {rightPanelTab === 'overview' && <OverviewSection flight={flight} />}
        {rightPanelTab === 'team' && <TeamSection flight={flight} />}
        {rightPanelTab === 'technology' && <TechnologySection flight={flight} />}
        {rightPanelTab === 'timeline' && <TimelineSection flight={flight} />}
        {rightPanelTab === 'metrics' && <MetricsSection flight={flight} />}
      </div>
    </motion.aside>
  );
}
