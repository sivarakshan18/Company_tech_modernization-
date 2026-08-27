'use client';

import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import { ACESFilmicToneMapping, Color, type DirectionalLight } from 'three';

import { AircraftInstances } from '@/components/scene/AircraftInstances';
import { ClientReception } from '@/components/scene/ClientReception';
import { ClientAirport } from '@/components/scene/ClientAirport';
import { DeliveryDestination } from '@/components/scene/DeliveryDestination';
import { CompanyStatsBoard } from '@/components/scene/CompanyStatsBoard';
import { EmployeeCrowd } from '@/components/scene/EmployeeCrowd';
import { QueueBarriers } from '@/components/scene/QueueBarriers';
import { StadiumLights } from '@/components/scene/StadiumLights';
import { ExplodedAircraft } from '@/components/scene/ExplodedAircraft';
import { Clouds } from '@/components/scene/Clouds';
import { PortfolioFleet } from '@/components/scene/PortfolioFleet';
import { PortfolioDestinations } from '@/components/scene/PortfolioDestinations';
import { Airport } from '@/components/scene/Airport';
import { PerimeterFence } from '@/components/scene/PerimeterFence';
import { Vegetation } from '@/components/scene/Vegetation';
import { ControlTower } from '@/components/scene/ControlTower';
import { DepartureBoardStructure } from '@/components/scene/DepartureBoardStructure';
import { FuelFarm } from '@/components/scene/FuelFarm';
import { UpgradeHangar } from '@/components/scene/UpgradeHangar';
import { Airfield } from '@/components/scene/Airfield';
import { CreateGate } from '@/components/scene/CreateGate';
import { FocusHighlight } from '@/components/scene/FocusHighlight';
import { AirfieldLighting } from '@/components/scene/AirfieldLighting';
import { Terminal } from '@/components/scene/Terminal';
import { CAMERA_KEYFRAMES, STEP_FOCUS_ZONE } from '@/lib/three/cameraKeyframes';
import { AIRPORT_ZONES, CAMERA_FAR, CAMERA_NEAR, SITE_CENTRE, SITE_DEPTH, SITE_WIDTH } from '@/lib/three/airportLayout';
import { SCENE_THEMES, type SceneTheme } from '@/lib/three/palette';
import { useScenePalette } from '@/lib/three/sceneTheme';
import { PostProcessing } from '@/components/experience/PostProcessing';
import { QualityGovernor, DASHBOARD_DPR } from '@/components/experience/QualityGovernor';
import { getColdQuality, useQuality } from '@/lib/three/quality';
import { SceneStep, useAppStore } from '@/store';
import { consumeDragFlag } from '@/lib/three/dragGesture';

import { CameraDirector } from './CameraDirector';
import { ShadowFocus } from './ShadowFocus';
import { ExposureSync } from './ExposureSync';
import { PanControls } from './PanControls';

const openAirport = CAMERA_KEYFRAMES[SceneStep.OpenAirport];
const SCENE_INITIAL_EXPOSURE = SCENE_THEMES.night.exposure;

/**
 * How much of the probe's own light to admit.
 *
 * The HDRI is a WRAP, not a second key. The authored palettes are deliberate — night is a
 * crushed near-black airfield whose light is supposed to come from its own fixtures — and a
 * probe at full strength simply overwrites that. Cutting the environment rather than
 * raising exposure is the same rule the day rig already follows: a washed-out frame is too
 * much fill, and exposure makes it worse.
 */
const HDRI_WRAP = 0.55;

/**
 * Which probe file a theme uses.
 *
 * The path is built from the theme name, and only `day` and `night` have an .hdr on disk —
 * so `sunrise` would ask for a file that is not there. The two new themes borrow the probe
 * whose light level they are closest to. Inert today (every quality tier sets
 * `hdriResolution: null`, because the probe path renders white on a software renderer) but
 * this is exactly the trap that would fire on the first person to flip a tier on to test it.
 */
const HDRI_BASENAME: Record<SceneTheme, string> = {
  sunrise: 'day',
  day: 'day',
  sunset: 'night',
  night: 'night',
};

/**
 * Warms the whole procedural environment for a theme, by multiplying every emitter's
 * authored colour.
 *
 * The nine Lightformers below are authored as one cool studio dome and only their overall
 * INTENSITY was ever per-theme, so nothing could make the ambient light warm — which would
 * have left sunrise with an orange sky over a blue-lit airport. White is the identity, so
 * night and day come out of this untouched.
 */
function tinted(base: string, tint: string): string {
  return `#${new Color(base).multiply(new Color(tint)).getHexString()}`;
}

