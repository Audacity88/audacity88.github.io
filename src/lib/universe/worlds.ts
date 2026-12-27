// The galaxy: a sun with five package satellites, four planets, and the space between them.
import type { Camera, Engine, Lighting, Mesh, Points } from './engine';
import { Geo, KIND } from './geometry';
import {
  add, clamp, dot, fibonacci, hex, len, mat, mix3, move, mul, noise, norm, point, project, random, rotX, rotY, rotZ, size, stand, sub, type M4, type V3,
} from './math';
import { LIME, cabinet, crab, phone, robot, roleProps, satellites } from './robots';

export interface Node {
  id: string;
  chapter: string;
  /** Pick and occlusion radius in world units. */
  radius: number;
  at: V3;
  scale: number;
  draw: (m: V3, scale: number) => void;
  orbit: (time: number) => V3;
}

const onOrbit = (angle: number, radius: number): V3 => [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
export const PLACES: Record<string, { at: V3; radius: number; frame: number; yaw: number; pitch: number }> = {
  launch: { at: [0, -3, 0], radius: 0, frame: 33, yaw: 0.12, pitch: 0.42 },
  consulting: { at: [0, 0, 0], radius: 4.2, frame: 10.6, yaw: 0.35, pitch: 0.3 },
  workshop: { at: onOrbit(2.55, 27), radius: 4, frame: 7.9, yaw: 0, pitch: 0.2 },
  'open-source': { at: onOrbit(0.42, 38), radius: 3.9, frame: 7.5, yaw: 0, pitch: 0.3 },
  builds: { at: onOrbit(-1.15, 50), radius: 4, frame: 6.1, yaw: 0, pitch: 0.24 },
  arcade: { at: onOrbit(3.85, 44), radius: 3.8, frame: 7.4, yaw: 0, pitch: 0.2 },
  cards: { at: [0, 0, 0], radius: 0, frame: 60, yaw: 2.4, pitch: 0.62 },
};
// Look at each planet from its sunward side, turned enough to keep a visible night edge.
for (const [id, turn] of [['workshop', 0.95], ['open-source', -0.9], ['builds', 0.95], ['arcade', -0.9]] as const) {
  const [x, , z] = PLACES[id].at;
  PLACES[id].yaw = Math.atan2(-x, -z) + turn;
}
const PLANETS = ['workshop', 'open-source', 'builds', 'arcade'];

const lighting: Lighting = {
  light: [0, 0, 0],
  lightColor: [0.9, 0.88, 0.76],
  fillDir: [0, 0.6, 0.8],
  fillColor: [0.27, 0.27, 0.42],
  ambient: [0.10, 0.10, 0.17],
  falloff: 0,
};

const ramp = (stops: [number, V3][], x: number): V3 => {
  for (let i = 1; i < stops.length; i++) {
    if (x <= stops[i][0]) return mix3(stops[i - 1][1], stops[i][1], clamp((x - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])));
  }
  return stops[stops.length - 1][1];
};
const relief = (seed: number, freq: number) => (d: V3) =>
  noise(d[0] * freq + seed, d[1] * freq + seed, d[2] * freq + seed) * 0.68 + noise(d[0] * freq * 2.3 + seed, d[1] * freq * 2.3, d[2] * freq * 2.3 + seed) * 0.32;

function terrain(g: Geo, radius: number, seed: number, freq: number, sea: number, stops: [number, string][], water: [string, string]) {
  const height = relief(seed, freq);
  const colors = stops.map(([t, c]) => [t, hex(c)] as [number, V3]);
  const deep = hex(water[0]), shallow = hex(water[1]);
  const ground = (d: V3) => Math.max(0, height(d) - sea) * 0.34;
  g.planet(4, radius, (d) => {
    const h = height(d);
    if (h < sea) return { h: 0, color: mix3(deep, shallow, clamp((h - sea + 0.2) / 0.2)), kind: KIND.water };
    return { h: ground(d), color: ramp(colors, h), kind: KIND.terrain };
  });
  return { height, surface: (d: V3) => radius * (1 + ground(d)), land: (d: V3) => height(d) > sea + 0.015 };
}

/** Scatter props over dry land, skipping the poles when asked. */
function scatter(g: Geo, land: ReturnType<typeof terrain>, seed: number, count: number, place: (g: Geo, i: number, next: () => number) => void) {
  const next = random(seed);
  let placed = 0;
  for (let i = 0; i < 400 && placed < count; i++) {
    const d = norm([next() * 2 - 1, next() * 1.9 - 0.95, next() * 2 - 1]);
    if (!land.land(d)) continue;
    g.within(stand(mul(d, land.surface(d) - 0.03), d, next() * 6.28), () => place(g, placed, next));
    placed++;
  }
}

