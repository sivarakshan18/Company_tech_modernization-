'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import { SCENE_THEMES } from '@/lib/three/palette';
import { useAppStore } from '@/store';

/**
 * The cross-dissolve that covers a change of theme.
 *
 * WHY A DISSOLVE AND NOT AN INTERPOLATION. A theme change is not one value moving: it is
 * every structure tint, the ground albedo, the fog, the whole light rig, a 1024px terrain
 * texture re-baked in a JS pixel loop (`Airport.tsx`), a remounted `<Environment>` probe and
 * a rebuilt post-processing composer, all at once. Three of those cannot be interpolated at
 * all — they are discrete rebuilds — so animating the rest would leave a scene half-way
 * between two themes with its terrain and its environment already switched, which looks
 * worse than either end. Covering the one swap is cheaper and better: the expensive discrete
 * work happens inside a frame nobody can see, and the hitch that exists today goes with it.
 *
 * WHERE IT SITS. Above the canvas and BELOW the HUD. Veiling the interface as well would
 * make the whole application blink; the chrome grades instead, through the token
 * transitions on `.ops-glass*` and `body` in globals.css.
 *
 * The veil is the INCOMING theme's sky colour, so the first thing that happens is the sky
 * changing — the fade reads as the light changing rather than as a cut to black.
 *
 * NO useState HERE, deliberately. `AnimatePresence` already keeps a removed child mounted
 * through its exit animation, so the veil outlives the `pendingTheme` that spawned it with
 * no second copy of that state — and mirroring store state into a `useState` inside an
 * effect is exactly what `react-hooks/set-state-in-effect` rejects.
 */

/** In to full cover. Short: this half is dead time for the viewer. */
const FADE_IN = 0.28;
/** Out again, onto the new airport. Longer, because this half is the reveal. */
const FADE_OUT = 0.42;
/** Not 1: a hint of the old scene through the veil keeps it a dissolve, not a cut. */
const PEAK = 0.92;

export function ThemeDissolve() {
  const pendingTheme = useAppStore((state) => state.pendingTheme);
  const setTheme = useAppStore((state) => state.setTheme);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!pendingTheme) return;

    // Reduced motion is not "the same thing, faster": someone who asked for no motion gets
    // the swap and no veil at all. Every animated component here follows that rule.
    if (reduceMotion) {
      setTheme(pendingTheme);
      return;
    }

    // Applied at the PEAK, when the veil is at full cover — this is the frame the terrain
    // bake, the probe remount and the composer rebuild all land in. Clearing `pendingTheme`
    // is what starts the exit half, so the two are one atomic store write (see setTheme).
    const timer = window.setTimeout(() => setTheme(pendingTheme), FADE_IN * 1000);
    return () => {
      // Killed in the same effect that created it. An interrupted dissolve must never leave
      // the airport showing one theme while the switch highlights another, so an
      // interruption that swaps to a THIRD theme simply re-enters here with the new one.
      window.clearTimeout(timer);
    };
  }, [pendingTheme, reduceMotion, setTheme]);

  return (
    <AnimatePresence>
      {pendingTheme && !reduceMotion && (
        <motion.div
          key={pendingTheme}
          data-theme-dissolve={pendingTheme}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20"
          style={{ backgroundColor: SCENE_THEMES[pendingTheme].background }}
          initial={{ opacity: 0 }}
          animate={{ opacity: PEAK }}
          exit={{ opacity: 0, transition: { duration: FADE_OUT, ease: 'easeInOut' } }}
          transition={{ duration: FADE_IN, ease: 'easeOut' }}
        />
      )}
    </AnimatePresence>
  );
}
