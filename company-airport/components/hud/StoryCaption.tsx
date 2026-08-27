'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import { resolveBeats } from '@/components/experience/StoryDirector';
import { Icon } from '@/components/ui/ops/Icon';
import { OpsButton } from '@/components/ui/ops/Primitives';
import { useAppStore } from '@/store';

// The cinematic's only chrome: a lower-third caption, beat dots, skip and exit.
//
// It renders ABOVE the input shield, so its own controls do what they say instead of
// exiting the way a click anywhere else does. The shield itself lives in ExperienceRoot,
// because it has to cover the always-mounted dashboard as well as the canvas.

export function StoryCaption() {
  const storyMode = useAppStore((state) => state.storyMode);
  const storyBeatIndex = useAppStore((state) => state.storyBeatIndex);
  const storyFlightId = useAppStore((state) => state.storyFlightId);
  const flights = useAppStore((state) => state.flights);
  const advanceStoryBeat = useAppStore((state) => state.advanceStoryBeat);
  const exitStory = useAppStore((state) => state.exitStory);
  const reduceMotion = useReducedMotion();

  if (!storyMode) return null;

  // Beats are rebuilt from the live store each render — the same resolver the director
  // uses, so the caption can never describe a different beat than the one playing.
  const state = useAppStore.getState();
  const beats = resolveBeats(state);
  const beat = beats[storyBeatIndex];
  if (!beat) return null;

  const caption = beat.buildCaption(state);
  const subject = storyFlightId ? flights[storyFlightId] : null;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-6">
      {/* The beat hooks live on the ANIMATED child, not on this wrapper. With
          AnimatePresence mode="wait" the outgoing caption stays mounted through its exit
          while the wrapper has already re-rendered at the new index — so hooks up here
          named a beat whose text was not on screen yet, and a driver polling them recorded
          the wrong caption for the beat. On the child they cannot disagree. */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${storyMode}-${storyBeatIndex}`}
          data-story-beat={`${storyMode}-${storyBeatIndex}`}
          data-story-beat-id={beat.id}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="ops-glass pointer-events-auto w-full max-w-[620px] rounded-2xl border border-chrome-border px-5 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2">
                <span className="font-mono text-[9.5px] text-brand-accent">
                  {storyMode === 'tour' ? 'Airport tour' : (subject?.code ?? 'Project story')}
                </span>
                <span className="text-[9.5px] text-text-faint">
                  {storyBeatIndex + 1} of {beats.length}
                </span>
              </div>
              <h2 className="text-[17px] leading-tight font-semibold text-text-primary">
                {caption.title}
              </h2>
              <p className="mt-1.5 text-[12px] leading-[1.55] text-text-secondary">
                {caption.body}
              </p>
            </div>
            <button
              type="button"
              onClick={exitStory}
              data-story-exit
              aria-label="Exit story"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-white/[0.07] hover:text-text-primary"
            >
              <Icon name="close" size={14} />
            </button>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" aria-hidden>
              {beats.map((entry, index) => (
                <span
                  key={entry.id}
                  className="h-1 rounded-full transition-all duration-300"
                  style={{
                    width: index === storyBeatIndex ? 18 : 6,
                    backgroundColor:
                      index === storyBeatIndex
                        ? 'var(--color-brand-accent)'
                        : index < storyBeatIndex
                          ? 'rgba(255,255,255,0.35)'
                          : 'rgba(255,255,255,0.14)',
                  }}
                />
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {caption.action && (
                <OpsButton
                  variant="accent"
                  data-story-action
                  onClick={() => {
                    const live = useAppStore.getState();
                    const { run, stay } = caption.action as NonNullable<typeof caption.action>;
                    if (!stay) live.exitStory();
                    run(useAppStore.getState());
                  }}
                  className="h-7 px-2.5 text-[11px]"
                >
                  {caption.action.label}
                </OpsButton>
              )}
              <OpsButton
                variant="ghost"
                data-story-skip
                onClick={advanceStoryBeat}
                className="h-7 px-2.5 text-[11px]"
              >
                <Icon name="skip" size={11} />
                Skip
              </OpsButton>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
