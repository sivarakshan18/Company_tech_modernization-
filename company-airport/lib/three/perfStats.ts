// Frame telemetry, written by QualityGovernor's single useFrame and read by the dev-only
// PerfOverlay.
//
// A module-level mutable singleton rather than Zustand state: this is written every frame,
// and per-frame store writes are exactly what the architecture forbids (they would force a
// re-render of every subscriber 60x a second). The overlay subscribes with
// useSyncExternalStore instead.

export interface PerfSnapshot {
  fps: number;
  frameMs: number;
  calls: number;
  triangles: number;
  programs: number;
  geometries: number;
  textures: number;
  dpr: number;
  tier: string;
  auto: boolean;
  postActive: boolean;
}

const stats: PerfSnapshot = {
  fps: 0,
  frameMs: 0,
  calls: 0,
  triangles: 0,
  programs: 0,
  geometries: 0,
  textures: 0,
  dpr: 1,
  tier: 'high',
  auto: true,
  postActive: false,
};

type Listener = () => void;
const listeners = new Set<Listener>();

/** Rounded, so getSnapshot() below is stable within a render (a raw float loops forever). */
let cachedKey = '';
let cachedSnapshot: PerfSnapshot = { ...stats };

export function writePerfStats(next: Partial<PerfSnapshot>): void {
  Object.assign(stats, next);
}

/** Called on an interval, not per frame — the overlay does not need 60 Hz text. */
export function publishPerfStats(): void {
  const key = [
    Math.round(stats.fps),
    Math.round(stats.frameMs),
    stats.calls,
    stats.triangles,
    stats.programs,
    stats.dpr.toFixed(2),
    stats.tier,
    stats.auto ? 1 : 0,
    stats.postActive ? 1 : 0,
  ].join('|');
  if (key === cachedKey) return;
  cachedKey = key;
  cachedSnapshot = { ...stats };
  for (const listener of listeners) listener();
}

export function subscribePerfStats(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPerfSnapshot(): PerfSnapshot {
  return cachedSnapshot;
}

const SERVER_SNAPSHOT: PerfSnapshot = { ...stats };
export function getServerPerfSnapshot(): PerfSnapshot {
  return SERVER_SNAPSHOT;
}

/** Read by the headless benchmark driver via page.evaluate. */
if (typeof window !== 'undefined') {
  (window as Window & { __aerisPerf?: () => PerfSnapshot }).__aerisPerf = getPerfSnapshot;
}
