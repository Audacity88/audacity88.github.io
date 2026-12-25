// Small helpers shared by the playable demos.
export interface PackageInfo { id: string; short: string; title: string; meta?: string; body: string[]; points?: string[]; note?: string }
export interface DemoSounds { tick(): void; chime(): void; select(index: number): void }
export interface DemoContext { sounds: DemoSounds; still: boolean; packages: PackageInfo[]; preset?: string }
/** Builds the demo inside `root`. May return a cleanup function for timers. */
export type Demo = (root: HTMLElement, context: DemoContext) => (() => void) | void;

type Child = Node | string | false | null | undefined;
type Props = Record<string, unknown>;
/** Create an element. `on…` props are listeners; known DOM properties are set directly; the rest are attributes. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value as EventListener);
    else if (key === 'class') el.className = value as string;
    else if (key in el && !key.includes('-') && key !== 'list' && key !== 'for') (el as unknown as Props)[key] = value;
    else el.setAttribute(key, value === true ? '' : String(value));
  }
  el.append(...children.filter((c): c is Node | string => c !== false && c !== null && c !== undefined));
  return el;
}
export const button = (label: string, onclick: () => void, kind = '') => h('button', { type: 'button', class: `button ${kind}`, onclick }, label);

/** A row of toggle buttons where exactly one is on. */
export function choice<T extends string>(label: string, options: [T, string][], value: T, change: (value: T) => void) {
  const row = h('div', { class: 'choice', role: 'group', 'aria-label': label });
  const set = (next: T) => { [...row.children].forEach((el) => el.setAttribute('aria-pressed', String((el as HTMLElement).dataset.value === next))); };
  for (const [id, text] of options) row.append(h('button', { type: 'button', 'data-value': id, onclick: () => { set(id); change(id); } }, text));
  set(value);
  return Object.assign(row, { set });
}
/** A message area that screen readers announce when it changes. */
export const status = (text = '') => h('p', { class: 'demo-status', role: 'status' }, text);
export const field = (label: string, control: HTMLElement) => h('label', { class: 'demo-field' }, h('span', {}, label), control);

/** Add a line to a log and keep it in view without moving the page. */
export function addLine(log: HTMLElement, ...children: Child[]) {
  const line = h('li', {}, ...children);
  log.append(line);
  log.scrollTop = log.scrollHeight;
  return line;
}
/** Timers that all stop when the demo closes. */
export function timers() {
  const ids = new Set<number>();
  return {
    after(ms: number, run: () => void) { const id = window.setTimeout(() => { ids.delete(id); run(); }, ms); ids.add(id); return id; },
    clear() { ids.forEach((id) => window.clearTimeout(id)); ids.clear(); },
  };
}
const SMALL = new Set('a an and are at be can could did do does for from had has have how i in is it me my of on or our so that the their them there they this to was we were what when where which who why will with you your'.split(' '));
/** Words worth matching on, with simple plurals folded together. */
export const keywords = (text: string) => [...new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 1 && !SMALL.has(w)).map((w) => (w.length > 3 ? w.replace(/(?<!s)s$/, '') : w)))];
