import { useAppStore } from '@/store';

// Quality tiers — the enabler for everything cinematic.
//
// The scene renders ~135-165 draw calls with 18 dynamic lights at night before a single
// post-processing pass exists. Adding bloom, ambient occlusion, HDRI lighting and PBR
// materials roughly doubles that. Without a way to shed load, every one of those features
// is a liability on a modest machine rather than an improvement.
//
// HOT vs COLD is the load-bearing distinction:
//
//   HOT  — safe to change on any frame. dpr, shadows, instance counts, which post passes
//          run. These are the runtime watchdog's levers.
//   COLD — asset URLs and anything that re-suspends useGLTF. Changing one of these mid
//          session blanks the airport (the shared Suspense boundary nulls the terminal,
//          tower, hangar and fleet until the new asset resolves), so they are read ONCE
//          into MOUNT_TIER and the watchdog may never touch them.
//
// `high` is defined as EXACTLY today's values, so a machine on `high` renders a scene that
// is byte-identical to the one before tiers existed. That makes the first commit a no-op
// visually and every later phase a measurable delta against it.

export type QualityTier = 'low' | 'medium' | 'high' | 'ultra';

/** Ordered, so a tier can be compared (`TIER_ORDER[t] >= TIER_ORDER.high`). */
export const TIER_ORDER: Record<QualityTier, number> = {
  low: 0,
  medium: 1,
  high: 2,
  ultra: 3,
};

export const TIER_SEQUENCE: QualityTier[] = ['low', 'medium', 'high', 'ultra'];

export interface QualitySettings {
  /** Passed straight to <Canvas dpr>. R3F re-applies this reactively on change. */
  dpr: number | [number, number];
  /**
   * <Canvas shadows>. `false` disables the shadow map entirely; the string form picks the
   * algorithm. NEVER pass the boolean `true` — R3F maps it to PCFSoftShadowMap, which
   * three 0.185 has deprecated and silently coerces to PCFShadowMap anyway.
   */
  shadows: false | 'basic' | 'percentage' | 'soft' | 'variance';
  /** Directional key light shadow map resolution. 0 when shadows are off. */
  shadowMapSize: number;
  /** <ContactShadows resolution>. 0 unmounts the helper entirely. */
  contactShadowResolution: number;
  /** <Environment resolution> — the baked cube map size. */
  envResolution: number;
  /** Ambient dust motes. 0 unmounts. */
  sparkleCount: number;
  cloudPuffs: number;
  serviceVehicles: number;
  /** Real point lights on the airfield zones (one per zone at full quality). */
  zonePointLights: number;
  /** Floodlight spot lights. Their fixtures always render; this is the lit cost. */
  floodlightSpots: number;
  /** Cull runway/taxiway edge lights beyond this distance from the focused zone. */
  airfieldLightRadius: number;
  /** Cap on simultaneously drawn crowd figures. */
  crowdMaxVisible: number;
  /** Texture anisotropy, clamped against the renderer's real maximum at use time. */
  anisotropy: number;
  /** Whether the fleet casts directional shadows. */
  fleetCastShadow: boolean;

  // ── Vegetation ──────────────────────────────────────────────────────────────
  // Counts, not booleans: the environment should thin out on a weak machine rather than
  // disappear, because a treeless horizon is the prototype look the whole pass exists to
  // fix. Each is the `range` of an <Instances> block whose `limit` stays at the maximum —
  // growing a limit at runtime does not resize drei's buffers.
  /** Trees planted outside the operational envelope. */
  treeCount: number;
  /** Shrubs and low scrub, clustered around the tree bands. */
  shrubCount: number;
  /** Perimeter fence posts. 0 unmounts the fence entirely. */
  fencePosts: number;

  /**
   * How many parked aircraft may carry a standing label card at once.
   *
   * Each card is a drei <Html> — a real DOM node reprojected every frame — so this is a
   * DOM/compositor budget rather than a draw-call one. Past the cap, labels fall back to
   * hover-only; the cards that survive are the first N in fleet order, which is stable, so
   * the same aircraft do not flicker in and out of having a name.
   */
  labelBudget: number;

