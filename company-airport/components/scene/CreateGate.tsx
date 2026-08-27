'use client';

import { useRef, useState } from 'react';
import { damp } from '@/lib/three/damp';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';

import { SceneMiniCard } from '@/components/ui/ops/SceneCallout';
import { consumeDragFlag } from '@/lib/three/dragGesture';
import { createGateStand } from '@/lib/three/gateLayout';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';

// The reserved empty gate with the glowing "+": the apron's create-project affordance.
//
// The stand grid is always laid out for one more slot than the fleet occupies
// (lib/three/gateLayout.ts), and this component stands on that spare slot — which is,
// by construction, exactly where the next aircraft will park. Creating a project puts
// a new aircraft HERE and moves the "+" to the next slot, so the affordance physically
// keeps its promise.
//
// The plus is geometry, not text: two crossed emissive planes need no glyph pipeline at
// all. The only words live on the hover card, which is DOM (the drei <Html> conventions:
// centred, no occlusion test, no distanceFactor so the text stays crisp).

const ARM_LENGTH = 3.4;
const ARM_WIDTH = 0.8;
const RING_INNER = 4.6;

export function CreateGate() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const fleetSize = useAppStore((state) => state.flightOrder.length);
  const setCreateProjectOpen = useAppStore((state) => state.setCreateProjectOpen);
  const [hovered, setHovered] = useState(false);
  const glowRef = useRef<Group>(null);

  const stand = createGateStand(fleetSize);
  // The "+" is pickable only on the step whose subject is the apron; the glow itself
  // renders always — it is part of the airfield, like the gate paint.
  const interactive = sceneStep === SceneStep.OurFlights;

  // Breathing glow — a continuous scalar, kept local to the R3F layer per the bridge
  // rules. Hover holds it bright instead of pulsing, which reads as "armed".
  useFrame((frameState, delta) => {
    const group = glowRef.current;
    if (!group) return;
    const pulse = 0.62 + Math.sin(frameState.clock.elapsedTime * 1.8) * 0.22;
    const target = hovered ? 1 : pulse;
    group.traverse((node) => {
      const material = (node as { material?: { opacity?: number } }).material;
      if (material && typeof material.opacity === 'number') {
        // Per-second, not per-frame: the old constant made the gate breathe at a rate
        // that tracked the frame rate rather than the clock.
        material.opacity = damp(material.opacity, target, 9, delta);
      }
    });
  });

  return (
    <group position={[stand.position[0], 0, stand.position[2]]}>
      <group ref={glowRef}>
        {/* The plus: two crossed planes, flat on the apron. */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <planeGeometry args={[ARM_LENGTH, ARM_WIDTH]} />
          <meshBasicMaterial
            color={PALETTE.accent}
            toneMapped={false}
            transparent
            opacity={0.8}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <planeGeometry args={[ARM_WIDTH, ARM_LENGTH]} />
          <meshBasicMaterial
            color={PALETTE.accent}
            toneMapped={false}
            transparent
            opacity={0.8}
            depthWrite={false}
          />
        </mesh>
        {/* A thin ring matching the occupied stands', so the empty slot reads as a gate. */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0]}>
          <ringGeometry args={[RING_INNER, RING_INNER + 0.18, 48]} />
          <meshBasicMaterial
            color={PALETTE.accent}
            toneMapped={false}
            transparent
            opacity={0.5}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Invisible pick disc — opacity 0, never visible={false}: a non-visible object is
          skipped by the raycaster entirely. */}
      {interactive && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.05, 0]}
          onClick={(event) => {
            event.stopPropagation();
            // A drag ending over the gate is the user looking around, not a click.
            if (consumeDragFlag()) return;
            setCreateProjectOpen(true);
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            setHovered(false);
            document.body.style.cursor = '';
          }}
        >
          <circleGeometry args={[RING_INNER + 1, 24]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {interactive && hovered && (
        <Html center position={[0, 3.2, 0]} zIndexRange={[30, 20]} occlude={false}>
          <SceneMiniCard
            title="Create project"
            identity="New flight"
            subtitle={`Gate ${stand.id} is free`}
            accent={PALETTE.accent}
            onClick={() => setCreateProjectOpen(true)}
          />
        </Html>
      )}
    </group>
  );
}
