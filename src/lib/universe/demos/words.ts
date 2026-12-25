// Find objects on the desk, collect their Chinese words, then take a quiz that repeats what you miss.
import { button, h, status, type Demo } from './kit';

// Positions are hand-placed on the painted desk, as percentages of the picture.
const WORDS = [
  { hanzi: '台灯', pinyin: 'táidēng', english: 'desk lamp', x: 15, y: 27 },
  { hanzi: '杯子', pinyin: 'bēizi', english: 'cup', x: 17, y: 61 },
  { hanzi: '本子', pinyin: 'běnzi', english: 'notebook', x: 9, y: 82 },
  { hanzi: '铅笔', pinyin: 'qiānbǐ', english: 'pencil', x: 19, y: 80 },
  { hanzi: '窗户', pinyin: 'chuānghu', english: 'window', x: 36, y: 15 },
  { hanzi: '电脑', pinyin: 'diànnǎo', english: 'computer', x: 52, y: 42 },
  { hanzi: '键盘', pinyin: 'jiànpán', english: 'keyboard', x: 50, y: 67 },
  { hanzi: '植物', pinyin: 'zhíwù', english: 'plant', x: 83, y: 40 },
  { hanzi: '书', pinyin: 'shū', english: 'book', x: 90, y: 74 },
];
type Word = (typeof WORDS)[number];
const NEEDED = 4;

const demo: Demo = (root, { sounds }) => {
  const collected: Word[] = [];
  const speech = 'speechSynthesis' in window ? window.speechSynthesis : undefined;
  const voice = () => speech?.getVoices().find((v) => /^zh([-_]CN)?/i.test(v.lang) && v.localService);
  const say = (word: Word) => { const v = voice(); if (!v || !speech) return; const u = new SpeechSynthesisUtterance(word.hanzi); u.voice = v; u.lang = v.lang; u.rate = 0.8; speech.cancel(); speech.speak(u); };
  const hear = (word: Word) => (voice() ? button('Hear it', () => say(word)) : '');
  const word = (w: Word, meaning = true) => h('div', { class: 'word' }, h('b', { lang: 'zh-Hans' }, w.hanzi), h('span', { lang: 'zh-Latn' }, w.pinyin), meaning ? h('em', {}, w.english) : '');

  function explore() {
    const said = status(`Pick objects on the desk. Collect ${NEEDED} to start the quiz.`);
    const card = h('div', { class: 'demo-sheet word-card' }, h('p', { class: 'demo-dim' }, 'Nothing in view yet.'));
    const quizButton = button('Take the quiz', quiz, 'primary');
    const sync = () => { quizButton.disabled = collected.length < NEEDED; };
    const scene = h('div', { class: 'scene' }, ...WORDS.map((w, i) => h('button', {
      type: 'button', style: `left:${w.x}%;top:${w.y}%`, class: collected.includes(w) ? 'got' : '', 'aria-label': `Object ${i + 1}${collected.includes(w) ? `, ${w.english}` : ''}`,
      onclick: (e: Event) => {
        scene.querySelectorAll('.aim').forEach((el) => el.classList.remove('aim'));
        const el = e.currentTarget as HTMLElement;
        el.classList.add('aim', 'got');
        el.setAttribute('aria-label', `Object ${i + 1}, ${w.english}`);
        if (!collected.includes(w)) collected.push(w);
        card.replaceChildren(word(w), hear(w));
        said.textContent = `${w.english}: ${w.hanzi}, ${w.pinyin}. ${collected.length} of ${WORDS.length} collected.`;
        sounds.select(i);
        sync();
      },
    })));
    root.replaceChildren(scene, said, card, h('div', { class: 'demo-row' }, quizButton));
    sync();
  }
  function quiz() {
    // Two right answers retire a word. A miss brings it back after two others.
    const queue = collected.map((w) => ({ w, right: 0 }));
    const total = queue.length;
    let done = 0, misses = 0;
    const said = status();
    const area = h('div', { class: 'demo-stack' });
    const ask = () => {
      const item = queue.shift();
      if (!item) {
        area.replaceChildren(h('h3', {}, `All ${total} words learned.`), h('p', {}, misses ? `You missed ${misses} along the way, and each one came back.` : 'No misses.'), h('div', { class: 'demo-row' }, button('Find more words', explore, 'primary'), button('Quiz again', quiz)));
        said.textContent = '';
        sounds.chime();
        return;
      }
      // First pass shows the pinyin; the second relies on the characters alone.
      const others = WORDS.filter((w) => w !== item.w).sort(() => Math.random() - 0.5).slice(0, 3);
      const options = [item.w, ...others].sort(() => Math.random() - 0.5);
      const choices = options.map((o) => button(o.english, () => {
        const right = o === item.w;
        choices.forEach((b, i) => { b.disabled = true; if (options[i] === item.w) b.classList.add('right'); else if (options[i] === o) b.classList.add('wrong'); });
        if (right) { item.right++; if (item.right >= 2) done++; else queue.push(item); sounds.select(item.right + 3); }
        else { misses++; item.right = 0; queue.splice(2, 0, item); sounds.tick(); }
        said.textContent = `${right ? 'Right' : 'Not quite'}. ${item.w.hanzi} (${item.w.pinyin}) means ${item.w.english}. ${done} of ${total} learned.`;
        next.hidden = false;
        next.focus({ preventScroll: true });
      }));
      const next = button('Next word', ask, 'primary');
      next.hidden = true;
      area.replaceChildren(h('p', { class: 'demo-dim' }, 'What does this mean?'), h('div', { class: 'word big' }, h('b', { lang: 'zh-Hans' }, item.w.hanzi), item.right ? '' : h('span', { lang: 'zh-Latn' }, item.w.pinyin)), h('div', { class: 'demo-row answers' }, ...choices), h('div', { class: 'demo-row' }, next, hear(item.w)));
      choices[0].focus({ preventScroll: true });
    };
    root.replaceChildren(area, said, button('Back to the desk', explore, 'quiet'));
    ask();
  }
  explore();
  return () => speech?.cancel();
};
export default demo;
