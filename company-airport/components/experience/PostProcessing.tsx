'use client';

import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { HalfFloatType, WebGLRenderTarget } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js';
import { Vector2 } from 'three';

import { setComposer } from '@/lib/three/composer';
import { useQuality } from '@/lib/three/quality';
import { useScenePalette } from '@/lib/three/sceneTheme';
import { useAppStore } from '@/store';

// The post-processing stack, built on THREE'S OWN EffectComposer.
//
// CLAUDE.md records that `@react-three/postprocessing@3.0.5` + `postprocessing@6.39.4`
// crash on mount against three@0.185 (`Cannot read properties of null (reading 'alpha')`)
// and concludes that "bloom and ambient occlusion cannot ship". That conclusion is true of
// THAT WRAPPER only — neither package is installed here any more, and three ships its own
// composer and passes in `examples/jsm/postprocessing`, which is an entirely different
// code path. This is that path. Do not reintroduce the pmndrs wrapper.
//
// WHY THIS COMPONENT DOES NOT OWN A FRAME CALLBACK
//
// R3F disables its own render for any useFrame priority > 0, and two priority-1
// subscribers would each draw the scene. QualityGovernor owns the single render callback;
// this component only BUILDS the composer and publishes it through lib/three/composer.
//
// TONE MAPPING NEEDS NO CHANGES. three sets NoToneMapping for any material rendered into a
// render target, and OutputPass re-reads renderer.toneMapping/toneMappingExposure every
// frame — so ACES and the day/night exposure switch keep working through the composer, and
// ExposureSync stays exactly as it is.

/** Bloom's own resolution basis. Kept small: its cost is fill rate, not geometry. */
const BLOOM_BASE = new Vector2(256, 256);

