'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';

import { AircraftAudio } from '@/components/experience/AircraftAudio';
import { StoryDirector } from '@/components/experience/StoryDirector';
import { CameraCluster } from '@/components/hud/CameraCluster';
import { CheckInPanel } from '@/components/hud/CheckInPanel';
import { ClearanceBanner } from '@/components/hud/ClearanceBanner';
import { DeliveryRecorder } from '@/components/hud/DeliveryRecorder';
import { DashboardPanel } from '@/components/hud/DashboardPanel';
import { FeatureLibraryPanel } from '@/components/hud/FeatureLibraryPanel';
import { NavRail } from '@/components/hud/NavRail';
import { PerfOverlay } from '@/components/hud/PerfOverlay';
import { ProjectForm } from '@/components/hud/ProjectForm';
import { RightPanel } from '@/components/hud/RightPanel';
import { StoryCaption } from '@/components/hud/StoryCaption';
import { ThemeDissolve } from '@/components/hud/ThemeDissolve';
import { TopFilterBar } from '@/components/hud/TopFilterBar';
import { DataPanel } from '@/components/hud/DataPanel';
import { ImportCard } from '@/components/hud/ImportCard';
import { restoreSession } from '@/lib/data/session';
import { SceneStep, useAppStore } from '@/store';

// R3F/Three.js cannot run during Next.js SSR — dynamically import with ssr:false.
const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