export class Galaxy {
  nodes: Node[] = [];
  /** While a sample request is travelling, only its current handoff is drawn. */
  route: [string, string] | undefined;
  /** Per-node emphasis, eased towards 1 for the current selection. */
  private emphasis = new Map<string, number>();
  private sun: Mesh;
  private planets: Record<string, Mesh> = {};
  private rings: Mesh[] = [];
  private pylons: { dir: V3; lat: number }[] = [];
  private pylon: [Mesh, Mesh];
  private shuttle: Mesh;
  private pack: Mesh;
  packAt: V3 = [18, 8.4, 10];
  private rocks: Mesh;
  private stars: Points;
  private dust: Points;
  private orbits: Mesh[];
  private lanes: Mesh[];
  private ringFill = 0;
  private pulseStart = 0;
  private pulseKey = '';

  constructor(private engine: Engine, private data: { roles: { id: string; to: string[] }[]; cache: { before: number; after: number }; pulls: string[]; reviewTests: Record<string, number>; cabinets: string[] }) {
    const build = (make: (g: Geo) => void) => { const g = new Geo(); make(g); return engine.mesh(g); };
    this.sun = build((g) => g.planet(4, 1, () => ({ h: 0, color: hex(LIME), kind: KIND.sun })));
    this.planets.workshop = build((g) => this.workshop(g));
    this.planets['open-source'] = build((g) => this.openSource(g));
    this.planets.builds = build((g) => this.builds(g));
    this.planets.arcade = build((g) => this.arcade(g));
    this.pylon = [false, true].map((on) => build((g) => {
      g.tube(0, 0, 0, 0.13, 0.05, 0.75, { color: '#e8ecf5' }, 6);
      g.box(0, 0.12, 0, 0.36, 0.12, 0.36, { color: '#39406b' });
      g.ball(0, 0.88, 0, 0.17, on ? { color: '#4dff9d', glow: 1 } : { color: '#5a5f86' }, 1);
    })) as [Mesh, Mesh];
    this.shuttle = build((g) => {
      g.tube(0, 0, 0, 0.2, 0.05, 0.7, { color: '#f1eee4' }, 7, rotX(Math.PI / 2));
      g.box(0, 0, 0.05, 0.9, 0.05, 0.3, { color: '#ff6b6b' });
      g.box(0, 0.12, 0.05, 0.05, 0.26, 0.24, { color: '#ff6b6b' });
      g.ball(0, 0, -0.06, 0.15, { color: LIME, glow: 1 }, 1);
    });
    this.pack = build((g) => {
      g.box(0, 0, 0, 1.55, 2.25, 0.2, { color: LIME, glow: 0.28 });
      g.box(0, 0.82, 0.04, 1.68, 0.3, 0.22, { color: '#ffd84a', glow: 0.55 });
      g.ball(0, -0.15, 0.14, 0.38, { color: '#f8ffe0', glow: 0.4 }, 1);
    });
    this.rocks = build((g) => {
      const next = random(77);
      for (let i = 0; i < 150; i++) {
        const a = next() * 6.283, r = 60 + next() * 9, s = 0.12 + next() ** 3 * 0.75;
        g.within(mat(move(Math.cos(a) * r, (next() - 0.5) * 3, Math.sin(a) * r), rotX(next() * 6), rotZ(next() * 6)), () => g.ball(0, 0, 0, s, { color: next() > 0.5 ? '#6d6480' : '#8a7f78', kind: KIND.terrain }, 0, 0.75));
      }
    });
    // Data rings: each tile lights when its position is below the measured hit rate.
    this.rings = [[6.1, '#4affea'], [7.1, LIME]].map(([r, color]) => build((g) => {
      const n = 250;
      for (let i = 0; i < n; i++) {
        const a = -(i / n) * Math.PI * 2;
        g.box(0, 0, 0, 0.3, 0.07, ((r as number) * Math.PI * 2) / n - 0.045, { color: color as string, glow: 0.9, kind: KIND.fill, t: (i + 0.5) / n }, mat(rotY(-a), move(r as number, 0, 0)));
      }
    }));
    this.addNodes(build);
    const circle = (r: number, tilt?: (a: number) => number): V3[] => Array.from({ length: 121 }, (_, i) => { const a = (i / 120) * Math.PI * 2; return [Math.cos(a) * r, tilt?.(a) ?? 0, Math.sin(a) * r]; });
    this.orbits = PLANETS.map((id) => engine.path(circle(Math.hypot(...PLACES[id].at))));
    this.lanes = [0, 1, 2, 3, 4].map((i) => engine.path(circle(6.9 + i * 1.12, (a) => Math.sin(a * 2 + i) * 0.35)));
    [this.stars, this.dust] = this.cosmos();
  }

