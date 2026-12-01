export const DEFAULT_ILLUSTRATIVE_HIT_RATE: 50;
export const ILLUSTRATIVE_INPUT_TOKENS: 1000;

export interface IllustrativeCacheReadout {
  assumption: string;
  hitRate: string;
  cached: string;
  fullPrice: string;
  relative: string;
}

export interface IllustrativeCacheCost {
  hitRatePercent: number;
  inputTokens: number;
  cachedTokens: number;
  fullPriceTokens: number;
  relativeCostPercent: number;
  ariaValueText: string;
  readout: IllustrativeCacheReadout;
}

export function illustrativeCacheCost(hitRatePercent: number | string): IllustrativeCacheCost;
