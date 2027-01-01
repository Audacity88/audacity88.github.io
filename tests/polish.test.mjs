import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const source = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

test('theme palette menu stays inside the viewport at tablet widths', () => {
  const css = source('styles/global.css');
  const menu = source('components/PaletteMenu.astro');
  const tablet = css.slice(css.indexOf('@media (max-width: 1180px)'), css.indexOf('@media (max-width: 420px)'));
  assert.match(css, /@media \(max-width: 1180px\)/);
  assert.match(tablet, /\.desktop-toggle-control \{[^}]*margin-left:\s*auto/);
  assert.match(css, /\.site-header nav a \{[^}]*white-space:\s*nowrap/);
  assert.match(menu, /max-width:\s*calc\(100vw/);
});

test('reduced-motion homepage drops the pinned scroll runway', () => {
  const field = source('components/Field.astro');
  const reduced = field.slice(field.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(field, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(reduced, /position:\s*static/);
  assert.match(reduced, /min-height:\s*0/);
  assert.match(reduced, /\.islands/);
  assert.match(reduced, /\.field-canvas[\s\S]*visibility:\s*hidden/);
  assert.match(reduced, /\.scene:not\(\.hero, \.scene-projects\) \.scene-pin/);
  assert.match(reduced, /#cache-result\.scene \.scene-pin/);
  assert.match(source('lib/field/stage.ts'), /!reduce\.matches/);
});

test('mobile projects labels stay pinned for the island morph window', () => {
  const field = source('components/Field.astro');
  const mobile = field.slice(field.indexOf('@media (max-width: 899px)'), field.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(field, /\[data-field='live'\] \.scene-projects \{\s*min-height: 136vh/);
  assert.doesNotMatch(mobile, /\.scene-projects[\s\S]*min-height:\s*11[0-8]vh/);
  assert.match(mobile, /#contact \.scene-pin \{[^}]*padding-block:\s*3\.25rem\s+7\.25rem/);
  assert.match(mobile, /\.islands-leaving \.islands \{\s*visibility:\s*hidden/);
  assert.match(source('lib/field/stage.ts'), /islands-leaving/);
});

test('desktop project labels stay visible when the island overlay releases', () => {
  const field = source('components/Field.astro');
  const desktop = field.slice(0, field.indexOf('@media (max-width: 899px)'));
  const mobile = field.slice(field.indexOf('@media (max-width: 899px)'), field.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.doesNotMatch(desktop, /\.islands-leaving/);
  assert.match(mobile, /@media \(max-width: 899px\)[\s\S]*\.islands-leaving \.islands \{\s*visibility:\s*hidden/);
  assert.match(source('lib/field/stage.ts'), /max-width:\s*899px/);
});

test('art lightbox source link is never a placeholder hash', () => {
  const art = source('pages/art.astro');
  assert.doesNotMatch(art, /href="#"/);
  assert.match(art, /class="art-source"/);
  const built = new URL('../dist/art/index.html', import.meta.url);
  if (!existsSync(built)) return;
  const html = readFileSync(built, 'utf8');
  assert.doesNotMatch(html, /href="#"/);
});