export default function SceneCanvas() {
  const showAtmosphere = useAppStore((state) => state.showAtmosphere);
  const theme = useAppStore((state) => state.theme);
  const sceneStep = useAppStore((state) => state.sceneStep);
  const quality = useQuality();
  const dashboardVisible = useAppStore((state) => state.dashboardVisible);
  const covered = dashboardVisible && sceneStep === SceneStep.ControlTower;
  // COLD: the probe resolution is fixed for the page's lifetime. Swapping the file
  // mid-session would re-suspend the loader and blank the airport.
  const hdriResolution = getColdQuality().hdriResolution;
  const hdriFile = hdriResolution
    ? `/hdri/${HDRI_BASENAME[theme]}_${hdriResolution}.hdr`
    : null;
  const emitterGain = hdriFile ? 0.6 : 1;
  const palette = useScenePalette();
  const tint = palette.environmentTint;
  const keyLightRef = useRef<DirectionalLight>(null);

  // ContactShadows bakes once (frames={1}) and cannot cover a 456-unit site at any usable
  // resolution, so it follows the step's zone the way the shadow frustum does. Remounting
  // it on a key is what forces the re-bake — that is the whole point of frames={1}.
  const focusZoneId = STEP_FOCUS_ZONE[sceneStep];
  const focusCentre = focusZoneId ? AIRPORT_ZONES[focusZoneId].centre : SITE_CENTRE;
  const contactShadowScale = focusZoneId ? 150 : 420;

  return (
    <Canvas
      // Clicking nothing clears the focus — the same gesture that deselects in any 3D tool.
      // Guarded by the drag flag so releasing a pan over empty ground is not read as a click.
      onPointerMissed={() => {
        if (consumeDragFlag()) return;
        useAppStore.getState().clearFocus();
      }}
      // dpr and shadows are TIER-DRIVEN and reactive: R3F's configure() runs on every
      // render with no dep array, so it re-applies both when these props change. That is
      // why the quality tier needs no imperative bridge of its own.
      //
      // dpr collapses hard while the Control Tower dashboard covers the canvas — at 0.15
      // opacity behind an opaque panel, 12% of the pixels is indistinguishable.
      dpr={covered ? DASHBOARD_DPR : quality.dpr}
      shadows={quality.shadows}
      // "always" for now so the terminal crowd (continuous animation) keeps moving
      // on every step; Phase 12 revisits "demand" mode once there's more of the
      // scene to reason about the perf budget for.
      frameloop="always"
      // near/far come from lib/three/airportLayout.ts, sized to the real site. The old
      // far = 300 clipped step 9's arrivals outright — they sat 338+ units away.
      camera={{ position: openAirport.position, fov: openAirport.fov, near: CAMERA_NEAR, far: CAMERA_FAR }}
      // The reference video is a filmic render, not a raw WebGL frame: ACES tone
      // mapping plus a low exposure is what gives it the crushed near-black ground
      // and the soft roll-off on the white airframes.
      // toneMappingExposure is only the INITIAL value — R3F does not re-apply `gl`
      // props after mount, so ExposureSync owns it from here (it is the one renderer
      // setting the day/night switch has to change).
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: SCENE_INITIAL_EXPOSURE }}
    >
      {/* FIRST and unconditional. It owns the only priority-1 useFrame in the app, which
          means it owns the draw — if it ever failed to mount, or unmounted while holding
          priority, the canvas would simply freeze with no error. */}
      <QualityGovernor />
      {/* Builds the composer and publishes it; QualityGovernor calls it. Two priority-1
          frame callbacks would each draw the scene, so only one of these owns a render. */}
      <PostProcessing />
      <ExposureSync />
      <color attach="background" args={[palette.background]} />
      <fog attach="fog" args={[palette.background, palette.fogNear, palette.fogFar]} />

      {/*
        Image-based lighting is what separates the reference's rendered look from a
        flat three-point rig — it puts real, varying reflections on the airframes and
        soft gradient falloff on the terminal shell.

        This is a PROCEDURAL environment built from <Lightformer> emitters rather
        than drei's `preset` prop: presets fetch an HDR from a CDN, which this
        offline-leaning dev environment can't rely on. `frames={1}` bakes the cube
        map once instead of re-rendering it every frame.
      */}
      {/* `key={theme}` forces a remount on the day/night switch: `frames={1}` bakes the
          cube map exactly once, so without a remount the environment would keep the
          intensities it was baked with and only the analytical lights would change. */}
      {/* A REAL HDRI, composed WITH the authored emitters rather than instead of them.
          drei routes to EnvironmentPortal whenever children are present, which renders
          `files` as the virtual scene's background and bakes the Lightformers on top of
          it — so the probe supplies believable sky light and the rect/ring emitters keep
          shaping the specular exactly as authored.

          `background` stays false on purpose: <color attach="background"> and the fog band
          are the authored night sky, and showing a photographic sky behind a deliberately
          crushed palette would undo the whole look. The HDRI is LIGHT ONLY.

          The existing emitters drop to 0.6x now that the probe carries the ambient wrap;
          leaving them at full strength double-counts and washes the night out. */}
      <Environment
        key={`environment-${theme}-${hdriFile ?? 'procedural'}`}
        files={hdriFile ?? undefined}
        resolution={quality.envResolution}
        // Scene-level scale over the WHOLE baked cube — probe and emitters alike. The
        // emitters below are therefore NOT pre-multiplied by it any more; doing both
        // double-counted and is what blew the first HDRI attempt out to white.
        environmentIntensity={palette.environmentIntensity * (hdriFile ? HDRI_WRAP : 1)}
        frames={1}
      >
        {/* Emitter placement is site-relative: these were authored around the origin for a
            48-unit airport, and left there they would sit off in the grass west of the
            terminal rather than over the airfield. */}
        {/* Broad overhead soft box — the key. */}
        <Lightformer form="rect" intensity={0.62 * emitterGain} color={tinted('#e6edf5', tint)} position={[SITE_CENTRE[0], 110, SITE_CENTRE[2]]} rotation={[Math.PI / 2, 0, 0]} scale={[SITE_WIDTH * 0.5, SITE_DEPTH * 0.7, 1]} />
        {/* Cool horizon wrap, front and back, for rim separation on the fleet. */}
        <Lightformer form="rect" intensity={0.2 * emitterGain} color={tinted('#8fa6bd', tint)} position={[SITE_CENTRE[0], 20, SITE_CENTRE[2] + SITE_DEPTH * 0.55]} scale={[SITE_WIDTH * 0.7, 45, 1]} />
        <Lightformer form="rect" intensity={0.16 * emitterGain} color={tinted('#5d7a8f', tint)} position={[SITE_CENTRE[0], 20, SITE_CENTRE[2] - SITE_DEPTH * 0.55]} rotation={[0, Math.PI, 0]} scale={[SITE_WIDTH * 0.7, 45, 1]} />
        {/* Side fills, deliberately dim — the reference scene is very contrasty. */}
        <Lightformer form="rect" intensity={0.12 * emitterGain} color={tinted('#7d8e9e', tint)} position={[SITE_CENTRE[0] - SITE_WIDTH * 0.5, 26, SITE_CENTRE[2]]} rotation={[0, Math.PI / 2, 0]} scale={[SITE_DEPTH * 0.7, 45, 1]} />
        <Lightformer form="rect" intensity={0.12 * emitterGain} color={tinted('#7d8e9e', tint)} position={[SITE_CENTRE[0] + SITE_WIDTH * 0.5, 26, SITE_CENTRE[2]]} rotation={[0, -Math.PI / 2, 0]} scale={[SITE_DEPTH * 0.7, 45, 1]} />
        {/* Ring and circle emitters — the cheapest premium cue available, and the reason
            the fleet reads as polished metal rather than painted card. A rect emitter
            produces a broad shapeless highlight; a small bright disc and two long thin
            rings produce the crisp elongated glints that a curved fuselage reflects. They
            only land on materials with real envMapIntensity, which is why the fleet's is
            raised alongside this. */}
        <Lightformer
          form="circle"
          intensity={2.2}
          color={tinted('#ffffff', tint)}
          position={[SITE_CENTRE[0] + SITE_WIDTH * 0.18, 62, SITE_CENTRE[2] - SITE_DEPTH * 0.12]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 10, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color={tinted('#cfe0f2', tint)}
          position={[SITE_CENTRE[0] - SITE_WIDTH * 0.3, 44, SITE_CENTRE[2] + SITE_DEPTH * 0.22]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[26, 3.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={0.8}
          color={tinted('#9fb6c9', tint)}
          position={[SITE_CENTRE[0] + SITE_WIDTH * 0.3, 40, SITE_CENTRE[2] - SITE_DEPTH * 0.22]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[22, 3, 1]}
        />
      </Environment>

      {/* Analytical lights on top of the IBL: a single cool key that casts the
          scene's shadows, and a low ambient floor so nothing crushes to pure black.
          The reference has no coloured bounce lighting anywhere — the only saturated
          colour in the scene comes from the teal status accents. */}
      <ambientLight intensity={palette.ambientIntensity} color={palette.ambientColor} />
      {/* Position, target and shadow-frustum bounds are all driven imperatively by
          ShadowFocus so the one shadow caster follows the active zone — a single fixed
          frustum cannot hold usable resolution across a 456-unit site. The values here are
          only the pre-first-frame defaults. */}
      <directionalLight
        // Keyed on the map size: three allocates light.shadow.map on first use and never
        // reallocates it, so changing mapSize on a live light does nothing. Remounting is
        // what forces a fresh allocation. ShadowFocus's eased refs survive it deliberately,
        // so a tier change does not make the shadow pop.
        key={`key-light-${quality.shadowMapSize}`}
        ref={keyLightRef}
        position={[SITE_CENTRE[0] + 70, 110, SITE_CENTRE[2] + 55]}
        intensity={palette.keyIntensity}
        color={palette.keyColor}
        castShadow={quality.shadows !== false}
        shadow-mapSize={[quality.shadowMapSize || 1024, quality.shadowMapSize || 1024]}
        shadow-camera-near={1}
        shadow-camera-far={420}
        shadow-camera-left={-190}
        shadow-camera-right={190}
        shadow-camera-top={190}
        shadow-camera-bottom={-190}
        // Retuned for the new PCF path: normalBias (set per-frame by ShadowFocus from the
        // live texel density) does the real acne suppression, so the constant bias can be
        // small. At -0.0006 it was large enough to peter-pan contact points at the focused
        // frustum's 17 texels/unit.
        shadow-bias={-0.00015}
      />
      <ShadowFocus lightRef={keyLightRef} />
      <hemisphereLight args={[palette.hemisphereSky, palette.hemisphereGround, palette.hemisphereIntensity]} />

      {/* Soft grounding shadow under the apron — the reference's aircraft and
          structures all sit in a tight ambient-occlusion pool that a single
          directional light can't produce on its own. */}
      {quality.contactShadowResolution > 0 && (
      <ContactShadows
        // Keyed for the same reason as <Environment>: frames={1} renders the pool once.
        // Prefixed because these two are siblings — a bare `theme` key would collide.
        key={`contact-shadows-${theme}-${focusZoneId ?? 'site'}`}
        position={[focusCentre[0], 0.03, focusCentre[2]]}
        scale={contactShadowScale}
        resolution={quality.contactShadowResolution}
        blur={2.4}
        opacity={palette.contactShadowOpacity}
        far={30}
        color="#000000"
        frames={1}
      />
      )}

      {showAtmosphere && quality.sparkleCount > 0 && (
        <Sparkles
          count={quality.sparkleCount}
          scale={[SITE_WIDTH * 0.75, 34, SITE_DEPTH * 0.75]}
          position={[SITE_CENTRE[0], 16, SITE_CENTRE[2]]}
          size={2.2}
          speed={0.12}
          opacity={palette.atmosphereOpacity}
          color={palette.atmosphereColor}
        />
      )}

      <Airport />
      <CompanyStatsBoard />
      {/* Planted straight after the ground it stands on, and deliberately OUTSIDE the
          Suspense boundary below: these are procedural, load nothing, and have no reason to
          wait on an asset. */}
      <PerimeterFence />
      <Vegetation />

      {/* The shared boundary for everything that loads a .glb.
          <Canvas> supplies no implicit Suspense and useGLTF throws a promise on first load,
          so without a boundary the whole tree crashes. One boundary rather than ten keeps
          the airport appearing as a piece instead of building up part by part. */}
      <Suspense fallback={null}>
        <Terminal />
        <ControlTower />
        <DepartureBoardStructure />
        <FuelFarm />
        <UpgradeHangar />
        {/* In the SHARED boundary, not one of its own: it is visible at every step, so the
            ClientAirport argument for a separate boundary (a step-9-only site the whole
            airport should not wait on) does not apply. */}
        <ClientReception />
        <StadiumLights />
        <AircraftInstances />
        <ExplodedAircraft />
        {/* Inside the shared boundary: PortfolioFleet calls useAirframe, which reads the
            same airframe .glb the parked fleet does. */}
        <PortfolioFleet />
        {/* EmployeeCrowd loads a character .glb, so it belongs inside the shared boundary
            too — and it is baked once at load, not per frame. */}
        <EmployeeCrowd />
      </Suspense>

      <Airfield />
      <CreateGate />
      <FocusHighlight />
      <AirfieldLighting />
      <QueueBarriers />
      {/* Its own boundary: ClientAirport loads the character .glb for the client party, and
          it is a step-9-only site. Sharing the main boundary would make the whole airport
          wait on it; sharing none at all would crash, because <Canvas> supplies no implicit
          Suspense and useGLTF throws a promise on first load. */}
      <Suspense fallback={null}>
        <ClientAirport />
      </Suspense>
      {/* No boundary needed: the destination site is procedural geometry, no glb. */}
      <DeliveryDestination />
      <PortfolioDestinations />
      <Clouds />

      {/* PanControls is mounted BEFORE CameraDirector on purpose. R3F runs useFrame
          callbacks in mount order, so this way the pan the drag writes is applied by
          CameraDirector in the same frame instead of the next one — a frame of input
          latency the user reads as the ground lagging behind the cursor. It does not
          disturb PanControls' own once-per-frame invariant: its raycast still runs
          against the camera as applied last frame, which is still exactly the pan value
          the store holds at that moment. */}
      <PanControls />
      <CameraDirector />
    </Canvas>
  );
}
