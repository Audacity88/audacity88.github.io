// Real frame sampling and cut detection on a clip drawn in the page.
import { button, choice, h, status, timers, type Demo } from './kit';

const LENGTH = 12, W = 240, H = 136;
const CUTS = [3.4, 6.1, 6.9, 9.7];
type Draw = (g: CanvasRenderingContext2D, t: number) => void;
const fill = (g: CanvasRenderingContext2D, c: string, x = 0, y = 0, w = W, hh = H) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
const disc = (g: CanvasRenderingContext2D, c: string, x: number, y: number, r: number) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const SCENES: Draw[] = [
  (g, t) => { // A rocket climbs past the stars.
    fill(g, '#0b1038');
    for (let i = 0; i < 40; i++) fill(g, '#cfd6ff', (i * 67) % W, (i * 41 + t * 26) % H, 2, 2);
    const y = 104 - t * 18;
    disc(g, '#ff9a3d', 120, y + 21, 5 + Math.sin(t * 20) * 1.5);
    fill(g, '#f1eee4', 113, y - 10, 14, 28);
    disc(g, '#ff6b6b', 120, y - 10, 7);
    disc(g, '#4affea', 120, y + 2, 3);
  },
  (g, t) => { // The sun sets over water.
    fill(g, '#ff8a4c');
    disc(g, '#ffe08a', 120, 52 + t * 12, 24);
    fill(g, '#233a7a', 0, 88, W, 48);
    for (let i = 0; i < 9; i++) fill(g, '#ffb36b', 92 + ((i * 23 + t * 18) % 54), 92 + i * 5, 18, 2);
  },
  (g) => fill(g, '#000'),
  (g, t) => { // A crab crosses the sand.
    fill(g, '#f2cf8d');
    fill(g, '#3bb3c4', 0, 0, W, 44);
    const x = 30 + t * 60, step = Math.sin(t * 14) * 3;
    for (const s of [-1, 1]) { disc(g, '#e2512f', x + s * 24, 82 + step * s, 7); fill(g, '#e2512f', x + s * 13 - 2, 100 + step * s, 4, 12); }
    disc(g, '#ff6a3d', x, 94, 18);
    for (const s of [-1, 1]) disc(g, '#1c1830', x + s * 6, 86, 2.5);
  },
  (g, t) => { // City lights at night.
    fill(g, '#1a1030');
    disc(g, '#f4f1cf', 196, 26, 10);
    for (let b = 0; b < 8; b++) {
      const top = 46 + ((b * 37) % 40);
      fill(g, '#3a2f6b', b * 30, top, 27, H);
      for (let k = 0; k < 8; k++) if ((b * 5 + k * 3 + Math.floor(t * 2)) % 4) fill(g, '#ffd84a', b * 30 + 5 + (k % 2) * 11, top + 7 + Math.floor(k / 2) * 14, 6, 7);
    }
  },
];
const drawAt: Draw = (g, t) => {
  const i = CUTS.filter((c) => t >= c).length;
  SCENES[i](g, t - (i ? CUTS[i - 1] : 0));
};
const clock = (t: number) => `0:${t.toFixed(2).padStart(5, '0')}`;

