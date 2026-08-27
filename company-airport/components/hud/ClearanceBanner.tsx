'use client';

import { Icon } from '@/components/ui/ops/Icon';
import { OpsButton, StatusDot } from '@/components/ui/ops/Primitives';
import {
  deploymentEligibility, getReadiness, READINESS_COLOR, READINESS_LABEL, READINESS_SUMMARY,
} from '@/lib/hud/readiness';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';

// Why the aircraft is not moving.
//
// Steps 8 and 9 are where readiness stops being a label and starts being physics: a Review
// project taxis to the hold-short and stops there, a Hold project never pushes back at all.
// Without this banner that reads as a broken animation, so the banner is not decoration —
// it is the explanation for something the user can see happening in the scene, and its
// button is the way to go and do something about it.
//
// Ready projects get no banner: nothing is being withheld, so there is nothing to say.

const RELEVANT_STEPS = new Set([SceneStep.Optimization, SceneStep.TakeoffDestination]);

export function ClearanceBanner() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const flights = useAppStore((state) => state.flights);
  const towerClearances = useAppStore((state) => state.towerClearances);
  const dashboardVisible = useAppStore((state) => state.dashboardVisible);
  const goToStep = useAppStore((state) => state.goToStep);
  const grantClearance = useAppStore((state) => state.grantClearance);

  const flight = selectedFlightId ? flights[selectedFlightId] : null;
  if (!flight || dashboardVisible || !RELEVANT_STEPS.has(sceneStep)) return null;

  const readiness = getReadiness(flight);
  const cleared = Boolean(towerClearances[flight.id]);
  const eligibility = deploymentEligibility(flight, cleared);

  // A project that is FIT to fly but not FINISHED still cannot deploy, and until now this
  // banner said nothing in that case — it returned early for `ready`, leaving a disabled Take
  // off button at step 8 with no explanation anywhere on screen.
  const readyButUnfinished = (readiness.level === 'ready' || cleared) && !eligibility.complete;
  if ((readiness.level === 'ready' || cleared) && !readyButUnfinished) return null;

  const color = readyButUnfinished ? PALETTE.cyan : READINESS_COLOR[readiness.level];
  const heading = readyButUnfinished ? 'Building' : READINESS_LABEL[readiness.level];
  const summary = readyButUnfinished
    ? 'Not ready to deploy — the work is not finished'
    : READINESS_SUMMARY[readiness.level];
  const detail = readyButUnfinished
    ? eligibility.reasons.join(' · ')
    : readiness.reasons.join(' · ');

  return (
    // top-16, not top-4: the filter bar owns the first 48px of the viewport now, and a
    // banner at top-4 sat underneath it.
    <div className="pointer-events-none absolute inset-x-0 top-16 z-30 flex justify-center">
      <div
        data-clearance-banner={readyButUnfinished ? 'building' : readiness.level}
        className="pointer-events-auto flex max-w-[560px] items-center gap-3 rounded-xl border border-chrome-border bg-chrome-panel px-3.5 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
      >
        <span className="flex shrink-0 items-center gap-1.5 text-[11px]" style={{ color }}>
          <StatusDot color={color} />
          {heading}
        </span>
        <div className="min-w-0">
          <div className="truncate text-[12px] text-text-primary">{summary}</div>
          <div className="truncate text-[10.5px] text-text-muted">{detail}</div>
        </div>
        {/* Two ways forward, because a user standing at step 9 watching an aeroplane refuse
            to move needs one that does not require finding another screen first. Issuing
            clearance here is not a bypass of the tower — the user IS the tower; the dashboard
            is where the whole queue is judged, this is the single decision in front of them. */}
        {readiness.clearable && !readyButUnfinished && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => goToStep(SceneStep.ControlTower)}
              className="text-[10.5px] whitespace-nowrap text-text-muted transition-colors hover:text-text-primary"
            >
              Review in tower
            </button>
            <OpsButton onClick={() => grantClearance(flight.id)}>
              <Icon name="alert" size={11} />
              Clear for takeoff
            </OpsButton>
          </div>
        )}
      </div>
    </div>
  );
}
