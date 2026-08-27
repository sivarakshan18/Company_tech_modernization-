'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Instance, Instances, useGLTF } from '@react-three/drei';
import type { Group } from 'three';

import { BuildingSign } from '@/components/scene/BuildingSign';
import { useFocusHandlers } from '@/components/scene/useFocusable';
import { clientReceptionLines, statsSignature } from '@/lib/hud/companyStats';
import { CLIENT_RECEPTION } from '@/lib/three/airportLayout';
import { buildCompanyStatsFace } from '@/lib/three/companyStatsFace';
import { useFittedModel } from '@/lib/three/fittedModel';
import { PALETTE } from '@/lib/three/palette';
import { usePersonModel } from '@/lib/three/personModel';
import { getColdQuality, useQuality } from '@/lib/three/quality';
import { useScenePalette, useThemedStructureTint } from '@/lib/three/sceneTheme';
import { useAppStore } from '@/store';

// The client reception — where the customer arrives, on the open ground south-west of the
// gate apron.
//
// That corner was the last genuinely empty ground inside the site, and from the establishing
// shot it read as a hole in an otherwise built-up airfield. See CLIENT_RECEPTION in
// airportLayout.ts for why this is an Envelope rather than a Zone, and how its position is
// derived from the apron and the company compound rather than typed.
//
// The building is a downloaded shell (818 triangles, one material, no animation clips), so
// EVERYTHING that makes it read as an entrance is built here: there is no door mesh to open
// and no interior to reveal. The alcove is a recess cut into the facade with geometry, and
// the people are standing in it.
const MODEL_URL = '/models/client-reception.glb';

/**
 * What the rooftop sign says.
 *
 * Sentence case, the repo convention BuildingSign documents — and "Client airport" rather
 * than the bare word "Airport" on purpose: the terminal's own baked "AIRPORT" lettering was
 * deliberately covered over with "TERMINAL" (see TerminalSignLights), and putting the same
 * word back on a second building two hundred units away would undo that distinction.
 */
const SIGN_TEXT = 'Client airport';
/** Sign height in world units. The width follows the drawn canvas's aspect. */
const SIGN_HEIGHT = 3;

// ── The alcove ───────────────────────────────────────────────────────────────
// SIZED AGAINST THE PEOPLE, not against the facade — the rule TerminalGates states and the
// reason the check-in gates had to be rebuilt. A 22-unit frontage will happily swallow an
// opening that is four figures wide, at which point the people standing in it read as ants
// in a hangar mouth. This is a generous reception door: a little under three figures wide
// and a little under two tall, against the 1.7-unit baked crowd.
const PERSON_HEIGHT = 1.7;
const ALCOVE_WIDTH = 4.6;
const ALCOVE_HEIGHT = 3;
/**
 * How far the jambs and lintel stand PROUD of the facade.
 *
 * The opening is a dark panel flush with the wall, not a box cut back into it, and that is
 * forced by the asset: an 818-triangle shell has no hole in it, so a recess modelled behind
 * the facade would simply be hidden by the wall in front of it (with the two coincident
 * faces z-fighting for good measure).
 *
 * It is also why the entrance has no porch. A roof at head height occludes about
 * h / tan(elevation) of the floor behind it, and the focus profile views this building from
 * 22 degrees up — so a 3-unit roof would hide 7.3 units of floor, which is more than any
 * sensible porch is deep. The people would be roofed out of the one view that exists to look
 * at them. Shallow jambs give the opening its edge thickness instead, and the lintel is thin
 * enough that a sightline to a 1.7-unit figure passes a unit beneath it.
 */
const REVEAL_DEPTH = 0.5;
/** Lit strip over the opening. */
const HEADER_HEIGHT = 0.28;
/** Depth of the light patch the header throws onto the ground outside. */
const THRESHOLD_GLOW_DEPTH = 2.6;

/**
 * Where the clients stand, as offsets from the centre of the opening.
 *
 * z is small and positive — they stand IN the doorway, against the dark panel, rather than
 * somewhere behind it. Nothing then occludes them from any angle, and against an unlit
 * opening a figure at the threshold is what actually reads as "someone is inside".
 */
