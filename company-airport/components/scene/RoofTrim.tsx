'use client';

import { IDENTITY, type IdentityHue } from '@/lib/three/palette';
import { identityFor, useScenePalette } from '@/lib/three/sceneTheme';
import { useAppStore } from '@/store';

// A coloured band running around the top of a building.
//
// This is the one piece of chrome that gives the structures a hue of their own. It has to
// work in BOTH themes without becoming two different design ideas, so it is painted trim
// that happens to be lit rather than a light fitting: the same band, the same colour, with
// emissive raised at night and off by day (`identityEmissive` in the palette). A band that
// only existed at night would leave day mode as flat as it started; one that glowed by day
// would read as someone having left the lights on.
//
// Colour comes from the IDENTITY family, never from status: a green stripe along the
// terminal roof must not be readable as "on time".

export interface RoofTrimProps {
  /** Local centre of the band. */
  position: [number, number, number];
  /** Footprint the band traces. */
  width: number;
  depth: number;
  hue: IdentityHue;
  /** Band thickness. */
  height?: number;
}

/**
 * Band thickness. 0.22 was invisible: on a 34-unit terminal seen from above it is under one
 * percent of the roof and sits coplanar with it. Thick enough to resolve, and lifted clear
 * so it never z-fights the roof it traces.
 */
const DEFAULT_HEIGHT = 0.45;
const LIFT = 0.12;

export function RoofTrim({ position, width, depth, hue, height = DEFAULT_HEIGHT }: RoofTrimProps) {
  const palette = useScenePalette();
  const theme = useAppStore((state) => state.theme);
  const color = identityFor(theme, hue);
  const emissiveIntensity = palette.identityEmissive;

  // Four sides rather than a scaled box: a box would fill the roof and read as a lid.
  const sides: { position: [number, number, number]; args: [number, number, number] }[] = [
    { position: [0, 0, depth / 2], args: [width, height, height] },
    { position: [0, 0, -depth / 2], args: [width, height, height] },
    { position: [width / 2, 0, 0], args: [height, height, depth] },
    { position: [-width / 2, 0, 0], args: [height, height, depth] },
  ];

  return (
    <group position={[position[0], position[1] + LIFT, position[2]]}>
      {sides.map((side, index) => (
        <mesh key={index} position={side.position}>
          <boxGeometry args={side.args} />
          <meshStandardMaterial
            color={color}
            emissive={IDENTITY[hue]}
            emissiveIntensity={emissiveIntensity}
            roughness={0.45}
            metalness={0.2}
            toneMapped={emissiveIntensity === 0}
          />
        </mesh>
      ))}
    </group>
  );
}
