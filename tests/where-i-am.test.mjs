import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { whereIAmCoarseLine } from '../src/lib/whereIAmCoarse.ts';
import { REVEAL_DELAY_MS, STALE_AFTER_MS, TODAY_WINDOW_MS, whereIAmClientPayload, whereIAmLine } from '../src/lib/whereIAm.ts';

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
  assert.equal(TODAY_WINDOW_MS, 24 * HOUR);
  const delayExport = moduleSource.indexOf('export const REVEAL_DELAY_MS');
  const staleExport = moduleSource.indexOf('export const STALE_AFTER_MS');
  const fn = moduleSource.indexOf('export function whereIAmLine');
  assert.ok(delayExport !== -1 && delayExport < fn);
  assert.ok(staleExport !== -1 && staleExport < fn);
  assert.match(moduleSource, /nowMs - parsed\.sinceMs < REVEAL_DELAY_MS/);
  assert.doesNotMatch(moduleSource, /updatedMs < REVEAL_DELAY_MS/);
  assert.match(moduleSource, /nowMs - updatedMs > STALE_AFTER_MS/);
});

test('show false hides the line', () => {
  assert.equal(whereIAmLine(record({ show: false }), new Date(NOW)), null);
  assert.equal(whereIAmClientPayload(record({ show: false }), new Date(NOW)), null);
  assert.equal(whereIAmLine({ ...shipped, show: false }, new Date(Date.parse('2026-12-02T04:25:00+08:00'))), null);
});

test('in transit shows nothing', () => {
  assert.equal(whereIAmLine(record({ in_transit: true }), new Date(NOW)), null);
  assert.equal(whereIAmClientPayload(record({ in_transit: true }), new Date(NOW)), null);
  assert.equal(whereIAmLine(record({ in_transit: true, show: false }), new Date(NOW)), null);
});

test('within the 6 hour delay hides the line', () => {
  const hidden = record({
    since: atOffset(NOW - REVEAL_DELAY_MS + 30 * 60_000),
    updated_at: atOffset(NOW - HOUR),
  });
  const now = new Date(NOW);
  assert.equal(whereIAmLine(hidden, now), null);
  const payload = whereIAmClientPayload(hidden, now);
  assert.ok(payload?.revealAfter);
  const encoded = JSON.stringify(payload);
  assert.equal(encoded.includes(hidden.since), false);
  assert.equal(encoded.includes(hidden.updated_at), false);
  assert.doesNotMatch(encoded, /since|updated_at|in_transit|utc_offset|"show"/);
  assert.equal(whereIAmCoarseLine(payload, now), null);
  const revealMs = Date.parse(payload.revealAfter);
  assert.equal(revealMs % HOUR, 0);
  assert.ok(revealMs >= Date.parse(hidden.since) + REVEAL_DELAY_MS);
  assert.match(whereIAmCoarseLine(payload, new Date(revealMs)), /updated (today|yesterday)$/);
});

test('just past the delay shows the line', () => {
  const expected = 'Last seen in Beijing · Beijing time (UTC+8) · updated today';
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
  const stale = record({
    since,
    updated_at: atOffset(NOW - STALE_AFTER_MS - 1000),
  });
  assert.equal(whereIAmLine(stale, new Date(NOW)), null);
  assert.equal(whereIAmClientPayload(stale, new Date(NOW)), null);
  assert.equal(whereIAmLine(record({
    since,
    updated_at: atOffset(NOW - STALE_AFTER_MS),
  }), new Date(NOW)), 'Last seen in Beijing · Beijing time (UTC+8) · updated yesterday');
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
    assert.equal(whereIAmClientPayload(sample, now), null, `expected no payload for ${JSON.stringify(sample)}`);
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
    'Last seen in Beijing · Beijing time (UTC+8) · updated today',
  );
  assert.equal(
    whereIAmLine(JSON.stringify(record()), now),
    'Last seen in Beijing · Beijing time (UTC+8) · updated today',
  );
  const payload = whereIAmClientPayload(record(), now);
  assert.equal(payload.city, 'Beijing');
  assert.equal(payload.timeLabel, 'UTC+8');
  assert.equal(payload.freshness, 'today');
  assert.equal(payload.revealAfter, undefined);
  assert.equal(payload.hideAfter, '2026-12-03T14:00:00Z');
  assert.deepEqual(Object.keys(payload).sort(), ['city', 'freshness', 'hideAfter', 'timeLabel']);
  assert.equal(whereIAmCoarseLine(payload, now), whereIAmLine(record(), now));
  const encoded = JSON.stringify(payload);
  assert.equal(encoded.includes(record().since), false);
  assert.equal(encoded.includes(record().updated_at), false);
  assert.equal(encoded.includes('+08:00'), false);
  assert.equal(
    whereIAmLine(record({ updated_at: atOffset(NOW - 30 * 60_000) }), now),
    'Last seen in Beijing · Beijing time (UTC+8) · updated today',
  );
  assert.equal(
    whereIAmLine(record({ updated_at: atOffset(NOW - HOUR) }), now),
    'Last seen in Beijing · Beijing time (UTC+8) · updated today',
  );

  const midnight = Date.parse('2026-12-02T00:00:00+08:00');
  assert.equal(whereIAmLine(record({
    since: atOffset(midnight - 7 * HOUR),
    updated_at: atOffset(midnight - 2 * HOUR),
  }), new Date(midnight)), 'Last seen in Beijing · Beijing time (UTC+8) · updated today');

  const kolkataNow = Date.parse('2026-12-02T12:00:00+05:30');
  assert.equal(whereIAmLine({
    city: 'Mumbai',
    time_zone: 'Asia/Kolkata',
    utc_offset: '+05:30',
    since: atOffset(kolkataNow - 8 * HOUR, 330),
    updated_at: atOffset(kolkataNow - 3 * HOUR, 330),
    in_transit: false,
    show: true,
  }, new Date(kolkataNow)), 'Last seen in Mumbai · Mumbai time (UTC+5:30) · updated today');

  const bostonNow = Date.parse('2026-12-02T12:00:00-05:00');
  assert.equal(whereIAmLine({
    city: 'Boston',
    time_zone: 'America/New_York',
    utc_offset: '-05:00',
    since: atOffset(bostonNow - 9 * HOUR, -300),
    updated_at: atOffset(bostonNow - 2 * HOUR, -300),
    in_transit: false,
    show: true,
  }, new Date(bostonNow)), 'Last seen in Boston · Boston time (UTC-5) · updated today');
});

