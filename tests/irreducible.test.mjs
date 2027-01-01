import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

test('Irreducible Vite app is configured for the /irreducible/ public path', () => {
  const config = readFileSync(new URL('../apps/irreducible/vite.config.ts', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../apps/irreducible/index.html', import.meta.url), 'utf8');
  const data = readFileSync(new URL('../apps/irreducible/src/data/site_data.json', import.meta.url), 'utf8');
  assert.match(config, /base:\s*'\/irreducible\/'/);
  assert.match(html, /data-theme="dark"/);
  assert.match(html, /href="\.\/favicon\.svg"/);
  assert.match(html, /content="https:\/\/dangilles\.dev\/irreducible\/og\.jpg"/);
  assert.match(data, /"pyphi_version": "2\.0\.0rc5\.dev1415\+g00b5adaf4"/);
});

test('built Irreducible page keeps hashed assets under /irreducible/', {
  skip: !existsSync(new URL('../dist/irreducible/index.html', import.meta.url)) && 'No build yet',
}, () => {
  const root = new URL('../dist/irreducible/', import.meta.url);
  const html = readFileSync(new URL('index.html', root), 'utf8');
  assert.match(html, /<title>Irreducible/);
  assert.match(html, /data-theme="dark"/);
  assert.doesNotMatch(html, /(?:src|href)="\/assets\//);
  assert.doesNotMatch(html, /(?:src|href)="\/favicon\.svg"/);
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
  for (const ref of refs) {
    if (ref.startsWith('http') || ref.startsWith('#') || ref.startsWith('./')) continue;
    assert.ok(ref.startsWith('/irreducible/'), `asset ${ref} must stay under /irreducible/`);
  }
  assert.ok(existsSync(new URL('favicon.svg', root)));
  assert.ok(existsSync(new URL('og.jpg', root)));
  const assets = readdirSync(new URL('assets/', root));
  assert.ok(assets.some((name) => name.endsWith('.js')));
  assert.ok(assets.some((name) => name.endsWith('.css')));
  const bundled = assets.filter((name) => name.endsWith('.js')).map((name) => readFileSync(new URL(`assets/${name}`, root), 'utf8')).join('\n');
  assert.match(bundled, /2\.0\.0rc5\.dev1415\+g00b5adaf4/);
});
