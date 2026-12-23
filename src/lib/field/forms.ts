/**
 * Every shape the field can take. Each generator fills `count` particles with four floats:
 * x, y, z, and a tone. The whole part of the tone picks a colour (0 ink, 1 accent, 2 warm,
 * 3 behaviour-specific) and the fraction is a per-particle value the shader can use.
 * Any prefix of a form is a fair sample of the whole, so the renderer can draw fewer particles.
 */

export const KIND = { still: 0, cloud: 1, team: 2, ripple: 3, cache: 4 } as const;
export type Kind = (typeof KIND)[keyof typeof KIND];

export type Rng = () => number;
export type TextSampler = (text: string) => Array<[number, number]>;
type Point = [number, number, number, number];

/** The eight visible projects, in the approved order. */
export const ISLANDS = ['eyrie', 'swift-ship', 'witness-lexington', 'model-picker', 'codex-video-vision', 'codex-skills', 'chatgenius', 'tono4'] as const;

export const CACHE_BEADS = 1000;
export const GATE_RADIUS = 1.3;
export const AGENT_RADIUS = 0.82;
export const AGENTS = 5;

const TAU = Math.PI * 2;

export function rng(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fill(count: number, make: (i: number) => Point): Float32Array {
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) out.set(make(i), i * 4);
  return out;
}

const tone = (colour: number, fraction: number) => colour + Math.min(0.999, Math.max(0, fraction));

function onSphere(r: Rng, radius: number): [number, number, number] {
  const z = r() * 2 - 1;
  const a = r() * TAU;
  const k = Math.sqrt(1 - z * z);
  return [Math.cos(a) * k * radius, z * radius, Math.sin(a) * k * radius];
}

function onBox(r: Rng, w: number, h: number, d: number): [number, number, number] {
  const u = r() - 0.5;
  const v = r() - 0.5;
  const side = r() < 0.5 ? -0.5 : 0.5;
  const pick = r() * (w * h + w * d + h * d);
  if (pick < w * h) return [u * w, v * h, side * d];
  if (pick < w * h + w * d) return [u * w, side * h, v * d];
  return [side * w, u * h, v * d];
}

/** Points along the twelve edges of a box. */
function onFrame(r: Rng, w: number, h: number, d: number): [number, number, number] {
  const t = r() - 0.5;
  const a = r() < 0.5 ? -0.5 : 0.5;
  const b = r() < 0.5 ? -0.5 : 0.5;
  const pick = r() * (w + h + d);
  if (pick < w) return [t * w, a * h, b * d];
  if (pick < w + h) return [a * w, t * h, b * d];
  return [a * w, b * h, t * d];
}

/** An unresolved brief: a strange attractor, lifted into three dimensions. */
export function brief(count: number, r: Rng): Float32Array {
  const [a, b, c, d] = [-1.4, 1.6, 1.0, 0.7];
  let x = 0.1;
  let y = 0.1;
  for (let i = 0; i < 100; i += 1) [x, y] = [Math.sin(a * y) + c * Math.cos(a * x), Math.sin(b * x) + d * Math.cos(b * y)];
  return fill(count, () => {
    const px = x;
    [x, y] = [Math.sin(a * y) + c * Math.cos(a * x), Math.sin(b * x) + d * Math.cos(b * y)];
    const z = 0.55 * Math.sin(1.7 * px + y) + (r() - 0.5) * 0.05;
    // Colour by where the orbit came from, as a flame fractal does.
    const colour = px > 0.75 ? 2 : px > -0.7 ? 1 : 0;
    return [x * 0.82, y * 0.86, z, tone(colour, r())];
  });
}