  private workshop(g: Geo) {
    const land = terrain(g, 4, 3.7, 1.7, 0.47, [[0.47, '#f0c987'], [0.52, '#2fbf9b'], [0.64, '#1d8f86'], [0.74, '#8d5bd6'], [0.9, '#d9b6ff']], ['#2a1f86', '#4b5be0']);
    const roofs = ['#ff7a59', '#ffd84a', '#ff7ad1', '#69d2ff'];
    scatter(g, land, 5, 24, (b, i, next) => {
      const h = 0.34 + next() * 0.5;
      b.box(0, h / 2, 0, 0.46, h, 0.42, { color: '#f4eee0' });
      b.tube(0, h, 0, 0.42, 0, 0.34, { color: roofs[i % 4] }, 4, rotY(Math.PI / 4));
      b.box(0, h * 0.5, 0.22, 0.13, 0.17, 0.02, { color: '#ffe27a', glow: 0.9 });
      if (i % 3 === 0) { b.box(0.13, h + 0.3, 0, 0.1, 0.34, 0.1, { color: '#b9785a' }); b.ball(0.13, h + 0.6, 0, 0.12, { color: '#dfe2f5' }, 0); }
    });
    scatter(g, land, 9, 34, (b, i, next) => {
      const h = 0.3 + next() * 0.4;
      b.tube(0, 0, 0, 0.045, 0.035, h, { color: '#7a4a2a' }, 5);
      b.tube(0, h * 0.7, 0, 0.24, 0, 0.55, { color: i % 4 ? '#39d98a' : '#ff9adf' }, 5);
    });
    scatter(g, land, 14, 9, (b, i) => b.within(size(0.32), () => robot(b, roofs[i % 4])));
  }

  private openSource(g: Geo) {
    const land = terrain(g, 3.9, 11.2, 1.9, 0.42, [[0.42, '#2b1622'], [0.5, '#7a2b1c'], [0.6, '#c9501f'], [0.72, '#f08a35'], [0.88, '#ffd27a']], ['#0c4c58', '#12a3a0']);
    scatter(g, land, 31, 16, (b, _i, next) => {
      const s = 0.5 + next() * 0.8;
      b.within(size(s), () => {
        b.tube(0, 0, 0, 0.17, 0.12, 0.7, { color: '#4affea', glow: 0.25 }, 5);
        b.tube(0, 0.7, 0, 0.12, 0, 0.22, { color: '#4affea', glow: 0.4 }, 5);
        b.tube(0.16, 0, 0.05, 0.1, 0, 0.55, { color: '#8f7bff', glow: 0.25 }, 5, rotZ(-0.5));
        b.tube(-0.14, 0, 0.08, 0.09, 0, 0.45, { color: '#c18bff', glow: 0.25 }, 5, rotZ(0.55));
      });
    });
    scatter(g, land, 40, 22, (b, i, next) => b.within(size(0.55 + next() * 0.4), () => crab(b, i % 3 ? '#ff6a3d' : '#ffb03d')));
    scatter(g, land, 52, 7, (b) => {
      b.ring(0.3, 0.09, mat(move(0, 0.34, 0), rotX(Math.PI / 2)), { color: '#c7cbdc' }, 12, 5);
      for (let i = 0; i < 8; i++) b.box(Math.cos(i * 0.785) * 0.42, 0.34 + Math.sin(i * 0.785) * 0.42, 0, 0.13, 0.13, 0.13, { color: '#c7cbdc' }, rotZ(i * 0.785));
    });
  }