  // ── Post-processing (Phase 2+) ──────────────────────────────────────────────
  /** When false, no EffectComposer is constructed at all. */
  postProcessing: boolean;
  /** MSAA samples on the composer's render target. 0 means rely on FXAA instead. */
  postSamples: number;
  bloom: boolean;
  /** Bloom renders at this fraction of the canvas. 0.5 quarters its fill cost. */
  bloomScale: number;
  ambientOcclusion: boolean;
  aoScale: number;
  depthOfField: boolean;

  // ── Materials / lighting assets (Phase 3+) ──────────────────────────────────
  /** Real PBR map resolution for ground surfaces. 0 means colour only. */
  surfaceMapSize: 0 | 1024 | 2048;
  /** Tiled detail normal on .glb structures. */
  structureDetailNormal: boolean;
}

/** COLD settings. Read once at mount; changing one re-suspends and blanks the airport. */
export interface ColdQualitySettings {
  personModelUrl: string;
  /** null keeps the procedural Lightformer rig with no HDRI. */
  hdriResolution: null | '1k' | '2k';
}

const BASE: QualitySettings = {
  dpr: [1, 1.5] as [number, number],
  shadows: 'percentage',
  shadowMapSize: 2048,
  contactShadowResolution: 1024,
  envResolution: 256,
  sparkleCount: 120,
  cloudPuffs: 12,
  serviceVehicles: 4,
  zonePointLights: 7,
  floodlightSpots: 4,
  airfieldLightRadius: Infinity,
  crowdMaxVisible: 32,
  anisotropy: 8,
  fleetCastShadow: true,
  treeCount: 720,
  shrubCount: 420,
  fencePosts: 190,
  labelBudget: 16,
  postProcessing: true,
  postSamples: 4,
  bloom: true,
  bloomScale: 0.5,
  ambientOcclusion: true,
  aoScale: 0.5,
  depthOfField: false,
  surfaceMapSize: 2048,
  structureDetailNormal: true,
};

export const QUALITY_PRESETS: Record<QualityTier, QualitySettings> = Object.freeze({
  // Everything off that can be off. This is the tier a software renderer (SwiftShader,
  // llvmpipe) and any phone lands on, and it must stay genuinely usable there: no
  // composer is constructed at all, so the fragile-context crash path is never entered.
  low: Object.freeze({
    ...BASE,
    dpr: 0.75,
    shadows: false,
    shadowMapSize: 0,
    contactShadowResolution: 0,
    envResolution: 64,
    sparkleCount: 0,
    cloudPuffs: 0,
    serviceVehicles: 0,
    zonePointLights: 0,
    floodlightSpots: 0,
    airfieldLightRadius: 70,
    // Raised from 8: the crowd is now one figure per ASSIGNMENT rather than per employee, and
    // this cap is what decides how many of them are actually drawn. At 8 a roster large enough
    // to staff the apron had most of itself silently culled. They are instanced — one draw call
    // per part for the whole crowd — so the cost of the extra figures is vertex work, not draws.
    crowdMaxVisible: 24,
    anisotropy: 1,
    fleetCastShadow: false,
    // Still planted, just sparsely — a bare horizon reads as a bug, not as a low setting.
    treeCount: 150,
    shrubCount: 60,
    fencePosts: 70,
    // Hover-only labels on a software renderer: reprojecting a dozen DOM cards a frame is
    // real cost on the tier that has the least to spare.
    labelBudget: 0,
    postProcessing: false,
    postSamples: 0,
    bloom: false,
    ambientOcclusion: false,
    depthOfField: false,
    surfaceMapSize: 0,
    structureDetailNormal: false,
  }),
  medium: Object.freeze({
    ...BASE,
    dpr: 1,
    shadows: 'percentage',
    shadowMapSize: 1024,
    contactShadowResolution: 256,
    envResolution: 128,
    sparkleCount: 40,
    cloudPuffs: 6,
    serviceVehicles: 2,
    zonePointLights: 3,
    floodlightSpots: 2,
    airfieldLightRadius: 140,
    crowdMaxVisible: 16,
    anisotropy: 4,
    // No MSAA on the composer target; FXAA is appended after OutputPass instead.
    postSamples: 0,
    ambientOcclusion: false,
    surfaceMapSize: 1024,
    structureDetailNormal: false,
    treeCount: 420,
    shrubCount: 200,
    fencePosts: 130,
    labelBudget: 10,
  }),
  // EXACTLY today's scene. Changing anything here changes the baseline every later phase
  // is measured against.
  high: Object.freeze({ ...BASE }),
  ultra: Object.freeze({
    ...BASE,
    dpr: [1, 2] as [number, number],
    shadowMapSize: 4096,
    envResolution: 512,
    sparkleCount: 200,
    cloudPuffs: 18,
    serviceVehicles: 6,
    crowdMaxVisible: 64,
    anisotropy: 16,
    bloomScale: 1,
    aoScale: 1,
    depthOfField: true,
  }),
});

