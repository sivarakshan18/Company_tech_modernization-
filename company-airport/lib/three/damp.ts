/**
 * Frame-rate-correct exponential smoothing.
 *
 * The naive easing this replaces — `value += (target - value) * k` with a constant `k` —
 * is per FRAME, not per second, so the same code converges at a completely different rate
 * depending on how fast the machine is drawing. On a 120 Hz display it snaps; at the ~1 fps
 * this scene renders at headless it crawls. Two existing sites had exactly that bug
 * (`CreateGate`'s breathing ring and `ExplodedAircraft`'s bank smoothing), which is why
 * this lives in one place rather than being fixed twice.
 *
 * `lambda` is a rate in units of "per second": the value closes roughly 63% of the
 * remaining distance every `1 / lambda` seconds, at any frame rate.
 */
export function damp(current: number, target: number, lambda: number, delta: number): number {
  return target + (current - target) * Math.exp(-lambda * delta);
}

/** The same curve for a value that should settle in roughly `seconds`. */
export function dampTo(current: number, target: number, seconds: number, delta: number): number {
  // 4.6 ~ ln(100), so "settled" means within about 1% of the target after `seconds`.
  return damp(current, target, 4.6 / Math.max(seconds, 0.0001), delta);
}
