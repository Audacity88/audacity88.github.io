import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { illustrativeCacheCost, DEFAULT_ILLUSTRATIVE_HIT_RATE, ILLUSTRATIVE_INPUT_TOKENS } from '../src/lib/illustrative-cache-cost.mjs';

const forbidden = /81\.8|93\.1|\b51\b/;

function snapshot(cost) {
  return {
    hitRatePercent: cost.hitRatePercent,
    cachedTokens: cost.cachedTokens,
    fullPriceTokens: cost.fullPriceTokens,
    relativeCostPercent: cost.relativeCostPercent,
  };
}

test('illustrative cost uses the fictional prompt constants', () => {
  assert.equal(DEFAULT_ILLUSTRATIVE_HIT_RATE, 50);
  assert.equal(ILLUSTRATIVE_INPUT_TOKENS, 1000);
  const source = readFileSync(new URL('../src/lib/illustrative-cache-cost.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, forbidden);
});

test('0% hit rate re-reads every token at full price', () => {
  const cost = illustrativeCacheCost(0);
  assert.deepEqual(snapshot(cost), {
    hitRatePercent: 0,
    cachedTokens: 0,
    fullPriceTokens: 1000,
    relativeCostPercent: 100,
  });
  assert.equal(cost.readout.cached, 'Illustrative: 0 tokens read from cache.');
  assert.equal(cost.readout.fullPrice, 'Illustrative: 1,000 tokens re-read at full price.');
  assert.equal(cost.readout.relative, 'Illustrative: relative input cost is 100% of the no-cache cost.');
  assert.equal(cost.ariaValueText, '0 percent, illustrative');
});

test('50% hit rate is the default illustrative split', () => {
  const cost = illustrativeCacheCost(50);
  assert.deepEqual(snapshot(cost), {
    hitRatePercent: 50,
    cachedTokens: 500,
    fullPriceTokens: 500,
    relativeCostPercent: 55,
  });
  assert.equal(cost.readout.hitRate, 'Illustrative cache hit rate: 50%.');
  assert.equal(cost.readout.cached, 'Illustrative: 500 tokens read from cache.');
  assert.equal(cost.readout.fullPrice, 'Illustrative: 500 tokens re-read at full price.');
  assert.equal(cost.readout.relative, 'Illustrative: relative input cost is 55% of the no-cache cost.');
  assert.match(cost.readout.assumption, /Illustrative example: 1,000 input tokens per turn\. Cached tokens cost 10% of the normal price \(illustrative assumption\)\./);
  assert.doesNotMatch(JSON.stringify(cost), forbidden);
});

test('100% hit rate prices the whole prompt at the cached rate', () => {
  const cost = illustrativeCacheCost(100);
  assert.deepEqual(snapshot(cost), {
    hitRatePercent: 100,
    cachedTokens: 1000,
    fullPriceTokens: 0,
    relativeCostPercent: 10,
  });
  assert.equal(cost.readout.cached, 'Illustrative: 1,000 tokens read from cache.');
  assert.equal(cost.readout.fullPrice, 'Illustrative: 0 tokens re-read at full price.');
  assert.equal(cost.readout.relative, 'Illustrative: relative input cost is 10% of the no-cache cost.');
});

test('every slider step avoids private figures', () => {
  const blocked = new Set(['51', '81.8', '93.1']);
  const blockedPercents = new Set(['51%', '81.8%', '93.1%']);
  const numbersIn = (text) => [...text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((match) => match[0].replaceAll(',', ''));
  for (let hitRate = 0; hitRate <= 100; hitRate += 10) {
    const cost = illustrativeCacheCost(hitRate);
    assert.equal(cost.relativeCostPercent, Math.round(cost.relativeCostPercent));
    assert.match(cost.readout.relative, /is \d+% of the no-cache cost\./);
    const shown = [
      cost.readout.hitRate,
      cost.readout.cached,
      cost.readout.fullPrice,
      cost.readout.relative,
      cost.ariaValueText,
      cost.readout.assumption,
      String(cost.hitRatePercent),
      String(cost.cachedTokens),
      String(cost.fullPriceTokens),
      String(cost.relativeCostPercent),
    ];
    for (const text of shown) {
      assert.equal(blockedPercents.has(text), false, `${hitRate} formatted ${text}`);
      for (const number of numbersIn(text)) {
        assert.equal(blocked.has(number), false, `${hitRate} shows ${number} in ${text}`);
      }
    }
  }
});

test('out-of-range hit rates clamp to the illustrative scale', () => {
  assert.deepEqual(snapshot(illustrativeCacheCost(-20)), snapshot(illustrativeCacheCost(0)));
  assert.deepEqual(snapshot(illustrativeCacheCost(140)), snapshot(illustrativeCacheCost(100)));
  assert.equal(illustrativeCacheCost(-0.4).hitRatePercent, 0);
  assert.equal(illustrativeCacheCost(100.2).hitRatePercent, 100);
  assert.equal(illustrativeCacheCost(Number.NaN).hitRatePercent, 0);
  assert.equal(illustrativeCacheCost('not-a-rate').hitRatePercent, 0);
  assert.equal(illustrativeCacheCost(Number.POSITIVE_INFINITY).hitRatePercent, 0);
});
