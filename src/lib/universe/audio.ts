// Original generative score and interface sounds, synthesised with Web Audio. No recordings or samples.
// Nothing here runs until `unlock()` is called from a user gesture.
import { random } from './math';

/** How present the melody is, and how open the filter is, in each chapter. */
interface Mood { lead: number; tone: number }
export const MOODS: Record<string, Mood> = {
  desk: { lead: 0.35, tone: 620 },
  launch: { lead: 0.6, tone: 5000 },
  consulting: { lead: 0.9, tone: 9000 },
  workshop: { lead: 1, tone: 8000 },
  'open-source': { lead: 0.8, tone: 5500 },
  builds: { lead: 1, tone: 11000 },
  arcade: { lead: 1, tone: 10000 },
  cards: { lead: 0.9, tone: 9000 },
};

const BEAT = 60 / 66;
export const BAR = BEAT * 4;
/** Two bars each: Dmaj9, Bm9, Gmaj9, then Em9 and A9sus. First note is the bass. */
const CHORDS = [
  [38, 57, 61, 64, 66], [38, 57, 61, 64, 69],
  [35, 54, 57, 61, 62], [35, 57, 61, 62, 66],
  [31, 55, 57, 59, 66], [31, 57, 59, 62, 66],
  [40, 55, 59, 62, 66], [33, 55, 59, 62, 64],
];
const BELLS = [74, 76, 78, 81, 83, 86];
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Writes the score into an audio graph. Only used offline: see `renderLoop`. */
export class Score {
  private pad: BiquadFilterNode;
  private echo: GainNode;
  private room: GainNode;
  private next = random(2026);

  constructor(private ctx: BaseAudioContext, private out: AudioNode) {
    this.room = ctx.createGain();
    this.room.gain.value = 0.55;
    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(3.6);
    this.room.connect(reverb).connect(out);

    this.echo = ctx.createGain();
    const delay = ctx.createDelay(2), feedback = ctx.createGain(), damp = ctx.createBiquadFilter();
    delay.delayTime.value = BEAT * 0.75;
    feedback.gain.value = 0.42;
    damp.frequency.value = 2400;
    this.echo.connect(delay).connect(damp).connect(feedback).connect(delay);
    damp.connect(out);
    damp.connect(this.room);

    this.pad = ctx.createBiquadFilter();
    this.pad.frequency.value = 700;
    this.pad.Q.value = 0.6;
    this.pad.connect(out);
    this.pad.connect(this.room);
    const drift = ctx.createOscillator(), depth = ctx.createGain();
    drift.frequency.value = 0.07;
    depth.gain.value = 190;
    drift.connect(depth).connect(this.pad.frequency);
    drift.start();
  }

