import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';

// Lit building signage, drawn as a 2D canvas and uploaded as one texture.
//
// Same reasoning as lib/three/departureBoardFace.ts and lib/three/airfieldMarkings.ts:
// drei's <Text> rasterizes glyphs through troika's SDF/worker pipeline, which reliably
// loses the WebGL context under this machine's software renderer. A plain canvas texture
// is an ordinary upload, and a whole sign costs one draw call.
//
// Conventions inherited from those two files and worth keeping: draw in plain `sans-serif`
// (a webfont that finishes loading after the canvas is painted leaves the texture in the
// fallback with nothing to trigger a redraw), memoize on a signature of what the sign
// actually SHOWS rather than on an object identity, and dispose the texture you made —
// textures we create are ours, the useGLTF originals are shared and are not.

export interface SignFace {
  texture: CanvasTexture;
  /** width / height of the drawn canvas, so the plane can be sized from it rather than
   *  from a constant that silently stops matching. */
  aspect: number;
}

const PAD_X = 56;
const PAD_Y = 34;
const FONT_PX = 132;

/**
 * A single line of lit lettering on a transparent ground.
 *
 * The glow is drawn as stacked shadow passes rather than left to the bloom pass alone:
 * bloom is a quality-tier setting and switches off on the low tier, and a neon sign that
 * stops being neon on a weak machine reads as a bug rather than as a setting.
 */
export function buildSignFace(text: string, color: string): SignFace {
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) throw new Error('2D canvas context unavailable');
  probe.font = `bold ${FONT_PX}px sans-serif`;
  const textWidth = probe.measureText(text).width;

  const width = Math.ceil(textWidth + PAD_X * 2);
  const height = Math.ceil(FONT_PX * 1.34 + PAD_Y * 2);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');

  ctx.clearRect(0, 0, width, height);
  ctx.font = `bold ${FONT_PX}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Three widening, dimming passes make the halo; the final solid pass is the tube itself.
  for (const [blur, alpha] of [
    [64, 0.55],
    [30, 0.7],
    [12, 0.9],
  ] as const) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillText(text, width / 2, height / 2);
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, width / 2, height / 2);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;

  return { texture, aspect: width / height };
}