/**
 * HDRI IS DISABLED AT EVERY TIER, DELIBERATELY — and the machinery is kept.
 *
 * The probes are downloaded, credited and wired (public/hdri/, SceneCanvas's <Environment
 * files>), and drei composes them WITH the authored Lightformers exactly as intended. But
 * on this project's only available test renderer (SwiftShader, headless) loading an HDRI
 * through drei's Environment renders the canvas **pure white** — measured mean RGB 242 —
 * with or without the post-processing composer, and with no console error. It is the same
 * class of environment-specific failure as drei's <Text>/troika, which loses the context
 * here with two instances.
 *
 * A white canvas is the worst possible failure mode, and it cannot be verified as fixed on
 * any renderer available here. So the default ships the configuration that IS verified
 * good: procedural Lightformers (now including the new ring/circle specular emitters),
 * plus bloom.
 *
 * TO TRY IT ON A REAL GPU: set `hdriResolution: '1k'` on one tier below and reload. If the
 * scene renders, it works on that hardware; if it goes white, this is reproducing and the
 * value goes back to null. Nothing else needs changing.
 */
export const COLD_PRESETS: Record<QualityTier, ColdQualitySettings> = Object.freeze({
  low: Object.freeze({ personModelUrl: '/models/business-person-lod.glb', hdriResolution: null }),
  medium: Object.freeze({ personModelUrl: '/models/business-person-lod.glb', hdriResolution: null }),
  high: Object.freeze({ personModelUrl: '/models/business-person.glb', hdriResolution: null }),
  ultra: Object.freeze({ personModelUrl: '/models/business-person.glb', hdriResolution: null }),
});

/**
 * React consumers. Selects a PRIMITIVE from the store and indexes a frozen constant in the
 * component body — never derives an object inside the selector, which would return a new
 * reference every render and trip subscribeWithSelector into an infinite update loop.
 * The returned object is referentially stable per tier, so it is safe in a dep array.
 */
export function useQuality(): QualitySettings {
  const tier = useAppStore((state) => state.qualityTier);
  return QUALITY_PRESETS[tier];
}

export function useQualityTier(): QualityTier {
  return useAppStore((state) => state.qualityTier);
}

/** Per-frame consumers inside useFrame. Creates no subscription and no re-render. */
export function getQuality(): QualitySettings {
  return QUALITY_PRESETS[useAppStore.getState().qualityTier];
}

/**
 * COLD settings, resolved once per page load.
 *
 * Deliberately a module-level snapshot rather than a hook: an asset URL that changed
 * mid-session would re-suspend useGLTF and null the entire shared Suspense boundary —
 * the terminal, tower, hangar and fleet all vanish until it resolves. A manual tier
 * change that crosses a cold boundary therefore takes effect on the next reload, and the
 * HUD says so.
 */
let mountCold: ColdQualitySettings | null = null;
export function getColdQuality(): ColdQualitySettings {
  if (!mountCold) {
    mountCold = COLD_PRESETS[useAppStore.getState().qualityTier];
  }
  return mountCold;
}
