'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Detailed, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BackSide, DoubleSide, Object3D as Object3DImpl, type Mesh, type Object3D, type SpotLight } from 'three';

import { createLightPoolTexture, LAMP_COLOR } from '@/components/scene/AirfieldLighting';
import { FLOODLIGHT_ANCHORS, SITE_CENTRE } from '@/lib/three/airportLayout';
import { useFittedModel } from '@/lib/three/fittedModel';
import { useScenePalette, useThemedStructureTint } from '@/lib/three/sceneTheme';

// Stadium floodlight towers — the airfield's feature lighting.
//
// These are deliberately NOT a replacement for AirfieldLighting's forty slim instanced
// masts. Those line the runway, taxiway and perimeter road, cost two draw calls for the
// whole field, and are seen only in silhouette from a long way off. A real 23k-triangle
// tower is worth paying for where the camera actually stops — the gate apron, the service
// pad, the check-in forecourt, the tower base — and nowhere else. Nine of them is roughly
// 200k triangles; forty would be a million, for scenery.
//
// Placement comes from lib/three/airportLayout.ts, which is the single source of truth for
// world coordinates. The anchors sit inside their zones' own footprints, so none of them
// claims new ground and assertZonesDisjoint is unaffected.
const MODEL_URL = '/models/stadium-light.glb';

/**
 * Bay the downloaded tower is fitted into. Every axis is bounded, not just a target width:
 * fitting `max(x, z)` to one number applies it to whichever axis happens to be larger, which
 * is exactly how the check-in desk once ended up overrunning its bay and intersecting the
 * terminal facade.
 *
 * The tower is a slender thing, so HEIGHT is what the fit actually binds on; the width and
 * depth are generous guards that only engage for a much wider replacement asset. There are
 * only four of these now, standing at the corners of the whole site rather than beside a
 * single apron, so they have to be genuinely tall to read from the establishing shot — 20
 * units is roughly 180 m, stadium-mast scale against a 336-unit site.
 */

/**
 * Far-distance stand-in for the downloaded tower.
 *
 * The real asset is 67,034 triangles PER TOWER once its in-file instancing is expanded —
 * four of them is ~268,000 triangles, comfortably the largest geometry cost in the scene,
 * for untextured black lattice standing at the four CORNERS of a 456-unit site. From the
 * establishing shot they are ~200 units away; even the nearest step leaves one at ~60.
 * At that range a lattice is a silhouette, and a silhouette is what this draws: a tapered
 * mast, a head box and two crossarms, in ~120 triangles.
 *
 * Decimation was tried first and is genuinely spent here — simplify() cannot reduce this
 * mesh at any error, because flatten()+join() expand its instanced nodes into a soup of
 * closed shells that is nearly all border edges (the documented floor that also stopped
 * the maple at 3,563 and the truck at 8,620). When decimation is spent, LOD is the lever.
 */
function FloodlightProxy({ height, color }: { height: number; color: string }) {
  const headY = height * 0.94;
  return (
    <group>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[height * 0.012, height * 0.035, height, 6]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.5} />
      </mesh>
      <mesh position={[0, headY, 0]} castShadow>
        <boxGeometry args={[height * 0.16, height * 0.05, height * 0.07]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, headY - height * 0.07, side * height * 0.03]} castShadow>
          <boxGeometry args={[height * 0.13, height * 0.012, height * 0.012]} />
          <meshStandardMaterial color={color} roughness={0.6} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

const TOWER_BAY = { width: 14, depth: 14, height: 20 };

/** Where on the fitted tower the lamp array sits, as a fraction of its height. */
const LAMP_HEIGHT_FRACTION = 0.9;
const LAMP_SIZE = 4.5;
const POOL_RADIUS = 34;

/** Half-angle of the fake volumetric cone, and how far its foot spreads at ground level. */
const BEAM_SPREAD = 13;
const BEAM_BREATHE = 0.06;
const BEAM_OPACITY = 0.09;
/**
 * Tuned against a rendered night frame, not guessed. At 900 with a slow decay the four
 * towers flood-lit the entire site and the night rig's whole point — dark infrastructure,
 * bright buildings — washed out into flat grey-green. The brief is bright light ON a green
 * pitch, which is a strong pool with a fast falloff, not an even wash.
 */
const SPOT_INTENSITY = 340;

