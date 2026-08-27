import type { StateCreator } from 'zustand';

import { SceneStep, type AppState, type StorySlice } from './types';

/**
 * The storytelling animatic's discrete state (Phase 28).
 *
 * This slice holds WHAT is playing, never WHEN the next beat fires: beat timing is a
 * wall-clock concern owned by components/experience/StoryDirector.tsx, the same division
 * that keeps explodeAmount and the crowd's walk phase out of the store. Writing a timer
 * tick here would re-render every subscriber several times a second for a value only one
 * component reads.
 *
 * The subject project is held as an ID. Holding the object would make every consumer a
 * hostage of the 60-second hydrate poll, which rebuilds the flights record wholesale —
 * the trap that has already cost CameraDirector and ExplodedAircraft a bug each.
 */
export const createStorySlice: StateCreator<AppState, [], [], StorySlice> = (set, get) => ({
  storyMode: null,
  storyBeatIndex: 0,
  storyFlightId: null,
  storyReturnStep: null,

  startTour: () =>
    set({
      storyMode: 'tour',
      storyBeatIndex: 0,
      storyFlightId: null,
      storyReturnStep: get().sceneStep,
      // A cinematic owns the frame: close anything modal that would sit over it.
      railPopover: null,
      featureLibraryOpen: false,
      createProjectOpen: false,
      assignTeamOpen: false,
    }),

  // Selecting the subject is part of starting its story, not a separate call the caller
  // could forget: the first beat frames an aircraft that must already be the selection.
  startProjectStory: (flightId) =>
    set({
      storyMode: 'project',
      storyBeatIndex: 0,
      storyFlightId: flightId,
      selectedFlightId: flightId,
      storyReturnStep: get().sceneStep,
      railPopover: null,
      featureLibraryOpen: false,
      createProjectOpen: false,
      assignTeamOpen: false,
    }),

  advanceStoryBeat: () => set((state) => ({ storyBeatIndex: state.storyBeatIndex + 1 })),

  exitStory: () => {
    const { storyMode, storyReturnStep, goToStep } = get();
    if (!storyMode) return;
    set({ storyMode: null, storyBeatIndex: 0, storyFlightId: null, storyReturnStep: null });
    // Put the viewer back where they were. goToStep is the only camera verb the story
    // layer ever uses, so leaving is the same kind of move as any beat: CameraDirector
    // interrupts whatever tween is running and flies from the live position.
    goToStep(storyReturnStep ?? SceneStep.OurFlights);
  },
});
