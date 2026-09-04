import type { AircraftInstanceState } from '@/store/types';

// Maps the delivery run's own FSM states (lib/three/departureLayout.ts, written by
// ExplodedAircraft) onto all six uploaded aircraft clips. This module owns no state of its
// own about the flight — it only reacts to the discrete state the scene already writes,
// edge-triggered, so it never needs a timer or a guess about how long a leg takes.
//
// Both "fly-by" and both "fly-over" clips are used, one per real leg rather than picked at
// random: 'taxiing' (actively rolling) and 'holding' (stopped at the hold-short) are
// already two distinct states the scene writes, and 'airborne' (the outbound climb/cruise)
// and 'onward' (the second, client-to-destination leg) are too — so each gets its own clip
// deterministically, by which state it actually is.
//
// WEB AUDIO, NOT <audio>. These are field recordings of an aircraft PASSING: each one opens
// near-silent, swells 10-15 dB as it goes by with the pitch dropping through the pass
// (Doppler), then dies away over its last several seconds. Looped whole, a 45-second taxi
// sounded like one pass, a hole of silence, the same pass again; looped over just the loud
// part it still surged high and low every cycle. An aircraft rolling down a taxiway is a
// steady engine, so each loop is built from the clip's measured STEADY window — a few
// seconds where level and pitch barely move — spliced tail-into-head so the wrap is
// inaudible, and normalised so every leg sits at the same level. The one-shot takeoff keeps
// its natural envelope: that swell IS the takeoff. Fades are GainNode ramps on the audio
// clock, not requestAnimationFrame, so they complete on a background tab too.

type LoopCategory = 'taxiRolling' | 'taxiHolding' | 'flyoverOutbound' | 'flyoverOnward' | 'landing';
type OneShotCategory = 'takeoff';
type Category = LoopCategory | OneShotCategory;

type FlightState = AircraftInstanceState['state'];

interface ClipSpec {
  url: string;
  /** Seconds into the file where the recording is actually audible — a one-shot starts here. */
  onset: number;
  /** The steady window a loop is built from. Absent for a one-shot, which plays through to its end. */
  steady?: { start: number; end: number };
}

/**
 * Onsets and steady windows are MEASURED, not guessed: 50 ms RMS and spectral-centroid
 * frames over each file, choosing the 2-3 s window (within 14 dB of the clip's peak) with
 * the least level spread and the least pitch drift. Re-measure if a clip is ever replaced.
 */
const CLIP: Record<Category, ClipSpec> = {
  taxiRolling: { url: '/audio/aircraft/airplane-fly-by-01a.wav', onset: 4.5, steady: { start: 7.15, end: 10.15 } },
  taxiHolding: { url: '/audio/aircraft/airplane-fly-by-02.wav', onset: 6.5, steady: { start: 12.35, end: 15.35 } },
  flyoverOutbound: { url: '/audio/aircraft/airplane-fly-over-02a.wav', onset: 2.0, steady: { start: 3.05, end: 5.05 } },
  flyoverOnward: { url: '/audio/aircraft/airplane-fly-over-03.wav', onset: 4.5, steady: { start: 5.8, end: 7.8 } },
  landing: { url: '/audio/aircraft/airplane-landing-01.wav', onset: 1.75, steady: { start: 3.25, end: 6.25 } },
  takeoff: { url: '/audio/aircraft/airplane-take-off-01.wav', onset: 1.5 },
};

const LOOP_VOLUME = 0.4;
/** The taxiway and runway roll: the same steady bed as everything else, sitting a little under the flight. */
const GROUND_VOLUME = 0.3;
const TAKEOFF_VOLUME = 0.55;
/** Crossfade length between legs: the outgoing clip is still audible for this long after the next starts. */
const FADE_SECONDS = 0.8;
/** A one-shot's attack — just enough to avoid a click, so the takeoff lands on its edge. */
const ONE_SHOT_ATTACK_SECONDS = 0.15;

/**
 * How a sound comes in. A plain attack is a short linear ramp to level — the crossfade
 * between two legs already in motion. A SPOOL is the flight starting: the engines come up
 * from near-idle over several seconds, rising in pitch as they do, before the aircraft is
 * at taxi power. Level is ramped exponentially because loudness is heard in decibels — a
 * linear ramp is all over in its first second and then coasts.
 */
