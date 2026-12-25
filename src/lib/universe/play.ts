// Opens a playable demo in a dialog. Each demo is loaded the first time someone asks for it.
import type { Demo, DemoContext, DemoSounds, PackageInfo } from './demos/kit';

export interface PlayConfig {
  demos: { id: string; title: string; about: string }[];
  homes: Record<string, { chapter: string; item: string }>;
  packages: PackageInfo[];
}
const loaders: Record<string, () => Promise<{ default: Demo }>> = {
  scope: () => import('./demos/scope'),
  eve: () => import('./demos/eve'),
  cache: () => import('./demos/cache'),
  steering: () => import('./demos/steering'),
  eyrie: () => import('./demos/eyrie'),
  'swift-ship': () => import('./demos/support'),
  'witness-lexington': () => import('./demos/lexington'),
  'model-picker': () => import('./demos/picker'),
  'codex-video-vision': () => import('./demos/video'),
  'codex-skills': () => import('./demos/relink'),
  chatgenius: () => import('./demos/chat'),
  tono4: () => import('./demos/words'),
};

export class PlayRoom {
  private dialog = document.querySelector<HTMLDialogElement>('#play')!;
  private body = document.querySelector<HTMLElement>('#play-body')!;
  private sounds: DemoSounds = { tick() {}, chime() {}, select() {} };
  private changed = () => {};
  private cleanup: (() => void) | void = undefined;
  private motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  constructor(private config: PlayConfig) {
    document.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-play]');
      if (button) void this.open(button.dataset.play!, button.dataset.preset);
    });
    document.querySelector('#play-close')!.addEventListener('click', () => this.dialog.close());
    // A press that starts and ends on the backdrop closes the dialog.
    let outside = false;
    this.dialog.addEventListener('pointerdown', (event) => { outside = event.target === this.dialog; });
    this.dialog.addEventListener('click', (event) => { if (outside && event.target === this.dialog) this.dialog.close(); });
    this.dialog.addEventListener('close', () => {
      this.cleanup?.();
      this.cleanup = undefined;
      this.body.replaceChildren();
      this.changed();
    });
  }

  /** The tour lends its sounds, and pauses its scene while a demo is open. */
  connect({ changed, ...sounds }: DemoSounds & { changed: () => void }) {
    this.sounds = sounds;
    this.changed = changed;
  }

  get isOpen() { return this.dialog.open; }

  async open(id: string, preset?: string) {
    const demo = this.config.demos.find((d) => d.id === id);
    if (!demo) return;
    if (this.dialog.open) this.dialog.close();
    document.querySelector('#play-title')!.textContent = demo.title;
    document.querySelector('#play-about')!.textContent = demo.about;
    this.body.dataset.demo = id;
    this.dialog.showModal();
    this.changed();
    try {
      const { default: run } = await loaders[id]();
      if (!this.dialog.open || this.body.dataset.demo !== id) return;
      const context: DemoContext = { sounds: this.sounds, still: this.motion.matches, packages: this.config.packages, preset };
      this.cleanup = run(this.body, context);
      this.body.scrollTop = 0;
    } catch (error) {
      console.warn('This demo could not load.', error);
      this.body.textContent = 'This demo could not load. Check your connection, then close this and try again.';
    }
  }

  /** On the text page, /universe/#play-<id> opens the demo directly. */
  openFromHash() {
    const run = () => { if (location.hash.startsWith('#play-')) void this.open(location.hash.slice(6)); };
    window.addEventListener('hashchange', run);
    run();
  }
}
