import { AIRCRAFT_SPAN_Z, FLEET_SCALE } from '@/lib/three/aircraftLayout';
import { AIRPORT_ZONES } from '@/lib/three/airportLayout';

// Gate stands on the apron (step 3, "our flights").
//
// This used to be a fixed 3x4 grid of twelve bays with gates handed out by
// pickFromHash(`${id}:gate`, ALL_GATE_IDS). Three problems, all of which get worse on a
// bigger site:
//
//   1. With four seeded projects, eight bays sat empty. Spreading the airport out makes
//      sparseness worse, not better — so the apron is sized to the fleet instead of the
//      fleet being poured into a fixed apron.
//   2. Hash assignment collides. Two projects could hash to the same gate and park inside
//      each other. Assignment is index-based now, so that cannot happen.
//   3. Every aircraft's nose pointed +X regardless of which row it was in, because nothing
//      ever set a rotation. Stands carry a heading now and aircraft park nose-in to their
//      pier, which is the single biggest reason the apron reads as an apron.

/**
 * Aircraft park nose toward -Z — facing the apron taxilane they will depart along, which
 * reads as ready-to-taxi. (The pier structures that used to stand on that side are gone;
 * the heading survives them because it was never really about the pier.)
 */
const STAND_HEADING = Math.PI / 2;

const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/**
 * Widest an aircraft actually gets: the airframe's wingspan at fleet scale, times the
 * largest per-type tier multiplier (cargo/wide-body reach 1.4). Everything below is
 * expressed as multiples of this, so scaling the fleet never silently overlaps it.
 */
const MAX_AIRCRAFT_SPAN = AIRCRAFT_SPAN_Z * FLEET_SCALE * 1.4;

/** Generous spacing: well over a full span of clear apron between neighbours. */
const PREFERRED_COL_SPACING = MAX_AIRCRAFT_SPAN * 1.68;
const PREFERRED_ROW_SPACING = MAX_AIRCRAFT_SPAN * 2.0;

/**
 * EIGHT stands per row, always.
 *
 * The grid used to solve for a pleasing rectangle and then SHRINK the spacing so the result
 * fitted a fixed budget — so adding projects quietly pulled the aircraft closer together and
 * the apron never changed size. A gate row is a real thing with a real width: eight stands,
 * spaced properly, and the apron GROWS southward as the fleet does. That is what makes the
 * fleet's size legible from the establishing shot instead of being absorbed by the layout.
 */
const STANDS_PER_ROW = 8;

export interface Stand {
  /** Human-readable bay id, e.g. "B3". Kept as `Flight.gate`. */
  id: string;
  position: [number, number, number];
  /** Y-rotation in radians applied to the parked aircraft. */
  heading: number;
}

function gridShape(count: number): { rows: number; cols: number } {
  const cols = Math.min(Math.max(count, 1), STANDS_PER_ROW);
  return { rows: Math.max(1, Math.ceil(count / STANDS_PER_ROW)), cols };
}

/**
 * Spacing is CONSTANT. It no longer shrinks to fit a budget — see STANDS_PER_ROW.
 *
 * The apron therefore grows with the fleet, which is why Airfield draws it at the derived
 * footprint rather than at the zone's declared one, and why the zone's own footprint is a
 * BUDGET for clearance purposes rather than a promise about the concrete.
 */
function spacingFor(): { col: number; row: number } {
  return { col: PREFERRED_COL_SPACING, row: PREFERRED_ROW_SPACING };
}

/**
 * The grid is always laid out for ONE MORE slot than the fleet occupies: the spare slot
 * is the "+" create-project gate, and it is — by construction — exactly where the next
 * aircraft will park. Creating a project therefore never moves an existing aircraft
 * unless the padded count crosses a grid-shape threshold, in which case the fleet is
 * eased to its new stands rather than teleported (AircraftInstances owns that).
 */
function apronSlotCount(count: number): number {
  return count + 1;
}

/** One slot of the padded grid, shared by the fleet layout and the "+" gate. */
function slotAt(slotCount: number, index: number): Stand {
  const { rows, cols } = gridShape(slotCount);
  const { col: colSpacing, row: rowSpacing } = spacingFor();
  const [centreX, , centreZ] = AIRPORT_ZONES.gateApron.centre;
  const originX = centreX - ((cols - 1) * colSpacing) / 2;
  const originZ = centreZ - ((rows - 1) * rowSpacing) / 2;
  const row = Math.floor(index / cols);
  const col = index % cols;
  return {
    id: `${ROW_LABELS[row] ?? 'Z'}${col + 1}`,
    position: [originX + col * colSpacing, 0, originZ + row * rowSpacing] as [
      number,
      number,
      number,
    ],
    heading: STAND_HEADING,
  };
}

/**
 * Lay out exactly `count` stands, centred on the gate apron zone (on a grid sized for
 * `count + 1` — see apronSlotCount).
 *
 * Pure and deterministic — the same count always yields the same stands, so nothing here
 * needs memoising for correctness, only to avoid churn in render paths.
 */
export function computeStandLayout(count: number): Stand[] {
  const safeCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  if (safeCount === 0) return [];
  const slotCount = apronSlotCount(safeCount);
  return Array.from({ length: safeCount }, (_, index) => slotAt(slotCount, index));
}

/** The reserved empty stand with the glowing "+": the padded grid's last slot. */
export function createGateStand(fleetSize: number): Stand {
  const safeCount = Number.isFinite(fleetSize) ? Math.max(0, Math.floor(fleetSize)) : 0;
  return slotAt(apronSlotCount(safeCount), safeCount);
}

/**
 * Actual x/z extent the stands occupy (including the "+" gate slot), for sizing the
 * apron slab under them.
 *
 * At very large fleet counts the minimum-spacing floor wins over the zone budget and this
 * can exceed the declared footprint by a few units — deliberately, because overlapping
 * wingtips is a worse outcome than a slab that eats a little of its own clearance ring.
 * The ring is 16 units wide, so there is room for it.
 */
export function gateApronFootprint(count: number): [number, number] {
  const safeCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const slotCount = apronSlotCount(safeCount);
  const { col, row } = spacingFor();
  const { rows, cols } = gridShape(slotCount);
  // A full span of margin past the outermost stand centres, not half: the outermost
  // aircraft's wingtip already reaches half a span, and its gate ring reaches further
  // still, so a half-span margin left both hanging off the edge of the concrete.
  return [(cols - 1) * col + MAX_AIRCRAFT_SPAN * 1.55, (rows - 1) * row + MAX_AIRCRAFT_SPAN * 1.55];
}
