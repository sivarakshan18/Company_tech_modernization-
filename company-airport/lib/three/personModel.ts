'use client';

import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  Euler,
  Quaternion,
  Vector3,
  type Material,
  type Mesh,
  type Object3D,
  type SkinnedMesh,
} from 'three';

// Shared with airframeGeometry.ts and instancedModel.ts — this file used to carry its own
// copy of the de-quantize routine. See bakedGeometry.ts for why one copy matters.
import { CANONICAL_ITEM_SIZE, dequantizeAttribute } from '@/lib/three/bakedGeometry';

/**
 * Turns a rigged character .glb into flat, instanceable geometry.
 *
 * The check-in crowd draws one figure per employee and must stay a fixed number of draw
 * calls however many employees there are — which rules out cloning the loaded scene per
 * person (that would be seven meshes each). But three.js cannot GPU-instance a
 * `SkinnedMesh`: instancing supplies a per-instance matrix, while skinning needs a whole
 * skeleton per pose, so the two do not compose.
 *
 * The asset has no animation — it is a single standing pose held entirely by the glTF node
 * hierarchy. So the pose is baked ONCE at load: every vertex is pushed through the same
 * four-bone blend the skinning shader would apply, producing ordinary static geometry that
 * instances like any other. The skeleton is then never touched again.
 *
 * Why bake here and not in a build script: `SkinnedMesh.applyBoneTransform` already is the
 * standard skinning path, so this reuses three's own implementation instead of
 * reimplementing bind matrices and joint blending in a .mjs script — and it keeps working
 * if the asset at this path is replaced by a differently-rigged one.
 *
 * Two traps this deliberately avoids, both learned from lib/three/airframeGeometry.ts:
 *
 *   * The shipped .glb is Meshopt-compressed, so its attributes are QUANTIZED and
 *     INTERLEAVED. Reading `attribute.array` directly returns values from neighbouring
 *     attributes at the wrong scale. Everything here goes through the accessor API
 *     (`fromBufferAttribute` / `getX`), which resolves interleaving and normalization.
 *   * `quantize` pads attributes (NORMAL commonly arrives with a dead fourth component).
 *     Normals are recomputed from the baked positions rather than copied, which sidesteps
 *     that entirely — handing the shader a vec4 where it wants a vec3 renders a perfectly
 *     shaped, completely unlit black silhouette with no warning.
 */

/** Coarse role per part, so a caller can tint clothing without repainting skin. */
export type PersonPartRole = 'outfit' | 'legwear' | 'footwear' | 'body' | 'hair' | 'other';

export interface PersonPart {
  /** Stable key for React lists. */
  key: string;
  /** Baked, grounded (min y = 0), horizontally centred, scaled to the requested height. */
  geometry: BufferGeometry;
  material: Material;
  role: PersonPartRole;
}

const HAIR_PATTERN = /hair/i;
const FOOTWEAR_PATTERN = /shoe|footwear|boot/i;
const LEGWEAR_PATTERN = /bottom|trouser|pant|skirt/i;
const OUTFIT_PATTERN = /outfit|cloth|shirt|suit|jacket|dress|top/i;
const BODY_PATTERN = /body|skin|head|face/i;

// Order matters. Footwear and legwear names usually contain "outfit" too, and glasses must
// fall through to 'other' so they are never painted with the clothing colour.
//
// Legwear is split from 'outfit' deliberately: colouring top and bottom together turns every
// figure into a single-colour boiler suit, which reads as hi-vis workwear rather than as the
// business travellers these are meant to be. Colour goes on the upper body; the legs stay a
// dark neutral, which is also what makes the hues legible — a coloured shape needs something
// quiet next to it.
function roleOf(name: string): PersonPartRole {
  if (HAIR_PATTERN.test(name)) return 'hair';
  if (FOOTWEAR_PATTERN.test(name)) return 'footwear';
  if (LEGWEAR_PATTERN.test(name)) return 'legwear';
  if (OUTFIT_PATTERN.test(name)) return 'outfit';
  if (BODY_PATTERN.test(name)) return 'body';
  return 'other';
}


