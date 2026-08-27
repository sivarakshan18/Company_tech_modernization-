'use client';

import { useEffect, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Color, MeshStandardMaterial } from 'three';
import type { Mesh, Object3D, PointLight } from 'three';

import { consumeDragFlag } from '@/lib/three/dragGesture';
import {
  AIRPORT_ZONES, CONTROL_TOWER_BAY, CONTROL_TOWER_MARKS, CONTROL_TOWER_MODEL_SIZE,
} from '@/lib/three/airportLayout';
import { useFittedModel } from '@/lib/three/fittedModel';
import { PALETTE } from '@/lib/three/palette';
import { useQuality } from '@/lib/three/quality';
import { useScenePalette, useThemedStructureTint } from '@/lib/three/sceneTheme';
import { SceneStep, useAppStore } from '@/store';

// THE CONTROL TOWER — a real building now, and a lit one.
//
// It used to be two generated cylinders and a sphere (scripts/generate-glb-assets.mjs), which
// read as a placeholder beside the downloaded terminal. This is abass20's "Air Traffic Control
// Tower" (CC-BY, 5,178 triangles, one material, no animation clips), fitted by MEASUREMENT
// rather than by a hard-coded transform, so a replacement asset drops into the same slot.
//
// The asset ships as 21 separate meshes sharing ONE material, which is what the lighting here
// depends on: `Windows` is the cab glazing, `TowerWindows` the shaft's window strip and the two
// `Icosphere` nodes the radar/beacon dome on top. That is also why it is normalized with
// `--no-join` — join() merges by material and would hand back a single anonymous mesh with
// nothing addressable to light. See the generator's marker guard, which now stops a re-run
// replacing this building with the primitives it superseded.
//
// The tower is deliberately the DARKEST structure on the field (palette.structureTower); its
// glazing and beacon are what carry it after dark. Both are cyan rather than the ops accent,
// because accent means "you selected this" and a permanently-accent building would read as
// permanently selected.

const CONTROL_TOWER_MODEL_URL = '/models/control-tower.glb';

/** Anchored to the controlTower zone — see lib/three/airportLayout.ts. */
export const CONTROL_TOWER_POSITION: [number, number, number] = [...AIRPORT_ZONES.controlTower.centre];

/** Node-name tests for the parts that light up. Names survive the Meshopt pass. */
const CAB_GLAZING = /^Windows/i;
const SHAFT_GLAZING = /^TowerWindows/i;
const BEACON_DOME = /^Icosphere/i;

/** Reaches the apron below rather than dying inside the cab. */
const BEACON_RANGE = 60;

