import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const plain = (source) => source.replace(/\\'/g, "'").replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const data = read('src/data/universe.ts');
const block = (name) => data.slice(data.indexOf(`export const ${name}`), data.indexOf('\n];', data.indexOf(`export const ${name}`)));
const strings = (source) => [...source.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\'/g, "'"));
const built = new URL('../dist/universe/index.html', import.meta.url);

test('tour packages repeat the published consulting copy', () => {
  const source = plain(read('src/pages/work-with-me.astro'));
  const packages = block('packages');
  const prose = strings(packages).filter((s) => s.includes(' ') && !['Full details', 'Scope this package'].includes(s));
  assert.ok(prose.length > 25);
  for (const text of prose) {
    // Some notes join two published sentences.
    for (const sentence of text.split(/(?<=\.) (?=[A-Z])/)) {
      if (['Phone line', 'Agent team', 'Grok Bot'].includes(sentence)) continue;
      assert.ok(source.includes(sentence), `Not on the consulting pages: ${sentence}`);
    }
  }
  const page = read('src/pages/work-with-me.astro');
  for (const [, id] of packages.matchAll(/work-with-me\/#([\w-]+)/g)) assert.ok(page.includes(`anchor: '${id}'`) || page.includes(`id="${id}"`), id);
});

test('tour workshop roles match the published diagram', () => {
  const diagram = read('src/components/WorkshopDiagram.astro').replace(/\\'/g, "'");
  const roles = [...block('roles').matchAll(/\{ id: '(\w+)'.*?\bname: '([^']+)', job: (?:'([^']+)'|"([^"]+)"), alone: (?:'([^']+)'|"([^"]+)")/g)];
  assert.equal(roles.length, 13);
  for (const [, id, name, job1, job2, alone1, alone2] of roles) {
    assert.ok(diagram.includes(`id: '${id}'`));
    assert.ok(diagram.includes(`name: '${name}'`), name);
    assert.ok(diagram.includes(job1 ?? job2), `${name} job`);
    assert.ok(diagram.includes(alone1 ?? alone2), `${name} limit`);
  }
  const eve = plain(read('src/components/EvePage.astro'));
  const copy = data.slice(data.indexOf('export const eve'), data.indexOf('export const cache '));
  for (const text of strings(copy).filter((s) => /[.]$/.test(s))) assert.ok(eve.includes(text), text);
});

test('tour cache figures match the live homepage field', () => {
  const field = read('src/components/Field.astro');
  assert.match(data, /cache = \{ before: 81\.8, after: 93\.1 \}/);
  assert.match(field, /81\.8%/);
  assert.match(field, /93\.1%/);
  assert.ok(field.includes('Controlled A/B on the same 30 prompts. About 51% lower effective input cost.'));
  assert.ok(data.includes('Controlled A/B on the same 30 prompts. About 51% lower effective input cost.'));
});

test('tour is unlisted, noindex, and always leaves a way out', () => {
  const home = read('src/pages/index.astro');
  const page = read('src/pages/universe.astro');
  assert.match(home, /Field/);
  assert.doesNotMatch(home, /universe/);
  assert.doesNotMatch(read('src/pages/sitemap.xml.ts'), /universe/);
  assert.match(page, /name="robots" content="noindex"/);
  assert.doesNotMatch(page, /name="robots" content="noindex,/);
  assert.match(page, />Skip to portfolio</);
  assert.match(page, /id="sound"/);
  assert.match(read('src/styles/universe.css'), /prefers-reduced-motion: reduce/);
});

test('tour audio is synthesised and only starts from a gesture', () => {
  const audio = read('src/lib/universe/audio.ts');
  assert.equal(audio.match(/new AudioContext\(/g).length, 1);
  assert.ok(audio.indexOf('new AudioContext(') > audio.indexOf('unlock() {') && !/setInterval/.test(audio));
  for (const name of readdirSync(new URL('../src/lib/universe/', import.meta.url), { recursive: true }).filter((file) => file.endsWith('.ts'))) {
    assert.doesNotMatch(read(`src/lib/universe/${name}`), /fetch\s*\(|XMLHttpRequest|sendBeacon|<audio|new Audio\(|\.(?:mp3|ogg|wav|m4a)\b/);
  }
  assert.doesNotMatch(read('src/pages/universe.astro'), /<audio|autoplay/);
});

test('tour credits its inspiration without implying endorsement', () => {
  const page = read('src/pages/universe.astro');
  assert.match(page, /Inspired by <a href="https:\/\/openrouter\.ai\/openrouter-universe"[^>]*>OpenRouter Universe<\/a>\. Made independently; not affiliated with or endorsed by OpenRouter\./);
  assert.match(page, /\['launch', 'cards'\]\.includes\(chapter\.id\)/);
});

test('sample request follows published handoffs and stops for a human yes', () => {
  const handoffs = (from, to) => [...data.slice(data.indexOf(from), data.indexOf(to)).matchAll(/from: '(\w+)', to: '(\w+)'/g)].map((m) => [m[1], m[2]]);
  const steps = handoffs('export const relay:', 'export const revision:');
  const revision = handoffs('export const revision:', 'export const relayNames');
  const roles = block('roles');
  assert.equal(steps.length, 7);
  assert.equal(revision.length, 5);
  assert.equal(revision[0][0], 'captain');
  assert.equal(revision.at(-1)[1], 'captain', 'A revision comes back for another decision');
  for (const path of [steps, revision]) path.forEach(([from, to], i) => {
    const row = roles.split('\n').find((line) => line.includes(`id: '${from}'`));
    assert.ok(new RegExp(`to: \\[.*(?:'${to}'|\\.\\.\\.benches)`).test(row), `${from} hands off to ${to}`);
    if (i) assert.equal(path[i - 1][1], from, 'Each step starts where the last one ended');
  });
  assert.equal(steps.at(-1)[1], 'captain');
  const code = read('src/lib/universe/relay.ts');
  assert.match(code, /return; \/\/ Nothing moves until the visitor decides\./);
});

test('every demo is reachable, labelled, and has code behind it', () => {
  const list = data.slice(data.indexOf('export const demos:'), data.indexOf('const projectItem'));
  const ids = [...list.matchAll(/\{ id: '([\w-]+)', title: ['"].+?, about: ['"](.+)['"] \}/g)].map((m) => { assert.ok(m[2].length > 20, m[1]); return m[1]; });
  assert.equal(ids.length, 12);
  const room = read('src/lib/universe/play.ts');
  for (const id of ids) {
    const file = room.match(new RegExp(`'?${id}'?: \\(\\) => import\\('\\./demos/([\\w-]+)'\\)`))?.[1];
    assert.ok(file, `${id} has a loader`);
    assert.match(read(`src/lib/universe/demos/${file}.ts`), /export default demo;/);
    assert.ok(data.includes(`play: { id: '${id}'`) || data.includes(`{ id: '${id}', label:`) || data.includes(`projectItem('${id}'`), `${id} has a button`);
  }
  const projects = JSON.parse(read('src/data/projects.json')).map((project) => project.id);
  assert.deepEqual([...data.matchAll(/^  projectItem\('([\w-]+)'/gm)].map((m) => m[1]), projects, 'Every project has a playable version, in order');
});

test('the model list is dated, sourced, and carries no quality scores', () => {
  const catalog = JSON.parse(read('src/data/model-catalog.json'));
  assert.equal(catalog.source, 'https://openrouter.ai/api/v1/models');
  assert.match(data, /OpenRouter, read December 23, 2026\. It does not score quality/);
  assert.equal(catalog.read, '2026-12-23');
  for (const model of catalog.models) {
    assert.deepEqual(Object.keys(model).sort(), ['context', 'id', 'input', 'listed', 'maker', 'name', 'output', 'reads', 'tools']);
    assert.ok(model.input > 0 && model.output > 0 && model.context > 0, model.id);
  }
});

test('the universe tour stays off the live homepage and project cards', () => {
  assert.match(read('src/pages/index.astro'), /Field/);
  assert.doesNotMatch(read('src/pages/index.astro'), /universe/);
  assert.doesNotMatch(read('src/components/Field.astro'), /universe/);
  assert.match(read('src/components/DesktopToggle.astro'), /universe\//);
  assert.doesNotMatch(read('src/pages/universe.astro'), /portfolioDesktop|DesktopShell|desktop-toggle|desktop mode/i);
});

test('the tour can advance, open cards, and keep its score when skipping out', () => {
  const tour = read('src/lib/universe/tour.ts');
  const page = read('src/pages/universe.astro');
  const audio = read('src/lib/universe/audio.ts');
  assert.match(tour, /beginAuto/);
  assert.match(tour, /tickAuto/);
  assert.match(tour, /prefers-reduced-motion|still/);
  assert.match(tour, /stopAt/);
  assert.match(tour, /openCards/);
  assert.match(tour, /data-keep-score/);
  assert.match(tour, /sound\.hold\(\)/);
  assert.match(page, /id="cards-jump"/);
  assert.match(page, /data-keep-score/);
  assert.match(page, /Open the pack/);
  assert.match(audio, /hold\(\)/);
  assert.match(read('src/lib/universe/worlds.ts'), /stopAt/);
  assert.match(read('src/styles/universe.css'), /prefers-reduced-motion: reduce/);
});

test('the opening uses the painted desk and only the tour loads it', () => {
  assert.ok(existsSync(new URL('../public/universe/retro-desk-backdrop.jpg', import.meta.url)));
  assert.match(read('src/pages/universe.astro'), /--art:url\(\$\{base\}universe\/retro-desk-backdrop\.jpg\)/);
  assert.match(read('src/styles/universe.css'), /\.at-desk \.desk-art \{[^}]*var\(--art\)/);
});

test('built tour contains every chapter without JavaScript', { skip: !existsSync(built) && 'No build yet' }, () => {
  const html = readFileSync(built, 'utf8');
  for (const id of ['launch', 'consulting', 'workshop', 'open-source', 'builds', 'arcade', 'cards']) assert.match(html, new RegExp(`<section id="${id}"`));
  for (const text of ['AI workflow audit', '$500 one-time', 'Captain (the owner)', '81.8% → 93.1%', 'How I work']) assert.ok(html.includes(text), text);
  assert.doesNotMatch(html, /independent tester|Last verified builds|Homepage rewrite and consulting offers/i);
  assert.doesNotMatch(html, /tel:|\+1 \(872\) 259-4604/);
  assert.equal([...html.matchAll(/<article class="item"/g)].length, 5 + 14 + 8 + 1 + 8);
  for (const id of ['scope', 'eve', 'cache', 'steering', 'eyrie', 'swift-ship', 'witness-lexington', 'model-picker', 'codex-video-vision', 'codex-skills', 'chatgenius', 'tono4']) {
    assert.equal([...html.matchAll(new RegExp(`id="play-${id}"`, 'g'))].length, 1, `#play-${id}`);
  }
  assert.doesNotMatch(readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8'), /universe/);
});
