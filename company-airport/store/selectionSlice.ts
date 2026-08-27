import type { StateCreator } from 'zustand';

import type { AppState, SelectionSlice } from './types';

export const createSelectionSlice: StateCreator<AppState, [], [], SelectionSlice> = (set) => ({
  selectedEmployeeId: null,
  selectedFlightId: null,
  hoveredFlightId: null,
  hoveredEmployeeId: null,
  explodedViewActive: false,
  explodedPartId: null,
  hoveredPartId: null,
  selectEmployee: (id) => set({ selectedEmployeeId: id }),
  setHoveredEmployee: (id) => set({ hoveredEmployeeId: id }),
  selectFlight: (id) => set({ selectedFlightId: id }),
  setHoveredFlight: (id) => set({ hoveredFlightId: id }),
  setExplodedView: (active) => set({ explodedViewActive: active, explodedPartId: null, hoveredPartId: null }),
  setExplodedPart: (partId) => set({ explodedPartId: partId }),
  setHoveredPart: (partId) => set({ hoveredPartId: partId }),
});
