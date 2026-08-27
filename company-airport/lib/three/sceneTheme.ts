'use client';

import { useEffect } from 'react';
import { Color, type Mesh, type MeshStandardMaterial, type Object3D } from 'three';

import { hashToUnitInterval } from '@/lib/hash';
import { LIVERY_WASH } from '@/lib/three/aircraftLayout';
import {
  IDENTITY,
  IDENTITY_ORDER,
  SCENE_THEMES,
  TYPE_LIVERY,
  type IdentityHue,
  type ScenePalette,
  type SceneTheme,
  type TypeLiveryKey,
} from '@/lib/three/palette';
import { useAppStore } from '@/store';
import type { ProjectType } from '@/types';

/**
 * The scene's half of the day/night switch. Selects the theme *name* (a primitive)
 * and indexes the palette table outside the selector — deriving the object inside
 * `useAppStore(...)` would hand back a fresh reference every render and trip
 * subscribeWithSelector into an update loop (see CLAUDE.md Gotchas).
 */
export function useScenePalette(): ScenePalette {
  const theme = useAppStore((state) => state.theme);
  return SCENE_THEMES[theme];
}

/**
 * Picks an entity's identity hue. Deterministic from its id, the same way gate assignment
 * and destination placement already are (lib/hash.ts) — so a project or an employee keeps
 * one colour for life, across reloads and across machines, with nothing persisted.
 *
 * `salt` separates the namespaces: without it an employee and a project sharing an id
 * prefix would draw the same hue, and more importantly the crowd and the fleet would
 * correlate for no reason.
 */
export function identityHueFor(id: string, salt: string): IdentityHue {
  const index = Math.floor(hashToUnitInterval(`${id}:${salt}`) * IDENTITY_ORDER.length);
  return IDENTITY_ORDER[Math.min(index, IDENTITY_ORDER.length - 1)];
}

const identityCache = new Map<string, string>();
const scratchWhite = new Color('#ffffff');

/**
 * The theme-adjusted value of an identity hue.
 *
 * Both themes shift LIGHTNESS ONLY — night lifts the hue so it survives a dim key against a
 * near-black apron, day sinks it so it does not dissolve into pale concrete. Hue and
 * saturation are held fixed on purpose: a project whose colour changed with the time of day
 * would stop being that project's colour, which is the whole point of the family.
 *
 * Results are memoised because this is called from render paths that run per instance per
 * theme, and the input space is six hues by two themes.
 */
export function identityFor(theme: SceneTheme, hue: IdentityHue): string {
  const key = `${theme}:${hue}`;
  const cached = identityCache.get(key);
  if (cached) return cached;

  const shifted = new Color(IDENTITY[hue]);
  const hsl = { h: 0, s: 0, l: 0 };
  shifted.getHSL(hsl);
  shifted.setHSL(hsl.h, hsl.s, Math.min(Math.max(hsl.l + SCENE_THEMES[theme].identityShift, 0.05), 0.95));

  const value = `#${shifted.getHexString()}`;
  identityCache.set(key, value);
  return value;
}

/** Which livery a project wears. Null projectType is a real state, not a missing value. */
function liveryKeyFor(projectType: ProjectType | null): TypeLiveryKey {
  if (projectType === 'Client Project') return 'clientProject';
  if (projectType === 'Company Product') return 'companyProduct';
  return 'unclassified';
}

/**
 * A project's hull colour: its TYPE's livery, washed toward white so it multiplies into
 * the livery texture as paint rather than as a filter. Shared between the instanced fleet
 * and the de-instanced hero aircraft — if the two computed it separately the selected
 * aircraft would change colour the moment it was towed out of the row.
 *
 * This used to take a fleet index and pick from IDENTITY. Two things came of the change.
 * The obvious one is that the fleet now reads as client-versus-product at a glance. The
 * quieter one is a bug fix: AircraftInstances passes the FILTERED order, so an
 * index-derived colour renumbered every hull the moment someone clicked a filter chip.
 * Colour no longer depends on any index, so that class of bug is gone by construction.
 */
export function liveryColorFor(theme: SceneTheme, projectType: ProjectType | null): string {
  const key = liveryKeyFor(projectType);
  const cacheKey = `livery:${theme}:${key}`;
  const cached = identityCache.get(cacheKey);
  if (cached) return cached;

  // Lightness-only theme shift, exactly as identityFor does it for the identity family:
  // a project whose colour moved with the time of day would stop being that colour.
  const color = new Color(TYPE_LIVERY[key].hull);
  const shift = SCENE_THEMES[theme].identityShift;
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);
  color.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + shift)));

  const value = `#${color.lerp(scratchWhite, LIVERY_WASH).getHexString()}`;
  identityCache.set(cacheKey, value);
  return value;
}

