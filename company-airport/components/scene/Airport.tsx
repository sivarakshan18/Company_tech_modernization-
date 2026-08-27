'use client';

import { useEffect, useMemo } from 'react';
import { BufferAttribute, CanvasTexture, LinearFilter, PlaneGeometry, SRGBColorSpace } from 'three';

import {
  GREEN_BELT_CENTRE,
  GREEN_BELT_DEPTH,
  GREEN_BELT_WIDTH,
  SITE_BOUNDS,
  SITE_CENTRE,
} from '@/lib/three/airportLayout';
import { GROUND_HALF, GROUND_Y, terrainRelief } from '@/lib/three/terrainSurface';
import { useQuality } from '@/lib/three/quality';
import { useScenePalette } from '@/lib/three/sceneTheme';
import {
  buildTerrainMaps,
  clamp01,
  hexToRgb,
  makeTerrainHeightSampler,
  mix,
  smoothstep,
  type TerrainColors,
} from '@/lib/three/terrainTexture';
import { useAppStore } from '@/store';

// The ground the whole airport stands on.
//
// This used to be two flat rectangles — a site plane in one flat colour and a green belt in
// another — plus a survey grid scored across both. From the establishing shot it read
// exactly as what it was: a green slab floating in a pale void with its own RIM VISIBLE
// against the sky. Four separate things caused that, and each is addressed here.
//
//   1. THE EDGE. The site is 456 x 288 units, so its rim sat ~228 units from centre while
//      day fog does not even begin until 260. Fog could never hide it. The ground now
//      reaches 1250 units, past fogFar in both themes, so it resolves to the sky colour
//      before it ends and the world has no boundary.
//   2. THE SEAM. The first attempt kept the site plane and added a horizon plane behind it.
//      That just moved the problem: two materials meeting along a hard line is as legible
//      as a slab edge. It is ONE mesh now, and a single surface cannot have a seam with
//      itself.
//   3. THE FLATNESS. Ground is textured from lib/three/terrainTexture.ts — dry patches,
//      exposed soil, tonal drift, stones and debris — with a normal and roughness map, so
//      it answers the key light instead of returning one constant across the whole site.
//      Relief is applied too, but ONLY outside the operational envelope: every paved
//      surface in this scene is a flat plane at y = 0, so any rise under the runway or the
//      aprons would push geometry straight through them.
//   4. THE TILING. A repeated map is exactly as obvious as its contrast, and the first pass
//      came back looking like wallpaper. Detail contrast is now low, and the large variation
//      lives in a macro vertex-colour layer that is sampled in WORLD space across the single
//      mesh — so it does not repeat at all. Three floats a vertex, no second texture, no
//      shader patch.
//
// The survey grid is deliberately gone. It was a design element from an era when this was a
// dark abstract plane; drawing blueprint squares over grass is the single most "developer
// prototype" mark the scene had left.

/** The belt sits between the bare plain and the paving, in that order. */
const BELT_Y = GROUND_Y + 0.01;
/**
 * Fraction of the belt's half-extent spent fading out. A hard-edged green rectangle in the
 * middle of a plain reads as a decal someone forgot to remove; grass has no border.
 */
const BELT_FADE = 0.22;

/**
 * Mean of the macro vertex-colour layer. The generated albedo is pre-multiplied by its
 * reciprocal so the two compose back to the palette's authored value rather than landing a
 * shade under it.
 */
const MACRO_MEAN = 0.9;

/** One tile of ground texture covers this many world units (~145 m). */
const TERRAIN_TILE = 16;

/**
 * Alpha mask for the green belt: opaque across the middle, falling to nothing at the rim.
 *
 * Built as one CanvasTexture rather than as geometry for the same reason AirfieldLighting's
 * ground pools are — it is an ordinary texture upload, where a ring of fading quads would be
 * a stack of draw calls for a background detail.
 */
