// Illustrative arithmetic for a fictional prompt. Not a measurement.

export const DEFAULT_ILLUSTRATIVE_HIT_RATE = 50;
export const ILLUSTRATIVE_INPUT_TOKENS = 1000;

const CACHED_PRICE_NUMERATOR = 1;
const CACHED_PRICE_DENOMINATOR = 10;

const countFormat = new Intl.NumberFormat('en-US');

function formatCount(value) {
  return countFormat.format(value);
}

function formatHundredths(hundredths) {
  const rounded = Math.round(hundredths);
  const whole = Math.trunc(rounded / 100);
  const fraction = Math.abs(rounded % 100);
  if (fraction === 0) return `${whole}%`;
  if (fraction % 10 === 0) return `${whole}.${fraction / 10}%`;
  return `${whole}.${String(fraction).padStart(2, '0')}%`;
}

export function illustrativeCacheCost(hitRatePercent) {
  const numeric = typeof hitRatePercent === 'string' ? Number(hitRatePercent) : Number(hitRatePercent);
  const hitRate = Number.isFinite(numeric) ? Math.min(100, Math.max(0, numeric)) : 0;
  const inputTokens = ILLUSTRATIVE_INPUT_TOKENS;
  const cachedTokens = Math.round((inputTokens * hitRate) / 100);
  const fullPriceTokens = inputTokens - cachedTokens;
  // A cached token is priced at 1/10 of a full-price token.
  // Show the relative cost as a whole percent.
  const exactHundredths = Math.round(
    ((cachedTokens * CACHED_PRICE_NUMERATOR + fullPriceTokens * CACHED_PRICE_DENOMINATOR) / (inputTokens * CACHED_PRICE_DENOMINATOR)) * 10000,
  );
  const relativeCostPercent = Math.round(exactHundredths / 100);
  const hitRateText = formatHundredths(Math.round(hitRate * 100));
  const relativeText = `${relativeCostPercent}%`;
  return {
    hitRatePercent: hitRate,
    inputTokens,
    cachedTokens,
    fullPriceTokens,
    relativeCostPercent,
    ariaValueText: `${hitRateText.replace('%', ' percent')}, illustrative`,
    readout: {
      assumption: 'Illustrative example: 1,000 input tokens per turn. Cached tokens cost 10% of the normal price (illustrative assumption).',
      hitRate: `Illustrative cache hit rate: ${hitRateText}.`,
      cached: `Illustrative: ${formatCount(cachedTokens)} tokens read from cache.`,
      fullPrice: `Illustrative: ${formatCount(fullPriceTokens)} tokens re-read at full price.`,
      relative: `Illustrative: relative input cost is ${relativeText} of the no-cache cost.`,
    },
  };
}