/** Tasks sorted into three layers: an agent alone, a person checks, leave alone. */
export function audit(count: number, r: Rng): Float32Array {
  const cells: Array<[number, number]> = [];
  for (let q = -4; q <= 4; q += 1) {
    for (let s = -4; s <= 4; s += 1) {
      if (Math.abs(q + s) > 4) continue;
      cells.push([(q + s / 2) * 0.27, s * 0.234]);
    }
  }
  const layers = [
    { y: 0.78, colour: 1, keep: 0.62 },
    { y: 0, colour: 2, keep: 0.45 },
    { y: -0.78, colour: 0, keep: 0.5 },
  ];
  const tasks = layers.map((layer) => {
    const kept = cells.filter(() => r() < layer.keep);
    return kept.length > 0 ? kept : cells;
  });
  return fill(count, () => {
    const k = Math.floor(r() * 3);
    const layer = layers[k];
    if (r() < 0.16) {
      const angle = r() * TAU;
      return [Math.cos(angle) * 1.32, layer.y, Math.sin(angle) * 1.32, tone(layer.colour, r())];
    }
    const [cx, cz] = tasks[k][Math.floor(r() * tasks[k].length)];
    const [x, y, z] = onBox(r, 0.17, 0.07, 0.17);
    return [cx + x, layer.y + y, cz + z, tone(layer.colour, r())];
  });
}

export function agentPosition(index: number): [number, number, number] {
  const angle = (index / AGENTS) * TAU + 0.3;
  return [Math.cos(angle) * AGENT_RADIUS, 0, Math.sin(angle) * AGENT_RADIUS];
}

/** Five agents inside written limits. Tone 3 particles are actions; the shader holds them at the gate. */
export function team(count: number, r: Rng): Float32Array {
  return fill(count, () => {
    const pick = r();
    const agent = Math.floor(r() * AGENTS);
    const [ax, ay, az] = agentPosition(agent);
    if (pick < 0.14) {
      const [x, y, z] = onSphere(r, 0.2);
      return [x, y, z, tone(0, r())];
    }
    if (pick < 0.44) {
      const [x, y, z] = onSphere(r, 0.15 * Math.cbrt(r()));
      return [ax + x, ay + y, az + z, tone(1, r())];
    }
    if (pick < 0.54) {
      const lat = (Math.floor(r() * 5) - 2) * 0.09;
      const angle = r() * TAU;
      const k = Math.sqrt(0.26 * 0.26 - lat * lat);
      return [ax + Math.cos(angle) * k, ay + lat, az + Math.sin(angle) * k, tone(0, r())];
    }
    if (pick < 0.6) {
      const t = 0.24 + r() * 0.45;
      return [ax * t, ay * t, az * t, tone(0, r())];
    }
    if (pick < 0.74) {
      const angle = r() * TAU;
      return [Math.cos(angle) * GATE_RADIUS, (r() - 0.5) * 0.1, Math.sin(angle) * GATE_RADIUS, tone(2, r())];
    }
    const spread = (r() - 0.5) * 0.16;
    const angle = Math.atan2(az, ax) + spread;
    return [Math.cos(angle), (r() - 0.5) * 0.1, Math.sin(angle), tone(3, r())];
  });
}

/** A voice on a line. The shader raises the ripples. */
export function ripple(count: number, r: Rng): Float32Array {
  return fill(count, () => {
    if (r() < 0.07) {
      const [x, y, z] = onSphere(r, 0.13);
      return [x, y + 0.42, z, tone(2, r())];
    }
    const ring = Math.floor(Math.sqrt(r()) * 46) + 1;
    const radius = ring * 0.034;
    const angle = r() * TAU;
    return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius, tone(ring % 6 === 0 ? 2 : radius < 1.05 ? 1 : 0, r())];
  });
}

/** Seven days, a few of them full. */
export function week(count: number, r: Rng): Float32Array {
  const working = [false, true, false, true, true, false, false];
  return fill(count, () => {
    const full = r() < 0.74;
    const days = working.map((on, i) => (on === full ? i : -1)).filter((i) => i >= 0);
    const day = days[Math.floor(r() * days.length)];
    const height = full ? 1.7 : 0.34;
    const [x, y, z] = !full || r() < 0.18 ? onFrame(r, 0.3, height, 0.3) : onBox(r, 0.26, height - 0.04, 0.26);
    return [(day - 3) * 0.43 + x, y + height / 2 - 0.85, z, tone(full ? 1 : 0, r())];
  });
}