interface Attack {
  seconds: number;
  /** Fraction of the target level to start from. Absent: from silence, linearly. */
  fromLevel?: number;
}
const CROSSFADE_ATTACK: Attack = { seconds: FADE_SECONDS };
const ONE_SHOT_ATTACK: Attack = { seconds: ONE_SHOT_ATTACK_SECONDS };
/**
 * The flight starting: parked -> taxiing. About -18 dB up to taxi power over 7 s. Level
 * only — the pitch is held: the ground bed is meant to be ONE steady note from stand to
 * rotation, and a pitch ramp here read as the engine note wandering.
 */
const FLIGHT_START_SPOOL: Attack = { seconds: 7, fromLevel: 0.12 };
/** How much of a loop's tail is blended into its head so the wrap point is inaudible. */
const LOOP_SPLICE_SECONDS = 0.35;
/** Every built loop is normalised to this RMS (about -17 dBFS), so no leg is louder than another. */
const LOOP_TARGET_RMS = 0.14;

/** Ground states the aircraft can be sitting or rolling in before a runway or client-stand departure. */
const TAKEOFF_FROM = new Set<FlightState>(['parked', 'taxiing', 'holding', 'arrived', 'boarding']);
/** States that mean the aircraft has just left the ground. */
const TAKEOFF_INTO = new Set<FlightState>(['airborne', 'onward']);

function loopCategoryForState(state: FlightState | null): LoopCategory | null {
  switch (state) {
    case 'taxiing':
      return 'taxiRolling';
    case 'holding':
      return 'taxiHolding';
    case 'airborne':
      return 'flyoverOutbound';
    case 'onward':
      return 'flyoverOnward';
    case 'landing':
    case 'finalApproach':
      // Only one landing clip was supplied, and both states are the same physical act —
      // touching down at the client's airport, then again at the final destination.
      return 'landing';
    default:
      // parked, arrived, boarding, atDestination, delivered, null — the aircraft is not
      // physically moving under its own power, so there is nothing to score.
      return null;
  }
}

function clipName(category: Category): string {
  return CLIP[category].url.split('/').pop() ?? category;
}

/**
 * Cuts the steady window out of a decoded clip and turns it into a seamless, level loop.
 *
 * The last LOOP_SPLICE_SECONDS of the window are blended (equal-power) into its first
 * samples and dropped from the end, so the final sample flows straight into the first with
 * no step — a plain loopStart/loopEnd on the original buffer clicks at every wrap. The
 * result is then scaled to LOOP_TARGET_RMS: the five windows come from five recordings at
 * five distances, and an engine should not get louder because the aircraft changed leg.
 */
function buildSteadyLoop(source: AudioBuffer, window: { start: number; end: number }): AudioBuffer {
  const rate = source.sampleRate;
  const channels = source.numberOfChannels;
  const from = Math.floor(window.start * rate);
  const total = Math.floor((window.end - window.start) * rate);
  const splice = Math.min(Math.floor(LOOP_SPLICE_SECONDS * rate), Math.floor(total / 2));
  const length = total - splice;
  const loop = new AudioBuffer({ length, numberOfChannels: channels, sampleRate: rate });

  for (let channel = 0; channel < channels; channel += 1) {
    const input = source.getChannelData(channel).subarray(from, from + total);
    const output = loop.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      let value = input[i];
      if (i < splice) {
        const t = (i / splice) * (Math.PI / 2);
        value = input[i] * Math.sin(t) + input[length + i] * Math.cos(t);
      }
      output[i] = value;
    }
  }

  // FLATTEN, not just normalise. Even the steadiest window of a pass still breathes a few
  // dB over a cycle, and on a loop that breath repeats every couple of seconds — which the
  // ear hears as the engine note rising and falling. So the level is held to LOOP_TARGET_RMS
  // at every point: a short-window RMS envelope is measured around the loop (circularly, so
  // the wrap is treated like any other moment) and each sample is scaled by its inverse.
  const hop = Math.floor(rate * 0.02);
  const half = Math.floor(rate * 0.05);
  const frames = Math.ceil(length / hop);
  const envelope = new Float32Array(frames);
  const data = Array.from({ length: channels }, (_, channel) => loop.getChannelData(channel));
  for (let frame = 0; frame < frames; frame += 1) {
    const centre = frame * hop;
    let energy = 0;
    for (let k = -half; k < half; k += 1) {
      const index = (((centre + k) % length) + length) % length;
      for (let channel = 0; channel < channels; channel += 1) energy += data[channel][index] * data[channel][index];
    }
    envelope[frame] = Math.sqrt(energy / (2 * half * channels));
  }
  for (let channel = 0; channel < channels; channel += 1) {
    const output = data[channel];
    for (let i = 0; i < length; i += 1) {
      const position = i / hop;
      const before = Math.floor(position) % frames;
      const after = (before + 1) % frames;
      const t = position - Math.floor(position);
      const level = envelope[before] * (1 - t) + envelope[after] * t;
      // Bounded so a momentary dip in the recording is not amplified into a burst of hiss.
      const gain = level > 0 ? Math.min(4, Math.max(0.25, LOOP_TARGET_RMS / level)) : 1;
      output[i] *= gain;
    }
  }
  return loop;
}

