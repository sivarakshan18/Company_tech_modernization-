'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

import { getComposer } from '@/lib/three/composer';
import { publishPerfStats, writePerfStats } from '@/lib/three/perfStats';
import { TIER_SEQUENCE, type QualityTier } from '@/lib/three/quality';
import { SceneStep, useAppStore } from '@/store';

// THE SINGLE RENDER OWNER.
//
// R3F stops auto-rendering the moment any useFrame subscriber registers a priority > 0
// (`if (!state.internal.priority && state.gl.render) state.gl.render(...)`). This is the
// only component in the app that does so, deliberately: two priority-1 subscribers would
// each render the frame, and the scene would be drawn twice. The post-processing composer
// therefore does NOT own a frame callback — it publishes itself through lib/three/composer
// and is invoked from here.
//
// Because priority-1 callbacks run LAST (subscribers are sorted ascending), everything
// else — PanControls, CameraDirector, ExposureSync, ShadowFocus, every scene animation —
// has already written this frame's state by the time the draw happens.
//
// It also carries the frame-time watchdog and the telemetry, for one reason each:
// the watchdog needs the real frame delta, and `gl.info.render.*` resets every frame and
// is only meaningful when read immediately AFTER the draw. Both facts point at this exact
// callback, so they live together rather than costing two more subscriptions.

/** Frames between draws while the dashboard covers the canvas. 15 @ 60fps => 4 Hz. */
const DASHBOARD_RENDER_STRIDE = 15;
/** dpr while covered. At 0.15 opacity behind an opaque panel this is imperceptible. */
const DASHBOARD_DPR = 0.35;

/** EMA smoothing. ~20-frame window, which self-scales: 0.33s at 60fps, 20s at 1fps. */
const EMA_ALPHA = 0.05;
/** Frames longer than this are GC pauses, shader compiles or the 60s hydrate poll. */
const SPIKE_MS = 250;
/** No decisions during load, shader warm-up, or immediately after a tier change. */
const GRACE_MS = 5000;

const DOWNGRADE_MS = 1000 / 24;
const EMERGENCY_MS = 100;
const UPGRADE_MS = 1000 / 70;
const DOWNGRADE_HOLD_MS = 4000;
const EMERGENCY_HOLD_MS = 2000;
const UPGRADE_HOLD_MS = 12000;
/** After this many downgrades, stop trying to climb back. */
const RATCHET_LIMIT = 2;

function stepTier(tier: QualityTier, direction: -1 | 1): QualityTier {
  const index = TIER_SEQUENCE.indexOf(tier);
  const next = Math.min(TIER_SEQUENCE.length - 1, Math.max(0, index + direction));
  return TIER_SEQUENCE[next];
}

