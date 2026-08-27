import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';

import type { StatsLine } from '@/lib/hud/companyStats';
import { PALETTE } from '@/lib/three/palette';

// The terminal's company stats board, drawn as one 2D canvas and uploaded as one texture.
//
// The terminal is the first thing the experience shows and the building that represents the
// company itself, and it said nothing. This is the multi-line sibling of lib/three/signFace.ts
// (which draws a single line of lettering, and is what the fuel centre's sign uses), following
// lib/three/departureBoardFace.ts's conventions exactly:
//
//   * Plain `sans-serif`, never the HUD webfont. A face that finishes loading AFTER this
//     canvas is drawn leaves the texture in the fallback with nothing to trigger a redraw.
//   * The caller memoizes on statsSignature() — what the sign shows — and disposes the old
//     texture. Textures we create are ours; the useGLTF originals are shared and are not.
//   * The canvas height is a function of the LINE COUNT and the plane is sized from the
//     returned aspect, so adding a row cannot stretch every glyph.

const CANVAS_W = 1024;
const PAD_X = 54;
const PAD_Y = 44;
const TITLE_H = 76;
const ROW_H = 92;

const FONT = 'sans-serif';

export interface StatsFace {
  texture: CanvasTexture;
  /** width / height — the plane must be sized from this, never from a constant. */
  aspect: number;
}

/**
 * @param title Heading across the top. Defaults to the terminal board's own, so its call site
 *   is unchanged — but it MUST be passed for any other sign: a plaque on the client reception
 *   headed "COMPANY AERODROME" states something false about the building it is bolted to.
 *   Caps here is the deliberate exception this file already makes for board lettering.
 */
export function buildCompanyStatsFace(
  lines: StatsLine[],
  title = 'COMPANY AERODROME',
): StatsFace {
  const height = PAD_Y * 2 + TITLE_H + lines.length * ROW_H;
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // A dark face with a hairline border: this is a physical ops board bolted to a wall,
    // not a screen. The values are what should glow, not the panel.
    ctx.fillStyle = '#080C11';
    ctx.fillRect(0, 0, CANVAS_W, height);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, CANVAS_W - 3, height - 3);

    ctx.textBaseline = 'middle';

    ctx.fillStyle = PALETTE.accent;
    ctx.font = `600 40px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(title, PAD_X, PAD_Y + TITLE_H / 2);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PAD_X, PAD_Y + TITLE_H);
    ctx.lineTo(CANVAS_W - PAD_X, PAD_Y + TITLE_H);
    ctx.stroke();

    lines.forEach((line, index) => {
      const y = PAD_Y + TITLE_H + ROW_H * (index + 0.5);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(226,238,250,0.62)';
      ctx.font = `400 34px ${FONT}`;
      ctx.fillText(line.label, PAD_X, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#E8F2FF';
      ctx.font = `700 46px ${FONT}`;
      ctx.fillText(line.value, CANVAS_W - PAD_X, y);
    });
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;

  return { texture, aspect: CANVAS_W / height };
}