const CLIENTS: { x: number; z: number; yaw: number }[] = [
  { x: -1.45, z: 0.35, yaw: 0.22 },
  { x: -0.5, z: 0.95, yaw: -0.12 },
  { x: 0.6, z: 0.5, yaw: 0.1 },
  { x: 1.5, z: 1.05, yaw: -0.3 },
];

/** Heading on the plaque. Caps, following the board lettering this face builder already uses. */
const PLAQUE_TITLE = 'CLIENT RECEPTION';

/**
 * The plaque beside the door.
 *
 * 7 units, not the 3.4 it started at: at that size it rendered as an illegible smudge tucked
 * against the door jamb. A sign nobody can read is worse than no sign — it is visual noise
 * that looks like a texture fault. Still three lines rather than the stats board's six; this
 * is a plaque, not a second dashboard.
 */
const PLAQUE_WIDTH = 7;

export function ClientReception() {
  const { scene, scale, offset, size } = useFittedModel(MODEL_URL, {
    width: CLIENT_RECEPTION.width,
  });
  const palette = useScenePalette();
  // See ScenePalette.fixtureGlow — the same dimmable "are the lights on" value the terminal
  // gates and the airfield masts read.
  const glow = palette.fixtureGlow;
  const quality = useQuality();

  // Glass-and-steel, like the terminal rather than the hangar — this is a building the
  // customer walks into, not a shed.
  useThemedStructureTint(scene, palette.structureTerminal, {
    envMapIntensity: 1.2,
    roughness: 0.5,
    metalness: 0.2,
  });

  // A model's bounding box is a claim about the FILE, not about the building. This is the
  // Terminal.tsx guard: three assets in this repo have shipped a Box3 poisoned by geometry
  // nobody could see, and one of those came from our own build pipeline. If a replacement
  // asset changes shape, fail here rather than sliding the alcove and the sign quietly off
  // the facade.
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    const expected = [CLIENT_RECEPTION.width, CLIENT_RECEPTION.height, CLIENT_RECEPTION.depth];
    const drift = expected.map((value, axis) => Math.abs(size[axis] - value));
    if (drift.some((value) => value > 0.05)) {
      console.error(
        `[ClientReception] fitted size ${size.map((v) => v.toFixed(2)).join(' x ')} does not ` +
          `match CLIENT_RECEPTION's ${expected.map((v) => v.toFixed(2)).join(' x ')}. ` +
          'Re-measure public/models/client-reception.glb with scripts/measure-model.mjs and ' +
          'update CLIENT_RECEPTION_MODEL_SIZE in lib/three/airportLayout.ts.',
      );
    }
  }, [size]);

  const parts = usePersonModel(getColdQuality().personModelUrl, PERSON_HEIGHT);

  // ── The plaque's live numbers ──────────────────────────────────────────────
  const flightOrder = useAppStore((state) => state.flightOrder);
  const flightsById = useAppStore((state) => state.flights);

  // Derived in the component body, never inside a selector: a selector returning a fresh
  // array hands back a new reference every render and trips subscribeWithSelector into an
  // update loop.
  const lines = clientReceptionLines(flightOrder, flightsById);
  const signature = statsSignature(lines);

  // Memoized on WHAT THE PLAQUE SHOWS, not on the data's identity — the 60-second refresh
  // poll rebuilds the flights record wholesale, so keying on the object would redraw and
  // re-upload this texture every minute for no visible change.
  const face = useMemo(
    () => buildCompanyStatsFace(lines, PLAQUE_TITLE),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- signature is the value form of `lines`
    [signature],
  );

  // Textures we create are ours to dispose; the useGLTF originals are shared and are not.
  useEffect(() => () => face.texture.dispose(), [face]);

  const focusRef = useRef<Group | null>(null);
  const focusHandlers = useFocusHandlers({
    id: 'clientReception',
    kind: 'clientReception',
    targetRef: focusRef,
  });

  // The facade is on +Z, so everything hangs off the model's own measured half-depth rather
  // than off a constant — a replacement asset carries its entrance with it.
  const faceZ = size[2] / 2;
  const plaqueHeight = PLAQUE_WIDTH / face.aspect;

  return (
    <group
      position={[CLIENT_RECEPTION.centre[0], 0, CLIENT_RECEPTION.centre[2]]}
      rotation={[0, CLIENT_RECEPTION.yaw, 0]}
    >
      {/* The ref sits on the fitted-model group, so a focus click measures the BUILDING and
          not the sign standing proud of its roof or the figures on its forecourt. */}
      <group ref={focusRef} {...focusHandlers} scale={scale}>
        <group position={offset}>
          <primitive object={scene} />
        </group>
      </group>

      {/* ── Rooftop sign ──────────────────────────────────────────────────────
          Anchored off the MEASURED extent, the FuelFarm convention, so it follows a
          replacement asset. Its glow is baked into the canvas as stacked shadow passes
          rather than left to the bloom pass, which is what keeps it lit on the low tier
          where bloom is off — a sign that stops being lit on a weak machine reads as a bug
          rather than as a setting. */}
      <BuildingSign
        text={SIGN_TEXT}
        color={PALETTE.accent}
        height={SIGN_HEIGHT}
        position={[0, size[1] + SIGN_HEIGHT * 0.75, faceZ * 0.35]}
      />

      {/* ── The alcove ────────────────────────────────────────────────────────
          A recess cut back into the facade, the TerminalGates reveal pattern. Deliberately
          NOT roofed with a canopy: CheckInCanopy's header works out that anything roofed at
          head height occludes roughly h / tan(20 deg) of floor behind its leading edge from a
          downward-looking camera, which is how the check-in gates came to be hidden by their
          own porch. */}
      <group position={[0, 0, faceZ]}>
        {/* The opening itself: an unlit near-black panel a hair proud of the facade, so it
            reads as a way into a dark hall rather than as a rectangle painted on the wall.
            Unlit on purpose — a standard material here picks up the key light and turns the
            doorway into a pale patch brighter than the wall around it. */}
        <mesh position={[0, ALCOVE_HEIGHT / 2, 0.03]}>
          <planeGeometry args={[ALCOVE_WIDTH, ALCOVE_HEIGHT]} />
          <meshBasicMaterial color={PALETTE.obsidian} toneMapped={false} />
        </mesh>

        {/* Jambs and lintel — the opening's edge thickness. This is the whole reason the
            entrance reads as an entrance from an oblique angle: a flat dark rectangle on a
            flat wall has no depth cue at all. */}
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`jamb-${side}`}
            position={[side * (ALCOVE_WIDTH / 2 + 0.11), ALCOVE_HEIGHT / 2, REVEAL_DEPTH / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.22, ALCOVE_HEIGHT + 0.22, REVEAL_DEPTH]} />
            <meshStandardMaterial color={palette.structureTower} roughness={0.72} metalness={0.18} />
          </mesh>
        ))}
        <mesh position={[0, ALCOVE_HEIGHT + 0.11, REVEAL_DEPTH / 2]} castShadow receiveShadow>
          <boxGeometry args={[ALCOVE_WIDTH + 0.44, 0.22, REVEAL_DEPTH]} />
          <meshStandardMaterial color={palette.structureTower} roughness={0.72} metalness={0.18} />
        </mesh>

        {/* Threshold plate, grounding the doorway against the forecourt. */}
        <mesh position={[0, 0.02, 0.12]} receiveShadow>
          <boxGeometry args={[ALCOVE_WIDTH * 0.94, 0.04, 0.7]} />
          <meshStandardMaterial color={palette.structureMast} roughness={0.5} metalness={0.45} />
        </mesh>

        {/* Header light over the opening. ACCENT is correct here and is nowhere near a
            status: CLAUDE.md reserves it for selection, focus and GATE SIGNAGE, and a lit
            entrance header is exactly gate signage — TerminalGates takes the same licence
            for the same reason. It is also what makes a hole in a wall read as an entrance. */}
        <mesh position={[0, ALCOVE_HEIGHT + 0.22 + HEADER_HEIGHT / 2 + 0.03, REVEAL_DEPTH + 0.02]}>
          <planeGeometry args={[ALCOVE_WIDTH * 0.92, HEADER_HEIGHT]} />
          <meshBasicMaterial
            color={PALETTE.accent}
            toneMapped={false}
            transparent
            opacity={0.32 + 0.63 * glow}
          />
        </mesh>

        {/* The light that header throws onto the forecourt. An additive patch rather than a
            spotlight — one real light per doorway is not a trade worth making for a detail
            that only has to read as a glow. */}
        <mesh position={[0, 0.03, THRESHOLD_GLOW_DEPTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[ALCOVE_WIDTH * 1.05, THRESHOLD_GLOW_DEPTH]} />
          <meshBasicMaterial
            color={palette.windowGlow}
            toneMapped={false}
            transparent
            opacity={0.17 * glow}
            depthWrite={false}
          />
        </mesh>

        {/* The plaque beside the door: the client side of the portfolio, from the same
            portfolioCounts() the stats board and the filter chips read. Counts only —
            every judgement they lean on is API-owned and already carried on the rows. */}
        <group position={[ALCOVE_WIDTH / 2 + 0.22 + 0.5 + PLAQUE_WIDTH / 2, ALCOVE_HEIGHT * 0.55, 0.04]}>
          {/* Backing board. Without it the lettering sits straight on a photographic concrete
              facade and the light text disappears into the light wall — the same reason
              TerminalSignLights mounts its name panel on an opaque board. */}
          <mesh>
            <planeGeometry args={[PLAQUE_WIDTH + 0.5, plaqueHeight + 0.5]} />
            <meshStandardMaterial color={palette.structureTower} roughness={0.85} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[PLAQUE_WIDTH, plaqueHeight]} />
            <meshBasicMaterial map={face.texture} toneMapped={false} transparent />
          </mesh>
        </group>

        {/* The only real lights here, and the only reason the people in the recess are lit
            rather than silhouetted against it. Two, not ten — AirfieldLighting sets the rule
            that fixtures and illumination are separate things.

            Gated on zonePointLights, which until now was declared in lib/three/quality.ts and
            read NOWHERE in the repo: it is 0 on the low tier, which is exactly the machine
            that should not be paying for dynamic lights. */}
        {glow > 0 &&
          quality.zonePointLights > 0 &&
          ([-1, 1] as const).map((side) => (
            <pointLight
              key={`alcove-light-${side}`}
              position={[side * ALCOVE_WIDTH * 0.26, ALCOVE_HEIGHT * 0.82, 0.9]}
              color={PALETTE.windowGlow}
              intensity={38 * glow}
              distance={16}
              decay={1.7}
              castShadow={false}
            />
          ))}

        {/* ── The clients, waiting inside ──────────────────────────────────────
            Static: placed declaratively and never touched again. Every other figure in this
            scene is driven by a useFrame because it is walking somewhere; nobody here is,
            and a frame loop that writes the same four positions forever is cost for nothing.

            The baked figure faces +Z and the alcove opens onto +Z, so a yaw near zero has
            them facing out through the doorway — which is the only way they are legible from
            outside at all. frustumCulled={false} is required for CORRECTNESS: three caches an
            InstancedMesh's bounding sphere on first use and never invalidates it. */}
        {parts.map((part) => (
          <Instances
            key={part.key}
            limit={CLIENTS.length}
            range={CLIENTS.length}
            geometry={part.geometry}
            material={part.material}
            frustumCulled={false}
            castShadow
          >
            {CLIENTS.map((client, index) => (
              <Instance
                key={`client-${index}`}
                position={[client.x, 0, client.z]}
                rotation={[0, client.yaw, 0]}
              />
            ))}
          </Instances>
        ))}
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_URL);
