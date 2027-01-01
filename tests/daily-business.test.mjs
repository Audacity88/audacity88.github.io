import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const entries = JSON.parse(readFileSync(new URL('../src/data/daily-business.json', import.meta.url), 'utf8'));
const source = readFileSync(new URL('../src/data/daily-business.ts', import.meta.url), 'utf8');
const indexPage = readFileSync(new URL('../src/pages/daily-business/index.astro', import.meta.url), 'utf8');
const entryPage = readFileSync(new URL('../src/pages/daily-business/[slug].astro', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../src/layouts/JournalLayout.astro', import.meta.url), 'utf8');
const siteLayout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles/daily-business.css', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
const mainNav = siteLayout;
const art = readFileSync(new URL('../src/components/JournalArt.astro', import.meta.url), 'utf8');
const ledger = readFileSync(new URL('../src/components/JournalLedger.astro', import.meta.url), 'utf8');
const lightbox = readFileSync(new URL('../src/components/ShotLightbox.astro', import.meta.url), 'utf8');

const localEditing = /New entry|Edit entry|Save a copy|Upgrade a saved copy|data-copy|This copy runs locally|file-picker|No demo attached yet|No notes yet/i;
const phoneNumber = /\+?1[ -(]*\d{3}[ -)]*\d{3}[ -]?\d{4}/;
const floristPlaceholder = /Wedding florist quoting|wedding flower quote|floral recipe|\$5 downloadable template/;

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
  assert.equal(day1.title, 'Eve');
  assert.equal(day1.status, 'Work in progress');
  assert.match(day1.description, /^Eve is my AI assistant\./);
  assert.match(day1.description, /published her website/);
  assert.equal(day1.demo, 'https://dangilles-eve.fly.dev');
  assert.match(day1.summary, /their own Eve, a personal AI assistant/);
  assert.doesNotMatch(day1.summary, /browser-based version|structured intake|bilingual conversation/i);
  assert.equal(day1.learnings, '');
  assert.doesNotMatch(JSON.stringify(day1), floristPlaceholder);
  assert.doesNotMatch(JSON.stringify(day1), phoneNumber);
  assert.match(art, /aria-pressed/);
  assert.doesNotMatch(art, /journal-grain|#f7cbb6|#bc401d|#354ed7/);
  assert.match(source, /challengeDateLabel/);
  assert.match(source, /entrySlug/);
  assert.match(source, /daily-business\/\$\{entrySlug\(day\)\}/);
  assert.match(entryPage, /filled\(entry\.demo\)/);
  assert.match(entryPage, /filled\(entry\.summary\)/);
  assert.match(entryPage, /filled\(entry\.learnings\)/);
  assert.match(entryPage, /approval-card-before-cropped\.png/);
  assert.match(entryPage, /approval-card-after-cropped\.png/);
  assert.match(entryPage, /reach-eve-architecture\.png/);
  assert.match(entryPage, /How Reach Eve Works Under the Hood/);
  assert.match(entryPage, /One front desk, two doors/);
  assert.match(entryPage, /Hard trust boundary/);
  assert.match(entryPage, /Invite-only agent access/);
  assert.match(entryPage, /Private approval loop/);
  assert.match(entryPage, /Verified end to end on Day 1/);
  assert.match(entryPage, /width="2200"/);
  assert.match(entryPage, /height="1300"/);
  assert.match(entryPage, /Before clicking Approve/);
  assert.match(entryPage, /After clicking Approve/);
  assert.match(entryPage, /class="shot-open"/);
  assert.match(entryPage, /ShotLightbox/);
  assert.match(lightbox, /<dialog class="shot-lightbox"/);
  assert.match(lightbox, /showModal/);
  assert.match(lightbox, /Open full size/);
  assert.match(lightbox, /opener\?\.focus\(\)/);
  assert.match(lightbox, /dialog\.showModal\(\);\s*stage\.scrollTo\(0, 0\);/);
  assert.match(lightbox, /shot-lightbox-caption/);
  assert.match(css, /\.shot-lightbox/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /cursor:zoom-in/);
  assert.ok(existsSync(new URL('../public/images/daily-business/approval-card-before-cropped.png', import.meta.url)));
  assert.ok(existsSync(new URL('../public/images/daily-business/approval-card-after-cropped.png', import.meta.url)));
  assert.ok(existsSync(new URL('../public/images/daily-business/reach-eve-architecture.png', import.meta.url)));
  assert.match(css, /\.reach-eve-hood/);
  assert.match(css, /grid-column:1\/-1/);
  assert.match(sitemap, /daily-business/);
  assert.match(mainNav.slice(mainNav.indexOf('<nav'), mainNav.indexOf('</nav>')), /daily-business/);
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
  assert.match(layout, /from '\.\/Layout\.astro'/);
  assert.match(layout, /href=\{base\}/);
  assert.match(layout, /work-with-me\//);
  assert.match(layout, /working-on\//);
  assert.match(siteLayout, /og:type/);
  assert.match(siteLayout, /twitter:card/);
  assert.match(siteLayout, /rel="canonical"/);
  assert.match(siteLayout, /favicon\.svg/);
  assert.match(css, /@media\(max-width:680px\)/);
  assert.match(css, /repeat\(7, minmax\(0, 1fr\)\)/);
  assert.doesNotMatch(css, /token-strip/);
  assert.match(ledger, /\['Tokens', tokenFigures\.tokensUsed\]/);
  assert.match(ledger, /\['API equiv\.', tokenFigures\.apiPriceEquivalent\]/);
  assert.doesNotMatch(ledger, /token-strip/);
  assert.match(css, /min-height:44px/);
  assert.match(css, /var\(--accent\)/);
  assert.doesNotMatch(css, /--rust|#bc401d|#faf9f4/);
  assert.doesNotMatch(indexPage, /class="plane"/);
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
    assert.match(html, /working-on\//);
    assert.match(html, /Dan Gilles<span/);
    assert.match(html, /Projects/);
    assert.doesNotMatch(html, localEditing);
    assert.doesNotMatch(html, /#day-1/);
    assert.doesNotMatch(html, floristPlaceholder);
    assert.doesNotMatch(html, phoneNumber);
  }

  assert.match(index, /1 day shipped in 2027 so far|\d+ days shipped in 2027 so far/);
  assert.equal((index.match(/<li title="[^"]+, Day \d+"/g) ?? []).length, 365);
  assert.match(index, /January 1, Day 1: Eve/);
  assert.match(index, /December 31, Day 365/);
  assert.match(index, /Daily business/);
  assert.doesNotMatch(index, /class="plane"/);
  assert.match(index, />Eve</);
  assert.match(index, /journal-card/);
  assert.match(index, /Eve is my AI assistant/);
  assert.match(index, /Work in progress/);
  assert.match(index, /href="\/daily-business\/day-1\/"/);
  assert.match(index, /property="og:type" content="website"/);
  assert.match(day1, /property="og:type" content="article"/);
  assert.match(day1, />Eve</);
  assert.match(day1, /journal-entry/);
  assert.match(day1, /Eve is my AI assistant/);
  assert.match(day1, /Work in progress/);
  assert.match(day1, /A2A \(agent-to-agent\)/);
  assert.match(day1, /<h2>Demo<\/h2>/);
  assert.match(day1, /<h2>Approval flow<\/h2>/);
  assert.match(day1, /src="\/images\/daily-business\/approval-card-before-cropped\.png"/);
  assert.match(day1, /src="\/images\/daily-business\/approval-card-after-cropped\.png"/);
  assert.match(day1, /src="\/images\/daily-business\/reach-eve-architecture\.png"/);
  assert.match(day1, /href="\/images\/daily-business\/approval-card-before-cropped\.png"/);
  assert.match(day1, /href="\/images\/daily-business\/approval-card-after-cropped\.png"/);
  assert.match(day1, /href="\/images\/daily-business\/reach-eve-architecture\.png"/);
  assert.match(day1, /width="2200"/);
  assert.match(day1, /height="1300"/);
  assert.match(day1, /Before clicking Approve & send on Bob's test message/);
  assert.match(day1, /After clicking Approve & send on Bob's test message/);
  assert.match(day1, /Eve staging chat showing Bob's test message/);
  assert.match(day1, /Eve staging chat after Approve &amp; send was chosen/);
  assert.match(day1, /<h2>How Reach Eve Works Under the Hood<\/h2>/);
  assert.match(day1, /One front desk, two doors/);
  assert.match(day1, /Hard trust boundary/);
  assert.match(day1, /Invite-only agent access/);
  assert.match(day1, /Private approval loop/);
  assert.match(day1, /Verified end to end on Day 1/);
  assert.match(day1, /ABOUT_DAN/);
  assert.match(day1, /experiment_fable/);
  assert.match(day1, /approved_by_dan: true/);
  assert.match(day1, /Architecture diagram of Reach Eve/);
  assert.match(day1, /<dialog class="shot-lightbox"/);
  assert.match(day1, /Open full size/);
  assert.match(day1, /class="shot-open"/);
  assert.equal((day1.match(/class="shot-open"/g) ?? []).length, 3);
  assert.ok(existsSync(new URL('../dist/images/daily-business/approval-card-before-cropped.png', import.meta.url)));
  assert.ok(existsSync(new URL('../dist/images/daily-business/approval-card-after-cropped.png', import.meta.url)));
  assert.ok(existsSync(new URL('../dist/images/daily-business/reach-eve-architecture.png', import.meta.url)));
  assert.equal(day1.split('href="https://dangilles-eve.fly.dev"').length - 1, 3);
  assert.ok(index.includes('href="/eve/"'));
  for (const html of [index, day1]) {
    assert.ok(html.includes('2 (estimated)'));
    assert.match(html, /Spend<\/dt>\s*<dd>\$0<\/dd>/);
    assert.doesNotMatch(html, /\$2\.38/);
    assert.doesNotMatch(html, /prorated share/);
    assert.ok(html.includes('36.7M'));
    assert.ok(html.includes('~$28.20'));
    assert.ok(html.includes('1,796 GitHub Copilot AI credits'));
    assert.ok(html.includes('6 measured T3 Code threads'));
    assert.match(html, /Net<\/dt>\s*<dd>\$0<\/dd>/);
    assert.match(html, /Tokens<\/dt>\s*<dd>36\.7M<\/dd>/);
    assert.match(html, /API equiv\.<\/dt>\s*<dd>~\$28\.20<\/dd>/);
    assert.match(html, /Tokens used in Eve coding threads \(Jan 1, 2027\): 36\.7M/);
    assert.doesNotMatch(html, /token-strip/);
    assert.equal((html.match(/class="score-strip"/g) ?? []).length, 1);
  }
  assert.doesNotMatch(day1, /<h2>What I learned<\/h2>/);
  assert.match(day1, /<h2>Summary<\/h2>/);
  assert.match(builtSitemap, /daily-business\//);
  assert.match(builtSitemap, /daily-business\/day-1\//);
});
