'use client';

import { useSyncExternalStore } from 'react';

import { Icon } from '@/components/ui/ops/Icon';
import { toggleFullscreen, useFullscreenSupported, useIsFullscreen } from '@/lib/hud/fullscreen';
import { SceneStep, useAppStore } from '@/store';
import { ZOOM_MAX, ZOOM_MIN } from '@/store/sceneSlice';

// Bottom-right cluster: the airport clock and the viewer's camera controls.
// Lifted from OpsToolbar's dolly group when that component was retired — same store
// actions, same exponential step, new home.

const ZOOM_STEP = 1.25;

/**
 * Wall-clock time, floored to the second.
 *
 * useSyncExternalStore rather than setState-in-an-effect: the React Compiler lint rejects
 * the classic `useEffect(() => setNow(Date.now()))` clock as a cascading render. Two traps
 * are load-bearing here — getSnapshot MUST return a value that is stable within a render
 * (hence the floor to whole seconds; returning raw Date.now() loops forever), and
 * getServerSnapshot must return a placeholder so the server render and the hydration
 * render agree about markup the server cannot know.
 */
function subscribeToClock(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}
function clockSnapshot(): number {
  return Math.floor(Date.now() / 1000);
}
function clockServerSnapshot(): number | null {
  return null;
}

function AirportClock() {
  const seconds = useSyncExternalStore(subscribeToClock, clockSnapshot, clockServerSnapshot);
  if (seconds === null) {
    // First paint, server and hydration alike. A dash rather than a guess: a rendered
    // server time would mismatch the client's by whatever the response took.
    return <span className="font-mono text-[12px] text-text-muted tabular-nums">--:--:--</span>;
  }
  const date = new Date(seconds * 1000);
  return (
    <div className="flex flex-col items-end leading-tight">
      <span className="font-mono text-[12.5px] font-semibold text-text-primary tabular-nums">
        {date.toLocaleTimeString(undefined, { hour12: false })}
      </span>
      <span className="text-[9.5px] text-text-faint">
        {date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
      </span>
    </div>
  );
}

export function CameraCluster() {
  const isFullscreen = useIsFullscreen();
  const fullscreenSupported = useFullscreenSupported();
  const zoom = useAppStore((state) => state.zoom);
  const zoomBy = useAppStore((state) => state.zoomBy);
  const resetZoom = useAppStore((state) => state.resetZoom);
  const sceneStep = useAppStore((state) => state.sceneStep);
  const goToStep = useAppStore((state) => state.goToStep);
  const storyMode = useAppStore((state) => state.storyMode);

  if (storyMode) return null;

  const is2D = sceneStep === SceneStep.ControlTower;

  return (
    <div className="pointer-events-none absolute right-3 bottom-3 z-30 flex flex-col items-end gap-2">
      <div className="ops-glass pointer-events-auto flex items-center gap-3 rounded-[10px] border border-chrome-border px-3 py-1.5">
        <div className="flex flex-col leading-tight">
          <span className="text-[9.5px] text-text-muted">Airport time</span>
        </div>
        <AirportClock />
      </div>

      <div className="ops-glass-toolbar pointer-events-auto flex items-center gap-1 rounded-[10px] border border-chrome-border p-1">
        <button
          type="button"
          onClick={() => zoomBy(1 / ZOOM_STEP)}
          disabled={zoom <= ZOOM_MIN + 1e-6}
          title="Zoom out"
          aria-label="Zoom out"
          data-camera="zoom-out"
          className="flex h-7 w-7 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-25"
        >
          <Icon name="zoom-out" size={14} />
        </button>
        {/* The percentage is the same `zoom` multiplier CameraDirector applies, printed
            rather than hidden so the viewer can tell how far they have strayed from the
            step's authored framing — and click it to snap back. */}
        <button
          type="button"
          onClick={resetZoom}
          title="Reset zoom to this view's framing"
          data-camera="zoom-reset"
          className="h-7 rounded-md px-1.5 font-mono text-[11px] text-text-muted tabular-nums transition-colors hover:text-text-primary"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => zoomBy(ZOOM_STEP)}
          disabled={zoom >= ZOOM_MAX - 1e-6}
          title="Zoom in"
          aria-label="Zoom in"
          data-camera="zoom-in"
          className="flex h-7 w-7 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-25"
        >
          <Icon name="zoom-in" size={14} />
        </button>

        <span className="mx-0.5 h-4 w-px bg-chrome-border" />

        {/* FULLSCREEN. It belongs in this cluster because it is a VIEWPORT control, like the
            zoom beside it and unlike anything in the rail: it changes how much of the screen
            the airport gets, not what the airport is doing. The layout above the canvas is
            untouched — see lib/hud/fullscreen.ts for why the document element is the target
            rather than the canvas.
            Hidden outright where the browser refuses fullscreen, rather than shown disabled:
            a control that cannot work is not a control. */}
        {fullscreenSupported && (
          <>
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-pressed={isFullscreen}
              title={isFullscreen ? 'Leave fullscreen' : 'Fill the screen with the airport'}
              aria-label={isFullscreen ? 'Leave fullscreen' : 'Enter fullscreen'}
              data-camera="fullscreen"
              className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                isFullscreen
                  ? 'bg-brand-accent-soft text-brand-accent'
                  : 'text-text-secondary hover:bg-white/[0.07] hover:text-text-primary'
              }`}
            >
              <Icon name={isFullscreen ? 'collapse' : 'expand'} size={14} />
            </button>
            <span className="mx-0.5 h-4 w-px bg-chrome-border" />
          </>
        )}

        {(
          [
            { id: '3d', label: '3D', step: SceneStep.OurFlights, active: !is2D },
            { id: '2d', label: '2D', step: SceneStep.ControlTower, active: is2D },
          ] as const
        ).map((view) => (
          <button
            key={view.id}
            type="button"
            onClick={() => goToStep(view.step)}
            aria-pressed={view.active}
            data-camera={view.id}
            className={`h-7 rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
              view.active
                ? 'bg-brand-accent-soft text-brand-accent'
                : 'text-text-muted hover:bg-white/[0.07] hover:text-text-primary'
            }`}
          >
            {view.label}
          </button>
        ))}
      </div>
    </div>
  );
}
