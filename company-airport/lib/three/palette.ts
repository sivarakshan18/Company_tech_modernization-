// Single source of truth for the raw hex values R3F material/light/fog props need
// (they can't consume Tailwind classes). Mirrors the `--color-brand-*` tokens in
// app/globals.css — keep both in sync when the palette changes.
//
// Phase 12 sampled these from the reference operations video: a near-black
// blue-cast ground, desaturated slate structures, warm off-white aircraft/jet
// bridges, and teal as the only saturated accent in the whole scene.
export const PALETTE = {
  /** Scene background and sky — near-black. */
  obsidian: '#05080C',
  /** Apron/paving base, a step above the sky so the airfield reads against it. */
  apron: '#161D24',
  /** Scene haze / upper-atmosphere fog tint. */
  haze: '#101922',
  /** Generic structure value. */
  slate: '#202A33',
  /** Structure highlight edge — rooflines and glazed bands. */
  slateLight: '#3C4C58',
  /** Aircraft skin: pearl white, the brightest surface on the field. */
  airframe: '#E8EEF2',
  /** Aircraft secondary — engine nacelles, gear, unpainted metal. */
  titanium: '#71808C',
  /** Illuminated building windows. Warm-white against the cool infrastructure. */
  windowGlow: '#DCEBFF',

  /**
   * Primary ops accent — selection, active state, focus glow, gate signage.
   *
   * Named `accent`, not `teal`: this is a role, and the value moved from teal #0FBFA8 to
   * cyan when the scene adopted its night colour system. Anything that means "the user is
   * looking at this" reads from here.
   */
  accent: '#00E5FF',
  /** Control-tower glazing and secondary cyan surfaces, a shade deeper than the accent. */
  cyan: '#00D9FF',
  /** Reserved for account/collaboration affordances, never for status. */
  violet: '#5B3FBF',

  // ── Status tiers ────────────────────────────────────────────────────────────────
  // Fixed per state, never reused for anything else, and always paired with a text
  // label so colour is a redundant cue rather than the sole identifier.
  /** On time / delivered. */
  emerald: '#35E07F',
  /** At risk / in progress. */
  amber: '#FFB52E',
  /** Delayed / error. */
  coral: '#FF4D5A',
} as const;

/**
 * The MATERIAL colour family — what a thing is painted, as opposed to how it is doing.
 *
 * PALETTE's saturated tokens above are a data channel: cyan means "you selected this",
 * green/amber/red mean on time/at risk/delayed. Rationing them that hard is what makes the
 * scene readable as an ops view, and it is also why the airport itself ended up colourless —
 * nothing that wasn't status was allowed a hue.
 *
 * These are the second family. They are worn by aircraft liveries, crew clothing, check-in
 * signage and roof trim: things that need to be told APART, not things that need to be
 * assessed. Assignment is deterministic from an entity id (see lib/hash.ts), never
 * hand-authored per business meaning, so a project keeps its colour for life while its
 * status changes underneath it.
 *
 * Two rules make the family work:
 *
 *  1. **Hue-disjoint from status.** No identity hue is a green, a pure amber or a red, so a
 *     coloured hull can never be misread as a status. Sage is the closest call and is
 *     deliberately desaturated and blue-shifted well away from `emerald`.
 *  2. **Mid-value, every one of them.** Each sits around L* 50-62, which is what lets the
 *     same hex read against a near-black night apron AND a near-white day one. A pastel
 *     disappears on white; a neon glares on it. Themes then adjust LIGHTNESS ONLY — never
 *     hue, never saturation — via identityFor() in lib/three/sceneTheme.ts.
 */
export const IDENTITY = {
  indigo: '#4C6FD6',
  ochre: '#C89A3C',
  rust: '#C2673F',
  sage: '#5E9B7A',
  plum: '#8A5AA8',
  steel: '#4E7C93',
} as const;

export type IdentityHue = keyof typeof IDENTITY;

/** Stable order, so a hash can index it. */
export const IDENTITY_ORDER: IdentityHue[] = ['indigo', 'ochre', 'rust', 'sage', 'plum', 'steel'];

