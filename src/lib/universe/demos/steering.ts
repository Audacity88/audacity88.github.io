// Message a busy agent. Behaviour follows the description of ZeroClaw pull request #11725.
import { addLine, button, choice, field, h, status, timers, type Demo } from './kit';

const STEPS = [
  { name: 'Read the files', ms: 2200 },
  { name: 'Run the tests (slow)', ms: 5200 },
  { name: 'Edit the code', ms: 2600 },
  { name: 'Write the final answer', ms: 2000 },
];
type Mode = 'after' | 'before';

const demo: Demo = (root, { sounds }) => {
  const clock = timers();
  let mode: Mode = 'after', step = -1, running = false, waiting: string[] = [], delivered = 0;
  const rows = STEPS.map((s) => h('li', {}, h('span', {}, s.name), h('i', { class: 'run-bar', style: `--ms:${s.ms}ms` })));
  const log = h('ol', { class: 'demo-log', 'aria-label': 'What the agent sees', 'aria-live': 'polite' });
  const said = status('Start the run, then send a message while a tool is working.');
  const input = h('input', { type: 'text', maxLength: 90, value: 'Keep the old function name', autocomplete: 'off' });
  const go = button('Start the run', start, 'primary');
  const cancel = button('Cancel the run', stop);
  const sendButton = h('button', { class: 'button', type: 'submit' }, 'Send');

  const sync = () => {
    go.disabled = running;
    cancel.disabled = sendButton.disabled = !running;
    rows.forEach((row, i) => { row.className = i < step ? 'done' : i === step && running ? 'now' : ''; });
  };
  const deliver = (when: string) => {
    for (const text of waiting) { delivered++; addLine(log, h('b', {}, when), `The agent reads “${text}”.`).classList.add('good'); }
    if (waiting.length) sounds.chime();
    waiting = [];
  };
  function start() {
    clock.clear();
    step = -1; running = true; waiting = []; delivered = 0;
    log.replaceChildren();
    addLine(log, h('b', {}, 'Start'), 'The agent begins its turn.');
    said.textContent = 'The agent is working. Send it a message now.';
    advance();
    input.focus({ preventScroll: true });
  }
  function advance() {
    // With the fix, the loop pauses between steps whenever a message is waiting.
    if (mode === 'after' && step >= 0 && waiting.length) deliver(`After step ${step + 1}`);
    step++;
    if (step >= STEPS.length) { finish(); return; }
    addLine(log, h('b', {}, `Step ${step + 1}`), STEPS[step].name);
    sync();
    clock.after(STEPS[step].ms, advance);
  }
  function finish() {
    running = false;
    const late = waiting.length;
    if (late) deliver('Too late');
    said.textContent = late ? (mode === 'before' ? 'The agent saw your message only after its final answer. The work was already done.' : 'You sent that during the last step, so there was no later step to deliver it to.')
      : delivered ? 'Your message arrived in the middle of the turn, in time to change the work.' : 'Run finished. No message was sent.';
    sync();
  }
  function stop() {
    clock.clear();
    running = false;
    addLine(log, h('b', {}, 'Canceled'), waiting.length ? `“${waiting.join('”, “')}” was still waiting and never reached the agent.` : 'Nothing was waiting.').classList.add(waiting.length ? 'bad' : 'plain');
    said.textContent = waiting.length ? 'The message was lost with the run.' : 'Canceled.';
    waiting = [];
    sync();
  }
  const form = h('form', { class: 'demo-row', onsubmit: (event: Event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || !running) return;
    waiting.push(text);
    addLine(log, h('b', {}, 'You'), `Sent “${text}” during step ${step + 1}.`).classList.add('mine');
    said.textContent = mode === 'after' ? 'Waiting for the current tool to finish. A long tool call still runs to the end.' : 'Waiting for the final answer.';
    sounds.tick();
    input.value = '';
  } }, field('Message the agent', input), sendButton);

  root.replaceChildren(
    choice<Mode>('Version', [['after', 'With the fix'], ['before', 'Before the fix']], mode, (value) => {
      mode = value;
      clock.clear(); running = false; step = -1; waiting = []; log.replaceChildren(); sync();
      said.textContent = value === 'after' ? 'Now messages arrive at the next step.' : 'Now messages wait until the final answer.';
    }),
    h('div', { class: 'demo-row' }, go, cancel), said,
    h('div', { class: 'demo-split' }, h('div', { class: 'demo-stack' }, h('h3', {}, "The agent's turn"), h('ol', { class: 'run-steps' }, ...rows), form), h('div', { class: 'demo-stack' }, h('h3', {}, 'What happened'), log)));
  sync();
  return () => clock.clear();
};
export default demo;
