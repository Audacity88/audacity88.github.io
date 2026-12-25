// "Send a request through": a sample request crosses the workshop, then waits for the visitor's decision.
import type { Sound } from './audio';

export interface Step { from: string; to: string; text: string; route: string }
interface Hooks {
  sound: Sound;
  still: () => boolean;
  /** Point the scene at a handoff, or release it. */
  route: (route: [string, string] | undefined) => void;
  announce: (text: string) => void;
}
const STEP_SECONDS = 3.4;

export class Relay {
  active = false;
  private index = 0;
  private timer = 0;
  private round = 1;
  private request: Step[];
  /** The steps being walked: the first request, or a revision the visitor asked for. */
  private steps: Step[];
  private bars: HTMLElement;
  private note: HTMLInputElement;
  private q = <T extends HTMLElement = HTMLElement>(s: string) => this.root.querySelector<T>(s)!;

  constructor(private root: HTMLElement, private revision: Step[], private hooks: Hooks) {
    this.request = [...root.querySelectorAll<HTMLElement>('.relay-steps [data-from]')]
      .map((el) => ({ from: el.dataset.from!, to: el.dataset.to!, route: el.dataset.route!, text: el.textContent! }));
    this.steps = this.request;
    this.bars = this.q('.relay-progress');
    this.note = this.q<HTMLInputElement>('.relay-note input');
    const on = (name: string, run: () => void) => this.q(`.relay-${name}`).addEventListener('click', run);
    on('start', () => this.start());
    on('again', () => this.start());
    on('next', () => this.show(this.index + 1));
    on('yes', () => this.decide(true));
    on('no', () => this.decide(false));
    on('back', () => this.sendBack());
    on('stop', () => { this.stop(); this.q('.relay-start').focus({ preventScroll: true }); });
    this.note.addEventListener('keydown', (event) => { if (event.key === 'Enter') this.sendBack(); });
  }

  private start() {
    this.hooks.sound.unlock();
    this.active = true;
    this.round = 1;
    this.note.value = '';
    this.root.closest('.chapter')!.classList.add('relaying');
    this.q('.relay-live').hidden = false;
    this.walk(this.request);
  }

  private walk(steps: Step[]) {
    this.steps = steps;
    this.bars.replaceChildren(...[...steps, null].map(() => document.createElement('span')));
    this.show(0);
    this.q('.relay-text').focus({ preventScroll: true });
  }

  private write(route: string, text: string) {
    this.q('.relay-route').textContent = route;
    this.q('.relay-text').textContent = text;
    this.hooks.announce(`${route}: ${text}`);
  }

  private controls(...shown: string[]) {
    for (const name of ['next', 'yes', 'back', 'no', 'again', 'note']) this.q(`.relay-${name}`).hidden = !shown.includes(name);
  }

  private show(index: number) {
    window.clearTimeout(this.timer);
    this.index = index;
    const gate = index >= this.steps.length;
    [...this.bars.children].forEach((bar, i) => bar.classList.toggle('done', i <= index));
    this.hooks.sound.select(gate ? 8 : index);
    if (gate) {
      const hadFocus = document.activeElement === this.q('.relay-next');
      this.controls('yes', 'back', 'no', 'note');
      this.write(this.round > 1 ? `Your call, round ${this.round}` : 'Your call', "You're Captain. Does it go out?");
      if (hadFocus) this.q('.relay-text').focus({ preventScroll: true });
      return; // Nothing moves until the visitor decides.
    }
    this.controls('next');
    const step = this.steps[index];
    this.write(step.route, step.text);
    this.hooks.route([step.from, step.to]);
    if (!this.hooks.still()) this.timer = window.setTimeout(() => this.show(index + 1), STEP_SECONDS * 1000);
  }

  private sendBack() {
    const note = this.note.value.trim();
    this.note.value = '';
    this.round += 1;
    const [first, ...rest] = this.revision;
    this.walk([{ ...first, text: note ? `You send it back: “${note}”. Nothing has gone out.` : first.text }, ...rest]);
  }

  private decide(yes: boolean) {
    if (yes) {
      this.controls('again');
      this.write('Approved', 'It goes out, because you said yes.');
      this.hooks.sound.chime();
    } else {
      // Holding is not a rejection: the same draft can still be approved or sent back.
      this.controls('yes', 'back', 'note');
      this.write('Held', 'It stays a draft. Nothing went out.');
      this.hooks.sound.tick();
    }
    this.q('.relay-text').focus({ preventScroll: true });
  }

  stop() {
    if (!this.active) return;
    window.clearTimeout(this.timer);
    this.active = false;
    this.root.closest('.chapter')!.classList.remove('relaying');
    this.q('.relay-live').hidden = true;
    this.hooks.route(undefined);
  }
}
