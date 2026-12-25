// Prompt caching you can break. Every number here comes from comparing the actual text on screen.
import { button, h, status, type Demo } from './kit';

interface Block { name: string; text: string }
const START: Block[] = [
  { name: 'Instructions', text: 'You are a support agent for a small shop. Be brief. Look up an order before you answer. Never promise a refund.' },
  { name: 'Tools', text: 'find_order(id) returns status and items. find_policy(topic) returns the matching policy. draft_reply(text) saves a draft.' },
  { name: 'Screenshot', text: '[image: checkout-error.png 1280x800 data=9f3ac17be2d04458a6c1f0b7e95d2283c4aa61f7708e5b9d13fe60ac]' },
  { name: 'Customer', text: 'I paid twice for order 1042. Here is what I saw.' },
];
const TURNS: Block[][] = [
  [{ name: 'Agent', text: 'I found order 1042. One payment went through and one is still pending.' }, { name: 'Customer', text: 'Will the pending one go away on its own?' }],
  [{ name: 'Agent', text: 'I will check the payment policy before I answer that.' }, { name: 'Customer', text: 'Thanks. I also need to change the delivery address.' }],
  [{ name: 'Agent', text: 'I can draft that change for a person to approve.' }, { name: 'Customer', text: 'Please do. The new address is on my account.' }],
  [{ name: 'Agent', text: 'The draft is ready. Nothing has changed on the order yet.' }, { name: 'Customer', text: 'Great, that is everything.' }],
];
/** Cached input billed at a tenth of the usual price: the same assumption as the home page example. */
const CACHED_PRICE = 0.1;
const SEPARATOR = '\n';

const demo: Demo = (root, { sounds }) => {
  let blocks: Block[] = [], sent: string[] = [], turn = 0, wholeTools = true;
  const list = h('ol', { class: 'cache-blocks' });
  const log = h('ol', { class: 'demo-log cache-log', 'aria-label': 'Requests sent' });
  const said = status();
  const full = () => blocks.map((b) => b.text).join(SEPARATOR);

  /** Longest run of matching characters from the start, against any earlier request. */
  const reusable = (text: string) => sent.reduce((best, old) => {
    let n = 0;
    while (n < old.length && n < text.length && old[n] === text[n]) n++;
    return Math.max(best, n);
  }, 0);

  function paint(reused?: number) {
    let offset = 0;
    list.replaceChildren(...blocks.map((block) => {
      const start = offset;
      offset += block.text.length + SEPARATOR.length;
      const share = reused === undefined ? 0 : Math.max(0, Math.min(1, (reused - start) / block.text.length));
      const input = h('textarea', { rows: 2, spellcheck: false, value: block.text, 'aria-label': `${block.name} text`, oninput: () => { block.text = input.value; } });
      const state = reused === undefined ? 'Not sent yet' : share >= 1 ? 'Reused' : share > 0 ? 'Partly reused' : 'Read again';
      return h('li', { class: reused === undefined ? '' : share >= 1 ? 'hit' : 'miss' }, h('div', {}, h('b', {}, block.name), h('span', {}, state)), input);
    }));
  }
  function send(what: string) {
    const text = full(), reused = reusable(text), rate = reused / text.length;
    const first = sent.length === 0;
    sent.push(text);
    paint(reused);
    let offset = 0, broke = '';
    for (const b of blocks) { if (reused < offset + b.text.length) { broke = b.name; break; } offset += b.text.length + SEPARATOR.length; }
    const cost = Math.round((1 - rate + rate * CACHED_PRICE) * 100);
    const percent = Math.round(rate * 100);
    said.textContent = first ? 'First request. Nothing to reuse yet, so all of it is read at full price.'
      : percent === 100 ? 'Identical to an earlier request. All of it is reused.'
        : `${percent}% reused. New text starts in “${broke}”, so everything from there is read again. Input cost: about ${cost}% of full price.`;
    log.append(h('li', {}, h('span', {}, `${sent.length}. ${what}`), h('i', { class: 'meter', style: `--v:${percent}%` }), h('b', {}, `${percent}%`)));
    log.scrollTop = log.scrollHeight;
    if (percent >= 60) sounds.select(Math.round(percent / 12)); else sounds.tick();
    next.disabled = turn >= TURNS.length;
    image.disabled = !blocks.some((b) => b.name === 'Screenshot');
  }
  const next = button('Add a turn and send', () => { blocks.push(...TURNS[turn++].map((b) => ({ ...b }))); send('Added a turn'); }, 'primary');
  const image = button('Drop the old screenshot', () => { blocks = blocks.filter((b) => b.name !== 'Screenshot'); send('Dropped the screenshot'); });
  const tools = button('Reorder the tools', () => {
    const block = blocks.find((b) => b.name === 'Tools')!;
    const parts = block.text.split('. ').map((p) => p.replace(/\.$/, ''));
    block.text = `${[...parts.slice(1), parts[0]].join('. ')}.`;
    wholeTools = !wholeTools;
    send('Reordered the tools');
  });
  const edited = button('Send as edited', () => send('Sent as edited'));
  function reset() {
    blocks = START.map((b) => ({ ...b }));
    sent = [];
    turn = 0;
    log.replaceChildren();
    send('First request');
  }
  root.replaceChildren(
    h('p', { class: 'demo-lead' }, 'A provider can reuse the start of a prompt only while it stays exactly the same. Add turns to keep it stable, then change something early and watch what happens.'),
    h('div', { class: 'demo-row' }, next, image, tools, edited, button('Start over', reset, 'quiet')),
    said,
    h('div', { class: 'demo-split' }, h('div', { class: 'demo-stack' }, h('h3', {}, 'The prompt'), h('p', { class: 'demo-dim' }, 'Edit any box, then press “Send as edited”.'), list), h('div', { class: 'demo-stack' }, h('h3', {}, 'Share reused, per request'), log)));
  reset();
};
export default demo;
