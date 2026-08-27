import { CanvasTexture, LinearFilter, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

import { RUNWAY, TAXIWAY_ALPHA } from '@/lib/three/airportLayout';
import type { RunwaySpec } from '@/lib/three/airportLayout';

// Painted airfield markings.
//
// WHY A CANVAS TEXTURE AND NOT drei's <Text>
//
// A runway needs numerals ("09"/"27"), and drei's <Text> is off the table here: troika-
// three-text rasterizes glyphs on a worker and uploads an SDF texture, which reliably
// loses the WebGL context under this machine's software renderer (see CLAUDE.md). A plain
// 2D-canvas texture is an ordinary texture upload with none of that pipeline, and it
// collapses every centreline, threshold bar and numeral on a surface into ONE draw call.
//
// Markings are drawn white-on-transparent and tinted at the material, so the same texture
// serves both the night and day palettes.

/** Longitudinal resolution. ~14 px per world unit across the 300-unit runway. */
const RUNWAY_TEX_LENGTH = 4096;
/** Lateral resolution. ~26 px per world unit across the 5-unit width — enough for numerals. */
const RUNWAY_TEX_WIDTH = 128;

function makeCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable — cannot build airfield markings.');
  return { canvas, ctx };
}

function finish(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Draw a runway designator so it reads to a pilot travelling in `direction`.
 *
 * Canvas +X is world +X. A numeral read while travelling west (-X) must have its "up"
 * pointing west, which is a -90 degree rotation in canvas space; travelling east is +90.
 */
function drawDesignator(
  ctx: CanvasRenderingContext2D,
  label: string,
  centreX: number,
  centreY: number,
  direction: 1 | -1,
): void {
  ctx.save();
  ctx.translate(centreX, centreY);
  ctx.rotate(direction === 1 ? Math.PI / 2 : -Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // The label is rotated a quarter turn, so its TEXT WIDTH runs across the runway's width —
  // 128px of canvas. A parallel runway's designator carries an L/R suffix, and three glyphs
  // at the two-glyph size overflow the paved edges. Scale the face to the glyph count.
  const scale = label.length >= 3 ? 0.44 : 0.62;
  ctx.font = `bold ${Math.round(RUNWAY_TEX_WIDTH * scale)}px sans-serif`;
  ctx.fillText(label, 0, 0);
  ctx.restore();
}

/** Piano-key threshold bars: eight longitudinal stripes across the width. */
function drawThreshold(ctx: CanvasRenderingContext2D, startX: number, lengthPx: number): void {
  const bars = 8;
  const usable = RUNWAY_TEX_WIDTH * 0.86;
  const top = (RUNWAY_TEX_WIDTH - usable) / 2;
  const pitch = usable / bars;
  const barHeight = pitch * 0.6;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < bars; i += 1) {
    ctx.fillRect(startX, top + i * pitch + (pitch - barHeight) / 2, lengthPx, barHeight);
  }
}

/**
 * The full runway surface: edge stripes, dashed centreline, piano-key thresholds at both
 * ends, touchdown-zone bars, aiming points and the 09/27 designators.
 */
export function createRunwayMarkingTexture(runway: RunwaySpec = RUNWAY): CanvasTexture {
  // The canvas length follows the runway's own length so paint stays the same size on the
  // ground whichever runway it is — a shorter secondary runway drawn on a fixed-length
  // canvas would have stretched every stripe and numeral.
  const runwayLength = runway.maxZ - runway.minZ;
  const texLength = Math.round(
    Math.min(RUNWAY_TEX_LENGTH, Math.max(1024, (runwayLength / 300) * RUNWAY_TEX_LENGTH)),
  );
  const { canvas, ctx } = makeCanvas(texLength, RUNWAY_TEX_WIDTH);
  const pxPerUnit = texLength / runwayLength;
  const u = (units: number) => units * pxPerUnit;

  ctx.clearRect(0, 0, texLength, RUNWAY_TEX_WIDTH);
  ctx.fillStyle = '#ffffff';

  // Edge stripes, inset from the paved edge.
  const edgeInset = RUNWAY_TEX_WIDTH * 0.07;
  const edgeThickness = Math.max(2, RUNWAY_TEX_WIDTH * 0.045);
  ctx.fillRect(0, edgeInset, texLength, edgeThickness);
  ctx.fillRect(0, RUNWAY_TEX_WIDTH - edgeInset - edgeThickness, texLength, edgeThickness);

  // Dashed centreline — 18 units painted, 12 units blank.
  const centreY = RUNWAY_TEX_WIDTH / 2;
  const centreThickness = Math.max(2, RUNWAY_TEX_WIDTH * 0.05);
  const dash = u(18);
  const gap = u(12);
  for (let x = u(24); x < texLength - u(24); x += dash + gap) {
    ctx.fillRect(
      x,
      centreY - centreThickness / 2,
      Math.min(dash, texLength - u(24) - x),
      centreThickness,
    );
  }

  // Thresholds at both ends.
  drawThreshold(ctx, u(3), u(7));
  drawThreshold(ctx, texLength - u(10), u(7));

  // Touchdown-zone bars and aiming points, mirrored about the centre.
  const tdzThickness = RUNWAY_TEX_WIDTH * 0.11;
  for (const [offsetUnits, barLengthUnits] of [
    [22, 9],
    [40, 9],
    [58, 6],
  ] as const) {
    for (const end of [0, 1] as const) {
      const x =
        end === 0 ? u(offsetUnits) : texLength - u(offsetUnits + barLengthUnits);
      ctx.fillRect(x, centreY - tdzThickness * 1.7, u(barLengthUnits), tdzThickness);
      ctx.fillRect(x, centreY + tdzThickness * 0.7, u(barLengthUnits), tdzThickness);
    }
  }

  // Designators, from the runway's own spec. Departures roll SOUTH from the northern
  // threshold, so the low-Z end carries the FIRST designator — the numeral a departing
  // aircraft is looking at as it lines up — and the high-Z end carries the second.
  const [lowDesignator, highDesignator] = runway.designators;
  drawDesignator(ctx, lowDesignator, u(15), centreY, 1);
  drawDesignator(ctx, highDesignator, texLength - u(15), centreY, -1);

  // THE RUNWAY RUNS ALONG Z, and this canvas is drawn long-side-along-its-own-X. The plane
  // it lands on is built as planeGeometry(width, length), so its U axis is the runway's
  // WIDTH. Turning the texture a quarter turn is what puts the long axis of the paint down
  // the long axis of the strip — without it every stripe and numeral is drawn across the
  // runway instead of along it, which reads as a ladder rather than a runway.
  const texture = finish(canvas);
  texture.center.set(0.5, 0.5);
  texture.rotation = -Math.PI / 2;
  return texture;
}

// ── Gate apron markings ────────────────────────────────────────────────────────────────
//
// One canvas for the whole apron: edge line, apron taxilane, per-stand lead-in lines,
// stop bars, painted GATE NUMBERS and equipment-staging boxes — every piece of paint the
// apron carries, in a single texture on a single plane, one draw call. This replaced the
// per-stand lead-in meshes (whose rotation was wrong — the stripe lay perpendicular to
// the nose) and the deleted jet-bridge piers as "what makes a stand read as a gate".
//
// Colour discipline: the taxilane is amber (hazard/taxiway markings), lead-ins are ochre
// (identity family — guidance, not status), gate numerals are the accent cyan (the token
// table sanctions accent for gate signage), everything structural is white. Painted in
// colour on the canvas rather than tinted at the material, because one sheet mixes all
// four meanings.
//
// Glyph orientation: the step-3 camera sits on the +Z side looking -Z, so ground text
// reads upright when its glyph "up" points toward -Z — which is exactly how an untrans-
// formed fillText lands when canvas +v maps to world +Z. No rotation needed.

export interface ApronMarkingStand {
  /** Gate id painted beside the stand; null paints guidance only (the "+" create gate). */
  id: string | null;
  x: number;
  z: number;
}

export interface ApronMarkingPlan {
  stands: ApronMarkingStand[];
  /** World-space bounds of the apron slab the texture is stretched over. */
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Radius of the stand ring — lead-ins stop at it, ids and boxes sit outside it. */
  standRadius: number;
}

const APRON_TEX_WIDTH = 2048;

export function createApronMarkingTexture(plan: ApronMarkingPlan): CanvasTexture {
  const worldWidth = Math.max(plan.maxX - plan.minX, 1);
  const worldDepth = Math.max(plan.maxZ - plan.minZ, 1);
  const pxPerUnit = APRON_TEX_WIDTH / worldWidth;
  const height = Math.max(64, Math.round(worldDepth * pxPerUnit));
  const { canvas, ctx } = makeCanvas(APRON_TEX_WIDTH, height);

  const u = (x: number) => (x - plan.minX) * pxPerUnit;
  const v = (z: number) => (z - plan.minZ) * pxPerUnit;
  const units = (n: number) => n * pxPerUnit;

  ctx.clearRect(0, 0, APRON_TEX_WIDTH, height);

  // Apron edge line, inset from the slab edge.
  const edgeInset = units(0.6);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = units(0.22);
  ctx.strokeRect(
    edgeInset,
    edgeInset,
    APRON_TEX_WIDTH - edgeInset * 2,
    height - edgeInset * 2,
  );

  // Apron taxilane along the -Z edge — the side the noses face and departures leave by.
  const laneZ = plan.minZ + 2.2;
  ctx.strokeStyle = '#FFB52E'; // amber: taxiway/hazard markings, never a status here
  ctx.lineWidth = units(0.26);
  ctx.beginPath();
  ctx.moveTo(edgeInset + units(0.6), v(laneZ));
  ctx.lineTo(APRON_TEX_WIDTH - edgeInset - units(0.6), v(laneZ));
  ctx.stroke();

  for (const stand of plan.stands) {
    // Lead-in from the taxilane onto the stand centre, along the nose axis (Z).
    ctx.strokeStyle = '#C89A3C'; // IDENTITY.ochre — guidance paint, carries no status
    ctx.lineWidth = units(0.24);
    ctx.beginPath();
    ctx.moveTo(u(stand.x), v(laneZ));
    ctx.lineTo(u(stand.x), v(stand.z));
    ctx.stroke();

    // Stop bar just short of the parked nose.
    const stopZ = stand.z - plan.standRadius * 0.55;
    ctx.beginPath();
    ctx.moveTo(u(stand.x - 1.1), v(stopZ));
    ctx.lineTo(u(stand.x + 1.1), v(stopZ));
    ctx.stroke();

    // Equipment staging box on the tail side — service space, in dashed white.
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = units(0.14);
    ctx.setLineDash([units(0.55), units(0.4)]);
    ctx.strokeRect(
      u(stand.x + 1.2),
      v(stand.z + plan.standRadius + 0.7),
      units(4.2),
      units(2.4),
    );
    ctx.setLineDash([]);

    // The gate number, beside the lead-in just outside the ring, nose side.
    if (stand.id) {
      ctx.fillStyle = '#00E5FF'; // accent — the sanctioned gate-signage colour
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.round(units(2.4))}px sans-serif`;
      ctx.fillText(
        stand.id,
        u(stand.x - 1.4),
        v(stand.z - plan.standRadius - 1.4),
      );
    } else {
      // The spare stand — the "+" create gate. It is the only unnumbered slot on the
      // apron, so it says what it is in paint rather than relying on a hover card. Painted
      // into this same canvas, so it costs no extra draw call and cannot drift away from
      // the stand it labels.
      ctx.fillStyle = 'rgba(0,229,255,0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.round(units(1.5))}px sans-serif`;
      ctx.fillText('Create new project', u(stand.x), v(stand.z - plan.standRadius - 1.6));
    }
  }

  return finish(canvas);
}

/**
 * A tiling strip for taxiway centrelines. One tile is repeated along the taxiway rather
 * than drawing a 290-unit canvas, since a taxiway carries no positional markings.
 */
export function createTaxiwayMarkingTexture(repeatOverUnits: number): Texture {
  const tileUnits = 12;
  const { canvas, ctx } = makeCanvas(256, 32);
  ctx.clearRect(0, 0, 256, 32);
  ctx.fillStyle = '#ffffff';
  // Continuous centreline with periodic lead-off ticks, so motion along it reads.
  ctx.fillRect(0, 14, 256, 4);
  ctx.fillRect(112, 6, 32, 4);
  ctx.fillRect(112, 22, 32, 4);

  const texture = finish(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  // Alpha runs along Z and its plane is built as planeGeometry(width, length), so the tile
  // repeats down the V axis rather than U — the same quarter-turn reasoning as the runway
  // paint above.
  texture.repeat.set(1, Math.max(1, Math.round(repeatOverUnits / tileUnits)));
  texture.center.set(0.5, 0.5);
  texture.rotation = -Math.PI / 2;
  return texture;
}

export const TAXIWAY_TEXTURE_SPAN = TAXIWAY_ALPHA.maxZ - TAXIWAY_ALPHA.minZ;