  private builds(g: Geo) {
    const land = terrain(g, 4, 23.1, 1.5, 0.45, [[0.45, '#b9e2ff'], [0.52, '#5f8df0'], [0.66, '#3a45b8'], [0.84, '#b7ccff']], ['#101a55', '#2747b8']);
    for (let i = 0; i < 19; i++) {
      const d = fibonacci(i, 19);
      this.pylons.push({ dir: d, lat: Math.acos(d[1]) / Math.PI });
    }
    scatter(g, land, 61, 11, (b, i) => {
      b.tube(0, 0, 0, 0.08, 0.06, 0.4, { color: '#cfd6ea' }, 6);
      b.within(mat(move(0, 0.5, 0), rotZ(0.7), rotY(i)), () => {
        b.lathe([[0, 0], [0.24, 0.05], [0.42, 0.2]], move(0, 0, 0), { color: '#ffffff' }, 10);
        b.tube(0, 0, 0, 0.02, 0.02, 0.34, { color: '#39406b' }, 4);
        b.ball(0, 0.38, 0, 0.06, { color: '#ff7a59', glow: 0.9 }, 0);
      });
    });
    scatter(g, land, 66, 14, (b, i) => b.within(size(0.36), () => robot(b, i % 2 ? '#5dffa0' : '#69d2ff', i % 2 ? roleProps.tester.prop : roleProps.builder.prop)));
    // Ice blocks being assembled.
    scatter(g, land, 71, 12, (b, _i, next) => {
      const s = 0.2 + next() * 0.16;
      for (let k = 0; k < 3; k++) b.box((next() - 0.5) * 0.08, s * (k + 0.5), 0, s, s * 0.94, s, { color: k % 2 ? '#bfe2ff' : '#f4fbff' }, rotY(next()));
    });
  }

  private arcade(g: Geo) {
    const land = terrain(g, 3.8, 37.4, 1.6, 0.44, [[0.44, '#ffcf6b'], [0.52, '#ff7ab8'], [0.64, '#c43fa0'], [0.78, '#6a2fb0'], [0.9, '#ffd8f0']], ['#1b1450', '#3d3bd0']);
    const lights = ['#4affea', '#ffd84a', LIME, '#ff9adf'];
    scatter(g, land, 81, 20, (b, i) => b.within(size(0.3), () => cabinet(b, lights[i % 4])));
    // Light posts and prize blocks along the midway.
    scatter(g, land, 88, 26, (b, i, next) => {
      const h = 0.35 + next() * 0.4;
      b.tube(0, 0, 0, 0.03, 0.03, h, { color: '#2c2350' }, 5);
      b.ball(0, h + 0.06, 0, 0.09, { color: lights[i % 4], glow: 1, kind: KIND.blink, t: (i % 6) / 6 }, 1);
    });
    scatter(g, land, 93, 12, (b, i, next) => b.box(0, 0.14, 0, 0.26, 0.26, 0.26, { color: lights[(i + 1) % 4], glow: 0.3 }, rotY(next() * 3)));
  }

