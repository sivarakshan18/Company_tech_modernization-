'use client';

import { useMemo } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { Color } from 'three';

import { SITE_CENTRE } from '@/lib/three/airportLayout';
import { useQuality } from '@/lib/three/quality';
import { useScenePalette } from '@/lib/three/sceneTheme';
import {
  distanceOutsideLevelZone,
  isPlantable,
  terrainHeightAt,
} from '@/lib/three/terrainSurface';
import { useAppStore } from '@/store';

// Trees and scrub — the difference between "objects on a plane" and a place.
//
// GRASS TUFTS ARE GONE, removed at the user's request. They were thousands of alpha-tested
// blade sprites scattered over the belt, and at this site's scale (1 unit ~ 9 m) each one is
// a metre-wide clump of grass standing in a field — from any camera in this scene they read
// as small plants strewn across the ground rather than as ground cover. The terrain texture
// already carries the grain they were adding; the sprites only littered it. The `grassTufts`
// quality knob is deleted with them.
//
// PLACEMENT IS DETERMINISTIC, and that is a hard requirement rather than a preference. This
// app has already shipped one hydration failure, and a scene whose layout came from
// Math.random would differ between renders; a seeded PRNG gives the same wood on every
// reload and every machine. It is also all client-side (this component lives inside the
// ssr:false <Canvas>), so none of it runs during SSR at all.
//
// NOTHING PLANTS ON THE AIRFIELD. Every candidate is rejected unless it lies outside the
// operational envelope AND passes isPlantable(), which tests the layout module's own
// PAVED_STRIPS plus every zone footprint. That list already existed — it was written for the
// tree band that shipped in Phase 21 and was removed at the user's request — so the runway,
// taxiway, service road and works compound are excluded by the same constants that define
// them, not by numbers restated here.
//
// EVERY FAMILY IS ONE DRAW CALL. Trunks, two canopy species and scrub are four
// <Instances> blocks for the entire environment. Thousands of React components, or a mesh
// per plant, is the failure mode this avoids.
//
// Counts come from the quality tier. They THIN rather than vanish on a weak machine: a bare
// horizon is the prototype look this pass exists to fix, so it is not what gets dropped
// first.

/** Trees stand no closer than this to the built envelope. */
const PLANT_CLEARANCE = 14;
/** Outer planting radius. Beyond this the fog has taken over anyway. */
const PLANT_RADIUS = 640;
/**
 * Decay length of the planting density, in world units beyond the airfield boundary.
 *
 * Uniform scatter over a 640-unit disc puts almost everything far away — area grows with
 * the square of the radius — so the airport ended up ringed by a few distant specks. Density
 * now falls off exponentially with distance from the built envelope, which produces a dense
 * treeline hugging the boundary that thins into the haze. That treeline is what encloses the
 * airfield and gives the establishing shot a middle distance at all.
 */
const PLANT_FALLOFF = 150;

/** mulberry32 — deterministic, seeded, and never Math.random. */
function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Planted {
  position: [number, number, number];
  yaw: number;
  scale: number;
  /** 0..1, drives per-instance colour so a stand of trees is not one flat green. */
  tone: number;
  conifer: boolean;
}

/**
 * Plant in CLUSTERS, not uniformly.
 *
 * A uniform scatter reads as wallpaper for exactly the reason a tiled texture does — even
 * spacing is a pattern. Real planting comes in stands with clearings between them, so
 * cluster centres are drawn first and trees are then scattered around them with a falloff.
 * Density also thins with distance from the site, which keeps the near boundary legible and
 * lets the far field dissolve into haze rather than ending.
 */
function plant(count: number, seed: number, options: { minScale: number; maxScale: number; spread: number }): Planted[] {
  const rng = makeRng(seed);
  const out: Planted[] = [];
  const clusters = Math.max(6, Math.round(count / 9));

  const centres: [number, number][] = [];
  let guard = 0;
  while (centres.length < clusters && guard < clusters * 60) {
    guard += 1;
    const angle = rng() * Math.PI * 2;
    // sqrt keeps the disc evenly covered; without it everything crowds the centre, which
    // here is the one place nothing may be planted at all.
    const radius = Math.sqrt(rng()) * PLANT_RADIUS;
    const x = SITE_CENTRE[0] + Math.cos(angle) * radius;
    const z = SITE_CENTRE[2] + Math.sin(angle) * radius;
    const outside = distanceOutsideLevelZone(x, z);
    if (outside < PLANT_CLEARANCE) continue;
    // Weighted rejection: closer to the airfield is likelier to be planted.
    if (rng() > Math.exp(-outside / PLANT_FALLOFF)) continue;
    if (!isPlantable(x, z, 6)) continue;
    centres.push([x, z]);
  }
  if (centres.length === 0) return out;

  guard = 0;
  while (out.length < count && guard < count * 40) {
    guard += 1;
    const [cx, cz] = centres[Math.floor(rng() * centres.length) % centres.length];
    // Two uniforms multiplied give a soft centre-weighted falloff without needing a normal
    // distribution — dense in the middle of a stand, sparse at its edge.
    const spread = options.spread * rng() * rng() * 3;
    const angle = rng() * Math.PI * 2;
    const x = cx + Math.cos(angle) * spread;
    const z = cz + Math.sin(angle) * spread;

    if (distanceOutsideLevelZone(x, z) < PLANT_CLEARANCE) continue;
    if (!isPlantable(x, z, 5)) continue;

    out.push({
      position: [x, terrainHeightAt(x, z), z],
      yaw: rng() * Math.PI * 2,
      scale: options.minScale + rng() * (options.maxScale - options.minScale),
      tone: rng(),
      // A mixed wood rather than a plantation — the brief asks for different species.
      conifer: rng() < 0.34,
    });
  }
  return out;
}