// ---------------------------------------------------------------------------
// Standing pose
// ---------------------------------------------------------------------------

/**
 * How far each bone is turned to bring the arms down to the sides, in radians about the
 * bone's LOCAL X.
 *
 * The asset ships **no animation clips at all** (`gltf-transform inspect` reports "No
 * animations found"), so the glTF node hierarchy holds the bind pose — and for a Ready
 * Player Me export that bind pose is an A-pose. Measured on the shipped file, the hands sit
 * 0.45 units either side of the centreline on a 1.68-unit figure, arms held ~33 degrees out.
 * `applyBoneTransform` faithfully reproduces exactly that and bakes it in, which is why the
 * whole check-in crowd stood with its arms spread.
 *
 * Two things here are counter-intuitive and were both settled by solving against the real
 * bone chain rather than by reasoning:
 *
 *  1. The swing axis is local **X**. Y twists the arm about its own length and Z lifts it.
 *  2. Both arms take the **same sign**. The rig's right-side bones carry a mirrored local
 *     frame, so negating the angle for the right arm — the obvious thing to write — swings
 *     it further OUT and UP, to 0.67 units and above shoulder height. With one shared angle
 *     the result is exactly symmetric.
 *
 * At these values the hands land at +/-0.19 just below the hips, which reads as standing.
 */
const STANDING_POSE: { pattern: RegExp; angle: number }[] = [
  { pattern: /^(left|right)arm(_|$)/i, angle: 0.436 }, // 25 degrees at the shoulder
  { pattern: /^(left|right)forearm(_|$)/i, angle: 0.175 }, // 10 more at the elbow
];

/**
 * Pose the skeleton in place, once, before anything reads its world matrices.
 *
 * Runtime rather than a build script on purpose: it keeps the downloaded asset pristine,
 * needs no re-download, and costs one traversal at load. Bones are matched by NAME PREFIX
 * because this rig suffixes every joint with an index (`LeftArm_27`), and any bone that is
 * absent is skipped — a replacement avatar on a different rig then degrades to whatever
 * pose it shipped with instead of throwing.
 *
 * useGLTF hands back one shared, cached Object3D for a URL, so this must be idempotent:
 * applying it twice would double the rotation. The flag lives on the scene it mutates.
 */
function applyStandingPose(scene: Object3D): void {
  if (scene.userData.aerisStandingPose === true) return;
  scene.userData.aerisStandingPose = true;

  const turn = new Quaternion();
  const euler = new Euler();
  scene.traverse((object) => {
    const entry = STANDING_POSE.find((candidate) => candidate.pattern.test(object.name));
    if (!entry) return;
    euler.set(entry.angle, 0, 0);
    turn.setFromEuler(euler);
    // Post-multiply: rotate in the bone's OWN frame, which is what keeps the shared angle
    // working across both mirrored sides.
    object.quaternion.multiply(turn);
  });
}