  private impulse(seconds: number) {
    const { sampleRate } = this.ctx;
    const buffer = this.ctx.createBuffer(2, Math.floor(seconds * sampleRate), sampleRate);
    const next = random(7);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      let low = 0;
      for (let i = 0; i < data.length; i++) {
        const k = i / data.length;
        low += ((next() * 2 - 1) - low) * (0.6 - 0.5 * k);
        data[i] = low * (1 - k) ** 3 * Math.min(1, i / 400);
      }
    }
    return buffer;
  }

  voice(type: OscillatorType, freq: number, at: number, attack: number, hold: number, release: number, level: number, to: AudioNode[], pan = 0, detune = 0) {
    const { ctx } = this;
    const osc = ctx.createOscillator(), gain = ctx.createGain(), place = ctx.createStereoPanner();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    place.pan.value = pan;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + attack);
    gain.gain.setValueAtTime(level, at + attack + hold);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + release);
    osc.connect(gain).connect(place);
    to.forEach((node) => place.connect(node));
    osc.start(at);
    osc.stop(at + attack + hold + release + 0.05);
    return osc;
  }

  /** Pads and bass for one bar. */
  bed(index: number, at: number) {
    const [bass, ...notes] = CHORDS[index % CHORDS.length];
    notes.forEach((n, i) => {
      const pan = (i / (notes.length - 1)) * 1.2 - 0.6;
      this.voice('sawtooth', hz(n), at, 1.5, BAR - 1.2, 2.4, 0.017, [this.pad], pan, -6);
      this.voice('triangle', hz(n), at, 1.2, BAR - 1, 2.4, 0.026, [this.pad], -pan, 5);
    });
    this.voice('sine', hz(bass), at, 0.08, BAR * 0.55, BAR * 0.6, 0.15, [this.out]);
    this.voice('triangle', hz(bass + 12), at, 0.05, 0.4, 2.2, 0.03, [this.pad]);
  }

  /** Plucks and bells for one bar. Busier in the second half of the loop. */
  lead(index: number, at: number) {
    const notes = CHORDS[index % CHORDS.length].slice(1);
    const density = index < CHORDS.length ? 0.5 : 0.75;
    for (let i = 0; i < 8; i++) {
      if (this.next() > density) continue;
      const n = notes[(i * 3 + index) % notes.length] + 12 + (this.next() > 0.8 ? 12 : 0);
      this.voice('triangle', hz(n), at + i * BEAT * 0.5 + this.next() * 0.012, 0.008, 0.02, 0.55, 0.026 * (i % 4 ? 0.75 : 1), [this.out, this.echo], this.next() - 0.5);
    }
    for (let i = 0; i < 4; i++) {
      if (this.next() < 0.3) this.bell(BELLS[Math.floor(this.next() * BELLS.length)], at + i * BEAT + (this.next() > 0.6 ? BEAT * 0.5 : 0), 0.03);
    }
  }

  bell(midi: number, at: number, level: number) {
    const pan = this.next() * 1.2 - 0.6;
    this.voice('sine', hz(midi), at, 0.006, 0, 2.4, level, [this.out, this.echo, this.room], pan);
    this.voice('sine', hz(midi) * 2.76, at, 0.003, 0, 0.5, level * 0.24, [this.out, this.room], pan);
  }
}

const LOOP_RATE = 24000;
const TAIL = 7;
/**
 * Synthesise a part once and return it as a seamless loop. Playing a buffer costs a small fraction of
 * running the oscillators and reverb live. The ringing tail is folded back over the start.
 */
export async function renderLoop(part: 'bed' | 'lead', bars: number): Promise<AudioBuffer> {
  const length = Math.round(bars * BAR * LOOP_RATE);
  const offline = new OfflineAudioContext(2, length + TAIL * LOOP_RATE, LOOP_RATE);
  const score = new Score(offline, offline.destination);
  for (let i = 0; i < bars; i++) score[part](i, i * BAR);
  const full = await offline.startRendering();
  const loop = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: LOOP_RATE });
  for (let c = 0; c < 2; c++) {
    const from = full.getChannelData(c), to = loop.getChannelData(c);
    to.set(from.subarray(0, length));
    for (let i = length; i < from.length; i++) to[i - length] += from[i];
  }
  return loop;
}

const STORE = 'universe-sound';

export class Sound {
  muted = false;
  held = false;
  private ctx?: AudioContext;
  private master?: GainNode;
  private tone?: BiquadFilterNode;
  private music?: GainNode;
  private effects?: GainNode;
  private leadGain?: GainNode;
  private noise?: AudioBuffer;
  private mood = MOODS.desk;

  constructor(private changed: (sound: Sound) => void) {
    try { this.muted = localStorage.getItem(STORE) === 'off'; } catch { /* Default to on after a gesture. */ }
    document.addEventListener('visibilitychange', () => {
      if (this.held) return;
      if (document.hidden) void this.ctx?.suspend();
      else if (!this.muted) void this.ctx?.resume();
    });
  }

  /** Keep this score running across a same-tab skip to the portfolio. */
  hold() {
    this.held = true;
    if (!this.muted) void this.ctx?.resume();
  }

  get playing() { return Boolean(this.ctx) && !this.muted && this.ctx?.state === 'running'; }
  get context() { return this.ctx; }

  refresh() { this.changed(this); }