export function PostProcessing() {
  const quality = useQuality();
  const palette = useScenePalette();
  const theme = useAppStore((state) => state.theme);
  // Read once for construction. Reading these off `useThree` is safe HERE because this
  // component never mutates them in a frame loop — it only passes them to the composer.
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const viewportDpr = useThree((state) => state.viewport.dpr);

  const composerRef = useRef<EffectComposer | null>(null);
  const failedRef = useRef(false);

  // Rebuilt on tier or theme change: the pass SET differs per tier and pass PARAMETERS
  // differ per theme. A few milliseconds on a user-initiated switch is the right trade
  // against branching inside the frame loop.
  const rebuildKey = `${quality.postProcessing}:${quality.bloom}:${quality.postSamples}:${quality.bloomScale}:${theme}`;

  useEffect(() => {
    // Construct in an EFFECT inside try/catch, never useMemo. useMemo runs during render,
    // and a throw during render is caught by R3F's internal boundary, hoisted to
    // CanvasImpl and rethrown — which unmounts the whole <Canvas> tree and leaves a blank
    // screen with a live DOM HUD. That is the exact signature of the old crash, and it is
    // unrecoverable. In an effect, a failure is just a failure.
    if (!quality.postProcessing || failedRef.current) {
      setComposer(null);
      return;
    }

    const context = gl.getContext();
    // Feature-detect before attempting anything. Bloom's half-float targets need these,
    // and on a software renderer detectQualityTier() has already returned `low`, so this
    // is really about a real-but-weak GPU whose driver would fail mid-construction.
    const hasWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && context instanceof WebGL2RenderingContext;
    const hasFloat = Boolean(context.getExtension('EXT_color_buffer_float'));
    if (!hasWebGL2 || !hasFloat) {
      console.warn('[aeris] post-processing unavailable (WebGL2/float buffers missing) — rendering plain.');
      setComposer(null);
      return;
    }

    let composer: EffectComposer | null = null;
    try {
      // EffectComposer's default render target has NO `samples`, so compositing silently
      // throws away the canvas's own MSAA. Pass an explicit one.
      const target = new WebGLRenderTarget(
        Math.max(1, Math.floor(size.width * viewportDpr)),
        Math.max(1, Math.floor(size.height * viewportDpr)),
        { type: HalfFloatType, samples: quality.postSamples },
      );
      composer = new EffectComposer(gl, target);
      composer.setSize(size.width, size.height);
      composer.setPixelRatio(viewportDpr);

      composer.addPass(new RenderPass(scene, camera));

      if (quality.bloom) {
        // Selective bloom by LUMINANCE THRESHOLD, not by layers. The layer +
        // darkenNonBloomed technique renders the whole scene a second time, which at ~190
        // draw calls is the most expensive thing that could be added here — and this
        // scene does not need it. The night palette is crushed by design, so the split is
        // already there in linear HDR: lit airframes land ~0.7-0.95 while the emissive
        // runway/taxiway beads and mast heads (toneMapped={false} at intensity 2.2-2.8)
        // land 1.4-2.4. A threshold of 1.0 separates them with real margin.
        const bloom = new UnrealBloomPass(
          BLOOM_BASE,
          palette.bloomStrength,
          palette.bloomRadius,
          palette.bloomThreshold,
        );
        // smoothWidth is not a constructor argument and is not re-pushed per frame (only
        // luminosityThreshold is), so setting it once sticks. The default 0.01 is a hard
        // knee that makes the sequenced approach strobes pop on and off rather than
        // breathe.
        // The typings declare highPassUniforms as {}, so this needs a cast — the uniform
        // is real and documented in UnrealBloomPass's own source.
        (bloom.highPassUniforms as Record<string, { value: number }>).smoothWidth.value =
          palette.bloomSmoothWidth;
        if (quality.bloomScale < 1) {
          // addPass() overwrites whatever resolution the constructor was given, and nMips
          // is fixed at 5, so the only way to halve bloom's fill cost is to intercept the
          // resize. 12 fullscreen passes at quarter the pixels.
          const baseSetSize = UnrealBloomPass.prototype.setSize;
          bloom.setSize = (width: number, height: number) => {
            baseSetSize.call(
              bloom,
              Math.max(1, Math.round(width * quality.bloomScale)),
              Math.max(1, Math.round(height * quality.bloomScale)),
            );
          };
        }
        composer.addPass(bloom);
      }

      // ACES + sRGB happen here, exactly once, and always after bloom — after tone
      // mapping everything is clamped into [0,1] and an emissive at 2.4 would be
      // indistinguishable from white paint at 0.95. The HDR headroom in the half-float
      // buffer IS the selectivity mechanism.
      composer.addPass(new OutputPass());

      // FXAA only where the target carries no MSAA. It goes AFTER OutputPass because it
      // needs perceptual/sRGB luminance, not linear.
      if (quality.postSamples === 0) composer.addPass(new FXAAPass());

      // Smoke-test before trusting it. A pass can construct cleanly and still fail on
      // first draw; the documented failure signature here is gl.getError() === 37442
      // (INVALID_OPERATION), which is also what troika's text pipeline produces.
      composer.render(0.016);
      const error = context.getError();
      if (error !== 0) {
        throw new Error(`composer smoke test failed with gl.getError() ${error}`);
      }

      composerRef.current = composer;
      setComposer(composer);
    } catch (cause) {
      console.warn('[aeris] post-processing failed to initialise — rendering plain.', cause);
      failedRef.current = true;
      composer?.dispose();
      composerRef.current = null;
      setComposer(null);
    }

    return () => {
      setComposer(null);
      composerRef.current?.dispose();
      composerRef.current = null;
    };
  }, [rebuildKey, gl, scene, camera, quality, palette, size.width, size.height, viewportDpr]);

  // Resize the live composer without rebuilding it.
  useEffect(() => {
    const composer = composerRef.current;
    if (!composer) return;
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(viewportDpr);
  }, [size.width, size.height, viewportDpr]);

  // A lost context can never be recovered silently — preventDefault is what makes
  // restoration possible at all, and dropping the composer means the scene keeps
  // rendering plain instead of going black.
  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (event: Event) => {
      event.preventDefault();
      failedRef.current = true;
      setComposer(null);
      composerRef.current = null;
      console.warn('[aeris] WebGL context lost — post-processing disabled.');
    };
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [gl]);

  return null;
}
