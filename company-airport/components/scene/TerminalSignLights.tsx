'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Color, type InstancedMesh, type Mesh, type MeshBasicMaterial } from 'three';

import { TERMINAL_FOOTPRINT } from '@/lib/three/airportLayout';
import { buildSignFace } from '@/lib/three/signFace';
import { GATE_FLOOR_Y } from '@/lib/three/checkInLayout';
import { useScenePalette } from '@/lib/three/sceneTheme';

// The terminal's roof sign: the building's NAME, lit, plus the marquee that chases below it.
//
// ── Why the name is a panel and not the asset's own lettering ─────────────────
// terminal-building.glb has the word "AIRPORT" baked into its geometry and texture. There
// are no glyph nodes to address, so it cannot be re-lettered in place, and this building is
// the company's TERMINAL rather than a generic airport — the site plan and the reference
// interface both name it that. So a fascia panel is mounted over the baked word: an opaque
// dark board carrying lit "TERMINAL" lettering, which covers the moulded letters completely
// and reads as exactly what it is, a sign board fixed to the building.
//
// The lettering is a 2D-canvas texture (lib/three/signFace.ts), which is the sanctioned way
// to put text in this scene — the ban is on drei's <Text>/troika SDF pipeline, which loses
// the WebGL context under this machine's software renderer, not on glyphs as such.
//
// What is ANIMATED is the lighting: a run of marquee bulbs below the letters, chasing along
// the fascia, which is how real signage of this kind works.
//
// One instanced block plus one colour write per frame — the same shape as the airfield's
// approach strobes, and for the same reason: a row of individually-lit bulbs would
// otherwise be one draw call each.
//
// ── On the red ────────────────────────────────────────────────────────────────
// SIGN_RED is a deliberate, documented exception to this scene's colour rule, requested
// directly: the lettering is red in the asset, and red roof signage is what a company name
// on a building looks like. It is NOT the status family's `coral` (#FF4D5A) and must never
// be swapped for it — it is deeper, warmer and less pink precisely so a glance cannot read
// it as "delayed". It is also spatially unambiguous: it lights a building's NAME, twelve
// units above anything that encodes data, and no meter, ring, card or aircraft ever uses it.
// If a future status readout lands near the roofline, this is the thing to revisit.
const SIGN_RED = '#D8342A';

const BULB_COUNT: number = 22;
/** Fraction of the facade the run spans — the lettering does not reach the corners. */
const RUN_WIDTH_FRACTION = 0.72;
/** Height as a fraction of the building, just under the roof band the sign sits on. */
const RUN_HEIGHT_FRACTION = 0.7;
const BULB_RADIUS = 0.2;

/** Seconds for the chase to travel the full run once. */
const CHASE_SECONDS = 2.6;
/** How many bulbs the bright crest spans. Wider reads as a wash, narrower as a fault. */
const CREST_WIDTH = 3.2;
const DIM = 0.16;
/** How far the red wash reaches up the roof band toward the lettering. */
const WASH_HEIGHT = 4.2;

/** The building's name, and the board it is mounted on. */
const SIGN_TEXT = 'TERMINAL';
/**
 * Height fraction of the letter band.
 *
 * Measured off a render, not reasoned about: at 0.8 the board sat a clear three units BELOW
 * the moulded word, which then showed above it untouched. The baked lettering sits high on
 * the facade, just under the roofline — 0.85 with a 6-unit board spans 14.2 to 20.2, which
 * reaches the roof edge exactly and swallows the word.
 */
const NAME_HEIGHT_FRACTION = 0.85;
/** Cap height of the lettering, in world units. The building's name is its loudest label. */
const NAME_LETTER_HEIGHT = 4.4;
/**
 * The board behind it, sized to cover the moulded "AIRPORT" underneath COMPLETELY.
 *
 * Measured against the asset rather than guessed: the baked word spans about two thirds of
 * the 44-unit facade, roughly 29 units. At 27 the board very nearly covered it and left the
 * leading "A" and trailing "RT" poking out either end, which reads as a botched repair
 * rather than as a sign. The margin here is the whole point of the panel.
 */
const NAME_PANEL_WIDTH = 34;
const NAME_PANEL_HEIGHT = 6;

const scratchColor = new Color();
const BASE = new Color(SIGN_RED);

/**
 * A soft upward gradient — light thrown from the bulb line onto the letters above.
 *
 * A flat quad reads as a red rectangle stuck to the roof; a gradient that fades out as it
 * rises reads as a wash. Built here rather than imported because it is one small texture
 * with no other consumer, and CanvasTexture is already how this repo makes its light pools.
 */
function createUplightTexture(): CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    // Canvas y grows downward, so the STRONG end is at the bottom of the image, which maps
    // to v = 0 — the bottom of the quad, next to the bulbs.
    const gradient = context.createLinearGradient(0, size, 0, 0);
    gradient.addColorStop(0, 'rgba(255,255,255,0.95)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.32)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 4, size);
  }
  return new CanvasTexture(canvas);
}

