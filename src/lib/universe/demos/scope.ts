// Scope a package: answers a few questions, then writes a brief from the published package copy.
import { button, choice, field, h, status, type Demo } from './kit';

const NEEDS: [string, string][] = [
  ['audit', 'One task automated first'],
  ['phone', 'Calls answered'],
  ['agents', 'A few named agents'],
  ['fractional', 'An engineer each month'],
  ['grok', 'A personal assistant'],
];
// The same choices as the brief builder on /work-with-me/.
const TEAMS = ['Solo founder or consultant', 'Small team, 2–5 people', 'Larger team'];
const TOOLS = ['Email', 'Calendar', 'Slack', 'Docs', 'GitHub', 'Phone'];
const WHEN = ['Just exploring', 'This month', 'Next 1–3 months'];
const MAIL = 'dan@dangilles.dev';

const demo: Demo = (root, { sounds, packages, preset }) => {
  let current = packages.find((p) => p.id === preset) ?? packages[0];
  const tools = new Set<string>();
  const select = (options: string[]) => h('select', { onchange: () => render() }, ...options.map((o) => h('option', {}, o)));
  const team = select(TEAMS), when = select(WHEN);
  const goal = h('textarea', { rows: 2, maxLength: 300, placeholder: 'For example: sort new leads and draft replies', oninput: () => render() });
  const sheet = h('div', { class: 'demo-sheet' });
  const said = status();
  const email = h('a', { class: 'button primary', href: `mailto:${MAIL}` }, 'Email this brief');

  const text = () => [
    `Project brief: ${current.title}`, 'Draft. Nothing has been sent.', '',
    `Price: ${current.meta}`, `Team: ${team.value}`, `Tools: ${[...tools].join(', ') || 'Not specified'}`, `Timeline: ${when.value}`,
    ...(goal.value.trim() ? ['', `Goal: ${goal.value.trim()}`] : []),
    '', "What's included", ...(current.points ?? []).map((p) => `- ${p}`), '', current.note ?? '',
  ].join('\n');

  function render() {
    said.textContent = '';
    sheet.replaceChildren(
      h('p', { class: 'demo-flag' }, 'Draft on this page. Nothing has been sent.'),
      h('h3', {}, current.title),
      h('p', { class: 'demo-key' }, current.meta ?? ''),
      ...current.body.map((b) => h('p', {}, b)),
      h('ul', {}, ...(current.points ?? []).map((p) => h('li', {}, p))),
      current.note ? h('p', { class: 'demo-dim' }, current.note) : '',
      h('dl', {}, ...[['Team', team.value], ['Tools', [...tools].join(', ') || 'Not specified'], ['Timeline', when.value], ['Goal', goal.value.trim() || 'Not specified']]
        .map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    );
    email.href = `mailto:${MAIL}?subject=${encodeURIComponent(`Project brief: ${current.title}`)}&body=${encodeURIComponent(text())}`;
  }
  const copy = button('Copy brief', () => {
    const done = () => { said.textContent = 'Copied.'; sounds.chime(); };
    const failed = () => { said.textContent = 'Copying is blocked here. Select the brief and copy it by hand.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(text()).then(done, failed); else failed();
  });

  root.replaceChildren(h('div', { class: 'demo-split' },
    h('div', { class: 'demo-stack' },
      h('h3', {}, 'What do you need?'),
      choice('What do you need?', NEEDS, current.id, (id) => { current = packages.find((p) => p.id === id)!; sounds.select(packages.indexOf(current)); render(); }),
      field('Team', team),
      h('fieldset', { class: 'demo-checks' }, h('legend', {}, 'Tools you already use'), ...TOOLS.map((tool) =>
        h('label', {}, h('input', { type: 'checkbox', value: tool, onchange: (e: Event) => { if ((e.target as HTMLInputElement).checked) tools.add(tool); else tools.delete(tool); render(); } }), tool))),
      field('Timeline', when),
      field('What should it do? (optional)', goal)),
    h('div', { class: 'demo-stack' }, sheet, h('div', { class: 'demo-row' }, email, copy), said)));
  render();
};
export default demo;
