// The finale: a foil pack that tears open into four cards.
import type { Sound } from './audio';
import { clamp } from './math';

export class CardPack {
  open = false;
  /** Card artwork canvases, keyed by the world they show. */
  art: [string, HTMLCanvasElement][];
  private pack: HTMLButtonElement;
  private painted = false;

  constructor(private section: HTMLElement, private sound: Sound, private still: () => boolean, private changed: () => void) {
    this.pack = section.querySelector<HTMLButtonElement>('.pack')!;
    this.art = [...section.querySelectorAll<HTMLCanvasElement>('.card canvas')].map((c) => [c.dataset.world!, c]);
    this.bindTear();
    section.querySelectorAll<HTMLElement>('.card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        if (this.still() || event.pointerType === 'touch') return;
        const r = card.getBoundingClientRect();
        const x = clamp((event.clientX - r.left) / r.width), y = clamp((event.clientY - r.top) / r.height);
        card.style.setProperty('--px', x.toFixed(3));
        card.style.setProperty('--py', y.toFixed(3));
      });
      card.addEventListener('pointerleave', () => { card.style.removeProperty('--px'); card.style.removeProperty('--py'); });
      card.querySelector('.save')?.addEventListener('click', () => this.save(card));
    });
    section.querySelector('.reseal')?.addEventListener('click', () => this.reset());
  }

  enter(paint: () => void) {
    if (this.painted) return;
    this.painted = true;
    // Wait for the flight to finish so the four renders do not interrupt it.
    window.setTimeout(paint, this.still() ? 0 : 2500);
  }

  private bindTear() {
    const { pack } = this;
    let from: { x: number; width: number } | undefined;
    let progress = 0;
    let moved = false;
    const set = (value: number) => { progress = value; pack.style.setProperty('--tear', value.toFixed(3)); };
    pack.addEventListener('pointerdown', (event) => {
      from = { x: event.clientX, width: pack.offsetWidth };
      moved = false;
      this.sound.unlock();
      pack.setPointerCapture(event.pointerId);
      pack.classList.add('tearing');
    });
    pack.addEventListener('pointermove', (event) => {
      if (!from || this.open) return;
      const dx = Math.abs(event.clientX - from.x);
      if (dx > 5) moved = true;
      if (moved) {
        const value = clamp(dx / (from.width * 0.85));
        if (Math.floor(value * 14) > Math.floor(progress * 14)) this.sound.tick();
        set(value);
        if (value >= 1) { from = undefined; this.tear(); }
      }
    });
    const release = () => {
      if (!from) return;
      from = undefined;
      pack.classList.remove('tearing');
      if (moved && progress < 0.55) set(0);
      else if (moved) this.tear();
    };
    pack.addEventListener('pointerup', release);
    pack.addEventListener('pointercancel', () => { from = undefined; pack.classList.remove('tearing'); set(0); });
    // Plain clicks and keyboard activation open it without dragging.
    pack.addEventListener('click', () => { if (!moved) this.tear(); });
  }

  tear() {
    if (this.open) return;
    this.open = true;
    this.sound.unlock();
    this.sound.rip();
    this.sound.chime();
    const focused = document.activeElement === this.pack || document.activeElement?.id === 'next';
    this.pack.classList.remove('tearing');
    this.pack.style.setProperty('--tear', '1');
    this.section.classList.add('opened');
    this.pack.inert = true;
    this.changed();
    if (focused) this.section.querySelector<HTMLElement>('.fan')?.focus({ preventScroll: true });
  }

  private reset() {
    this.open = false;
    this.pack.inert = false;
    this.pack.style.setProperty('--tear', '0');
    this.section.classList.remove('opened');
    this.changed();
    this.pack.focus({ preventScroll: true });
  }

  /** Draw the card at print size and download it. Everything is read from the card on the page. */
  private save(card: HTMLElement) {
    const text = (selector: string) => card.querySelector(selector)?.textContent?.trim() ?? '';
    const w = 750, h = 1050, pad = 52;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d')!;
    const foil = c.createLinearGradient(0, 0, w, h);
    ['#b5ff1f', '#4affea', '#c18bff', '#ffd84a', '#b5ff1f'].forEach((color, i) => foil.addColorStop(i / 4, color));
    c.fillStyle = foil;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#0a0b10';
    c.fillRect(16, 16, w - 32, h - 32);
    const art = card.querySelector('canvas')!;
    c.imageSmoothingEnabled = true;
    c.drawImage(art, 32, 32, w - 64, (w - 64) * (art.height / art.width));
    let y = 32 + (w - 64) * (art.height / art.width) + 78;
    const sans = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
    const mono = 'ui-monospace, SFMono-Regular, Consolas, monospace';
    const wrap = (value: string, lineHeight: number) => {
      let line = '';
      for (const word of value.split(/\s+/)) {
        if (line && c.measureText(`${line} ${word}`).width > w - pad * 2) { c.fillText(line, pad, y); y += lineHeight; line = word; }
        else line = line ? `${line} ${word}` : word;
      }
      c.fillText(line, pad, y);
      y += lineHeight;
    };
    c.fillStyle = '#fff';
    c.font = `750 62px ${sans}`;
    wrap(text('h3'), 62);
    c.fillStyle = '#b5ff1f';
    c.font = `500 28px ${sans}`;
    wrap(text('.card-line'), 48);
    c.fillStyle = '#c9ccd8';
    c.font = `400 23px ${mono}`;
    card.querySelectorAll('.card-facts li').forEach((li) => wrap(li.textContent?.replace('↗', '').trim() ?? '', 34));
    c.fillStyle = '#8a8fa3';
    c.font = `400 22px ${mono}`;
    c.fillText('DAN GILLES', pad, h - 48);
    c.textAlign = 'right';
    c.fillText('dangilles.dev', w - pad, h - 48);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `dan-gilles-${card.dataset.card}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }, 'image/png');
  }
}
