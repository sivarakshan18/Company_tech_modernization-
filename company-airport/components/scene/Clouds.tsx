'use client';

import { Instance, Instances } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Object3D } from 'three';

import { CONTENT_BOUNDS } from '@/lib/three/airportLayout';
import { hashToUnitInterval } from '@/lib/hash';
import { SCENE_THEMES } from '@/lib/three/palette';
import { useQuality } from '@/lib/three/quality';
import { useAppStore } from '@/store';

// High drifting cloud, for the sky the departures climb into.
//
// Flat-shaded instanced blobs rather than a volumetric or billboard system: bloom and any
// other postprocessing crash the canvas at this repo's three.js version (CLAUDE.md), so
// "atmosphere" here has to be geometry. One <Instances> block, one useFrame, no lights —
// the same budget rule the trees and light masts follow.
//
// They sit well above everything and drift slowly enough to read as weather rather than as
// objects moving through the scene.

const PUFF_COUNT = 12;
const ALTITUDE_MIN = 78;
const ALTITUDE_MAX = 132;
/** Units per second. A cloud that visibly races is a distraction, not a sky. */
const DRIFT_SPEED = 1.4;

interface Puff {
  x: number;
  y: number;
  z: number;
  scale: [number, number, number];
  speed: number;
}

export function Clouds() {
  const quality = useQuality();
  const enabled = useAppStore((state) => state.showAtmosphere);
  const theme = useAppStore((state) => state.theme);

  const refs = useRef<(Object3D | null)[]>([]);

  // A band wider than the site so puffs enter and leave frame rather than popping at the
  // edges of the built area.
  const spanX = (CONTENT_BOUNDS.maxX - CONTENT_BOUNDS.minX) * 2.2;
  const minX = CONTENT_BOUNDS.minX - spanX * 0.3;

  const puffs = useMemo<Puff[]>(
    () =>
      Array.from({ length: PUFF_COUNT }, (_, index) => {
        // Kept modest on purpose: these are large TRANSPARENT surfaces, so their cost is
        // fill rate, not vertices — doubling the width quadruples the pixels blended.
        const width = 22 + hashToUnitInterval(`cloud:${index}:w`) * 30;
        return {
          x: minX + hashToUnitInterval(`cloud:${index}:x`) * spanX,
          y: ALTITUDE_MIN + hashToUnitInterval(`cloud:${index}:y`) * (ALTITUDE_MAX - ALTITUDE_MIN),
          z:
            CONTENT_BOUNDS.minZ -
            60 +
            hashToUnitInterval(`cloud:${index}:z`) * (CONTENT_BOUNDS.maxZ - CONTENT_BOUNDS.minZ + 160),
          // Wide and flat: a cube at altitude reads as a building, a flattened one as cloud.
          scale: [width, width * 0.22, width * 0.62],
          speed: DRIFT_SPEED * (0.6 + hashToUnitInterval(`cloud:${index}:s`) * 0.8),
        };
      }),
    [minX, spanX],
  );

  useFrame((state, delta) => {
    if (!enabled) return;
    puffs.forEach((puff, index) => {
      const node = refs.current[index];
      if (!node) return;
      puff.x += puff.speed * delta;
      if (puff.x > minX + spanX) puff.x = minX;
      node.position.set(puff.x, puff.y, puff.z);
    });
  });

  if (!enabled) return null;

  // Cloud colour is AUTHORED per theme rather than derived from the sky.
  //
  // It used to be `theme === 'day' ? background : PALETTE.haze` — the day sky's own colour,
  // with a night haze tint for everything else, because a cloud painted with the near-black
  // night sky (#05080C) would be an invisible hole rather than weather. With four themes
  // that fall-through is simply wrong: it would hand a sunrise the night haze. It is also
  // the wrong shape for dawn and dusk, where the clouds are the brightest thing in the sky
  // and a different colour from it — underlit orange against plum is the whole look.
  const rig = SCENE_THEMES[theme];

  return (
    // limit stays at the maximum so the attribute buffers are always sized for it; only
    // `range` moves with the tier. Growing a limit at runtime does NOT resize drei's
    // buffers — it overruns them and silently freezes the block.
    <Instances limit={PUFF_COUNT} range={Math.min(PUFF_COUNT, quality.cloudPuffs)} frustumCulled={false}>
      <sphereGeometry args={[0.5, 7, 5]} />
      {/* Unlit-ish and translucent: a lit, opaque cloud at this scale reads as a landmass.
          Colour follows the theme's own sky/fog colour so cloud and haze stay one
          atmosphere rather than the cloud reading as an object in front of the sky. */}
      <meshStandardMaterial
        color={rig.cloudColor}
        emissive={rig.cloudColor}
        emissiveIntensity={rig.cloudEmissive}
        roughness={1}
        metalness={0}
        transparent
        opacity={rig.cloudOpacity}
        depthWrite={false}
      />
      {puffs.map((puff, index) => (
        <Instance
          key={index}
          ref={(node: Object3D | null) => {
            refs.current[index] = node;
          }}
          position={[puff.x, puff.y, puff.z]}
          scale={puff.scale}
        />
      ))}
    </Instances>
  );
}
