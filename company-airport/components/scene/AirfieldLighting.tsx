'use client';

import { useEffect, useMemo } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { AdditiveBlending, CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';

import {
  AERODROME_AREA,
  AIRPORT_ZONES,
  RUNWAYS,
  SERVICE_ROAD,
  TAXIWAY_ALPHA,
  ZONE_IDS,
  zoneFootprintBounds,
} from '@/lib/three/airportLayout';
import { gateApronFootprint } from '@/lib/three/gateLayout';
import { useScenePalette } from '@/lib/three/sceneTheme';
import { useAppStore } from '@/store';

// Apron floodlighting and street lights.
//
// Until now the only light fixtures in the scene were the control tower's beacon and the
// low edge lights along the runway and taxiway. Across a 336-unit site lit by one
// directional key that reads as an unlit field with a few glowing dots on it — the
// structures were visible, but nothing in the scene looked like it was LIT.
//
// Two layers do the work, and they are deliberately separate:
//
//   1. FIXTURES — masts with emissive heads, on every road, taxiway and zone perimeter.
//      Instanced (two draw calls for the whole airport) and free of any lighting cost,
//      because an emissive material illuminates nothing. This is what makes the site read
//      as an inhabited airfield rather than a model.
//   2. ILLUMINATION — a small number of real point lights, one per zone, hung at mast
//      height. This is what actually puts light on the apron. It is deliberately NOT one
//      light per mast: forty dynamic lights would cost far more than the whole rest of the
//      scene, and the eye cannot tell which fixture a pool of light came from anyway.
//
// Both switch off in day mode, where the sun does the work and lit lamps would read as
// someone having left them on.

const MAST_HEIGHT = 5.5;
const MAST_RADIUS_TOP = 0.09;
const MAST_RADIUS_BOTTOM = 0.16;
const HEAD_SIZE: [number, number, number] = [0.62, 0.18, 0.36];
/** Radius of the pool of light each mast throws on the ground. */
const POOL_RADIUS = 5.5;

/**
 * A soft radial falloff, drawn once and shared by every light pool.
 *
 * This is what actually sells a street light. A real point light per mast is unaffordable
 * (forty dynamic lights would cost more than the rest of the scene put together), and an
 * emissive lamp head on its own reads as a glowing box floating in the dark — the eye
 * needs to see light LANDING on something. One additive disc per mast costs a single
 * instanced draw for the whole airfield.
 */
export function createLightPoolTexture(): CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable — cannot build light pools.');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,0.85)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.34)');
  gradient.addColorStop(0.7, 'rgba(255,255,255,0.09)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

/**
 * ONE spacing for every linear run, and one setback.
 *
 * The perimeter road and Taxiway Alpha used to be lit at 34 and 46 units with setbacks of 2.2
 * and 4 — two rhythms, neither matching the other, which is what made the airfield's lighting
 * read as scattered rather than laid out. Both runs derive their own even step from their own
 * span (see lineOfMasts/columnOfMasts), so sharing the nominal spacing gives the whole site one
 * cadence without forcing either run to end short of its own limits.
 */
const ROAD_MAST_SPACING = 38;
/** How far off the centreline a mast stands. Shared, so no two runs disagree. */
const MAST_SETBACK = 2.6;
/** How far outside a zone's own footprint its corner masts stand. */
const ZONE_MAST_INSET = 3;
/**
 * Two masts closer together than this are the same fixture as far as the eye is concerned —
 * one from a road run, one from a zone corner it happens to pass. Keeping the first and
 * dropping the second is what removes the clumps.
 */
const MAST_MERGE_RADIUS = 9;

/** Lamps are cool-white floodlighting, not a status colour — teal stays reserved for ops. */
export const LAMP_COLOR = '#dce9f5';

interface Mast {
  position: [number, number, number];
  /** Heads point in toward whatever the mast lights. */
  yaw: number;
}


// ROUND, not FLOOR. Flooring the count always lands the realised step ABOVE the nominal
// spacing, and by a different amount on every run — a 220-unit road came out at 44 while a
// 270-unit taxiway came out at 38.6, which is what stopped the two runs sharing a cadence.
// Rounding puts every run's step as near the nominal as its own span allows.
function lineOfMasts(minX: number, maxX: number, z: number, spacing: number, offsetZ: number): Mast[] {
  const count = Math.max(2, Math.round((maxX - minX) / spacing) + 1);
  const step = (maxX - minX) / (count - 1);
  return Array.from({ length: count }, (_, i) => ({
    position: [minX + i * step, 0, z + offsetZ] as [number, number, number],
    yaw: offsetZ > 0 ? Math.PI : 0,
  }));
}

/** The same run, for the Z-aligned taxiway: masts march down it, set back to one side. *//** The same run, for the Z-aligned taxiway: masts march down it, set back to one side. */
function columnOfMasts(
  minZ: number,
  maxZ: number,
  x: number,
  spacing: number,
  offsetX: number,
): Mast[] {
  const count = Math.max(2, Math.round((maxZ - minZ) / spacing) + 1);
  const step = (maxZ - minZ) / (count - 1);
  return Array.from({ length: count }, (_, i) => ({
    position: [x + offsetX, 0, minZ + i * step] as [number, number, number],
    yaw: offsetX > 0 ? -Math.PI / 2 : Math.PI / 2,
  }));
}

export function AirfieldLighting() {
  const palette = useScenePalette();
  const flightOrder = useAppStore((state) => state.flightOrder);
  const showTaxiwayLights = useAppStore((state) => state.showTaxiwayLights);
  // How hard the fixtures are burning, 0..1 — see ScenePalette.fixtureGlow. This was
  // `theme === 'night'`, which had no way to express dawn and dusk, when an airfield is lit
  // AND the sky still has colour in it. 1 reproduces night exactly, 0 reproduces day.
  const glow = palette.fixtureGlow;
  const lit = glow > 0;

  const masts = useMemo<Mast[]>(() => {
    const out: Mast[] = [];

    // Street lights down the perimeter service road. ONE side, evenly spaced.
    //
    // They used to alternate sides by index, on the reasoning that a zig-zag reads as a road
    // rather than as a fence. It does not — it reads as untidy, which is the same lesson the
    // check-in queue aisles taught: offsetting every one the SAME way is what looks laid out
    // on purpose.
    out.push(
      ...lineOfMasts(
        SERVICE_ROAD.minX,
        SERVICE_ROAD.maxX,
        SERVICE_ROAD.centreZ,
        ROAD_MAST_SPACING,
        MAST_SETBACK,
      ),
    );

    // Taxiway floodlighting, set back on the apron side. Alpha runs along Z, so this is a
    // column of masts rather than a row.
    out.push(
      ...columnOfMasts(
        TAXIWAY_ALPHA.minZ,
        TAXIWAY_ALPHA.maxZ,
        TAXIWAY_ALPHA.centreX,
        ROAD_MAST_SPACING,
        -MAST_SETBACK,
      ),
    );

    // Four masts on the corners of every zone, standing in the clearance ring rather than
    // on the apron itself, so they never end up inside a building or under an aircraft.
    // FOUR masts around the whole operations compound, not four per zone. The service pad
    // and the fuel farm stand four units apart on one piece of hardstanding, so eight masts
    // between them lit the same yard twice.
    {
      const inset = ZONE_MAST_INSET;
      for (const [x, z] of [
        [AERODROME_AREA.minX - inset, AERODROME_AREA.minZ - inset],
        [AERODROME_AREA.maxX + inset, AERODROME_AREA.minZ - inset],
        [AERODROME_AREA.minX - inset, AERODROME_AREA.maxZ + inset],
        [AERODROME_AREA.maxX + inset, AERODROME_AREA.maxZ + inset],
      ] as const) {
        const centreX = (AERODROME_AREA.minX + AERODROME_AREA.maxX) / 2;
        const centreZ = (AERODROME_AREA.minZ + AERODROME_AREA.maxZ) / 2;
        out.push({
          position: [x, 0, z] as [number, number, number],
          yaw: Math.atan2(centreX - x, centreZ - z),
        });
      }
    }

    for (const id of ZONE_IDS) {
      // The compound's two zones are lit as one yard, above.
      if (id === 'servicePad' || id === 'fuelFarm') continue;
      const zone = AIRPORT_ZONES[id];
      const bounds =
        id === 'gateApron'
          ? (() => {
              const [w, d] = gateApronFootprint(flightOrder.length);
              return {
                minX: zone.centre[0] - w / 2,
                maxX: zone.centre[0] + w / 2,
                minZ: zone.centre[2] - d / 2,
                maxZ: zone.centre[2] + d / 2,
              };
            })()
          : zoneFootprintBounds(zone);
      const inset = ZONE_MAST_INSET;
      for (const [x, z] of [
        [bounds.minX - inset, bounds.minZ - inset],
        [bounds.maxX + inset, bounds.minZ - inset],
        [bounds.minX - inset, bounds.maxZ + inset],
        [bounds.maxX + inset, bounds.maxZ + inset],
      ] as const) {
        out.push({ position: [x, 0, z], yaw: Math.atan2(zone.centre[0] - x, zone.centre[2] - z) });
      }
    }

    return out;
  }, [flightOrder.length]);

  // Runway edge lighting stays the low teal beads in Airfield.tsx — real runways are not
  // floodlit from masts, and a row of tall poles beside the strip would look wrong.
  const runwayApproachMasts = useMemo<Mast[]>(
    () =>
      RUNWAYS.flatMap((runway) => [
        { position: [runway.centreX - runway.width - MAST_SETBACK, 0, runway.minZ - 8], yaw: Math.PI / 2 } as Mast,
        { position: [runway.centreX - runway.width - MAST_SETBACK, 0, runway.maxZ + 8], yaw: Math.PI / 2 } as Mast,
      ]),
    [],
  );

  /**
   * Every mast on the airfield, with the clumps taken out.
   *
   * Road runs, taxiway columns, zone corners and runway approaches are each laid out evenly on
   * their own, but they overlap: a corner mast frequently landed a metre or two from one on the
   * road passing it, giving two poles sharing one pool of light. Dropping the later of any such
   * pair is what makes the whole set read as evenly placed rather than as four systems stacked
   * on top of one another.
   */
  const allMasts = useMemo(() => {
    const merged: Mast[] = [];
    for (const mast of [...masts, ...runwayApproachMasts]) {
      const clash = merged.some(
        (kept) =>
          Math.hypot(kept.position[0] - mast.position[0], kept.position[2] - mast.position[2]) <
          MAST_MERGE_RADIUS,
      );
      if (!clash) merged.push(mast);
    }
    return merged;
  }, [masts, runwayApproachMasts]);

  const poolTexture = useMemo(() => createLightPoolTexture(), []);
  useEffect(() => () => poolTexture.dispose(), [poolTexture]);

  return (
    <group>
      {/* Poles. One instanced draw for every mast on the airfield. */}
      <Instances
        key={`pole-${allMasts.length}`}
        limit={allMasts.length}
        range={allMasts.length}
        frustumCulled={false}
        castShadow
      >
        <cylinderGeometry args={[MAST_RADIUS_TOP, MAST_RADIUS_BOTTOM, MAST_HEIGHT, 6]} />
        <meshStandardMaterial color={palette.structureMast} roughness={0.75} metalness={0.35} />
        {allMasts.map((mast, index) => (
          <Instance
            key={`pole-${index}`}
            position={[mast.position[0], MAST_HEIGHT / 2, mast.position[2]]}
            rotation={[0, mast.yaw, 0]}
          />
        ))}
      </Instances>

      {/* Lamp heads. Emissive only — they cost no lighting, they just read as lit. */}
      <Instances
        key={`head-${allMasts.length}`}
        limit={allMasts.length}
        range={allMasts.length}
        frustumCulled={false}
      >
        <boxGeometry args={HEAD_SIZE} />
        <meshStandardMaterial
          color={LAMP_COLOR}
          emissive={LAMP_COLOR}
          emissiveIntensity={2.2 * glow}
          toneMapped={false}
        />
        {allMasts.map((mast, index) => (
          <Instance
            key={`head-${index}`}
            position={[mast.position[0], MAST_HEIGHT + 0.1, mast.position[2]]}
            rotation={[0, mast.yaw, 0]}
          />
        ))}
      </Instances>

      {/* Light landing on the ground under every mast. Additive so it brightens the apron
          instead of painting a grey disc on it, and depthWrite off so the discs never
          fight the painted markings they overlap. */}
      {lit && (
        <Instances
          key={`pool-${allMasts.length}`}
          limit={allMasts.length}
          range={allMasts.length}
          frustumCulled={false}
        >
          <circleGeometry args={[POOL_RADIUS, 20]} />
          <meshBasicMaterial
            map={poolTexture}
            color={LAMP_COLOR}
            transparent
            opacity={0.5 * glow}
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
          {allMasts.map((mast, index) => (
            <Instance
              key={`pool-${index}`}
              position={[mast.position[0], 0.035, mast.position[2]]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          ))}
        </Instances>
      )}

      {/* The actual illumination: one real light per zone, hung at mast height. */}
      {lit &&
        showTaxiwayLights &&
        ZONE_IDS.map((id) => {
          const zone = AIRPORT_ZONES[id];
          const reach = Math.max(zone.footprint[0], zone.footprint[1]) * 1.5;
          return (
            <pointLight
              key={`zone-light-${id}`}
              position={[zone.centre[0], MAST_HEIGHT + 2, zone.centre[2]]}
              color={LAMP_COLOR}
              intensity={reach * 1.2 * glow}
              distance={reach}
              decay={2}
            />
          );
        })}
    </group>
  );
}
