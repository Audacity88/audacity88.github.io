import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as forms from '../src/lib/field/forms.ts';
import { BAR_STEPS, MOODS, STEP } from '../src/lib/field/score.ts';

const source = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
const field = source('components/Field.astro');
const stage = source('lib/field/stage.ts');
const consulting = source('pages/work-with-me.astro');
const box = () => [[-1, -0.5], [1, -0.5], [1, 0.5], [-1, 0.5]];
const make = {
  brief: (n, r) => forms.brief(n, r),
  audit: (n, r) => forms.audit(n, r),
  team: (n, r) => forms.team(n, r),
  ripple: (n, r) => forms.ripple(n, r),
  week: (n, r) => forms.week(n, r),
  rings: (n, r) => forms.rings(n, r),
  cache: (n, r) => forms.cache(n, r),
  landscape: (n, r) => forms.islands(n, r, false, box),
  portrait: (n, r) => forms.islands(n, r, true, box),
  words: (n, r) => forms.words(n, r, 'hi', box),
};

test('every form is finite, on screen, coloured, and repeatable', () => {
  for (const [name, form] of Object.entries(make)) {
    const data = form(4000, forms.rng(1));
    assert.equal(data.length, 16000, name);
    for (let i = 0; i < data.length; i += 4) {
      const [x, y, z, tone] = data.subarray(i, i + 4);
      assert.ok(Math.abs(x) < 2.6 && Math.abs(y) < 2.6 && Math.abs(z) < 1.6, `${name} ${x} ${y} ${z}`);
      assert.ok(tone >= 0 && tone < 4, `${name} tone ${tone}`);
    }
    assert.deepEqual(form(4000, forms.rng(1)), data, name);
  }
});

test('the cache form lights exactly 818 then 931 of 1000 beads', () => {
  const data = forms.cache(forms.CACHE_BEADS, forms.rng(9));
  const lit = (rate) => Array.from({ length: forms.CACHE_BEADS }, (_, i) => data[i * 4 + 3] % 1).filter((rank) => rank <= rate).length;
  assert.equal(lit(0.818), 818);
  assert.equal(lit(0.931), 931);
  assert.match(stage, /before: 0\.818, after: 0\.931/);
  assert.match(field, /81\.8%/);
  assert.match(field, /93\.1%/);
});

test('islands match the visible projects in order', () => {
  const projects = JSON.parse(source('data/projects.json')).filter((project) => !project.hidden).sort((a, b) => a.order - b.order);
  assert.deepEqual(projects.map((project) => project.id), [...forms.ISLANDS]);
});

