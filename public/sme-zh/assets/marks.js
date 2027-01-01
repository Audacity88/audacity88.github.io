/* Maths marks on squared paper. Each picture is drawn once, off screen, then read back one square
   at a time: a filled square gets one mark. Marks travel between pictures on springs. */
(function (root) {
  "use strict";

  const INK = 1, RED = 2, BLUE = 3, LEFT = 4, RIGHT = 5, WATER = 6, PALE = 7;
  const GLYPHS = { [INK]: "0123456789", [RED]: "✓✓×", [BLUE]: "+=÷%", [LEFT]: "=", [RIGHT]: "=", [WATER]: "~≈−", [PALE]: "·+" };
  const COLOURS = { [INK]: "#17264d", [RED]: "#c8202f", [BLUE]: "#1f4fc4", [LEFT]: "#c8202f", [RIGHT]: "#c8202f", [WATER]: "#1f4fc4", [PALE]: "#17264d" };
  const FONT = '"Gill Sans", "Gill Sans MT", "Trebuchet MS", sans-serif';
  const code = (c) => `rgb(${c * 30},0,0)`;

  /* ---------- pictures, in a box `w` by `h` ---------- */
  const pen = (g, c, width) => { g.strokeStyle = code(c); g.fillStyle = code(c); if (width) g.lineWidth = width; };
  const line = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };

  /** Tower Bridge. The road is two leaves that turn about the towers. */
  function bridgeShape(w, h) {
    const u = Math.min(w / 2.1, h / 1.46), cx = w / 2, deck = h / 2 + u * 0.25; // Framed so the water always fits.
    return { u, cx, deck, pivot: 0.235 * u, leaf: 0.235 * u };
  }
  function bridge(g, w, h, shape = bridgeShape(w, h)) {
    const { u, cx, deck } = shape, pivot = 0.235 * u;
    const X = (x) => cx + x * u, Y = (y) => deck - y * u;
    for (const s of [-1, 1]) {
      pen(g, BLUE, u * 0.024);
      g.beginPath(); g.moveTo(X(s * 0.42), Y(0.6)); g.quadraticCurveTo(X(s * 0.62), Y(0.12), X(s * 0.9), Y(0.27)); g.stroke();
      pen(g, INK);
      g.fillRect(X(s * 0.325) - u * 0.09, Y(0.72), u * 0.18, u * 0.95);           // tower
      g.fillRect(X(s * 0.325) - u * 0.13, Y(-0.12), u * 0.26, u * 0.17);           // pier
      g.beginPath(); g.moveTo(X(s * 0.325) - u * 0.07, Y(0.72)); g.lineTo(X(s * 0.325), Y(0.95)); g.lineTo(X(s * 0.325) + u * 0.07, Y(0.72)); g.fill();
      for (const t of [-0.085, 0.085]) { g.beginPath(); g.moveTo(X(s * 0.325 + t) - u * 0.024, Y(0.72)); g.lineTo(X(s * 0.325 + t), Y(0.84)); g.lineTo(X(s * 0.325 + t) + u * 0.024, Y(0.72)); g.fill(); }
      g.fillRect(X(s * 0.92) - u * 0.045, Y(0.31), u * 0.09, u * 0.48);            // abutment
      g.clearRect(X(s * 0.325) - u * 0.035, Y(0.5), u * 0.07, u * 0.13);           // windows
      g.clearRect(X(s * 0.325) - u * 0.045, Y(0.2), u * 0.09, u * 0.17);
      pen(g, INK, u * 0.03);
      line(g, X(s * 0.39), Y(-0.015), X(s * 1.03), Y(-0.015));
    }
    pen(g, BLUE, u * 0.026);
    line(g, X(-0.24), Y(0.6), X(0.24), Y(0.6)); line(g, X(-0.24), Y(0.5), X(0.24), Y(0.5));
    pen(g, LEFT); g.fillRect(cx - pivot, Y(0.015), pivot, u * 0.05);
    pen(g, RIGHT); g.fillRect(cx, Y(0.015), pivot, u * 0.05);
    pen(g, WATER, u * 0.02);
    [-0.3, -0.36, -0.42].forEach((y, k) => { for (let x = -1.03 + k * 0.06; x < 1; x += 0.2) line(g, X(x), Y(y), X(Math.min(1.03, x + 0.13)), Y(y)); });
  }

  /** Two sheets that nearly agree. */
  function reports(g, w, h) {
    const s = Math.min(w / 2, h / 1.25), cx = w / 2, cy = h / 2;
    for (const side of [-1, 1]) {
      const x = cx + side * s * 0.5 - s * 0.34, y = cy - s * 0.5;
      pen(g, INK, s * 0.03); g.strokeRect(x, y, s * 0.68, s);
      for (let i = 0; i < 5; i += 1) {
        const odd = i === 2;
        pen(g, odd ? RED : side < 0 ? INK : BLUE, s * 0.05);
        if (!(odd && side > 0)) line(g, x + s * 0.1, y + s * (0.16 + i * 0.17), x + s * [0.54, 0.44, 0.58, 0.5, 0.38][i], y + s * (0.16 + i * 0.17));
      }
    }
    pen(g, RED, s * 0.035); g.beginPath(); g.ellipse(cx + s * 0.5, cy, s * 0.26, s * 0.085, 0, 0, 7); g.stroke();
  }

  /** A timetable with one gap, and a job on its way into it. */
  function cover(g, w, h) {
    const s = Math.min(w / 1.7, h / 1.2), x0 = w / 2 - s * 0.8, y0 = h / 2 - s * 0.5;
    const full = ["1011", "0110", "1101", "0101"];
    full.forEach((row, r) => [...row].forEach((on, c) => {
      const x = x0 + c * s * 0.41, y = y0 + r * s * 0.26;
      if (r === 1 && c === 2) { pen(g, RED, s * 0.025); g.strokeRect(x + s * 0.015, y + s * 0.015, s * 0.33, s * 0.17); return; }
      pen(g, on === "1" ? (r + c) % 2 ? BLUE : INK : PALE, s * 0.02);
      on === "1" ? g.fillRect(x, y, s * 0.36, s * 0.2) : g.strokeRect(x, y, s * 0.36, s * 0.2);
    }));
  }

  /** An envelope with a tick. */
  function notes(g, w, h) {
    const s = Math.min(w / 1.7, h / 1.15), cx = w / 2, cy = h / 2;
    pen(g, INK, s * 0.035); g.strokeRect(cx - s * 0.72, cy - s * 0.45, s * 1.44, s * 0.9);
    line(g, cx - s * 0.72, cy - s * 0.45, cx, cy + s * 0.1, cx + s * 0.72, cy - s * 0.45);
    pen(g, RED, s * 0.075); line(g, cx + s * 0.3, cy + s * 0.2, cx + s * 0.4, cy + s * 0.32, cx + s * 0.62, cy);
  }

  /** A key. */
  function support(g, w, h) {
    const s = Math.min(w / 1.8, h / 0.95), cx = w / 2, cy = h / 2;
    pen(g, INK, s * 0.1); g.beginPath(); g.arc(cx - s * 0.5, cy, s * 0.26, 0, 7); g.stroke();
    line(g, cx - s * 0.24, cy, cx + s * 0.76, cy);
    pen(g, RED, s * 0.09); line(g, cx + s * 0.7, cy, cx + s * 0.7, cy + s * 0.24); line(g, cx + s * 0.48, cy, cx + s * 0.48, cy + s * 0.18);
  }

  /** Eve's voice: bars that grow while she talks. */
  function voice(g, w, h) {
    const n = 27, gap = w / (n + 1);
    for (let i = 0; i < n; i += 1) {
      const d = Math.abs(i - (n - 1) / 2) / (n / 2);
      const tall = h * 0.86 * (1 - d * d) * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7)));
      pen(g, i % 3 === 0 ? RED : i % 3 === 1 ? INK : BLUE);
      g.fillRect(gap * (i + 0.72), h / 2 - tall / 2, gap * 0.56, Math.max(tall, h * 0.05));
    }
  }

  const symbol = (text, tint) => (g, w, h) => {
    let size = h * 1.05;
    g.font = `700 ${size}px ${FONT}`;
    size *= Math.min(1, (w * 0.86) / g.measureText(text).width);
    g.font = `700 ${size}px ${FONT}`;
    g.textAlign = "center";
    const m = g.measureText(text);
    pen(g, tint);
    g.fillText(text, w / 2, h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  };
  function tick(g, w, h) {
    const s = Math.min(w / 1.5, h);
    pen(g, RED, s * 0.15); g.lineCap = "round"; g.lineJoin = "round";
    line(g, w / 2 - s * 0.5, h / 2 + s * 0.04, w / 2 - s * 0.16, h / 2 + s * 0.35, w / 2 + s * 0.52, h / 2 - s * 0.36);
  }

  const PICTURES = { bridge, reports, cover, notes, support, voice, look: symbol("?", INK), one: symbol("1", RED), set: symbol("×3", INK), ongoing: symbol("∞", BLUE), beside: symbol("+", RED), tick };

  /* ---------- the engine ---------- */
  function start(canvas, options = {}) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const small = matchMedia("(max-width: 760px)").matches;
    const TOTAL = small ? options.small || 1000 : options.total || 1900;
    const TRAFFIC = 12;
    const slots = [...document.querySelectorAll("[data-marks]")];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const state = { open: 0, openTo: 0, talk: 0, talkTo: 0, paused: false };
    const P = Array.from({ length: TOTAL }, (_, i) => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: 0, vy: 0, hx: 0, hy: 0, tint: INK, glyph: "+",
      a: 0, show: 0, turn: Math.random() * 6.3, spin: 0, k: 34 + Math.random() * 60, seed: Math.random(), i,
    }));
    const pointer = { x: -999, y: -999, on: false };
    let fade = 1, dpr = 1, W = 1, H = 1, active = null, picture = "", rect = null, cell = 9, last = 0, time = 0, running = false, sprites = new Map();

    function sprite(glyph, tint, z) {
      const key = glyph + tint + z;
      let s = sprites.get(key);
      if (s) return s;
      s = document.createElement("canvas");
      const size = Math.ceil(cell * 2 * z * dpr);
      s.width = s.height = size;
      const g = s.getContext("2d");
      g.font = `700 ${cell * 1.42 * z * dpr}px ${FONT}`;
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = COLOURS[tint];
      g.fillText(glyph, size / 2, size / 2);
      sprites.set(key, s);
      return s;
    }

    function compose(name, box, calm) {
      picture = name;
      const w = box.width, h = box.height;
      const want = Math.max(small ? 6.2 : name === "bridge" ? 8.6 : 7.2, Math.sqrt((w * h * 0.34) / (TOTAL - TRAFFIC - 60)));
      if (Math.abs(want - cell) > 0.01) { cell = want; sprites = new Map(); }
      const cols = Math.floor(w / cell), rows = Math.floor(h / cell), fine = 5;
      const off = document.createElement("canvas");
      off.width = cols * fine; off.height = rows * fine;
      const g = off.getContext("2d", { willReadFrequently: true });
      g.scale((cols * fine) / w, (rows * fine) / h);
      PICTURES[name](g, w, h);
      const px = g.getImageData(0, 0, off.width, off.height).data;
      const points = [];
      for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) {
        // Majority vote in each square, so thin lines and edges both survive.
        const votes = {}; let n = 0;
        for (let y = 0; y < fine; y += 1) for (let x = 0; x < fine; x += 1) {
          const at = ((r * fine + y) * off.width + c * fine + x) * 4;
          if (px[at + 3] < 200) continue;
          const v = Math.round(px[at] / 30); votes[v] = (votes[v] || 0) + 1; n += 1;
        }
        if (n >= 8) points.push([(c + 0.5) * (w / cols), (r + 0.5) * (h / rows), +Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0]]);
      }
      for (let i = points.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [points[i], points[j]] = [points[j], points[i]]; }
      P.forEach((p, i) => {
        p.traffic = false; p.fixed = undefined;
        const lane = i - (TOTAL - TRAFFIC); // Last in the list, so they are drawn on top.
        if (name === "bridge" && lane >= 0) { p.traffic = true; p.lane = lane / TRAFFIC; p.place = lane; p.show = 1; p.tint = INK; p.glyph = "?"; return; }
        const q = points[i];
        if (q) {
          [p.hx, p.hy, p.tint] = q;
          const set = GLYPHS[p.tint] || "+";
          p.glyph = set[Math.floor(p.seed * set.length)];
          p.show = p.tint === PALE ? 0.45 : 1;
        } else { p.hx = Math.random() * w; p.hy = Math.random() * h; p.show = 0; }
        if (!calm) { p.vx += (Math.random() - 0.5) * 420; p.vy += (Math.random() - 0.6) * 420; p.spin += (Math.random() - 0.5) * 16; }
      });
    }

    function goal(p, box) {
      let x = p.hx, y = p.hy, turn = 0;
      if (picture === "bridge") {
        const b = bridgeShape(box.width, box.height);
        if (p.traffic) {
          // Questions queue at the left tower. When the road is down they cross and come out ticked.
          const lift = b.u * 0.04 + cell * 1.2, from = b.cx - b.u * 1.0, stop = b.cx - b.u * 0.4 - cell * 1.6, to = b.cx + b.u * 1.0;
          const t = (p.lane + time * 0.055) % 1;
          const queued = stop - (p.place % 6) * cell * 2.1;
          const crossing = from + (to - from) * t;
          x = state.open > 0.93 ? crossing : queued;
          y = b.deck - lift - (state.open > 0.93 ? 0 : Math.floor(p.place / 6) * cell * 2.1);
          p.glyph = x > b.cx ? "✓" : "?"; p.tint = x > b.cx ? RED : INK;
          if (state.open > 0.93 && (t < 0.03 || t > 0.97)) p.a = 0;
        } else if (p.tint === LEFT || p.tint === RIGHT) {
          const side = p.tint === LEFT ? -1 : 1, px = b.cx + side * b.pivot, ang = (1 - state.open) * 1.08 * side;
          const dx = x - px, dy = y - b.deck, c = Math.cos(ang), s = Math.sin(ang);
          x = px + dx * c - dy * s; y = b.deck + dx * s + dy * c; turn = ang;
        } else if (p.tint === WATER) { y += Math.sin(time * 1.5 + x * 0.03) * cell * 0.35; x += Math.sin(time * 0.5 + p.seed) * 3; }
      } else if (picture === "voice") {
        const mid = box.height / 2, beat = 0.16 + 0.05 * Math.sin(time * 1.6 + x * 0.02) + state.talk * (0.45 + 0.4 * Math.abs(Math.sin(time * 5.5 + x * 0.045)));
        y = mid + (y - mid) * beat;
      }
      return [box.left + x, box.top + y, turn];
    }

    function choose() {
      if (options.view) return slots.find((el) => el.offsetParent) || null;
      let best = null, near = Infinity;
      for (const el of slots) {
        if (!el.offsetParent) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < 40 || r.top > H - 40) continue;
        const d = Math.abs((r.top + r.bottom) / 2 - H / 2) - (el === active ? 60 : 0);
        if (d < near) { near = d; best = el; }
      }
      return best;
    }

    const still = () => reduce.matches || state.paused;
    const heroCanvas = canvas.id === "marks";
    let held = false;

    function frame(now) {
      const dt = Math.max(0, Math.min(0.034, (now - last) / 1000 || 0.016));
      last = now;
      const calm = still();
      const slot = choose();
      if (!slot) { ctx.clearRect(0, 0, canvas.width, canvas.height); active = null; rect = null; running = false; return; }
      const place = slot.getBoundingClientRect(), shape = bridgeShape(place.width, place.height);
      const view = options.view && options.view(shape, place); // Lets the page move and shrink the whole picture.
      const box = view ? { left: 0, top: 0, width: place.width, height: place.height } : place;
      const V = view ? { k: view.scale, x: view.x - shape.cx * view.scale, y: view.y - shape.deck * view.scale } : { k: 1, x: 0, y: 0 };
      fade = view && !calm ? fade + (view.alpha - fade) * (1 - Math.exp(-dt * 14)) : view ? view.alpha : 1;
      if (slot !== active || slot.dataset.marks !== picture || !rect || Math.abs(rect.width - box.width) > 1 || Math.abs(rect.height - box.height) > 1) {
        const moved = slot !== active || slot.dataset.marks !== picture;
        compose(slot.dataset.marks, box, calm || !moved);
      } else {
        // The picture scrolls with the page; only the marks' own movement is springy.
        const dy = box.top - rect.top, dx = box.left - rect.left;
        if (dx || dy) for (const p of P) { p.x += dx; p.y += dy; }
      }
      active = slot; rect = box;
      if (!calm) time += dt;
      const ease = (a, b, r) => (calm ? b : Math.abs(b - a) < 0.002 ? b : a + (b - a) * (1 - Math.exp(-dt * r)));
      state.open = ease(state.open, state.openTo, 2.6);
      state.talk = ease(state.talk, state.talkTo, 7);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const damp = Math.exp(-dt * 7.5), R = small ? 46 : 74;
      for (const p of P) {
        if (!p.show && p.a < 0.02) continue;
        const [tx, ty, turn] = goal(p, box);
        if (calm) { p.x = tx; p.y = ty; p.vx = p.vy = p.spin = 0; p.turn = turn; p.a = p.show; }
        else {
          if (pointer.on) {
            const dx = p.x - (pointer.x - V.x) / V.k, dy = p.y - (pointer.y - V.y) / V.k, d2 = dx * dx + dy * dy;
            if (d2 < R * R) { const d = Math.sqrt(d2) + 0.1, f = (1 - d / R) * 5200 * dt; p.vx += (dx / d) * f; p.vy += (dy / d) * f; p.spin += (p.seed - 0.5) * f * 0.12; }
          }
          p.vx = (p.vx + (tx - p.x) * p.k * dt) * damp; p.vy = (p.vy + (ty - p.y) * p.k * dt) * damp;
          p.x += p.vx * dt; p.y += p.vy * dt;
          p.spin = (p.spin + (turn - p.turn) * 40 * dt) * damp; p.turn += p.spin * dt;
          p.a += (p.show - p.a) * (1 - Math.exp(-dt * 6));
        }
        const s = sprite(p.glyph, p.tint, p.traffic ? 1.9 : 1), c = Math.cos(p.turn), n = Math.sin(p.turn), half = s.width / 2;
        ctx.globalAlpha = p.a * fade;
        ctx.setTransform(c * V.k, n * V.k, -n * V.k, c * V.k, (V.x + p.x * V.k) * dpr, (V.y + p.y * V.k) * dpr);
        ctx.drawImage(s, -half, -half);
      }
      ctx.globalAlpha = 1;
      if (calm || document.hidden || (view && view.alpha < 0.5 && fade < 0.01)) { running = false; return; }
      requestAnimationFrame(frame);
    }

    function wake() {
      if (running) return;
      running = true; last = performance.now();
      requestAnimationFrame(frame);
    }
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      sprites = new Map(); rect = null; wake();
    }
    function burst(x, y) {
      if (still()) return;
      for (const p of P) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) + 8, f = 90000 / (d + 60); p.vx += (dx / d) * f; p.vy += (dy / d) * f - 100; p.spin += (p.seed - 0.5) * 40; }
    }

    addEventListener("resize", resize);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = e.pointerType !== "touch"; }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { pointer.on = false; });
    document.addEventListener("visibilitychange", wake);
    reduce.addEventListener("change", wake);
    slots.forEach((el) => el.addEventListener("click", (e) => burst(e.clientX, e.clientY)));
    resize();

    const api = {
      show(el, name) { el.dataset.marks = name; wake(); },
      lower(on) {
        // Scroll-driven callers raise the hero bridge at the top. A click-hold keeps it down until that hold is released.
        if (heroCanvas && held && !on) { wake(); return; }
        state.openTo = on ? 1 : 0; wake();
      },
      hold(on) {
        if (!heroCanvas) return;
        held = !!on;
        if (held) { state.openTo = 1; wake(); }
      },
      talk(on) { state.talkTo = on ? 1 : 0; wake(); },
      pause(on) { state.paused = on; wake(); },
      wake,
      get reduced() { return reduce.matches; },
      get paused() { return state.paused; },
      get open() { return state.open; },
      get openTo() { return state.openTo; },
      get held() { return held; },
      get lowered() { return state.openTo >= 1 && state.open >= 0.998; },
      get raised() { return state.openTo <= 0 && state.open <= 0.002; },
    };
    if (heroCanvas) root.Marks.hero = api;
    return api;
  }

  root.Marks = { start, bridge, hero: null };
})(globalThis);