export function TerminalSignLights() {
  const palette = useScenePalette();
  // See ScenePalette.fixtureGlow. The marquee is a fixture like any other: full at night,
  // dimmed at dawn and dusk, and absent by day.
  const glow = palette.fixtureGlow;
  // Memoized on the TEXT, not on any object identity: the sign's wording never changes, and
  // a canvas repainted on every store poll would be a texture upload a minute for nothing.
  const nameFace = useMemo(() => buildSignFace(SIGN_TEXT, SIGN_RED), []);
  // Ours because we created it — disposing is our job. (useGLTF's originals are shared and
  // must not be disposed.)
  useEffect(() => () => nameFace.texture.dispose(), [nameFace]);
  const bulbsRef = useRef<InstancedMesh>(null);
  const washRef = useRef<Mesh>(null);
  const clockRef = useRef(0);

  // Client-only: CanvasTexture needs a document. The scene is already ssr:false, but the
  // texture is still built lazily and disposed on unmount — it is ours, not useGLTF's.
  const uplight = useMemo(() => createUplightTexture(), []);
  useEffect(() => () => uplight.dispose(), [uplight]);

  const positions = useMemo(() => {
    const run = TERMINAL_FOOTPRINT.width * RUN_WIDTH_FRACTION;
    const y = GATE_FLOOR_Y + TERMINAL_FOOTPRINT.height * RUN_HEIGHT_FRACTION;
    // A hair proud of the facade. The building's front is curved, so the run is kept to the
    // middle of the span where the surface is closest to the bounding face.
    const z = TERMINAL_FOOTPRINT.frontFaceZ + 0.12;
    return Array.from({ length: BULB_COUNT }, (_, i) => {
      const t = BULB_COUNT === 1 ? 0.5 : i / (BULB_COUNT - 1);
      return [-run / 2 + t * run, y, z] as [number, number, number];
    });
  }, []);

  useFrame((_, delta) => {
    const mesh = bulbsRef.current;
    if (!mesh?.instanceColor) return;
    clockRef.current += delta;

    // A crest of brightness travelling along the run, wrapping at the end. Distance is
    // measured the short way round so the crest crosses the seam instead of restarting.
    const head = ((clockRef.current / CHASE_SECONDS) % 1) * BULB_COUNT;
    for (let i = 0; i < BULB_COUNT; i += 1) {
      let d = Math.abs(i - head);
      if (d > BULB_COUNT / 2) d = BULB_COUNT - d;
      const crest = Math.max(0, 1 - d / CREST_WIDTH);
      // Squared falloff: a linear ramp reads as a smear, this reads as a moving light.
      const level = DIM + (1 - DIM) * crest * crest;
      scratchColor.copy(BASE).multiplyScalar(level);
      mesh.setColorAt(i, scratchColor);
    }
    mesh.instanceColor.needsUpdate = true;

    // The wash breathes very slightly, so the sign is alive between crests rather than a
    // static red smear. Small amplitude on purpose — a pulsing building name reads as a
    // warning, which is the one thing red must not do here.
    const wash = washRef.current;
    if (wash) {
      const material = wash.material as MeshBasicMaterial;
      material.opacity = (0.3 + Math.sin(clockRef.current * 0.9) * 0.05) * glow;
    }
  });

  const nameY = GATE_FLOOR_Y + TERMINAL_FOOTPRINT.height * NAME_HEIGHT_FRACTION;
  const nameZ = TERMINAL_FOOTPRINT.frontFaceZ + 0.1;

  // The NAME is not gated on the theme: it physically covers the asset's moulded "AIRPORT",
  // so hiding it by day would put the wrong word back on the building. Only the LIGHTING is
  // nocturnal — which is exactly how a real sign behaves.
  const nameSign = (
    <group position={[0, nameY, nameZ]}>
      {/* The board. Opaque and slightly behind the lettering, sized to swallow the moulded
          letters underneath — without it the baked word shows through between the glyphs. */}
      <mesh>
        <planeGeometry args={[NAME_PANEL_WIDTH, NAME_PANEL_HEIGHT]} />
        <meshStandardMaterial color="#12181F" roughness={0.9} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[NAME_LETTER_HEIGHT * nameFace.aspect, NAME_LETTER_HEIGHT]} />
        {/* toneMapped={false} keeps the lettering at full emitted value through the tone
            curve — what makes it read as lit rather than painted, and what bloom keys on. */}
        <meshBasicMaterial
          map={nameFace.texture}
          transparent
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    </group>
  );

  // Daylight: no marquee. Sign bulbs lit under a midday sun read as someone having left
  // them on — the same rule every other fixture in this scene follows. Dawn and dusk keep
  // it, dimmed, because that is when a lit sign actually earns its place.
  if (glow <= 0) return nameSign;

  return (
    <>
      {nameSign}

      {/* The chasing bulbs. */}
      <Instances
        ref={bulbsRef}
        key={`sign-bulbs-${BULB_COUNT}`}
        limit={BULB_COUNT}
        range={BULB_COUNT}
        frustumCulled={false}
      >
        <sphereGeometry args={[BULB_RADIUS, 6, 6]} />
        <meshBasicMaterial color={SIGN_RED} toneMapped={false} />
        {positions.map((position, i) => (
          <Instance key={`sign-bulb-${i}`} position={position} />
        ))}
      </Instances>

      {/* The red wash the bulbs throw UP onto the lettering — the thing that actually makes
          the word read as lit signage rather than as painted-on geometry.
          Anchored at the bulb line and rising, because that is where the light comes from;
          a wash centred on the letters would have no visible source. */}
      <mesh
        ref={washRef}
        position={[
          0,
          GATE_FLOOR_Y + TERMINAL_FOOTPRINT.height * RUN_HEIGHT_FRACTION + WASH_HEIGHT / 2,
          TERMINAL_FOOTPRINT.frontFaceZ + 0.08,
        ]}
      >
        <planeGeometry args={[TERMINAL_FOOTPRINT.width * RUN_WIDTH_FRACTION * 1.06, WASH_HEIGHT]} />
        <meshBasicMaterial
          map={uplight}
          color={SIGN_RED}
          toneMapped={false}
          transparent
          opacity={0.3 * glow}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
