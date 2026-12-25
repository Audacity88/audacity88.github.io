// Flat-shaded, vertex-coloured geometry built from a few primitives.
import { cross, hex, identity, mat, move, mul, norm, point, size, sub, type M4, type V3 } from './math';

/** Surface kinds understood by the mesh shader. */
export const KIND = { matte: 0, water: 1, terrain: 2, fill: 3, blink: 4, sun: 6 } as const;
export type Kind = (typeof KIND)[keyof typeof KIND];
export interface Paint { color: string | V3; glow?: number; kind?: Kind; t?: number }

/** Triangles as a flat list of xyz positions. */
type Tris = number[];
const quad = (out: Tris, a: V3, b: V3, c: V3, d: V3) => { out.push(...a, ...b, ...c, ...a, ...c, ...d); };

function box(): Tris {
  const out: Tris = [];
  const v = (x: number, y: number, z: number): V3 => [x / 2, y / 2, z / 2];
  quad(out, v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1));
  quad(out, v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1));
  quad(out, v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1));
  quad(out, v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1));
  quad(out, v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1));
  quad(out, v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1));
  return out;
}

const icoCache = new Map<number, Tris>();
/** Unit icosphere. */
export function ico(detail: number): Tris {
  const cached = icoCache.get(detail);
  if (cached) return cached;
  let out: Tris = [];
  if (detail === 0) {
    const p = (1 + Math.sqrt(5)) / 2;
    const v: V3[] = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]];
    const f = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
    f.forEach((i) => out.push(...norm(v[i])));
  } else {
    const parent = ico(detail - 1);
    const mid = (a: V3, b: V3): V3 => norm([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
    for (let i = 0; i < parent.length; i += 9) {
      const [a, b, c] = [0, 3, 6].map((o) => parent.slice(i + o, i + o + 3) as V3);
      const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
      out.push(...a, ...ab, ...ca, ...b, ...bc, ...ab, ...c, ...ca, ...bc, ...ab, ...bc, ...ca);
    }
  }
  icoCache.set(detail, out);
  return out;
}

/** Revolve a profile of [radius, y] pairs around Y. */
function lathe(profile: [number, number][], segments: number, sweep = Math.PI * 2): Tris {
  const out: Tris = [];
  const at = ([r, y]: [number, number], i: number): V3 => {
    const a = (i / segments) * sweep;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  };
  for (let j = 0; j < profile.length - 1; j++) {
    for (let i = 0; i < segments; i++) quad(out, at(profile[j], i), at(profile[j + 1], i), at(profile[j + 1], i + 1), at(profile[j], i + 1));
  }
  return out;
}

function torus(radius: number, tube: number, segments: number, sides: number, sweep = Math.PI * 2): Tris {
  const out: Tris = [];
  const at = (i: number, j: number): V3 => {
    const a = (i / segments) * sweep, b = (j / sides) * Math.PI * 2;
    return [Math.cos(a) * (radius + Math.cos(b) * tube), Math.sin(b) * tube, Math.sin(a) * (radius + Math.cos(b) * tube)];
  };
  for (let i = 0; i < segments; i++) for (let j = 0; j < sides; j++) quad(out, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
  return out;
}

export interface Loop { w: number; h: number; r: number; z: number; y?: number }
/** Connect rounded rectangles front to back. Used for the monitor shell. */
function loft(loops: Loop[], corner = 5): Tris {
  const ring = ({ w, h, r, z, y = 0 }: Loop): V3[] => {
    const pts: V3[] = [];
    const cs: [number, number, number][] = [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]];
    for (const [sx, sy, q] of cs) {
      for (let i = 0; i <= corner; i++) {
        const a = (q + i / corner) * (Math.PI / 2);
        pts.push([sx * (w / 2 - r) + Math.cos(a) * r, y + sy * (h / 2 - r) + Math.sin(a) * r, z]);
      }
    }
    return pts;
  };
  const rings = loops.map(ring);
  const out: Tris = [];
  for (let l = 0; l < rings.length - 1; l++) {
    const n = rings[l].length;
    for (let i = 0; i < n; i++) quad(out, rings[l][i], rings[l][(i + 1) % n], rings[l + 1][(i + 1) % n], rings[l + 1][i]);
  }
  return out;
}

const rgb = (c: string | V3): V3 => (typeof c === 'string' ? hex(c) : c);

/** Interleaved builder: position 3, normal 3, colour 3, material 3 (glow, kind, t). */
export class Geo {
  data: number[] = [];
  /** Every primitive is placed through this matrix first, so groups can be positioned together. */
  base: M4 = identity();

  within(m: M4, build: () => void) {
    const previous = this.base;
    this.base = mat(previous, m);
    build();
    this.base = previous;
    return this;
  }

  triangle(a: V3, b: V3, c: V3, colors: [V3, V3, V3], glow = 0, kind: Kind = KIND.matte, t = 0) {
    const n = norm(cross(sub(b, a), sub(c, a)));
    [a, b, c].forEach((p, i) => this.data.push(...p, ...n, ...colors[i], glow, kind, t));
  }

  tris(tris: Tris, m: M4, paint: Paint) {
    const full = mat(this.base, m);
    const color = rgb(paint.color);
    for (let i = 0; i < tris.length; i += 9) {
      const [a, b, c] = [0, 3, 6].map((o) => point(full, [tris[i + o], tris[i + o + 1], tris[i + o + 2]]));
      this.triangle(a, b, c, [color, color, color], paint.glow, paint.kind, paint.t);
    }
    return this;
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, paint: Paint, turn: M4 = identity()) {
    return this.tris(box(), mat(move(x, y, z), turn, size(w, h, d)), paint);
  }
  ball(x: number, y: number, z: number, r: number, paint: Paint, detail = 1, squash = 1) {
    return this.tris(ico(detail), mat(move(x, y, z), size(r, r * squash, r)), paint);
  }
  /** Cylinder or cone with its base at y. */
  tube(x: number, y: number, z: number, r0: number, r1: number, h: number, paint: Paint, segments = 8, turn: M4 = identity()) {
    return this.tris(lathe([[0, 0], [r0, 0], [r1, h], [0, h]], segments), mat(move(x, y, z), turn), paint);
  }
  lathe(profile: [number, number][], m: M4, paint: Paint, segments = 16, sweep?: number) {
    return this.tris(lathe(profile, segments, sweep), m, paint);
  }
  ring(radius: number, tube: number, m: M4, paint: Paint, segments = 24, sides = 5, sweep?: number) {
    return this.tris(torus(radius, tube, segments, sides, sweep), m, paint);
  }
  loft(loops: Loop[], m: M4, paint: Paint) {
    return this.tris(loft(loops), m, paint);
  }
  /** Displaced icosphere. `surface` returns height, colour, and kind for a direction. */
  planet(detail: number, radius: number, surface: (d: V3) => { h: number; color: V3; kind?: Kind }) {
    const tris = ico(detail);
    for (let i = 0; i < tris.length; i += 9) {
      const dirs = [0, 3, 6].map((o) => [tris[i + o], tris[i + o + 1], tris[i + o + 2]] as V3);
      const s = dirs.map(surface);
      const [a, b, c] = dirs.map((d, j) => mul(d, radius * (1 + s[j].h)));
      // A face is only water when all three corners are, which keeps shorelines clean.
      const kind = s.every((v) => v.kind === KIND.water) ? KIND.water : (s.find((v) => v.kind !== KIND.water)?.kind ?? KIND.terrain);
      this.triangle(a, b, c, [s[0].color, s[1].color, s[2].color], 0, kind);
    }
    return this;
  }
}
