// Little characters and props shared by the desk and the worlds. Everything stands on y = 0.
import { KIND, type Geo } from './geometry';
import { mat, move, rotX, rotY, rotZ, size, type M4 } from './math';

const SHELL = '#f1eee4';
const DARK = '#141722';
export const LIME = '#b5ff1f';

/** Blocky helper about 1.6 units tall, facing +Z. */
export function robot(g: Geo, accent: string, prop: (g: Geo) => void = () => {}) {
  g.box(-0.2, 0.1, 0, 0.2, 0.2, 0.3, { color: DARK });
  g.box(0.2, 0.1, 0, 0.2, 0.2, 0.3, { color: DARK });
  g.box(0, 0.5, 0, 0.72, 0.62, 0.5, { color: SHELL });
  g.box(0, 0.46, 0.26, 0.36, 0.26, 0.03, { color: accent, glow: 0.35 });
  g.box(0, 1.12, 0, 0.92, 0.62, 0.66, { color: SHELL });
  g.box(0, 1.12, 0.34, 0.74, 0.42, 0.03, { color: DARK });
  g.box(-0.17, 1.14, 0.365, 0.12, 0.17, 0.02, { color: LIME, glow: 0.9 });
  g.box(0.17, 1.14, 0.365, 0.12, 0.17, 0.02, { color: LIME, glow: 0.9 });
  g.box(-0.47, 0.52, 0.04, 0.15, 0.46, 0.2, { color: SHELL });
  g.box(0.47, 0.52, 0.04, 0.15, 0.46, 0.2, { color: SHELL });
  prop(g);
}

const antenna = (g: Geo, color: string) => {
  g.tube(0, 1.42, 0, 0.03, 0.03, 0.26, { color: DARK }, 5);
  g.ball(0, 1.74, 0, 0.1, { color, glow: 0.8 }, 1);
};
const held = (m: M4) => mat(move(0.62, 0.55, 0.3), m);

/** One recognisable tool per workshop role. */
export const roleProps: Record<string, { accent: string; prop: (g: Geo) => void }> = {
  captain: { accent: '#ffcf4a', prop: (g) => {
    g.tube(0, 1.42, 0, 0.5, 0.5, 0.1, { color: '#20294f' }, 10);
    g.tube(0, 1.5, 0, 0.42, 0.55, 0.24, { color: SHELL }, 10);
    g.box(0, 1.46, 0.5, 0.6, 0.05, 0.3, { color: DARK });
    g.ball(0, 1.62, 0.5, 0.08, { color: '#ffcf4a', glow: 0.8 }, 0);
  } },
  cos: { accent: '#7fb4ff', prop: (g) => {
    antenna(g, '#7fb4ff');
    g.box(0.6, 0.62, 0.32, 0.42, 0.55, 0.05, { color: '#b9854f' });
    g.box(0.6, 0.6, 0.355, 0.34, 0.44, 0.02, { color: '#ffffff', glow: 0.2 });
  } },
  connector: { accent: '#ff9a3d', prop: (g) => {
    antenna(g, '#ff9a3d');
    g.ring(0.3, 0.06, held(rotX(Math.PI / 2)), { color: '#ff9a3d' }, 14, 5);
  } },
  builder: { accent: '#ffb02e', prop: (g) => {
    g.lathe([[0.56, 1.42], [0.5, 1.48], [0.4, 1.68], [0, 1.78]], move(0, 0, 0), { color: '#ffb02e' }, 10);
    g.tube(0.62, 0.3, 0.3, 0.04, 0.04, 0.6, { color: '#8d5a34' }, 5);
    g.box(0.62, 0.95, 0.3, 0.34, 0.16, 0.16, { color: '#aab2c4' });
  } },
  tester: { accent: '#5dffa0', prop: (g) => {
    antenna(g, '#5dffa0');
    g.ring(0.22, 0.05, mat(move(0.62, 0.95, 0.34), rotX(Math.PI / 2)), { color: '#5dffa0', glow: 0.4 }, 14, 5);
    g.tube(0.62, 0.4, 0.34, 0.04, 0.04, 0.34, { color: DARK }, 5);
  } },
  integrations: { accent: '#c18bff', prop: (g) => {
    antenna(g, '#c18bff');
    g.box(0.58, 0.6, 0.36, 0.52, 0.36, 0.06, { color: '#ffffff' });
    g.box(0.58, 0.68, 0.4, 0.3, 0.03, 0.02, { color: '#c18bff' }, rotZ(0.5));
    g.box(0.58, 0.68, 0.4, 0.3, 0.03, 0.02, { color: '#c18bff' }, rotZ(-0.5));
  } },
  career: { accent: '#e2a06a', prop: (g) => {
    g.box(0.62, 0.36, 0.2, 0.5, 0.36, 0.18, { color: '#9a5f35' });
    g.box(0.62, 0.58, 0.2, 0.2, 0.08, 0.08, { color: DARK });
  } },
  work: { accent: '#69d2ff', prop: (g) => {
    antenna(g, '#69d2ff');
    [0.3, 0.46, 0.62].forEach((y, i) => g.box(0.6, y, 0.3, 0.44, 0.1, 0.34, { color: ['#69d2ff', '#ffffff', '#4a7bd0'][i] }));
  } },
  travel: { accent: '#ff6b6b', prop: (g) => {
    g.box(0, 0.62, -0.32, 1.7, 0.08, 0.4, { color: '#ff6b6b' });
    g.box(0, 0.8, -0.4, 0.08, 0.4, 0.3, { color: '#ffffff' });
  } },
  finances: { accent: '#ffd84a', prop: (g) => {
    g.tube(0.62, 0.62, 0.28, 0.27, 0.27, 0.09, { color: '#ffd84a', glow: 0.35 }, 12, rotX(Math.PI / 2));
  } },
  social: { accent: '#ff7ad1', prop: (g) => {
    g.tube(0.56, 0.66, 0.24, 0.07, 0.3, 0.5, { color: '#ff7ad1' }, 10, rotX(1.2));
  } },
  websites: { accent: '#4affea', prop: (g) => {
    g.box(0.6, 0.66, 0.32, 0.62, 0.46, 0.05, { color: DARK });
    g.box(0.6, 0.62, 0.35, 0.54, 0.3, 0.02, { color: '#4affea', glow: 0.5 });
  } },
  health: { accent: '#ff5470', prop: (g) => {
    g.box(0.6, 0.62, 0.32, 0.42, 0.14, 0.12, { color: '#ff5470', glow: 0.4 });
    g.box(0.6, 0.62, 0.32, 0.14, 0.42, 0.12, { color: '#ff5470', glow: 0.4 });
  } },
};

