// Channels, threads, search, and an assistant that answers by finding messages. Sample people, sample history.
import { addLine, button, field, h, keywords, status, timers, type Demo } from './kit';

interface Message { id: number; room: string; who: string; text: string; replies: { who: string; text: string }[] }
const ROOMS: [string, string][] = [['general', '# general'], ['launch', '# launch'], ['ana', 'Ana (direct)'], ['assistant', 'Assistant']];
const HISTORY: [string, string, string, [string, string][]?][] = [
  ['general', 'Ana', 'Lunch and learn is on Thursday at noon. Bring questions about the search index.'],
  ['general', 'Ben', 'The office wifi password is on the card by the door.', [['Ana', 'Thank you, I never remember where it lives.']]],
  ['launch', 'Ana', 'We moved the launch to March 4 so testing gets a full week.'],
  ['launch', 'Ben', 'The pricing page still needs a review from Chloe before launch.', [['Chloe', 'I can do it on Monday.']]],
  ['launch', 'Chloe', 'File uploads fail above 20 MB. I opened a bug and I am working on it.'],
  ['ana', 'Ana', 'Can you look over the welcome email when you get a minute?'],
];
const ASKS = ['When is the launch?', 'Who is reviewing the pricing page?', 'What is wrong with uploads?'];

const demo: Demo = (root, { sounds }) => {
  const clock = timers();
  let next = 0, room = 'launch', open: Message | undefined, query = '';
  const messages: Message[] = HISTORY.map(([r, who, text, replies = []]) => ({ id: next++, room: r, who, text, replies: replies.map(([w, t]) => ({ who: w, text: t })) }));
  const rooms = h('div', { class: 'choice rooms', role: 'group', 'aria-label': 'Conversations' });
  const log = h('ol', { class: 'demo-log talk', 'aria-live': 'polite' });
  const side = h('div', { class: 'demo-stack thread', hidden: true });
  const said = status();
  const search = h('input', { type: 'search', autocomplete: 'off', placeholder: 'Try “launch”', oninput: () => { query = search.value; paint(); } });
  const input = h('input', { type: 'text', maxLength: 200, autocomplete: 'off' });
  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Questions to try' }, ...ASKS.map((q) => h('button', { type: 'button', onclick: () => send(q) }, q)));
  const label = (id: string) => ROOMS.find(([r]) => r === id)![1];

  const line = (m: Message, from = false) => {
    const el = addLine(log, h('b', {}, from ? `${m.who} in ${label(m.room)}` : m.who), m.text);
    el.classList.toggle('mine', m.who === 'You');
    if (from) el.append(h('button', { type: 'button', class: 'mini', onclick: () => { search.value = query = ''; enter(m.room); } }, 'Go to message'));
    else if (m.room !== 'assistant') el.append(h('button', { type: 'button', class: 'mini', onclick: () => { open = m; paint(); side.querySelector('input')?.focus({ preventScroll: true }); } }, m.replies.length ? `${m.replies.length} ${m.replies.length === 1 ? 'reply' : 'replies'}` : 'Reply'));
  };
  function paint() {
    rooms.replaceChildren(...ROOMS.map(([id, text]) => h('button', { type: 'button', 'aria-pressed': String(id === room), onclick: () => { search.value = query = ''; enter(id); } }, text)));
    log.replaceChildren();
    const words = query.trim().toLowerCase();
    if (words) {
      const hits = messages.filter((m) => m.room !== 'assistant' && `${m.text} ${m.replies.map((r) => r.text).join(' ')}`.toLowerCase().includes(words));
      hits.forEach((m) => line(m, true));
      said.textContent = `${hits.length} ${hits.length === 1 ? 'match' : 'matches'}.`;
    } else messages.filter((m) => m.room === room).forEach((m) => line(m));
    if (room === 'assistant' && !words && !log.children.length) addLine(log, h('b', {}, 'Assistant'), "Ask me about anything said in the other conversations. I'll quote what I find.");
    log.setAttribute('aria-label', label(room));
    input.placeholder = room === 'assistant' ? 'Ask about the history' : `Message ${label(room)}`;
    chips.hidden = room !== 'assistant';
    side.hidden = !open;
    if (open) {
      const reply = h('input', { type: 'text', maxLength: 200, autocomplete: 'off' });
      const thread = h('ol', { class: 'demo-log talk', 'aria-label': 'Thread' });
      [open, ...open.replies].forEach((m) => addLine(thread, h('b', {}, m.who), m.text).classList.toggle('mine', m.who === 'You'));
      side.replaceChildren(h('h3', {}, 'Thread'), thread, h('form', { class: 'demo-row', onsubmit: (e: Event) => {
        e.preventDefault();
        if (!reply.value.trim() || !open) return;
        open.replies.push({ who: 'You', text: reply.value.trim() });
        sounds.tick(); paint();
        side.querySelector('input')?.focus({ preventScroll: true });
      } }, field('Reply in thread', reply), h('button', { type: 'submit', class: 'button' }, 'Reply')), button('Close thread', () => { open = undefined; paint(); input.focus({ preventScroll: true }); }, 'quiet'));
    }
  }
  function enter(id: string) { room = id; open = undefined; said.textContent = ''; sounds.select(ROOMS.findIndex(([r]) => r === id)); paint(); }

  /** Rank every message, including ones the visitor just wrote, by how many question words it shares. */
  function answer(question: string) {
    const asked = keywords(question);
    const found = messages.filter((m) => m.room !== 'assistant')
      .flatMap((m) => [{ who: m.who, room: m.room, text: m.text, extra: '' }, ...m.replies.map((r) => ({ who: r.who, room: m.room, text: r.text, extra: m.text }))])
      .map((m) => ({ ...m, score: keywords(m.text).filter((w) => asked.includes(w)).length + keywords(m.extra).filter((w) => asked.includes(w)).length * 0.6 }))
      .filter((m) => m.score >= 0.6).sort((a, b) => b.score - a.score);
    const best = found.filter((m) => m.score >= found[0].score * 0.6).slice(0, 2);
    return best.length ? best.map((m) => `${m.who} said in ${label(m.room)}: “${m.text}”`).join(' ') : "I couldn't find anything about that in the messages.";
  }
  function send(text: string) {
    search.value = query = '';
    messages.push({ id: next++, room, who: 'You', text, replies: [] });
    sounds.tick();
    paint();
    if (room !== 'assistant') { said.textContent = 'Sent. The assistant can find it now.'; return; }
    said.textContent = 'Looking through the messages…';
    clock.after(600, () => { messages.push({ id: next++, room: 'assistant', who: 'Assistant', text: answer(text), replies: [] }); said.textContent = ''; sounds.select(4); paint(); });
  }
  const form = h('form', { class: 'demo-row', onsubmit: (e: Event) => { e.preventDefault(); if (input.value.trim()) { send(input.value.trim()); input.value = ''; } } }, field('Message', input), h('button', { type: 'submit', class: 'button primary' }, 'Send'));
  root.replaceChildren(h('div', { class: 'demo-row' }, rooms, field('Search', search)), said, h('div', { class: 'chat' }, h('div', { class: 'demo-stack' }, log, chips, form), side));
  paint();
  return () => clock.clear();
};
export default demo;