  private addNodes(build: (make: (g: Geo) => void) => Mesh) {
    const e = this.engine;
    const facing = (mesh: Mesh) => (at: V3, scale: number) => {
      const yaw = Math.atan2(e.camera.eye[0] - at[0], e.camera.eye[2] - at[2]);
      e.drawMesh(mesh, mat(move(...at), rotY(yaw), move(0, -0.75 * scale, 0), size(scale)), { rim: [0.1, 0.1, 0.16] });
    };
    // Packages around the sun. A slight tilt keeps them from hiding behind one another.
    ['audit', 'phone', 'agents', 'fractional', 'grok'].forEach((id, i) => {
      const mesh = build(satellites[id]);
      const radius = 6.9 + i * 1.12;
      const phase = [0.95, 2.35, 3.75, 5.35, 0.05][i];
      this.nodes.push({
        id, chapter: 'consulting', radius: 1.3, at: [0, 0, 0], scale: 1,
        orbit: (t) => {
          const a = phase + t * (0.075 - i * 0.008);
          return [Math.cos(a) * radius, Math.sin(a * 2 + i) * 0.35, Math.sin(a) * radius];
        },
        draw: (at, s) => {
          const yaw = Math.atan2(e.camera.eye[0] - at[0], e.camera.eye[2] - at[2]);
          e.drawMesh(mesh, mat(move(...at), rotY(yaw + Math.sin(e.time * 0.5 + i) * 0.35), size(s)), { rim: [0.16, 0.2, 0.08], boost: 1.12 });
        },
      });
    });
    // Workshop roles: the owner and Chief of Staff ride highest, benches share the outer ring.
    const pod = (g: Geo, accent: string) => {
      g.tube(0, -0.16, 0, 0.62, 0.8, 0.14, { color: '#2c3157' }, 10);
      g.ring(0.8, 0.045, move(0, -0.05, 0), { color: accent, glow: 0.85 }, 16, 4);
    };
    const w = PLACES.workshop.at;
    const count = this.data.roles.length - 3;
    this.data.roles.forEach((role, i) => {
      const { accent, prop } = roleProps[role.id];
      const mesh = build((g) => { pod(g, accent); robot(g, accent, prop); });
      const orbit = (t: number): V3 => {
        if (role.id === 'captain') return add(w, [0, 6.35 + Math.sin(t * 0.8) * 0.08, 0]);
        if (i < 3) {
          const a = i * Math.PI + 0.6 + t * 0.12;
          return add(w, [Math.cos(a) * 3.5, 4.55, Math.sin(a) * 3.5]);
        }
        const a = ((i - 3) / count) * Math.PI * 2 + t * 0.06;
        return add(w, [Math.cos(a) * 6.3, Math.sin(a + 0.8) * 1.25 - 0.2, Math.sin(a) * 6.3]);
      };
      this.nodes.push({ id: role.id, chapter: 'workshop', radius: 0.95, at: [0, 0, 0], scale: role.id === 'captain' ? 0.92 : 0.72, orbit, draw: facing(mesh) });
    });
    const eveMoon = build((g) => {
      g.planet(3, 1.15, (d) => { const n = relief(40, 2.4)(d); return { h: n * 0.12, color: mix3(hex('#d14f7a'), hex('#ffc2d1'), n) }; });
      g.within(move(0, 1.18, 0), () => phone(g, '#e23d4f'));
      for (let i = 1; i <= 3; i++) g.ring(0.5 + i * 0.26, 0.03, mat(move(0, 2.05, 0), rotX(Math.PI / 2), rotY(-2.36)), { color: LIME, glow: 0.9, kind: KIND.blink, t: i * 0.16 }, 14, 4, 1.57);
    });
    this.nodes.push({ id: 'eve', chapter: 'workshop', radius: 1.6, at: [0, 0, 0], scale: 0.85, draw: facing(eveMoon), orbit: (t) => { const a = 2.2 + t * 0.045; return add(w, [Math.cos(a) * 8.4, 2.9, Math.sin(a) * 8.4]); } });

    // Open source: the cache core, then one monolith per selected pull request.
    const o = PLACES['open-source'];
    this.nodes.push({ id: 'cache', chapter: 'open-source', radius: 0, at: o.at, scale: 1, orbit: () => o.at, draw: () => {} });
    this.data.pulls.forEach((id, i) => {
      const d = norm(add(fibonacci(i * 2 + 2, this.data.pulls.length * 2 + 3), [0, 0.12, 0]));
      const mesh = build((g) => {
        const h = 1.25 + (i % 3) * 0.22;
        g.box(0, h / 2, 0, 0.42, h, 0.3, { color: '#1c1830' });
        for (let k = 0; k < 5; k++) for (const s of [-1, 1]) g.box(0, 0.22 + k * 0.2, s * 0.156, 0.26, 0.09, 0.02, { color: k <= i % 5 ? LIME : '#ff9a3d', glow: 0.95 });
        g.box(0, h + 0.05, 0, 0.54, 0.1, 0.42, { color: '#ff6a3d', glow: 0.3 });
        g.ball(0, h + 0.28, 0, 0.12, { color: LIME, glow: 1, kind: KIND.blink, t: i / 7 }, 1);
      });
      const local = mul(d, o.radius * 1.02);
      this.nodes.push({
        id, chapter: 'open-source', radius: 0.75, at: [0, 0, 0], scale: 1,
        orbit: (t) => add(o.at, point(rotY(t * 0.05), mul(d, o.radius + 1))),
        draw: (_at, s) => e.drawMesh(mesh, mat(move(...o.at), rotY(e.time * 0.05), stand(local, d), size(s))),
      });
    });
    this.addCabinets(build, facing);
  }

  private addCabinets(build: (make: (g: Geo) => void) => Mesh, facing: (mesh: Mesh) => (at: V3, scale: number) => void) {
    const colors = ['#ff9a3d', '#69d2ff', '#ff6b6b', LIME, '#c18bff', '#4affea', '#ffd84a', '#ff9adf'];
    const c = PLACES.arcade.at, n = this.data.cabinets.length;
    this.data.cabinets.forEach((id, i) => {
      const mesh = build((g) => cabinet(g, colors[i % 8]));
      this.nodes.push({
        id, chapter: 'arcade', radius: 0.95, at: [0, 0, 0], scale: 0.82, draw: facing(mesh),
        orbit: (t) => { const a = (i / n) * Math.PI * 2 + t * 0.06; return add(c, [Math.cos(a) * 5.3, Math.sin(a + 0.6) * 1.7 + 0.3, Math.sin(a) * 5.3]); },
      });
    });
  }

