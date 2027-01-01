import { onShellStateChange, getShellState } from '../portfolio-shell';
import * as forms from './forms';
import { FieldRenderer, project, type Frame } from './renderer';
import { Score } from './score';

interface Shot { yaw: number; pitch: number; sway: number; zoom: number }

/** How each scene is framed, in page order. */
const SHOTS: Shot[] = [
  { yaw: 0.35, pitch: 0.25, sway: 0.4, zoom: 1.12 },
  { yaw: 0.5, pitch: 0.42, sway: 0.35, zoom: 0.92 },
  { yaw: 0, pitch: 0.62, sway: 0.7, zoom: 0.92 },
  { yaw: 0, pitch: 0.55, sway: 0.4, zoom: 1 },
  { yaw: -0.5, pitch: 0.22, sway: 0.2, zoom: 1 },
  { yaw: 0.6, pitch: 0.4, sway: 0.8, zoom: 1 },
  { yaw: -0.32, pitch: 0.12, sway: 0.16, zoom: 0.98 },
  { yaw: 0, pitch: 0.12, sway: 0.09, zoom: 1 },
  { yaw: -0.16, pitch: 0.06, sway: 0.14, zoom: 1 },
];
const PROJECTS = 7;
const HITS = { before: 0.818, after: 0.931 };
const SEED = 2007;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Trace text on a hidden canvas and return its filled pixels, centred, about 2 units wide. */
function sampleText(text: string): Array<[number, number]> {
  const canvas = document.createElement('canvas');
  const lines = text.split('\n');
  const size = 120;
  canvas.width = 900;
  canvas.height = Math.round(size * 1.1 * lines.length + 60);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  ctx.font = `700 ${size}px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Noto Sans CJK SC', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => ctx.fillText(line, 450, canvas.height / 2 + (i - (lines.length - 1) / 2) * size * 0.86));
  const width = Math.max(...lines.map((line) => ctx.measureText(line).width));
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const points: Array<[number, number]> = [];
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      if (data[(y * canvas.width + x) * 4 + 3] > 128) points.push([((x - 450) / width) * 2, (-(y - canvas.height / 2) / width) * 2]);
    }
  }
  return points;
}

export function startField(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('.field-canvas');
  const scenes = [...root.querySelectorAll<HTMLElement>('.scene')];
  const controls = root.querySelector<HTMLElement>('.field-controls');
  const labels = [...root.querySelectorAll<HTMLElement>('[data-island]')];
  if (!canvas || !controls || scenes.length !== SHOTS.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const small = window.matchMedia('(max-width: 899px)').matches;
  const count = small ? 48000 : 110000;

  let renderer: FieldRenderer | null = null;
  const seeds = new Float32Array(count * 4);
  const random = forms.rng(SEED);
  for (let i = 0; i < seeds.length; i += 1) seeds[i] = random();
  try {
    renderer = new FieldRenderer(canvas, count, seeds);
  } catch {
    // The page is ordinary HTML and reads the same without the field.
    root.dataset.field = 'text';
  }

  let portrait = false;
  const build = (index: number) => {
    const r = forms.rng(SEED + index);
    const { KIND } = forms;
    switch (index) {
      case 0: return { data: forms.brief(count, r), kind: KIND.cloud };
      case 1: return { data: forms.audit(count, r), kind: KIND.still };
      case 2: return { data: forms.team(count, r), kind: KIND.team };
      case 3: return { data: forms.ripple(count, r), kind: KIND.ripple };
      case 4: return { data: forms.week(count, r), kind: KIND.still };
      case 5: return { data: forms.rings(count, r), kind: KIND.still };
      case 6: return { data: forms.cache(count, r), kind: KIND.cache };
      case 7: return { data: forms.islands(count, r, portrait, sampleText), kind: KIND.still };
      default: return { data: forms.words(count, r, 'Let’s\ntalk.', sampleText), kind: KIND.still };
    }
  };
  const ready = new Set<number>();
  const ensure = (index: number) => {
    if (!renderer || index >= SHOTS.length || ready.has(index)) return;
    renderer.setForm(index, build(index));
    ready.add(index);
  };

  const frame: Frame = {
    index: 0, mix: 0, time: 0, yaw: SHOTS[0].yaw, pitch: SHOTS[0].pitch, scale: 1, shiftX: 0, shiftY: 0,
    pointerX: 0, pointerY: 0, pointerForce: 0, gate: 0, hits: HITS.before, focus: -1, opacity: 1,
    colours: new Float32Array(12), additive: false,
  };
  const target = { gate: 0, hits: HITS.before, force: 0, x: 0, y: 0 };
  let tops: number[] = [];
  let end = 0;
  let width = 1;
  let height = 1;
  let current = -1;
  let userPaused = false;
  let shellPaused = getShellState().motionPaused;
  let looping = false;
  let last = 0;
  let slow = 0;
  let sampled = 0;

  // Desktop mode covers the page, including the mute button, so the field and its music stop there.
  const desktop = document.getElementById('desktop-shell');
  const covered = () => desktop !== null && !desktop.hidden;
  const still = () => reduce.matches || userPaused || shellPaused;

  function readColours() {
    const style = getComputedStyle(root);
    [0, 1, 2, 3].forEach((i) => {
      const hex = style.getPropertyValue(`--p${i}`).trim();
      const value = Number.parseInt(hex.slice(1), 16);
      frame.colours.set([((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255], i * 3);
    });
    frame.additive = style.getPropertyValue('--field-blend').trim() === 'add';
    frame.opacity = Number(style.getPropertyValue('--field-opacity')) || 0.7;
    wake();
  }

  function measure() {
    const wasPortrait = portrait;
    width = canvas!.clientWidth;
    height = canvas!.clientHeight;
    portrait = width / height < 0.95 || width < 900;
    root.dataset.layout = portrait ? 'portrait' : 'landscape';
    renderer?.resize(width, height, Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75));
    if (wasPortrait !== portrait) ready.delete(PROJECTS);
    const scroll = window.scrollY;
    tops = scenes.map((scene) => scene.getBoundingClientRect().top + scroll);
    end = root.getBoundingClientRect().bottom + scroll;
    wake();
  }

  /** Where a scene's form sits and how large it is on this screen. */
  function framing(index: number) {
    const half = 1.82 * (width / height);
    const shot = SHOTS[index];
    if (index === PROJECTS) {
      return portrait
        ? { x: 0, y: height <= 600 ? 0.1 : -0.1, scale: Math.min(half / 1.32, 0.56) }
        : { x: 0, y: -0.06, scale: Math.min(half / 2.7, 0.76) };
    }
    if (portrait && index === 0) return { x: 0, y: 0.28, scale: clamp(half / 2.05, 0.3, 0.72) * shot.zoom };
    return portrait
      ? { x: 0, y: 0.36, scale: clamp(half / 1.75, 0.3, 0.72) * shot.zoom }
      : { x: 0.4, y: 0.02, scale: clamp((half * 0.6) / 1.5, 0.4, 1) * shot.zoom };
  }

  function follow(dt: number) {
    const y = window.scrollY;
    let index = 0;
    while (index < tops.length - 1 && y >= tops[index + 1]) index += 1;
    const next = Math.min(index + 1, tops.length - 1);
    // Hold briefly so the copy can be read, then morph across the rest of this scene.
    // The old track froze for most of a screen, then changed only after the pin released.
    const start = tops[index] ?? 0;
    const span = next === index ? height : Math.max(1, tops[next] - start);
    const hold = next === index ? 0 : Math.min(height * 0.08, span * 0.12);
    // Project labels stay on the resting islands, so that scene waits until its pin releases.
    const travel = next === index ? 0
      : index === PROJECTS ? clamp((y - (tops[next] - height)) / height)
      : clamp((y - start - hold) / Math.max(1, span - hold));
    const eased = travel * travel * (3 - 2 * travel);
    frame.index = index;
    frame.mix = reduce.matches ? Math.round(travel) : travel;

    const t = reduce.matches ? Math.round(travel) : eased;
    const [a, b] = [framing(index), framing(next)];
    const [sa, sb] = [SHOTS[index], SHOTS[next]];
    const sway = (shot: Shot) => shot.yaw + Math.sin(frame.time * 0.16) * shot.sway;
    frame.scale = lerp(a.scale, b.scale, t);
    frame.shiftX = lerp(a.x, b.x, t);
    frame.shiftY = lerp(a.y, b.y, t);
    const lean = still() ? 0 : 1;
    frame.yaw = lerp(sway(sa), sway(sb), t) + frame.pointerX * 0.1 * lean;
    frame.pitch = lerp(sa.pitch, sb.pitch, t) - frame.pointerY * 0.06 * lean;

    const ease = still() ? 1 : 1 - Math.exp(-dt * 5);
    frame.gate = lerp(frame.gate, target.gate, still() ? 1 : 1 - Math.exp(-dt * 2.2));
    frame.hits = lerp(frame.hits, target.hits, still() ? 1 : 1 - Math.exp(-dt * 3));
    frame.pointerX = lerp(frame.pointerX, target.x, ease);
    frame.pointerY = lerp(frame.pointerY, target.y, ease);
    frame.pointerForce = still() ? 0 : lerp(frame.pointerForce, target.force, ease);

    const settled = index + (travel > 0.5 ? 1 : 0);
    if (settled !== current) enter(settled);
    canvas!.style.transform = `translate3d(0, ${Math.min(0, end - y - height)}px, 0)`;
    syncIslandLabels();
  }

  function syncIslandLabels() {
    const islands = root.querySelector<HTMLElement>('.islands');
    // Desktop keeps the labels with the icons after the overlay releases. Hiding them is only for the mobile overlap.
    if (!islands || reduce.matches || root.dataset.field !== 'live' || !window.matchMedia('(max-width: 899px)').matches) {
      root.classList.remove('islands-leaving');
      return;
    }
    // Sticky labels are placed in viewport coordinates. Once that overlay releases,
    // hide them so they cannot slide onto the still-pinned particle icons.
    root.classList.toggle('islands-leaving', islands.getBoundingClientRect().top < -2);
  }

  function placeLabels() {
    if (portrait !== (root.dataset.layout === 'portrait')) return;
    // Label the resting pose. The sway is small enough that the links can stay put and be easy to hit.
    const shape = framing(PROJECTS);
    const pose = { yaw: 0, pitch: SHOTS[PROJECTS].pitch, scale: shape.scale, shiftX: shape.x, shiftY: shape.y };
    labels.forEach((label, i) => {
      const [cx, cy, cz] = forms.islandCentre(i, portrait);
      const [x, y] = project([cx, cy, cz], pose, width / height);
      const unit = (project([cx + 1, cy, cz], pose, width / height)[0] - x) * (width / 2);
      label.style.left = `${((x + 1) / 2) * width}px`;
      label.style.top = `${((1 - y) / 2) * height}px`;
      label.style.width = `${unit * (portrait ? 1.3 : 1.18)}px`;
      label.style.setProperty('--reach', `${unit * 0.5}px`);
    });
  }

  function enter(index: number) {
    current = index;
    music?.score.setScene(index);
    music?.score.setHeld(index === 2 && target.gate === 0);
  }

  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    const real = now - last;
    last = now;
    const visible = window.scrollY < end && !document.hidden && !covered() && !reduce.matches;
    // Never leave a stale frame showing once the field stops drawing.
    // Reduced motion keeps the stacked scenes readable, so the still canvas stays hidden.
    canvas!.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible || !renderer) {
      looping = false;
      return;
    }
    if (!still()) frame.time += dt;
    follow(dt);
    ensure(frame.index);
    ensure(frame.index + 1);
    renderer.draw(frame);
    if (still()) {
      looping = false;
      return;
    }
    // Drop particles if the device cannot keep up.
    if (real < 200) {
      sampled += 1;
      if (real > 26) slow += 1;
      if (sampled === 90) {
        if (slow > 45 && renderer.share > 0.3) renderer.share *= 0.6;
        sampled = 0;
        slow = 0;
      }
    }
    requestAnimationFrame(tick);
  }

  function wake() {
    if (looping || !renderer) return;
    looping = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  // Sound. Nothing is created, and nothing plays, until someone presses a music button.
  let music: { ctx: AudioContext; score: Score; timer: number } | null = null;
  let playing = false;
  const musicButton = controls.querySelector<HTMLButtonElement>('[data-music]');
  const musicLabel = controls.querySelector<HTMLElement>('[data-music-label]');

  function showSound() {
    controls!.dataset.playing = String(playing);
    if (musicLabel) musicLabel.textContent = playing ? 'Mute music' : 'Play music';
  }

  function play() {
    if (playing) return;
    if (!music) {
      const ctx = new AudioContext();
      const score = new Score(ctx);
      music = { ctx, score, timer: 0 };
    }
    playing = true;
    void music.ctx.resume();
    music.score.setScene(Math.max(0, current));
    music.score.setHeld(current === 2 && target.gate === 0);
    music.score.fadeTo(1, 2.5);
    const { ctx, score } = music;
    window.clearInterval(music.timer);
    score.schedule(ctx.currentTime + 1.5);
    music.timer = window.setInterval(() => score.schedule(ctx.currentTime + 1.5), 250);
    showSound();
  }

  function mute() {
    if (!music || !playing) return;
    playing = false;
    const { ctx, score, timer } = music;
    window.clearInterval(timer);
    score.fadeTo(0, 0.25);
    window.setTimeout(() => {
      if (!playing) void ctx.suspend();
    }, 500);
    showSound();
  }

  musicButton?.addEventListener('click', () => (playing ? mute() : play()));
  document.addEventListener('visibilitychange', () => {
    if (music && playing) void (document.hidden ? music.ctx.suspend() : music.ctx.resume());
    wake();
  });

  const pause = controls.querySelector<HTMLButtonElement>('[data-pause]');
  // Nothing moves under reduced motion, so there is nothing to pause.
  const syncPause = () => { if (pause) pause.hidden = reduce.matches; };
  syncPause();
  pause?.addEventListener('click', () => {
    userPaused = !userPaused;
    const label = userPaused ? 'Resume motion' : 'Pause motion';
    pause.dataset.paused = String(userPaused);
    pause.dataset.tip = label;
    pause.setAttribute('aria-label', label);
    wake();
  });

  // The agent-team gate.
  const gate = root.querySelector<HTMLButtonElement>('[data-gate]');
  const gateNote = root.querySelector<HTMLElement>('[data-gate-note]');
  gate?.addEventListener('click', () => {
    const open = target.gate === 0;
    target.gate = open ? 1 : 0;
    gate.textContent = open ? 'Hard stop' : 'Say yes';
    if (gateNote) gateNote.textContent = open ? 'You said yes. Actions go out.' : 'Held at the limit. Nothing goes out until you say yes.';
    music?.score.setHeld(!open);
    wake();
  });

  // The before and after switch on the cache result.
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[name="cache-run"]')];
  radios.forEach((radio) => radio.addEventListener('change', () => {
    if (radio.checked) target.hits = radio.value === 'after' ? HITS.after : HITS.before;
    wake();
  }));
  const chosen = radios.find((radio) => radio.checked);
  if (chosen) target.hits = chosen.value === 'after' ? HITS.after : HITS.before;

  // The audit legend lights one layer at a time.
  root.querySelectorAll<HTMLElement>('[data-layer]').forEach((item) => {
    const on = () => { frame.focus = Number(item.dataset.layer); wake(); };
    const off = () => { frame.focus = -1; wake(); };
    item.addEventListener('pointerenter', on);
    item.addEventListener('pointerleave', off);
    item.addEventListener('focus', on);
    item.addEventListener('blur', off);
  });

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    target.x = (event.clientX / width) * 2 - 1;
    target.y = 1 - (event.clientY / height) * 2;
    target.force = 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { target.force = 0; });
  window.addEventListener('touchmove', (event) => {
    target.x = (event.touches[0].clientX / width) * 2 - 1;
    target.y = 1 - (event.touches[0].clientY / height) * 2;
    target.force = 1;
  }, { passive: true });
  window.addEventListener('touchend', () => { target.force = 0; }, { passive: true });

  window.addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(() => { measure(); placeLabels(); }).observe(root);
  window.addEventListener('resize', () => { measure(); placeLabels(); syncIslandLabels(); });
  new MutationObserver(readColours).observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-home-style'] });
  document.getElementById('home-grid')?.addEventListener('load', readColours);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColours);
  reduce.addEventListener('change', () => { syncPause(); syncIslandLabels(); wake(); });
  if (desktop) {
    new MutationObserver(() => {
      if (covered()) mute();
      wake();
    }).observe(desktop, { attributes: true, attributeFilter: ['hidden'] });
  }
  onShellStateChange((changes) => {
    if (changes.motionPaused === undefined) return;
    shellPaused = changes.motionPaused;
    wake();
  });
  canvas.addEventListener('webglcontextlost', () => { renderer = null; root.dataset.field = 'text'; });

  if (renderer) root.dataset.field = 'live';
  if (reduce.matches) canvas.style.visibility = 'hidden';
  controls.hidden = false;
  measure();
  placeLabels();
  syncIslandLabels();
  readColours();
  showSound();

  // Prepare the rest between frames, so no scroll has to wait for a form.
  let warm = 1;
  const later = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 60));
  const prepare = () => {
    ensure(warm);
    warm += 1;
    if (warm < SHOTS.length) later(prepare);
  };
  later(prepare);
}
