import { CanvasTexture, LinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';

// The departure board's live face, drawn as 2D canvases and uploaded as textures.
//
// WHY A CANVAS TEXTURE AND NOT drei's <Text>
//
// Same reasoning as lib/three/airfieldMarkings.ts, which draws the runway designators the
// same way: troika-three-text rasterizes glyphs on a worker and uploads an SDF texture,
// which reliably loses the WebGL context under this machine's software renderer. A plain
// 2D-canvas texture is an ordinary texture upload with none of that pipeline, and it
// collapses an entire board of text into a handful of draw calls.
//
// This is what lets the PHYSICAL board carry the step instead of a DOM table floating over
// it. The board is a glanceable landmark; the detail belongs in the contextual panel that
// opens when a row is clicked, and the full analytics belong to the Control Tower.
//
// The face carries NO title of its own: the .glb ships a baked yellow "Departures" header,
// and the face is top-aligned just beneath it (see FACE_TOP_RATIO in the component). Drawing
// a second title read as two boards stacked on one another.
//
// ── IT SCROLLS, AND THAT IS WHY THERE ARE THREE LAYERS ────────────────────────
//
// The face used to be ONE canvas holding the first eight projects and the line "+24 more in
// the control tower" — so the step whose entire job is listing the portfolio was the one
// place you could not see it. The board now scrolls vertically through every project, the
// way a real board does, and it does so on its own: there are deliberately NO controls on
// the face. A self-driving board that also carries buttons is asking the viewer to operate
// something that is already working.
//
// A scroll cannot be done by redrawing: the canvas is 2048 wide and re-uploading it every
// frame would cost more than the rest of the scene. So the rows are drawn ONCE into a tall
// strip holding the whole portfolio, and the face shows a WINDOW onto it by animating
// `texture.offset.y` — a two-float write per frame, no upload at all. The column headers and
// the footer must not move with the rows, so they are their own canvases on their own planes
// above and below the window. Three layers, three draw calls, and the only thing that
// changes per frame is one offset.
//
// The strip is drawn with `RepeatWrapping`, which is what makes the scroll ENDLESS rather
// than something that hits a bottom and has to jump back: the window can be advanced past
// the last row and the first rows wrap in underneath it, so going from the last page to the
// first is the same downward slide as any other. `rowsOffsetFor` is the one place that
// arithmetic lives.
//
// The row band is sized in SLOTS — min(totalRows, BOARD_PAGE_ROWS) — never in "rows on this
// page". Sizing it to the page would make the board physically shrink and regrow every time
// a short final page came round, which reads as a fault in the geometry rather than as a
// board.
//
// Status colours are fixed across both themes by design (see lib/three/palette.ts), so one
// texture serves day and night alike — a self-lit LED board is correct under either sky.

/** Horizontal resolution. ~85 px per world unit across a 24-unit board — comfortably crisp. */
const CANVAS_W = 2048;

const PAD_X = 60;
const ROW_H = 108;

/** Column-header band, drawn as its own layer so it does not scroll with the rows. */
const HEADER_H = 96;
/**
 * Footer band. One line: which slice of the portfolio the window is currently showing.
 *
 * It carried ▲/▼ scroll buttons for one iteration and they were removed at the user's
 * request — the board scrolls on its own, and a control on a self-driving board is one more
 * thing in frame that nobody needs to press.
 */
const FOOTER_H = 78;

/**
 * Rows visible in the window at once. Beyond this the board SCROLLS rather than shrinking
 * type — an unreadable board is worse than a slow one, and every project is still reachable.
 */
export const BOARD_PAGE_ROWS = 8;

// Columns, in canvas pixels. Project takes the lion's share because a truncated project name
// is the one column that stops the board being useful.
const COL_PROJECT = PAD_X;
const COL_STATUS = 920;
const COL_PROGRESS = 1256;
const COL_GATE = 1664;
const CONTENT_RIGHT = CANVAS_W - PAD_X;
const PROJECT_MAX_W = COL_STATUS - COL_PROJECT - 28;
const PROGRESS_BAR_W = 250;
const PROGRESS_BAR_H = 16;

// Plain `sans-serif` rather than the HUD's Plus Jakarta Sans: a webfont that finishes loading
// AFTER this canvas is drawn would leave the board rendered in the fallback with no way to
// know it should redraw. The board is read at a distance; the system face is the safe call.
const FONT = 'sans-serif';

const INK_PRIMARY = '#EEF4F8';
const INK_SECONDARY = '#C3D2DD';
const INK_MUTED = '#8FA1AF';
const FACE_BG = '#070B10';
// The banding and the rules were both a shade under what survives the step-6 viewing
// distance — at 0.03 the alternating wash was invisible and the rows ran together.
const ROW_ALT = 'rgba(255,255,255,0.055)';
const RULE = 'rgba(255,255,255,0.11)';

export interface BoardRow {
  id: string;
  name: string;
  statusLabel: string;
  statusColor: string;
  progressPct: number;
  gate: string;
  /** Pre-formatted predicted delivery date, or an em dash when the AI batch has not run. */
  predicted: string;
  /** Predicted later than target — the date is then drawn in the status colour. */
  predictedLate: boolean;
}

export interface BoardFace {
  /** Column headers. Fixed — it must not scroll with the rows. */
  headerTexture: CanvasTexture;
  /**
   * Every project, drawn once into one tall strip. The face shows a window onto it by
   * animating `offset.y`; see `rowsOffsetFor`.
   */
  rowsTexture: CanvasTexture;
  /** The range indicator and the scroll buttons. Fixed, and redrawn when the range changes. */
  footerTexture: CanvasTexture;

  /** width / height of the WHOLE face. The three planes together MUST match it. */
  aspect: number;
  /** Band heights as fractions of the face height, top to bottom. They sum to 1. */
  headerFraction: number;
  rowsFraction: number;
  footerFraction: number;

  /** Rows the window shows at once. */
  windowRows: number;
  /** Rows in the scrolling strip — the whole (filtered) portfolio. */
  totalRows: number;
  /** One row's height as a fraction of the face height. */
  rowHeightFraction: number;
  /** Centre of each WINDOW SLOT as a fraction of face height from the top. Fixed, not scrolled. */
  slotCentreFractions: number[];
}

/**
 * `texture.offset.y` for a window whose top edge sits at row `k` of the strip.
 *
 * `k` is deliberately unbounded and may be fractional or negative: `RepeatWrapping` resolves
 * anything, which is what makes the scroll endless in both directions. Derived rather than
 * tuned — the window's top must land on `1 - k/total` in UV, and the window occupies
 * `windowRows/total` of the strip below that.
 */
export function rowsOffsetFor(k: number, windowRows: number, totalRows: number): number {
  if (totalRows <= 0) return 0;
  return 1 - k / totalRows - windowRows / totalRows;
}

function truncate(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 1 && ctx.measureText(`${clipped}...`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped.trimEnd()}...`;
}

function drawDot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function newCanvas(height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable — cannot build the departure board face.');
  ctx.fillStyle = FACE_BG;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement, repeating: boolean): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  // No mipmaps: the strip is sampled through a window at close to 1:1 and mip generation on a
  // 2048 x 3500 canvas is pure cost. It also keeps the wrap seam sharp.
  texture.generateMipmaps = false;
  if (repeating) {
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
  }
  texture.needsUpdate = true;
  return texture;
}

/** One row of the scrolling strip, drawn at `top` within the strip canvas. */
function drawRow(ctx: CanvasRenderingContext2D, row: BoardRow, top: number, index: number): void {
  const mid = top + ROW_H / 2;

  // Alternating wash: at this distance a plain list of rows loses its rows. Banded by the
  // row's ABSOLUTE index, so the banding does not flip as the window scrolls over it.
  if (index % 2 === 1) {
    ctx.fillStyle = ROW_ALT;
    ctx.fillRect(0, top, CANVAS_W, ROW_H);
  }

  ctx.textBaseline = 'middle';

  // Project.
  ctx.textAlign = 'left';
  ctx.fillStyle = INK_PRIMARY;
  ctx.font = `600 46px ${FONT}`;
  ctx.fillText(truncate(ctx, row.name, PROJECT_MAX_W), COL_PROJECT, mid);

  // Status: coloured dot plus its label, so colour is a redundant cue and never the sole one.
  drawDot(ctx, COL_STATUS + 9, mid, row.statusColor);
  ctx.fillStyle = row.statusColor;
  ctx.font = `38px ${FONT}`;
  ctx.fillText(row.statusLabel, COL_STATUS + 34, mid);

  // Progress: bar plus figure. The bar is what reads from the establishing distance.
  const pct = Math.max(0, Math.min(100, Number.isFinite(row.progressPct) ? row.progressPct : 0));
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(COL_PROGRESS, mid - PROGRESS_BAR_H / 2, PROGRESS_BAR_W, PROGRESS_BAR_H);
  ctx.fillStyle = row.statusColor;
  ctx.fillRect(COL_PROGRESS, mid - PROGRESS_BAR_H / 2, (PROGRESS_BAR_W * pct) / 100, PROGRESS_BAR_H);
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `40px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(pct)}%`, COL_GATE - 40, mid);

  // Gate.
  ctx.textAlign = 'left';
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `38px ${FONT}`;
  ctx.fillText(row.gate, COL_GATE, mid);

  // Predicted delivery.
  ctx.textAlign = 'right';
  ctx.fillStyle = row.predictedLate ? row.statusColor : INK_SECONDARY;
  ctx.fillText(row.predicted, CONTENT_RIGHT, mid);

  ctx.textBaseline = 'alphabetic';

  // A rule under EVERY row, including the last: the strip wraps, so its last row is followed
  // by its first and a missing rule there would show as a seam.
  ctx.fillStyle = RULE;
  ctx.fillRect(PAD_X, top + ROW_H - 1, CONTENT_RIGHT - PAD_X, 1);
}

/**
 * Draws the whole board face and reports the geometry the 3D component needs.
 *
 * `rows` is the WHOLE (filtered) portfolio, not a page — the strip holds all of it and the
 * component scrolls a window over it. `firstShown` is the 1-based index the window currently
 * starts at, used only for the footer's range line; the strip itself is independent of it,
 * which is why scrolling never rebuilds a texture.
 */
export function buildBoardFace(rows: BoardRow[], firstShown = 1): BoardFace {
  const totalRows = rows.length;
  const windowRows = Math.max(1, Math.min(totalRows, BOARD_PAGE_ROWS));
  const scrolls = totalRows > windowRows;

  const rowsH = windowRows * ROW_H;
  const faceH = HEADER_H + rowsH + FOOTER_H;

  // ── Header ──────────────────────────────────────────────────────────────
  const header = newCanvas(HEADER_H);
  {
    const ctx = header.ctx;
    const baseline = HEADER_H - 30;
    ctx.textBaseline = 'alphabetic';
    ctx.font = `34px ${FONT}`;
    ctx.fillStyle = INK_MUTED;
    ctx.textAlign = 'left';
    ctx.fillText('Project', COL_PROJECT, baseline);
    ctx.fillText('Status', COL_STATUS, baseline);
    ctx.fillText('Progress', COL_PROGRESS, baseline);
    ctx.fillText('Gate', COL_GATE, baseline);
    ctx.textAlign = 'right';
    ctx.fillText('Predicted', CONTENT_RIGHT, baseline);
    ctx.fillStyle = RULE;
    ctx.fillRect(PAD_X, HEADER_H - 14, CONTENT_RIGHT - PAD_X, 2);
  }

  // ── Rows: the whole portfolio in one tall strip ──────────────────────────
  const strip = newCanvas(Math.max(1, totalRows) * ROW_H);
  if (totalRows === 0) {
    strip.ctx.textAlign = 'left';
    strip.ctx.textBaseline = 'middle';
    strip.ctx.fillStyle = INK_MUTED;
    strip.ctx.font = `42px ${FONT}`;
    strip.ctx.fillText('No projects in the portfolio', COL_PROJECT, ROW_H / 2);
    strip.ctx.textBaseline = 'alphabetic';
  } else {
    rows.forEach((row, index) => drawRow(strip.ctx, row, index * ROW_H, index));
  }

  // ── Footer: which slice of the portfolio is on the board ────────────────
  const footer = newCanvas(FOOTER_H);
  {
    const ctx = footer.ctx;
    const mid = FOOTER_H / 2;
    const last = Math.min(totalRows, firstShown + windowRows - 1);
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK_MUTED;
    ctx.font = `34px ${FONT}`;
    // The range is the only thing that says the board is a WINDOW onto the portfolio rather
    // than the whole of it, so it is stated in words rather than left to be counted.
    ctx.textAlign = 'left';
    ctx.fillText(
      totalRows === 0 ? 'No projects' : `Showing ${firstShown}–${last} of ${totalRows}`,
      PAD_X,
      mid,
    );
    if (scrolls) {
      ctx.textAlign = 'right';
      ctx.fillStyle = INK_SECONDARY;
      ctx.font = `32px ${FONT}`;
      ctx.fillText('Scrolling through every project', CONTENT_RIGHT, mid);
    }
    ctx.textBaseline = 'alphabetic';
  }

  return {
    headerTexture: toTexture(header.canvas, false),
    rowsTexture: toTexture(strip.canvas, true),
    footerTexture: toTexture(footer.canvas, false),
    aspect: CANVAS_W / faceH,
    headerFraction: HEADER_H / faceH,
    rowsFraction: rowsH / faceH,
    footerFraction: FOOTER_H / faceH,
    windowRows,
    totalRows,
    rowHeightFraction: ROW_H / faceH,
    slotCentreFractions: Array.from(
      { length: windowRows },
      (_, index) => (HEADER_H + index * ROW_H + ROW_H / 2) / faceH,
    ),
  };
}
