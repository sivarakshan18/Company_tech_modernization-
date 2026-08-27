import type { StateCreator } from 'zustand';

import { detectQualityTier } from '@/lib/three/detectQuality';
import { TIER_SEQUENCE, type QualityTier } from '@/lib/three/quality';

import type { AppState, QualitySlice } from './types';

const STORAGE_KEY = 'aeris.quality';
const STORAGE_VERSION = 1;

interface StoredQuality {
  v: number;
  tier: QualityTier;
  auto: boolean;
}

function readStored(): StoredQuality | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredQuality;
    // Version-tagged so a future change to what a tier MEANS invalidates old entries
    // rather than silently restoring a setting that no longer does the same thing.
    if (parsed.v !== STORAGE_VERSION) return null;
    if (!TIER_SEQUENCE.includes(parsed.tier)) return null;
    return parsed;
  } catch {
    // Safari private mode throws on access, not just on write.
    return null;
  }
}

function writeStored(tier: QualityTier, auto: boolean): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ v: STORAGE_VERSION, tier, auto } satisfies StoredQuality),
    );
  } catch {
    // A machine that cannot persist still gets a working session.
  }
}

/** Guards against StrictMode's double-invoke re-running detection. */
let resolved = false;

export const createQualitySlice: StateCreator<AppState, [], [], QualitySlice> = (set, get) => ({
  // SSR-deterministic: the store is created at module scope and therefore evaluated on the
  // server. Detection is client-only and runs from ExperienceRoot's mount effect.
  qualityTier: 'high',
  qualityAuto: true,
  qualityDetected: 'high',
  qualityResolved: false,
  qualityDowngrades: 0,

  resolveQuality: () => {
    if (resolved) return;
    resolved = true;

    // ?tier= is both the benchmark driver's lever and a support escape hatch for a user
    // whose machine is too slow to reach the HUD control.
    const forced = new URLSearchParams(window.location.search).get('tier');
    if (forced && TIER_SEQUENCE.includes(forced as QualityTier)) {
      set({
        qualityTier: forced as QualityTier,
        qualityDetected: forced as QualityTier,
        qualityAuto: false,
        qualityResolved: true,
      });
      return;
    }

    const detected = detectQualityTier();
    const stored = readStored();
    // A stored AUTO value is worthless — hardware may have changed, and the watchdog will
    // re-derive it in seconds. Only an explicit manual choice is restored.
    const tier = stored && !stored.auto ? stored.tier : detected;

    set({
      qualityTier: tier,
      qualityDetected: detected,
      qualityAuto: stored ? stored.auto : true,
      qualityResolved: true,
    });
  },

  // THE USER. Clears auto and persists — a deliberate choice must survive both the
  // watchdog and a reload, and it does so by construction rather than by convention.
  setQualityTier: (qualityTier) => {
    set({ qualityTier, qualityAuto: false });
    writeStored(qualityTier, false);
  },

  setQualityAuto: () => {
    const detected = get().qualityDetected;
    set({ qualityAuto: true, qualityTier: detected, qualityDowngrades: 0 });
    writeStored(detected, true);
  },

  // THE WATCHDOG. Refuses to run when the user has taken control, and never persists —
  // an adaptive decision is about this session's conditions, not a stated preference.
  adaptQualityTier: (tier) => {
    const state = get();
    if (!state.qualityAuto) return;
    if (tier === state.qualityTier) return;
    const isDowngrade = TIER_SEQUENCE.indexOf(tier) < TIER_SEQUENCE.indexOf(state.qualityTier);
    set({
      qualityTier: tier,
      qualityDowngrades: isDowngrade ? state.qualityDowngrades + 1 : state.qualityDowngrades,
    });
  },
});