/**
 * AIRCRAFT LIVERY — a third colour channel, added in Phase 28 and distinct from both of
 * the above.
 *
 * Hulls used to draw a per-project hue from IDENTITY by fleet index. That made every
 * aircraft individually identifiable and made the fleet as a whole say nothing: with six
 * hues you could tell A1 from A2 but not a client engagement from an internal product,
 * which is the split the business actually manages by. Livery now encodes PROJECT TYPE,
 * and per-project identification moved to the gate numeral and the label card — which
 * carry the project's name anyway, and never ran out at seven.
 *
 * Two rules carry over from IDENTITY and still hold:
 *
 *  - HUE-DISJOINT FROM STATUS. Neither hull is a green, a pure amber or a red, so a
 *    coloured aircraft can never be misread as "delayed". The magenta accent is the
 *    closest call against coral #FF4D5A and sits well clear of it in hue.
 *  - MID-VALUE. Both hulls sit around L* 50-58, which is what lets one hex read against a
 *    near-black night apron AND a near-white day one. Themes then adjust LIGHTNESS ONLY,
 *    via identityShift, so a project's livery is the same colour at any hour.
 *
 * This also supersedes the old "violet is reserved for account affordances and never
 * encodes anything" rule: violet now means "internal product" in the viewport. The DOM
 * chrome's violet tokens are unaffected — they were only ever used by account chrome that
 * this dashboard does not have.
 *
 * Unclassified projects are deliberately UNPAINTED rather than given a sixth colour: bare
 * metal is the honest reading of "nobody has said what this is", and it makes the
 * classification gap visible on the apron instead of hiding it behind a pretty hue.
 */
export const TYPE_LIVERY = {
  clientProject: { hull: '#4A6FC9', accent: '#35D6F0' },
  companyProduct: { hull: '#6E4BC4', accent: '#E14FD0' },
  unclassified: { hull: '#7C8794', accent: null },
} as const;

export type TypeLiveryKey = keyof typeof TYPE_LIVERY;

/**
 * Day/night is a *scene lighting* switch, not a recolouring of the ops language:
 * the accent tokens above (teal/coral/amber/emerald/cyan/violet) are identical in
 * both themes, because they encode status and a status colour that shifts with the
 * time of day stops being readable as status. What changes is everything that
 * describes the environment — sky, ground, structures, and the light falling on them.
 *
 * Night is the original Phase 11 look, sampled from the reference operations video:
 * a crushed near-black site with one cool key and heavy tone-mapping roll-off. Day is
 * its counterpart rather than simply "night with the exposure raised" — a real
 * daylight rig needs a warmer, much stronger sun, a bright sky-coloured hemisphere
 * fill, far weaker fog (haze reads as distance in daylight, not as darkness), and
 * lighter structure/ground values, or the scene just looks like an overexposed
 * night shot.
 */
export type SceneTheme = 'sunrise' | 'day' | 'sunset' | 'night';

/**
 * The four themes as a DAY CYCLE, which is the order the switch shows them in and the order
 * toggleTheme steps through. Exported so the control and the store cannot disagree about
 * what "the next theme" means.
 */
export const SCENE_THEME_ORDER: readonly SceneTheme[] = ['sunrise', 'day', 'sunset', 'night'];

/** Human label for each theme — the switch's own text, kept beside the palette it names. */
export const SCENE_THEME_LABEL: Record<SceneTheme, string> = {
  sunrise: 'Sunrise',
  day: 'Day',
  sunset: 'Sunset',
  night: 'Night',
};

export interface ScenePalette {
  /** Canvas clear colour and fog colour — the sky. */
  background: string;
  /**
   * Undeveloped land around the airfield. Separate from `background` so daylight gets
   * ground rather than sky underfoot: reusing the sky colour is what made day mode read as
   * a white void with white buildings sitting in it.
   */
  ground: string;
  /** Apron slabs the structures and aircraft stand on. */
  apron: string;
  /** Runway, taxiway and service-road paving — a step lighter than the aprons so the
   *  airfield network reads as a network instead of dissolving into the ground. */
  paving: string;
  /** Generic structure value. Still used for procedural detail meshes. */
  slate: string;
  /** Structure highlight edge — rooflines, glazed bands. */
  slateLight: string;
  /** Aircraft skin. */
  airframe: string;

