import type { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';

// The seam between PostProcessing (which BUILDS the composer) and QualityGovernor (which
// OWNS the single priority-1 render callback and CALLS it).
//
// They cannot both hold a frame callback: R3F disables its own render for any priority > 0,
// and two priority-1 subscribers would each draw the scene. So the composer is published
// here instead — a module-level singleton, read once per frame by the governor.
//
// null means "render normally": either post-processing is off for this tier, or it was
// constructed and failed its health check, in which case the scene still renders and the
// user loses bloom rather than the whole canvas.

let composer: EffectComposer | null = null;

export function setComposer(next: EffectComposer | null): void {
  composer = next;
}

export function getComposer(): EffectComposer | null {
  return composer;
}