test('each service scene links to a real offer and repeats its published terms', () => {
  const links = [...field.matchAll(/work-with-me\/#([a-z-]+)/g)].map((match) => match[1]);
  assert.deepEqual(links, ['ai-phone-line', 'fractional-ai-engineer', 'grok-bot-setup']);
  for (const id of links) assert.ok(consulting.includes(`anchor: '${id}'`) || consulting.includes(`id="${id}"`), id);
  assert.equal([...field.matchAll(/href=\{`\$\{base\}work-with-me\/`\}/g)].length, 3);
  assert.ok(field.includes('AI workflow audit'));
  assert.ok(field.includes('Agent team setup'));
  assert.match(field, /First, sort the work/);
  assert.match(field, /Two to four weeks/);
  assert.match(field, /Then an agent with limits/);
  assert.doesNotMatch(field, /Three to six weeks/);
  assert.match(field, /\$500 one-time/);
  assert.match(consulting, /\$500 one-time/);
  assert.match(field, /\$300 to \$600/);
  assert.match(consulting, /\$300[–-]600/);
  assert.match(field, /href=\{`\$\{base\}eve\/`\}/);
  assert.doesNotMatch(field, /tel:\+18722594604|\+1 \(872\) 259-4604/);
  assert.match(consulting, /tel:\+18722594604/);
});

test('music is synthesised, starts only from a press, and can be muted', () => {
  assert.equal(stage.match(/new AudioContext/g).length, 1);
  const play = stage.slice(stage.indexOf('function play()'), stage.indexOf('function mute()'));
  assert.match(play, /new AudioContext/);
  // The only caller of play() is the music button's click handler.
  assert.equal(stage.match(/\bplay\(\)/g).length, 2);
  assert.match(stage, /addEventListener\('click', \(\) => \(playing \? mute\(\) : play\(\)\)\)/);
  assert.equal(field.match(/data-music>/g).length, 1);
  assert.doesNotMatch(field, /Tour with music|data-tour|class="hud/);
  assert.match(stage, /'Mute music' : 'Play music'/);
  assert.doesNotMatch(field, /<audio|autoplay|\.(mp3|m4a|ogg|wav)/);
  assert.equal(BAR_STEPS * STEP, 8);
  assert.equal(MOODS.length, field.match(/<section class="scene/g).length);
  assert.ok(MOODS[0].order < MOODS.at(-1).order);
});

test('motion and theme controls are icons with names and matching tooltips', () => {
  assert.match(field, /aria-label="Pause motion" data-tip="Pause motion"/);
  assert.match(stage, /'Resume motion' : 'Pause motion'/);
  const picker = source('components/PaletteMenu.astro');
  const markup = picker.slice(picker.indexOf('<div class="palette-control">'), picker.indexOf('<script>'));
  assert.match(markup, /aria-label=\{name\} data-tip=\{name\}/);
  assert.doesNotMatch(markup, /<span|palette-desc|:theme/);
  for (const name of ['Auto', 'Day', 'Night', 'Mono', 'Ocean']) assert.ok(picker.includes(`name: '${name}'`), name);
  assert.match(source('styles/global.css'), /\[data-tip\]:is\(:hover, :focus-visible\)::after/);
});

test('the tour keeps native scrolling and does not freeze a scene for most of a screen', () => {
  assert.match(field, /scroll-behavior: auto/);
  assert.match(field, /min-height: 128vh/);
  assert.match(field, /min-height: 128svh/);
  assert.match(field, /min-height: calc\(122vh - 100px\)/);
  assert.match(field, /min-height: 136vh/);
  assert.doesNotMatch(field, /min-height: 165vh|min-height: 175vh|min-height: 150vh/);
  assert.match(stage, /addEventListener\('scroll', wake, \{ passive: true \}\)/);
  assert.doesNotMatch(stage, /scroll-snap|preventDefault\(|wheel/);
  assert.match(stage, /span - hold/);
  assert.match(stage, /index === PROJECTS \? clamp\(\(y - \(tops\[next\] - height\)\) \/ height\)/);
});

test('the home page is the tour, and every section that left it has a new address', () => {
  const home = source('pages/index.astro');
  assert.doesNotMatch(home, /<section/);
  for (const id of ['projects', 'contact']) assert.ok(field.includes(`id="${id}"`), id);
  for (const id of ['consulting', 'open-source', 'experience', 'how-i-work', 'about']) assert.ok(home.includes(`id: '${id}'`), id);
  // The script forwards old links. Without it they land on the matching link in the noscript list.
  assert.match(home, /location\.replace\(forwards\[location\.hash\]\)/);
  assert.match(home, /<noscript>[\s\S]*<li id=\{id\}><a href=\{href\}>[\s\S]*<\/noscript>/);
  const background = source('pages/background.astro');
  for (const id of ['about', 'open-source']) assert.ok(background.includes(`id="${id}"`), id);
  assert.ok(source('components/ResumeSection.astro').includes('id="resume-experience-title"'));
  assert.ok(background.includes('ResumeSection'));
  // Projects and services stay on their own pages instead of being repeated here.
  assert.doesNotMatch(background, /ProjectCard|consulting-strip/);
});

test('the consulting page keeps the handover sentence and leaves out the withdrawn review', () => {
  assert.ok(consulting.includes('Every setup comes with handover documentation you can run and modify yourself.'));
  assert.doesNotMatch(field, /handover documentation/);
  // Dan removed this offer in cbb366a.
  assert.doesNotMatch(consulting + field, /reliability and cost review/i);
});
