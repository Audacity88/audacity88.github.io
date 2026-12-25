// Narrow a model list by hard requirements, then sort by facts. There is no quality score to trust or doubt.
import catalog from '../../../data/model-catalog.json';
import { choice, field, h, status, type Demo } from './kit';

type Model = (typeof catalog.models)[number];
type Priority = 'cost' | 'context' | 'newest';
const TASKS: Record<string, { label: string; needs: string[]; input: number; output: number; priority: Priority }> = {
  code: { label: 'Fix code', needs: ['tools'], input: 40000, output: 4000, priority: 'cost' },
  screenshots: { label: 'Read screenshots', needs: ['image'], input: 3000, output: 500, priority: 'cost' },
  calls: { label: 'Summarize calls', needs: ['audio'], input: 20000, output: 800, priority: 'cost' },
  documents: { label: 'Search long documents', needs: ['file'], input: 200000, output: 1500, priority: 'context' },
  video: { label: 'Review video', needs: ['video'], input: 60000, output: 1000, priority: 'cost' },
};
const NEEDS: [id: string, label: string, noun: string][] = [
  ['tools', 'Use tools', 'tool use'], ['image', 'Read images', 'image input'], ['file', 'Read files', 'file input'], ['audio', 'Hear audio', 'audio input'], ['video', 'Watch video', 'video input'],
];
const money = (n: number) => (n >= 100 ? `$${Math.round(n).toLocaleString('en-US')}` : `$${n.toFixed(2)}`);
const size = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M` : `${Math.round(n / 1000)}K`);

const demo: Demo = (root, { sounds }) => {
  let needs = new Set<string>(), priority: Priority = 'cost';
  const input = h('input', { type: 'number', min: '1', max: '2000000', step: '1000', oninput: () => render() });
  const output = h('input', { type: 'number', min: '1', max: '200000', step: '100', oninput: () => render() });
  const checks = h('fieldset', { class: 'demo-checks' });
  const results = h('ol', { class: 'ranking' });
  const out = h('details', { class: 'ruled-out' });
  const said = status();
  const count = (el: HTMLInputElement) => Math.max(0, Number(el.value) || 0);
  const cost = (m: Model) => ((count(input) * m.input + count(output) * m.output) / 1e6) * 1000;
  const missing = (m: Model) => [
    ...NEEDS.filter(([id]) => needs.has(id) && !(id === 'tools' ? m.tools : m.reads.includes(id))).map(([, , noun]) => `no ${noun} listed`),
    ...(count(input) + count(output) > m.context ? [`holds only ${size(m.context)} tokens`] : []),
  ];
  const order: Record<Priority, (a: Model, b: Model) => number> = {
    cost: (a, b) => cost(a) - cost(b),
    context: (a, b) => b.context - a.context || cost(a) - cost(b),
    newest: (a, b) => b.listed.localeCompare(a.listed) || cost(a) - cost(b),
  };
  function render() {
    const fit = catalog.models.filter((m) => !missing(m).length).sort(order[priority]);
    const rest = catalog.models.filter((m) => missing(m).length);
    const top = Math.max(...fit.map(cost), 0.0001);
    results.replaceChildren(...fit.slice(0, 6).map((m) => h('li', {},
      h('div', {}, h('b', {}, m.name), h('span', {}, `${m.maker} · ${size(m.context)} context · listed ${m.listed}`)),
      h('div', { class: 'price' }, h('b', {}, money(cost(m))), h('i', { class: 'meter', style: `--v:${Math.max(1, (cost(m) / top) * 100)}%` })))));
    said.textContent = fit.length ? `${fit.length} of ${catalog.models.length} fit${fit.length > 6 ? '. Showing the first 6' : ''}. Prices are for 1,000 tasks.` : 'Nothing on this list fits. Drop a requirement or shorten the task.';
    out.hidden = !rest.length;
    out.replaceChildren(h('summary', {}, `Ruled out (${rest.length})`), h('ul', {}, ...rest.map((m) => h('li', {}, `${m.name}: ${missing(m).join(', ')}`))));
  }
  const sort = choice<Priority>('Sort by', [['cost', 'Lowest cost'], ['context', 'Most context'], ['newest', 'Newest']], priority, (v) => { priority = v; sounds.tick(); render(); });
  function load(id: string) {
    const task = TASKS[id];
    needs = new Set(task.needs);
    input.value = String(task.input);
    output.value = String(task.output);
    priority = task.priority;
    sort.set(priority);
    checks.replaceChildren(h('legend', {}, 'It must'), ...NEEDS.map(([need, label]) => h('label', {}, h('input', { type: 'checkbox', checked: needs.has(need), onchange: (e: Event) => { if ((e.target as HTMLInputElement).checked) needs.add(need); else needs.delete(need); render(); } }), label)));
    sounds.select(Object.keys(TASKS).indexOf(id));
    render();
  }
  root.replaceChildren(h('div', { class: 'demo-split' },
    h('div', { class: 'demo-stack' }, h('h3', {}, 'The task'),
      choice('Task', Object.entries(TASKS).map(([id, t]) => [id, t.label] as [string, string]), 'code', load), checks,
      h('div', { class: 'demo-row' }, field('Tokens in, per task', input), field('Tokens out, per task', output)),
      h('p', { class: 'demo-dim' }, 'Token counts are starting guesses. Change them to match your work.')),
    h('div', { class: 'demo-stack' }, h('h3', {}, 'What fits'), sort, said, results, out)));
  load('code');
};
export default demo;