function createBeltMask(): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable — cannot build the green belt mask.');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  // Four edge gradients rather than one radial: the belt is a rectangle following a
  // rectangular site, and a radial falloff would pull the green away from the corners where
  // the fuel farm and the departure board actually sit.
  const fade = Math.round(size * BELT_FADE);
  const edges: [number, number, number, number][] = [
    [0, 0, fade, 0],
    [size, 0, size - fade, 0],
    [0, 0, 0, fade],
    [0, size, 0, size - fade],
  ];
  ctx.globalCompositeOperation = 'destination-in';
  for (const [x0, y0, x1, y1] of edges) {
    const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

/**
 * The ground mesh: relief outside the airfield, macro colour everywhere.
 *
 * PlaneGeometry is authored in XY with its normal along +Z; the mesh is then rotated -90
 * about X, which maps local +Z to world +Y and local +Y to world -Z. So relief is written
 * into the local Z component, and a vertex's world position has to be recovered with that
 * axis swap — getting it wrong silently rotates the whole height field ninety degrees away
 * from where the level zone, the texture and the vegetation all think it is.
 */
function useTerrainGeometry(segments: number, colors: TerrainColors): PlaneGeometry {
  return useMemo(() => {
    const span = GROUND_HALF * 2;
    const geometry = new PlaneGeometry(span, span, segments, segments);
    const macroDrift = makeTerrainHeightSampler(0x9a11);
    const macroEarth = makeTerrainHeightSampler(0x3c07);
    const position = geometry.attributes.position;

    const grass = hexToRgb(colors.grass);
    const dry = hexToRgb(colors.dry);
    const soil = hexToRgb(colors.soil);
    const tint = new Float32Array(position.count * 3);

    for (let i = 0; i < position.count; i += 1) {
      const worldX = SITE_CENTRE[0] + position.getX(i);
      const worldZ = SITE_CENTRE[2] - position.getY(i);

      // terrainSurface.ts is the single definition of relief; trees, shrubs, grass and the
      // fence all sample the same function, so nothing can float or sink relative to this.
      position.setZ(i, terrainRelief(worldX, worldZ));

      // The macro layer. Broad swathes of drier and greener ground, with earth showing
      // where the two coincide — sampled in world space over hundreds of units, so unlike
      // the 16-unit detail tile it never repeats. Stored as a MODULATION of the base hue
      // (hence the division by `grass`) rather than as a second opinion about the ground's
      // colour, so the palette stays in charge of what the ground fundamentally is.
      const drift = (macroDrift(worldX, worldZ) + 1) / 2;
      const earth = (macroEarth(worldX, worldZ) + 1) / 2;
      let colour = mix(grass, dry, smoothstep(0.35, 0.85, drift));
      colour = mix(colour, soil, smoothstep(0.72, 0.97, earth) * 0.7);

      tint[i * 3] = clamp01((colour.r / Math.max(1, grass.r)) * MACRO_MEAN);
      tint[i * 3 + 1] = clamp01((colour.g / Math.max(1, grass.g)) * MACRO_MEAN);
      tint[i * 3 + 2] = clamp01((colour.b / Math.max(1, grass.b)) * MACRO_MEAN);
    }

    position.needsUpdate = true;
    geometry.setAttribute('color', new BufferAttribute(tint, 3));
    geometry.computeVertexNormals();
    return geometry;
  }, [segments, colors]);
}

export function Airport() {
  const palette = useScenePalette();
  const quality = useQuality();
  const theme = useAppStore((state) => state.theme);

  const beltMask = useMemo(() => createBeltMask(), []);
  useEffect(() => () => beltMask.dispose(), [beltMask]);

  const plainColors = useMemo<TerrainColors>(
    () => ({
      grass: palette.ground,
      dry: palette.groundDry,
      soil: palette.groundSoil,
      stone: palette.groundStone,
    }),
    [palette.ground, palette.groundDry, palette.groundSoil, palette.groundStone],
  );

  const plantedColors = useMemo<TerrainColors>(
    () => ({
      grass: palette.groundBelt,
      dry: palette.groundDry,
      soil: palette.groundSoil,
      stone: palette.groundStone,
    }),
    [palette.groundBelt, palette.groundDry, palette.groundSoil, palette.groundStone],
  );

  // Relief and macro colour cost vertices, not fill, so the count scales with the tier's
  // overall budget. Even the lowest setting keeps a visible profile — a flat surround is
  // the specific thing being fixed here, so it is not what gets dropped first.
  const segments = quality.surfaceMapSize === 0 ? 72 : 152;
  const geometry = useTerrainGeometry(segments, plainColors);
  useEffect(() => () => geometry.dispose(), [geometry]);

  // Capped at 1024 regardless of tier: this is a JS pixel loop at mount, and past 1024 the
  // extra detail is invisible under the tiling while the hitch is not.
  const mapSize = Math.min(quality.surfaceMapSize, 1024);

  // Keyed on the theme because both map sets are painted FROM the palette — a day ground and
  // a night ground are different images, not one image at a different exposure.
  const plain = useMemo(() => {
    if (mapSize === 0) return null;
    return buildTerrainMaps({
      colors: plainColors,
      size: mapSize,
      repeat: [
        Math.max(1, Math.round((GROUND_HALF * 2) / TERRAIN_TILE)),
        Math.max(1, Math.round((GROUND_HALF * 2) / TERRAIN_TILE)),
      ],
      anisotropy: quality.anisotropy,
      seed: 0x51e0,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, mapSize, quality.anisotropy]);
  useEffect(() => () => plain?.dispose(), [plain]);

  const planted = useMemo(() => {
    if (mapSize === 0) return null;
    return buildTerrainMaps({
      colors: plantedColors,
      size: mapSize,
      repeat: [
        Math.max(1, Math.round(GREEN_BELT_WIDTH / TERRAIN_TILE)),
        Math.max(1, Math.round(GREEN_BELT_DEPTH / TERRAIN_TILE)),
      ],
      anisotropy: quality.anisotropy,
      // A different seed from the plain, or the belt's patches sit exactly on top of the
      // ones underneath and its fade reveals a ghost of itself.
      seed: 0xbe17,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, mapSize, quality.anisotropy]);
  useEffect(() => () => planted?.dispose(), [planted]);

  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[SITE_CENTRE[0], GROUND_Y, SITE_CENTRE[2]]}
        geometry={geometry}
        receiveShadow
      >
        {/* Where a generated albedo exists the base colour goes white, because three
            MULTIPLIES the two and tinting an already-coloured map crushes it toward black.
            vertexColors carries the macro layer, which multiplies in the same way. */}
        <meshStandardMaterial
          color={plain ? '#ffffff' : palette.ground}
          map={plain?.albedo ?? null}
          normalMap={plain?.normal ?? null}
          roughnessMap={plain?.roughness ?? null}
          vertexColors
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* The green belt — kept sward over the built site, with the plain beyond it left
          drier. Everything paved draws on top of this, so one rectangle yields both the
          surround and the infield grass between runway, taxiway and aprons. It stays flat
          because it covers the operational envelope, which is exactly the area held level. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[GREEN_BELT_CENTRE[0], BELT_Y, GREEN_BELT_CENTRE[2]]}
        receiveShadow
      >
        <planeGeometry args={[GREEN_BELT_WIDTH, GREEN_BELT_DEPTH]} />
        <meshStandardMaterial
          color={planted ? '#ffffff' : palette.groundBelt}
          map={planted?.albedo ?? null}
          normalMap={planted?.normal ?? null}
          roughnessMap={planted?.roughness ?? null}
          alphaMap={beltMask}
          transparent
          roughness={1}
          metalness={0}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

export { SITE_BOUNDS };
