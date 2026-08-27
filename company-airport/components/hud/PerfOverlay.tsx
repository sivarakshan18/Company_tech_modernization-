'use client';

import { useSyncExternalStore } from 'react';

import {
  getPerfSnapshot,
  getServerPerfSnapshot,
  subscribePerfStats,
} from '@/lib/three/perfStats';

// Dev-only frame telemetry. Telemetry, not a control — it renders no buttons, so it does
// not violate the rule that the HUD carries only working controls, and it never ships to
// production.
//
// useSyncExternalStore rather than setState-in-an-effect (which the React Compiler lint
// rejects): the stats singleton is an external mutable source, and its getSnapshot returns
// a value that is only republished when the ROUNDED numbers change — returning raw floats
// would loop forever.
//
// Enabled with ?perf=1. Asking the user for one screenshot of this from their own browser
// is worth more than every measurement possible on a software renderer.
//
// THE VISIBILITY GATE IS ALSO A useSyncExternalStore, and that is not decoration. This
// component is rendered by ExperienceRoot, which IS server-rendered — so whether the
// overlay exists has to be a value the server and the client's hydration render agree on,
// and the query string is by definition unknowable on the server. A plain `typeof window`
// test cannot express that: the first version read
//
//     if (typeof window !== 'undefined' && !params.has('perf')) return null;
//
// which on the server short-circuits to false, SKIPS the return, and emits the div — while
// the client returned null. That was a real hydration failure, reported against
// ExperienceRoot's outer div (React blames the parent whose child list differs).
// Inverting the polarity does not fix it either: the server would then always render null
// while a client with ?perf=1 renders the div, i.e. the same bug in the one mode the
// overlay exists for. getServerSnapshot is the mechanism that actually resolves this —
// React uses it for the server render AND the hydration render, then re-renders with the
// real value once hydration has committed.
const subscribePerfFlag = (onChange: () => void): (() => void) => {
  // Back/forward is the only way the query string changes without a remount here; a dev
  // overlay does not need finer granularity than that.
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
};
/** A boolean primitive, so it is stable within a render — the getSnapshot requirement. */
const getPerfFlag = (): boolean => new URLSearchParams(window.location.search).has('perf');
const getPerfFlagServer = (): boolean => false;

export function PerfOverlay() {
  const snapshot = useSyncExternalStore(subscribePerfStats, getPerfSnapshot, getServerPerfSnapshot);
  const enabled = useSyncExternalStore(subscribePerfFlag, getPerfFlag, getPerfFlagServer);

  // Inlined at build time, so it is identical on both sides of hydration.
  if (process.env.NODE_ENV === 'production') return null;
  if (!enabled) return null;

  return (
    <div
      data-perf-overlay
      className="pointer-events-none absolute top-3 right-3 z-40 rounded-md border border-chrome-border bg-chrome-panel/90 px-2.5 py-2 font-mono text-[10px] leading-relaxed text-text-secondary tabular-nums"
    >
      <div className="text-text-primary">
        {snapshot.fps.toFixed(1)} fps · {snapshot.frameMs.toFixed(1)} ms
      </div>
      <div>
        {snapshot.tier}
        {snapshot.auto ? ' (auto)' : ''} · dpr {snapshot.dpr.toFixed(2)}
      </div>
      <div>
        {snapshot.calls} calls · {(snapshot.triangles / 1000).toFixed(0)}k tris
      </div>
      <div>
        {snapshot.programs} prog · {snapshot.geometries} geo · {snapshot.textures} tex
      </div>
      <div>post {snapshot.postActive ? 'on' : 'off'}</div>
    </div>
  );
}
