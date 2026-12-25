// A practice call with Eve, following what /meet-eve/ says she does: disclose, take three details,
// transfer when it is right, and email a summary afterwards.
import { addLine, button, field, h, type Demo } from './kit';

const QUESTIONS = [
  { key: 'name', ask: "Hi, I'm Eve. I'm an AI, and I answer Dan's phone. Who's calling?", label: 'Your name', sample: 'Sam' },
  { key: 'reason', ask: (a: Record<string, string>) => `Thanks, ${a.name}. What's the call about?`, label: 'Your reason', sample: 'A question about the agent team setup' },
  { key: 'number', ask: () => "And what's a good number to call you back on?", label: 'Callback number', sample: '555-0142' },
] as const;

const demo: Demo = (root, { sounds }) => {
  function ring() {
    root.replaceChildren(h('div', { class: 'demo-center' },
      h('p', {}, "You're the caller. Make up any details you like."),
      button('Start the call', call, 'primary')));
  }
  function call() {
    const answers: Record<string, string> = {};
    const log = h('ol', { class: 'demo-log talk', 'aria-live': 'polite', 'aria-label': 'Call transcript' });
    const controls = h('div', { class: 'demo-stack' });
    const say = (who: 'Eve' | 'You', text: string) => { addLine(log, h('b', {}, who), text).classList.toggle('mine', who === 'You'); };
    root.replaceChildren(log, controls);

    const ask = (i: number) => {
      const q = QUESTIONS[i];
      if (!q) { decide(); return; }
      say('Eve', typeof q.ask === 'string' ? q.ask : q.ask(answers));
      const input = h('input', { type: 'text', maxLength: 90, placeholder: q.sample, autocomplete: 'off' });
      const form = h('form', { class: 'demo-row', onsubmit: (event: Event) => {
        event.preventDefault();
        answers[q.key] = input.value.trim() || q.sample;
        say('You', answers[q.key]);
        sounds.select(i);
        ask(i + 1);
      } }, field(q.label, input), h('button', { class: 'button primary', type: 'submit' }, 'Say it'));
      controls.replaceChildren(form);
      input.focus({ preventScroll: true });
    };
    const decide = () => {
      say('Eve', 'One moment while I check whether Dan can take this.');
      const take = button('Take the call', () => end(true), 'primary');
      controls.replaceChildren(
        h('p', {}, h('b', {}, "Now you're Dan. "), `Eve has ${answers.name} on the line about “${answers.reason}”.`),
        h('div', { class: 'demo-row' }, take, button('Take a message instead', () => end(false))));
      take.focus({ preventScroll: true });
    };
    const end = (transfer: boolean) => {
      say('Eve', transfer ? "Dan can talk now. I'm connecting you." : "I'll pass this to Dan, with your number. Goodbye.");
      sounds.chime();
      const again = button('Call again', call);
      controls.replaceChildren(
        h('div', { class: 'demo-sheet' },
          h('p', { class: 'demo-flag' }, 'The email Dan would get'),
          h('h3', {}, `Call from ${answers.name}`),
          h('dl', {}, ...[['Reason', answers.reason], ['Callback', answers.number], ['Outcome', transfer ? 'Transferred to Dan' : 'Message taken'], ['To do', transfer ? 'Nothing. You spoke on the call.' : `Call ${answers.name} back on ${answers.number}.`]]
            .map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))),
        h('div', { class: 'demo-row' }, again));
      again.focus({ preventScroll: true });
    };
    ask(0);
  }
  ring();
};
export default demo;
