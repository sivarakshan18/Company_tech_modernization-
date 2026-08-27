import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';

// Procedural ground maps — the answer to "the terrain is one flat green rectangle".
//
// WHY PROCEDURAL RATHER THAN A DOWNLOADED PBR SET. The day/night colour language is
// authored (lib/three/palette.ts owns `ground`/`groundBelt`, and each theme adjusts
// LIGHTNESS only so a surface keeps its identity across the two rigs). A photographed
// albedo brings its own colour AND its own baked lighting, so it would either fight the
// palette or have to be desaturated until nothing of it survived. Generating the albedo
// from the palette's own hexes keeps that language intact and gives both themes a correct
// ground for free — and it is what actually delivers the variation the flat plane lacks:
// dry patches, exposed soil, darker hollows, stones and debris.
//
// DETERMINISTIC BY CONSTRUCTION. Everything below is driven by a seeded PRNG, never
// Math.random — the same seed yields the same ground on every render, reload and machine.
// That matters beyond tidiness: this repo has already shipped one hydration failure, and
// nothing here may reintroduce a server/client divergence. It is also all client-side (a
// 2D canvas), so it never runs during SSR at all.
//
// A 2D canvas texture is a sanctioned way to generate imagery in this scene — it is an
// ordinary texture upload. The banned pipeline is drei's <Text>/troika SDF path, which
// loses the WebGL context on this machine's software renderer.

/** mulberry32 — small, fast, and fully determined by its seed. */
function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One octave: a lattice of random values, sampled with smoothstep interpolation. */
interface Lattice {
  size: number;
  values: Float32Array;
}

function makeLattice(rng: () => number, size: number): Lattice {
  const values = new Float32Array(size * size);
  for (let i = 0; i < values.length; i += 1) values[i] = rng();
  return { size, values };
}

/**
 * Sample a lattice at normalised (x, y). Indices wrap, so every octave — and therefore the
 * whole fBm stack — tiles seamlessly. That is required, not cosmetic: these maps are
 * repeated dozens of times across the site and a seam would draw a grid over the airfield.
 */
function sampleLattice(lattice: Lattice, x: number, y: number): number {
  const { size, values } = lattice;
  const fx = x * size;
  const fy = y * size;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const c0 = ((x0 % size) + size) % size;
  const c1 = (c0 + 1) % size;
  const r0 = ((y0 % size) + size) % size;
  const r1 = (r0 + 1) % size;
  const v00 = values[r0 * size + c0];
  const v10 = values[r0 * size + c1];
  const v01 = values[r1 * size + c0];
  const v11 = values[r1 * size + c1];
  return (v00 * (1 - sx) + v10 * sx) * (1 - sy) + (v01 * (1 - sx) + v11 * sx) * sy;
}

/** Fractional Brownian motion over a prebuilt octave stack, normalised to 0..1. */
function fbm(octaves: Lattice[], x: number, y: number): number {
  let sum = 0;
  let amplitude = 1;
  let total = 0;
  for (const octave of octaves) {
    sum += sampleLattice(octave, x, y) * amplitude;
    total += amplitude;
    amplitude *= 0.5;
  }
  return sum / total;
}