export function ControlTower() {
  const { scene, scale, offset, size } = useFittedModel(CONTROL_TOWER_MODEL_URL, CONTROL_TOWER_BAY);
  const goToStep = useAppStore((state) => state.goToStep);
  const sceneStep = useAppStore((state) => state.sceneStep);
  const quality = useQuality();

  const palette = useScenePalette();
  // See ScenePalette.fixtureGlow. The glazing used to be a hard night/day switch; it is now
  // a blend, so at dawn and dusk the cab is partly warm and partly the concrete it is made
  // of — which is what a lit room looks like when there is still light outside.
  const glow = palette.fixtureGlow;
  const lit = glow > 0;
  useThemedStructureTint(scene, palette.structureTower, {
    envMapIntensity: 0.7,
    roughness: 0.85,
    metalness: 0.05,
  });
  const beaconLightRef = useRef<PointLight>(null);

  // THE LIT PARTS — cloned materials, kept in a ref.
  //
  // All 21 meshes share ONE material, so writing emissive onto it would light the whole tower
  // like a lantern. Cloning for the glazing nodes only is the same move personModel.ts makes
  // for outfit tinting, and cloned materials are ours to dispose where the useGLTF originals
  // are shared and must not be touched.
  //
  // Clone and paint in ONE effect, guarded on the scene identity. Splitting them needed either
  // a setState to sequence the two (which react-hooks/set-state-in-effect forbids) or a memo
  // whose contents the paint pass then mutated (which react-hooks/immutability forbids) — the
  // ref is what satisfies both, and re-running on a theme change costs one property write per
  // material rather than a re-clone.
  const glazingRef = useRef<{
    scene: Object3D | null;
    made: MeshStandardMaterial[];
    cab: MeshStandardMaterial[];
    shaft: MeshStandardMaterial[];
    beacon: MeshStandardMaterial[];
  }>({ scene: null, made: [], cab: [], shaft: [], beacon: [] });

  useEffect(() => {
    if (glazingRef.current.scene !== scene) {
      glazingRef.current.made.forEach((material) => material.dispose());
      const made: MeshStandardMaterial[] = [];
      const cab: MeshStandardMaterial[] = [];
      const shaft: MeshStandardMaterial[] = [];
      const beacon: MeshStandardMaterial[] = [];
      const cloneFor = (mesh: Mesh) => {
        const clone = (mesh.material as MeshStandardMaterial).clone();
        made.push(clone);
        mesh.material = clone;
        return clone;
      };
      scene.traverse((object: Object3D) => {
        const mesh = object as Mesh;
        if (!mesh.isMesh) return;
        if (CAB_GLAZING.test(mesh.name)) cab.push(cloneFor(mesh));
        else if (SHAFT_GLAZING.test(mesh.name)) shaft.push(cloneFor(mesh));
        else if (BEACON_DOME.test(mesh.name)) beacon.push(cloneFor(mesh));
      });
      glazingRef.current = { scene, made, cab, shaft, beacon };
    }

    // Time of day is a property write rather than a second material set: the tower is one
    // building whether the sun is up or not, and lamps blazing at midday read as someone
    // having left them on. The cab is the brightest — it is the room people work in.
    //
    // The colour LERPS toward the lit value rather than switching to it, so a half-lit hour
    // renders as half-lit glass instead of picking one of the two extremes.
    const { cab, shaft, beacon } = glazingRef.current;
    const unlit = new Color(palette.structureTower);
    for (const material of cab) {
      material.color.copy(unlit).lerp(new Color(PALETTE.windowGlow), glow);
      material.emissive.set(PALETTE.windowGlow);
      material.emissiveIntensity = 1.5 * glow;
      material.toneMapped = !lit;
    }
    for (const material of shaft) {
      material.color.copy(unlit).lerp(new Color(PALETTE.cyan), glow);
      material.emissive.set(PALETTE.cyan);
      material.emissiveIntensity = 0.55 * glow;
      material.toneMapped = !lit;
    }
    for (const material of beacon) {
      material.emissive.set(PALETTE.cyan);
      // The dome keeps a floor of glow by DAY too — a beacon is the one fixture that is on
      // around the clock, and it is what makes the silhouette read as a control tower rather
      // than as a mast. Hence the floor plus a share, not a plain multiply.
      material.emissiveIntensity = 0.7 + 1.7 * glow;
      material.toneMapped = false;
    }
  }, [scene, lit, glow, palette.structureTower]);

  // Disposal is its own effect so a theme change never destroys the materials it is painting.
  useEffect(
    () => () => {
      glazingRef.current.made.forEach((material) => material.dispose());
      glazingRef.current = { scene: null, made: [], cab: [], shaft: [], beacon: [] };
    },
    [],
  );

  useEffect(() => {
    scene.traverse((object) => {
      const mesh = object as Mesh;
      // Both flags: glTF has no shadow concept, so a loaded scene's meshes default to false
      // for each. Casting alone left the tower unable to receive the shadow of its own mast,
      // which reads as the geometry being flat-lit.
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [scene]);

  // The fit is a claim about the FILE, not about the building — the third asset here whose
  // Box3 could be poisoned by geometry nobody can see. Fail loudly in dev instead of quietly
  // sliding the beacon off the roof.
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    const expected = CONTROL_TOWER_MARKS.height;
    if (Math.abs(size[1] - expected) > 0.5) {
      console.error(
        `control-tower.glb fits to ${size.map((v) => v.toFixed(2)).join(' x ')}, expected a ` +
          `height of ${expected} from CONTROL_TOWER_MODEL_SIZE ` +
          `(${Object.values(CONTROL_TOWER_MODEL_SIZE).join(' x ')}). Re-measure the shipped asset.`,
      );
    }
  }, [size]);

  useFrame((frameState) => {
    const light = beaconLightRef.current;
    if (light) {
      light.intensity = (10 + Math.sin(frameState.clock.elapsedTime * 2) * 5) * glow;
    }
  });

  return (
    // The tower is the way IN to the clearance dashboard, from anywhere in the airport — this
    // is the front page's one "open the analytics" affordance, and it stays an airport object
    // rather than becoming a button bolted over the scene.
    <group
      position={CONTROL_TOWER_POSITION}
      onClick={(event) => {
        event.stopPropagation();
        // A drag that happens to end over the tower is the user looking around, not clicking
        // it — the same guard the aircraft use.
        if (consumeDragFlag()) return;
        if (sceneStep !== SceneStep.ControlTower) goToStep(SceneStep.ControlTower);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        document.body.style.cursor = '';
      }}
    >
      <group scale={scale}>
        <group position={offset}>
          <primitive object={scene} />
        </group>
      </group>

      {/* The beacon's own light. One real point light, at the dome's measured height rather
          than a typed one, so it follows CONTROL_TOWER_BAY if the tower is ever resized.
          Gated on the same quality knob the reception's alcove lights use, so it drops on the
          low tier along with every other zone point light. */}
      {lit && quality.zonePointLights > 0 && (
        <pointLight
          ref={beaconLightRef}
          position={[0, CONTROL_TOWER_MARKS.beaconY, 0]}
          color={PALETTE.cyan}
          intensity={10 * glow}
          distance={BEACON_RANGE}
          decay={2}
          castShadow={false}
        />
      )}
    </group>
  );
}

// useFittedModel wraps useGLTF, so the underlying loader cache is the same one.
useGLTF.preload(CONTROL_TOWER_MODEL_URL);