const demo: Demo = (root, { sounds, still }) => {
  const wait = timers();
  const screen = h('canvas', { width: W, height: H, class: 'clip', role: 'img', 'aria-label': 'A generated 12-second clip' });
  const g = screen.getContext('2d')!;
  const probe = h('canvas', { width: 48, height: 27 });
  const small = probe.getContext('2d', { willReadFrequently: true })!;
  const frame = h('canvas', { width: W, height: H });
  const fg = frame.getContext('2d')!;
  let t = 0, playing = false, every = 1, last = 0, raf = 0;
  const time = h('output', {}, clock(0));
  const scrub = h('input', { type: 'range', min: '0', max: String(LENGTH - 0.05), step: '0.05', value: '0', 'aria-label': 'Position in the clip', oninput: () => { pause(); seek(Number(scrub.value)); } });
  const play = button('Play', () => { if (playing) pause(); else start(); });
  const strip = h('ol', { class: 'frames', 'aria-label': 'Sampled frames' });
  const threshold = h('input', { type: 'range', min: '3', max: '45', step: '1', value: '14', oninput: () => mark() });
  const thresholdText = h('output', {});
  const said = status('Press “Sample the clip” to measure it.');
  let frames: { t: number; change: number; light: number; el: HTMLElement }[] = [];

  function seek(to: number) { t = to; drawAt(g, t); scrub.value = String(t); time.textContent = clock(t); }
  function pause() { playing = false; play.textContent = 'Play'; cancelAnimationFrame(raf); }
  function start() {
    playing = true; play.textContent = 'Pause'; last = 0;
    if (t > LENGTH - 0.2) t = 0;
    const tick = (ms: number) => {
      if (!playing) return;
      if (last) t += Math.min(0.1, (ms - last) / 1000);
      last = ms;
      if (t >= LENGTH - 0.05) { seek(LENGTH - 0.05); pause(); return; }
      seek(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  /** Shrink the frame, read its pixels, and compare them with the previous sample. */
  function measure(at: number, before?: Uint8ClampedArray) {
    drawAt(fg, at);
    small.drawImage(frame, 0, 0, 48, 27);
    const px = small.getImageData(0, 0, 48, 27).data.slice();
    let change = 0, light = 0;
    for (let i = 0; i < px.length; i++) {
      if (i % 4 === 3) continue;
      light += px[i];
      if (before) change += Math.abs(px[i] - before[i]);
    }
    const n = 48 * 27 * 3 * 2.55;
    return { px, change: change / n, light: light / n };
  }
  function sample(from = 0, to = LENGTH, gap = every) {
    wait.clear();
    frames = [];
    strip.replaceChildren();
    let before: Uint8ClampedArray | undefined, i = 0;
    const total = Math.round((to - from) / gap);
    const one = () => {
      const at = from + i * gap;
      const { px, change, light } = measure(at, before);
      before = px;
      const thumb = h('canvas', { width: 96, height: 54, 'aria-hidden': 'true' });
      thumb.getContext('2d')!.drawImage(frame, 0, 0, 96, 54);
      const el = h('li', {}, h('button', { type: 'button', 'aria-label': `Go to ${clock(at)}`, onclick: () => { pause(); seek(at); } }, thumb, h('span', {}, clock(at)), h('i', { class: 'meter', style: `--v:${Math.min(100, change * 1.6)}%` }), h('em', {})));
      strip.append(el);
      frames.push({ t: at, change, light, el });
      i++;
      if (i < total) { if (still) one(); else wait.after(16, one); } else { mark(); sounds.chime(); }
    };
    one();
  }
  function mark() {
    const limit = Number(threshold.value);
    thresholdText.textContent = `${limit}%`;
    if (!frames.length) return;
    let found = 0, false_ = 0;
    const dark = frames.filter((f) => f.light < 2);
    frames.forEach((f, i) => {
      const cut = i > 0 && f.change >= limit;
      const real = i > 0 && CUTS.some((c) => c > frames[i - 1].t && c <= f.t);
      if (cut) { if (real) found++; else false_++; }
      f.el.className = cut ? 'cut' : f.light < 2 ? 'dark' : '';
      f.el.querySelector('em')!.textContent = cut ? 'Cut' : f.light < 2 ? 'Black' : `${Math.round(f.change)}%`;
    });
    const inside = CUTS.filter((c) => c > frames[0].t && c <= frames.at(-1)!.t).length;
    said.textContent = `Found ${found} of ${inside} cuts from ${frames.length} frames${false_ ? `, plus ${false_} that ${false_ === 1 ? "isn't" : "aren't"} real` : ''}. ${dark.length ? `Black at ${clock(dark[0].t)}.` : 'No black section seen.'}${found < inside ? ' Sample more often, or lower the threshold.' : false_ ? ' Raise the threshold.' : ''}`;
  }
  const closer = button('Look closer here', () => { pause(); const from = Math.max(0, Math.min(LENGTH - 1.5, Math.round((t - 0.75) * 10) / 10)); sample(from, from + 1.5, 0.1); });
  root.replaceChildren(h('div', { class: 'demo-split' },
    h('div', { class: 'demo-stack' }, screen, h('div', { class: 'demo-row' }, play, time), scrub),
    h('div', { class: 'demo-stack' }, h('h3', {}, 'Take a frame every'),
      choice('Take a frame every', [['1', '1 second'], ['0.5', '½ second'], ['0.25', '¼ second']], '1', (v) => { every = Number(v); if (frames.length) sample(); }),
      h('label', { class: 'demo-field' }, h('span', {}, 'Call it a cut when pixels change by ', thresholdText), threshold),
      h('div', { class: 'demo-row' }, button('Sample the clip', () => sample(), 'primary'), closer), said)), strip);
  seek(0);
  mark();
  return () => { pause(); wait.clear(); };
};
export default demo;
