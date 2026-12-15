/*
 * The site's sound: one drone, made in the browser, no audio files.
 * Three sine voices over a low root, bent by FM and a wavefolder, through a
 * low-pass filter into a delay and a long reverb. The page plays it: moving
 * the pointer opens the filter, scrolling feeds the delay, each page has its
 * own key. The six knobs are the sliders behind the oscilloscope.
 */

export const KNOBS = ["pitch", "chord", "fm", "fold", "filter", "space"] as const;
export type Knob = (typeof KNOBS)[number];

/** every knob runs 0..1 */
export const knobs: Record<Knob, number> = { pitch: 0.5, chord: 0.5, fm: 0.06, fold: 0.04, filter: 0.22, space: 0.55 };

const ROOT = 55; // hz, the A two octaves below middle C
const INTERVALS = [0, 7, 12]; // semitones above the root at chord = 0.5: a fifth and an octave
const LEVEL = 0.4;

interface Rig {
  ctx: AudioContext;
  master: GainNode;
  analyser: AnalyserNode;
  bus: GainNode;
  voices: OscillatorNode[];
  mod: OscillatorNode;
  modDepth: GainNode;
  folder: WaveShaperNode;
  filter: BiquadFilterNode;
  feedback: GainNode;
  wet: GainNode;
  noise: AudioBuffer;
}

let rig: Rig | null = null;
let key = 0; // semitones, set by the page

const semis = (n: number) => 2 ** (n / 12);
const root = () => ROOT * semis((knobs.pitch - 0.5) * 24 + key);
const cutoff = () => 110 + knobs.filter ** 2 * 1900;

function foldCurve(amount: number) {
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.sin(x * (1 + amount * 6) * (Math.PI / 2));
  }
  return curve;
}

function build(): Rig | null {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const seconds = (n: number) => Math.floor(ctx.sampleRate * n);

  // brown noise, for the bed and for the effects
  const noise = ctx.createBuffer(1, seconds(2), ctx.sampleRate);
  const grain = noise.getChannelData(0);
  for (let i = 0, last = 0; i < grain.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    grain[i] = last * 3.5;
  }
  // the reverb's room is noise that dies away, not a recording
  const room = ctx.createBuffer(2, seconds(6), ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const tail = room.getChannelData(c);
    for (let i = 0; i < tail.length; i++) tail[i] = (Math.random() * 2 - 1) * (1 - i / tail.length) ** 3;
  }

  const master = ctx.createGain();
  master.gain.value = 0;
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  const limiter = ctx.createDynamicsCompressor();
  limiter.connect(master).connect(analyser).connect(ctx.destination);

  const bus = ctx.createGain();
  bus.connect(limiter);
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.7;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.3;
  bus.connect(delay).connect(feedback).connect(delay);
  delay.connect(limiter);
  const reverb = ctx.createConvolver();
  reverb.buffer = room;
  const wet = ctx.createGain();
  bus.connect(reverb).connect(wet).connect(limiter);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = 2;
  filter.connect(bus);
  const folder = ctx.createWaveShaper();
  folder.connect(filter);

  const mod = ctx.createOscillator();
  const modDepth = ctx.createGain();
  mod.connect(modDepth);
  mod.start();
  const voices = INTERVALS.map(() => {
    const voice = ctx.createOscillator();
    const level = ctx.createGain();
    level.gain.value = 0.25;
    modDepth.connect(voice.frequency);
    voice.connect(level).connect(folder);
    voice.start();
    return voice;
  });

  const bed = ctx.createBufferSource();
  bed.buffer = noise;
  bed.loop = true;
  const bedLevel = ctx.createGain();
  bedLevel.gain.value = 0.06;
  bed.connect(bedLevel).connect(filter);
  bed.start();

  return { ctx, master, analyser, bus, voices, mod, modDepth, folder, filter, feedback, wet, noise };
}

/** push the knobs and the key into the running sound; `glide` is in seconds */
function tune(glide = 0.1) {
  if (!rig) return;
  const now = rig.ctx.currentTime;
  const hz = root();
  rig.voices.forEach((voice, n) =>
    voice.frequency.setTargetAtTime(hz * semis(INTERVALS[n] * knobs.chord * 2), now, glide),
  );
  rig.mod.frequency.setTargetAtTime(hz * 2, now, glide);
  rig.modDepth.gain.setTargetAtTime(knobs.fm * hz * 3, now, glide);
  rig.filter.frequency.setTargetAtTime(cutoff(), now, glide);
  rig.wet.gain.setTargetAtTime(knobs.space * 1.2, now, glide);
  rig.folder.curve = foldCurve(knobs.fold);
}

