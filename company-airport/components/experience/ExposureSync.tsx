'use client';

import { useFrame } from '@react-three/fiber';

import { damp } from '@/lib/three/damp';
import { useScenePalette } from '@/lib/three/sceneTheme';

/**
 * Applies the active theme's tone-mapping exposure to the live renderer.
 *
 * This exists because R3F treats `<Canvas gl={{...}}>` as constructor options: the
 * object is read when the WebGLRenderer is created and never re-applied, so changing
 * `toneMappingExposure` there does nothing after mount. Exposure is the one renderer-
 * level setting the day/night switch has to move (everything else it changes is a
 * light, material or fog prop, all of which R3F does reconcile normally), so it gets
 * this one small imperative bridge rather than a general-purpose gl-props sync.
 *
 * The renderer is read off the `useFrame` callback's own state argument rather than a
 * top-level `useThree()` destructure — the same pattern every other imperative scene
 * component here uses, because `react-hooks/immutability` (on by default via
 * eslint-config-next) rejects writing to a value returned from a hook.
 *
 * It EASES rather than snaps. Everything else a theme change touches is a discrete swap
 * hidden behind ThemeDissolve's veil, but exposure is global and continuous, so gliding it
 * over the last of the fade is what makes the scene look settled when the veil lifts
 * instead of arriving fully formed. `damp` rather than a per-frame constant, because a rate
 * per FRAME snaps at 120 Hz and crawls at 1 fps.
 */
const EXPOSURE_LAMBDA = 3.2;

export function ExposureSync() {
  const palette = useScenePalette();

  useFrame((state, delta) => {
    const current = state.gl.toneMappingExposure;
    if (Math.abs(current - palette.exposure) < 1e-4) {
      if (current !== palette.exposure) state.gl.toneMappingExposure = palette.exposure;
      return;
    }
    state.gl.toneMappingExposure = damp(current, palette.exposure, EXPOSURE_LAMBDA, delta);
  });

  return null;
}
