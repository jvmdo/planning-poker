/**
 * The quake sound: what everyone but the Holdout hears with the earthquake at their seat (see
 * earthquake.ts), following it beat for beat. Where the Holdout's alarm is meant to be a bit
 * annoying, this is the sender's payoff, meant to be satisfying:
 *
 * - **Impact:** a low thud as the Nudge lands.
 * - **Rumble:** a low rumble with gravel crunching in it, as long as the seat's shake, easing off
 *   as the shake does, then dying away as the cracks fade, so it ends with them.
 * - **Rips:** a quick, crisp paper tear for each crack as they spread.
 *
 * Each Nudge plays its own, on top of any still playing, so you hear every Nudge land and a burst
 * piles up; they all play through one limiter, so a pile-up stays loud without clipping. Louder,
 * with more gravel and more rips, at higher levels.
 *
 * Chosen with the prototype on the `prototype/nudge-quake-sound` branch (variant B, layered). It's
 * synthesised with the Web Audio API, so there's no sound file, and like the alarm it stays silent,
 * without an error, in a browser that won't play sound yet or at all.
 */
import { nudgeStrength, type QuakeBeats } from "./nudge-burst";
import { whenAllowed } from "./nudge-sound";

/**
 * The volume at level 1 and at the top level: a quarter of what the prototype chose, which was
 * too loud once heard, since every watcher's browser plays it at once, often in the same room.
 */
const QUIETEST = 0.065;
const LOUDEST = 0.1925;
/** How long a quake takes to fade out when it's stopped, so it doesn't click. */
const STOP_FADE_S = 0.08;
/** Nothing in the rips goes much past this: crisp, never shrill. */
const RIP_CEILING_HZ = 7000;

/** Stops each quake playing on the page. */
const playing = new Set<() => void>();

/**
 * Plays the quake for a Nudge hitting `beats`, on top of any still playing. Returns a function that
 * fades it out at once.
 */
export function playQuakeSound(beats: QuakeBeats): () => void {
  let stop = () => {};
  let stopped = false;
  const silence = () => {
    stopped = true;
    stop();
    playing.delete(silence);
  };
  playing.add(silence);
  // Over by then whether it played or not.
  setTimeout(() => playing.delete(silence), beats.endMs + 1000);
  whenAllowed((ctx) => {
    if (!stopped) stop = scheduleQuakeSound(ctx, limiterOf(ctx), beats);
  });
  return silence;
}

/** Fades out every quake playing: the Holdout's Vote landed, or the Round was Revealed. */
export function stopQuakeSounds() {
  for (const silence of [...playing]) silence();
}

const limiters = new WeakMap<BaseAudioContext, AudioNode>();

/** The limiter every quake on `ctx` plays through, made once. */
function limiterOf(ctx: BaseAudioContext): AudioNode {
  let limiter = limiters.get(ctx);
  if (!limiter) {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.ratio.value = 8;
    compressor.connect(ctx.destination);
    limiters.set(ctx, compressor);
    limiter = compressor;
  }
  return limiter;
}

/**
 * Schedules one quake on `ctx`, into `out`. Returns a function that fades it out at once. Exported
 * for rendering it offline.
 */
export function scheduleQuakeSound(
  ctx: BaseAudioContext,
  out: AudioNode,
  beats: QuakeBeats,
): () => void {
  const at = ctx.currentTime + 0.01;
  const strength = nudgeStrength(beats.level);
  const shake = beats.shakeMs / 1000;
  const end = at + beats.endMs / 1000;
  const kit = new Kit(ctx);

  const master = kit.gain(QUIETEST + strength * (LOUDEST - QUIETEST), out);
  const rumble = kit.gain(0, master);
  envelope(rumble.gain, at, shake, end);

  // Impact: a muffled thud, and a body dropping onto the floor.
  kit.burst(master, { at, dur: 0.18, vol: 0.7 + strength * 0.2, hz: 220 });
  kit.drop(master, { at, fromHz: 70, toHz: 40, dur: 0.25, vol: 0.6 });

  // Rumble: low brown noise, brighter at higher levels, held until the cracks have faded.
  const ground = kit.noise("brown", at);
  ground.connect(kit.filter("lowpass", 180 + strength * 150, 0.8, rumble));
  ground.stop(end + 0.05);

  // Gravel: grains of crunch scattered through the shake, thicker at higher levels.
  const grainsPerSecond = 25 + strength * 40;
  for (let t = at; t < at + shake; t += Math.random() * (2 / grainsPerSecond))
    kit.grain(rumble, {
      at: t,
      dur: 0.008 + Math.random() * 0.02,
      vol: 0.04 + Math.random() * 0.12,
      hz: 700 + Math.random() * 1800,
    });

  // Rips: a paper tear for each crack, a little apart so they don't land as one.
  const rips = kit.filter("lowpass", RIP_CEILING_HZ, 0.5, master);
  for (const ripMs of beats.ripsMs)
    kit.tear(rips, {
      at: at + ripMs / 1000 + Math.random() * 0.04,
      dur: 0.17 + Math.random() * 0.07,
      vol: 0.28 + strength * 0.08,
    });

  return () => {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + STOP_FADE_S);
    ground.stop(now + STOP_FADE_S + 0.02);
    setTimeout(() => master.disconnect(), (STOP_FADE_S + 0.2) * 1000);
  };
}

/**
 * The rumble's envelope: up at once, held through the shake, easing off over its last third as
 * the seat's shudder does, then dying away as the cracks fade, still heard until they're gone.
 */
