/* The big Tower Bridge at the top, and the small company it turns into.
   marks.js draws the large bridge. On scroll it shrinks into the stage, its marks re-form as an office
   in cross-section, and Dan goes from department to department. Scroll position picks the scene, so
   scrolling back rewinds it. */
(function () {
  "use strict";

  const INK = 1, BLUE = 3, LEFT = 4, RIGHT = 5, WATER = 6, PALE = 7, RED = 2;
  const GLYPHS = { [INK]: "0123456789", [RED]: "×+", [BLUE]: "+=÷%", [LEFT]: "=", [RIGHT]: "=", [WATER]: "~≈−", [PALE]: "·+" };
  const C = { ink: "#17264d", red: "#c8202f", blue: "#1f4fc4", soft: "#46527a", pale: "#9aa8c8", sheet: "#fff" };
  const COLOURS = { [INK]: C.ink, [RED]: C.red, [BLUE]: C.blue, [LEFT]: C.red, [RIGHT]: C.red, [WATER]: C.blue, [PALE]: C.ink };
  const FONT = '"Gill Sans", "Gill Sans MT", "Trebuchet MS", sans-serif';
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false;
  const hush = () => reduce.matches || paused;

  /* ---------- the building, in units of one storey ---------- */
  const STOREY = 0.262, ROOM = 0.43 / STOREY, SHAFT = 0.14 / STOREY, WIDE = 1 / STOREY, LIFT = ROOM + SHAFT / 2;
  const PERSON = 0.56, DESK = 0.2, SEAT = 0.14, TALL = 4.62;
  const ROOMS = {
    entrance: { level: 0, x: 0, w: ROOM, name: "Entrance" },
    front: { level: 0, x: ROOM + SHAFT, w: ROOM, name: "Front desk" },
    ops: { level: 1, x: 0, w: ROOM, name: "Operations" },
    sched: { level: 1, x: ROOM + SHAFT, w: ROOM, name: "Scheduling" },
    accounts: { level: 2, x: 0, w: ROOM, name: "Accounts" },
    reports: { level: 2, x: ROOM + SHAFT, w: ROOM, name: "Reports" },
    team: { level: 3, x: 0, w: WIDE, name: "Team room" },
  };

  function frame(w, h, crop) {
    const U = crop ? w * 0.94 : Math.min(w * 0.94, h / (STOREY * (TALL + 0.1))), F = U * STOREY;
    const H = crop ? F * (TALL + 0.1) : h, left = (w - U) / 2, base = H / 2 + (F * TALL) / 2 - F * 0.14;
    const u = Math.min(w / 2.1, h / 1.46) * (crop === null ? 0.66 : 1);
    return { w, h, H, U, F, left, base, u, cx: w / 2, deck: h / 2 + u * 0.25, X: (x) => left + x * F, Y: (level, y) => base - (level + y) * F };
  }

  /* Walls and floors, one mark at a time. */
  function shell(f, cell) {
    const out = [], put = (x, y, tint, a = 1) => out.push({ x, y, tint, a });
    const across = (x0, x1, y, tint, a) => { const n = Math.max(1, Math.round((x1 - x0) / cell)); for (let i = 0; i <= n; i += 1) put(mix(x0, x1, i / n), y, tint, a); };
    const up = (x, y0, y1, tint, a) => { const n = Math.max(1, Math.round((y0 - y1) / (cell * 1.12))); for (let i = 0; i <= n; i += 1) put(x, mix(y0, y1, i / n), tint, a); };
    const L = f.X(0), R = f.X(WIDE), top = f.Y(4, 0);
    for (let k = 0; k <= 4; k += 1) across(L, R, f.Y(k, 0) + cell * 0.55, INK);
    for (const [x, s] of [[L, -1], [R, 1]]) for (const c of [0, 1]) up(x + s * c * cell, s < 0 ? f.Y(0, 0.62) : f.Y(0, 0), top, INK);
    for (let k = 0; k < 3; k += 1) for (const x of [ROOM, ROOM + SHAFT]) up(f.X(x), f.Y(k, 0.98), f.Y(k, 0.68), PALE, 0.55);
    across(L - cell * 2, R + cell * 2, top - cell * 1.1, BLUE); across(L - cell, R + cell, top - cell * 2.2, BLUE);
    for (const x of [0.35, WIDE - 0.35]) { for (const c of [-1, 0, 1]) up(f.X(x) + c * cell, top - cell * 3.3, top - f.F * 0.3, INK); across(f.X(x) - cell * 1.4, f.X(x) + cell * 1.4, top - f.F * 0.3 - cell * 1.1, RED); }
    across(f.X(LIFT - 0.3), f.X(LIFT + 0.3), top - f.F * 0.2, INK); up(f.X(LIFT - 0.3), top - cell * 3, top - f.F * 0.2, INK); up(f.X(LIFT + 0.3), top - cell * 3, top - f.F * 0.2, INK);
    across(2, f.w - 2, f.Y(0, 0) + cell * 1.9, WATER, 0.55);
    return out;
  }

  /* ---------- people ---------- */
  const THIGH = 0.225, SHIN = 0.225, TORSO = 0.3, UPPER = 0.15, FORE = 0.15;
  const DAN = { top: C.blue, legs: C.ink, hair: "#4a2c1a", skin: "#e9b48f", beard: "#9a4a1e", bag: C.red };
  const LOOKS = [
    { top: "#e39a2d", legs: "#46527a", hair: "#17264d", skin: "#8a5636", bun: true },
    { top: "#7f8fb5", legs: "#17264d", hair: "#6b4a2f", skin: "#efc3a0" },
    { top: "#4f9c84", legs: "#46527a", hair: "#2a1d18", skin: "#b97a52", bun: true },
    { top: "#d98a7c", legs: "#17264d", hair: "#b9b3a6", skin: "#efc3a0" },
  ];
  const REST = { lean: 0, nod: 0, nearLegT: 0.05, nearLegS: -0.02, farLegT: -0.05, farLegS: -0.06, nearU: 0.05, nearF: 0.2, farU: -0.05, farF: 0.15 };
  const SIT = { ...REST, lean: 0.08, nearLegT: 1.45, nearLegS: 0.05, farLegT: 1.38, farLegS: -0.1 };
  const legDrop = (p, l) => Math.cos(p[l + "T"]) * THIGH + Math.cos(p[l + "S"]) * SHIN;

  /* Bends an arm so its hand lands on a point, in body heights, facing right. */
  function aim(pose, arm, tx, ty) {
    const hip = Math.max(legDrop(pose, "nearLeg"), legDrop(pose, "farLeg"));
    const dx = tx - Math.sin(pose.lean) * TORSO * 0.9, dy = hip + Math.cos(pose.lean) * TORSO * 0.9 - ty;
    const d = clamp(Math.hypot(dx, dy), 0.05, UPPER + FORE - 0.002), turn = Math.atan2(dx, dy);
    const a = Math.acos(clamp((UPPER ** 2 + d * d - FORE ** 2) / (2 * UPPER * d), -1, 1)), b = Math.acos(clamp((FORE ** 2 + d * d - UPPER ** 2) / (2 * FORE * d), -1, 1));
    return { ...pose, [arm + "U"]: turn - a, [arm + "F"]: turn + b };
  }

  function walk(p, phase, amount) {
    if (amount < 0.01) return p;
    const s = Math.sin(phase), c = Math.cos(phase), swing = 0.5, out = {};
    const w = {
      lean: 0.06, nod: 0, nearLegT: s * swing, farLegT: -s * swing,
      nearLegS: s * swing - 0.12 - Math.max(0, c) * 0.75, farLegS: -s * swing - 0.12 - Math.max(0, -c) * 0.75,
      nearU: -s * 0.5, nearF: -s * 0.5 + 0.35, farU: s * 0.5, farF: s * 0.5 + 0.35,
    };
    for (const k in p) out[k] = mix(p[k], w[k], amount);
    return out;
  }

  function person(g, look, x, y, s, flip, p, alpha) {
    if (alpha < 0.02) return;
    const at = (bx, by) => [x + bx * s * flip, y - by * s];
    const hip = Math.max(legDrop(p, "nearLeg"), legDrop(p, "farLeg")) + 0.02;
    const ux = Math.sin(p.lean), uy = Math.cos(p.lean), sh = [ux * TORSO * 0.88, hip + uy * TORSO * 0.88];
    const limb = (from, a, la, b, lb, width, c1, c2) => {
      const mid = [from[0] + Math.sin(a) * la, from[1] - Math.cos(a) * la], end = [mid[0] + Math.sin(b) * lb, mid[1] - Math.cos(b) * lb];
      g.lineWidth = width * s; g.strokeStyle = c1; g.beginPath(); g.moveTo(...at(...from)); g.lineTo(...at(...mid)); g.lineTo(...at(...end)); g.stroke();
      if (c2) { g.fillStyle = c2; g.beginPath(); g.arc(...at(...end), width * s * 0.56, 0, TAU); g.fill(); }
      return end;
    };
    const foot = (e) => { g.lineWidth = 0.06 * s; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(...at(e[0], e[1] + 0.005)); g.lineTo(...at(e[0] + 0.06, e[1] + 0.005)); g.stroke(); };
    g.save(); g.globalAlpha = alpha; g.lineCap = g.lineJoin = "round";
    limb(sh, p.farU, UPPER, p.farF, FORE, 0.062, look.top, look.skin);
    foot(limb([0, hip], p.farLegT, THIGH, p.farLegS, SHIN, 0.078, look.legs));
    foot(limb([0, hip], p.nearLegT, THIGH, p.nearLegS, SHIN, 0.084, look.legs));
    g.lineWidth = 0.18 * s; g.strokeStyle = look.top; g.beginPath(); g.moveTo(...at(ux * 0.06, hip + 0.05)); g.lineTo(...at(ux * 0.22, hip + 0.2)); g.stroke();
    if (look.bag) {
      g.lineWidth = 0.026 * s; g.strokeStyle = look.bag; g.beginPath(); g.moveTo(...at(sh[0] + 0.05, sh[1] + 0.01)); g.lineTo(...at(-0.09, hip + 0.03)); g.stroke();
      const [bx, by] = at(-0.1, hip + 0.02); g.fillStyle = look.bag; g.fillRect(bx - 0.065 * s, by - 0.05 * s, 0.13 * s, 0.11 * s);
    }
    const t = p.lean + p.nod, hx = ux * TORSO + Math.sin(t) * 0.14, hy = hip + uy * TORSO + Math.cos(t) * 0.14, r = 0.122 * s;
    const disc = (ox, oy, rad, c, a0 = 0, a1 = TAU) => { const [px, py] = at(hx + ox, hy + oy); g.fillStyle = c; g.beginPath(); g.arc(px, py, rad, a0, a1); g.fill(); };
    if (look.bun) disc(-0.12, 0.07, r * 0.48, look.hair);
    disc(-0.008, 0.016, r * 1.04, look.hair); disc(0.02, -0.022, r * 0.86, look.skin);
    if (look.beard) disc(0.02, -0.022, r * 0.9, look.beard, 0.06 * Math.PI, 0.94 * Math.PI);
    disc(0.062, 0.002, Math.max(0.7, r * 0.13), C.ink);
    limb(sh, p.nearU, UPPER, p.nearF, FORE, 0.066, look.top, look.skin);
    g.restore();
  }

  /* ---------- the story ---------- */
  const pose = (x, face, base, reach) => (reach || []).reduce((p, [arm, tx, ty]) => aim(p, arm, ((tx - x) * face) / PERSON, ty / PERSON), { ...REST, ...base });
  const stand = (room, x, face, base, reach) => ({ room, x, face, pose: pose(x, face, base, reach) });
  const SCENES = {
    bridge: { say: "Over the bridge, to the client’s office.", dan: { ...stand("entrance", -0.12, 1), show: 0 } },
    cross: { say: "Dan arrives at the client’s office.", dan: stand("entrance", 0.72, 1) },
    choose: { say: "Team room: the client chooses the agent platform.", dan: stand("team", 2.42, 1, { nod: -0.08 }, [["near", 2.6, 0.5]]) },
    audit: { say: "Front desk: sit with the person who does the job.", dan: stand("front", 0.55, 1, { ...SIT, nod: 0.06 }, [["near", 0.72, 0.22], ["far", 0.7, 0.24]]) },
    map: { say: "Operations: map each person’s tools and jobs.", dan: stand("ops", 1.1, -1, { nod: -0.06 }, [["near", 0.94, 0.5]]) },
    build: { say: "Scheduling: connect the tools they already use.", dan: stand("sched", 0.55, 1, { lean: 0.14, nod: 0.05 }, [["near", 0.74, 0.25], ["far", 0.72, 0.28]]) },
    gate: { say: "Accounts: anything external waits for a person.", dan: stand("accounts", 1.36, -1, { nod: 0.04 }) },
    pilot: { say: "Reports: run it beside the old way, and compare.", dan: stand("reports", 0.4, 1, { nod: -0.05 }, [["near", 0.56, 0.5]]) },
    handover: { say: "Team room: hand over the runbook.", dan: stand("team", 0.98, 1, { nod: 0.06 }, [["near", 1.13, 0.33], ["far", 1.12, 0.36]]) },
    home: { say: "The client keeps the runbook. One short check follows.", dan: stand("entrance", 0.42, -1, { nearU: 2.5, nearF: 2.9 }) },
  };
  const ORDER = Object.keys(SCENES), rank = (n) => ORDER.indexOf(n);

  /* The same office for each offer: where Dan goes, and which other rooms light up a little. */
  const OFFERS = {
    starter: { like: "audit", say: "Starter sprint: a short audit, then a first agent." },
    month: { like: "map", also: ["sched", "reports", "team"], say: "One-month sprint: map, build, pilot, hand over." },
    care: { like: "pilot", also: ["sched"], say: "Care and improvement: a monthly check-in." },
  };
  for (const o of Object.values(OFFERS)) { o.dan = SCENES[o.like].dan; o.rank = rank(o.like); }
  const picks = [...document.querySelectorAll("[data-plan]")].filter((b) => OFFERS[b.dataset.plan]);
  const picked = () => (picks.find((b) => b.getAttribute("aria-selected") === "true") || picks[0])?.dataset.plan;
  let offer = picked();
  const known = (n) => (n === "plan" ? !!offer : !!SCENES[n]);
  const sceneOf = (n) => (n === "plan" ? OFFERS[offer] : SCENES[n]);
  const lights = (s, n) => (s.lights ? s.lights[n] : (s.rank ?? ORDER.findIndex((k) => SCENES[k] === s)) >= rank(n) ? 1 : 0);
  const warmth = (s, r) => (s.warmth ? s.warmth[r] : s.dan.room === r ? 1 : s.also?.includes(r) ? 0.5 : 0);
  const spot = (d) => d.at || { x: ROOMS[d.room].x + d.x, y: ROOMS[d.room].level };

  /* Where Dan is between two scenes: along the floor, up or down in the lift, along the floor. */
  function journey(a, b, t) {
    const { x: ax, y: la } = spot(a), { x: bx, y: lb } = spot(b);
    const legs = la === lb ? [[ax, la, bx, lb]] : [[ax, la, LIFT, la], [LIFT, la, LIFT, lb], [LIFT, lb, bx, lb]];
    const size = legs.map(([x0, y0, x1, y1]) => Math.abs(x1 - x0) + Math.abs(y1 - y0) * 0.9), total = size.reduce((s, v) => s + v, 0);
    if (total < 0.001) return { x: ax, y: la, lift: la, dir: 0, ride: 0, gone: 0, total: 0 };
    let d = t * total, i = 0, gone = 0;
    while (i < legs.length - 1 && d > size[i]) { d -= size[i]; if (i !== 1) gone += size[i]; i += 1; }
    const k = clamp(d / (size[i] || 1)), [x0, y0, x1, y1] = legs[i], ride = legs.length > 1 && i === 1;
    return { x: mix(x0, x1, k), y: mix(y0, y1, k), lift: ride ? mix(y0, y1, k) : i ? lb : la, dir: ride ? 0 : Math.sign(x1 - x0), ride, gone: gone + (ride ? 0 : d), total };
  }

  /* ---------- the rooms ---------- */
  function decorate(g, f, s) {
    const { time, calm, lit, heat, show } = s, F = f.F, thin = Math.max(1, F * 0.014);
    const small = F < 84;
    const room = (name, draw) => {
      const r = ROOMS[name], X = (x) => f.X(r.x + x), Y = (y) => f.Y(r.level, y), hot = heat(name);
      const box = (x, y, w, h, fill, stroke = C.ink) => { g.beginPath(); g.rect(X(x), Y(y + h), w * F, h * F); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } };
      const line = (c, ...p) => { g.strokeStyle = c; g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); for (let i = 2; i < p.length; i += 2) g.lineTo(X(p[i]), Y(p[i + 1])); g.stroke(); };
      const text = (t, x, y, c, size, a = 1, align = "center") => { g.save(); g.globalAlpha *= a; g.font = `600 ${size * F}px ${FONT}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = c; g.fillText(t, X(x), Y(y)); g.restore(); };
      const desk = (x0, x1) => { box(x0, DESK - 0.025, x1 - x0, 0.03, C.ink, null); line(C.ink, x0 + 0.04, DESK - 0.02, x0 + 0.04, 0); line(C.ink, x1 - 0.04, DESK - 0.02, x1 - 0.04, 0); };
      const chair = (x, face) => { line(C.soft, x - face * 0.08, SEAT + 0.19, x - face * 0.07, SEAT - 0.02, x + face * 0.07, SEAT - 0.02); line(C.soft, x, SEAT - 0.02, x, 0.02); line(C.soft, x - 0.06, 0.01, x + 0.06, 0.01); };
      const screen = (x, on) => { line(C.ink, x, DESK, x, DESK + 0.06); box(x - 0.095, DESK + 0.05, 0.19, 0.14, mixed(on)); text("✓", x, DESK + 0.118, "#fff", 0.13, on); };
      const worker = (i, x, face, base, reach, busy) => {
        const wave = calm ? 0 : Math.sin(time * 2.2 + i * 1.9), typing = calm ? 0 : Math.sin(time * 9 + i * 2) * clamp(Math.sin(time * 0.7 + i) * 3 + 1);
        const p = pose(x, face, { ...base, nod: (base.nod || 0) + wave * 0.02 }, (reach || []).map(([a, tx, ty], k) => [a, tx, ty + (busy ? typing * (k ? -1 : 1) * 0.007 : 0)]));
        person(g, LOOKS[i % LOOKS.length], X(x), Y(0), PERSON * F, face, p, show);
      };
      g.globalAlpha = show; g.lineWidth = thin;
      box(0, 0, r.w, 1, `rgba(255,255,255,${mix(0.42, 0.96, hot).toFixed(3)})`, null);
      text(r.name, 0.07, 0.86, hot > 0.5 ? C.ink : C.soft, small ? 0.135 : 0.115, 1, "left");
      draw({ X, Y, box, line, text, desk, chair, screen, worker });
      g.globalAlpha = 1;
    };
    const mixed = (on) => (on > 0.5 ? C.blue : "#eaf1fb");
    const fade = (t) => clamp(Math.min(t, 1 - t) * 10);

    room("entrance", ({ box, line, text }) => {
      box(0.95, 0.34, 0.34, 0.34, "#eaf1fb"); line(C.ink, 1.12, 0.34, 1.12, 0.68); line(C.ink, 0.95, 0.51, 1.29, 0.51);
      box(1.3, 0, 0.13, 0.12, C.red, null); for (const [dx, y] of [[-0.1, 0.36], [0, 0.42], [0.1, 0.34]]) { g.lineWidth = thin * 2; line("#4f9c84", 1.365, 0.12, 1.365 + dx, y); } g.lineWidth = thin;
      line(C.ink, 0.16, 0, 0.16, 0.5, 0.24, 0.5); line(C.ink, 0.08, 0.5, 0.16, 0.5);
    });
    room("front", ({ desk, chair, screen, worker, text }) => {
      chair(0.55, 1); chair(1.36, -1); desk(0.7, 1.24);
      screen(1.02, 0); worker(0, 1.36, -1, { ...SIT, nod: 0.02 }, [["near", 1.2, 0.235], ["far", 1.18, 0.24]], true);
      for (let i = 0; i < 4; i += 1) { const t = (i / 4 + time * 0.06) % 1; text("?", 0.9 + Math.sin(i * 2.4) * 0.16, 0.46 + t * 0.32, C.red, 0.13, fade(t)); }
    });
    room("ops", ({ box, line, worker }) => {
      box(0.18, 0.34, 0.74, 0.44, "#fff"); g.strokeStyle = C.blue;
      for (const y of [0.66, 0.45]) line(C.blue, 0.3, y, 0.8, y); line(C.blue, 0.55, 0.66, 0.55, 0.45);
      const seen = lit("map");
      [[0.24, 0.6], [0.48, 0.6], [0.72, 0.6], [0.24, 0.39], [0.48, 0.39], [0.72, 0.39]].forEach(([x, y], i) => box(x, y, 0.14, 0.12, seen > (i + 0.5) / 6 ? ["#ffd04d", "#dce7fb", "#a9dcc6"][i % 3] : "#fff"));
      if (seen > 0.95) { g.lineWidth = thin * 2; g.strokeStyle = C.red; for (const y of [0.66, 0.45]) { g.beginPath(); g.ellipse(f.X(0.31), f.Y(1, y), F * 0.115, F * 0.095, 0, 0, TAU); g.stroke(); } g.lineWidth = thin; }
      worker(1, 1.44, -1, { nod: -0.03 }, [["near", 1.34, 0.32], ["far", 1.34, 0.32]]); box(1.27, 0.29, 0.03, 0.13, "#fff");
    });
    room("sched", ({ box, line, desk, chair, screen, worker, X, Y }) => {
      const on = lit("build"), path = [[0.34, 0.62], [1.3, 0.62], [1.3, 0.48], [0.98, 0.48], [0.98, 0.39]];
      g.setLineDash(on > 0.5 ? [] : [F * 0.03, F * 0.03]); g.lineWidth = thin * 1.6; line(on > 0.5 ? C.blue : C.pale, ...path.flat()); g.setLineDash([]); g.lineWidth = thin;
      box(0.22, 0.54, 0.25, 0.17, "#fff"); line(C.ink, 0.22, 0.71, 0.345, 0.61, 0.47, 0.71);
      box(0.66, 0.53, 0.24, 0.2, "#fff"); box(0.66, 0.68, 0.24, 0.05, C.red); for (const x of [0.7, 0.765, 0.83]) for (const y of [0.57, 0.625]) box(x, y, 0.03, 0.025, C.ink, null);
      box(1.1, 0.53, 0.22, 0.19, "#fff"); g.fillStyle = C.ink; g.beginPath(); g.arc(X(1.21), Y(0.655), F * 0.032, 0, TAU); g.fill(); g.beginPath(); g.arc(X(1.21), Y(0.55), F * 0.06, Math.PI, 0); g.fill();
      if (on > 0.5) for (let i = 0; i < 3; i += 1) {
        let d = ((i / 3 + time * 0.09) % 1) * 1.51, k = 0; const len = path.slice(1).map((p, j) => Math.hypot(p[0] - path[j][0], p[1] - path[j][1]));
        while (k < len.length - 1 && d > len[k]) { d -= len[k]; k += 1; }
        const q = clamp(d / len[k]); g.fillStyle = C.red; g.beginPath(); g.arc(X(mix(path[k][0], path[k + 1][0], q)), Y(mix(path[k][1], path[k + 1][1], q)), F * 0.024, 0, TAU); g.fill();
      }
      chair(1.38, -1); desk(0.72, 1.26); screen(0.98, on); worker(2, 1.38, -1, { ...SIT }, [["near", 1.22, 0.235], ["far", 1.2, 0.24]], true);
    });
    room("accounts", ({ X, Y, box, line, desk, chair, text, screen, worker }) => {
      const on = lit("gate"), t = calm ? 0.2 : (time % 7) / 7, yes = on > 0.5 && t > 0.45, open = on > 0.5 ? smooth(clamp((t - 0.47) / 0.07)) * (1 - smooth(clamp((t - 0.85) / 0.08))) : 0;
      chair(0.3, 1); desk(0.44, 1.02); screen(0.6, on);
      for (let i = 0; i < 4; i += 1) box(0.17 + (i % 2) * 0.012, 0.5 + i * 0.035, 0.24, 0.02, i % 2 ? "#dce7fb" : "#fff"); line(C.ink, 0.12, 0.49, 0.46, 0.49);
      worker(3, 0.3, 1, { ...SIT, nod: yes && t < 0.6 ? 0.12 : 0.02 }, [["near", 0.46, 0.235], ["far", 0.47, 0.24]], !yes);
      const go = yes ? smooth(clamp((t - 0.55) / 0.3)) : 0, x = mix(0.84, 1.62, go), a = go > 0 ? clamp((1 - go) * 5) : clamp(t * 12);
      g.globalAlpha = show * a; box(x - 0.075, DESK + 0.02, 0.15, 0.19, "#fff"); text(yes ? "✓" : "?", x, DESK + 0.115, yes ? C.red : C.ink, 0.16); g.globalAlpha = show;
      line(C.ink, 1.08, 0, 1.08, 0.47); const ang = open * 1.25;
      g.lineWidth = thin * 2.6; g.strokeStyle = C.red; g.beginPath(); g.moveTo(X(1.08), Y(0.46)); g.lineTo(X(1.08) - Math.cos(ang) * F * 0.36, Y(0.46) - Math.sin(ang) * F * 0.36); g.stroke(); g.lineWidth = thin;
    });
    room("reports", ({ box, text, worker }) => {
      const on = lit("pilot"), row = calm ? 4 : Math.floor((time * 0.9) % 6);
      for (const side of [0, 1]) {
        const x = side ? 0.94 : 0.6, c = side ? C.blue : C.ink; box(x, 0.3, 0.27, 0.46, "#fff", c);
        for (let i = 0; i < 5; i += 1) { const odd = i === 2 && !side; box(x + 0.035, 0.675 - i * 0.08, [0.15, 0.11, 0.14, 0.12, 0.09][i] * (odd ? 0.6 : 1), 0.022, side && on < 0.5 ? "#dce7fb" : odd ? C.red : c, null); if (on > 0.5 && i < row) text(odd ? "×" : "✓", x + 0.225, 0.686 - i * 0.08, C.red, 0.085); }
      }
      worker(4, 1.42, -1, { nod: -0.05 }, [["near", 1.25, 0.46]]);
    });
    room("team", ({ X, Y, box, line, text, chair, worker }) => {
      const chosen = lit("choose"), given = lit("handover");
      for (const x of [0.18, 0.62]) { box(x, 0.42, 0.3, 0.32, "#eaf1fb"); line(C.ink, x + 0.15, 0.42, x + 0.15, 0.74); }
      for (let i = 0; i < 5; i += 1) { const x = 2.66 + i * 0.19; g.fillStyle = chosen > 0.5 && i === 2 ? C.blue : "#dce7fb"; g.strokeStyle = C.ink; g.beginPath(); g.arc(X(x), Y(0.68), F * 0.062, 0, TAU); g.fill(); g.stroke(); }
      if (chosen > 0.5) text("✓", 3.04, 0.682, "#fff", 0.11);
      chair(2.74, 1); chair(3.48, -1); box(2.84, DESK - 0.025, 0.54, 0.03, C.ink, null); line(C.ink, 3.11, DESK - 0.02, 3.11, 0);
      worker(5, 2.74, 1, { ...SIT, nod: -0.06 }, [["near", 2.9, 0.235]], true); worker(6, 3.48, -1, { ...SIT, nod: -0.08 }, [["near", 3.32, 0.235], ["far", 3.33, 0.24]], true);
      worker(0, 1.36, -1, { nod: 0.05 }, [["near", 1.22, 0.34], ["far", 1.22, 0.37]]);
      const near = heat("team") * clamp(given * 2 - 1) > 0.2 || given > 0.5;
      if (near) { box(1.115, 0.3, 0.12, 0.15, C.red); box(1.14, 0.4, 0.07, 0.02, "#fff", null); }
    });
  }

  /* ---------- one stage ---------- */
  const stages = [], hero = document.querySelector(".bridge-hero"), slot = hero && hero.querySelector("[data-marks]"), sheet = document.getElementById("marks");
  const big = { ready: false, marks: null };
  const desktop = matchMedia("(min-width: 960px)");

  function start(stage) {
    const canvas = stage.querySelector("canvas"), caption = stage.querySelector("[data-say]"), ctx = canvas.getContext("2d");
    if (!ctx) return;
    const wide = stage.hasAttribute("data-follow-page");
    let names = stage.dataset.scenes.split(" ").filter(known);
    if (!slot) names = names.filter((n) => n !== "bridge");
    if (!wide && names[0] === "build") names.unshift("map");
    const lands = names[0] === "bridge";
    if (!wide) stage.classList.toggle("is-tall", lands);
    let w = 0, h = 0, dpr = 1, cell = 5, f = null, list = {}, marks = [], sprites = new Map(), running = false, visible = true, last = 0, time = 2.5;
    let stops = [], pos = null, moved = -1e4, heading = 1, face = 1, said = "", veil = 0, cam = null;
    let hop = null, held = false, anchor = null, settle = 0, now = null;

    function sprite(glyph, tint) {
      const key = glyph + tint;
      let s = sprites.get(key);
      if (!s) {
        s = document.createElement("canvas"); s.width = s.height = Math.ceil(cell * 2.2 * dpr);
        const g = s.getContext("2d");
        g.font = `700 ${cell * 1.42 * dpr}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = COLOURS[tint];
        g.fillText(glyph, s.width / 2, s.height / 2); sprites.set(key, s);
      }
      return s;
    }

    /* Dan's bridge, read back one square at a time as marks.js does. */
    function bridge() {
      const cols = Math.floor(w / cell), rows = Math.floor(h / cell), fine = 5, off = document.createElement("canvas"), out = [];
      off.width = cols * fine; off.height = rows * fine;
      const g = off.getContext("2d", { willReadFrequently: true });
      g.scale(off.width / w, off.height / h); globalThis.Marks.bridge(g, w, h, f);
      const px = g.getImageData(0, 0, off.width, off.height).data;
      for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) {
        const votes = {}; let n = 0;
        for (let y = 0; y < fine; y += 1) for (let x = 0; x < fine; x += 1) { const i = ((r * fine + y) * off.width + c * fine + x) * 4; if (px[i + 3] < 200) continue; const v = Math.round(px[i] / 30); votes[v] = (votes[v] || 0) + 1; n += 1; }
        if (n >= 8) out.push({ x: (c + 0.5) * (w / cols), y: (r + 0.5) * (h / rows), tint: +Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0], a: 1 });
      }
      return out;
    }

    function build() {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) { w = 0; return; }
      w = box.width; h = box.height; dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      f = frame(w, h, wide ? false : lands ? null : true); cell = clamp(f.U / 82, 3.7, 5.2); sprites = new Map();
      const office = shell(f, cell), over = lands ? bridge() : office, total = Math.max(office.length, over.length);
      const loose = (l) => l.map((p) => [p.x + (Math.random() - 0.5) * w * 0.2, p]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
      const spread = (l) => Array.from({ length: total }, (_, i) => { const k = Math.floor((i * l.length) / total), first = !i || Math.floor(((i - 1) * l.length) / total) !== k; return { ...l[k], a: first ? l[k].a : 0 }; });
      const from = spread(loose(over)), to = lands ? spread(loose(office)) : from;
      marks = from.map((a, i) => ({ a, b: to[i], seed: Math.random(), sx: Math.random() - 0.5, sy: Math.random() - 0.5 }));
      cam = null; measure(); survey();
    }

    /* ---- the road ----
       As the bridge bursts, its deck runs on as a road and leads to the office. Beside the text it crosses the gap
       under Overview, then turns down the gutter to the front door. On a phone it becomes the street outside.
       It shares the burst's progress, so it rewinds too, and it evaporates as the reader leaves Overview. */
    const lane = lands && overview ? document.createElement("canvas") : null, pen = lane && lane.getContext("2d");
    let way = null, inked = false;
    if (lane) { lane.className = "road"; lane.setAttribute("aria-hidden", "true"); stage.append(lane); }

    function survey() {
      way = null;
      if (!lane || !w) return;
      const box = canvas.getBoundingClientRect(), home = stage.getBoundingClientRect(), text = overview.getBoundingClientRect();
      const next = document.querySelector("#sprint h2"), lines = [...overview.children].filter((e) => e !== stage && e.offsetHeight), final = lines[lines.length - 1];
      if (!next || !final) return;
      const page = document.documentElement.clientWidth, x0 = wide ? text.left : 0, x1 = wide ? box.left + f.X(0) + cell * 2 : page;
      const over = 20, W = x1 - x0 + (wide ? over : 0), H = h + over * 2, R = Math.min(devicePixelRatio || 1, 2);
      lane.style.cssText = `left:${x0 - home.left}px;top:${box.top - home.top - over}px;width:${W}px;height:${H}px`;
      lane.width = Math.round(W * R); lane.height = Math.round(H * R); inked = false;
      const rest = (parseFloat(getComputedStyle(overview).scrollMarginTop) || 0) + (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
      way = { rise: 30, W, H, R, over, half: cell * 2.4, final, next, left: box.left - x0, edge: wide ? text.right - x0 : 0, leave: text.top + scrollY - rest + 24 };
    }

    /* The middle of the road, left to right, as evenly spaced points. */
    function route(m) {
      const { half, over, left } = way, turn = smooth(clamp((m - 0.2) / 0.7)), floor = f.Y(0, 0) + cell * 0.55, pts = [];
      if (!wide) { const y = over + mix(f.deck, floor + cell * 2.2 + half, turn); pts.push([0, y], [way.W, y]); }
      else {
        const top = canvas.getBoundingClientRect().top - over, high = way.final.getBoundingClientRect().bottom - top + 20 + half, low = way.next.getBoundingClientRect().top - top - 20 - half;
        const y0 = high > low ? (high + low) / 2 : clamp(over + f.deck, high, low), y1 = over + mix(f.deck, floor - half, turn), end = left + f.X(0) + cell;
        way.rise = clamp(y0 - high + 8, 6, 40); // evaporating figures stop short of the line above
        const gx = (way.edge + left + f.X(0) - cell) / 2, D = y1 - y0, dir = Math.sign(D) || 1, span = Math.abs(D);
        const r2 = Math.min(end - gx, span * 0.4), r1 = Math.min(110, span - r2), K = 0.45;
        const bend = (a, b, c, d) => { for (let i = 1; i <= 24; i += 1) { const t = i / 24, u = 1 - t; pts.push([0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k])); } };
        pts.push([0, y0], [gx - r1, y0]);
        bend([gx - r1, y0], [gx - r1 * K, y0], [gx, y0 + dir * r1 * K], [gx, y0 + dir * r1]);
        pts.push([gx, y1 - dir * r2]);
        bend([gx, y1 - dir * r2], [gx, y1 - dir * r2 * K], [gx + r2 * K, y1], [gx + r2, y1]);
        pts.push([end, y1]);
      }
      return pts;
    }

    function pave(m, calm) {
      if (!way) return;
      const gone = clamp((scrollY - way.leave) / 170), full = smooth(clamp(m / 0.5));
      if (full < 0.01 || gone >= 1 || veil < 0.01) { if (inked) { pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, lane.width, lane.height); inked = false; } return; }
      inked = true;
      const { W, H, R, half } = way, pts = route(m), g = pen;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lane.width, lane.height); g.setTransform(R, 0, 0, R, 0, 0);
      // How much of the road is there at each x: it runs out from the deck, and it goes from the end furthest from the front door.
      const mid = wide ? W - way.over : W / 2, reach = (wide ? W : W / 2 + 60) * full, soft = wide ? 90 : 60, front = gone * (W + 160) - 160;
      const there = (x) => clamp((reach - Math.abs(mid - x)) / soft) * (gone ? clamp(((wide ? x : W - x) - front) / 160) : 1) * (wide ? clamp(x / soft) : 1);
      const fill = (c) => { const k = g.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 40; i += 1) k.addColorStop(i / 40, `rgba(${c},${there((i / 40) * W).toFixed(3)})`); return k; };
      const trace = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
      g.lineJoin = "round"; g.lineCap = "butt";
      g.globalAlpha = veil * 0.9; g.lineWidth = half * 2; g.strokeStyle = fill("255,255,255"); trace();
      g.globalAlpha = veil; g.lineWidth = Math.max(2, cell * 0.5); g.strokeStyle = fill("200,32,47");
      g.setLineDash([cell * 3, cell * 2.6]); g.lineDashOffset = calm ? 0 : -time * 26; trace(); g.setLineDash([]);
      // Both kerbs, in the same figures as the deck.
      let s = 0, n = 0, due = 0;
      for (let i = 1; i < pts.length; i += 1) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay);
        if (len < 0.01) continue;
        const nx = -(by - ay) / len, ny = (bx - ax) / len;
        for (; due <= s + len; due += cell, n += 1) {
          const k = (due - s) / len, x = mix(ax, bx, k), y = mix(ay, by, k), a = there(x);
          if (a < 0.02) continue;
          for (const side of [-1, 1]) {
            const seed = Math.abs(Math.sin(n * 12.9898 + side * 4.1) * 43758.5453) % 1, lift = calm || !gone ? 0 : 1 - a;
            const q = sprite(GLYPHS[INK][Math.floor(seed * 10)], INK), d = q.width / dpr;
            g.globalAlpha = a * veil;
            g.drawImage(q, x + nx * side * half + (seed - 0.5) * lift * 30 - d / 2, y + ny * side * half - lift * way.rise * (0.3 + seed * 0.7) - d / 2, d, d);
          }
        }
        s += len;
      }
      g.globalAlpha = 1;
    }

    /* Where on the page each scene is fully drawn, in page order. A scene can come up more than once. */
    function measure() {
      if (!wide || !w) return;
      const was = pos === null ? "" : stops[Math.round(pos)]?.n, end = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const top = lands ? landing() : 0, line = innerHeight * 0.45;
      const marks = [...document.querySelectorAll("[data-scene], [data-plan-panel]")].map((e) => ({ e, n: offer && e.matches("[data-plan-panel]") ? "plan" : e.dataset.scene }))
        .filter(({ e, n }) => e.offsetParent && known(n) && !["bridge", "cross"].includes(n) && (n === "plan" || !offer || !e.closest("[data-plan-panel]")))
        .map(({ e, n }) => ({ n, y: e.getBoundingClientRect().top + scrollY - line })).sort((a, b) => a.y - b.y);
      const lead = lands ? [{ n: "bridge", y: top }, { n: "cross", y: top + burst() }] : [{ n: "cross", y: 0 }];
      stops = [...lead, ...marks, { n: "home", y: end }].filter((s, i, all) => !i || s.n !== all[i - 1].n);
      const fixed = lead.length, gap = Math.min(340, (end - top) / stops.length);
      stops[stops.length - 1].y = end;
      for (let i = stops.length - 2; i >= fixed; i -= 1) stops[i].y = Math.min(stops[i].y, stops[i + 1].y - gap);
      for (let i = fixed; i < stops.length - 1; i += 1) stops[i].y = Math.max(stops[i].y, stops[i - 1].y + Math.min(gap, 200));
      if (was && stops[Math.round(pos)]?.n !== was) { const i = stops.findIndex((s) => s.n === was); pos = i < 0 ? null : i; }
    }

    /* The scroll position at which the big bridge has shrunk into this stage. The stage is still rising into
       view then, so the office has opened up by the time Overview arrives. */
    function landing() {
      if (wide) return Math.max(1, hero.getBoundingClientRect().bottom + scrollY - (parseFloat(getComputedStyle(stage).top) || 0) - innerHeight * 0.42);
      const box = canvas.getBoundingClientRect();
      return Math.max(1, box.top + scrollY + box.height * 0.5 - innerHeight * 0.78);
    }
    const burst = () => innerHeight * 0.26;

    function scrolled() {
      if (wide) {
        const plan = held ? stops.findIndex((s) => s.n === "plan") : -1;
        if (plan >= 0) return plan;
        let i = 0;
        while (i < stops.length - 2 && scrollY >= stops[i + 1].y) i += 1;
        const a = stops[i], b = stops[i + 1], travel = Math.min(440, Math.max(1, b.y - a.y) * (i || !lands ? 0.8 : 1));
        return i + clamp((scrollY - (b.y - travel)) / travel);
      }
      const box = canvas.getBoundingClientRect(), n = names.length - 1;
      if (lands) { const d = (scrollY - landing()) / burst(); return d < 1 ? clamp(d) : Math.min(n, 1 + clamp((d - 1.2) / 1.2)); }
      return clamp((innerHeight * 0.7 - box.top) / (innerHeight * 0.5)) * n;
    }

    /* An offer was chosen: go there from wherever Dan is now, and stay until the reader scrolls on. */
    function choose(from) {
      if (!wide && !names.includes("plan")) return;
      const start = now || from;
      if (wide) {
        measure();
        const plan = stops.findIndex((s) => s.n === "plan");
        if (plan < 0) return;
        held = true; anchor = null; rested(400);
        if (!hush() && start && !start.away) { hop = { from: start, t: 0 }; pos = plan; }
      } else if (!hush() && start) hop = { from: start, t: 0 };
      wake();
    }
    const rested = (ms) => { clearTimeout(settle); settle = setTimeout(() => { anchor = scrollY; }, ms); };
    const release = () => { if (held) { held = false; clearTimeout(settle); wake(); } };

    /* Follows the scroll both ways, and finishes the nearest scene once the reader stops. */
    function where(now, dt) {
      const seq = wide ? stops.map((s) => s.n) : names, calm = hush(), raw = scrolled(), rest = calm || now - moved > 220;
      let goal = rest ? Math.round(raw) : raw;
      // Once the bridge has landed it never waits there: the burst always finishes.
      const bursting = seq[0] === "bridge" && (pos === null || pos < 1);
      if (seq[0] === "bridge" && (calm || (rest && raw > 0))) goal = Math.max(1, goal);
      const d = pos === null ? 0 : goal - pos;
      if (hop && !calm) pos = goal;
      else if (pos === null || calm || Math.abs(d) > 2.2 || Math.abs(d) < 0.003) pos = goal;
      else { heading = Math.sign(d); const most = dt * (rest && !bursting ? 0.95 : 2.4); pos += clamp(d * (1 - Math.exp(-dt * 8)), -most, most); }
      const i = clamp(Math.floor(pos), 0, Math.max(0, seq.length - 2));
      return { A: seq[i], B: seq[Math.min(i + 1, seq.length - 1)], m: clamp(pos - i) };
    }

    function draw(at) {
      const dt = Math.max(0, Math.min(0.034, (at - last) / 1000 || 0.016)), calm = hush();
      last = at;
      if (!calm) time += dt;
      if (calm || (hop && hop.t >= 1)) hop = null;
      let { A, B, m } = where(at, dt), sa = sceneOf(A), sb = sceneOf(B);
      if (hop) {
        const far = journey(hop.from.dan, sceneOf("plan").dan, 0).total;
        hop.t = Math.min(1, hop.t + dt / clamp(far / 2.9, 0.5, 1.7));
        sa = hop.from; sb = sceneOf("plan"); A = B = "plan"; m = hop.t; heading = 1;
      }
      const near = m < 0.5 ? A : B, line = (hop || m >= 0.5 ? sb : sa).say;
      if (caption && line !== said) { said = line; caption.textContent = line; }

      // Hidden until the big bridge has landed, then it takes over in the same place.
      const landed = !lands || calm || scrollY >= landing() - 1;
      veil = calm || !lands ? 1 : clamp(veil + (landed ? dt : -dt) * 5);
      if (lands && landed !== big.landed) { big.landed = landed; if (big.marks) big.marks.wake(); }

      const out = A === "bridge" ? m : 1, show = smooth(clamp((out - 0.5) * 2));
      const t = smooth(m), a = sa.dan, b = sb.dan, step = journey(a, b, t);
      const on = (n) => mix(lights(sa, n), lights(sb, n), t), heat = (r) => mix(warmth(sa, r), warmth(sb, r), t);
      const aim2 = f.H > h ? clamp(f.Y(step.y, 0.5) - h * 0.52, 0, f.H - h) : 0;
      cam = cam === null || calm ? aim2 : mix(cam, aim2, 1 - Math.exp(-dt * 6));

      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      pave(out, calm);
      if (veil < 0.01) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, -cam * dpr);
      if (show > 0.01) {
        decorate(ctx, f, { time, calm, show, lit: on, heat });
      }

      for (const p of marks) {
        const k = smooth(clamp(out * 1.35 - p.seed * 0.35)), q = k < 0.5 ? p.a : p.b, drift = Math.sin(k * Math.PI) * w * 0.16;
        let x = mix(p.a.x, p.b.x, k) + p.sx * drift, y = mix(p.a.y, p.b.y, k) + p.sy * drift;
        const alpha = mix(p.a.a, p.b.a, k) * veil;
        if (alpha < 0.02) continue;
        if (q.tint === WATER && !calm) y += Math.sin(time * 1.3 + x * 0.04) * cell * 0.22;
        const set = GLYPHS[q.tint] || "+", s = sprite(set[Math.floor(p.seed * set.length)], q.tint), half = s.width / dpr / 2;
        ctx.globalAlpha = alpha; ctx.drawImage(s, x - half, y - half, half * 2, half * 2);
      }
      ctx.globalAlpha = 1;
      if (show <= 0.01) return;

      // The lift.
      const F = f.F, lx = f.X(LIFT), ly = f.Y(step.lift, 0), lw = F * 0.36, lh = F * 0.7;
      ctx.globalAlpha = show; ctx.lineWidth = Math.max(1, F * 0.014); ctx.strokeStyle = C.soft;
      ctx.beginPath(); ctx.moveTo(lx, f.Y(3, 0.98)); ctx.lineTo(lx, ly - lh); ctx.stroke();
      ctx.fillStyle = "#eaf1fb"; ctx.strokeStyle = C.ink; ctx.lineWidth *= 1.5; ctx.beginPath(); ctx.rect(lx - lw / 2, ly - lh, lw, lh); ctx.fill(); ctx.stroke();

      // Dan.
      const stride = clamp(Math.min(m, 1 - m) * 9) * (step.dir ? 1 : 0), away = clamp(Math.min(m, 1 - m) * 9);
      const want = step.dir && stride > 0.4 ? step.dir * heading : m < 0.5 ? a.face : b.face;
      face = calm ? want : mix(face, want, 1 - Math.exp(-dt * 12));
      let p = {}; const stance = m < 0.5 ? a.pose : b.pose;
      for (const k in stance) p[k] = mix(stance[k], REST[k], sa === sb ? 0 : away);
      // Kept so a new choice can start from here, even halfway along a walk.
      now = { away: out < 1, lights: Object.fromEntries(ORDER.map((n) => [n, on(n)])), warmth: Object.fromEntries(Object.keys(ROOMS).map((r) => [r, heat(r)])),
        dan: { at: { x: step.x, y: step.y }, face, pose: p } };
      p = walk(p, (step.gone / (PERSON * 0.8)) * TAU * heading, stride);
      if (!calm) { p.nod += Math.sin(time * 1.7) * 0.02; if (near === "home" && m > 0.9) p.nearF += Math.sin(time * 5) * 0.3; }
      person(ctx, DAN, f.X(step.x), f.Y(step.y, 0), PERSON * 1.06 * F, face, p, show * mix(a.show ?? 1, b.show ?? 1, clamp(m * 3)));
      ctx.globalAlpha = 1;
    }

    function tick(now) {
      if (!visible || document.hidden || !w) { running = false; return; }
      draw(now);
      if (hush()) { running = false; return; }
      requestAnimationFrame(tick);
    }
    const wake = () => { if (!running && visible && w) { running = true; last = performance.now(); requestAnimationFrame(tick); } };

    if (!stage.querySelector("[data-pause-motion]")) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "motion"; b.dataset.pauseMotion = ""; b.hidden = true;
      (stage.querySelector("figcaption") || stage).append(b);
    }
    stage.dataset.live = "";
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: "120px" }).observe(stage);
    new ResizeObserver(() => { const box = canvas.getBoundingClientRect(); if (Math.abs(box.width - w) > 1 || Math.abs(box.height - h) > 1) build(); wake(); }).observe(canvas);
    if (wide) new ResizeObserver(() => { measure(); survey(); wake(); }).observe(document.body);
    addEventListener("resize", () => { measure(); survey(); wake(); });
    addEventListener("scroll", () => {
      moved = performance.now();
      if (held) { if (anchor === null) rested(200); else if (Math.abs(scrollY - anchor) > 40) release(); }
      wake();
    }, { passive: true });
    for (const type of ["wheel", "touchmove"]) addEventListener(type, release, { passive: true });
    document.addEventListener("click", (e) => { if (e.target.closest?.('a[href^="#"]')) release(); });
    document.addEventListener("visibilitychange", wake);
    reduce.addEventListener("change", wake);
    stages.push({ choose, pause: stage.querySelector("[data-pause-motion]"), wake, wide, lands, landing, shape: () => w && { f, box: canvas.getBoundingClientRect() } });
    build(); wake();
  }

  /* ---------- the big bridge ---------- */
  function raise() {
    if (!slot || !sheet || !globalThis.Marks) return;
    const target = () => stages.find((s) => s.lands && s.wide === desktop.matches);
    const view = (shape, box) => {
      const home = { x: box.left + shape.cx, y: box.top + shape.deck, scale: 1, alpha: 1 }, s = target(), to = s && !hush() && s.shape();
      if (!to) return home;
      const p = clamp(scrollY / s.landing()), e = smooth(clamp(p * (s.wide ? 1.8 : 1))), k = to.f.u / shape.u;
      const y = to.box.top + to.f.deck;
      big.marks && big.marks.lower(p > 0.2);
      return { x: mix(home.x, to.box.left + to.f.cx, e), y: mix(home.y, y, smooth(p)), scale: mix(1, k, e), alpha: big.landed ? 0 : 1 };
    };
    big.marks = globalThis.Marks.start(sheet, { view, total: 3000, small: 1700 });
    const tools = document.createElement("button");
    tools.type = "button"; tools.className = "motion"; tools.dataset.pauseMotion = ""; tools.hidden = true;
    hero.append(tools);
    // One pause control at a time: this one goes once the stage's own is on screen.
    const swap = () => { const pause = target()?.pause, own = pause?.getBoundingClientRect(), past = !!own && own.height > 0 && own.bottom < innerHeight;
      tools.classList.toggle("is-past", past);
      // It starts at the foot of the hero, then gets out of the way as the bridge sets off for that corner.
      // While paused the office is already drawn there, so it moves at once.
      tools.classList.toggle("is-up", !!target() && scrollY > (hush() ? 0 : target().landing() * 0.2));
      stages.forEach((s) => s.pause.classList.toggle("is-waiting", s.pause === pause && !past));
      // The section bar would cut across the bridge on its way down, so it waits until the bridge has landed.
      document.documentElement.classList.toggle("is-crossing", !!target() && !hush() && scrollY < target().landing() - 1); };
    addEventListener("scroll", swap, { passive: true }); addEventListener("resize", swap); hero.addEventListener("motion", swap);
  }

  const first = document.querySelector('.inline-stage[data-scenes^="bridge"]'), overview = document.getElementById("offer");
  // On a phone the office opens Overview, so a link to Overview shows it too.
  if (slot && first && overview) overview.prepend(first);
  const choice = document.querySelector('.include-grid[aria-label="Agent platform choices"]');
  if (choice && !choice.dataset.scene) choice.dataset.scene = "choose";
  // On a phone the chosen offer carries its own view of the office, since the first one has scrolled away.
  const panelOf = (key) => document.querySelector(`[data-plan-panel="${key}"]`);
  let pocket = null;
  if (offer && panelOf(offer)) {
    pocket = document.createElement("figure");
    pocket.className = "sprint-stage inline-stage offer-stage"; pocket.dataset.scenes = "plan";
    pocket.innerHTML = '<canvas aria-hidden="true"></canvas><figcaption><span data-say></span></figcaption>';
    panelOf(offer).prepend(pocket);
  }
  document.querySelectorAll(".sprint-stage").forEach(start);
  raise();
  // Watching the selected state covers clicks, keys, links into a panel, and choosing the same card again.
  if (pocket) {
    const watch = new MutationObserver(() => {
      const from = OFFERS[offer]; offer = picked();
      if (pocket.parentNode !== panelOf(offer)) panelOf(offer).prepend(pocket);
      stages.forEach((s) => s.choose(from));
    });
    picks.forEach((b) => watch.observe(b, { attributes: true, attributeFilter: ["aria-selected"] }));
  }

  const buttons = [...document.querySelectorAll("[data-pause-motion]")];
  const label = () => buttons.forEach((b) => { b.hidden = reduce.matches || !stages.length; b.textContent = paused ? "Resume motion" : "Pause motion"; }) || hero?.dispatchEvent(new Event("motion"));
  buttons.forEach((b) => b.addEventListener("click", () => { paused = !paused; if (big.marks) big.marks.pause(paused); label(); stages.forEach((s) => s.wake()); }));
  reduce.addEventListener("change", label);
  label();
})();