export function StadiumLights() {
  const palette = useScenePalette();
  // See ScenePalette.fixtureGlow: dimmed at dawn and dusk rather than strictly night-only.
  const glow = palette.fixtureGlow;
  const lit = glow > 0;
  const spotRefs = useRef<(SpotLight | null)[]>([]);
  const beamRefs = useRef<(Mesh | null)[]>([]);

  const { scene, scale, offset, size } = useFittedModel(MODEL_URL, TOWER_BAY);
  // The asset's own materials can't read a palette prop, so re-tint them per theme like
  // every other .glb structure. `structureFloodlight` is its own role: blending it toward
  // the generic slate is what used to make every building on the field one material.
  useThemedStructureTint(scene, palette.structureFloodlight, { envMapIntensity: 0.9, roughness: 0.6, metalness: 0.5 });

  // useGLTF hands back ONE cached Object3D per URL, and the same object cannot appear at
  // nine places in the graph.
  const towers = useMemo(
    () => FLOODLIGHT_ANCHORS.map(() => scene.clone()),
    [scene],
  );

  // Spotlights aim at a target OBJECT, which has to exist in the scene graph. One invisible
  // target per tower, all parked at the middle of the airport.
  const targets = useMemo(
    () =>
      FLOODLIGHT_ANCHORS.map((anchor) => {
        const object = new Object3DImpl();
        object.position.set(SITE_CENTRE[0] - anchor[0], 0, SITE_CENTRE[2] - anchor[2]);
        return object;
      }),
    [],
  );

  const pool = useMemo(() => createLightPoolTexture(), []);
  useEffect(() => () => pool.dispose(), [pool]);

  const lampY = size[1] * LAMP_HEIGHT_FRACTION;

  // Four real lights is affordable where forty was not, and it is the only thing here that
  // actually brightens the ground — emissive lamp heads and additive pools are cues, not
  // illumination. Shadowless on purpose: the zone-fitted directional light already owns
  // shadows, and four more shadow maps would cost more than the towers do.
  useFrame((frameState) => {
    if (!lit) return;
    const t = frameState.clock.elapsedTime;
    for (let i = 0; i < FLOODLIGHT_ANCHORS.length; i += 1) {
      // A barely-perceptible breathe, out of phase per tower, so the field is never
      // perfectly static — arc lamps do not sit at one exact output.
      const breathe = 1 + Math.sin(t * 0.7 + i * 1.9) * BEAM_BREATHE;
      const spot = spotRefs.current[i];
      if (spot) spot.intensity = SPOT_INTENSITY * breathe * glow;
      const beam = beamRefs.current[i];
      if (beam) {
        const material = beam.material as { opacity: number };
        material.opacity = BEAM_OPACITY * breathe * glow;
      }
    }
  });

  return (
    <group>
      {FLOODLIGHT_ANCHORS.map((anchor, index) => (
        <group key={`${anchor[0]}:${anchor[2]}`} position={[anchor[0], 0, anchor[2]]}>
          <primitive object={targets[index]} />
          {/* LOD: the real lattice only within 70 units, a silhouette proxy beyond it.
              At `low` the glb is never even reached, which also keeps 322 KB off the
              critical path. drei's <Detailed> is three's LOD and reads the camera off the
              frame-loop state, so it is already lint-clean for react-hooks/immutability. */}
          <Detailed distances={[0, 70]}>
            <group scale={scale}>
              <group position={offset}>
                <primitive object={towers[index]} />
              </group>
            </group>
            <FloodlightProxy height={TOWER_BAY.height} color={palette.structureFloodlight} />
          </Detailed>

          {/* Lit whenever the field's fixtures are — full at night, dimmed at dawn and
              dusk, inert by day. An emissive lamp head blazing under a midday sun reads as
              someone having forgotten to switch it off, which is what fixtureGlow = 0
              expresses; the same rule the terminal's window band and the airfield masts
              already follow. */}
          {lit && (
            <>
              {/* One real light per tower, aimed at the middle of the site. */}
              <spotLight
                ref={(light: SpotLight | null) => {
                  spotRefs.current[index] = light;
                }}
                position={[0, lampY, 0]}
                target={targets[index] as unknown as Object3D}
                color={LAMP_COLOR}
                intensity={SPOT_INTENSITY * glow}
                angle={0.42}
                penumbra={0.8}
                distance={300}
                decay={1.5}
                castShadow={false}
              />

              {/* Fake volumetric beam: an open cone, wide end on the ground, additive and
                  depth-write-off so it reads as light in air rather than as a solid.
                  BackSide so the viewer sees the inside of the cone, which is what gives the
                  soft falloff without any postprocessing (bloom crashes this three.js). */}
              <mesh
                ref={(mesh: Mesh | null) => {
                  beamRefs.current[index] = mesh;
                }}
                position={[0, lampY / 2, 0]}
              >
                <coneGeometry args={[BEAM_SPREAD, lampY, 20, 1, true]} />
                <meshBasicMaterial
                  color={LAMP_COLOR}
                  transparent
                  opacity={BEAM_OPACITY * glow}
                  side={BackSide}
                  blending={AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>

              <mesh position={[0, lampY, 0]}>
                <planeGeometry args={[LAMP_SIZE, LAMP_SIZE * 0.55]} />
                <meshBasicMaterial
                  color={LAMP_COLOR}
                  transparent
                  opacity={0.85 * glow}
                  side={DoubleSide}
                  toneMapped={false}
                  depthWrite={false}
                />
              </mesh>

              {/* The pool is what actually sells a floodlight: the eye needs to see the
                  light LANDING on something. Additive disc rather than a real light —
                  nine more dynamic lights would cost more than the towers do. */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]}>
                <circleGeometry args={[POOL_RADIUS, 24]} />
                <meshBasicMaterial
                  map={pool}
                  color={LAMP_COLOR}
                  transparent
                  opacity={0.3 * glow}
                  blending={AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
}

useGLTF.preload(MODEL_URL);
