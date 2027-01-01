import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cards, previewFor } from '../src/data/social-cards.mjs';
import { lockedProjectIds } from '../src/lib/agent-discovery.mjs';

const routes = ['', 'daily-business', 'background', 'consulting', 'hire', 'work-with-me', 'resume', 'meet-eve',
  'eve', 'art', 'now', 'property', 'universe', ...lockedProjectIds.map(id => 'projects/' + id)];

test('each portfolio route has its own 1200 × 630 PNG', () => {
  assert.deepEqual(new Set(cards.keys()), new Set(routes));
  const images = new Set();
  for (const route of routes) {
    const { file } = previewFor(route);
    const png = readFileSync(new URL('../public/' + file, import.meta.url));
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], file);
    images.add(file);
  }
  assert.equal(images.size, routes.length);
});

const dist = new URL('../dist/', import.meta.url);
test('built previews use matching absolute OG and Twitter images and preserve Eve indexing', {
  skip: !existsSync(dist) && 'No build yet',
}, () => {
  const home = readFileSync(new URL('index.html', dist), 'utf8');
  const base = home.match(/<link rel="canonical" href="([^"]+)"/)[1];
  for (const route of [...routes, 'daily-business/day-1']) {
    const html = readFileSync(new URL(route ? route + '/index.html' : 'index.html', dist), 'utf8');
    for (const key of ['og:image', 'twitter:image']) {
      const tags = [...html.matchAll(new RegExp(`<meta (?:name|property)="${key}" content="([^"]+)"`, 'g'))];
      assert.deepEqual(tags.map(m => m[1]), [new URL(previewFor(route).file, base).href], route);
    }
    if (route === 'eve' || route === 'meet-eve') {
      assert.equal(html.includes('content="noindex"'), route === 'meet-eve');
      assert.match(html, /href="tel:\+18722594604"/);
      assert.match(html, /consulting\/#ai-phone-line/);
      assert.match(html, /Want your own Eve/);
    }
  }
});
