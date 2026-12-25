// Weigh the evidence: four public accounts of the first shot at Lexington, April 19, 1775.
// Quotations checked against the linked sources on December 23, 2026.
import { button, h, status, type Demo } from './kit';

type Reading = 'militia' | 'regulars' | 'unclear';
const TOMLINSON = 'https://www.gutenberg.org/files/20636/20636-h/20636-h.htm';
const NPS = 'https://www.nps.gov/articles/embattled-farmers-and-the-shot-heard-round-the-world-the-battles-of-lexington-and-concord-teaching-with-historic-places.htm';
const WITNESSES: { name: string; who: string; quote: string; reading: Reading; why: string; source: string; label: string }[] = [
  {
    name: 'John Parker', who: 'Commander of the Lexington militia. Sworn statement, April 25, 1775.', reading: 'regulars',
    quote: 'I immediately ordered our militia to disperse, and not to fire. Immediately said troops made their appearance, and rushed furiously, fired upon, and killed eight of our party, without receiving any provocation therefor from us.',
    why: 'He says the troops fired without provocation. He also led the militia, so he had a reason to say so.', source: TOMLINSON, label: 'Tomlinson, 1855',
  },
  {
    name: 'Lt. John Barker', who: 'British officer, 4th Regiment. Diary, April 19, 1775.', reading: 'militia',
    quote: 'on our coming near them they fired one or two shots, upon which our Men without any orders rushed in upon them, fired and put ‘em to flight',
    why: "He says the militia fired first. He was on the other side, and he admits his own men acted without orders.", source: NPS, label: 'National Park Service',
  },
  {
    name: 'Edward Thoroton Gould', who: "Of the king's own regiment of foot. Sworn statement, April 25, 1775.", reading: 'unclear',
    quote: 'which party fired first I can not exactly say, as our troops rushed on shouting and huzzaing previous to the firing',
    why: 'He was there and still could not say. A witness who admits a limit is useful evidence too.', source: `${TOMLINSON}#page114`, label: 'Tomlinson, 1855',
  },
  {
    name: 'Thomas Rice Willard', who: 'Watched from a window beside the common. Sworn statement, April 23, 1775.', reading: 'unclear',
    quote: 'there was not a gun fired till the militia of Lexington were dispersed',
    why: 'He says when the firing began, not who began it. It is easy to read more into this than he said.', source: `${TOMLINSON}#page097`, label: 'Tomlinson, 1855',
  },
];
const READINGS: [Reading, string][] = [['militia', 'Militia fired first'], ['regulars', 'Regulars fired first'], ['unclear', "Doesn't say who"]];

const demo: Demo = (root, { sounds }) => {
  const solved = new Set<number>();
  let current = 0;
  const said = status();
  const tabs = h('div', { class: 'choice', role: 'group', 'aria-label': 'Witnesses' });
  const card = h('div', { class: 'demo-sheet' });
  const verdict = h('div', { class: 'demo-stack' });

  function render() {
    tabs.replaceChildren(...WITNESSES.map((w, i) => h('button', { type: 'button', 'aria-pressed': String(i === current), onclick: () => { current = i; said.textContent = ''; render(); } }, `${solved.has(i) ? '✓ ' : ''}${w.name}`)));
    const w = WITNESSES[current];
    card.replaceChildren(
      h('h3', {}, w.name), h('p', { class: 'demo-dim' }, w.who), h('blockquote', {}, `“…${w.quote}…”`),
      h('p', {}, h('a', { class: 'text-link', href: w.source, target: '_blank', rel: 'noreferrer' }, `Source: ${w.label}`)),
      solved.has(current) ? h('p', { class: 'demo-key' }, w.why)
        : h('div', { class: 'demo-row', role: 'group', 'aria-label': 'What does this account say?' }, ...READINGS.map(([id, label]) => button(label, () => judge(id)))));
    verdict.replaceChildren(h('h3', {}, 'So who fired first?'), solved.size < WITNESSES.length
      ? h('p', { class: 'demo-dim' }, `Read every witness first. ${solved.size} of ${WITNESSES.length} done.`)
      : h('div', { class: 'demo-row' }, button('The militia', () => conclude('militia')), button('The regulars', () => conclude('regulars')), button("These four can't settle it", () => conclude('unclear'))));
  }
  function judge(reading: Reading) {
    const w = WITNESSES[current];
    if (reading !== w.reading) { said.textContent = 'Read it again. What do the words themselves claim?'; sounds.tick(); return; }
    solved.add(current);
    sounds.select(solved.size);
    said.textContent = `Yes. ${solved.size} of ${WITNESSES.length} read.`;
    render();
    (card.querySelector('.demo-key') as HTMLElement).tabIndex = -1;
    card.querySelector<HTMLElement>('.demo-key')!.focus({ preventScroll: true });
  }
  function conclude(reading: Reading) {
    if (reading === 'unclear') {
      said.textContent = "That's the strongest claim this evidence supports. Each side blames the other, and two witnesses don't name anyone.";
      sounds.chime();
    } else {
      said.textContent = reading === 'militia' ? 'Barker supports that, but Parker says the opposite, and the other two do not name anyone.' : 'Parker supports that, but Barker says the opposite, and the other two do not name anyone.';
      sounds.tick();
    }
  }
  root.replaceChildren(h('p', { class: 'demo-lead' }, 'Decide what each account actually says about the first shot.'), tabs, card, said, verdict);
  render();
};
export default demo;
