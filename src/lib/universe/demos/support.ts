// A two-sided support desk: write in as a customer, answer as staff.
import { addLine, button, choice, field, h, keywords, status, type Demo } from './kit';

type Route = 'shipments' | 'quotes' | 'docs' | 'support';
// swift-ship sends chat to four functions with these names. Keywords stand in for the model here.
const RULES: Record<Exclude<Route, 'support'>, string[]> = {
  shipments: ['where', 'track', 'tracking', 'late', 'arrive', 'arrived', 'delivery', 'delivered', 'lost', 'package', 'parcel', 'shipment'],
  quotes: ['quote', 'price', 'cost', 'much', 'rate', 'estimate', 'charge'],
  docs: ['how', 'pack', 'wrap', 'label', 'account', 'register', 'password', 'fragile', 'guide', 'reset'],
};
const ARTICLES = [
  { title: 'Packing something fragile', text: 'Wrap each item on its own, fill every gap, and leave space between the item and the box wall.', words: 'pack wrap fragile glass box item' },
  { title: 'Creating an account', text: 'Choose Register, enter your email, and set a password. You can edit your profile afterwards.', words: 'account register email password profile create' },
  { title: 'Resetting a password', text: 'Choose Forgot password on the sign-in page and follow the link in the email.', words: 'reset password forgot sign link' },
];
interface Ticket { id: number; route: Route; subject: string; open: boolean; thread: { from: 'Customer' | 'Staff' | 'Guide'; text: string }[] }
const EXAMPLES = ['Where is my package?', 'How much to ship a bicycle?', 'How do I pack a glass lamp?', 'My driver was very kind'];

const demo: Demo = (root, { sounds }) => {
  const tickets: Ticket[] = [];
  let side: 'customer' | 'staff' = 'customer', current: Ticket | undefined, filter: 'open' | 'all' = 'open';
  const view = h('div', { class: 'demo-stack' });
  const said = status();
  const waiting = () => tickets.filter((t) => t.open && t.thread.at(-1)!.from === 'Customer').length;
  const tabs = choice('Side', [['customer', 'Customer'], ['staff', 'Staff']], side, (v) => { side = v; said.textContent = ''; render(); });

  function route(text: string): { to: Route; matched: string[] } {
    const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
    const scored = (Object.entries(RULES) as [Route, string[]][]).map(([to, list]) => ({ to, matched: [...new Set(words.filter((w) => list.includes(w) || list.includes(w.replace(/s$/, ''))))] }));
    const best = scored.sort((a, b) => b.matched.length - a.matched.length)[0];
    return best.matched.length ? best : { to: 'support', matched: [] };
  }
  function submit(text: string) {
    const { to, matched } = route(text);
    const ticket: Ticket = { id: tickets.length + 1, route: to, subject: text, open: true, thread: [{ from: 'Customer', text }] };
    said.textContent = `Routed to ${to}. ${matched.length ? `Matched: ${matched.join(', ')}.` : 'No rule matched, so a person gets it.'}`;
    if (to === 'docs') {
      const words = keywords(text);
      const found = ARTICLES.map((a) => ({ a, n: words.filter((w) => a.words.includes(w)).length })).sort((x, y) => y.n - x.n)[0];
      if (found.n) ticket.thread.push({ from: 'Guide', text: `${found.a.title}: ${found.a.text}` });
      else said.textContent += ' No sample article fits, so it stays in the queue.';
    }
    tickets.push(ticket);
    current = ticket;
    sounds.select(['shipments', 'quotes', 'docs', 'support'].indexOf(to));
    render();
  }
  const reply = (from: 'Customer' | 'Staff') => {
    const input = h('input', { type: 'text', maxLength: 160, autocomplete: 'off', placeholder: from === 'Staff' ? 'Write a reply' : 'Add a message' });
    return h('form', { class: 'demo-row', onsubmit: (e: Event) => {
      e.preventDefault();
      if (!input.value.trim() || !current) return;
      current.thread.push({ from, text: input.value.trim() });
      current.open = true;
      said.textContent = from === 'Staff' ? 'Sent. Switch to Customer to read it.' : 'Sent. Switch to Staff to answer it.';
      sounds.tick();
      render();
    } }, field(from === 'Staff' ? 'Reply as staff' : 'Reply as the customer', input), h('button', { class: 'button primary', type: 'submit' }, 'Send'));
  };
  function thread(ticket: Ticket) {
    const log = h('ol', { class: 'demo-log talk', 'aria-label': `Ticket ${ticket.id}` });
    ticket.thread.forEach((m) => addLine(log, h('b', {}, m.from), m.text).classList.toggle('mine', m.from.toLowerCase() === side));
    return log;
  }
  const close = (ticket: Ticket, label: string) => button(label, () => { ticket.open = !ticket.open; said.textContent = `Ticket ${ticket.id} is ${ticket.open ? 'open' : 'closed'}.`; if (!ticket.open) sounds.chime(); render(); });

  function render() {
    tabs.querySelector('[data-value="staff"]')!.textContent = waiting() ? `Staff (${waiting()} waiting)` : 'Staff';
    if (side === 'customer') {
      const input = h('input', { type: 'text', maxLength: 160, autocomplete: 'off', placeholder: 'Ask about a shipment, a price, or how to do something' });
      view.replaceChildren(
        h('form', { class: 'demo-row', onsubmit: (e: Event) => { e.preventDefault(); if (input.value.trim()) submit(input.value.trim()); } }, field('New request', input), h('button', { class: 'button primary', type: 'submit' }, 'Send request')),
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Example requests' }, ...EXAMPLES.map((text) => h('button', { type: 'button', onclick: () => submit(text) }, text))),
        ...(current ? [h('h3', {}, `Ticket ${current.id}: ${current.route}${current.open ? '' : ' (closed)'}`), thread(current), reply('Customer'),
          current.open && current.thread.at(-1)!.from !== 'Customer' ? h('div', { class: 'demo-row' }, close(current, 'That solved it')) : ''] : []));
      return;
    }
    const shown = tickets.filter((t) => filter === 'all' || t.open);
    const selected = current && shown.includes(current) ? current : undefined;
    view.replaceChildren(
      choice('Show', [['open', 'Open'], ['all', 'All']], filter, (v) => { filter = v; render(); }),
      shown.length ? h('div', { class: 'demo-split' },
        h('ul', { class: 'queue' }, ...shown.map((t) => h('li', {}, h('button', { type: 'button', 'aria-pressed': String(t === selected), onclick: () => { current = t; render(); } },
          h('b', {}, `#${t.id} ${t.route}`), h('span', {}, t.subject), h('em', {}, !t.open ? 'Closed' : t.thread.at(-1)!.from === 'Customer' ? 'Needs a reply' : 'Answered'))))),
        selected ? h('div', { class: 'demo-stack' }, thread(selected), reply('Staff'), h('div', { class: 'demo-row' }, close(selected, selected.open ? 'Close ticket' : 'Reopen ticket')))
          : h('p', { class: 'demo-dim' }, 'Pick a ticket to answer it.'))
        : h('p', { class: 'demo-dim' }, tickets.length ? 'No open tickets.' : 'The queue is empty. Switch to Customer and send a request first.'));
  }
  root.replaceChildren(tabs, said, view);
  render();
};
export default demo;
