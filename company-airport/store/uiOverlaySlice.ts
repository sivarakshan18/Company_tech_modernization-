import type { StateCreator } from 'zustand';

import { SCENE_THEME_ORDER } from '@/lib/three/palette';
import type { AppState, UiOverlaySlice } from './types';

export const createUiOverlaySlice: StateCreator<AppState, [], [], UiOverlaySlice> = (set) => ({
  dashboardVisible: false,
  canvasInteractive: true,
  portfolioFilter: 'all',
  rightPanelTab: 'overview',
  railPopover: null,
  featureLibraryOpen: false,
  createProjectOpen: false,
  dataPanelOpen: false,
  assignTeamOpen: false,
  showGateMarkings: true,
  showTaxiwayLights: true,
  // On by default (Phase 28): the reference dashboard labels every parked aircraft, and a
  // gate you have to hover to identify is not a gate. The Settings toggle now means "keep
  // labels up even past the quality tier's card budget".
  showSceneAnchors: true,
  showAtmosphere: true,
  queuedUpgrades: {},
  towerClearances: {},
  arrivedFlights: {},
  replayFlightId: null,
  theme: 'night',
  pendingTheme: null,
  setDashboardVisible: (dashboardVisible) => set({ dashboardVisible }),
  setCanvasInteractive: (canvasInteractive) => set({ canvasInteractive }),
  setPortfolioFilter: (portfolioFilter) => set({ portfolioFilter }),
  setRightPanelTab: (rightPanelTab) => set({ rightPanelTab }),
  setRailPopover: (railPopover) => set({ railPopover }),
  setFeatureLibraryOpen: (featureLibraryOpen) => set({ featureLibraryOpen }),
  setCreateProjectOpen: (createProjectOpen) => set({ createProjectOpen }),
  setDataPanelOpen: (dataPanelOpen) => set({ dataPanelOpen }),
  setAssignTeamOpen: (assignTeamOpen) => set({ assignTeamOpen }),
  /**
   * Forget everything this SESSION knows about specific flights.
   *
   * Clearances, arrivals, queued upgrades and the replay exemption are all keyed by flight
   * id and deliberately never persisted. Removing the dataset has to drop them too: a
   * workbook re-imported after a removal carries the SAME ids, so a stale "cleared for
   * takeoff" would survive into what is supposed to be a clean slate and the tower would
   * report a clearance nobody granted.
   */
  resetFlightSession: () =>
    set({
      queuedUpgrades: {},
      towerClearances: {},
      arrivedFlights: {},
      replayFlightId: null,
    }),
  toggleSceneSetting: (key) => set((state) => ({ [key]: !state[key] }) as Partial<AppState>),
  toggleQueuedUpgrade: (technologyId) =>
    set((state) => ({
      queuedUpgrades: { ...state.queuedUpgrades, [technologyId]: !state.queuedUpgrades[technologyId] },
    })),
  // Clearance is granted, not toggled: the tower says "go", and taking it back is a
  // separate deliberate act rather than a second click on the same control.
  grantClearance: (flightId) =>
    set((state) => {
      // The contract in store/types.ts says a hold flight can never be cleared, and until
      // now only the DOM enforced it — ClearanceBanner hid the button. The store owns the
      // invariant, not the button: anything else (a story action, a driver, a future panel)
      // could have cleared a grounded project straight past its own hold reason.
      if (state.flights[flightId]?.readiness.level === 'hold') return state;
      return { towerClearances: { ...state.towerClearances, [flightId]: true } };
    }),
  markFlightArrived: (flightId) =>
    set((state) =>
      state.arrivedFlights[flightId]
        ? state
        : { arrivedFlights: { ...state.arrivedFlights, [flightId]: true } },
    ),
  // A no-op when nothing changes, so a per-frame or per-render caller cannot churn the
  // store — the same guard markFlightArrived above uses.
  setReplayFlight: (flightId) =>
    set((state) => (state.replayFlightId === flightId ? state : { replayFlightId: flightId })),
  revokeClearance: (flightId) =>
    set((state) => {
      const rest = { ...state.towerClearances };
      delete rest[flightId];
      return { towerClearances: rest };
    }),
  // Applied by ThemeDissolve at the peak of its veil, and by requestTheme itself when the
  // viewer has asked for reduced motion. Clearing pendingTheme here rather than in the
  // component keeps "the swap happened" a single atomic write.
  setTheme: (theme) => set({ theme, pendingTheme: null }),
  // What every control calls. A no-op when the theme is already showing or already on its
  // way, so a double click cannot start a second dissolve over the first.
  requestTheme: (theme) =>
    set((state) =>
      state.theme === theme || state.pendingTheme === theme ? state : { pendingTheme: theme },
    ),
  // Steps the DAY CYCLE rather than flipping a pair — the order lives beside the palettes
  // it names, so the switch and the store cannot disagree about what comes next.
  toggleTheme: () =>
    set((state) => {
      const from = state.pendingTheme ?? state.theme;
      const next =
        SCENE_THEME_ORDER[(SCENE_THEME_ORDER.indexOf(from) + 1) % SCENE_THEME_ORDER.length];
      return { pendingTheme: next };
    }),
});