test('freshness is today or yesterday and never hours or minutes', () => {
  const recent = whereIAmLine(record(), new Date(NOW));
  assert.match(recent, /updated today$/);
  assert.doesNotMatch(recent, /hour|minute/i);

  const justAfterMidnight = Date.parse('2026-12-02T00:30:00+08:00');
  const crossedMidnight = whereIAmLine(record({
    since: atOffset(justAfterMidnight - 10 * 24 * HOUR),
    updated_at: atOffset(justAfterMidnight - HOUR),
  }), new Date(justAfterMidnight));
  assert.equal(crossedMidnight, 'Last seen in Beijing · Beijing time (UTC+8) · updated today');

  const noon = Date.parse('2026-12-03T12:00:00+08:00');
  assert.equal(whereIAmLine(record({
    since: atOffset(noon - 10 * 24 * HOUR),
    updated_at: atOffset(noon - TODAY_WINDOW_MS),
  }), new Date(noon)), 'Last seen in Beijing · Beijing time (UTC+8) · updated today');
  assert.equal(whereIAmLine(record({
    since: atOffset(noon - 10 * 24 * HOUR),
    updated_at: atOffset(noon - TODAY_WINDOW_MS - 1000),
  }), new Date(noon)), 'Last seen in Beijing · Beijing time (UTC+8) · updated yesterday');

  const sameDayNow = Date.parse('2026-12-02T20:00:00+08:00');
  assert.equal(whereIAmLine(record({
    since: atOffset(sameDayNow - 10 * 24 * HOUR),
    updated_at: atOffset(Date.parse('2026-12-02T08:00:00+08:00')),
  }), new Date(sameDayNow)), 'Last seen in Beijing · Beijing time (UTC+8) · updated today');

  const embedded = whereIAmClientPayload(record(), new Date(NOW));
  const hideAt = Date.parse(embedded.hideAfter);
  assert.equal(whereIAmCoarseLine(embedded, new Date(hideAt - 1000)), whereIAmLine(record(), new Date(NOW)));
  assert.equal(whereIAmCoarseLine(embedded, new Date(hideAt)), null);
  assert.equal(whereIAmCoarseLine({ ...embedded, since: record().since }, new Date(NOW)), null);
  assert.equal(whereIAmCoarseLine({ ...embedded, updated_at: record().updated_at }, new Date(NOW)), null);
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
    'Last seen in Beijing · Beijing time (UTC+8) · updated today',
  );
  assert.equal(
    whereIAmLine(shipped, new Date(Date.parse(shipped.updated_at) + STALE_AFTER_MS + 1000)),
    null,
  );
});

