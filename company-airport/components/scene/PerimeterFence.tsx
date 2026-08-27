'use client';

import { useEffect, useMemo } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { CanvasTexture, LinearFilter, RepeatWrapping } from 'three';

import { CONTENT_BOUNDS } from '@/lib/three/airportLayout';
import { useQuality } from '@/lib/three/quality';
import { useScenePalette } from '@/lib/three/sceneTheme';
import { terrainHeightAt } from '@/lib/three/terrainSurface';
import { useAppStore } from '@/store';

// The airport boundary.
//
// A fence does something no amount of texture can: it states the SCALE of everything else.
// A viewer who knows roughly how tall a boundary fence is can read the terminal, the
// aircraft and the distance across the field off it — which is exactly the "believable
// relative scale" the environment was missing. It also draws the line between airside and
// landside, which is the one piece of airport geography the scene never expressed.
//
// FOUR PANELS, NOT FOUR HUNDRED. The mesh itself is one long alpha-tested quad per side with
// a chain-link texture repeated along it, so the continuous run of fence costs four draw
// calls no matter how far it goes. Posts are a separate instanced block on top, and their
// count is what the quality tier moves. Modelling every link, or a mesh per bay, would be
// thousands of draws for a background line.
//
// alphaTest rather than blending: a tested cutout needs no depth sorting, so the fence can
// never sort incorrectly against the trees behind it or the ground beneath it.

/** Distance beyond the built envelope. Outside every zone's clearance ring, inside the trees. */
const FENCE_MARGIN = 30;
/** ~3 m at this site's scale (1 unit ~ 9 m) — a real airfield boundary fence. */
const FENCE_HEIGHT = 0.34;
/** World units of fence covered by one repeat of the mesh texture. */
const FENCE_TILE = 3;

/** The chain-link pattern: a diagonal lattice, drawn once and repeated along each run. */
function createChainLinkTexture(): CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable — cannot build the fence mesh.');
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  const step = 16;
  for (let i = -size; i < size * 2; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + size, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }
  // A solid rail top and bottom, which is what makes a run of mesh read as a built fence
  // rather than as a floating patch of pattern.
  ctx.fillStyle = 'rgba(255,255,255,1)';
  ctx.fillRect(0, 0, size, 3);
  ctx.fillRect(0, size - 3, size, 3);

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

interface Run {
  /** Centre of the run. */
  centre: [number, number, number];
  length: number;
  yaw: number;
}

export function PerimeterFence() {
  const quality = useQuality();
  const palette = useScenePalette();
  const enabled = useAppStore((state) => state.showAtmosphere);

  const mesh = useMemo(() => createChainLinkTexture(), []);
  useEffect(() => () => mesh.dispose(), [mesh]);

  const minX = CONTENT_BOUNDS.minX - FENCE_MARGIN;
  const maxX = CONTENT_BOUNDS.maxX + FENCE_MARGIN;
  const minZ = CONTENT_BOUNDS.minZ - FENCE_MARGIN;
  const maxZ = CONTENT_BOUNDS.maxZ + FENCE_MARGIN;
  const width = maxX - minX;
  const depth = maxZ - minZ;

  const runs = useMemo<Run[]>(
    () => [
      { centre: [(minX + maxX) / 2, 0, minZ], length: width, yaw: 0 },
      { centre: [(minX + maxX) / 2, 0, maxZ], length: width, yaw: 0 },
      { centre: [minX, 0, (minZ + maxZ) / 2], length: depth, yaw: Math.PI / 2 },
      { centre: [maxX, 0, (minZ + maxZ) / 2], length: depth, yaw: Math.PI / 2 },
    ],
    [minX, maxX, minZ, maxZ, width, depth],
  );

  // Posts are spaced by dividing the real perimeter by the tier's budget, so a lower tier
  // gives a sparser fence rather than a fence that stops halfway along one side.
  const posts = useMemo(() => {
    const perimeter = 2 * (width + depth);
    const count = Math.max(8, quality.fencePosts);
    const spacing = perimeter / count;
    const out: [number, number, number][] = [];
    let travelled = 0;
    for (const run of runs) {
      const half = run.length / 2;
      for (let d = -half; d <= half; d += spacing) {
        const x = run.yaw === 0 ? run.centre[0] + d : run.centre[0];
        const z = run.yaw === 0 ? run.centre[2] : run.centre[2] + d;
        out.push([x, terrainHeightAt(x, z), z]);
      }
      travelled += run.length;
    }
    void travelled;
    return out;
  }, [runs, width, depth, quality.fencePosts]);

  if (!enabled || quality.fencePosts === 0) return null;

  return (
    <group>
      {runs.map((run, index) => (
        <mesh
          key={`run-${index}`}
          position={[run.centre[0], terrainHeightAt(run.centre[0], run.centre[2]) + FENCE_HEIGHT / 2, run.centre[2]]}
          rotation={[0, run.yaw, 0]}
        >
          <planeGeometry args={[run.length, FENCE_HEIGHT]} />
          <meshStandardMaterial
            map={mesh}
            // Repeat along the run only; one repeat spans the full height, so the rails stay
            // at the top and bottom of the fence instead of stacking up it.
            map-repeat-x={Math.max(1, Math.round(run.length / FENCE_TILE))}
            map-repeat-y={1}
            color={palette.structureMast}
            alphaTest={0.35}
            transparent={false}
            side={2}
            roughness={0.65}
            metalness={0.5}
          />
        </mesh>
      ))}

      <Instances limit={512} range={Math.min(posts.length, quality.fencePosts + 8)} frustumCulled={false} castShadow>
        <cylinderGeometry args={[0.028, 0.032, FENCE_HEIGHT * 1.12, 5]} />
        <meshStandardMaterial color={palette.structureMast} roughness={0.6} metalness={0.55} />
        {posts.map((post, index) => (
          <Instance key={`post-${index}`} position={[post[0], post[1] + FENCE_HEIGHT * 0.56, post[2]]} />
        ))}
      </Instances>
    </group>
  );
}
