import type { AircraftType } from '@/types';

// The airframe is a real airliner .glb — currently a normalized Air France A318 (see
// public/models/CREDITS.md). AircraftInstances/ExplodedAircraft load it via useGLTF.
export const AIRCRAFT_MODEL_URL = '/models/aircraft-airframe.glb';

/**
 * The single node name both consumers look up on the loaded GLTF.
 *
 * Phase 12 collapsed the airframe from four separately-placed parts
 * (fuselage/tailFin/wingLeft/wingRight, each with a hand-maintained offset) down to one
 * merged node. That split only ever existed because the old placeholder was assembled
 * from four box primitives at authoring time; a real aircraft model arrives already
 * assembled, so re-splitting it would mean inventing seams the mesh does not have.
 *
 * Two sources can satisfy this contract interchangeably — `npm run models:normalize`
 * (bakes a downloaded airliner into it) and `npm run models:generate` (bakes the
 * procedural fallback into it). Renaming this without updating both scripts breaks the
 * lookup silently, because `nodes[name]` is simply `undefined`.
 */
export const AIRFRAME_NODE_NAME = 'airframe';

// Scene-authoring constant: airframe scale per aircraft size tier (Phase 4). One shared
// airframe.glb is scaled per tier at render time rather than shipping a separate GLB per
// AircraftType.
export const AIRCRAFT_SCALE: Record<AircraftType, [number, number, number]> = {
  'narrow-body': [1, 1, 1],
  'wide-body': [1.3, 1.15, 1.3],
  cargo: [1.4, 1, 1.1],
};

export const AIRCRAFT_PARK_HEIGHT = 0.6;

/** Measured wingspan of the normalized airframe.glb, along Z. Used to size gate rings. */
export const AIRCRAFT_SPAN_Z = 3.74;

/**
 * The airframe's measured extent, nose-to-tail x wingspan, at scale 1.
 *
 * Documented alongside AIRCRAFT_SPAN_Z rather than re-measured per consumer: the hull is
 * 3.46 long with the nose at +x, and exploded-part offsets, gate spacing and the focus
 * framing are all authored against these exact numbers.
 */
export const AIRFRAME_EXTENT: [number, number, number] = [3.46, 1.1, AIRCRAFT_SPAN_Z];

/**
 * Scale applied to every PARKED aircraft in the fleet, on top of its per-type tier scale.
 *
 * The airframe is normalised to 3.46 units, which is true to life at this site's ~9 m per
 * unit — and true to life is too small to read. Across an apron that is now 80+ units from
 * the terminal, a life-sized A318 is a speck. This is a data visualisation, not a
 * simulator: the aircraft ARE the projects, so they are drawn at the size that makes them
 * legible.
 *
 * Stand spacing (lib/three/gateLayout.ts) and the gate rings in components/scene/Airfield.tsx
 * are both derived from this, so changing it does not silently overlap the fleet.
 *
 * This was 2.4 while the shipped airframe.glb still carried an un-baked node scale of 1.87,
 * which made the geometry the runtime actually reads 53% of its documented size. Baking that
 * transform (scripts/normalize-aircraft-model.mjs) restored the real dimensions, so the
 * compensation came back out.
 */
export const FLEET_SCALE = 2;

/**
 * Scale for the ONE de-instanced aircraft on the hero stand (steps 4, 5, 8, 9). Larger
 * than FLEET_SCALE on purpose — the highlighted project has to be visibly singular, not
 * just centred.
 *
 * The highlighted project used to render at exactly fleet size in the middle of the gate
 * grid, so the signature step had no visual privilege at all. Because ExplodedAircraft
 * wraps the airframe and its procedural tech parts in a single group, scaling that group
 * scales the exploded-part offsets in lib/three/explodedAircraftLayout.ts along with the
 * geometry — there is no second multiplier to keep in sync. Camera distances for steps
 * 4/5/8 in lib/three/cameraKeyframes.ts are authored against this value.
 */
export const HERO_SCALE = 3;

/**
 * How far a project's identity hue is washed toward white for the hull.
 *
 * Instance colour MULTIPLIES the livery texture, so passing the raw mid-value hue paints a
 * saturated block and loses the paint underneath. Washing it toward white keeps the aeroplane
 * looking like a liveried aeroplane rather than a solid block of paint.
 *
 * Tuned by eye against a rendered frame, not guessed: at 0.52 the hulls came back so close
 * to white that four aircraft on one apron were still indistinguishable, which was the
 * failure this was meant to fix.
 */
export const LIVERY_WASH = 0.28;
