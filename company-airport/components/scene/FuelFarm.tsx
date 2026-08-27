'use client';

import { useRef } from 'react';
import type { Group } from 'three';

import { useGLTF } from '@react-three/drei';

import { AIRPORT_ZONES } from '@/lib/three/airportLayout';
import { BuildingSign } from '@/components/scene/BuildingSign';
import { RoofTrim } from '@/components/scene/RoofTrim';
import { useFittedModel } from '@/lib/three/fittedModel';
import { useFocusHandlers } from '@/components/scene/useFocusable';
import { useScenePalette, useThemedStructureTint } from '@/lib/three/sceneTheme';

/**
 * The fuel farm's sign green.
 *
 * A DELIBERATE, DOCUMENTED EXCEPTION to the rule that emerald means "on time" — the same
 * kind of exception SIGN_RED is in TerminalSignLights. This is painted signage on a
 * building, not a status readout: it never sits on a card, a ring or a meter, and nothing
 * about a project can change it. Real fuel facilities sign in green, and reading a
 * building's name as a delivery state would take a stranger reading than the one the
 * exception avoids.
 */
const SIGN_GREEN = '#3CE08A';

// The "fuel" half of step 8: storage tanks, a pipe rack and waiting bowsers.
//
// Pushed to the site periphery and joined to the network by the perimeter service road
// rather than a taxiway, the way a real fuel farm is — aircraft do not drive to the fuel;
// the fuel drives to the aircraft on the service pad next door.
//
// Static scenery derived from the zone, carrying no business meaning: it fabricates no
// data, it is the place step 8 happens.
const FUEL_FARM_MODEL_URL = '/models/fuel-farm.glb';

export function FuelFarm() {
  const zone = AIRPORT_ZONES.fuelFarm;
  const { scene, scale, offset, size } = useFittedModel(FUEL_FARM_MODEL_URL, {
    width: zone.footprint[0],
    depth: zone.footprint[1],
  });
  const palette = useScenePalette();
  useThemedStructureTint(scene, palette.structureTank, { envMapIntensity: 1.8, roughness: 0.3, metalness: 0.75 });

  // The ref sits on the fitted-model group, so the measurement is the tanks themselves rather than the sign and the ground pools around them.
  const focusRef = useRef<Group | null>(null);
  const focusHandlers = useFocusHandlers({ id: 'fuelFarm', kind: 'fuelFarm', targetRef: focusRef });

  return (
    <group position={[zone.centre[0], 0, zone.centre[2]]} rotation={[0, zone.yaw, 0]}>
      <group ref={focusRef} {...focusHandlers} scale={scale}>
        <group position={offset}>
          <primitive object={scene} />
        </group>
      </group>

      {/* Sized from the post-fit extent, so it still traces the tank farm if the asset is
          ever swapped. Rust reads as painted steel banding rather than as a warning. */}
      <RoofTrim position={[0, size[1], 0]} width={size[0]} depth={size[2]} hue="rust" />

      {/* Named, so the establishing shot reads as an airport with facilities rather than
          as unlabelled boxes. Anchored off the MEASURED extent, not a constant, so a
          replacement asset carries its sign with it. */}
      <BuildingSign
        text="Fuel center"
        color={SIGN_GREEN}
        height={2.6}
        position={[0, size[1] + 2.4, size[2] / 2 + 0.4]}
      />
    </group>
  );
}

useGLTF.preload(FUEL_FARM_MODEL_URL);
