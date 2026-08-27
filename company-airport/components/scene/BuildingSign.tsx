'use client';

import { useEffect, useMemo } from 'react';

import { buildSignFace } from '@/lib/three/signFace';

// A lit sign on the face of a building. Scenery, not a control: it names a structure the
// way an airport names its own buildings, and it fabricates no data.
//
// Sentence case, like every other piece of text in this interface — the reference image
// sets its signs in caps, and that is the one place this deviates from it deliberately,
// because the repo's own convention is that nothing in components/ is uppercase.

interface BuildingSignProps {
  text: string;
  color: string;
  /** Sign height in world units; the width follows the drawn canvas's aspect. */
  height: number;
  position: [number, number, number];
  /** Y rotation, so the sign faces the way the building does. */
  rotation?: number;
}

export function BuildingSign({ text, color, height, position, rotation = 0 }: BuildingSignProps) {
  // Memoized on what the sign SHOWS, not on an object identity — the 60-second refresh
  // rebuilds store records wholesale, and a signature keyed on identity would repaint a
  // canvas every minute for a sign whose text never changes.
  const face = useMemo(() => buildSignFace(text, color), [text, color]);

  // The texture is ours because we created it; disposing it is our job. (The useGLTF
  // originals elsewhere in the scene are shared and must NOT be disposed.)
  useEffect(() => () => face.texture.dispose(), [face]);

  return (
    <mesh position={position} rotation={[0, rotation, 0]}>
      <planeGeometry args={[height * face.aspect, height]} />
      {/* toneMapped={false} keeps the lettering at full emitted value through the tone
          curve, which is what makes it read as lit rather than as painted — and it is what
          the bloom pass keys on. */}
      <meshBasicMaterial map={face.texture} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}