export function ExperienceRoot() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const dashboardVisible = useAppStore((state) => state.dashboardVisible);
  const canvasInteractive = useAppStore((state) => state.canvasInteractive);
  const setDashboardVisible = useAppStore((state) => state.setDashboardVisible);
  const setCanvasInteractive = useAppStore((state) => state.setCanvasInteractive);
  const theme = useAppStore((state) => state.theme);
  const qualityTier = useAppStore((state) => state.qualityTier);
  const resolveQuality = useAppStore((state) => state.resolveQuality);
  const isTransitioning = useAppStore((state) => state.isTransitioning);
  const storyMode = useAppStore((state) => state.storyMode);
  const dataStatus = useAppStore((state) => state.status);
  const exitStory = useAppStore((state) => state.exitStory);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);

  // The selected aircraft's DISCRETE departure state, mirrored onto the DOM for the
  // headless verification driver.
  //
  // Departure PROGRESS is a per-frame scalar and deliberately never enters the store, so a
  // driver has no way to observe a delivery except by waiting a guessed number of seconds.
  // These state names are already discrete store values written only on change, so
  // publishing them costs nothing and turns "did it arrive?" into something checkable.
  // Derived in the body, never inside a selector.
  const departureState = selectedFlightId
    ? aircraftInstances.find((instance) => instance.flightId === selectedFlightId)?.state
    : undefined;

  // What the camera is framed on, for the headless driver. A state assertion, not a pixel one.
  const focus = useAppStore((state) => state.focus);
  const focusLabel = focus ? `${focus.kind}:${focus.id}` : undefined;

  // The chrome's day/night tokens hang off data-theme on the document element, so the
  // store value has to be mirrored onto the DOM. It goes on <html> rather than on this
  // component's own wrapper so that the <body> background — painted outside this tree —
  // switches with everything else instead of staying near-black behind a light UI.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    return () => {
      delete root.dataset.theme;
    };
  }, [theme]);

  // The quality tier is mirrored the same way, because the chrome's backdrop blur is a
  // per-frame compositor pass over a live WebGL canvas and the low tier drops it (see
  // globals.css). CSS is the right place for that switch — a React prop would mean every
  // glass surface subscribing to the tier.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.quality = qualityTier;
    return () => {
      delete root.dataset.quality;
    };
  }, [qualityTier]);

  // Client-only, idempotent, and deliberately in a mount effect: the store is created at
  // module scope and therefore evaluated during SSR, where navigator/localStorage do not
  // exist. Calling a store ACTION from an effect is not the setState-in-effect pattern the
  // React Compiler lint rejects.
  useEffect(() => {
    resolveQuality();
  }, [resolveQuality]);

  useEffect(() => {
    const isControlTower = sceneStep === SceneStep.ControlTower;
    setDashboardVisible(isControlTower);
    setCanvasInteractive(!isControlTower);
  }, [sceneStep, setDashboardVisible, setCanvasInteractive]);

  // Bootstrap: restore the dataset a previous session imported, or stay empty and ask for
  // a file. `restoreSession` sets the store's status either way, so the HUD can tell
  // "still looking" from "nothing to show" and the import prompt does not flash on every
  // reload of a loaded session.
  //
  // There is no polling loop any more, and there is nothing left to poll: the data is a
  // file in this browser rather than a database another process can write to. Every change
  // now arrives through a mutation, which rebuilds the store itself — so the scene is
  // updated by the write that caused it instead of up to sixty seconds later.
  useEffect(() => {
    let cancelled = false;
    void restoreSession().catch(() => {
      if (!cancelled) useAppStore.getState().setStatus('empty');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Escape drops the focus and returns to the step's authored framing.
  //
  // StoryDirector owns a window Escape too, and exits the cinematic unconditionally. A story
  // is the larger context, so it takes precedence: this listener stands down entirely while
  // one is playing rather than both firing on the same key.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const store = useAppStore.getState();
      if (store.storyMode != null) return;
      store.clearFocus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div
      // h-dvh, not h-screen: the DYNAMIC viewport height follows the browser's own chrome
      // appearing and disappearing, which is exactly what entering and leaving fullscreen
      // does. With 100vh the shell keeps the pre-fullscreen height for a beat and the canvas
      // is letterboxed until something else forces a resize.
      className="relative h-dvh w-screen overflow-hidden bg-brand-obsidian"
      // The headless driver's settle probe. `[data-step-index="0"]` used to serve this
      // and went with OpsToolbar; a root attribute is better anyway, because it does not
      // depend on any particular control still existing.
      data-transitioning={isTransitioning || undefined}
      // Whether a dataset is loaded, for the headless drivers. It used to be readable from
      // the centred empty-state panel, which is gone — and a state fact should not have
      // depended on a particular piece of chrome still existing anyway. Same reasoning as
      // data-transitioning replacing [data-step-index="0"].
      data-data-status={dataStatus}
      data-story-mode={storyMode ?? undefined}
      data-departure-state={departureState ?? undefined}
      data-focus={focusLabel}
    >
      {/* cursor-grab/active:cursor-grabbing is the drag affordance for PanControls'
          grab-panning. It lives here as CSS rather than being assigned to the canvas
          element in that component, because writing to gl.domElement.style trips
          react-hooks/immutability — and :active gives feedback on press instead of
          waiting for the drag threshold to be crossed. */}
      <div
        className="ops-viewport-frame h-full w-full cursor-grab transition-opacity duration-1000 active:cursor-grabbing"
        style={{
          opacity: dashboardVisible ? 0.15 : 1,
          pointerEvents: canvasInteractive ? 'auto' : 'none',
        }}
      >
        <SceneCanvas />
      </div>

      {/* Between the canvas and the HUD, deliberately — see ThemeDissolve. It covers the
          scene's all-at-once theme swap without blinking the interface over it. */}
      <ThemeDissolve />

      <TopFilterBar />
      <NavRail />

      {/* The crew roster is the one panel that is about people rather than a project, so
          it keeps its own column beside the rail instead of becoming a tab on the project
          panel. It self-gates to the check-in mode. */}
      <div className="pointer-events-none absolute top-14 bottom-[124px] left-[78px] z-20 flex w-[300px] flex-col gap-2 overflow-hidden">
        <CheckInPanel />
      </div>

      <RightPanel />
      <CameraCluster />

      <DashboardPanel />

      <ClearanceBanner />
      <DeliveryRecorder />
      <AircraftAudio />
      <FeatureLibraryPanel />
      <ProjectForm />
      <ImportCard />
      <DataPanel />
      <PerfOverlay />

      {/* ── Story mode ────────────────────────────────────────────────────────────
          The shield covers EVERYTHING, including the always-mounted dashboard: without
          that, a "click anywhere to leave" during the tower beat would land on an
          invisible dashboard button instead. The caption sits above it and keeps its own
          controls working. */}
      <StoryDirector />
      {storyMode && (
        <div
          className="absolute inset-0 z-50 cursor-pointer"
          data-story-shield
          onPointerDown={exitStory}
          role="presentation"
        />
      )}
      <StoryCaption />
    </div>
  );
}
