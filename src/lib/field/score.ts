/**
 * The soundtrack. An original generative score, synthesised in the browser with Web Audio.
 * There are no recordings or samples. It follows the page's idea: over an unresolved brief the
 * notes fall at random, and as the field resolves they settle into a repeating pattern.
 */

export interface Mood {
  /** 0 picks notes at random, 1 plays the pattern. */
  order: number;
  /** Chance that a step sounds. */
  density: number;
  /** Low-pass cutoff in hertz. */
  brightness: number;
}

export const MOODS: Mood[] = [
  { order: 0, density: 0.3, brightness: 700 }, // brief
  { order: 0.45, density: 0.42, brightness: 1000 }, // audit
  { order: 0.8, density: 0.62, brightness: 1500 }, // agent team
  { order: 0.7, density: 0.4, brightness: 1200 }, // phone line
  { order: 0.9, density: 0.5, brightness: 1400 }, // fractional
  { order: 0.75, density: 0.55, brightness: 1700 }, // assistant
  { order: 1, density: 0.75, brightness: 2200 }, // cache proof
  { order: 0.85, density: 0.6, brightness: 1900 }, // projects
  { order: 1, density: 0.5, brightness: 1500 }, // contact
];

export const STEP = 0.5; // Eighth notes at 60 bpm.
export const BAR_STEPS = 16;
const PEAK = 1.15; // About -21 LUFS, a background level.

// D major colours, as MIDI notes: Dmaj9, Bm11, Gmaj7(#11), Asus(add9).
const CHORDS = [
  { root: 38, pad: [57, 61, 64, 66] },
  { root: 35, pad: [57, 62, 64, 66] },
  { root: 43, pad: [54, 59, 61, 66] },
  { root: 33, pad: [57, 59, 62, 64] },
];
const SCALE = [66, 69, 71, 73, 74, 76, 78, 81, 83, 85];
const PATTERN = [0, 3, 5, 2, 7, 5, 3, 6, 1, 4, 6, 3, 8, 6, 4, 2];

const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export class Score {
  private readonly ctx: BaseAudioContext;
  private readonly random: () => number;
  private readonly out: GainNode;
  private readonly tone: BiquadFilterNode;
  private readonly wet: GainNode;
  private step = 0;
  private nextTime: number;
  private mood: Mood = MOODS[0];
  private held = false;

  constructor(ctx: BaseAudioContext, random: () => number = Math.random) {
    this.ctx = ctx;
    this.random = random;
    this.nextTime = ctx.currentTime + 0.08;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.tone = ctx.createBiquadFilter();
    this.tone.type = 'lowpass';
    this.tone.frequency.value = this.mood.brightness;
    this.tone.Q.value = 0.4;

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 8;
    this.out.connect(limiter).connect(ctx.destination);
    this.tone.connect(this.out);

    this.wet = ctx.createGain();
    this.wet.gain.value = 0.9;
    const hall = ctx.createConvolver();
    hall.buffer = this.hall(4);
    this.wet.connect(hall).connect(this.out);
    this.tone.connect(this.wet);

    const echo = ctx.createDelay(2);
    echo.delayTime.value = STEP * 1.5;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.38;
    this.wet.connect(echo);
    echo.connect(feedback).connect(echo);
    const echoLevel = ctx.createGain();
    echoLevel.gain.value = 0.22;
    echo.connect(echoLevel).connect(this.out);
  }

  /** A synthetic room: decaying stereo noise that darkens as it fades. */
  private hall(seconds: number): AudioBuffer {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      let low = 0;
      for (let i = 0; i < length; i += 1) {
        const t = i / length;
        low += (this.random() * 2 - 1 - low) * (0.6 - 0.52 * t);
        data[i] = low * (1 - t) ** 3;
      }
    }
    return buffer;
  }

  fadeTo(level: number, seconds: number) {
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(level * PEAK, now, seconds / 3);
  }

  setScene(index: number) {
    this.mood = MOODS[Math.min(MOODS.length - 1, Math.max(0, index))];
    this.applyTone();
  }

  /** Muffle everything while the agents wait for a yes. */
  setHeld(held: boolean) {
    this.held = held;
    this.applyTone();
  }

  private applyTone() {
    this.tone.frequency.setTargetAtTime(this.held ? 320 : this.mood.brightness, this.ctx.currentTime, 0.6);
  }

  /** Queue every step due before `until`, in context time. */
  schedule(until: number) {
    // After a suspended tab, continue from now. Do not play the missed steps at once.
    if (this.nextTime < this.ctx.currentTime - 0.25) this.nextTime = this.ctx.currentTime + 0.05;
    while (this.nextTime < until) {
      this.playStep(this.step, this.nextTime);
      this.step += 1;
      this.nextTime += STEP;
    }
  }

  private playStep(step: number, time: number) {
    const inBar = step % BAR_STEPS;
    const chord = CHORDS[Math.floor(step / BAR_STEPS) % CHORDS.length];
    if (inBar === 0) {
      const bar = BAR_STEPS * STEP;
      chord.pad.forEach((note, i) => this.pad(hertz(note), time, bar, (i / 3) * 1.2 - 0.6));
      this.sub(hertz(chord.root), time, bar);
    }
    const { order, density } = this.mood;
    const accent = inBar % 4 === 0;
    if (this.random() > density + (accent ? order * 0.3 : 0)) return;
    const patterned = this.random() < order;
    const degree = patterned ? PATTERN[inBar] : Math.floor(this.random() * SCALE.length);
    const late = patterned ? 0 : this.random() * STEP * 0.8;
    this.bell(hertz(SCALE[degree]), time + late, accent ? 0.085 : 0.055, (this.random() - 0.5) * 1.2);
  }

  private voice(level: AudioNode, pan: number) {
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    level.connect(panner).connect(this.tone);
  }

  private pad(frequency: number, time: number, length: number, pan: number) {
    const level = this.ctx.createGain();
    level.gain.setValueAtTime(0, time);
    level.gain.linearRampToValueAtTime(0.05, time + 2.8);
    level.gain.setValueAtTime(0.05, time + length - 1);
    level.gain.linearRampToValueAtTime(0, time + length + 2.6);
    this.voice(level, pan);
    for (const cents of [-7, 6]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = frequency;
      osc.detune.value = cents;
      osc.connect(level);
      osc.start(time);
      osc.stop(time + length + 2.7);
    }
  }

  private sub(frequency: number, time: number, length: number) {
    const level = this.ctx.createGain();
    level.gain.setValueAtTime(0, time);
    level.gain.linearRampToValueAtTime(0.16, time + 1.5);
    level.gain.linearRampToValueAtTime(0, time + length + 0.6);
    level.connect(this.out);
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = frequency;
    osc.connect(level);
    osc.start(time);
    osc.stop(time + length + 0.7);
  }

  private bell(frequency: number, time: number, loudness: number, pan: number) {
    const level = this.ctx.createGain();
    level.gain.setValueAtTime(0, time);
    level.gain.linearRampToValueAtTime(loudness, time + 0.012);
    level.gain.exponentialRampToValueAtTime(0.0001, time + 2.4);
    this.voice(level, pan);
    [[1, 1], [2.005, 0.35], [3.01, 0.12]].forEach(([ratio, share]) => {
      const osc = this.ctx.createOscillator();
      const partial = this.ctx.createGain();
      osc.frequency.value = frequency * ratio;
      partial.gain.value = share;
      osc.connect(partial).connect(level);
      osc.start(time);
      osc.stop(time + 2.5);
    });
  }
}