  private cosmos(): [Points, Points] {
    const next = random(1234);
    const stars: number[] = [];
    const tints: V3[] = [[1, 1, 1], [0.7, 0.78, 1], [1, 0.86, 0.66], [0.8, 1, 0.55], [1, 0.62, 0.72]];
    const dir = (): V3 => norm([next() + next() - 1, next() + next() - 1, next() + next() - 1]);
    for (let i = 0; i < 2600; i++) {
      const p = mul(dir(), 700), c = mul(tints[next() < 0.6 ? 0 : Math.floor(next() * 5)], 0.25 + next() ** 2 * 0.75);
      stars.push(...p, next() < 0.9 ? 1 : 2, ...c, next());
    }
    // A handful of distant spiral galaxies.
    for (let k = 0; k < 9; k++) {
      const d = dir(), c = mul(norm([d[0], d[1] * 0.45, d[2]]), 640), tint = tints[1 + (k % 4)];
      const frame = mat(stand(c, dir()), size(10 + next() * 20));
      for (let i = 0; i < 230; i++) {
        const r = next() ** 0.8, a = r * 7 + (i % 2) * Math.PI + (next() - 0.5) * 0.7;
        stars.push(...point(frame, [Math.cos(a) * r, 0, Math.sin(a) * r]), 1, ...mul(mix3([1, 0.95, 0.8], tint, r), 0.3 + (1 - r) * 0.65), next());
      }
    }
    const dust: number[] = [];
    const belt = (n: number, r0: number, r1: number, h: number, colors: string[], bright: number) => {
      for (let i = 0; i < n; i++) {
        const a = next() * 6.283, r = r0 + (r1 - r0) * (next() + next()) * 0.5;
        dust.push(Math.cos(a) * r, (next() + next() - 1) * h, Math.sin(a) * r, 0.05 + next() * 0.06, ...mul(hex(colors[i % colors.length]), bright * (0.35 + next() * 0.65)), next());
      }
    };
    belt(1500, 14, 21, 0.7, ['#8a7bd6', '#4b5be0', '#cfd6ff'], 0.6);
    belt(2600, 57, 74, 2.2, ['#8a7bd6', '#c18bff', '#6d6480', '#ffd2a0'], 0.75);
    belt(900, 25, 52, 5, ['#4b5be0', '#ffffff'], 0.45);
    return [this.engine.points(stars, false), this.engine.points(dust, true, 0.03)];
  }