/** Call from a click or a key press: browsers allow sound only then. */
export function start() {
  rig ??= build();
  if (!rig) return;
  void rig.ctx.resume();
  tune(0.01);
  rig.master.gain.setTargetAtTime(LEVEL, rig.ctx.currentTime, 0.7); // about two seconds to full
}

export function stop() {
  if (!rig) return;
  const { ctx, master } = rig;
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
  setTimeout(() => master.gain.value < 0.01 && void ctx.suspend(), 600);
}

export function set(knob: Knob, value: number) {
  knobs[knob] = value;
  tune();
}

/** each page sits in its own key; arriving glides there */
export function tone(semitones: number) {
  key = semitones;
  tune(0.25);
  if (rig) for (const voice of rig.voices) voice.detune.setTargetAtTime(0, rig.ctx.currentTime, 0.2);
}

/** leaving a page: the whole chord sags a tone on the way out */
export function leave() {
  if (!rig) return;
  for (const voice of rig.voices) voice.detune.setTargetAtTime(-200, rig.ctx.currentTime, 0.18);
}

/** arriving: a note falls two octaves onto the new root, and the filter opens for it */
export const drop = () => {
  swell();
  hit((ctx, now, out) => {
    const osc = ctx.createOscillator();
    const level = ctx.createGain();
    const hz = root() * 2;
    osc.frequency.setValueAtTime(hz * 4, now);
    osc.frequency.exponentialRampToValueAtTime(hz, now + 0.5);
    level.gain.setValueAtTime(0.001, now);
    level.gain.exponentialRampToValueAtTime(0.3, now + 0.05);
    level.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    osc.connect(level).connect(out);
    osc.start(now);
    osc.stop(now + 1.7);
  });
};

/** the pointer woke up: open the filter, then let it close */
export function swell() {
  if (!rig) return;
  const now = rig.ctx.currentTime;
  rig.filter.frequency.cancelScheduledValues(now);
  rig.filter.frequency.setTargetAtTime(cutoff() + 250, now, 0.3);
  rig.filter.frequency.setTargetAtTime(cutoff(), now + 0.8, 1.2);
}

/** scrolling feeds the delay and leans the pitch the way you are going */
export function scrolled(velocity: number) {
  if (!rig) return;
  const now = rig.ctx.currentTime;
  rig.feedback.gain.setTargetAtTime(Math.min(0.3 + Math.abs(velocity) / 80, 0.85), now, 0.1);
  for (const voice of rig.voices) voice.detune.setTargetAtTime(Math.max(-200, Math.min(200, velocity * 5)), now, 0.15);
}

function hit(shape: (ctx: AudioContext, now: number, out: AudioNode, noise: AudioBuffer) => void) {
  if (rig && rig.ctx.state === "running") shape(rig.ctx, rig.ctx.currentTime, rig.bus, rig.noise);
}

/** a short low thump, for hovering a card */
export const kick = () =>
  hit((ctx, now, out) => {
    const osc = ctx.createOscillator();
    const level = ctx.createGain();
    const hz = root();
    osc.frequency.setValueAtTime(hz * 3.5, now);
    osc.frequency.exponentialRampToValueAtTime(hz, now + 0.06);
    level.gain.setValueAtTime(0.35, now);
    level.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(level).connect(out);
    osc.start(now);
    osc.stop(now + 0.32);
  });

function noiseHit(type: BiquadFilterType, from: number, to: number, level: number, length: number) {
  hit((ctx, now, out, noise) => {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = type;
    band.frequency.setValueAtTime(from, now);
    band.frequency.exponentialRampToValueAtTime(to, now + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(level, now + length * 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, now + length);
    source.connect(band).connect(gain).connect(out);
    source.start(now);
    source.stop(now + length + 0.05);
  });
}

/** a rising rush of air, for a picture flying to its page */
export const whoosh = () => noiseHit("bandpass", 120, 900, 1.2, 1.4);
/** a burst of hiss, for the theme switch */
export const burst = () => noiseHit("bandpass", 1200, 300, 0.8, 0.35);

/** fill `wave` with the current waveform; returns the root in hz */
export function read(wave: Uint8Array<ArrayBuffer>) {
  rig?.analyser.getByteTimeDomainData(wave);
  return rig ? rig.voices[0].frequency.value : 0;
}
