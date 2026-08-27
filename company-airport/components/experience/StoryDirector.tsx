'use client';

import { useEffect } from 'react';

import { TOUR_BEATS, projectStoryBeats, scaledDwell, type StoryBeat } from '@/lib/hud/storyScript';
import { useAppStore } from '@/store';
import type { AppState } from '@/store/types';

// The story sequencer. Per beat: go to its camera mode, wait for the transition to settle,
// hold for the beat's dwell, advance.
//
// THREE THINGS ABOUT THIS FILE ARE LOAD-BEARING AND EASY TO UNDO:
//
// 1. It creates NO GSAP timelines. goToStep is its only camera verb, so CameraDirector's
//    existing kill/interrupt/via-point machinery does every tween — including the ones
//    this component interrupts by advancing early.
//
// 2. Its dependency array is ids and indices ONLY. Flight data is read through
//    useAppStore.getState() inside the effect. The 60-second hydrate poll rebuilds the
//    flights record wholesale, so an effect that depended on a flight OBJECT would restart
//    the current beat every minute — the trap that has already cost CameraDirector,
//    ExplodedAircraft and the tow effect a bug each.
//
// 3. Late callbacks are guarded by a captured beat token. A timer that fires after the
//    viewer has skipped or exited must not advance the story it no longer belongs to; this
//    is the same captured-transition-id pattern the GSAP timelines use.

export function resolveBeats(state: AppState): readonly StoryBeat[] {
  if (state.storyMode === 'tour') return TOUR_BEATS;
  if (state.storyMode === 'project' && state.storyFlightId) {
    const flight = state.flights[state.storyFlightId];
    if (flight) return projectStoryBeats(flight);
  }
  return [];
}

export function StoryDirector() {
  const storyMode = useAppStore((state) => state.storyMode);
  const storyBeatIndex = useAppStore((state) => state.storyBeatIndex);
  const storyFlightId = useAppStore((state) => state.storyFlightId);

  useEffect(() => {
    if (!storyMode) return;

    const beats = resolveBeats(useAppStore.getState());
    const beat = beats[storyBeatIndex];
    if (!beat) {
      // Ran off the end of the script — that is how a cinematic finishes.
      useAppStore.getState().exitStory();
      return;
    }

    // The token this effect owns. Any callback that fires after cleanup compares against
    // the live store and does nothing if the story has moved on.
    const token = `${storyMode}:${storyFlightId ?? ''}:${storyBeatIndex}`;
    const isStillMine = () => {
      const live = useAppStore.getState();
      return `${live.storyMode}:${live.storyFlightId ?? ''}:${live.storyBeatIndex}` === token;
    };

    useAppStore.getState().goToStep(beat.step);

    let dwellTimer: number | undefined;
    let timeoutTimer: number | undefined;
    let unsubscribeUntil: (() => void) | undefined;

    const startDwell = () => {
      if (dwellTimer !== undefined) return;
      dwellTimer = window.setTimeout(() => {
        if (isStillMine()) useAppStore.getState().advanceStoryBeat();
      }, scaledDwell(beat.dwellMs));
    };

    /**
     * An EVENT-ENDED beat waits for something to happen in the scene, then holds for its
     * (short) dwell. The delivery beat is the only one so far: a flight takes 14-47 seconds
     * to reach the client depending on its velocity, so any fixed dwell either cuts away
     * mid-flight or leaves the viewer waiting on a finished shot. `until.predicate` is
     * checked once immediately — the event may already have happened — and then on every
     * store change until it does, with `timeoutMs` as a backstop so a missing event can
     * never wedge the story.
     */
    const startWaiting = () => {
      if (unsubscribeUntil || dwellTimer !== undefined) return;
      const until = beat.until;
      if (!until) {
        startDwell();
        return;
      }
      const satisfied = () => {
        if (!isStillMine()) return false;
        if (!until.predicate(useAppStore.getState())) return false;
        unsubscribeUntil?.();
        unsubscribeUntil = undefined;
        if (timeoutTimer !== undefined) window.clearTimeout(timeoutTimer);
        startDwell();
        return true;
      };
      if (satisfied()) return;
      unsubscribeUntil = useAppStore.subscribe(
        (state) => until.predicate(state),
        (met) => {
          if (met) satisfied();
        },
      );
      timeoutTimer = window.setTimeout(() => {
        unsubscribeUntil?.();
        unsubscribeUntil = undefined;
        startDwell();
      }, scaledDwell(until.timeoutMs));
    };

    // Wait for the camera to arrive before starting the clock. On the software renderer a
    // transition can take a minute of wall clock, and a dwell that ran during it would
    // show the viewer a caption over a camera still in flight.
    const unsubscribe = useAppStore.subscribe(
      (state) => state.isTransitioning,
      (isTransitioning) => {
        if (!isTransitioning) startWaiting();
      },
    );
    // goToStep may have settled synchronously (same step, or an interrupted tween that
    // resolved immediately), in which case the subscription above will never fire.
    if (!useAppStore.getState().isTransitioning) startWaiting();

    return () => {
      unsubscribe();
      unsubscribeUntil?.();
      if (dwellTimer !== undefined) window.clearTimeout(dwellTimer);
      if (timeoutTimer !== undefined) window.clearTimeout(timeoutTimer);
    };
  }, [storyMode, storyBeatIndex, storyFlightId]);

  // Escape leaves the cinematic. Registered here rather than on the caption overlay so it
  // works while the overlay is mid-transition.
  useEffect(() => {
    if (!storyMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') useAppStore.getState().exitStory();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [storyMode]);

  return null;
}
