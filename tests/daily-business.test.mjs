import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const entries = JSON.parse(readFileSync(new URL('../src/data/daily-business.json', import.meta.url), 'utf8'));
const source = readFileSync(new URL('../src/data/daily-business.ts', import.meta.url), 'utf8');
const indexPage = readFileSync(new URL('../src/pages/daily-business/index.astro', import.meta.url), 'utf8');
const entryPage = readFileSync(new URL('../src/pages/daily-business/[slug].astro', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../src/layouts/JournalLayout.astro', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles/daily-business.css', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
const mainNav = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');

const localEditing = /New entry|Edit entry|Save a copy|Upgrade a saved copy|data-copy|This copy runs locally|file-picker|No demo attached yet|No notes yet/i;

test('daily business entries stay typed, unique, and ready for later days', () => {
  assert.ok(Array.isArray(entries) && entries.length);
  assert.equal(new Set(entries.map((entry) => entry.day)).size, entries.length);
  for (const entry of entries) {
    assert.ok(Number.isInteger(entry.day) && entry.day > 0);
    assert.ok(['Work in progress', 'Complete'].includes(entry.status));
    for (const field of ['title', 'description']) assert.ok(typeof entry[field] === 'string' && entry[field].trim());
    for (const field of ['demo', 'summary', 'learnings']) assert.equal(typeof entry[field], 'string');
  }
  const day1 = entries.find((entry) => entry.day === 1);
  assert.ok(day1);
  assert.equal(day1.title, 'Wedding florist quoting');
  assert.equal(day1.status, 'Work in progress');
  assert.equal(day1.description, 'How much do extra tables add to a wedding flower quote? I’m building a tool to estimate the added cost and check whether a small change to the floral recipe avoids buying another bunch.');
  assert.match(day1.summary, /The daily-business journal itself could also become a \$5 downloadable template/);
  assert.match(day1.summary, /estimate of revenue per hour/);
  assert.match(source, /entrySlug/);
  assert.match(source, /daily-business\/\$\{entrySlug\(day\)\}/);
  assert.match(indexPage, /idea in → 100% autonomous business out/);
  assert.match(indexPage, /80% working prototype/);
  assert.match(indexPage, /hard final 20%/);
  assert.match(entryPage, /filled\(entry\.demo\)/);
  assert.match(entryPage, /filled\(entry\.summary\)/);
  assert.match(entryPage, /filled\(entry\.learnings\)/);
  assert.match(sitemap, /daily-business/);
  assert.doesNotMatch(mainNav.slice(mainNav.indexOf('<nav'), mainNav.indexOf('</nav>')), /daily-business/);
});

test('journal source stays public and read-only', () => {
  for (const [label, content] of [
    ['index', indexPage],
    ['entry', entryPage],
    ['layout', layout],
    ['css', css],
    ['data', JSON.stringify(entries)],
  ]) {
    assert.doesNotMatch(content, localEditing, `${label} still has local editing copy`);
    assert.doesNotMatch(content, /#day-\d/, `${label} still uses hash routes`);
  }
  assert.match(layout, /href=\{base\}/);
  assert.match(layout, /work-with-me\//);
  assert.match(layout, /hire\//);
  assert.match(layout, /og:type/);
  assert.match(layout, /twitter:card/);
  assert.match(layout, /rel="canonical"/);
  assert.match(layout, /favicon\.svg/);
  assert.match(css, /@media\(max-width:680px\)/);
  assert.match(css, /min-height:44px/);
});

test('built journal pages publish Day 1 with SEO and no empty sections', {
  skip: !existsSync(new URL('../dist/daily-business/index.html', import.meta.url)) && 'No build yet',
}, () => {
  const index = readFileSync(new URL('../dist/daily-business/index.html', import.meta.url), 'utf8');
  const day1 = readFileSync(new URL('../dist/daily-business/day-1/index.html', import.meta.url), 'utf8');
  const builtSitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');

  for (const html of [index, day1]) {
    assert.match(html, /<title>/);
    assert.match(html, /<meta name="description"/);
    assert.match(html, /<link rel="canonical"/);
    assert.match(html, /property="og:title"/);
    assert.match(html, /property="og:description"/);
    assert.match(html, /property="og:type"/);
    assert.match(html, /property="og:url"/);
    assert.match(html, /property="og:image"/);
    assert.match(html, /name="twitter:card"/);
    assert.match(html, /favicon\.svg/);
    assert.match(html, /href="\/"/);
    assert.match(html, /work-with-me\//);
    assert.match(html, /hire\//);
    assert.doesNotMatch(html, localEditing);
    assert.doesNotMatch(html, /#day-1/);
  }

  assert.match(index, /A business <em>a day\.<\/em>/);
  assert.match(index, /Wedding florist quoting/);
  assert.match(index, /Work in progress/);
  assert.match(index, /href="\/daily-business\/day-1\/"/);
  assert.match(index, /property="og:type" content="website"/);
  assert.match(day1, /property="og:type" content="article"/);
  assert.match(day1, /Wedding florist quoting/);
  assert.match(day1, /How much do extra tables add to a wedding flower quote/);
  assert.match(day1, /Work in progress/);
  assert.match(day1, /The daily-business journal itself could also become a \$5 downloadable template/);
  assert.doesNotMatch(day1, /<h2>Demo<\/h2>/);
  assert.doesNotMatch(day1, /<h2>What I learned<\/h2>/);
  assert.match(day1, /<h2>Summary<\/h2>/);
  assert.match(builtSitemap, /daily-business\//);
  assert.match(builtSitemap, /daily-business\/day-1\//);
});