function buildOctaves(rng: () => number, sizes: number[]): Lattice[] {
  return sizes.map((size) => makeLattice(rng, size));
}

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): Rgb {
  const value = parseInt(hex.replace('#', ''), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export interface TerrainColors {
  /** Healthy planted ground — the dominant hue. */
  grass: string;
  /** Sun-bleached / dry patches. */
  dry: string;
  /** Exposed soil showing through worn areas. */
  soil: string;
  /** Small stones and grit. */
  stone: string;
}

export interface TerrainMaps {
  albedo: CanvasTexture;
  normal: CanvasTexture;
  roughness: CanvasTexture;
  dispose: () => void;
}

export interface TerrainMapOptions {
  colors: TerrainColors;
  /** Albedo resolution. The normal/roughness maps are generated at half this. */
  size: number;
  /** How many times the set tiles across [width, depth]. Per-axis so a non-square site
   *  still gets square tiles — one scalar stretches the grain along the longer side. */
  repeat: [number, number];
  anisotropy: number;
  seed?: number;
}

/**
 * Build the albedo / normal / roughness set for undeveloped ground.
 *
 * The low-frequency fields are evaluated on a coarse grid and bilinearly upsampled into the
 * canvas rather than being sampled per pixel. Ground colour variation IS low frequency, so
 * the result is indistinguishable, and it turns roughly twelve million noise samples into
 * about seventy thousand — the difference between a visible hitch at mount and no hitch.
 * Per-pixel work is then limited to the speckle, which is a cheap integer hash.
 */
export function buildTerrainMaps(options: TerrainMapOptions): TerrainMaps {
  const { colors, size, repeat, anisotropy, seed = 0x5eed } = options;
  const rng = makeRng(seed);

  // Three independent fields so patches, dryness and wear are uncorrelated — sharing one
  // field makes every dry area also a soil area, which reads as a single stain rather than
  // as ground.
  // HIGH FREQUENCY ONLY — this is the single most important choice in the file.
  //
  // These fields are tiled well over a hundred times across the ground, and a repeat is
  // exactly as legible as the size of the features in it. The first version used coarse
  // lattices (3, 4, 5), which put metre-scale blobs into a 16-unit tile and produced a
  // ground that read as patterned wallpaper — the same recognisable shape marching across
  // the whole site. Every octave here is now fine enough that one feature is roughly a
  // world unit across, which the eye reads as ground texture rather than as a motif.
  //
  // The large, deliberately visible variation is not missing — it lives in the macro
  // vertex-colour layer in components/scene/Airport.tsx, which is sampled in world space
  // over a single mesh and therefore never repeats at all.
  const patchField = buildOctaves(rng, [16, 32, 64]);
  const dryField = buildOctaves(rng, [12, 24, 48]);
  const wearField = buildOctaves(rng, [20, 40, 80]);
  const heightField = buildOctaves(rng, [16, 32, 64, 128]);

  const grass = hexToRgb(colors.grass);
  const dry = hexToRgb(colors.dry);
  const soil = hexToRgb(colors.soil);
  const stone = hexToRgb(colors.stone);

  // ── Coarse fields, upsampled ────────────────────────────────────────────────
  const coarse = 128;
  const patch = new Float32Array(coarse * coarse);
  const dryness = new Float32Array(coarse * coarse);
  const wear = new Float32Array(coarse * coarse);
  for (let y = 0; y < coarse; y += 1) {
    for (let x = 0; x < coarse; x += 1) {
      const u = x / coarse;
      const v = y / coarse;
      const i = y * coarse + x;
      patch[i] = fbm(patchField, u, v);
      dryness[i] = fbm(dryField, u, v);
      wear[i] = fbm(wearField, u, v);
    }
  }

  const bilinear = (field: Float32Array, u: number, v: number): number => {
    const fx = u * coarse;
    const fy = v * coarse;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const c0 = ((x0 % coarse) + coarse) % coarse;
    const c1 = (c0 + 1) % coarse;
    const r0 = ((y0 % coarse) + coarse) % coarse;
    const r1 = (r0 + 1) % coarse;
    const v00 = field[r0 * coarse + c0];
    const v10 = field[r0 * coarse + c1];
    const v01 = field[r1 * coarse + c0];
    const v11 = field[r1 * coarse + c1];
    return (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
  };

  // ── Albedo ──────────────────────────────────────────────────────────────────
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext('2d');
  if (!albedoCtx) throw new Error('2D canvas context unavailable — cannot build terrain maps.');
  const albedoImage = albedoCtx.createImageData(size, size);
  const albedoData = albedoImage.data;

  const roughCanvas = document.createElement('canvas');
  const roughSize = Math.max(64, size >> 1);
  roughCanvas.width = roughSize;
  roughCanvas.height = roughSize;
  const roughCtx = roughCanvas.getContext('2d');
  if (!roughCtx) throw new Error('2D canvas context unavailable — cannot build terrain maps.');
  const roughImage = roughCtx.createImageData(roughSize, roughSize);
  const roughData = roughImage.data;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const p = bilinear(patch, u, v);
      const d = bilinear(dryness, u, v);
      const w = bilinear(wear, u, v);

      // Grass -> dry grass, then soil showing through only where wear is high. Ordered so
      // soil reads as ground exposed THROUGH the sward rather than as a third colour mixed
      // evenly with it.
      // DELIBERATELY LOW CONTRAST. This map is tiled well over a hundred times across the
      // site, and contrast is what makes a repeat READABLE — the first version carried
      // strong patches and the ground came back looking like wallpaper. The large, obvious
      // variation belongs to the macro layer (vertex colour, non-repeating); this layer
      // only has to keep the surface from being one flat value up close.
      let colour = mix(grass, dry, smoothstep(0.42, 0.78, d) * 0.5);
      colour = mix(colour, soil, smoothstep(0.66, 0.92, w) * 0.55);

      // Broad tonal drift, so even uniform sward is never one flat value.
      const shade = 0.96 + p * 0.09;
      let r = colour.r * shade;
      let g = colour.g * shade;
      let b = colour.b * shade;

      // Speckle: stones and dark organic debris. A cheap integer hash at full resolution —
      // this is the only per-pixel noise, and it is what stops the ground reading as an
      // airbrushed gradient when the camera comes close.
      let h = (x * 73856093) ^ (y * 19349663);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      const grit = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
      if (grit > 0.9975) {
        const t = 0.55 + grit * 0.4;
        r = r + (stone.r - r) * t;
        g = g + (stone.g - g) * t;
        b = b + (stone.b - b) * t;
      } else if (grit < 0.02) {
        const t = 0.3;
        r *= 1 - t * 0.55;
        g *= 1 - t * 0.55;
        b *= 1 - t * 0.55;
      }

      // Pre-multiplied against the macro vertex-colour layer's mean (see MACRO_MEAN in
      // components/scene/Airport.tsx) so the two compose back to the palette's own value
      // instead of landing a shade under it.
      const i = (y * size + x) * 4;
      albedoData[i] = Math.min(255, r * 1.1);
      albedoData[i + 1] = Math.min(255, g * 1.1);
      albedoData[i + 2] = Math.min(255, b * 1.1);
      albedoData[i + 3] = 255;
    }
  }
  albedoCtx.putImageData(albedoImage, 0, 0);

  // ── Roughness ───────────────────────────────────────────────────────────────
  // Grass is almost fully rough; exposed soil and stone are marginally less so. The point
  // is that roughness VARIES at all — a constant value is what makes a large surface read
  // as a single sheet of material under a moving key light.
  for (let y = 0; y < roughSize; y += 1) {
    const v = y / roughSize;
    for (let x = 0; x < roughSize; x += 1) {
      const u = x / roughSize;
      const w = bilinear(wear, u, v);
      const d = bilinear(dryness, u, v);
      const value = 255 * clamp01(0.99 - smoothstep(0.6, 0.9, w) * 0.22 - d * 0.05);
      const i = (y * roughSize + x) * 4;
      roughData[i] = value;
      roughData[i + 1] = value;
      roughData[i + 2] = value;
      roughData[i + 3] = 255;
    }
  }
  roughCtx.putImageData(roughImage, 0, 0);

  // ── Normal ──────────────────────────────────────────────────────────────────
  // Sobel over the height field. Tangent-space OpenGL convention (+Y up) — the DirectX
  // convention inverts green and lights the surface backwards in a way that looks almost
  // right, which is exactly why it has to be stated rather than assumed.
  const normalSize = Math.max(128, size >> 1);
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = normalSize;
  normalCanvas.height = normalSize;
  const normalCtx = normalCanvas.getContext('2d');
  if (!normalCtx) throw new Error('2D canvas context unavailable — cannot build terrain maps.');
  const normalImage = normalCtx.createImageData(normalSize, normalSize);
  const normalData = normalImage.data;
  const step = 1 / normalSize;
  // HIGH FREQUENCY ONLY, and gently. The first version blended the coarse height field in
  // at 0.6, which put large soft undulations into a map that tiles every 16 units — and a
  // repeated low-frequency normal is far more legible than a repeated albedo, because
  // lighting amplifies it. What a ground normal is actually for is tuft-scale relief you
  // notice when the camera comes close, so only the fine octaves contribute.
  const strength = 1.1;

  for (let y = 0; y < normalSize; y += 1) {
    const v = y / normalSize;
    for (let x = 0; x < normalSize; x += 1) {
      const u = x / normalSize;
      // Blend the coarse height with a finer octave so the normal carries close-range tuft
      // detail the albedo's low-frequency fields cannot express.
      const at = (uu: number, vv: number) =>
        sampleLattice(heightField[2], uu * 2, vv * 2) * 0.35 +
        sampleLattice(heightField[3], uu * 4, vv * 4) * 0.65;
      const dx = at(u + step, v) - at(u - step, v);
      const dy = at(u, v + step) - at(u, v - step);
      let nx = -dx * strength;
      let ny = -dy * strength;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      const i = (y * normalSize + x) * 4;
      normalData[i] = (nx * 0.5 + 0.5) * 255;
      normalData[i + 1] = (ny * 0.5 + 0.5) * 255;
      normalData[i + 2] = (nz / len) * 0.5 * 255 + 127.5;
      normalData[i + 3] = 255;
    }
  }
  normalCtx.putImageData(normalImage, 0, 0);

  const finish = (canvas: HTMLCanvasElement, srgb: boolean): CanvasTexture => {
    const texture = new CanvasTexture(canvas);
    // Colour space is not cosmetic: an albedo must be sRGB, and a normal or roughness map
    // must stay linear. Tagging a normal map sRGB renders NEARLY right and is subtly wrong
    // over the whole surface.
    if (srgb) texture.colorSpace = SRGBColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
    // Mipmaps kept on purpose. At this tiling a mip-less ground crawls with shimmer the
    // moment the camera moves — the reason Airport.tsx's survey grid uses LinearFilter is
    // that it is a thin line pattern, and that choice must not be copied here.
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = anisotropy;
    texture.needsUpdate = true;
    return texture;
  };

  const albedo = finish(albedoCanvas, true);
  const normal = finish(normalCanvas, false);
  const roughness = finish(roughCanvas, false);

  return {
    albedo,
    normal,
    roughness,
    dispose: () => {
      albedo.dispose();
      normal.dispose();
      roughness.dispose();
    },
  };
}

/**
 * A deterministic, world-space height field for the ground AROUND the airfield.
 *
 * Returns roughly -1..1 at a given world (x, z); the caller scales it and decides where it
 * is allowed to apply. It is deliberately low frequency: the brief is gentle slopes and
 * shallow depressions, not terrain. Anything sharper would also fight the fact that every
 * paved surface in this scene is a flat plane at y = 0.
 */
export function makeTerrainHeightSampler(seed = 0x7e44a1): (x: number, z: number) => number {
  const rng = makeRng(seed);
  const octaves = buildOctaves(rng, [4, 8, 16]);
  /** World units covered by one full period of the coarsest octave. */
  const scale = 520;
  return (x: number, z: number) => fbm(octaves, x / scale, z / scale) * 2 - 1;
}
