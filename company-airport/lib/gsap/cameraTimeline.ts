import gsap from 'gsap';

import type { CameraTarget } from '@/lib/three/cameraKeyframes';

// Plain JS proxy the CameraDirector's useFrame reads every frame and applies to the
// real THREE.PerspectiveCamera. GSAP only ever tweens this proxy (ARCHITECTURE.md
// Section F) — it never touches a THREE.Object3D directly.
export interface CameraProxy {
  px: number;
  py: number;
  pz: number;
  lx: number;
  ly: number;
  lz: number;
  fov: number;
}

/**
 * Single-step move, staged the way a camera operator makes one.
 *
 * The three channels are deliberately NOT one tween. Moving position, aim and field of view
 * on a single curve is a lerp between two matrices — correct, and it reads as a slide. A
 * real move leads with the AIM, lets the body follow, and settles the lens last:
 *
 *   look-at   0                -> 78%   the swing that tells you where you are going
 *   position  8%               -> 100%  the body following the aim
 *   fov       15%              -> 100%  the lens settling once the move is nearly done
 *
 * The offsets are fractions of the SAME `target.duration`, so this costs no extra wall
 * clock — which matters here, because a software-rendered frame budget already stretches an
 * authored 1.8 s move to several seconds and every step button stays disabled throughout.
 */
export function tweenCameraTo(
  proxy: CameraProxy,
  target: CameraTarget,
  opts: { onUpdate: () => void; onComplete: () => void },
): gsap.core.Timeline {
  const total = target.duration;
  const timeline = gsap.timeline();

  timeline.to(
    proxy,
    {
      lx: target.lookAt[0],
      ly: target.lookAt[1],
      lz: target.lookAt[2],
      duration: total * 0.78,
      ease: 'power2.inOut',
      onUpdate: opts.onUpdate,
    },
    0,
  );
  timeline.to(
    proxy,
    {
      px: target.position[0],
      py: target.position[1],
      pz: target.position[2],
      duration: total * 0.92,
      ease: target.ease,
      onUpdate: opts.onUpdate,
    },
    total * 0.08,
  );
  timeline.to(
    proxy,
    {
      fov: target.fov,
      duration: total * 0.85,
      ease: 'power2.out',
      onUpdate: opts.onUpdate,
    },
    total * 0.15,
  );

  timeline.eventCallback('onComplete', opts.onComplete);
  return timeline;
}

/**
 * Two-segment move that rises through an intermediate pose before descending onto the
 * target — used for non-adjacent step jumps.
 *
 * At the old 48-unit site scale a straight line between any two steps was harmless. Across
 * the current ~456-unit site, a jump from check-in to the service pad either drives the
 * camera through the terminal or, at speed, reads as a teleport. Routing long jumps up
 * over the site and back down makes the distance legible.
 *
 * The caller still owns killing this timeline; it is one gsap.timeline like tweenCameraTo,
 * so the same kill-in-the-creating-effect and captured-transition-id guards apply.
 */
export function tweenCameraVia(
  proxy: CameraProxy,
  via: { position: [number, number, number]; lookAt: [number, number, number]; fov: number },
  target: CameraTarget,
  opts: { onUpdate: () => void; onComplete: () => void },
): gsap.core.Timeline {
  // Split the budget so the climb-out is quicker than the settle onto the target — a
  // symmetric split makes the arrival feel like it overshoots and drifts back.
  const climb = target.duration * 0.45;
  const settle = target.duration * 0.75;

  const timeline = gsap.timeline();
  timeline.to(
    proxy,
    {
      px: via.position[0],
      py: via.position[1],
      pz: via.position[2],
      lx: via.lookAt[0],
      ly: via.lookAt[1],
      lz: via.lookAt[2],
      fov: via.fov,
      duration: climb,
      ease: 'power2.in',
      onUpdate: opts.onUpdate,
    },
    0,
  );
  timeline.to(
    proxy,
    {
      px: target.position[0],
      py: target.position[1],
      pz: target.position[2],
      lx: target.lookAt[0],
      ly: target.lookAt[1],
      lz: target.lookAt[2],
      duration: settle,
      ease: 'power3.out',
      onUpdate: opts.onUpdate,
    },
    climb,
  );
  // The lens lands last here too, so the descent finishes on a framing rather than on a
  // zoom — the same staging as tweenCameraTo, within the segment budget already allotted.
  timeline.to(
    proxy,
    {
      fov: target.fov,
      duration: settle * 0.8,
      ease: 'power2.out',
      onUpdate: opts.onUpdate,
    },
    climb + settle * 0.2,
  );
  timeline.eventCallback('onComplete', opts.onComplete);
  return timeline;
}