/** Accounts, routines, approvals: three rings that only hold together as a set (Borromean). */
export function rings(count: number, r: Rng): Float32Array {
  return fill(count, () => {
    const ring = Math.floor(r() * 3);
    const angle = r() * TAU;
    const tube = r() * TAU;
    const thick = 0.055;
    const long = Math.cos(angle) * (1.25 + Math.cos(tube) * thick);
    const short = Math.sin(angle) * (0.72 + Math.cos(tube) * thick);
    const off = Math.sin(tube) * thick;
    const p: [number, number, number] = ring === 0 ? [long, short, off] : ring === 1 ? [off, long, short] : [short, off, long];
    return [p[0], p[1], p[2], tone([1, 2, 0][ring], r())];
  });
}

/** One thousand beads. Each bead carries a rank, so the shader can light exactly 818 or 931 of them. */
export function cache(count: number, r: Rng): Float32Array {
  const rank = Array.from({ length: CACHE_BEADS }, (_, i) => i);
  for (let i = CACHE_BEADS - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [rank[i], rank[j]] = [rank[j], rank[i]];
  }
  return fill(count, (i) => {
    const bead = i % CACHE_BEADS;
    const column = bead % 40;
    const row = Math.floor(bead / 40);
    const [x, y, z] = onSphere(r, 0.026);
    // Sit mid-step so the comparison in the shader never lands on a boundary.
    return [(column - 19.5) * 0.075 + x, (row - 12) * 0.075 + y, z, 3 + (rank[bead] + 0.5) / CACHE_BEADS];
  });
}

export function islandCentre(index: number, portrait: boolean): [number, number, number] {
  const columns = portrait ? 2 : 4;
  const rows = portrait ? 4 : 2;
  const column = index % columns;
  const row = Math.floor(index / columns);
  return portrait
    ? [(column - 0.5) * 1.5, ((rows - 1) / 2 - row) * 1.16, 0]
    : [(column - 1.5) * 1.22, ((rows - 1) / 2 - row) * 1.42, 0];
}

type Island = (r: Rng) => Point;

