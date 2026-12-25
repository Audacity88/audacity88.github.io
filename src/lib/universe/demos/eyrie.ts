// A pocket control room: three tiers of agents, start and stop, and work that hands itself along.
import { addLine, button, field, h, status, timers, type Demo } from './kit';

interface Agent { id: string; tier: string; runtime: string; on: boolean }
const HANDOFF: Record<string, { to?: string; says: (task: string) => string }> = {
  commander: { to: 'captain', says: (t) => `I've opened a project for “${t}”. @captain, please run it.` },
  captain: { to: 'builder', says: (t) => `Taking “${t}”. @builder, you're first.` },
  builder: { to: 'reviewer', says: (t) => `“${t}” is built. @reviewer, please check it.` },
  reviewer: { says: (t) => `Checked “${t}”. It's ready for you to look at.` },
};

const demo: Demo = (root, { sounds }) => {
  const clock = timers();
  const agents: Agent[] = [
    { id: 'commander', tier: 'Commander', runtime: 'ZeroClaw', on: true },
    { id: 'captain', tier: 'Captain', runtime: 'OpenClaw', on: true },
    { id: 'builder', tier: 'Talon', runtime: 'Hermes', on: false },
    { id: 'reviewer', tier: 'Talon', runtime: 'PicoClaw', on: true },
  ];
  const inbox = new Map<string, string[]>(agents.map((a) => [a.id, []]));
  const busy = new Set<string>();
  const roster = h('ul', { class: 'roster' });
  const chat = h('ol', { class: 'demo-log talk', 'aria-live': 'polite', 'aria-label': 'Project chat' });
  const events = h('ol', { class: 'demo-log events', 'aria-label': 'Event stream' });
  const said = status('Send the task and follow it down the team. One agent is stopped.');
  const find = (id: string) => agents.find((a) => a.id === id)!;
  const event = (name: string, id: string) => addLine(events, h('b', {}, name), `@${id}`);

  function render() {
    roster.replaceChildren(...agents.map((agent) => {
      const waiting = inbox.get(agent.id)!.length;
      const state = !agent.on ? (waiting ? `Stopped, ${waiting} waiting` : 'Stopped') : busy.has(agent.id) ? 'Working' : 'Ready';
      return h('li', { class: agent.on ? (busy.has(agent.id) ? 'busy' : 'on') : 'off', 'data-agent': agent.id },
        h('div', {}, h('b', {}, `@${agent.id}`), h('span', {}, `${agent.tier} · ${agent.runtime}`), h('em', {}, state)),
        button(agent.on ? 'Stop' : 'Start', () => toggle(agent)));
    }));
  }
  function toggle(agent: Agent) {
    agent.on = !agent.on;
    if (!agent.on) busy.delete(agent.id);
    event(agent.on ? 'agent.started' : 'agent.stopped', agent.id);
    sounds.tick();
    said.textContent = agent.on ? `@${agent.id} is running.` : `@${agent.id} is stopped. Its messages will wait.`;
    render();
    // Focus stays on the button the visitor just used.
    roster.querySelector<HTMLElement>(`[data-agent="${agent.id}"] button`)?.focus({ preventScroll: true });
    work(agent.id);
  }
  function give(id: string, task: string) {
    inbox.get(id)!.push(task);
    event('message.queued', id);
    if (!find(id).on) said.textContent = `@${id} is stopped, so the task is waiting. Start @${id} to continue.`;
    render();
    work(id);
  }
  function work(id: string) {
    const agent = find(id), queue = inbox.get(id)!;
    if (!agent.on || busy.has(id) || !queue.length) return;
    busy.add(id);
    event('turn.started', id);
    render();
    clock.after(1300, () => {
      // Stopped mid-turn: the task stays in the inbox.
      if (!agent.on || !busy.has(id)) return;
      const task = queue.shift()!;
      busy.delete(id);
      addLine(chat, h('b', {}, `@${id}`), HANDOFF[id].says(task));
      event('turn.finished', id);
      sounds.select(agents.indexOf(agent));
      const { to } = HANDOFF[id];
      if (to) give(to, task); else { said.textContent = 'Done. The task went through the whole team.'; sounds.chime(); }
      render();
      work(id);
    });
  }
  const input = h('input', { type: 'text', maxLength: 100, value: 'Add a dark theme', autocomplete: 'off' });
  const form = h('form', { class: 'demo-row', onsubmit: (e: Event) => {
    e.preventDefault();
    const raw = input.value.trim();
    if (!raw) return;
    const mention = raw.match(/@(\w+)/)?.[1].toLowerCase();
    const target = agents.find((a) => a.id === mention)?.id ?? 'commander';
    const task = raw.replace(/@\w+[,:]?\s*/g, '').trim();
    if (!task) { said.textContent = `Add a task after @${target}.`; return; }
    addLine(chat, h('b', {}, 'You'), raw).classList.add('mine');
    said.textContent = mention && target !== mention ? `There is no @${mention}. Sent to @commander.` : `Sent to @${target}.`;
    input.value = '';
    give(target, task);
  } }, field('Message the team (try @reviewer)', input), h('button', { class: 'button primary', type: 'submit' }, 'Send'));

  root.replaceChildren(said, h('div', { class: 'demo-split' },
    h('div', { class: 'demo-stack' }, h('h3', {}, 'Agents'), roster, h('h3', {}, 'Events'), events),
    h('div', { class: 'demo-stack' }, h('h3', {}, 'Project chat'), chat, form)));
  render();
  return () => clock.clear();
};
export default demo;