  /** Call only from a click, tap, or key press. */
  unlock() {
    if (this.ctx || this.muted || typeof AudioContext === 'undefined') return;
    // Larger audio blocks mean fewer wake-ups; nothing here needs game-grade latency.
    const ctx = new AudioContext({ latencyHint: 'playback' });
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 6;
    this.master.connect(limiter).connect(ctx.destination);
    // Until the visitor leaves the desk, the score sounds as if it comes from the little computer.
    this.tone = ctx.createBiquadFilter();
    this.tone.frequency.value = this.mood.tone;
    this.music = ctx.createGain();
    this.music.connect(this.tone).connect(this.master);
    this.effects = ctx.createGain();
    this.effects.gain.value = 0.9;
    this.effects.connect(this.master);
    this.leadGain = ctx.createGain();
    this.leadGain.gain.value = this.mood.lead;
    this.leadGain.connect(this.music);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    void ctx.resume();
    this.master.gain.setTargetAtTime(0.85, ctx.currentTime, 0.9);
    void this.play(ctx);
    this.changed(this);
  }

  private async play(ctx: AudioContext) {
    // The bed comes in first; the melody joins when it is ready, on the same clock.
    const bars = CHORDS.length;
    const start = (buffer: AudioBuffer, to: AudioNode, at: number, offset: number) => {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(to);
      source.start(at, offset);
    };
    const bed = await renderLoop('bed', bars);
    const origin = ctx.currentTime + 0.05;
    start(bed, this.music!, origin, 0);
    const lead = await renderLoop('lead', bars * 2);
    const at = ctx.currentTime + 0.1;
    start(lead, this.leadGain!, at, (at - origin) % lead.duration);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    try { localStorage.setItem(STORE, muted ? 'off' : 'on'); } catch { /* The choice still applies to this visit. */ }
    const { ctx, master } = this;
    if (!muted && !ctx) this.unlock();
    else if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      if (muted) {
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
        window.setTimeout(() => { if (this.muted) void ctx.suspend(); }, 300);
      } else {
        void ctx.resume();
        master.gain.setTargetAtTime(0.85, ctx.currentTime, 0.15);
      }
    }
    this.changed(this);
  }

  scene(id: string) {
    this.mood = MOODS[id] ?? MOODS.launch;
    const { ctx, tone, leadGain } = this;
    if (!ctx || !tone || !leadGain) return;
    // On the desk, the score sounds as if it comes from the little computer.
    tone.frequency.setTargetAtTime(this.mood.tone, ctx.currentTime, 1.1);
    leadGain.gain.setTargetAtTime(this.mood.lead, ctx.currentTime, 1.5);
  }

  private burst(from: number, to: number, seconds: number, level: number, q = 1.2) {
    const { ctx, effects, noise } = this;
    if (!ctx || !effects || !noise || this.muted) return;
    const t = ctx.currentTime;
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + seconds * 0.55);
    filter.frequency.exponentialRampToValueAtTime(from, t + seconds);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(level, t + seconds * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    source.connect(filter).connect(gain).connect(effects);
    source.start(t);
    source.stop(t + seconds + 0.05);
  }
  private blip(midi: number, delay = 0, level = 0.05) {
    this.note('square', hz(midi), delay, 0.12, level * 0.5);
  }
  private note(type: OscillatorType, freq: number, delay: number, seconds: number, level: number) {
    const { ctx, effects } = this;
    if (!ctx || !effects || this.muted) return;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    osc.connect(gain).connect(effects);
    osc.start(at);
    osc.stop(at + seconds + 0.02);
  }
  private ding(midi: number, delay: number) {
    this.note('sine', hz(midi), delay, 1.6, 0.06);
    this.note('sine', hz(midi) * 2.76, delay, 0.4, 0.014);
  }

  whoosh() { this.burst(240, 1500, 1.9, 0.11); }
  /** Each object in a world has its own note, in key with the score. */
  select(index = 0) { this.ding([74, 76, 78, 81, 83][index % 5] + ((12 * Math.floor(index / 5)) % 24), 0); }
  tick() { this.blip(93, 0, 0.02); }
  boot() { [50, 57, 62, 69].forEach((n, i) => this.blip(n, i * 0.09, 0.07)); }
  rip() { this.burst(1800, 6200, 0.42, 0.3, 0.7); }
  chime() { [74, 78, 81, 86].forEach((n, i) => this.ding(n, 0.25 + i * 0.13)); }
}