export function Vegetation() {
  const quality = useQuality();
  const palette = useScenePalette();
  const enabled = useAppStore((state) => state.showAtmosphere);

  // Generated once at the maximum any tier asks for; the tier then moves `range`. Growing an
  // <Instances> limit at runtime does NOT resize drei's buffers — it overruns them and
  // silently freezes the block — so the limit is fixed and only the drawn count varies.
  const trees = useMemo(() => plant(760, 0x77ee5, { minScale: 1.5, maxScale: 3.4, spread: 24 }), []);
  const shrubs = useMemo(() => plant(460, 0x5c4b, { minScale: 0.8, maxScale: 1.7, spread: 18 }), []);


  const treeCount = Math.min(trees.length, quality.treeCount);
  const shrubCount = Math.min(shrubs.length, quality.shrubCount);

  // FOLIAGE FOLLOWS THE GROUND, NOT THE IDENTITY FAMILY.
  //
  // The first version drew it from IDENTITY.sage, on the reasoning that identity is the
  // "material" channel and hue-disjoint from every status colour. That is true and it was
  // still wrong: identityFor() shifts lightness UP at night (+0.08), because it exists for
  // painted trim that is supposed to stay legible in the dark. Vegetation is not painted
  // trim. Against a #0A0F14 night airfield the whole treeline came back glowing pale mint,
  // which broke the palette's own rule that infrastructure is dark and the buildings and
  // aircraft are the bright things.
  //
  // groundBelt is the palette's planted-ground green and is already authored per theme —
  // near-black at night, sunlit sward by day — so deriving foliage from it makes the trees
  // theme-correct by construction and ties them to the ground they stand in.
  const broadleaf = useMemo(() => new Color(palette.groundBelt).multiplyScalar(1.45), [palette.groundBelt]);
  const conifer = useMemo(() => new Color(palette.groundBelt).multiplyScalar(1.05), [palette.groundBelt]);
  const bark = useMemo(() => new Color(palette.groundSoil).multiplyScalar(1.15), [palette.groundSoil]);

  if (!enabled) return null;

  const treeList = trees.slice(0, treeCount);
  const broadleafList = treeList.filter((t) => !t.conifer);
  const coniferList = treeList.filter((t) => t.conifer);

  return (
    <group>
      {/* Trunks — one block for both species. A 5-sided cylinder is indistinguishable from a
          round one at this scale (1 unit ~ 9 m, so a trunk is a fraction of a unit wide) and
          costs a third of the triangles. */}
      <Instances limit={760} range={treeCount} frustumCulled={false} castShadow>
        <cylinderGeometry args={[0.055, 0.085, 1, 5]} />
        <meshStandardMaterial color={bark} roughness={0.94} metalness={0} />
        {treeList.map((tree, index) => (
          <Instance
            key={`trunk-${index}`}
            position={[tree.position[0], tree.position[1] + tree.scale * 0.5, tree.position[2]]}
            rotation={[0, tree.yaw, 0]}
            scale={[tree.scale, tree.scale, tree.scale]}
            color={bark}
          />
        ))}
      </Instances>

      {/* Broadleaf canopies. A one-subdivision icosahedron is 80 triangles and reads as a
          rounded crown; per-instance colour varies the tone so a stand is not one flat
          green. */}
      <Instances limit={760} range={broadleafList.length} frustumCulled={false} castShadow>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial roughness={0.92} metalness={0} flatShading />
        {broadleafList.map((tree, index) => (
          <Instance
            key={`broadleaf-${index}`}
            position={[tree.position[0], tree.position[1] + tree.scale * 1.02, tree.position[2]]}
            rotation={[0, tree.yaw, 0]}
            scale={[tree.scale * 1.15, tree.scale * 0.95, tree.scale * 1.15]}
            color={broadleaf.clone().multiplyScalar(0.82 + tree.tone * 0.36)}
          />
        ))}
      </Instances>

      {/* Conifers — a second silhouette, which is what actually reads as "different species"
          at distance. Colour alone does not. */}
      <Instances limit={760} range={coniferList.length} frustumCulled={false} castShadow>
        <coneGeometry args={[0.38, 1.5, 6]} />
        <meshStandardMaterial roughness={0.93} metalness={0} flatShading />
        {coniferList.map((tree, index) => (
          <Instance
            key={`conifer-${index}`}
            position={[tree.position[0], tree.position[1] + tree.scale * 1.05, tree.position[2]]}
            rotation={[0, tree.yaw, 0]}
            scale={[tree.scale, tree.scale * 1.25, tree.scale]}
            color={conifer.clone().multiplyScalar(0.84 + tree.tone * 0.32)}
          />
        ))}
      </Instances>

      {/* Low scrub, filling the ground between the stands so the treeline has an understorey
          instead of trunks standing on bare texture. */}
      <Instances limit={460} range={shrubCount} frustumCulled={false}>
        <icosahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial roughness={0.95} metalness={0} flatShading />
        {shrubs.slice(0, shrubCount).map((shrub, index) => (
          <Instance
            key={`shrub-${index}`}
            position={[shrub.position[0], shrub.position[1] + shrub.scale * 0.2, shrub.position[2]]}
            rotation={[0, shrub.yaw, 0]}
            scale={[shrub.scale * 1.3, shrub.scale * 0.7, shrub.scale * 1.3]}
            color={broadleaf.clone().multiplyScalar(0.62 + shrub.tone * 0.3)}
          />
        ))}
      </Instances>

    </group>
  );
}