/** Handset resting on a rounded body: Eve's phone. */
export function phone(g: Geo, color: string) {
  g.lathe([[0.95, 0], [0.9, 0.2], [0.55, 0.62], [0, 0.66]], size(1, 1, 0.85), { color }, 8);
  g.tube(0, 0.36, 0.42, 0.3, 0.3, 0.08, { color: SHELL }, 12, rotX(0.75));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.box(Math.cos(a) * 0.2, 0.43 + Math.sin(a) * 0.14, 0.52 - Math.sin(a) * 0.13, 0.07, 0.06, 0.05, { color: DARK });
  }
  g.box(0, 0.88, 0, 1.5, 0.16, 0.22, { color: DARK });
  g.tube(-0.72, 0.66, 0, 0.27, 0.2, 0.24, { color: DARK }, 9);
  g.tube(0.72, 0.66, 0, 0.27, 0.2, 0.24, { color: DARK }, 9);
}

/** Small six-legged crab, a nod to ZeroClaw. */
/** An upright arcade cabinet, about 1.8 units tall, standing on the origin. */
export function cabinet(g: Geo, accent: string) {
  g.box(0, 0.42, -0.06, 0.94, 0.84, 0.8, { color: '#241c46' });
  g.box(0, 1.2, -0.2, 0.94, 0.8, 0.52, { color: '#241c46' });
  for (const x of [-0.49, 0.49]) {
    g.box(x, 0.85, -0.12, 0.06, 1.7, 0.78, { color: accent });
  }
  g.box(0, 1.2, 0.08, 0.74, 0.58, 0.05, { color: '#0b0d13' });
  g.box(0, 1.2, 0.115, 0.6, 0.44, 0.02, { color: accent, glow: 0.95 });
  g.box(0, 1.14, 0.13, 0.3, 0.06, 0.02, { color: '#0b0d13' });
  g.box(-0.1, 1.28, 0.13, 0.1, 0.1, 0.02, { color: '#0b0d13' });
  g.box(0.1, 1.28, 0.13, 0.1, 0.1, 0.02, { color: '#0b0d13' });
  g.box(0, 0.87, 0.26, 0.88, 0.09, 0.34, { color: '#3a2f6b' });
  g.tube(-0.22, 0.9, 0.28, 0.025, 0.025, 0.18, { color: '#e8ecf5' }, 5);
  g.ball(-0.22, 1.1, 0.28, 0.065, { color: '#ff6b6b' }, 1);
  g.ball(0.1, 0.93, 0.28, 0.045, { color: '#ffd84a', glow: 0.6 }, 0);
  g.ball(0.26, 0.93, 0.28, 0.045, { color: '#4affea', glow: 0.6 }, 0);
  g.box(0, 1.68, 0, 0.94, 0.2, 0.62, { color: '#f1eee4', glow: 0.7 });
  g.box(0, 1.68, 0.32, 0.6, 0.08, 0.02, { color: accent, glow: 0.8 });
  g.box(0, 0.42, 0.35, 0.22, 0.26, 0.02, { color: '#0b0d13' });
}