export function QualityGovernor() {
  const emaRef = useRef(16.7);
  const graceUntilRef = useRef(0);
  const belowSinceRef = useRef(0);
  const emergencySinceRef = useRef(0);
  const aboveSinceRef = useRef(0);
  const tickRef = useRef(0);
  const lastTierRef = useRef<QualityTier | null>(null);
  const publishAtRef = useRef(0);
  const framesRef = useRef(0);
  const fpsWindowRef = useRef(0);

  useFrame((state, delta) => {
    const now = state.clock.elapsedTime * 1000;
    const deltaMs = delta * 1000;

    // gl.info.render resets on every renderer.render() call, and a composer makes one per
    // PASS — so reading it after the fact reports the last fullscreen quad (1 call) rather
    // than the frame. Take manual control and reset once per frame instead.
    const info = state.gl.info;
    if (info.autoReset) info.autoReset = false;
    info.reset();

    // ── Telemetry ────────────────────────────────────────────────────────────
    framesRef.current += 1;
    fpsWindowRef.current += delta;
    if (fpsWindowRef.current >= 0.5) {
      writePerfStats({
        fps: framesRef.current / fpsWindowRef.current,
        frameMs: emaRef.current,
      });
      framesRef.current = 0;
      fpsWindowRef.current = 0;
    }

    // ── Frame-time EMA ───────────────────────────────────────────────────────
    // A single long frame must not move the tier: one GC pause is not a slow machine.
    if (deltaMs < SPIKE_MS) {
      emaRef.current += (deltaMs - emaRef.current) * EMA_ALPHA;
    }

    const store = useAppStore.getState();

    // A tier change re-allocates shadow maps and render targets, so restart the grace
    // window whenever the tier moved for any reason (watchdog OR the user).
    if (lastTierRef.current !== store.qualityTier) {
      lastTierRef.current = store.qualityTier;
      graceUntilRef.current = now + GRACE_MS;
      belowSinceRef.current = 0;
      emergencySinceRef.current = 0;
      aboveSinceRef.current = 0;
    }

    // ── Watchdog ─────────────────────────────────────────────────────────────
    // Frozen while: the user has taken manual control; a GSAP transition is running (a
    // tier change mid-departure would swap dpr and shadows during the app's climactic
    // shot); the tab is hidden (a backgrounded tab throttles rAF to ~1Hz and would
    // downgrade to `low` while nobody is watching).
    const canAdapt =
      store.qualityAuto &&
      !store.isTransitioning &&
      now > graceUntilRef.current &&
      (typeof document === 'undefined' || document.visibilityState === 'visible');

    if (!canAdapt) {
      belowSinceRef.current = 0;
      emergencySinceRef.current = 0;
      aboveSinceRef.current = 0;
    } else {
      const ema = emaRef.current;

      // Emergency: an unusable machine should reach a usable tier in ~2s, not step down
      // through three tiers over 12 seconds of unwatchable frames.
      if (ema > EMERGENCY_MS) {
        if (emergencySinceRef.current === 0) emergencySinceRef.current = now;
        else if (now - emergencySinceRef.current > EMERGENCY_HOLD_MS && store.qualityTier !== 'low') {
          store.adaptQualityTier('low');
        }
      } else {
        emergencySinceRef.current = 0;
      }

      if (ema > DOWNGRADE_MS) {
        if (belowSinceRef.current === 0) belowSinceRef.current = now;
        else if (now - belowSinceRef.current > DOWNGRADE_HOLD_MS) {
          store.adaptQualityTier(stepTier(store.qualityTier, -1));
        }
      } else {
        belowSinceRef.current = 0;
      }

      // Upgrading is far more conservative than downgrading, and stops entirely after two
      // downgrades: a machine that has already proven it cannot hold a tier is not asked
      // twice. The 24fps/70fps thresholds are ~3x apart — far wider than the ~1.6x cost
      // step between tiers — so a downgrade can never land inside upgrade territory,
      // which is the only way a two-threshold system oscillates.
      if (
        ema < UPGRADE_MS &&
        store.qualityDowngrades < RATCHET_LIMIT &&
        TIER_SEQUENCE.indexOf(store.qualityTier) < TIER_SEQUENCE.indexOf(store.qualityDetected) &&
        store.qualityTier !== 'ultra'
      ) {
        if (aboveSinceRef.current === 0) aboveSinceRef.current = now;
        else if (now - aboveSinceRef.current > UPGRADE_HOLD_MS) {
          // Never auto-climb into `ultra` — reaching SSR/DOF is always an explicit act.
          const next = stepTier(store.qualityTier, 1);
          if (next !== 'ultra') store.adaptQualityTier(next);
        }
      } else {
        aboveSinceRef.current = 0;
      }
    }

    // ── The render gate ──────────────────────────────────────────────────────
    // At step 7 the canvas is CSS-faded to 0.15 behind an opaque dashboard and keeps
    // rendering at full cost. Striding the DRAW (never the frameloop — setFrameloop
    // resets clock.elapsedTime to zero and would send the departure's elapsed time
    // negative) leaves every animation advancing on the real clock while cutting the
    // GPU cost to a few percent.
    //
    // Ramp back on the STEP change, not on dashboardVisible: the fade out of step 7
    // takes a second, and restarting the draw first means the canvas is already live
    // when it becomes visible instead of showing a frame up to 250ms stale.
    const covered = store.dashboardVisible && store.sceneStep === SceneStep.ControlTower;
    const stride = covered ? DASHBOARD_RENDER_STRIDE : 1;
    tickRef.current += 1;

    if (stride > 1 && tickRef.current % stride !== 0) return;

    // The composer, when one exists and is healthy, owns the draw. Otherwise a plain
    // render — the fallback MUST exist, because registering at priority 1 has already
    // disabled R3F's own render whether or not post-processing is active.
    const composer = getComposer();
    if (composer) composer.render(delta);
    else state.gl.render(state.scene, state.camera);

    // Read AFTER the draw, so the counts describe the frame that was just submitted.
    if (now > publishAtRef.current) {
      publishAtRef.current = now + 500;
      writePerfStats({
        calls: info.render.calls,
        triangles: info.render.triangles,
        programs: info.programs?.length ?? 0,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
        dpr: state.viewport.dpr,
        tier: store.qualityTier,
        auto: store.qualityAuto,
        postActive: composer !== null,
      });
      publishPerfStats();
    }
  }, 1);

  return null;
}

export { DASHBOARD_DPR };
