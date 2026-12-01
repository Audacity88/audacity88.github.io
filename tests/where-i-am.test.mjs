import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { REVEAL_DELAY_MS, STALE_AFTER_MS, whereIAmLine } from '../src/lib/whereIAm.ts';

const HOUR = 60 * 60 * 1000;
const NOW = Date.parse('2026-12-02T04:25:00+08:00');

function atOffset(ms, offsetMinutes = 480) {
  const shifted = new Date(ms + offsetMinutes * 60_000);
  const pad = (value) => String(value).padStart(2, '0');
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absolute = Math.abs(offsetMinutes);
  const fraction = shifted.getUTCMilliseconds();
  const fractional = fraction ? `.${String(fraction).padStart(3, '0')}` : '';
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())}${fractional}${sign}${pad(Math.floor(absolute / 60))}:${pad(absolute % 60)}`;
}

function record(overrides = {}) {
  return {
    city: 'Beijing',
    time_zone: 'Asia/Shanghai',
    utc_offset: '+08:00',
    since: atOffset(NOW - 7 * HOUR),
    updated_at: atOffset(NOW - 6 * HOUR),
    in_transit: false,
    show: true,
    ...overrides,
  };
}

function without(source, key) {
  const copy = { ...source };
  delete copy[key];
  return copy;
}

const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
const moduleSource = readFileSync(new URL('../src/lib/whereIAm.ts', import.meta.url), 'utf8');
const shippedUrl = new URL('../src/data/where-i-am.json', import.meta.url);
const shippedText = readFileSync(shippedUrl, 'utf8');
const shipped = JSON.parse(shippedText);

test('the reveal delay and stale guard are named constants', () => {
  assert.equal(REVEAL_DELAY_MS, 6 * HOUR);
  assert.equal(STALE_AFTER_MS, 48 * HOUR);
  const delayExport = moduleSource.indexOf('export const REVEAL_DELAY_MS');
  const staleExport = moduleSource.indexOf('export const STALE_AFTER_MS');
  const fn = moduleSource.indexOf('export function whereIAmLine');
  assert.ok(delayExport !== -1 && delayExport < fn);
  assert.ok(staleExport !== -1 && staleExport < fn);
  assert.match(moduleSource, /nowMs - sinceMs < REVEAL_DELAY_MS/);
  assert.match(moduleSource, /nowMs - updatedMs > STALE_AFTER_MS/);
});

test('show false hides the line', () => {
  assert.equal(whereIAmLine(record({ show: false }), new Date(NOW)), null);
  assert.equal(whereIAmLine({ ...shipped, show: false }, new Date(Date.parse('2026-12-02T04:25:00+08:00'))), null);
});

test('in transit shows nothing', () => {
  assert.equal(whereIAmLine(record({ in_transit: true }), new Date(NOW)), null);
  assert.equal(whereIAmLine(record({ in_transit: true, show: false }), new Date(NOW)), null);
});

test('within the 6 hour delay hides the line', () => {
  const line = whereIAmLine(record({
    since: atOffset(NOW - REVEAL_DELAY_MS + 1000),
    updated_at: atOffset(NOW - HOUR),
  }), new Date(NOW));
  assert.equal(line, null);
});

test('just past the delay shows the line', () => {
  const expected = 'Last seen in Beijing · Beijing time (UTC+8) · updated 1 hour ago';
  assert.equal(whereIAmLine(record({
    since: atOffset(NOW - REVEAL_DELAY_MS),
    updated_at: atOffset(NOW - HOUR),
  }), new Date(NOW)), expected);
  assert.equal(whereIAmLine(record({
    since: atOffset(NOW - REVEAL_DELAY_MS - 1000),
    updated_at: atOffset(NOW - HOUR),
  }), new Date(NOW)), expected);
});

test('stale updates over 48 hours hide the line', () => {
  const since = atOffset(NOW - 10 * 24 * HOUR);
  assert.equal(whereIAmLine(record({
    since,
    updated_at: atOffset(NOW - STALE_AFTER_MS - 1000),
  }), new Date(NOW)), null);
  assert.equal(whereIAmLine(record({
    since,
    updated_at: atOffset(NOW - STALE_AFTER_MS),
  }), new Date(NOW)), 'Last seen in Beijing · Beijing time (UTC+8) · updated 48 hours ago');
});

test('malformed or missing fields hide the line', () => {
  const now = new Date(NOW);
  const valid = record();
  const samples = [
    null,
    undefined,
    'Beijing',
    '{',
    '[]',
    [],
    {},
    { ...valid, city: '' },
    { ...valid, city: '   ' },
    { ...valid, city: 1 },
    { ...valid, city: 'Bei\njing' },
    without(valid, 'city'),
    without(valid, 'show'),
    without(valid, 'since'),
    without(valid, 'updated_at'),
    without(valid, 'in_transit'),
    { ...valid, show: 'true' },
    { ...valid, show: 1 },
    { ...valid, in_transit: 'false' },
    { ...valid, in_transit: 0 },
    { ...valid, utc_offset: '+8' },
    { ...valid, utc_offset: 'UTC+8' },
    { ...valid, utc_offset: '-05:00' },
    { ...valid, time_zone: '' },
    { ...valid, time_zone: 'Not/AZone' },
    { ...valid, time_zone: 'Beijing' },
    { ...valid, since: '2026-11-26' },
    { ...valid, since: 'not-a-date' },
    { ...valid, since: '2026-02-31T00:00:00Z' },
    { ...valid, updated_at: '2026-12-01 22:25:00' },
    { ...valid, address: 'secret' },
    { ...valid, hotel: 'secret' },
    { ...valid, flightNumber: 'CA123' },
    { ...valid, coordinates: [39.9, 116.4] },
    { ...valid, latitude: 39.9 },
  ];
  for (const sample of samples) {
    assert.equal(whereIAmLine(sample, now), null, `expected hidden for ${JSON.stringify(sample)}`);
  }
  assert.equal(whereIAmLine(valid, new Date(Number.NaN)), null);
  assert.equal(whereIAmLine(valid, /** @type {Date} */ ('now')), null);
});

test('future timestamps hide the line', () => {
  const now = new Date(NOW);
  assert.equal(whereIAmLine(record({ updated_at: atOffset(NOW + 1000) }), now), null);
  assert.equal(whereIAmLine(record({
    since: atOffset(NOW + 1000),
    updated_at: atOffset(NOW - HOUR),
  }), now), null);
  assert.equal(whereIAmLine(record({
    since: atOffset(NOW + HOUR),
    updated_at: atOffset(NOW + 60_000),
  }), now), null);
});

test('a valid record renders the where I am line', () => {
  const now = new Date(NOW);
  assert.equal(
    whereIAmLine(record(), now),
    'Last seen in Beijing · Beijing time (UTC+8) · updated 6 hours ago',
  );
  assert.equal(
    whereIAmLine(JSON.stringify(record()), now),
    'Last seen in Beijing · Beijing time (UTC+8) · updated 6 hours ago',
  );
  assert.equal(
    whereIAmLine(record({ updated_at: atOffset(NOW - 30 * 60_000) }), now),
    'Last seen in Beijing · Beijing time (UTC+8) · updated less than an hour ago',
  );
  assert.equal(
    whereIAmLine(record({ updated_at: atOffset(NOW - HOUR) }), now),
    'Last seen in Beijing · Beijing time (UTC+8) · updated 1 hour ago',
  );

  const midnight = Date.parse('2026-12-02T00:00:00+08:00');
  assert.equal(whereIAmLine(record({
    since: atOffset(midnight - 7 * HOUR),
    updated_at: atOffset(midnight - 2 * HOUR),
  }), new Date(midnight)), 'Last seen in Beijing · Beijing time (UTC+8) · updated 2 hours ago');

  const kolkataNow = Date.parse('2026-12-02T12:00:00+05:30');
  assert.equal(whereIAmLine({
    city: 'Mumbai',
    time_zone: 'Asia/Kolkata',
    utc_offset: '+05:30',
    since: atOffset(kolkataNow - 8 * HOUR, 330),
    updated_at: atOffset(kolkataNow - 3 * HOUR, 330),
    in_transit: false,
    show: true,
  }, new Date(kolkataNow)), 'Last seen in Mumbai · Mumbai time (UTC+5:30) · updated 3 hours ago');

  const bostonNow = Date.parse('2026-12-02T12:00:00-05:00');
  assert.equal(whereIAmLine({
    city: 'Boston',
    time_zone: 'America/New_York',
    utc_offset: '-05:00',
    since: atOffset(bostonNow - 9 * HOUR, -300),
    updated_at: atOffset(bostonNow - 2 * HOUR, -300),
    in_transit: false,
    show: true,
  }, new Date(bostonNow)), 'Last seen in Boston · Boston time (UTC-5) · updated 2 hours ago');
});

test('shipped where-i-am.json is the sanitized city record', () => {
  assert.deepEqual(Object.keys(shipped), [
    'city',
    'time_zone',
    'utc_offset',
    'since',
    'updated_at',
    'in_transit',
    'show',
  ]);
  assert.deepEqual(shipped, {
    city: 'Beijing',
    time_zone: 'Asia/Shanghai',
    utc_offset: '+08:00',
    since: '2026-11-26T08:00:00+08:00',
    updated_at: '2026-12-01T22:25:00+08:00',
    in_transit: false,
    show: true,
  });
  assert.doesNotMatch(shippedText.toLowerCase(), /address|hotel|flight|coordinate|latitude|longitude/);
  assert.equal(
    whereIAmLine(shipped, new Date(Date.parse('2026-12-02T04:25:00+08:00'))),
    'Last seen in Beijing · Beijing time (UTC+8) · updated 6 hours ago',
  );
  assert.equal(
    whereIAmLine(shipped, new Date(Date.parse(shipped.updated_at) + STALE_AFTER_MS + 1000)),
    null,
  );
});

test('the footer gate stays hidden until the client check passes', () => {
  const frontmatter = layout.split('---')[1];
  const template = layout.split('---').slice(2).join('---');
  assert.match(frontmatter, /whereIAmLine\(whereIAmData, new Date\(\)\)/);
  assert.match(template, /<p id="where-i-am" class="where-i-am" hidden><\/p>/);
  assert.doesNotMatch(template, /whereIAmBuildLine/);
  assert.doesNotMatch(template, /Last seen in/);
  assert.doesNotMatch(layout, /innerHTML/);
  assert.doesNotMatch(layout, /Beijing/);

  const script = template.slice(template.indexOf("getElementById('where-i-am')"));
  const clearAt = script.indexOf("el.textContent = ''");
  const callAt = script.indexOf('whereIAmLine(whereIAmData, new Date())');
  const showAt = script.indexOf('el.hidden = false');
  assert.ok(clearAt !== -1 && clearAt < callAt);
  assert.ok(callAt !== -1 && callAt < showAt);
  assert.match(script, /el\.hidden = true/);
  assert.match(script, /if \(line\) \{[\s\S]*el\.textContent = line;[\s\S]*el\.hidden = false;/);

  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /\[hidden\] \{ display: none !important; \}/);
  assert.match(css, /\.where-i-am \{[^}]*flex: 1 1 100%/);
  assert.match(css, /\.where-i-am \{[^}]*min-width: 0/);
  assert.match(css, /\.where-i-am \{[^}]*max-width: 100%/);
  assert.match(css, /\.where-i-am \{[^}]*overflow-wrap: anywhere/);
});

test('built pages keep where-i-am hidden until the client gate runs', {
  skip: !existsSync(new URL('../dist/index.html', import.meta.url)) && 'No build yet',
}, () => {
  for (const page of ['index.html', 'now/index.html', '404.html']) {
    const html = readFileSync(new URL(`../dist/${page}`, import.meta.url), 'utf8');
    assert.match(html, /<p id="where-i-am" class="where-i-am" hidden><\/p>/, page);
    assert.doesNotMatch(html, /Last seen in Beijing/, page);
  }
});
