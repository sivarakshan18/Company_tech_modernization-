'use client';

import { useMemo } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { buildCheckInQueues, buildQueueBarriers } from '@/lib/three/checkInLayout';
import { PALETTE } from '@/lib/three/palette';
import { useAppStore } from '@/store';

// Rope-and-post barriers marking out the check-in queues (step 2).
//
// This is the cue that turns a group of standing figures into a QUEUE: without a rope line
// the crowd reads as people milling about in a hall. It is also the one piece of check-in
// furniture that has to follow the roster — the lines are as long as there are people, so
// the barrier is derived from the same lane layout the crowd walks (lib/three/checkInLayout.ts)
// rather than placed by hand.
//
// Posts are three instanced parts (base, pole, finial) driven from one static layout, and
// every rope span is merged into ONE geometry — the ropes never move, so there is nothing to
// gain from instancing them and a single merged mesh is one draw call for the whole hall.

/** Hip height on a 1.7-unit figure — see EmployeeCrowd's PERSON_HEIGHT. */
const POST_HEIGHT = 0.84;
const POST_RADIUS = 0.05;
const BASE_RADIUS = 0.19;
const BASE_HEIGHT = 0.05;
const FINIAL_RADIUS = 0.08;
const ROPE_RADIUS = 0.032;
/** How far the rope dips between two posts. A straight rope reads as a fence rail. */
const ROPE_SAG = 0.16;
const ROPE_TOP_Y = POST_HEIGHT - 0.09;

export function QueueBarriers() {
  const employeeInstances = useAppStore((state) => state.employeeInstances);
  const peopleCount = employeeInstances.length;

  const { posts, ropeGeometry } = useMemo(() => {
    const { lanes } = buildCheckInQueues(peopleCount);
    const barrier = buildQueueBarriers(lanes);

    const spans = barrier.spans.map(([from, to]) => {
      const start = new Vector3(from[0], ROPE_TOP_Y, from[2]);
      const end = new Vector3(to[0], ROPE_TOP_Y, to[2]);
      const middle = start.clone().lerp(end, 0.5).setY(ROPE_TOP_Y - ROPE_SAG);
      return new TubeGeometry(new CatmullRomCurve3([start, middle, end]), 8, ROPE_RADIUS, 5, false);
    });

    return {
      posts: barrier.posts,
      ropeGeometry: spans.length > 0 ? mergeGeometries(spans, false) : null,
    };
  }, [peopleCount]);

  if (posts.length === 0) return null;

  const limit = Math.max(posts.length, 1);

  return (
    <group>
      {ropeGeometry && (
        <mesh geometry={ropeGeometry} castShadow>
          <meshStandardMaterial color={PALETTE.titanium} roughness={0.85} metalness={0.05} />
        </mesh>
      )}

      {/* Weighted base. */}
      <Instances
        key={`posts-base-${limit}`}
        limit={limit}
        range={posts.length}
        frustumCulled={false}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[BASE_RADIUS, BASE_RADIUS * 1.12, BASE_HEIGHT, 12]} />
        <meshStandardMaterial color={PALETTE.slate} roughness={0.5} metalness={0.6} />
        {posts.map(([x, , z], index) => (
          <Instance key={`base-${index}`} position={[x, BASE_HEIGHT / 2, z]} />
        ))}
      </Instances>

      {/* Pole. */}
      <Instances
        key={`posts-pole-${limit}`}
        limit={limit}
        range={posts.length}
        frustumCulled={false}
        castShadow
      >
        <cylinderGeometry args={[POST_RADIUS, POST_RADIUS, POST_HEIGHT, 10]} />
        <meshStandardMaterial color={PALETTE.titanium} roughness={0.35} metalness={0.75} />
        {posts.map(([x, , z], index) => (
          <Instance key={`pole-${index}`} position={[x, POST_HEIGHT / 2, z]} />
        ))}
      </Instances>

      {/* Finial — the ball the rope clips onto. */}
      <Instances
        key={`posts-finial-${limit}`}
        limit={limit}
        range={posts.length}
        frustumCulled={false}
        castShadow
      >
        <sphereGeometry args={[FINIAL_RADIUS, 10, 8]} />
        <meshStandardMaterial color={PALETTE.titanium} roughness={0.28} metalness={0.85} />
        {posts.map(([x, , z], index) => (
          <Instance key={`finial-${index}`} position={[x, POST_HEIGHT, z]} />
        ))}
      </Instances>
    </group>
  );
}