/**
 * The emissive accent that goes with a livery — cyan for client work, magenta for internal
 * product, and nothing at all for unclassified.
 *
 * Note where this can and cannot be used. An InstancedMesh carries ONE per-instance colour
 * attribute, which multiplies the material's base colour; there is no per-instance
 * emissive, and splitting the hull material per type would double the fleet's draw calls
 * and glow the whole fuselage besides. So the accent lands on things that are their own
 * geometry — the stand ring and the tail beacon, both unlit MeshBasicMaterial where the
 * per-instance colour IS the emitted look and bloom picks it up — plus the de-instanced
 * hero aircraft, which has a material of its own to give real emissive trim to.
 */
export function liveryAccentFor(projectType: ProjectType | null): string | null {
  return TYPE_LIVERY[liveryKeyFor(projectType)].accent;
}

/** Hook form, for components that already read the theme. */
export function useIdentityColor(id: string, salt: string): string {
  const theme = useAppStore((state) => state.theme);
  return identityFor(theme, identityHueFor(id, salt));
}

/**
 * Structures baked into .glb files carry their own materials from the generator (or from
 * whatever third-party asset was dropped in), so unlike procedural meshes they cannot read
 * a colour prop off the palette. Re-tint them instead: remember each material's authored
 * colour the first time it is seen, then blend that toward a theme value.
 *
 * The target is a PARAMETER, not a fixed `palette.slate`. Every structure used to be blended
 * toward that one value, which is exactly why the airport read as a single material — all
 * slate at night, all near-white by day, with the terminal indistinguishable from the hangar.
 * Callers now pass their own role colour from ScenePalette (structureTerminal, structureTower,
 * structureHangar, structureTank), so each family keeps an identity in both themes.
 *
 * Blending rather than replacing keeps whatever tonal variation the asset author built in (a
 * roofline lighter than a shell stays lighter than the shell); replacing outright would
 * flatten every structure to one silhouette-less block.
 *
 * The originals live in a module-level WeakMap keyed by material, not in a ref, because
 * `useGLTF` hands back ONE cached Object3D per URL that every mount shares — a per-mount
 * ref would re-capture already-tinted colours as if they were the originals, and the
 * structures would drift lighter on every remount.
 */
/**
 * Every property this helper writes must be cached BEFORE the first write.
 *
 * useGLTF returns one shared Object3D per URL, so these materials are reused across
 * remounts and across every consumer of the same asset. The colour cache existed for that
 * reason; extending the helper to write roughness/metalness/envMapIntensity without
 * extending the cache would let each remount tint on top of the last one and drift.
 */
interface OriginalSurface {
  color: Color;
  roughness: number;
  metalness: number;
  envMapIntensity: number;
}

const ORIGINAL_SURFACES = new WeakMap<MeshStandardMaterial, OriginalSurface>();
const scratch = new Color();

export interface StructureSurfaceOptions {
  blend?: number;
  /**
   * How strongly this surface reflects the environment probe. This is the single highest-
   * value number in the material pass: it defaults to 1 everywhere, which is why bare
   * metal fuel tanks and glazed tower cabs read as painted cardboard. Raising it per role
   * is what makes the HDRI and the ring emitters visible at all.
   */
  envMapIntensity?: number;
  roughness?: number;
  metalness?: number;
}

export function useThemedStructureTint(
  scene: Object3D | null | undefined,
  targetColor: string,
  blendOrOptions: number | StructureSurfaceOptions = 0.85,
): void {
  const options = typeof blendOrOptions === 'number' ? { blend: blendOrOptions } : blendOrOptions;
  const blend = options.blend ?? 0.85;
  const { envMapIntensity, roughness, metalness } = options;

  useEffect(() => {
    if (!scene) return;
    const target = scratch.set(targetColor);

    scene.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const raw of materials) {
        const material = raw as MeshStandardMaterial;
        if (!material?.color) continue;
        let original = ORIGINAL_SURFACES.get(material);
        if (!original) {
          original = {
            color: material.color.clone(),
            roughness: material.roughness,
            metalness: material.metalness,
            envMapIntensity: material.envMapIntensity,
          };
          ORIGINAL_SURFACES.set(material, original);
        }
        material.color.copy(original.color).lerp(target, blend);
        material.envMapIntensity = envMapIntensity ?? original.envMapIntensity;
        material.roughness = roughness ?? original.roughness;
        material.metalness = metalness ?? original.metalness;
        material.needsUpdate = true;
      }
    });
  }, [scene, targetColor, blend, envMapIntensity, roughness, metalness]);
}