function envelope(gain: AudioParam, at: number, shake: number, end: number) {
  gain.setValueAtTime(0.0001, at);
  gain.linearRampToValueAtTime(1, at + 0.04);
  gain.setValueAtTime(1, at + shake * 0.66);
  gain.linearRampToValueAtTime(0.35, at + shake);
  gain.exponentialRampToValueAtTime(0.04, end - 0.06);
  gain.linearRampToValueAtTime(0, end);
}

/** Noise, made once per AudioContext: three seconds of it, white or brown. */
const noiseBuffers = new WeakMap<
  BaseAudioContext,
  Record<"white" | "brown", AudioBuffer>
>();

function noiseOf(ctx: BaseAudioContext) {
  let buffers = noiseBuffers.get(ctx);
  if (!buffers) {
    buffers = { white: makeNoise(ctx, false), brown: makeNoise(ctx, true) };
    noiseBuffers.set(ctx, buffers);
  }
  return buffers;
}

/** White noise, or brown (white noise summed up, all rumble), at full scale. */
function makeNoise(ctx: BaseAudioContext, brown: boolean): AudioBuffer {
  const length = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  let peak = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = brown ? (last + 0.02 * white) / 1.02 : white;
    data[i] = last;
    peak = Math.max(peak, Math.abs(last));
  }
  for (let i = 0; i < length; i++) data[i] = (data[i] ?? 0) / peak;
  return buffer;
}

/** The quake's building blocks, on one AudioContext. */
class Kit {
  constructor(private ctx: BaseAudioContext) {}

  gain(value: number, out: AudioNode | AudioParam): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = value;
    if (out instanceof AudioNode) g.connect(out);
    else g.connect(out);
    return g;
  }

  filter(type: BiquadFilterType, hz: number, q: number, out: AudioNode) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    f.connect(out);
    return f;
  }

  /** Looping noise from `at`, from a random point, so no two sound alike. */
  noise(kind: "white" | "brown", at: number): AudioBufferSourceNode {
    const source = this.ctx.createBufferSource();
    source.buffer = noiseOf(this.ctx)[kind];
    source.loop = true;
    source.start(at, Math.random() * 2.5);
    return source;
  }

  /** A gain that snaps up to `vol` and dies away over `dur`. */
  private hit(out: AudioNode, at: number, dur: number, vol: number) {
    const g = this.gain(0, out);
    // Exponential ramps can't start from 0: this is silent enough.
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    return g;
  }

  /** A pitch dropping from `fromHz` to `toHz`, like a body hitting the floor. */
  drop(
    out: AudioNode,
    o: { at: number; fromHz: number; toHz: number; dur: number; vol: number },
  ) {
    const osc = this.ctx.createOscillator();
    osc.frequency.setValueAtTime(o.fromHz, o.at);
    osc.frequency.exponentialRampToValueAtTime(o.toHz, o.at + o.dur);
    osc.connect(this.hit(out, o.at, o.dur, o.vol));
    osc.start(o.at);
    osc.stop(o.at + o.dur + 0.05);
  }

  /** A muffled burst of noise under `hz`. */
  burst(
    out: AudioNode,
    o: { at: number; dur: number; vol: number; hz: number },
  ) {
    this.noiseThrough("lowpass", 0.7, out, o);
  }

  /** A grain of gravel: a few ms of noise round `hz`. */
  grain(
    out: AudioNode,
    o: { at: number; dur: number; vol: number; hz: number },
  ) {
    this.noiseThrough("bandpass", 1.2, out, o);
  }

  private noiseThrough(
    type: BiquadFilterType,
    q: number,
    out: AudioNode,
    o: { at: number; dur: number; vol: number; hz: number },
  ) {
    const source = this.noise("white", o.at);
    source.connect(
      this.filter(type, o.hz, q, this.hit(out, o.at, o.dur, o.vol)),
    );
    source.stop(o.at + o.dur + 0.02);
  }

  /**
   * A quick paper tear: noise through a band sliding up from 1.6 to 3.2 kHz, made of fibres
   * snapping every few ms, further apart as the tear slows, loudest at the start, as a crack's
   * line draws fast and then slows.
   */
  tear(out: AudioNode, o: { at: number; dur: number; vol: number }) {
    const env = this.gain(0, out);
    env.gain.setValueAtTime(0.0001, o.at);
    env.gain.exponentialRampToValueAtTime(o.vol, o.at + 0.006);
    env.gain.exponentialRampToValueAtTime(o.vol * 0.35, o.at + o.dur * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, o.at + o.dur);
    const fibres = this.gain(0, env);
    fibres.gain.setValueAtTime(1, o.at);
    for (let t = o.at + 0.002; t < o.at + o.dur;) {
      // Now and then a fibre snaps loud.
      const snap = Math.random() < 0.15 ? 1 : 0.15 + Math.random() * 0.6;
      fibres.gain.setValueAtTime(snap, t);
      const slowing = 1 + ((t - o.at) / o.dur) * 1.5;
      t += ((4 + Math.random() * 5) * slowing) / 1000;
    }
    const band = this.filter("bandpass", 1600, 0.9, fibres);
    band.frequency.setValueAtTime(1600, o.at);
    band.frequency.exponentialRampToValueAtTime(3200, o.at + o.dur);
    const source = this.noise("white", o.at);
    source.connect(band);
    source.stop(o.at + o.dur + 0.02);
  }
}
