'use client';

import { useRef } from 'react';
import type { Group } from 'three';

import { useGLTF } from '@react-three/drei';

import { AIRPORT_ZONES, SERVICE_HANGAR_POSITION } from '@/lib/three/airportLayout';
import { RoofTrim } from '@/components/scene/RoofTrim';
import { useFittedModel } from '@/lib/three/fittedModel';
import { useFocusHandlers } from '@/components/scene/useFocusable';
import { useScenePalette, useThemedStructureTint } from '@/lib/three/sceneTheme';

// The "upgrade" half of step 8 — and the reason the aircraft taxis anywhere in that step.
//
// Step 8 used to reuse step 4's camera offset verbatim, pointing at the same parked
// aircraft with no servicing geometry anywhere in the scene: "refuel and upgrade" happened
// entirely in a DOM panel. Now the selected aircraft taxis onto the service pad and this
// open-fronted maintenance shed is what it taxis up to.
//
// Authored with its mouth facing -Z, toward SERVICE_STAND_POSITION.
const HANGAR_MODEL_URL = '/models/upgrade-hangar.glb';

export function UpgradeHangar() {
  const zone = AIRPORT_ZONES.servicePad;
  const { scene, scale, offset, size } = useFittedModel(HANGAR_MODEL_URL, { width: 20 });
  const palette = useScenePalette();
  useThemedStructureTint(scene, palette.structureHangar, { envMapIntensity: 1.1, roughness: 0.55, metalness: 0.45 });

  // Measured from the fitted model only — the stand markings around it are not the hangar.
  const focusRef = useRef<Group | null>(null);
  const focusHandlers = useFocusHandlers({ id: 'upgradeHangar', kind: 'servicePad', targetRef: focusRef });

  return (
    <group position={[SERVICE_HANGAR_POSITION[0], 0, SERVICE_HANGAR_POSITION[2]]} rotation={[0, zone.yaw, 0]}>
      <group ref={focusRef} {...focusHandlers} scale={scale}>
        <group position={offset}>
          <primitive object={scene} />
        </group>
      </group>

      {/* Trim sits OUTSIDE the fit scale and is sized from `size`, which is the model's
          extent AFTER fitting — placing it inside would scale it a second time, and hard
          numbers would stop following a replacement asset. */}
      <RoofTrim position={[0, size[1], 0]} width={size[0]} depth={size[2]} hue="ochre" />
    </group>
  );
}

useGLTF.preload(HANGAR_MODEL_URL);