/** A small emblem for each project, all within about 0.45 of the origin. */
function islandShapes(sampleText: TextSampler): Record<(typeof ISLANDS)[number], Island> {
  const glyph = sampleText('字');
  return {
    // A hub that watches several frameworks.
    eyrie: (r) => {
      const pick = r();
      if (pick < 0.3) return [...onSphere(r, 0.13), tone(2, r())];
      const n = Math.floor(r() * 5);
      const a = (n / 5) * TAU + 0.6;
      const [x, y, z] = [Math.cos(a) * 0.38, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.38];
      if (pick < 0.75) {
        const s = onSphere(r, 0.075);
        return [x + s[0], y + s[1], z + s[2], tone(1, r())];
      }
      const t = r();
      return [x * t, y * t, z * t, tone(0, r())];
    },
    // A support ticket: an envelope.
    'swift-ship': (r) => {
      const t = r();
      const pick = r();
      if (pick < 0.45) return [...onFrame(r, 0.76, 0.5, 0.05), tone(1, r())];
      if (pick < 0.75) return [(t - 0.5) * 0.76, 0.25 - (1 - Math.abs(t - 0.5) * 2) * 0.27, 0.025, tone(2, r())];
      return [(r() - 0.5) * 0.76, (r() - 0.5) * 0.5, -0.025, tone(0, r())];
    },
    // A line of militia at dawn.
    'witness-lexington': (r) => {
      if (r() < 0.2) return [...onSphere(r, 0.1 * Math.cbrt(r())).map((v, i) => v + [0.24, 0.32, -0.2][i]) as [number, number, number], tone(2, r())];
      if (r() < 0.3) return [(r() - 0.5) * 0.9, -0.3, (r() - 0.5) * 0.6, tone(0, r())];
      const file = Math.floor(r() * 7) - 3;
      const rank = Math.floor(r() * 2);
      if (r() < 0.25) return [file * 0.125 + 0.03 + rank * 0.05, -0.2 + r() * 0.4, 0.06 - rank * 0.22, tone(0, r())];
      const y = r();
      const [x, , z] = onSphere(r, y > 0.75 ? 0.035 : 0.03);
      return [file * 0.125 + rank * 0.05 + x, -0.3 + y * 0.34, z - rank * 0.22, tone(1, r())];
    },
    // Ranked recommendations.
    'model-picker': (r) => {
      const row = Math.min(4, Math.floor(r() * r() * 7));
      const width = [0.84, 0.64, 0.5, 0.34, 0.2][row];
      const [x, y, z] = onBox(r, width, 0.09, 0.09);
      return [x + width / 2 - 0.42, 0.32 - row * 0.16 + y, z, tone(row === 0 ? 2 : 1, r())];
    },
    // Video frames in sequence.
    'codex-video-vision': (r) => {
      const frame = Math.floor(r() * 6);
      const [x, y] = onFrame(r, 0.56, 0.36, 0);
      const play = frame === 0 && r() < 0.6;
      if (play) {
        const u = r();
        return [-0.17 + u * 0.18, -0.09 + (r() - 0.5) * (1 - u) * 0.2, 0.36, tone(2, r())];
      }
      return [x + frame * 0.055 - 0.14, y + frame * 0.05 - 0.12, 0.36 - frame * 0.14, tone(frame === 0 ? 1 : 0, r())];
    },
    // Reusable parts that stack.
    'codex-skills': (r) => {
      const n = Math.floor(r() * 6);
      const [bx, by] = [[-0.26, -0.26], [0, -0.26], [0.26, -0.26], [-0.13, 0], [0.13, 0], [0, 0.26]][n];
      const [x, y, z] = r() < 0.5 ? onFrame(r, 0.22, 0.22, 0.22) : onBox(r, 0.2, 0.2, 0.2);
      return [bx + x, by + y, z, tone(n === 5 ? 2 : 1, r())];
    },
    // Two speech bubbles.
    chatgenius: (r) => {
      const reply = r() < 0.45;
      const [cx, cy, w, h] = reply ? [0.13, -0.17, 0.5, 0.24] : [-0.09, 0.17, 0.6, 0.28];
      if (r() < 0.1) {
        const t = r();
        const s = (r() - 0.5) * 0.09 * (1 - t);
        return [cx + (reply ? 0.15 : -0.18) + s, cy - h / 2 - t * 0.09, 0, tone(reply ? 2 : 1, r())];
      }
      const a = r() * TAU;
      const edge = r() < 0.55 ? 1 : Math.sqrt(r());
      const round = (v: number) => Math.sign(v) * Math.abs(v) ** 0.45;
      return [cx + round(Math.cos(a)) * (w / 2) * edge, cy + round(Math.sin(a)) * (h / 2) * edge, (r() - 0.5) * 0.05, tone(reply ? 2 : 1, r())];
    },
    // A character held in a viewfinder.
    tono4: (r) => {
      if (r() < 0.28 || glyph.length === 0) {
        const t = r() * 0.16;
        const [sx, sy] = [r() < 0.5 ? -1 : 1, r() < 0.5 ? -1 : 1];
        return r() < 0.5 ? [sx * (0.4 - t), sy * 0.4, 0, tone(2, r())] : [sx * 0.4, sy * (0.4 - t), 0, tone(2, r())];
      }
      const [x, y] = glyph[Math.floor(r() * glyph.length)];
      return [x * 0.27, y * 0.27, (r() - 0.5) * 0.07, tone(1, r())];
    },
  };
}

export function islands(count: number, r: Rng, portrait: boolean, sampleText: TextSampler): Float32Array {
  const shapes = islandShapes(sampleText);
  return fill(count, (i) => {
    const index = i % ISLANDS.length;
    const [cx, cy, cz] = islandCentre(index, portrait);
    const [x, y, z, w] = shapes[ISLANDS[index]](r);
    return [cx + x, cy + y, cz + z, w];
  });
}

/** The finished thing: words, set in particles. */
export function words(count: number, r: Rng, text: string, sampleText: TextSampler): Float32Array {
  const ink = sampleText(text);
  return fill(count, () => {
    if (ink.length === 0) return [...onSphere(r, 1), tone(1, r())];
    const [x, y] = ink[Math.floor(r() * ink.length)];
    return [x * 1.4, y * 1.4, (r() - 0.5) * 0.12, tone(r() < 0.12 ? 2 : 1, r())];
  });
}
