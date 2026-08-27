'use client';

import { useEffect, useRef, useState } from 'react';

import { Icon } from '@/components/ui/ops/Icon';
import { OpsButton, StatusDot } from '@/components/ui/ops/Primitives';
import { updateProjectStatus } from '@/lib/api/mutations';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';

// The delivery, recorded — automatically, at the journey's end.
//
// This replaced DeliveryConfirmation's deliberate click. Under the extended journey the
// aircraft flies past the client hand-over to the project's final destination, and the
// moment it stops there IS the delivery — asking the user to also press a button after
// watching the whole thing land was ceremony. The old design's real concern survives
// intact: STORY MODE NEVER WRITES. A story-flown journey reaches 'atDestination' with the
// write suppressed, and this component then shows a "Record delivery" action instead — the
// one deliberate-click path left, covering both that case and a failed write, so a session
// can never dead-end with a delivered aircraft and no record.
//
// A DOM component and not scene code, deliberately: the R3F layer never makes network
// calls (the layer table in CLAUDE.md). The scene writes the discrete 'atDestination'
// instance state; this component watches for that EDGE and does the talking to the API.

type RecorderPhase = 'idle' | 'recording' | 'recorded' | 'error' | 'unrecorded';

export function DeliveryRecorder() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const flights = useAppStore((state) => state.flights);
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);
  const storyMode = useAppStore((state) => state.storyMode);
  const dashboardVisible = useAppStore((state) => state.dashboardVisible);

  const [phase, setPhase] = useState<RecorderPhase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [recordedId, setRecordedId] = useState<string | null>(null);

  /**
   * Flight ids a write has been STARTED for. Added before the await, so React 18's
   * double-invoked effects and a fast re-render cannot fire the PATCH twice; removed only
   * on failure, so a retry is possible.
   */
  const attemptedRef = useRef<Set<string>>(new Set());
  /** The last instance state seen per flight — the edge detector. */
  const prevStateRef = useRef<Map<string, string | undefined>>(new Map());

  const flight = selectedFlightId ? flights[selectedFlightId] : null;

  // Derived in the body rather than in a selector — a selector returning a fresh object
  // every render trips subscribeWithSelector into an update loop.
  const departureState = selectedFlightId
    ? aircraftInstances.find((instance) => instance.flightId === selectedFlightId)?.state
    : undefined;

  // THE EDGE. Fires the write exactly once, on the transition into 'atDestination' — never
  // on a later render that merely still sees it, never during a story, never for a project
  // whose status already says delivered. The backend refuses anything under 100% regardless,
  // because a rule enforced only in the DOM is not enforced — but by construction only a
  // 100% project can physically reach this state (deliveryCeiling holds everything else at
  // the hold-short, far short of even the client's strip).
  useEffect(() => {
    if (!flight) return;
    const prev = prevStateRef.current.get(flight.id);
    prevStateRef.current.set(flight.id, departureState);
    if (departureState !== 'atDestination' || prev === 'atDestination') return;
    if (flight.status === 'Arrived') return;
    if (storyMode) return; // a narration, not an instruction to change data
    if (attemptedRef.current.has(flight.id)) return;

    attemptedRef.current.add(flight.id);
    const id = flight.id;
    setPhase('recording');
    setError(null);
    void (async () => {
      try {
        await updateProjectStatus(id, 'Delivered', 'Delivered on arrival at the destination');
        setRecordedId(id);
        setPhase('recorded');
      } catch (cause) {
        attemptedRef.current.delete(id);
        setError(cause instanceof Error ? cause.message : 'Could not record the delivery');
        setPhase('error');
      }
    })();
  }, [flight, departureState, storyMode]);

  if (!flight || dashboardVisible || storyMode) return null;
  if (sceneStep !== SceneStep.TakeoffDestination) return null;

  // What the toast should say right now. 'unrecorded' is the story-flown / stale-session
  // case: the aircraft physically stands at the destination but nothing was written.
  const visible: RecorderPhase =
    phase === 'recording' || phase === 'error'
      ? phase
      : phase === 'recorded' && recordedId === flight.id
        ? 'recorded'
        : (departureState === 'atDestination' || departureState === 'delivered') &&
            flight.status !== 'Arrived'
          ? 'unrecorded'
          : 'idle';

  if (visible === 'idle') return null;

  const record = async () => {
    attemptedRef.current.add(flight.id);
    setPhase('recording');
    setError(null);
    try {
      await updateProjectStatus(flight.id, 'Delivered', 'Delivered on arrival at the destination');
      setRecordedId(flight.id);
      setPhase('recorded');
    } catch (cause) {
      attemptedRef.current.delete(flight.id);
      setError(cause instanceof Error ? cause.message : 'Could not record the delivery');
      setPhase('error');
    }
  };

  const dotColor = visible === 'error' ? PALETTE.coral : PALETTE.emerald;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-16 z-30 flex justify-center">
      <div
        data-delivery-toast={visible}
        className="pointer-events-auto flex max-w-[560px] items-center gap-3 rounded-xl border border-chrome-border bg-chrome-panel px-3.5 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
      >
        <span
          className="flex shrink-0 items-center gap-1.5 text-[11px]"
          style={{ color: dotColor }}
        >
          <StatusDot color={dotColor} />
          {visible === 'error' ? 'Not recorded' : 'Delivered'}
        </span>
        <div className="min-w-0">
          <div className="truncate text-[12px] text-text-primary">
            {visible === 'recorded'
              ? `${flight.name} delivered — destination reached`
              : `${flight.name} is at its destination`}
          </div>
          <div className="truncate text-[10.5px] text-text-muted">
            {visible === 'recording' && 'Recording the delivery…'}
            {visible === 'recorded' && 'Recorded in the delivery history.'}
            {visible === 'error' && (error ?? 'Could not record the delivery')}
            {visible === 'unrecorded' && 'The journey is complete but the delivery is not recorded.'}
          </div>
        </div>
        {(visible === 'error' || visible === 'unrecorded') && (
          <div className="flex shrink-0 items-center gap-2">
            <OpsButton onClick={record} data-record-delivery={flight.id}>
              <Icon name="check" size={11} />
              {visible === 'error' ? 'Retry' : 'Record delivery'}
            </OpsButton>
          </div>
        )}
      </div>
    </div>
  );
}
