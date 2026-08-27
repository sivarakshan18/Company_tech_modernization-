'use client';

import { useState } from 'react';

import { Metric, Row, Section, formatDate, isLate } from '@/components/hud/sections/shared';
import { Icon } from '@/components/ui/ops/Icon';
import { Chip, OpsButton, StatusDot } from '@/components/ui/ops/Primitives';
import { refreshStore, updateProjectProgress } from '@/lib/api/mutations';
import { FIELD } from '@/components/hud/formStyles';
import { FLIGHT_STATUS_COLOR } from '@/lib/hud/flightStatus';
import {
  READINESS_COLOR, READINESS_LABEL, READINESS_SUMMARY, deploymentEligibility, getReadiness,
} from '@/lib/hud/readiness';
import type { ReadinessLevel } from '@/lib/hud/readiness';
import { SceneStep, useAppStore } from '@/store';
import type { Flight } from '@/types';

// The right panel's default tab: what this project is, how far along, and the four things
// you can do to it. Recomposed from the old FlightDetailsPanel header/schedule/ownership
// blocks plus ProjectOptimizationPanel's metric grid.

export function OverviewSection({ flight }: { flight: Flight }) {
  const features = useAppStore((state) => state.features);
  const goToStep = useAppStore((state) => state.goToStep);
  const setAssignTeamOpen = useAppStore((state) => state.setAssignTeamOpen);
  const setRightPanelTab = useAppStore((state) => state.setRightPanelTab);
  const startProjectStory = useAppStore((state) => state.startProjectStory);
  const setReplayFlight = useAppStore((state) => state.setReplayFlight);

  const towerClearances = useAppStore((state) => state.towerClearances);
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);

  // Local, transient UI state. None of it is a business fact: the progress draft is an
  // unsubmitted edit, and the test verdict is a snapshot of an answer the server owns and
  // recomputes continuously — storing either would be a second source of truth.
  const [progressDraft, setProgressDraft] = useState('');
  const [busy, setBusy] = useState<'progress' | 'test' | 'takeoff' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<{ level: ReadinessLevel; reasons: string[] } | null>(null);

  const readiness = getReadiness(flight);
  const cleared = Boolean(towerClearances[flight.id]);
  const eligibility = deploymentEligibility(flight, cleared);
  // Delivered EITHER by the database's own record or by a journey that finished this
  // session — the second matters when the automatic write failed and left the aircraft
  // standing at its destination with a status that has not caught up.
  const arrivedFlights = useAppStore((state) => state.arrivedFlights);
  const delivered = flight.status === 'Arrived' || Boolean(arrivedFlights[flight.id]);
  const statusColor = FLIGHT_STATUS_COLOR[flight.status];

  // A delivery run already in progress. The right panel stays open through step 9, so
  // without this guard a second click on Take off mid-journey would pass the eligibility
  // re-check (the project IS eligible) and restart the sequence — duplicate-click
  // protection has to come from the journey itself, not just from `busy`. The terminal
  // states are deliberately NOT in transit: for a delivered project the same button is the
  // legitimate way back to step 9, where it opens standing at its destination.
  const instanceState = aircraftInstances.find(
    (instance) => instance.flightId === flight.id,
  )?.state;
  const inTransit =
    instanceState != null &&
    instanceState !== 'parked' &&
    instanceState !== 'atDestination' &&
    instanceState !== 'delivered';

  /** Re-read the flight AFTER a refresh — never the closed-over object, which is now stale. */
  const freshFlight = () => useAppStore.getState().flights[flight.id] ?? flight;

  const applyProgress = async () => {
    const value = Number(progressDraft);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      setError('Progress must be between 0 and 100.');
      return;
    }
    setBusy('progress');
    setError(null);
    try {
      await updateProjectProgress(flight.id, value);
      setProgressDraft('');
      setVerdict(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not record progress.');
    } finally {
      setBusy(null);
    }
  };

  // TEST FLIGHT — take the aircraft to the VALIDATION PLACE and ask the server there.
  //
  // It introduces no criteria of its own. It refreshes from the API and shows the readiness
  // the server derives, which is the same decision the tower, the physics and the departure
  // board all obey. That is the point: "tested" is not a state we store, it is a question we
  // ask of the one system that can answer it.
  //
  // The physical half, at the user's direction: pressing Test flight MOVES the aircraft —
  // it is towed to the service pad (the Optimization mode's stand, where the tech parts
  // lift for servicing and the ClearanceBanner reads the same verdict out loud). Take off
  // is the other branch of the same choice: fly to the client and on to the destination.
  // A useful consequence falls out of resolveDepartureStart: a project tested first
  // departs FROM the validation stand, on runway 2 — the service stream.
  const runTestFlight = async () => {
    setBusy('test');
    setError(null);
    try {
      await refreshStore();
      const fresh = freshFlight();
      const result = getReadiness(fresh);
      setVerdict({ level: result.level, reasons: result.reasons });
      goToStep(SceneStep.Optimization);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not run validation.');
    } finally {
      setBusy(null);
    }
  };

  // The button triggers VALIDATION FIRST. A gate computed from a payload that may be a minute
  // old is a guess; re-reading before committing means the aircraft only ever leaves on the
  // server's current answer.
  const takeOff = async () => {
    setBusy('takeoff');
    setError(null);
    try {
      await refreshStore();
      const fresh = freshFlight();
      const recheck = deploymentEligibility(
        fresh,
        Boolean(useAppStore.getState().towerClearances[flight.id]),
      );
      // A DELIVERED project is exempt from the gate, and only from the gate: it is not
      // asking to deploy — it deployed, and this is a replay of what happened. Re-checking
      // its readiness would refuse the request (a delivered project can still read `review`)
      // and leave the one journey worth watching permanently unwatchable, which is exactly
      // what it did.
      const arrived =
        fresh.status === 'Arrived' || Boolean(useAppStore.getState().arrivedFlights[flight.id]);
      if (!arrived && !recheck.eligible) {
        setVerdict({ level: getReadiness(fresh).level, reasons: recheck.reasons });
        return;
      }
      // A project the customer already has opens STANDING at its destination — re-entering
      // step 9 must not claim the delivery is still to happen. But that left the journey
      // impossible to watch once it had been recorded: the button worked, the camera moved,
      // and the aeroplane simply sat there. Pressing it is an explicit instruction, so a
      // delivered project is flown AGAIN, from the stand it is on. Nothing is written by
      // the replay — DeliveryRecorder refuses a project whose status is already Arrived.
      setReplayFlight(arrived ? flight.id : null);
      goToStep(SceneStep.TakeoffDestination);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not validate for deployment.');
    } finally {
      setBusy(null);
    }
  };
  // Derived in the body, never inside a selector — the reference-identity gotcha.
  const featureCount = Object.values(features).filter(
    (feature) => feature.projectId === flight.id,
  ).length;

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <Metric label="Progress" value={`${Math.round(flight.progressPct)}%`} color={statusColor} />
        <Metric label="Destination" value={flight.businessCapability ?? 'Project delivery'} />
      </div>

      <Section title="Schedule">
        <Row label="Start" value={formatDate(flight.startDate)} />
        <Row label="Target" value={formatDate(flight.targetDate)} />
        <Row
          label="Predicted"
          value={
            flight.eta ? (
              <span
                style={{ color: isLate(flight.eta, flight.targetDate) ? statusColor : undefined }}
              >
                {formatDate(flight.eta)}
              </span>
            ) : (
              '—'
            )
          }
        />
      </Section>

      {/* RECORD WORK DONE — the write that makes the lifecycle reachable.
          `completionPct` had no update path after creation, so no project could ever reach
          100% and every gate past it was unreachable. Hidden once delivered, because a
          delivered project's completion is settled (the API refuses the write too). */}
      {!delivered && (
        <Section title="Record progress">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              inputMode="numeric"
              aria-label="Completion percent"
              data-progress-input={flight.id}
              className={FIELD}
              placeholder={`${Math.round(flight.progressPct)}`}
              value={progressDraft}
              onChange={(event) => setProgressDraft(event.target.value)}
            />
            <OpsButton
              variant="outline"
              data-set-progress={flight.id}
              disabled={progressDraft.trim() === '' || busy !== null}
              onClick={applyProgress}
              className="shrink-0"
            >
              {busy === 'progress' ? 'Saving…' : 'Update'}
            </OpsButton>
          </div>
        </Section>
      )}

      <Section title="Ownership">
        <Row label="Project manager" value={flight.projectManager} />
        <Row label="Project type" value={flight.projectType ?? 'Unclassified'} />
        <Row label="Priority" value={<Chip>{flight.priority}</Chip>} />
        <Row
          label="Criticality"
          value={
            <span className="flex items-center gap-[3px]">
              {Array.from({ length: 5 }, (_, index) => (
                <span
                  key={index}
                  className="h-[5px] w-[5px] rounded-full"
                  style={{
                    backgroundColor:
                      index < flight.businessCriticalityRating
                        ? 'var(--color-brand-amber)'
                        : 'rgba(255,255,255,0.14)',
                  }}
                />
              ))}
            </span>
          }
        />
        <Row label="Systems" value={`${flight.techStack.length}`} />
        <Row label="Features" value={`${featureCount}`} />
      </Section>

      {/* The validation verdict. The server's own readiness, shown verbatim — this strip
          invents no criteria and records nothing. */}
      {verdict && (
        <div
          data-test-flight-result={verdict.level}
          className="mt-4 rounded-md px-2.5 py-2 ring-1 ring-inset"
          style={{
            backgroundColor: `${READINESS_COLOR[verdict.level]}14`,
            borderColor: 'transparent',
            boxShadow: `inset 0 0 0 1px ${READINESS_COLOR[verdict.level]}44`,
          }}
        >
          <span
            className="flex items-center gap-1.5 text-[11.5px]"
            style={{ color: READINESS_COLOR[verdict.level] }}
          >
            <StatusDot color={READINESS_COLOR[verdict.level]} />
            {READINESS_LABEL[verdict.level]}
          </span>
          <p className="mt-1 text-[10.5px] leading-snug text-text-muted">
            {verdict.reasons.join(' · ')}
          </p>
          {verdict.level === 'review' && (
            <button
              type="button"
              className="mt-1.5 text-[10.5px] text-brand-accent underline-offset-2 hover:underline"
              onClick={() => goToStep(SceneStep.ControlTower)}
            >
              Review in tower
            </button>
          )}
        </div>
      )}

      {error && (
        <p data-overview-error className="mt-2 text-[10.5px] leading-snug text-brand-coral">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2">
        <OpsButton
          variant="accent"
          data-play-story={flight.id}
          onClick={() => startProjectStory(flight.id)}
          className="w-full"
        >
          <Icon name="play" size={13} />
          Play story
        </OpsButton>
        {/* Enabled at ANY completion, at the user's direction: below 100% testing is the
            only deployment action available, so gating it on completion left an unfinished
            project with no way to ask the server where it stands. Only an active delivery
            run locks it — yanking a mid-journey aircraft to the validation stand would
            abandon the run. */}
        <OpsButton
          variant="outline"
          data-test-flight={flight.id}
          disabled={busy !== null || inTransit}
          title={
            inTransit
              ? 'Delivery run in progress'
              : 'Take the aircraft to the validation stand and check it against the current readiness rules'
          }
          onClick={runTestFlight}
          className="w-full"
        >
          <Icon name="check" size={13} />
          {busy === 'test' ? 'Validating…' : 'Test flight'}
        </OpsButton>
        <OpsButton
          variant="solid"
          data-takeoff={flight.id}
          disabled={(!eligibility.eligible && !delivered) || busy !== null || inTransit}
          title={
            inTransit
              ? 'Delivery run in progress'
              : delivered
                ? 'Fly this delivery again, from the stand out to the destination'
                : eligibility.eligible
                  ? READINESS_SUMMARY[readiness.level]
                  : eligibility.reasons.join(' · ')
          }
          onClick={takeOff}
          className="w-full"
        >
          <Icon name="plane" size={13} />
          {busy === 'takeoff' ? 'Validating…' : delivered ? 'Fly it again' : 'Take off'}
        </OpsButton>
        {/* The blocking reason as VISIBLE text, not only a title. A disabled button with its
            explanation hidden in a tooltip reads as a broken control. */}
        {((!eligibility.eligible && !delivered) || inTransit) && (
          <p
            data-takeoff-blocked={flight.id}
            className="-mt-1 text-[10.5px] leading-snug text-text-muted"
          >
            {inTransit ? 'Delivery run in progress' : eligibility.reasons.join(' · ')}
          </p>
        )}
        <OpsButton
          variant="outline"
          data-open-breakdown
          onClick={() => {
            setRightPanelTab('technology');
            goToStep(SceneStep.FlightBreakdown);
          }}
          className="w-full"
        >
          <Icon name="layers" size={13} />
          Breakdown
        </OpsButton>
        <OpsButton
          variant="ghost"
          onClick={() => {
            setRightPanelTab('team');
            setAssignTeamOpen(true);
          }}
          className="w-full"
        >
          <Icon name="users" size={13} />
          Assign team
        </OpsButton>
      </div>
    </div>
  );
}
