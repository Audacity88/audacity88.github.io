// Runs the /universe/ tour: the desk opening, camera flights, input, and the panel beside the scene.
import { Engine, type Camera } from './engine';
import { Desk, blendShot, type Shot } from './desk';
import { Crt, type BootLine, type Phase } from './crt';
import { Galaxy } from './worlds';
import { Sound } from './audio';
import { CardPack } from './pack';
import { Relay, type Step } from './relay';
import type { PlayConfig, PlayRoom } from './play';
import { clamp, mix, mix3, smooth, type V3 } from './math';

interface Config extends PlayConfig {
  chapters: { id: string; name: string; items: string[] }[];
  roles: { id: string; to: string[] }[];
  cache: { before: number; after: number };
  pulls: string[];
  reviewTests: Record<string, number>;
  cabinets: string[];
  revision: Step[];
  boot: BootLine[];
}
// Redraw rates. Motion the visitor causes gets every frame; ambient drift does not need them.
const AMBIENT_FPS = 30;
const IDLE_FPS = 20;
const IDLE_AFTER = 40;
const MAX_PIXELS = 2_600_000;
/** The picture tube only needs to look alive; the zoom itself runs at full rate. */
const TUBE_FPS: Record<Phase, number> = { idle: 5, boot: 20, title: 12 };
const AUTO_BEAT = 1.6;
const AUTO_HOLD = 7.4;
const AUTO_RESUME = 9;

type Stage = 'desk' | 'dive' | 'tour';

const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)!;
const blend = (a: Camera, b: Camera, t: number): Camera => ({
  eye: mix3(a.eye, b.eye, t), target: mix3(a.target, b.target, t), fov: mix(a.fov, b.fov, t), shift: [mix(a.shift[0], b.shift[0], t), mix(a.shift[1], b.shift[1], t)],
});

