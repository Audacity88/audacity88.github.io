// The opening: a painted desk whose computer is running. The picture tube is a live canvas laid over
// the painted glass, so the image, the tube, and the real button all share one transform.
import type { Crt, Phase } from './crt';

/** Painting size, and where its glass sits, in image pixels. */
const ART = { w: 1280, h: 720 };
const GLASS = { x: 543, y: 228, w: 249, h: 169 };
const CENTER = { x: GLASS.x + GLASS.w / 2, y: GLASS.y + GLASS.h / 2 };

export interface Shot { scale: number; x: number; y: number }
export const blendShot = (a: Shot, b: Shot, t: number): Shot => ({
  // Zoom evenly to the eye: scale grows by ratio, and the glass centre travels in a straight line.
  scale: a.scale * (b.scale / a.scale) ** t,
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

export class Desk {
  private art: HTMLElement;
  constructor(private root: HTMLElement, crt: Crt, private button: HTMLElement) {
    this.art = root.querySelector<HTMLElement>('.desk-art')!;
    const tube = root.querySelector<HTMLElement>('.tube')!;
    Object.assign(tube.style, { left: `${GLASS.x}px`, top: `${GLASS.y}px`, width: `${GLASS.w}px`, height: `${GLASS.h}px` });
    tube.prepend(crt.canvas);
  }

  /** Where the glass should be on screen. `x` and `y` are its centre in CSS pixels. */
  shot(kind: Phase | 'dive'): Shot {
    const w = window.innerWidth, h = window.innerHeight;
    const cover = Math.max(w / ART.w, h / ART.h);
    if (kind === 'dive') return { scale: Math.max(w / GLASS.w, h / GLASS.h) * 1.25, x: w / 2, y: h / 2 };
    const tall = h < 520 ? 0.78 : 0.58;
    const near = Math.max(cover, Math.min((w * 0.92) / GLASS.w, (h * tall) / GLASS.h));
    const scale = kind === 'idle' ? cover : near;
    // Centre the glass, then slide only as far as the painting's edges allow.
    const place = (view: number, size: number, center: number) =>
      Math.min(0, Math.max(view - size * scale, view / 2 - center * scale)) + center * scale;
    return { scale, x: place(w, ART.w, CENTER.x), y: place(h, ART.h, CENTER.y) };
  }

  /** Move the painting, and keep the real button exactly over the one drawn on the tube. */
  place(shot: Shot, box: { x: number; y: number; w: number; h: number }) {
    const { scale: s } = shot;
    const left = shot.x - CENTER.x * s, top = shot.y - CENTER.y * s;
    this.art.style.transform = `translate(${left}px, ${top}px) scale(${s})`;
    Object.assign(this.button.style, {
      left: `${left + (GLASS.x + box.x * GLASS.w) * s}px`,
      top: `${top + (GLASS.y + box.y * GLASS.h) * s}px`,
      width: `${box.w * GLASS.w * s}px`,
      height: `${box.h * GLASS.h * s}px`,
    });
  }

  /** `amount` runs from 0 (visible) to 1 (gone). */
  fade(amount: number) { this.root.style.opacity = String(1 - amount); }

  /** The desk is never shown again after the opening, so let the browser drop the decoded image. */
  dispose() { this.root.remove(); }
}
