import {
  AIRPORT_ZONES,
  CLIENT_AIRPORT,
  CONTENT_BOUNDS,
  PAVED_STRIPS,
  SITE_CENTRE,
  ZONE_IDS,
  zoneFootprintBounds,
  type Envelope,
} from './airportLayout';
import { makeTerrainHeightSampler, smoothstep } from './terrainTexture';

// Where the ground IS.
//
// airportLayout.ts owns every world coordinate in X and Z; this module owns Y, and it is the
// same rule for the same reason. The ground mesh, the trees, the shrubs, the grass tufts and
// the perimeter fence all have to agree about the height of a given point, and the moment
// two of them compute it separately one of them starts floating or sinking. Anything that
// stands on the ground asks here.
//
// It also owns the one policy that keeps the airfield usable: relief exists OUTSIDE the
// operational envelope and is identically zero inside it. Every paved surface in this scene
// is a flat plane at y = 0, so a rise under the runway or an apron would push geometry
// through it. The brief asked for terrain around the airport, not an uneven runway.

/** Ground sits just below the aprons so painted surfaces never z-fight with it. */
export const GROUND_Y = -0.05;

/** Half-extent of the ground mesh. Past fogFar (1000 by day) so its rim is never visible. */
export const GROUND_HALF = 1250;

/** Peak relief of the surround, in world units (1 unit ~ 9 m, so this is about 14 m). */
export const TERRAIN_AMPLITUDE = 1.55;

/** Distance beyond the operational envelope over which relief eases in from nothing. */
export const TERRAIN_FALLOFF = 46;

/** Margin around the built area that must stay perfectly level. */
export const LEVEL_MARGIN = 10;

const sampleHeight = makeTerrainHeightSampler();

/**
 * How far outside the level operational envelope a world point lies. Zero inside it.
 */
function distanceOutside(envelope: Envelope, x: number, z: number, margin: number): number {
  const dx = Math.max(envelope.minX - margin - x, 0, x - (envelope.maxX + margin));
  const dz = Math.max(envelope.minZ - margin - z, 0, z - (envelope.maxZ + margin));
  return Math.hypot(dx, dz);
}

/**
 * How far a point lies outside EVERY level zone — the minimum over all of them.
 *
 * There are two. The company site is one; the CLIENT's airport is the other, and it sits
 * well beyond the built site's bounds. Without its own zone the delivery's landing strip and
 * stand would be laid over procedural relief, so a project would touch down on a hillside.
 * Taking the minimum is what makes "inside any level zone" mean flat.
 */
export function distanceOutsideLevelZone(x: number, z: number): number {
  return Math.min(
    distanceOutside(CONTENT_BOUNDS, x, z, LEVEL_MARGIN),
    distanceOutside(CLIENT_AIRPORT.bounds, x, z, LEVEL_MARGIN),
  );
}

/**
 * Relief above the base ground plane at a world point. Zero across the whole airfield.
 * This is the single definition the ground mesh displaces by and everything standing on it
 * looks up.
 */
export function terrainRelief(x: number, z: number): number {
  const blend = smoothstep(0, TERRAIN_FALLOFF, distanceOutsideLevelZone(x, z));
  if (blend === 0) return 0;
  return sampleHeight(x, z) * TERRAIN_AMPLITUDE * blend;
}

/** World Y of the ground surface at a point — what anything planted here sits on. */
export function terrainHeightAt(x: number, z: number): number {
  return GROUND_Y + terrainRelief(x, z);
}

function inside(envelope: Envelope, x: number, z: number, pad = 0): boolean {
  return (
    x >= envelope.minX - pad && x <= envelope.maxX + pad && z >= envelope.minZ - pad && z <= envelope.maxZ + pad
  );
}

/** Every zone's footprint, computed once — vegetation is tested against this on every seed. */
const ZONE_FOOTPRINTS: Envelope[] = ZONE_IDS.map((id) => zoneFootprintBounds(AIRPORT_ZONES[id]));

/**
 * Is this point built on, paved, or operationally off-limits to planting?
 *
 * PAVED_STRIPS already existed for exactly this question — it was written for the tree band
 * that shipped in Phase 21 and was removed at the user's request — so the runway, taxiway,
 * service road and works compound are covered by the layout module rather than restated
 * here. Zone footprints are added on top so nothing plants inside the terminal, the aprons,
 * the hangar or the fuel farm.
 */
export function isPlantable(x: number, z: number, pad = 0): boolean {
  for (const strip of PAVED_STRIPS) if (inside(strip, x, z, pad)) return false;
  for (const footprint of ZONE_FOOTPRINTS) if (inside(footprint, x, z, pad)) return false;
  return true;
}

/** Distance from the site centre, used to thin planting toward the horizon. */
export function distanceFromSite(x: number, z: number): number {
  return Math.hypot(x - SITE_CENTRE[0], z - SITE_CENTRE[2]);
}