  /** Where the camera wants to be for a chapter, before user drag and easing. */
  view(id: string, aspect: number, selected: Node | undefined, orbit: { yaw: number; pitch: number }, panel: number): Camera {
    const place = PLACES[id];
    const portrait = aspect < 0.95;
    const fov = 0.62;
    const half = Math.tan(fov / 2);
    const roomW = portrait ? 1.06 : 0.62, roomH = portrait ? Math.max(0.34, 0.9 - panel) : 0.9;
    let frame = place.frame;
    let target = id === 'workshop' ? add(place.at, [0, 0.9, 0]) : place.at;
    if (selected && selected.radius > 0) {
      target = mix3(target, selected.at, id === 'consulting' ? 0.3 : 0.24);
      frame *= id === 'consulting' ? 0.8 : 0.9;
    }
    const distance = Math.max(frame / (half * roomH), frame / (half * aspect * roomW));
    const yaw = place.yaw + orbit.yaw, pitch = clamp(place.pitch + orbit.pitch, -1.1, 1.35);
    const eye = add(target, mul([Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)], distance));
    const shift: [number, number] = id === 'cards' ? [0, 0] : portrait ? [0, panel * 0.96 - 0.06] : id === 'launch' ? [0.2, 0.16] : [0.37, 0];
    return { eye, target, fov, shift };
  }

  node(chapter: string, id: string | undefined) {
    return this.nodes.find((n) => n.chapter === chapter && n.id === id);
  }

  update(time: number, dt: number, chapter: string, selected: string | undefined, instant: boolean) {
    for (const n of this.nodes) {
      n.at = n.orbit(time);
      const goal = n.chapter === chapter && n.id === selected ? 1 : 0;
      const now = this.emphasis.get(n.id) ?? 0;
      this.emphasis.set(n.id, instant ? goal : now + (goal - now) * (1 - Math.exp(-dt * 7)));
    }
    const wanted = chapter === 'open-source' || chapter === 'cards' ? 1 : 0;
    this.ringFill = instant ? 1 : clamp(this.ringFill + (wanted ? dt / 2.2 : -dt));
    const key = chapter === 'builds' ? `${selected}` : '';
    if (key !== this.pulseKey) { this.pulseKey = key; this.pulseStart = time; }
    this.packAt = [Math.cos(time * 0.07) * 18, 8.2 + Math.sin(time * 0.13) * 1.1, Math.sin(time * 0.07) * 18];
  }

  /** Nearest tour stop under a screen point, including the floating card pack. */
  stopAt(clientX: number, clientY: number, width: number, height: number): string | undefined {
    const hits: { id: string; d: number }[] = [];
    const consider = (id: string, at: V3, radius: number) => {
      const p = this.screen(at);
      if (!p.visible || (id !== 'cards' && this.hidden(at))) return;
      const edge = this.screen([at[0] + radius, at[1], at[2]]);
      const reach = Math.max(34, Math.hypot((edge.x - p.x) * width, (edge.y - p.y) * height) * 1.2);
      const d = Math.hypot(p.x * width - clientX, p.y * height - clientY);
      if (d < reach) hits.push({ id, d });
    };
    consider('consulting', PLACES.consulting.at, PLACES.consulting.radius);
    for (const id of PLANETS) consider(id, PLACES[id].at, PLACES[id].radius);
    consider('cards', this.packAt, 2.6);
    hits.sort((a, b) => a.d - b.d);
    return hits[0]?.id;
  }

  /** True when a planet or the sun hides the point from the camera. */
  hidden(at: V3): boolean {
    const eye = this.engine.camera.eye;
    const ray = sub(at, eye), length = len(ray), d = mul(ray, 1 / length);
    return ['consulting', ...PLANETS].some((id) => {
      const { at: center, radius } = PLACES[id];
      const to = sub(center, eye), along = dot(to, d);
      if (along <= 0 || along > length - radius * 0.35) return false;
      return len(sub(to, mul(d, along))) < radius * 0.96;
    });
  }

  /** Skip work for things well outside the frame. */
  private inView(at: V3, radius: number) {
    const [x, y, w] = project(this.engine.vp, at);
    const slack = 1 + (radius * 4) / Math.max(w, 0.1);
    return w > -radius && Math.abs(x) < slack && Math.abs(y) < slack;
  }

  screen(at: V3): { x: number; y: number; visible: boolean } {
    const [x, y, w] = project(this.engine.vp, at);
    return { x: x * 0.5 + 0.5, y: 0.5 - y * 0.5, visible: w > 0 && Math.abs(x) < 1.05 && Math.abs(y) < 1.05 };
  }

  draw(chapter: string, selected: string | undefined, still: boolean) {
    const e = this.engine, t = e.time;
    e.lighting = { ...lighting, fillDir: norm(sub(e.camera.eye, e.camera.target)) };
    e.drawPoints(this.stars, e.camera.eye);
    e.drawPoints(this.dust, [0, 0, 0]);

    e.drawMesh(this.sun, mat(rotY(t * 0.03), size(PLACES.consulting.radius)));
    e.drawMesh(this.rocks, rotY(t * 0.004));
    if (chapter !== 'cards') {
      const yaw = Math.atan2(e.camera.eye[0] - this.packAt[0], e.camera.eye[2] - this.packAt[2]);
      e.drawMesh(this.pack, mat(move(...this.packAt), rotY(yaw), rotZ(still ? 0 : Math.sin(t * 0.7) * 0.08)), { rim: [0.2, 0.28, 0.08], boost: 1.08 });
    }
    const spin: Record<string, number> = { workshop: t * 0.035, 'open-source': t * 0.05, builds: t * 0.03, arcade: t * 0.04 };
    const tests = this.data.reviewTests[selected ?? ''] ?? this.pylons.length;
    const elapsed = t - this.pulseStart;
    const pulse = still ? 1.4 : (elapsed % 6) / 4;
    for (const id of PLANETS) {
      const p = PLACES[id];
      const rim: V3 = id === 'workshop' ? [0.22, 0.12, 0.5] : id === 'open-source' ? [0.5, 0.17, 0.05] : id === 'arcade' ? [0.45, 0.1, 0.4] : [0.06, 0.15, 0.42];
      const active = id === 'builds' && chapter === 'builds' && pulse < 1.25;
      e.drawMesh(this.planets[id], mat(move(...p.at), rotY(spin[id])), { rim, pulse: active ? pulse : -1, pulseColor: [0.25, 1, 0.55] });
    }
    const b = PLACES.builds;
    this.pylons.forEach(({ dir, lat }, i) => {
      if (i >= tests) return;
      // Each pylon turns green as the first pulse reaches it, then stays lit.
      const lit = chapter !== 'builds' || still || elapsed / 4 > lat;
      e.drawMesh(this.pylon[lit ? 1 : 0], mat(move(...b.at), rotY(spin.builds), stand(mul(dir, b.radius * 1.03), dir), size(chapter === 'builds' ? 1 : 0.8)));
    });
    const o = PLACES['open-source'].at;
    const eased = 1 - (1 - this.ringFill) ** 3;
    const { before, after } = this.data.cache;
    [before, after].forEach((rate, i) => {
      e.drawMesh(this.rings[i], mat(move(...o), rotZ(0.32), rotX(0.22), rotY(t * (i ? 0.05 : -0.04) + 1.2)), { fill: (rate / 100) * eased });
    });
    for (const n of this.nodes) {
      if (!this.inView(n.at, 2.5)) continue;
      const s = this.emphasis.get(n.id) ?? 0;
      n.draw(n.at, n.scale * (1 + s * 0.26));
    }
    for (let i = 0; i < 4; i++) {
      const r = [19, 33, 44, 55][i], a = i * 1.9 - t * (0.05 - i * 0.007);
      const at = (k: number): V3 => [Math.cos(a + k) * r, 1.2 + Math.sin(a * 3) * 0.4, Math.sin(a + k) * r];
      const d = norm(sub(at(-0.01), at(0)));
      e.drawMesh(this.shuttle, mat(move(...at(0)), rotY(Math.atan2(d[0], d[2]))));
      e.drawRibbon([0, 1, 2, 3, 4, 5, 6].map((k) => at(0.004 + (k * 1.1) / r)), [0.5, 0.75, 0.12], 0.35, 1.4);
    }

    // Translucent layers last: orbits, handoffs, and atmospheres.
    for (const orbit of this.orbits) e.drawRibbon(orbit, [0.62, 0.66, 0.95], chapter === 'launch' || chapter === 'cards' ? 0.42 : 0.25, 1.1);
    for (const lane of this.lanes) e.drawRibbon(lane, [0.71, 1, 0.12], chapter === 'consulting' ? 0.32 : 0.12, 1.1);
    if (chapter === 'workshop') this.handoffs(selected);
    e.drawHalo(PLACES.consulting.at, 10.5, [0.55, 0.62, 0.08], 0.85, 0.36);
    e.drawHalo(PLACES.consulting.at, 6.2, [1, 0.62, 0.15], 0.5, 0.62);
    const air: [string, V3][] = [['workshop', [0.30, 0.16, 0.95]], ['open-source', [0.85, 0.20, 0.08]], ['builds', [0.12, 0.42, 1]], ['arcade', [0.8, 0.16, 0.7]]];
    for (const [id, color] of air) e.drawHalo(PLACES[id].at, PLACES[id].radius * 1.62, color, 0.62, 0.6);
  }

  private handoffs(selected: string | undefined) {
    const role = this.data.roles.find((r) => r.id === selected);
    const targets = selected === 'eve' ? ['captain'] : (role?.to ?? []);
    const from = this.node('workshop', this.route?.[0] ?? selected);
    if (!from) return;
    const center = PLACES.workshop.at;
    for (const id of this.route ? [this.route[1]] : targets) {
      const to = this.node('workshop', id);
      if (!to) continue;
      // Bow each arc outwards so it clears the planet.
      const a = sub(from.at, center), b = sub(to.at, center);
      const lift = Math.max(len(a), len(b)) * (1.05 + 0.1 * Math.max(0, -dot(norm(a), norm(b))));
      const path = Array.from({ length: 33 }, (_, i): V3 => {
        const s = i / 32, m = mix3(a, b, s), l = len(m);
        const d: V3 = l > 0.6 ? norm(m) : norm(add(m, [0, 1, 0]));
        const r = l + (Math.max(l, lift) - l) * Math.sin(Math.PI * s);
        return add(center, mul(d, r));
      });
      this.engine.drawRibbon(path, [0.71, 1, 0.12], 0.95, 2.4, 3);
    }
  }
}

export type { M4 };