test('the footer gate stays hidden until the client check passes', () => {
  const frontmatter = layout.split('---')[1];
  const template = layout.split('---').slice(2).join('---');
  assert.match(frontmatter, /whereIAmClientPayload\(whereIAmData, new Date\(\)\)/);
  assert.match(template, /<p id="where-i-am" class="where-i-am" hidden><\/p>/);
  assert.match(template, /id="where-i-am-data"/);
  assert.match(template, /set:html=\{whereIAmJson\}/);
  assert.doesNotMatch(template, /data\/where-i-am\.json/);
  assert.doesNotMatch(template, /whereIAmBuildLine/);
  assert.doesNotMatch(template, /Last seen in/);
  assert.doesNotMatch(layout, /innerHTML/);
  assert.doesNotMatch(layout, /Beijing/);
  assert.doesNotMatch(moduleSource, /hours ago|less than an hour/);

  const script = template.slice(template.indexOf("getElementById('where-i-am')"));
  const clearAt = script.indexOf("el.textContent = ''");
  const callAt = script.indexOf('whereIAmCoarseLine(payload, new Date())');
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
  for (const page of ['index.html', 'working-on/index.html', '404.html']) {
    const html = readFileSync(new URL(`../dist/${page}`, import.meta.url), 'utf8');
    assert.match(html, /<p id="where-i-am" class="where-i-am" hidden><\/p>/, page);
    assert.doesNotMatch(html, /Last seen in Beijing/, page);
    if (page !== '404.html') {
      assert.doesNotMatch(html, /2026-11-26T08:00:00/, page);
      assert.doesNotMatch(html, /2026-12-01T22:25:00/, page);
    }
  }
});

const repoRoot = fileURLToPath(new URL('..', import.meta.url));

function liveRecord(overrides = {}) {
  const hour = Math.floor(Date.now() / HOUR) * HOUR;
  return {
    city: 'Showville',
    time_zone: 'Asia/Shanghai',
    utc_offset: '+08:00',
    since: atOffset(hour - 10 * 24 * HOUR + 8 * 60_000),
    updated_at: atOffset(hour - 2 * HOUR + 25 * 60_000),
    in_transit: false,
    show: true,
    ...overrides,
  };
}

function dateTimeOf(iso) {
  return iso.replace(/(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/, '');
}

function outputFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...outputFiles(path));
    else if (/\.(?:html|js|mjs|css|map)$/.test(entry.name)) files.push(path);
  }
  return files;
}

function buildFixture(record) {
  const root = mkdtempSync(join(tmpdir(), 'where-i-am-build-'));
  cpSync(join(repoRoot, 'src'), join(root, 'src'), { recursive: true });
  for (const file of ['package.json', 'package-lock.json', 'tsconfig.json', 'astro.config.mjs']) {
    symlinkSync(join(repoRoot, file), join(root, file));
  }
  symlinkSync(join(repoRoot, 'node_modules'), join(root, 'node_modules'));
  symlinkSync(join(repoRoot, 'public'), join(root, 'public'));
  writeFileSync(join(root, 'src/data/where-i-am.json'), `${JSON.stringify(record, null, 2)}\n`);
  const result = spawnSync(join(repoRoot, 'node_modules/.bin/astro'), ['build'], {
    cwd: root,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  return root;
}

test('hidden builds leave the city out of the HTML', { timeout: 180_000 }, () => {
  const builds = [
    { record: liveRecord({ city: 'Hideville', show: false }), city: 'Hideville', present: false },
    { record: liveRecord({ city: 'Transitburg', in_transit: true }), city: 'Transitburg', present: false },
    { record: liveRecord({ city: 'Showville' }), city: 'Showville', present: true },
  ];
  const roots = [];
  try {
    for (const build of builds) {
      const root = buildFixture(build.record);
      roots.push(root);
      const files = outputFiles(join(root, 'dist'));
      const html = files.filter((file) => file.endsWith('.html'));
      assert.ok(html.length > 0, 'build produced HTML');
      const home = readFileSync(join(root, 'dist/index.html'), 'utf8');
      assert.match(home, /<p id="where-i-am" class="where-i-am" hidden><\/p>/);
      const haystack = files.map((file) => readFileSync(file, 'utf8')).join('\n');
      if (build.present) {
        assert.match(haystack, new RegExp(build.city));
        const stamps = [
          build.record.since,
          build.record.updated_at,
          dateTimeOf(build.record.since),
          dateTimeOf(build.record.updated_at),
        ];
        for (const page of ['index.html', 'working-on/index.html']) {
          const pageHtml = readFileSync(join(root, 'dist', page), 'utf8');
          assert.match(pageHtml, new RegExp(build.city), page);
          for (const stamp of stamps) {
            assert.equal(pageHtml.includes(stamp), false, `${page} includes ${stamp}`);
          }
          const data = pageHtml.match(/<script id="where-i-am-data"[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '';
          assert.match(data, new RegExp(build.city));
          assert.doesNotMatch(data, /"since"|"updated_at"|"in_transit"|"utc_offset"|"show"/);
        }
      } else {
        assert.equal(haystack.includes(build.city), false, `${build.city} leaked into the build`);
      }
    }
  } finally {
    for (const root of roots) rmSync(root, { recursive: true, force: true });
  }
});