export function crab(g: Geo, color: string) {
  g.ball(0, 0.36, 0, 0.42, { color }, 1, 0.62);
  for (const s of [-1, 1]) {
    for (let i = -1; i <= 1; i++) g.box(s * 0.46, 0.18, i * 0.2, 0.3, 0.07, 0.07, { color }, rotZ(s * -0.6));
    g.ball(s * 0.46, 0.42, 0.42, 0.17, { color }, 1);
    g.box(s * 0.46, 0.55, 0.52, 0.08, 0.2, 0.1, { color }, rotX(0.5));
    g.tube(s * 0.14, 0.56, 0.2, 0.03, 0.03, 0.14, { color: DARK }, 4);
    g.ball(s * 0.14, 0.74, 0.2, 0.08, { color: SHELL, glow: 0.3 }, 0);
  }
}

/** The five consulting satellites, each about two units across and centred on the origin. */
export const satellites: Record<string, (g: Geo) => void> = {
  audit: (g) => {
    g.ring(0.8, 0.13, rotX(Math.PI / 2), { color: SHELL }, 26, 7);
    g.tube(0, 0, -0.03, 0.7, 0.7, 0.06, { color: '#2f7bd6', glow: 0.35 }, 22, rotX(Math.PI / 2));
    [-0.24, 0, 0.24].forEach((y, i) => g.box(-0.06 * i, y, 0.08, 0.7 - i * 0.16, 0.08, 0.04, { color: LIME, glow: 0.9 }));
    g.tube(0.6, -0.6, 0, 0.13, 0.16, 0.95, { color: '#ff8a3d' }, 8, rotZ(Math.PI + Math.PI / 4));
  },
  phone: (g) => {
    g.within(mat(move(0, -0.5, 0), size(1.05)), () => phone(g, '#e23d4f'));
    for (let i = 1; i <= 3; i++) g.ring(0.95 + i * 0.2, 0.025, mat(rotX(Math.PI / 2), rotY(-0.6)), { color: LIME, glow: 0.9, kind: KIND.blink, t: i * 0.16 }, 14, 4, 1.2);
  },
  agents: (g) => {
    g.tube(0, -0.75, 0, 1.15, 1.25, 0.14, { color: '#3a3f66' }, 12);
    g.ring(1.2, 0.04, move(0, -0.6, 0), { color: LIME, glow: 0.9 }, 24, 4);
    [['#ff9a3d', -0.62, 0.25], ['#69d2ff', 0.62, 0.25], ['#c18bff', 0, -0.4]].forEach(([c, x, z]) =>
      g.within(mat(move(x as number, -0.6, z as number), size(0.72)), () => robot(g, c as string)));
  },
  fractional: (g) => {
    // Three of five weekday wedges are lit: "a few days a week".
    for (let i = 0; i < 5; i++) {
      const on = i < 3;
      const a = (i + 0.5) * ((Math.PI * 2) / 5);
      const m = mat(rotX(0.9), move(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12), rotY(-i * ((Math.PI * 2) / 5)));
      const paint = on ? { color: '#ffd84a', glow: 0.25 } : { color: '#4b4668' };
      g.lathe([[0, -0.22], [0.92, -0.22], [0.92, 0.22], [0, 0.22]], m, paint, 6, (Math.PI * 2) / 5);
    }
    g.ring(1.25, 0.05, rotX(0.9), { color: SHELL }, 30, 5);
  },
  grok: (g) => {
    g.box(0, 0, 0, 1.35, 1.05, 1, { color: '#8f7bff' });
    g.box(0, 0, 0.52, 1.1, 0.72, 0.04, { color: DARK });
    g.box(-0.26, 0.08, 0.55, 0.18, 0.26, 0.03, { color: LIME, glow: 1 });
    g.box(0.26, 0.08, 0.55, 0.18, 0.26, 0.03, { color: LIME, glow: 1 });
    g.box(0, -0.2, 0.55, 0.34, 0.06, 0.03, { color: LIME, glow: 1 });
    for (const s of [-1, 1]) g.tube(s * 0.68, 0, 0, 0.24, 0.2, 0.18, { color: SHELL }, 10, rotZ(-s * (Math.PI / 2)));
    g.tube(0, 0.52, 0, 0.04, 0.04, 0.34, { color: SHELL }, 5);
    g.ball(0, 0.94, 0, 0.13, { color: '#ff7ad1', glow: 0.9 }, 1);
  },
};