export function startTour(config: Config, room: PlayRoom) {
  const root = document.documentElement;
  const canvas = $<HTMLCanvasElement>('#space');
  const engine = new Engine(canvas);
  const galaxy = new Galaxy(engine, config);
  const main = $('#main');
  const live = $('#live');
  const labels = $('#labels');
  const nextButton = $<HTMLButtonElement>('#next');
  const prevButton = $<HTMLButtonElement>('#prev');
  const startButton = $<HTMLButtonElement>('#start');
  const soundButton = $<HTMLButtonElement>('#sound');
  const cardsJump = $<HTMLButtonElement>('#cards-jump');
  const dots = [...document.querySelectorAll<HTMLButtonElement>('#dots button')];
  const sections = new Map(config.chapters.map((c) => [c.id, $(`#${c.id}`)]));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const small = window.innerWidth < 640;
  const crt = new Crt(config.boot, small);
  const desk = new Desk($('#desk'), crt, startButton);

  let still = motion.matches;
  let stage: Stage = 'desk';
  let phase: Phase = 'idle';
  let phaseAt = 0;
  let chapter = 0;
  const selected: Record<string, string | undefined> = Object.fromEntries(config.chapters.map((c) => [c.id, c.items[0]]));
  let time = 0;
  let last = 0;
  let quality = 1;
  let slowFrames = 0;
  let queued = false;
  let timer = 0;
  let interval = 0;
  let livelyUntil = 0;
  let lastInput = 0;
  let panel = main.getBoundingClientRect();
  let live3d = true;
  let camera: Camera | undefined;
  let flight: { from: Camera; start: number; length: number; lift: number } | undefined;
  let fade = 0;
  let shot = desk.shot('idle');
  let zoom: { from: Shot; start: number; length: number } | undefined;
  const orbit = { yaw: 0, pitch: 0 }, goal = { yaw: 0, pitch: 0 };
  let autoplay = false;
  let autoAt = 0;
  let heldUntil = 0;
  const now = () => performance.now() / 1000;
  const current = () => config.chapters[chapter];

  const sound = new Sound((s) => {
    const on = !s.muted;
    soundButton.setAttribute('aria-pressed', String(on));
    $('.sound-text', soundButton).textContent = on ? 'Sound on' : 'Muted';
    soundButton.title = `${on ? 'Mute' : 'Turn on'} music and sounds (M)`;
  });
  const pack = new CardPack($('#cards'), sound, () => still, () => updateNav());
  const relay = new Relay($('.relay'), config.revision, {
    sound,
    still: () => still,
    announce: (text) => { live.textContent = text; },
    route: (route) => {
      galaxy.route = route;
      selected.workshop = route?.[1] ?? 'captain';
      showSelection();
    },
  });

  // ---------- Labels that follow objects in the scene ----------
  const tags = galaxy.nodes.filter((n) => n.radius > 0).map((node) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.tabIndex = -1; // The panel lists the same choices for keyboard and screen-reader users.
    el.className = 'tag';
    el.dataset.chapter = node.chapter;
    const name = document.createElement('span');
    name.textContent = $(`[data-pick="${node.id}"]`, sections.get(node.chapter)!).dataset.short ?? '';
    el.append(name);
    el.addEventListener('click', () => { if (!dragged) pick(node.id); });
    labels.append(el);
    return { el, node };
  });
  function placeTags() {
    const w = window.innerWidth, h = window.innerHeight;
    const clear = (x: number, y: number) => y < panel.top - 14 || x > panel.right + 24;
    for (const { el, node } of tags) {
      const here = stage === 'tour' && node.chapter === current().id && (!flight || still);
      const p = here ? galaxy.screen(node.at) : undefined;
      const show = Boolean(p?.visible) && clear(p!.x * w, p!.y * h) && p!.y * h > 60 && !galaxy.hidden(node.at);
      el.classList.toggle('shown', show);
      el.classList.toggle('on', selected[node.chapter] === node.id);
      if (show) el.style.transform = `translate(${(p!.x * w).toFixed(1)}px, ${(p!.y * h).toFixed(1)}px)`;
    }
  }

  // ---------- Panel ----------
  function updateNav() {
    const cardsHere = current().id === 'cards';
    prevButton.disabled = chapter === 0;
    nextButton.hidden = cardsHere && pack.open;
    $('.next-text', nextButton).textContent = cardsHere ? 'Open the pack' : chapter === 0 ? 'Start the tour' : 'Next';
    root.classList.toggle('pack-open', cardsHere && pack.open);
    cardsJump.hidden = stage !== 'tour' || cardsHere;
    invalidate();
  }
  function pauseAuto(seconds = AUTO_RESUME) {
    heldUntil = Math.max(heldUntil, now() + seconds);
    autoAt = Math.max(autoAt, heldUntil);
  }
  function beginAuto() {
    if (still) return;
    autoplay = true;
    autoAt = now() + AUTO_BEAT;
    heldUntil = 0;
    invalidate(AUTO_BEAT + 0.4);
  }
  function tickAuto() {
    if (!autoplay || still || stage !== 'tour' || room.isOpen || flight || pack.open) return;
    if (now() < autoAt || now() < heldUntil) return;
    if (current().id === 'cards') {
      pack.tear();
      autoplay = false;
      return;
    }
    go(chapter + 1, { quiet: false, auto: true });
    autoAt = now() + AUTO_HOLD;
  }
  function openCards(open = true) {
    pauseAuto();
    const cards = config.chapters.findIndex((c) => c.id === 'cards');
    if (chapter !== cards || stage !== 'tour') go(cards);
    if (open) pack.tear();
  }
  function skipToPortfolio(href: string) {
    sound.hold();
    let frame = document.querySelector<HTMLIFrameElement>('#portfolio');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'portfolio';
      frame.title = 'Dan Gilles';
      document.body.append(frame);
    }
    frame.src = href;
    root.classList.add('at-portfolio');
    history.pushState({ tourScore: true }, '', href);
    soundButton.hidden = false;
  }
  function showSelection() {
    const c = current();
    const section = sections.get(c.id)!;
    section.querySelectorAll<HTMLElement>('[data-item]').forEach((el) => { el.hidden = el.dataset.item !== selected[c.id]; });
    section.querySelectorAll<HTMLElement>('[data-pick]').forEach((el) => {
      const on = el.dataset.pick === selected[c.id];
      el.setAttribute('aria-pressed', String(on));
      const row = el.parentElement!;
      if (on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' });
    });
    invalidate();
  }
  function pick(id: string, announce = true) {
    const c = current();
    relay.stop();
    pauseAuto();
    if (selected[c.id] === id) return;
    selected[c.id] = id;
    goal.yaw = goal.pitch = 0;
    sound.select(c.items.indexOf(id));
    showSelection();
    if (announce) live.textContent = $(`[data-item="${id}"] h3`, sections.get(c.id)!).textContent;
  }
  function step(by: number) {
    const { id, items } = current();
    if (items.length) pick(items[(items.indexOf(selected[id]!) + by + items.length) % items.length]);
  }

  function go(index: number, options: { quiet?: boolean; from?: Camera; auto?: boolean } = {}) {
    const target = clamp(index, 0, config.chapters.length - 1);
    if (target === chapter && stage === 'tour' && !options.from) return;
    const hadFocus = main.contains(document.activeElement) && !$('#nav').contains(document.activeElement);
    relay.stop();
    if (!options.auto) pauseAuto();
    chapter = target;
    const c = current();
    sections.forEach((el, id) => {
      el.hidden = id !== c.id;
      el.classList.toggle('arriving', id === c.id && !still);
    });
    dots.forEach((dot, i) => { if (i === chapter) dot.setAttribute('aria-current', 'step'); else dot.removeAttribute('aria-current'); });
    root.dataset.chapter = c.id;
    goal.yaw = goal.pitch = 0;
    if (c.id === 'cards') pack.enter(() => paintCards());
    showSelection();
    updateNav();
    history.replaceState(null, '', `#${c.id}`);
    const from = options.from ?? camera;
    if (from && !still) flight = { from, start: now(), length: options.from ? 3.2 : 2.5, lift: options.from ? 0 : 8 };
    else camera = undefined;
    if (!still) fade = Math.max(fade, 0.28);
    sound.scene(c.id);
    if (!options.quiet) sound.whoosh();
    live.textContent = `${chapter + 1} of ${config.chapters.length}: ${$('h1, h2', sections.get(c.id)!).textContent}`;
    if (hadFocus) $('h1, h2', sections.get(c.id)!).focus({ preventScroll: true });
    if (c.id === 'cards' && autoplay) autoAt = now() + AUTO_BEAT;
    invalidate();
  }
  function advance() {
    if (current().id === 'cards') { pauseAuto(); pack.tear(); }
    else if (chapter === 0 && !autoplay && !still) beginAuto();
    else go(chapter + 1);
  }

  // ---------- Desk opening ----------
  const setPhase = (value: Phase) => { phase = value; phaseAt = time; invalidate(); };
  function start() {
    if (stage !== 'desk') return;
    sound.unlock();
    if (phase === 'idle') {
      sound.scene('desk');
      sound.boot();
      if (still) { toTitle(); return; }
      zoom = { from: shot, start: now(), length: 2.1 };
      setPhase('boot');
      startButton.textContent = 'Skip the startup sequence';
    } else if (phase === 'boot') toTitle();
    else dive();
  }
  function toTitle() {
    setPhase('title');
    startButton.textContent = "Enter Dan's Universe";
    live.textContent = "Dan Gilles, Universe. Press Enter to begin.";
    sound.select();
  }
  function dive() {
    sound.whoosh();
    if (still) { arrive(); return; }
    stage = 'dive';
    zoom = { from: shot, start: now(), length: 1.05 };
    startButton.hidden = true;
    invalidate();
  }
  function arrive(index = 0) {
    stage = 'tour';
    desk.dispose();
    root.classList.remove('at-desk');
    startButton.hidden = true;
    cardsJump.hidden = false;
    resize();
    main.inert = false;
    $('#dots').inert = false;
    const far: Camera = { eye: [30, 120, 210], target: [0, 0, 0], fov: 0.62, shift: [0, 0] };
    chapter = -1;
    go(index, { from: still ? undefined : far, quiet: true });
    camera = still ? undefined : far;
  }

  function drawDesk() {
    if (stage === 'desk' && phase === 'boot' && time - phaseAt > crt.bootLength) toTitle();
    crt.draw(phase, time - phaseAt, still);
    shot = desk.shot(stage === 'dive' ? 'dive' : phase);
    if (zoom) {
      const t = clamp((now() - zoom.start) / zoom.length);
      shot = blendShot(zoom.from, shot, smooth(t));
      if (stage === 'dive') desk.fade(clamp((t - 0.45) / 0.4));
      if (t >= 1) {
        zoom = undefined;
        if (stage === 'dive') { fade = 1; arrive(); return; }
      }
    }
    desk.place(shot, phase === 'title' ? crt.button : { x: 0, y: 0, w: 1, h: 1 });
  }

  // ---------- Frame ----------
  function panelShare() {
    if (window.innerWidth >= 760) return 0;
    return clamp((window.innerHeight - panel.top) / window.innerHeight, 0.2, 0.62);
  }
  function wanted(aspect: number): Camera {
    const id = current().id;
    const drift = still || grab ? { yaw: 0, pitch: 0 } : { yaw: Math.sin(time * 0.11) * 0.07, pitch: Math.sin(time * 0.08) * 0.025 };
    return galaxy.view(id, aspect, galaxy.node(id, selected[id]), { yaw: orbit.yaw + drift.yaw, pitch: orbit.pitch + drift.pitch }, panelShare());
  }
  function draw(dt: number) {
    if (stage !== 'tour') { drawDesk(); return; }
    engine.time = time;
    const aspect = engine.width / engine.height;
    galaxy.update(time, dt, current().id, selected[current().id], still);
    const k = still ? 1 : 1 - Math.exp(-dt * 6);
    orbit.yaw += (goal.yaw - orbit.yaw) * k;
    orbit.pitch += (goal.pitch - orbit.pitch) * k;
    const want = wanted(aspect);
    if (!camera || still) camera = want;
    else if (flight) {
      const t = clamp((now() - flight.start) / flight.length);
      camera = blend(flight.from, want, smooth(t));
      // Rise over the orbital plane mid-flight so the route never crosses the sun.
      camera.eye = [camera.eye[0], camera.eye[1] + Math.sin(Math.PI * smooth(t)) * flight.lift, camera.eye[2]] as V3;
      if (t >= 1) flight = undefined;
    } else camera = blend(camera, want, 1 - Math.exp(-dt * 4.2));
    fade = still ? 0 : Math.max(0, fade - dt * 1.5);
    engine.begin(camera);
    galaxy.draw(current().id, selected[current().id], still);
    engine.finish(fade);
    placeTags();
  }
  /** Photograph each world for the finale cards. */
  function paintCards() {
    if (!live3d) return;
    const keep = { w: window.innerWidth, h: window.innerHeight, dpr: engine.dpr };
    engine.resize(520, 400, 1);
    for (const [world, art] of pack.art) {
      const node = world === 'consulting' ? undefined : galaxy.node(world, config.chapters.find((c) => c.id === world)?.items[0]);
      galaxy.update(time, 0, world, node?.id, true);
      const view = galaxy.view(world, 1.3, undefined, { yaw: 0, pitch: 0 }, 0);
      view.shift = [0, 0];
      // The panel layout reserves space for copy; the cards do not need it.
      view.eye = mix3(view.target, view.eye, world === 'launch' ? 0.62 : world === 'workshop' ? 0.86 : 0.72);
      engine.begin(view);
      galaxy.draw(world, node?.id, true);
      engine.finish(0);
      art.getContext('2d')!.drawImage(canvas, 0, 0, art.width, art.height);
    }
    engine.resize(keep.w, keep.h, keep.dpr);
    draw(0);
  }

  // ---------- Pacing ----------
  /** Something changed: measure the panel, draw soon, and stay at full rate while things settle. */
  function invalidate(seconds = 1.2) {
    panel = main.getBoundingClientRect();
    livelyUntil = Math.max(livelyUntil, now() + seconds);
    window.clearTimeout(timer);
    request();
  }
  function request() {
    if (queued || !live3d) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  /** Frames per second wanted right now; 0 means wait for the next change. */
  function rate() {
    // A demo covers the scene, so nothing behind it needs to move.
    if (document.hidden || room.isOpen) return 0;
    if (stage !== 'tour') return zoom ? 60 : still ? 0 : TUBE_FPS[phase];
    if (flight || now() < livelyUntil || (autoplay && !still)) return 60;
    if (still) return 0;
    // Once the cards are out they cover the scene, so the backdrop holds its last frame.
    if (stage === 'tour' && current().id === 'cards' && pack.open) return 0;
    if (!document.hasFocus() || now() - lastInput > IDLE_AFTER) return IDLE_FPS;
    return AMBIENT_FPS;
  }
  function frame(ms: number) {
    queued = false;
    if (!live3d || document.hidden) return;
    const t = ms / 1000;
    const gap = t - last;
    last = t;
    const dt = Math.min(0.07, Math.max(0, gap));
    if (!still) {
      time += dt;
      // Step the resolution down on machines that cannot keep up at full rate.
      slowFrames = stage === 'tour' && interval === 0 && gap > 0.026 && gap < 0.5 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
      if (slowFrames > 45 && quality > 0.5) { quality *= 0.8; slowFrames = 0; resize(); }
    }
    draw(still ? 0.06 : dt);
    tickAuto();
    const fps = still ? 0 : rate();
    if (!fps) return;
    if (fps >= 60) { interval = 0; request(); }
    // Sleep between ambient frames instead of waking for each display refresh.
    else { interval = 1000 / fps; timer = window.setTimeout(request, interval - 10); }
  }
  function resize() {
    // The renderer stays at its smallest size until the tour needs it.
    if (stage !== 'tour') { invalidate(); return; }
    // Text is ordinary HTML and stays sharp; only the dithered scene is capped on dense displays.
    const area = window.innerWidth * window.innerHeight;
    engine.resize(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / area)) * quality);
    if (still) camera = undefined;
    invalidate();
  }

  // ---------- Input ----------
  const interactive = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest('a, button, input, textarea, select, summary, .card'));
  window.addEventListener('keydown', (event) => {
    if (room.isOpen || (event.target instanceof HTMLElement && event.target.matches('input, textarea, select'))) return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
    if (['Tab', 'Shift', 'Escape', 'CapsLock'].includes(event.key) || /^F\d/.test(event.key)) return;
    const activates = event.key === 'Enter' || event.key === ' ';
    if (activates && interactive(event.target)) return;
    if (root.classList.contains('at-portfolio')) return;
    if (stage !== 'tour') { event.preventDefault(); start(); return; }
    pauseAuto();
    if (event.key === 'ArrowRight' || activates) advance();
    else if (event.key === 'ArrowLeft') go(chapter - 1);
    else if (event.key === 'ArrowDown') step(1);
    else if (event.key === 'ArrowUp') step(-1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') openCards(false);
    else if (event.key.toLowerCase() === 'm') sound.setMuted(!sound.muted);
    else return;
    event.preventDefault();
    sound.unlock();
  });
  // A click anywhere counts as "any key", including on the lamp.
  $('#desk').addEventListener('click', start);
  startButton.addEventListener('click', start);
  soundButton.addEventListener('click', () => {
    // Before anything plays, the first press on an "on" control turns sound off, as labelled.
    sound.setMuted(!sound.muted);
    if (!sound.muted) sound.scene(stage === 'tour' ? current().id : 'desk');
  });
  nextButton.addEventListener('click', () => { sound.unlock(); advance(); });
  prevButton.addEventListener('click', () => { sound.unlock(); go(chapter - 1); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { sound.unlock(); go(i); }));
  cardsJump.addEventListener('click', () => { sound.unlock(); openCards(true); });
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-keep-score]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    skipToPortfolio(link.href);
  });
  window.addEventListener('popstate', () => {
    if (!root.classList.contains('at-portfolio')) return;
    root.classList.remove('at-portfolio');
    document.querySelector('#portfolio')?.remove();
  });
  main.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-pick]');
    if (button) pick(button.dataset.pick!, false);
    if (button || (event.target as Element).closest('[data-play]')) sound.unlock();
  });

  let grab: { x: number; y: number; yaw: number; pitch: number } | undefined;
  let dragged = false;
  canvas.addEventListener('pointerdown', (event) => {
    dragged = false;
    if (stage !== 'tour') return;
    sound.unlock();
    pauseAuto();
    grab = { x: event.clientX, y: event.clientY, yaw: goal.yaw, pitch: goal.pitch };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (stage === 'tour' && !grab) {
      canvas.classList.toggle('over-stop', Boolean(galaxy.stopAt(event.clientX, event.clientY, window.innerWidth, window.innerHeight)) || current().id === 'cards');
    }
    if (!grab) return;
    const dx = event.clientX - grab.x, dy = event.clientY - grab.y;
    if (Math.hypot(dx, dy) > 6) dragged = true;
    if (!dragged) return;
    pauseAuto();
    goal.yaw = grab.yaw - dx * 0.006;
    goal.pitch = clamp(grab.pitch + dy * 0.005, -0.9, 0.9);
    invalidate();
  });
  canvas.addEventListener('pointerup', (event) => {
    if (grab && !dragged && stage === 'tour') {
      // Tapping near an object selects it, even when its label is hidden.
      let best: string | undefined, distance = 52;
      for (const n of galaxy.nodes) {
        if (n.chapter !== current().id || n.radius === 0 || galaxy.hidden(n.at)) continue;
        const p = galaxy.screen(n.at);
        const d = p.visible ? Math.hypot(p.x * window.innerWidth - event.clientX, p.y * window.innerHeight - event.clientY) : Infinity;
        if (d < distance) { distance = d; best = n.id; }
      }
      if (best) pick(best);
      else {
        const stop = galaxy.stopAt(event.clientX, event.clientY, window.innerWidth, window.innerHeight);
        if (stop === 'cards') openCards(true);
        else if (stop && stop !== current().id) go(config.chapters.findIndex((c) => c.id === stop));
        else if (current().id === 'cards') openCards(true);
      }
    }
    grab = undefined;
    window.setTimeout(() => { dragged = false; });
  });
  canvas.addEventListener('pointercancel', () => { grab = undefined; });

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => invalidate());
  window.addEventListener('focus', () => invalidate(0.1));
  for (const type of ['pointerdown', 'pointermove', 'keydown'] as const) {
    window.addEventListener(type, () => {
      const wasIdle = now() - lastInput > IDLE_AFTER;
      lastInput = now();
      if (wasIdle) invalidate(0.1);
    }, { passive: true });
  }
  motion.addEventListener('change', () => { still = motion.matches; flight = undefined; fade = 0; if (still) autoplay = false; invalidate(); });
  /** Follow #chapter and #play-<demo> links. Returns false when the address names neither. */
  function follow() {
    const demo = config.homes[location.hash.replace('#play-', '')];
    const i = config.chapters.findIndex((c) => (demo ? c.id === demo.chapter : `#${c.id}` === location.hash));
    if (i < 0) return false;
    const id = location.hash.slice(6);
    if (demo) selected[demo.chapter] = demo.item;
    if (stage !== 'tour') arrive(i);
    else if (i === chapter) showSelection();
    else go(i);
    if (demo) void room.open(id);
    return true;
  }
  window.addEventListener('hashchange', follow);
  room.connect({
    tick: () => sound.tick(), chime: () => sound.chime(), select: (i) => sound.select(i),
    changed: () => { if (room.isOpen) pauseAuto(); invalidate(room.isOpen ? 0 : 0.3); },
  });
  canvas.addEventListener('webglcontextlost', (event) => {
    // Fall back to the readable page rather than a black screen.
    event.preventDefault();
    live3d = false;
    showPage();
  });

  // ---------- Begin ----------
  root.classList.add('ready');
  sound.refresh();
  resize();
  if (!follow()) {
    root.classList.add('at-desk');
    main.inert = true;
    $('#dots').inert = true;
    sections.forEach((el) => { el.hidden = true; });
    startButton.hidden = false;
  }
  last = lastInput = now();
  invalidate();

  function showPage() {
    sound.setMuted(true);
    root.classList.remove('tour', 'at-desk', 'ready');
    root.classList.add('no-3d');
    main.inert = false;
    $('#start').hidden = true;
    main.querySelectorAll<HTMLElement>('.chapter, .item').forEach((el) => { el.hidden = false; });
  }
}