export function usePersonModel(url: string, targetHeight: number): PersonPart[] {
  const { scene } = useGLTF(url);

  const parts = useMemo(() => {
    // Arms down BEFORE the world matrices are computed: applyBoneTransform reads the bones'
    // world matrices, so a pose applied afterwards would have no effect at all.
    applyStandingPose(scene);

    // The loaded graph is never added to the R3F tree (only its baked output is rendered),
    // so nothing else will ever update these matrices — and applyBoneTransform reads the
    // bones' world matrices, which do not exist until this runs.
    scene.updateMatrixWorld(true);

    const baked: PersonPart[] = [];
    const vertex = new Vector3();

    scene.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;

      const source = mesh.geometry;
      const positions = source.getAttribute('position');
      if (!positions) return;

      const skinned = mesh as unknown as SkinnedMesh;
      const isSkinned = skinned.isSkinnedMesh === true;
      const count = positions.count;
      const values = new Float32Array(count * 3);

      for (let i = 0; i < count; i += 1) {
        vertex.fromBufferAttribute(positions, i);
        // Returns the posed vertex in the mesh's own local space, so the mesh's world
        // matrix still has to be applied on top.
        if (isSkinned) skinned.applyBoneTransform(i, vertex);
        vertex.applyMatrix4(mesh.matrixWorld);
        values[i * 3] = vertex.x;
        values[i * 3 + 1] = vertex.y;
        values[i * 3 + 2] = vertex.z;
      }

      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(values, 3, false));

      // Every uv set the materials might reference (base colour on uv, ambient occlusion
      // on uv1, and so on). Dropping one silently unmaps whichever map used it.
      for (const name of Object.keys(source.attributes)) {
        if (!name.startsWith('uv')) continue;
        geometry.setAttribute(name, dequantizeAttribute(source.getAttribute(name), CANONICAL_ITEM_SIZE.uv));
      }

      if (source.index) {
        geometry.setIndex(new BufferAttribute(new Uint32Array(source.index.array), 1));
      }
      geometry.computeVertexNormals();

      const sourceMaterial = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as Material;
      const role = roleOf(sourceMaterial?.name ?? mesh.name);

      // Clothing gets its base colour map REMOVED. Per-instance colour multiplies the
      // texture, and multiplying a dark suit by a bright hue just yields a dark hue — which
      // is exactly why the crowd's old per-person tints varied brightness by a few percent
      // and nothing else. With the map gone the garment is flat shaded and the instance
      // colour sets it outright. At a figure roughly forty pixels tall the lost fabric
      // detail is invisible and the colour is the entire point.
      //
      // Skin, hair and footwear keep their maps: a flat-shaded face reads as a mannequin.
      const material = role === 'outfit' ? sourceMaterial.clone() : sourceMaterial;
      if (role === 'outfit') {
        (material as Material & { map: unknown }).map = null;
        material.needsUpdate = true;
      }

      baked.push({ key: mesh.uuid, geometry, material, role });
    });

    if (baked.length === 0) return baked;

    // Fit and ground the whole figure as one body, not per part — scaling each part to its
    // own bounds would explode the character.
    const bounds = new Box3();
    for (const part of baked) {
      part.geometry.computeBoundingBox();
      if (part.geometry.boundingBox) bounds.union(part.geometry.boundingBox);
    }
    const size = bounds.getSize(new Vector3());
    const centre = bounds.getCenter(new Vector3());
    const scale = Number.isFinite(size.y) && size.y > 1e-6 ? targetHeight / size.y : 1;

    // The pose is silent when it is wrong — a badly rotated arm still renders a plausible
    // person from above, which is how the A-pose survived a whole phase. Check the
    // SILHOUETTE instead: a standing figure is roughly a third as wide as it is tall, and
    // the un-posed bind pose measures very nearly square.
    if (process.env.NODE_ENV !== 'production') {
      const widthRatio = size.y > 1e-6 ? size.x / size.y : 0;
      if (widthRatio > 0.55) {
        console.error(
          `Person bake is ${(widthRatio * 100).toFixed(0)}% as wide as it is tall ` +
            `(${size.x.toFixed(2)} x ${size.y.toFixed(2)}) — the arms are still out. ` +
            'STANDING_POSE in lib/three/personModel.ts did not match this rig; check the ' +
            'bone names and re-solve the swing axis against the real chain.',
        );
      }
    }

    for (const part of baked) {
      part.geometry.translate(-centre.x, -bounds.min.y, -centre.z);
      part.geometry.scale(scale, scale, scale);
      part.geometry.computeBoundingSphere();
    }

    return baked;
  }, [scene, targetHeight]);

  // The geometries are created here, so they are ours to free — as are the cloned outfit
  // materials. The rest of the materials belong to useGLTF's shared cache and must NOT be
  // disposed; doing so would blank the asset for every other consumer of this URL.
  useEffect(() => {
    return () => {
      for (const part of parts) {
        part.geometry.dispose();
        if (part.role === 'outfit') part.material.dispose();
      }
    };
  }, [parts]);

  return parts;
}
