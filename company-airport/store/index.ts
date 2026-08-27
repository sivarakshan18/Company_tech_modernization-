import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

import { createDataSlice } from './dataSlice';
import { createInstancingSlice } from './instancingSlice';
import { createQualitySlice } from './qualitySlice';
import { createSceneSlice } from './sceneSlice';
import { createSelectionSlice } from './selectionSlice';
import { createStorySlice } from './storySlice';
import type { AppState } from './types';
import { createUiOverlaySlice } from './uiOverlaySlice';

// Zustand is the sole bridge between the DOM/HUD layer and the R3F/WebGL layer
// (ARCHITECTURE.md Section B). subscribeWithSelector lets R3F components subscribe
// to narrow slices without forcing React re-renders.
export const useAppStore = create<AppState>()(
  subscribeWithSelector((...a) => ({
    ...createSceneSlice(...a),
    ...createSelectionSlice(...a),
    ...createDataSlice(...a),
    ...createUiOverlaySlice(...a),
    ...createInstancingSlice(...a),
    ...createQualitySlice(...a),
    ...createStorySlice(...a),
  })),
);

export { SceneStep } from './types';
export type {
  AircraftInstanceState,
  AiInsight,
  AppState,
  DataStatus,
  EmployeeInstanceState,
  HydratePayload,
  RailPopover,
  RightPanelTab,
  StoryMode,
} from './types';