/**
 * Decoded and prepared clips, cached for the life of the page. Decoding happens on an
 * OfflineAudioContext because that needs no user gesture — a real AudioContext created
 * before the first click starts suspended and logs a warning. Shared across controllers, so
 * React StrictMode's dev-only mount/unmount/mount does not fetch 29 MB of WAV twice.
 */
const prepared = new Map<Category, Promise<AudioBuffer>>();

function prepare(category: Category): Promise<AudioBuffer> {
  let pending = prepared.get(category);
  if (!pending) {
    const spec = CLIP[category];
    pending = fetch(spec.url)
      .then((response) => {
        if (!response.ok) throw new Error(`${spec.url}: HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then((data) => new OfflineAudioContext(2, 1, 48000).decodeAudioData(data))
      .then((decoded) => (spec.steady ? buildSteadyLoop(decoded, spec.steady) : decoded));
    // A failed fetch must not poison the cache — the next play gets to try again.
    pending.catch(() => prepared.delete(category));
    prepared.set(category, pending);
  }
  return pending;
}

interface Voice {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

/**
 * Headless-driver hook, the audio twin of the root's data-departure-state attribute: one
 * event per clip start and per scheduled stop, so a verification run can prove what was
 * audible when without reaching into this module. `at` is a performance.now() timestamp —
 * for a 'pause' it is when the fade actually reaches silence.
 */
function emit(category: Category, event: 'play' | 'pause', at: number, attack?: Attack) {
  window.dispatchEvent(new CustomEvent('aircraft-audio', { detail: { clip: clipName(category), event, at, attack } }));
}

export type AircraftSoundController = ReturnType<typeof createAircraftSoundController>;

/**
 * One controller per mounted <AircraftAudio/>. Starts fetching and preparing every clip the
 * moment it is created — by the time a delivery run reaches any state, its clip is already
 * in memory and starts on the same audio-clock tick it is asked for. Create it in an effect,
 * never during render: it touches window, fetch and the audio graph.
 */
export function createAircraftSoundController() {
  const ready = new Map<Category, AudioBuffer>();
  const voices = new Map<Category, Voice>();
  /** Per-category generation, so a clip whose buffer arrives late is dropped if it is no longer wanted. */
  const wanted = new Map<Category, number>();
  let context: AudioContext | null = null;
  let destroyed = false;
  let currentLoop: LoopCategory | null = null;
  let prevState: FlightState | null = null;

  for (const category of Object.keys(CLIP) as Category[]) {
    void prepare(category).then(
      (buffer) => {
        if (!destroyed) ready.set(category, buffer);
      },
      () => {
        // Logged nowhere on purpose: a missing clip is a silent leg, not a broken scene.
      },
    );
  }

  /** Created on the first sound, i.e. after the click that started the run — so it is never suspended by autoplay policy. */
  function audio(): AudioContext {
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') void context.resume().catch(() => {});
    return context;
  }

  function stopVoice(category: Category) {
    const voice = voices.get(category);
    if (!voice) return;
    voices.delete(category);
    const now = audio().currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
    voice.gain.gain.linearRampToValueAtTime(0, now + FADE_SECONDS);
    voice.source.stop(now + FADE_SECONDS + 0.05);
    emit(category, 'pause', performance.now() + FADE_SECONDS * 1000);
  }

  function play(category: Category, buffer: AudioBuffer, volume: number, attack: Attack) {
    const ctx = audio();
    const spec = CLIP[category];
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    // A built loop is ALREADY the steady window, seamless end to start — so it loops whole
    // and starts at its first sample. Only a one-shot plays the original file, from its onset.
    if (spec.steady) source.loop = true;
    const gain = ctx.createGain();
    if (attack.fromLevel !== undefined) {
      // An exponential ramp cannot start at zero; the floor is below audibility anyway.
      gain.gain.setValueAtTime(Math.max(volume * attack.fromLevel, 0.001), now);
      gain.gain.exponentialRampToValueAtTime(volume, now + attack.seconds);
    } else {
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + attack.seconds);
    }
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(now, spec.steady ? 0 : spec.onset);
    source.onended = () => {
      gain.disconnect();
      // Still registered means it ran out on its own (a one-shot reaching its end), not a stop.
      if (voices.get(category)?.source === source) {
        voices.delete(category);
        emit(category, 'pause', performance.now());
      }
    };
    voices.set(category, { source, gain });
    emit(category, 'play', performance.now(), attack);
  }

  function startVoice(category: Category, volume: number, attack: Attack) {
    const generation = (wanted.get(category) ?? 0) + 1;
    wanted.set(category, generation);
    stopVoice(category);
    const buffer = ready.get(category);
    if (buffer) {
      play(category, buffer, volume, attack);
      return;
    }
    // Asked for before its decode finished (a very fast path to step 9). Play it the moment
    // it lands, unless something else has been asked for in the meantime.
    void prepare(category).then(
      (late) => {
        if (destroyed || wanted.get(category) !== generation) return;
        ready.set(category, late);
        play(category, late, volume, attack);
      },
      () => {},
    );
  }

  return {
    /**
     * Call with the observed instance state (or null when no flight is being flown right
     * now — off step 9, nothing selected). Idempotent: calling it again with the same
     * value, which a React re-render can easily do, is a no-op rather than a retrigger.
     */
    setState(nextState: FlightState | null) {
      if (destroyed || nextState === prevState) return;
      const previous = prevState;
      prevState = nextState;

      // The takeoff clip (21.7 s) is longer than a leg can be trusted to last. It is a
      // one-shot OVERLAY on whichever leg triggered it, never a claim about a later one, so
      // every subsequent state change fades it out; it reaches its own end only if the
      // aircraft stays on that leg that long.
      stopVoice('takeoff');
      if (previous !== null && TAKEOFF_FROM.has(previous) && nextState !== null && TAKEOFF_INTO.has(nextState)) {
        startVoice('takeoff', TAKEOFF_VOLUME, ONE_SHOT_ATTACK);
      }

      const nextLoop = loopCategoryForState(nextState);
      if (nextLoop === currentLoop) return;

      // The flight STARTING is the one entry that is not a handoff from a leg already in
      // motion: nothing is playing, and the engines come up from idle. Every other change
      // of leg is a crossfade — both scheduled on the same audio-clock instant, the outgoing
      // loop ramping down over FADE_SECONDS while the incoming one ramps up, never a gap.
      const flightStarting = currentLoop === null && nextLoop === 'taxiRolling' && (previous === 'parked' || previous === null);
      if (currentLoop) stopVoice(currentLoop);
      if (nextLoop) {
        const onTheGround = nextLoop === 'taxiRolling' || nextLoop === 'taxiHolding';
        startVoice(nextLoop, onTheGround ? GROUND_VOLUME : LOOP_VOLUME, flightStarting ? FLIGHT_START_SPOOL : CROSSFADE_ATTACK);
      }
      currentLoop = nextLoop;
    },

    /** Stops everything immediately and releases the audio device — used on unmount. */
    destroy() {
      destroyed = true;
      for (const voice of voices.values()) {
        try {
          voice.source.stop();
        } catch {
          // Already stopped — a source may only be stopped once.
        }
      }
      voices.clear();
      ready.clear();
      currentLoop = null;
      prevState = null;
      if (context) {
        void context.close().catch(() => {});
        context = null;
      }
    },
  };
}