  // ── Per-structure identity ────────────────────────────────────────────────────
  //
  // Every .glb structure used to be tinted toward the single `slate` value, which is why
  // the whole airport read as one material: all slate at night, all near-white by day.
  // Each family gets its own value now, so the terminal, the tower, the hangar and the fuel
  // farm are still distinguishable from one another in both themes.
  //
  // These describe MATERIALS, not status. Status colour (teal/emerald/amber/coral) is
  // identical in both themes and is never drawn from here.
  /** Terminal: glass-and-steel, the lightest structure on the field. */
  structureTerminal: string;
  /** Control tower: cast concrete, warmer and heavier than the terminal. */
  structureTower: string;
  /** Upgrade hangar: corrugated steel shed, darker and more industrial. */
  structureHangar: string;
  /** Fuel tanks: bare metal, the most reflective surface out there. */
  structureTank: string;
  /** Jet bridge piers and their roof caps. */
  structurePier: string;
  /** Light masts and other slender steelwork. */
  structureMast: string;
  /** Stadium floodlight towers — heavier steelwork than the slim masts. */
  structureFloodlight: string;
  /** The green belt hugging the built site. Grass by day, a deep planted dark at night. */
  groundBelt: string;
  /**
   * Terrain variation, consumed by lib/three/terrainTexture.ts to generate the ground's
   * albedo. These are the hues the procedural sward mixes BETWEEN — dry patches, exposed
   * soil and grit — so that undeveloped ground reads as ground rather than as one flat
   * green rectangle. Each theme carries its own set for the same reason every other
   * surface does: night is not day with the exposure lowered.
   */
  groundDry: string;
  groundSoil: string;
  groundStone: string;
  /**
   * Lightness delta applied to every IDENTITY hue in this theme, as a signed fraction.
   * Positive lifts the hue off a dark ground, negative sinks it into a bright one. Hue and
   * saturation are never touched — that is what keeps a project's colour recognisably the
   * same colour when the user flips the theme.
   */
  identityShift: number;
  /**
   * Emissive strength for identity-coloured trim (roof lines, check-in signage). Non-zero at
   * night so painted trim reads as lit; zero by day, because trim glowing under a midday sun
   * reads as someone having forgotten to switch it off.
   */
  identityEmissive: number;
  /** Illuminated building windows — warm-white at night, near-inert by day. */
  windowGlow: string;
  fogNear: number;
  fogFar: number;
  /** Renderer tone-mapping exposure. */
  exposure: number;

  /**
   * HOW LIT THE AIRFIELD'S OWN FIXTURES ARE, 0..1 — the one value that decides whether the
   * lamps, light pools, floodlights, approach strobes, lit glazing and marquee are burning.
   *
   * This replaced `const lit = theme === 'night'`, which nine components each derived
   * separately. That was fine while there were two themes and one of them was dark; with
   * four it is simply wrong, because dawn and dusk are exactly the hours when an airfield is
   * lit AND the sky still has colour in it — which is most of what makes them worth looking
   * at. Every one of those sites now multiplies its authored magnitude by this, so 1
   * reproduces night's values and 0 reproduces day's, exactly.
   */
  fixtureGlow: number;
  /**
   * Offset from the shadow target to the key light — i.e. THE SUN'S DIRECTION.
   *
   * It lived in ShadowFocus as a constant, which is why every theme had identical shadows.
   * A low sun is the difference between "day, re-graded" and "golden hour": it lengthens
   * every shadow across the apron and rakes the structures from the side instead of from
   * above. Keep the magnitude near the original ~140 so the shadow camera's far plane still
   * contains it; change the elevation and the bearing.
   */
  sunOffset: [number, number, number];
  /**
   * Multiplied into every <Lightformer> colour in the procedural environment.
   *
   * The emitters are authored as a cool studio dome and only their overall INTENSITY was
   * per-theme, so nothing could make the ambient light warm. White is the identity — night
   * and day are unchanged by construction — and a warm tint here is what stops a sunrise
   * from having an orange sky over a blue-lit airport.
   */
  environmentTint: string;
  /** Clouds carry the sky's colour at dawn and dusk, so they are per-theme rather than
   *  derived from `background` with a night fallback. */
  cloudColor: string;
  cloudOpacity: number;
  cloudEmissive: number;
  ambientColor: string;
  ambientIntensity: number;
  keyColor: string;
  keyIntensity: number;
  hemisphereSky: string;
  hemisphereGround: string;
  hemisphereIntensity: number;
  /** Multiplier applied to every <Lightformer> in the procedural environment. */
  environmentIntensity: number;
  contactShadowOpacity: number;
  atmosphereColor: string;
  atmosphereOpacity: number;

