// Spatial tech-to-part mapping (ARCHITECTURE.md Section F / module spec): each
// TechCategory always explodes to the same recognizable aircraft position/shape.
// There are 7 TechCategory values and 9 named slots in the spec (Fuselage/Cargo Hold
// aren't tech-mapped — Fuselage stays the fixed "Core Platform" base body, Cargo Hold
// has no current data-model equivalent). "APIs & Gateway Integrations" (Wings) has no
// matching TechCategory in types/index.ts, so the `security` category — Vault-style
// secrets/gateway tooling — occupies that slot instead.
import { IDENTITY } from '@/lib/three/palette';
import type { TechCategory } from '@/types';

export type PartShape = 'box' | 'cylinder';

export interface PartSlot {
  label: string;
  shape: PartShape;
  /** box: [width, height, depth]. cylinder: [radiusTop, radiusBottom, height]. */
  size: [number, number, number];
  rotation: [number, number, number];
  restOffset: [number, number, number];
  explodeDir: [number, number, number];
  explodeDistance: number;
  /** A second techStack entry of the same category mirrors across the z axis (e.g. left/right engine). */
  mirrorZ?: boolean;
}

// Rest offsets are authored against the MEASURED airframe, not against a guess:
// x in [-1.73, +1.73] with the NOSE at +x and the tail fin apex at x = -1.55, y in
// [-0.46, +0.84] (belly to fin), z in +/-1.87 with the wing root at x ~ -0.43. Parts that
// sat outside that envelope — navigation at x = 1.9 is past the nose, engines and wings at
// x = +0.15 are a wingspan forward of the actual wing box — read as debris orbiting an
// aeroplane rather than as an aeroplane taken apart.
//
// Explode distances are likewise sized to the hull. They used to reach 1.9 on top of a rest
// offset of 1.9, putting a part nearly twice the nose distance out; with several slots all
// pushing +x they arrived as one clump ahead of the aircraft. Every slot now leaves along a
// distinct axis, and no part travels further than about two thirds of the hull's half-length.
export const PART_SLOT_BY_TECH_CATEGORY: Record<TechCategory, PartSlot> = {
  frontend: {
    label: 'Cockpit — Frontend Application',
    shape: 'box',
    size: [0.55, 0.42, 0.48],
    rotation: [0, 0, 0],
    restOffset: [1.3, 0.18, 0],
    explodeDir: [0.85, 0.5, 0],
    explodeDistance: 1.0,
  },
  backend: {
    label: 'Engines — Backend Services / Microservices',
    shape: 'cylinder',
    size: [0.24, 0.24, 0.9],
    rotation: [0, 0, Math.PI / 2],
    // Under the wing, aft of the fuselage midpoint — where the pylons actually are.
    restOffset: [-0.25, -0.3, 0.8],
    explodeDir: [0.1, -0.45, 1],
    explodeDistance: 1.15,
    mirrorZ: true,
  },
  'ai-ml': {
    label: 'Navigation — AI/ML Models & Pipelines',
    shape: 'box',
    size: [0.4, 0.32, 0.34],
    rotation: [0, 0, 0],
    restOffset: [0.95, 0.3, 0],
    // Both dorsal slots leave upward, so they are separated on z as well — sharing an
    // axis is what made navigation and avionics read as one object in two halves.
    explodeDir: [0.35, 0.9, 0.4],
    explodeDistance: 1.0,
  },
  database: {
    label: 'Fuel System — Database & Storage',
    shape: 'box',
    size: [0.6, 0.28, 0.5],
    rotation: [0, 0, 0],
    // The wing box, which is where the tanks are — and separated from the landing gear
    // below by leaving backwards rather than straight down.
    restOffset: [-0.5, -0.36, 0],
    explodeDir: [-0.6, -0.9, 0],
    explodeDistance: 1.15,
  },
  infrastructure: {
    label: 'Avionics — Cloud Infrastructure',
    shape: 'box',
    size: [0.5, 0.32, 0.44],
    rotation: [0, 0, 0],
    restOffset: [0.05, 0.32, 0],
    explodeDir: [-0.3, 0.9, -0.45],
    explodeDistance: 1.15,
  },
  devops: {
    label: 'Landing Gear — DevOps & CI/CD Pipelines',
    shape: 'cylinder',
    size: [0.08, 0.1, 0.6],
    rotation: [0, 0, 0],
    restOffset: [0.1, -0.5, 0],
    explodeDir: [0.3, -1, 0],
    explodeDistance: 0.95,
  },
  security: {
    label: 'Wings — Security & Gateway',
    shape: 'box',
    size: [1.5, 0.12, 1.1],
    rotation: [0, 0, 0],
    restOffset: [-0.45, -0.08, 1.15],
    explodeDir: [0, -0.15, 1],
    explodeDistance: 1.45,
    mirrorZ: true,
  },
};

export interface PartLayout {
  restOffset: [number, number, number];
  explodeDir: [number, number, number];
  explodeDistance: number;
}

export function getPartLayout(category: TechCategory, occurrenceIndex: number): PartLayout {
  const slot = PART_SLOT_BY_TECH_CATEGORY[category];
  const mirror = Boolean(slot.mirrorZ) && occurrenceIndex % 2 === 1;
  const sign = mirror ? -1 : 1;
  return {
    restOffset: [slot.restOffset[0], slot.restOffset[1], slot.restOffset[2] * sign],
    explodeDir: normalize([slot.explodeDir[0], slot.explodeDir[1], slot.explodeDir[2] * sign]),
    explodeDistance: slot.explodeDistance,
  };
}

export function getPartSlot(category: TechCategory): PartSlot {
  return PART_SLOT_BY_TECH_CATEGORY[category];
}

function normalize([x, y, z]: [number, number, number]): [number, number, number] {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

export interface TechMaterial {
  color: string;
  emissiveIntensity: number;
  roughness: number;
  pulse: boolean;
}

// modernizationScore (0..1, AI-service-derived) drives the base glow-vs-dull material
// treatment (ARCHITECTURE.md Section F). lifecycleState additionally marks fully
// "Deprecated" tech with a slow emissive pulse, distinct from merely legacy-but-supported.
/**
 * How an exploded technology part is painted.
 *
 * SCOPE CHANGE. This used to encode MODERNIZATION: a healthy component was teal, a
 * middling one desaturated toward slate, and a failing one turned warning red, with a
 * pulse for anything deprecated. That made the breakdown a lifecycle dashboard rendered in
 * 3D — exactly the reading the product has moved away from.
 *
 * A part is now painted by its CATEGORY, which is what the exploded view is for: showing
 * which piece of the aircraft corresponds to which layer of the stack. Colour identifies a
 * kind of technology, never a verdict on it — so these come from the IDENTITY family (the
 * material channel, hue-disjoint from every status colour) rather than from emerald/amber/
 * coral, and no part can be misread as "at risk".
 */
export function getTechMaterial(category: TechCategory): TechMaterial {
  const color = CATEGORY_COLOR[category] ?? IDENTITY.steel;
  return { color, emissiveIntensity: 0.12, roughness: 0.55, pulse: false };
}

const CATEGORY_COLOR: Record<TechCategory, string> = {
  frontend: IDENTITY.indigo,
  backend: IDENTITY.steel,
  database: IDENTITY.plum,
  infrastructure: IDENTITY.sage,
  'ai-ml': IDENTITY.ochre,
  devops: IDENTITY.rust,
  security: IDENTITY.plum,
};
