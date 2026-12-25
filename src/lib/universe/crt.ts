// The computer's picture tube: a small canvas drawn with a hand-made 5×7 bitmap font.
// Each glyph is seven rows; each row is five bits written as one base-32 digit.
const FONT: Record<string, string> = {
  A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e',
  J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hpljhhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih',
  S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllrh', X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv',
  0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c',
  '.': '00000cc', ',': '0000c48', ':': '0cc0cc0', '-': '000v000', '/': '01248g0', "'": 'c480000', '%': 'op248j3', '+': '044v440',
  '>': '8421248', '~': '008l200', $: '4fke5u4', '!': '4444004', '&': 'cik8lid', '→': '042v240', '*': '0alela0', _: '000000v', '@': 'eh1dlle',
};

export function pixelText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, scale = 1, paint?: (row: number) => string) {
  let cx = x;
  for (const char of text.toUpperCase()) {
    const rows = FONT[char];
    if (rows) {
      for (let r = 0; r < 7; r++) {
        const bits = parseInt(rows[r], 32);
        if (paint) ctx.fillStyle = paint(r);
        for (let c = 0; c < 5; c++) if (bits & (16 >> c)) ctx.fillRect(cx + c * scale, y + r * scale, scale, scale);
      }
    }
    cx += 6 * scale;
  }
}
/** Heavy slanted lettering for the logo: the same glyphs with taller cells and thicker strokes. */
function logoText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, sx: number, sy: number, paint: (line: number) => string) {
  [...text].forEach((char, i) => {
    for (let line = 0; line < 7 * sy; line++) {
      const bits = parseInt(FONT[char][Math.floor(line / sy)], 32);
      ctx.fillStyle = paint(line / (7 * sy));
      const lean = Math.round((7 * sy - line) * 0.2);
      for (let c = 0; c < 5; c++) if (bits & (16 >> c)) ctx.fillRect(x + i * 7 * sx + c * sx + lean, y + line, Math.round(sx * 1.7), 1);
    }
  });
}
export const pixelWidth = (text: string, scale = 1) => (text.length * 6 - 1) * scale;

const LIME = '#b5ff1f';
const DIM = '#5c7a24';
export type Phase = 'idle' | 'boot' | 'title';
export interface BootLine { text: string; detail?: string }
const LINE_TIME = 0.42;

export class Crt {
  canvas = document.createElement('canvas');
  private ctx = this.canvas.getContext('2d', { willReadFrequently: true })!;
  private bloom = document.createElement('canvas');
  private bloomCtx = this.bloom.getContext('2d')!;
  /** Position of the drawn button within the picture, from 0 to 1. */
  button = { x: 0, y: 0, w: 1, h: 1 };
  bootLength: number;

  constructor(private lines: BootLine[], small: boolean) {
    // Phones get a coarser raster so the lettering stays readable.
    this.canvas.width = small ? 206 : 294;
    this.canvas.height = small ? 140 : 200;
    this.bloom.width = this.canvas.width >> 2;
    this.bloom.height = this.canvas.height >> 2;
    this.bootLength = 0.9 + (lines.length + 1) * LINE_TIME + 0.7;
  }

  private center(text: string, y: number, scale = 1, color = LIME) {
    this.ctx.fillStyle = color;
    pixelText(this.ctx, text, Math.round((this.canvas.width - pixelWidth(text, scale)) / 2), y, scale);
  }

  draw(phase: Phase, t: number, still: boolean) {
    const { ctx } = this;
    const { width: w, height: h } = this.canvas;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    if (phase === 'idle') {
      this.center('Dan Gilles', Math.round(h * 0.28), 1, DIM);
      if (still || t % 1.4 < 1) {
        const size = w > 250 ? 3 : 2;
        this.center('Press any key', Math.round(h * 0.43), size);
        this.center('to start', Math.round(h * 0.43) + size * 10, size);
      }
    } else if (phase === 'boot') this.boot(t, w);
    else this.title(t, w, h, still);
    this.glow(w, h);
  }

