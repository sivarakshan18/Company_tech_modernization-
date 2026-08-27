import type { QualityTier } from './quality';

// First-load hardware detection.
//
// A SCORE, not a decision tree: no single signal is reliable enough to decide alone, and
// every one of them is absent or lying on some real browser. Two hard overrides sit in
// front of the score because they are categorical rather than gradual — a software
// renderer and a phone are not "a slow desktop", they are a different machine.
//
// Deliberately biased DOWN one notch relative to what the numbers suggest: the runtime
// watchdog can upgrade within seconds and correct a pessimistic guess, whereas a first
// impression at 4 fps is unrecoverable. `high` is the ceiling detection will produce
// without a recognised discrete-GPU string.

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|microsoft basic render|apple software/;
const DISCRETE_GPU = /nvidia|geforce|rtx|radeon rx|apple m[1-9]/;
const WEAK_GPU = /intel.*(uhd|hd graphics)|mali|adreno|videocore/;

interface RendererProbe {
  renderer: string;
  webgl2: boolean;
  floatBuffer: boolean;
  maxTexture: number;
}

/**
 * Reads the GPU strings from a THROWAWAY context, then destroys it.
 *
 * Never probe the R3F canvas's own context: on a machine already at the browser's WebGL
 * context limit an extra live context competes with the one the scene needs.
 */
function probeRenderer(): RendererProbe | null {
  const canvas = document.createElement('canvas');
  const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as
    | WebGL2RenderingContext
    | WebGLRenderingContext
    | null;
  if (!gl) return null;

  // WEBGL_debug_renderer_info is being wound down in Chrome, where the unmasked string
  // may now equal the plain RENDERER. Read both and treat them identically.
  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const unmasked = debugInfo
    ? (gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) as string | null)
    : null;
  const probe: RendererProbe = {
    renderer: String(unmasked ?? gl.getParameter(gl.RENDERER) ?? '').toLowerCase(),
    webgl2: typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext,
    floatBuffer: Boolean(gl.getExtension('EXT_color_buffer_float')),
    maxTexture: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE) ?? 0),
  };

  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return probe;
}

function isMobile(): boolean {
  const ua = navigator.userAgent;
  const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
  if (uaData?.mobile === true) return true;
  if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua)) return true;
  // iPadOS 13+ reports as Macintosh; touch points are what disambiguate it.
  return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
}

export function detectQualityTier(): QualityTier {
  if (typeof navigator === 'undefined' || typeof document === 'undefined') return 'high';

  const probe = probeRenderer();
  // No WebGL at all: nothing will render well. `low` at least keeps the composer unbuilt.
  if (!probe) return 'low';
  if (SOFTWARE_RENDERER.test(probe.renderer)) return 'low';
  if (isMobile()) return 'low';

  let score = 0;

  const cores = navigator.hardwareConcurrency ?? 4;
  if (cores >= 16) score += 3;
  else if (cores >= 8) score += 2;
  else if (cores >= 4) score += 1;

  // deviceMemory is Chromium-only, in GiB, and quantised. ABSENT MUST BE NEUTRAL: treating
  // it as a penalty would put every Firefox and Safari user on `low`.
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (memory === undefined) score += 1;
  else if (memory >= 8) score += 3;
  else if (memory >= 4) score += 2;
  else if (memory >= 2) score += 1;

  // A HiDPI panel is evidence of a recent machine, but only +1: a 4K display driven by an
  // integrated GPU is the classic slow case, and dpr is exactly what makes it expensive.
  if (window.devicePixelRatio >= 2) score += 1;

  if (probe.webgl2) score += 1;
  if (probe.floatBuffer) score += 1;
  if (probe.maxTexture >= 16384) score += 1;

  if (DISCRETE_GPU.test(probe.renderer)) score += 2;
  if (WEAK_GPU.test(probe.renderer)) score -= 2;

  // A stated preference for less motion is also a preference for less work. Cap rather
  // than zero — the user still gets a good-looking scene, just not the expensive tier.
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    score = Math.min(score, 4);
  }

  if (score >= 9) return 'ultra';
  if (score >= 6) return 'high';
  if (score >= 3) return 'medium';
  return 'low';
}
