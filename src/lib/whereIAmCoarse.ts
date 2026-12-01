const COARSE_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:00:00Z$/;
const TIME_LABEL = /^UTC[+-]\d{1,2}(?::\d{2})?$/;
const FIELDS = ['city', 'timeLabel', 'freshness', 'hideAfter', 'revealAfter'];

export type WhereIAmFreshness = 'today' | 'yesterday';

export type WhereIAmPayload = {
  city: string;
  timeLabel: string;
  freshness: WhereIAmFreshness;
  hideAfter: string;
  revealAfter?: string;
};

export function formatWhereIAmLine(city: string, timeLabel: string, freshness: WhereIAmFreshness): string {
  return `Last seen in ${city} · ${city} time (${timeLabel}) · updated ${freshness}`;
}

function parseCoarseInstant(value: unknown): number | null {
  if (typeof value !== 'string' || !COARSE_INSTANT.test(value)) return null;
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

/**
 * Show the line only when now is inside the coarse window.
 * A missing or precise instant fails closed.
 */
export function whereIAmCoarseLine(input: unknown, now: Date): string | null {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) return null;
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.some((key) => !FIELDS.includes(key))) return null;
  if (typeof record.city !== 'string') return null;
  const city = record.city.trim();
  if (!city || /[\u0000-\u001F\u007F]/.test(city)) return null;
  if (record.freshness !== 'today' && record.freshness !== 'yesterday') return null;
  if (typeof record.timeLabel !== 'string' || !TIME_LABEL.test(record.timeLabel)) return null;
  const hideAfter = parseCoarseInstant(record.hideAfter);
  if (hideAfter === null) return null;
  const nowMs = now.getTime();
  if (nowMs >= hideAfter) return null;
  if (Object.hasOwn(record, 'revealAfter')) {
    const revealAfter = parseCoarseInstant(record.revealAfter);
    if (revealAfter === null || nowMs < revealAfter) return null;
  }
  return formatWhereIAmLine(city, record.timeLabel, record.freshness);
}