  // ── Bloom ─────────────────────────────────────────────────────────────────────
  // Bloom is part of the THEME's description, not a global constant: the two rigs have
  // different luminance regimes. Night is crushed by design, so lit surfaces sit well
  // below 1.0 in linear HDR and only the toneMapped={false} emissives clear the
  // threshold — which is what makes selective bloom free here, with no second scene
  // render and no bloom layer. Day's key is 3.4 and its structures are near-white, so
  // lit whites comfortably exceed 1.0 and the threshold has to move with it.
  /** Intensity of the glow added back. */
  bloomStrength: number;
  /** How far the glow spreads. */
  bloomRadius: number;
  /** Linear HDR luminance above which a pixel blooms at all. */
  bloomThreshold: number;
  /** Softness of the threshold knee. The library default (0.01) is hard enough that the
   *  sequenced approach strobes pop on and off instead of breathing. */
  bloomSmoothWidth: number;
}

export const SCENE_THEMES: Record<SceneTheme, ScenePalette> = {
  night: {
    background: PALETTE.obsidian,
    // Undeveloped land: darker than the paved surfaces so the airfield network reads as
    // built infrastructure sitting ON something, rather than as one continuous sheet.
    //
    // Paving lifted in Phase 28 (apron #141B21 -> #171F27, paving #161D24 -> #19222A). At
    // the original values the gate apron read as a hole cut in the grass rather than as a
    // concrete surface — the separation from the ground was there numerically but died in
    // the tone curve. It is now a bit over twice the ground's luminance.
    //
    // The lift is bounded by the rule it must not break: BUILDINGS ARE THE BRIGHTEST
    // INFRASTRUCTURE. A first pass went to #1D2831, which put paving within 6% of the
    // terminal and flattened exactly the relationship the night language rests on. These
    // values keep the terminal 24% clear of the ground it stands on, and the ordering
    // intact: ground < apron < paving < terminal < hangar (the tower stays deliberately
    // darkest of the structures, carried by its cyan glazing).
    ground: '#0A0F14',
    // Lifted again when the airfield rotated and the site grew to 277 x 278. At #171F27 /
    // #19222A the pavement was within a few values of the grass, so from the establishing
    // shot the whole airfield read as one dark field with some lights on it — the aprons,
    // taxiways and runways were there and simply could not be told apart from the ground
    // they sit on. A night airfield's concrete is genuinely much brighter than its grass;
    // this is the contrast that makes the layout legible before a single label is read.
    apron: '#242E38',
    paving: '#28333E',
    slate: PALETTE.slate,
    slateLight: PALETTE.slateLight,
    airframe: PALETTE.airframe,
    // Buildings are the BRIGHTEST infrastructure, deliberately: a night airport reads by
    // its lit terminal standing out against dark ground, not by everything being equally
    // black. The tower is the darkest structure so its cyan glazing carries it instead.
    structureTerminal: '#202A33',
    structureTower: '#101820',
    structureHangar: '#27333D',
    structureTank: '#27333D',
    structurePier: '#18222B',
    structureMast: '#18222B',
    structureFloodlight: '#1C262F',
    // Not black: the belt has to be visibly PLANTED rather than merely unlit, or the site
    // has no edge at night. Dark enough that the airfield's own lights still carry the frame.
    groundBelt: '#12211A',
    // Night ground is nearly monochrome — a saturated soil patch under moonlight would read
    // as a spill. The variation is there to break up the sheet, not to be noticed.
    groundDry: '#141C17',
    groundSoil: '#181613',
    groundStone: '#28303A',
    identityShift: 0.08,
    identityEmissive: 0.55,
    windowGlow: PALETTE.windowGlow,
    fogNear: 180,
    fogFar: 750,
    exposure: 0.95,
    // 1 and white: night IS the theme every one of these magnitudes was authored against,
    // so it reads back exactly what the nine components used to hardcode.
    fixtureGlow: 1,
    sunOffset: [70, 110, 55],
    environmentTint: '#ffffff',
    cloudColor: PALETTE.haze,
    cloudOpacity: 0.3,
    cloudEmissive: 0.32,
    ambientColor: '#8FA6BE',
    ambientIntensity: 0.26,
    keyColor: '#EAF2FB',
    keyIntensity: 2.6,
    hemisphereSky: '#1B2833',
    hemisphereGround: '#080C10',
    hemisphereIntensity: 0.42,
    environmentIntensity: 1,
    contactShadowOpacity: 0.72,
    atmosphereColor: '#9FB4C6',
    atmosphereOpacity: 0.2,
    bloomStrength: 0.6,
    bloomRadius: 0.6,
    bloomThreshold: 1.0,
    bloomSmoothWidth: 0.35,
  },
  day: {
    background: '#B9CDDC',
    // Dry airfield grass. Daylight needs something UNDER the airport that is not the sky
    // and not concrete, or the site floats in a white void.
    ground: '#8A9873',
    // Concrete, not paper, and asphalt clearly darker than concrete. Pushing both toward
    // white is what flattened day mode into a single sheet where the runway, the aprons and
    // the grass were all the same value.
    apron: '#B8BCBC',
    paving: '#5F676C',
    slate: '#AAB8C2',
    slateLight: '#E2EAF0',
    // Off-white, not paper. Pure #FFFFFF over #AEB4B6 concrete gave the fleet almost no
    // silhouette — measured, a building read only 32 luminance levels off the ground it
    // stood on, and the aircraft were worse.
    airframe: '#F4F7F9',
    // Day structures used to occupy a 40-value band (#B3BEC5..#DCE6EE), which is why the
    // whole airport read as one pale sheet. The range is now roughly 100 wide AND each
    // family carries a hue rather than another shade of the same grey.
    structureTerminal: '#F2F6F9',
    structureTower: '#D8D2C8',
    structureHangar: '#8FA0AE',
    structureTank: '#B6BFC2',
    structurePier: '#A6B0B8',
    structureMast: '#8A959D',
    structureFloodlight: '#97A2AA',
    groundBelt: '#7E9A5C',
    // Daylight is where the ground has to carry real material identity: bleached summer
    // grass, warm exposed earth and pale grit, all sitting around the same mid lightness as
    // the sward so no single patch reads as a hole in the field.
    groundDry: '#A6A87A',
    groundSoil: '#8B7355',
    groundStone: '#9C9E99',
    identityShift: -0.08,
    identityEmissive: 0,
    windowGlow: '#EFF5FB',
    // Daylight air is clear: push the fog band much further out so distance reads as
    // haze rather than as the scene fading into the background a few gates away.
    fogNear: 260,
    fogFar: 1000,
    exposure: 0.98,
    // 0: lamps blazing under a midday sun read as someone having forgotten them. Every
    // fixture magnitude multiplies out to the zero (or the unlit fallback) day already had.
    fixtureGlow: 0,
    sunOffset: [70, 110, 55],
    environmentTint: '#ffffff',
    cloudColor: '#B9CDDC',
    cloudOpacity: 0.5,
    cloudEmissive: 0.5,
    // Fill is deliberately LOWER than it was. Day mode carried ambient 0.5 + hemisphere 0.9
    // + environment 2.4 on top of a strong key, and that much omnidirectional fill erases
    // shading: every surface received nearly the same light from every direction, so form
    // disappeared and the whole airport flattened into one pale sheet. Cutting the fill and
    // leaning harder on the single directional key is what puts the shading back.
    ambientColor: '#cfe0f0',
    ambientIntensity: 0.34,
    // Warm sun against the cool sky fill — the colour contrast is what makes the
    // structures read as sunlit rather than merely bright.
    keyColor: '#fff6e8',
    keyIntensity: 3.4,
    hemisphereSky: '#cfe6fb',
    hemisphereGround: '#94a3af',
    hemisphereIntensity: 0.6,
    environmentIntensity: 1.4,
    // Sharper and less inky than the night rig's, but not faint: with the fill cut back the
    // contact pool is doing real work separating aircraft from apron.
    contactShadowOpacity: 0.5,
    atmosphereColor: '#ffffff',
    atmosphereOpacity: 0.3,
    // Daylight blooms far less: a midday scene where every white surface glows reads as
    // an overexposed photograph, not as spectacle.
    bloomStrength: 0.3,
    bloomRadius: 0.4,
    bloomThreshold: 1.6,
    bloomSmoothWidth: 0.25,
  },

  // ── Sunrise ───────────────────────────────────────────────────────────────────
  //
  // The airport an hour after it opens. Not "day with an orange filter": the sun is LOW and
  // from the east, so the light rakes across the aprons instead of falling on them, and the
  // airfield's own fixtures are still burning at about half — which is the whole reason this
  // hour looks the way it does. The ground has not warmed up yet, so the albedo stays cool
  // and the WARMTH comes from the key light and the environment rather than from painting
  // every surface orange. Painting the surfaces is what makes a golden-hour scene read as a
  // photograph with a filter on it.
  sunrise: {
    background: '#F2CDAE',
    // Dew-cool grass. Cooler and a shade darker than day's dry sward — the sun has not been
    // on it yet — and it is the warm key that gilds it, not the albedo.
    ground: '#7C8452',
    apron: '#A9A9A6',
    paving: '#5C6166',
    slate: '#A3ADB6',
    slateLight: '#E4E0D8',
    airframe: '#F6F1EA',
    // The same ~100-wide band day uses, walked a little warmer and a little darker. The
    // ordering that makes the site legible is unchanged: terminal brightest, masts darkest.
    structureTerminal: '#EDE3DA',
    structureTower: '#D3C6B4',
    structureHangar: '#8A94A0',
    structureTank: '#B0B2B0',
    structurePier: '#9FA6AC',
    structureMast: '#838C94',
    structureFloodlight: '#909AA2',
    groundBelt: '#6E8A4E',
    groundDry: '#A99C6A',
    groundSoil: '#7E6A50',
    groundStone: '#95979A',
    // Mid-value ground: identity hues need almost no help to sit on it.
    identityShift: -0.03,
    // Trim still faintly lit as the field wakes up, but well below night's 0.55.
    identityEmissive: 0.22,
    windowGlow: '#FFE9CE',
    // Morning haze, and NO MORE than haze. The first pass put the band at 200/820, which
    // over a ground plane reaching 1250 units fogged the whole site peach and turned the
    // grass olive — the sky colour is also the fog colour, so a near band paints the entire
    // frame with it. Pushed past day's, so the warmth reads at the horizon and the airfield
    // itself stays clear.
    fogNear: 320,
    fogFar: 1250,
    // Dimmer than midday, which is both true and what lets the fixtures still read at
    // 0.55 — a sunrise rendered at day's exposure is just day with a warm cast.
    exposure: 0.95,
    fixtureGlow: 0.55,
    // Low and from the EAST (+X), at the same ~138 magnitude as every other theme so the
    // shadow camera's far plane still contains it. This is what casts the long shadows.
    sunOffset: [130, 42, 20],
    environmentTint: '#FFE6D4',
    cloudColor: '#FFD3B0',
    cloudOpacity: 0.55,
    cloudEmissive: 0.55,
    // COOL fill against the warm key. This is the whole trick of a golden hour and the
    // first pass missed it: warming the key AND the fill AND the environment together just
    // tints the frame, which is what a filter does. Warm light, cool shadow is what reads
    // as low sun.
    ambientColor: '#C6D2E4',
    // Fill CUT, hard. At 0.32 ambient plus 0.52 hemisphere plus a full environment, every
    // surface received nearly the same energy from every direction and the low sun had
    // nothing left to model — the frame came back flat, which is the exact failure the day
    // rig was rebalanced for in Phase 15. The key does the work; the fill only keeps the
    // shadows from going black.
    ambientIntensity: 0.2,
    // Golden, and weaker than midday: the sun is climbing through more atmosphere.
    keyColor: '#FFC98A',
    keyIntensity: 3.6,
    hemisphereSky: '#CFDDEF',
    hemisphereGround: '#8A8570',
    hemisphereIntensity: 0.34,
    environmentIntensity: 0.95,
    contactShadowOpacity: 0.7,
    atmosphereColor: '#FFE2C8',
    atmosphereOpacity: 0.28,
    // More than day, less than night: warm highlights on glazing and hulls are the point,
    // an overexposed field is not.
    bloomStrength: 0.45,
    bloomRadius: 0.55,
    bloomThreshold: 1.25,
    bloomSmoothWidth: 0.3,
  },

  // ── Sunset ────────────────────────────────────────────────────────────────────
  //
  // The cinematic one. The sun is low from the WEST and nearly spent, the sky has gone from
  // orange to plum, and the airfield's lights are up to seven tenths — so the field is lit
  // by its own fixtures AND by the last of the sun at the same time, which is the only hour
  // where both are true. Shadows are at their longest and their densest.
  //
  // The sky colour is also the FOG colour, so it cannot be both the orange at the horizon
  // and the plum overhead. It is authored as the dusk mauve between them, which is what
  // distance actually fades to; the orange lives in the key light, the clouds and the
  // environment tint.
  sunset: {
    background: '#5C3A52',
    ground: '#33362A',
    // Concrete still holding the day's heat, asphalt already gone to shadow — the same
    // apron-brighter-than-paving relationship day uses, an octave down.
    apron: '#6E5E5A',
    paving: '#3C3842',
    slate: '#5A4E56',
    slateLight: '#8E7C7E',
    airframe: '#D9C6C0',
    // Buildings are the brightest infrastructure here too, and for the same reason as at
    // night: they are what catches the last light while the ground has already gone.
    structureTerminal: '#8E7566',
    structureTower: '#5E4A50',
    structureHangar: '#514550',
    structureTank: '#6B5A5C',
    structurePier: '#443A44',
    structureMast: '#3E3642',
    structureFloodlight: '#463C46',
    groundBelt: '#2A3822',
    groundDry: '#3A352A',
    groundSoil: '#332720',
    groundStone: '#463F46',
    // Darkening ground, so identity hues get a lift — half of night's.
    identityShift: 0.06,
    identityEmissive: 0.42,
    windowGlow: '#FFDCAE',
    // Dusk haze closes in. Nearer than sunrise's and not far off night's.
    fogNear: 150,
    fogFar: 700,
    exposure: 1.05,
    fixtureGlow: 0.7,
    sunOffset: [-130, 38, 30],
    environmentTint: '#FFCCAA',
    cloudColor: '#E0805F',
    cloudOpacity: 0.6,
    cloudEmissive: 0.6,
    // Cool violet fill under a hot orange key — the same warm-light/cool-shadow split
    // sunrise uses, and the reason dusk reads as dusk. The first pass had the ambient, the
    // hemisphere and the environment ALL warm, and the result was a single rust hue over
    // the whole airport: exactly the "everything is one material" failure the per-structure
    // palette exists to prevent.
    ambientColor: '#6E6C99',
    // Same cut as sunrise, and for the same reason: a low sun is a HARD light, and it can
    // only read as one if the fill is not already lighting everything it would have lit.
    // This is what puts the orange rake on the west faces and leaves the east ones violet.
    ambientIntensity: 0.22,
    keyColor: '#FF9A4E',
    keyIntensity: 3.6,
    hemisphereSky: '#7C6DAA',
    hemisphereGround: '#241E28',
    hemisphereIntensity: 0.3,
    environmentIntensity: 0.85,
    // The strongest of the four: a low sun makes the densest contact shadows, and this is
    // the hour the brief asks to look filmic.
    contactShadowOpacity: 0.8,
    atmosphereColor: '#FFB07A',
    atmosphereOpacity: 0.26,
    bloomStrength: 0.62,
    bloomRadius: 0.65,
    bloomThreshold: 1.05,
    bloomSmoothWidth: 0.33,
  },
};