  /** Phosphor bleed: a quarter-size copy laid softly back over the picture. */
  private glow(w: number, h: number) {
    const { ctx, bloom, bloomCtx } = this;
    bloomCtx.globalCompositeOperation = 'copy';
    bloomCtx.drawImage(this.canvas, 0, 0, bloom.width, bloom.height);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.42;
    ctx.drawImage(bloom, 0, 0, w, h);
    ctx.restore();
  }

  private boot(t: number, w: number) {
    const { ctx } = this;
    const left = 12, step = w > 250 ? 14 : 11, top = w > 250 ? 20 : 11;
    const command = 'dan@workshop ~ % universe';
    ctx.fillStyle = LIME;
    pixelText(ctx, command.slice(0, Math.floor(t * 34)), left, top);
    const since = t - 0.9;
    if (since < 0) return;
    const done = Math.min(this.lines.length, Math.floor(since / LINE_TIME));
    const barW = w - left * 2;
    const progress = Math.min(1, since / (LINE_TIME * this.lines.length));
    ctx.fillStyle = '#22300f';
    ctx.fillRect(left, top + 16, barW, 7);
    ctx.fillStyle = LIME;
    for (let x = 0; x < barW * progress; x += 6) ctx.fillRect(left + x, top + 16, 5, 7);
    this.lines.slice(0, done + 1).forEach((line, i) => {
      const y = top + 33 + i * step;
      ctx.fillStyle = i < done ? LIME : '#e9ffd0';
      pixelText(ctx, `${i < done ? '+' : '>'} ${line.text}`, left, y);
      if (line.detail && i < done) {
        ctx.fillStyle = DIM;
        pixelText(ctx, line.detail, w - left - pixelWidth(line.detail), y);
      }
    });
    if (done >= this.lines.length) {
      ctx.fillStyle = '#e9ffd0';
      pixelText(ctx, 'Ready.', left, top + 33 + this.lines.length * step + 5);
    }
  }

  private title(t: number, w: number, h: number, still: boolean) {
    const { ctx } = this;
    const reveal = still ? 1 : Math.min(1, t / 0.55);
    this.center('Dan Gilles', Math.round(h * 0.17), w > 250 ? 2 : 1);
    // Chrome-banded logo with a stepped extrusion.
    const word = 'UNIVERSE', sx = w > 250 ? 4 : 3, sy = w > 250 ? 6 : 4;
    const tall = 7 * sy, x = Math.round((w - 7 * sx * word.length - tall * 0.2) / 2) + 1, y = Math.round(h * 0.31);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, y + (tall + 8) * reveal);
    ctx.clip();
    for (let d = sx - 1; d > 0; d--) logoText(ctx, word, x + d, y + d, sx, sy, () => (d === 1 ? '#0d1403' : '#3c570c'));
    const bands = ['#f4ffd9', '#c9ff57', '#a4ea12', '#7db80b', '#f8ffe6', '#b5ff1f', '#8fd400', '#6da300'];
    logoText(ctx, word, x, y, sx, sy, (v) => bands[Math.min(7, Math.floor(v * 8))]);
    ctx.restore();
    if (!still) {
      // A glint crosses the logo every few seconds.
      const g = ((t % 4) / 0.9) * w;
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#fff';
      if (g < w) for (let i = 0; i < tall; i++) if (ctx.getImageData(Math.min(w - 1, Math.max(0, Math.round(g - i * 0.4))), y + i, 1, 1).data[1] > 90) ctx.fillRect(Math.round(g - i * 0.4), y + i, 4, 1);
      ctx.restore();
    }
    const label = "Enter Dan's Universe";
    const bw = pixelWidth(label) + 18, bh = 17, bx = Math.round((w - bw) / 2), by = Math.round(h * 0.73);
    this.button = { x: bx / w, y: by / h, w: bw / w, h: bh / h };
    if (reveal < 1) return;
    this.center('AI agents your team can trust', Math.round(h * 0.6), 1, '#a5e02a');
    ctx.fillStyle = '#48680f';
    ctx.fillRect(bx + 3, by + 3, bw, bh);
    ctx.fillStyle = LIME;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#e9ffc0';
    ctx.fillRect(bx, by, bw, 1);
    ctx.fillRect(bx, by, 1, bh);
    ctx.fillStyle = '#0b1002';
    pixelText(ctx, label, bx + 9, by + 5);
  }
}
