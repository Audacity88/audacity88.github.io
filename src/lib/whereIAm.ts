import { formatWhereIAmLine, type WhereIAmFreshness, type WhereIAmPayload } from './whereIAmCoarse.ts';

export type { WhereIAmPayload } from './whereIAmCoarse.ts';

/** Minimum time after `since` (arrival in the city) before the line may appear. */
export const REVEAL_DELAY_MS = 6 * 60 * 60 * 1000;

/** Maximum age of `updated_at` before the line stays hidden. */
export const STALE_AFTER_MS = 48 * 60 * 60 * 1000;

/** Age at or under this still reads as "updated today", including across local midnight. */
export const TODAY_WINDOW_MS = 24 * 60 * 60 * 1000;

const FIELDS = ['city', 'time_zone', 'utc_offset', 'since', 'updated_at', 'in_transit', 'show'] as const;

// City-level fields only. A precise address, hotel, flight, or coordinate fails closed.
const SENSITIVE_KEYS = new Set([
  'address',
  'hotel',
  'flight',
  'flightnumber',
  'coordinates',
  'latitude',
  'longitude',
  'lat',
  'lon',
  'lng',
  'geo',
]);

const INSTANT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/;

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[_-]/g, '');
}

function hasSensitiveKey(record: Record<string, unknown>): boolean {
  return Object.keys(record).some((key) => SENSITIVE_KEYS.has(normalizeKey(key)));
}

function readRecord(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  if (hasSensitiveKey(record)) return null;
  const keys = Object.keys(record);
  if (keys.length !== FIELDS.length) return null;
  for (const field of FIELDS) {
    if (!Object.hasOwn(record, field)) return null;
  }
  return record;
}

function parseOffsetMinutes(offset: string): number | null {
  const match = /^([+-])(\d{2}):(\d{2})$/.exec(offset);
  if (!match) return null;
  const hours = Number(match[2]);
  const minutes = Number(match[3]);
  if (hours > 14 || minutes > 59) return null;
  const total = hours * 60 + minutes;
  if (total > 14 * 60) return null;
  return (match[1] === '-' ? -1 : 1) * total;
}

function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? '-' : '+';
  const absolute = Math.abs(minutes);
  const hours = Math.floor(absolute / 60);
  const mins = absolute % 60;
  if (mins === 0) return `UTC${sign}${hours}`;
  return `UTC${sign}${hours}:${String(mins).padStart(2, '0')}`;
}

function zoneOffsetMinutes(timeZone: string, instant: number): number | null {
  if (timeZone.trim() === '' || timeZone !== timeZone.trim()) return null;
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const parts = formatter.formatToParts(new Date(instant));
    const bag: Record<string, string> = {};
    for (const part of parts) bag[part.type] = part.value;
    const year = Number(bag.year);
    const month = Number(bag.month);
    const day = Number(bag.day);
    const hour = Number(bag.hour);
    const minute = Number(bag.minute);
    const second = Number(bag.second);
    if (![year, month, day, hour, minute, second].every((part) => Number.isInteger(part))) return null;
    // Some engines report midnight as 24:00. Date.UTC rolls that into the next day.
    const asUTC = Date.UTC(year, month - 1, day, hour, minute, second);
    return Math.round((asUTC - instant) / 60_000);
  } catch {
    return null;
  }
}

function parseInstant(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const match = INSTANT.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const fraction = match[7] ? Number(match[7].slice(1).padEnd(3, '0')) : 0;
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) return null;
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return null;
  const offset = match[8] === 'Z' ? 0 : parseOffsetMinutes(match[8]);
  if (offset === null) return null;
  const shifted = new Date(parsed + offset * 60_000);
  if (
    shifted.getUTCFullYear() !== year
    || shifted.getUTCMonth() + 1 !== month
    || shifted.getUTCDate() !== day
    || shifted.getUTCHours() !== hour
    || shifted.getUTCMinutes() !== minute
    || shifted.getUTCSeconds() !== second
    || shifted.getUTCMilliseconds() !== fraction
  ) return null;
  return parsed;
}

function readCity(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const city = value.trim();
  if (!city || /[\u0000-\u001F\u007F]/.test(city)) return null;
  return city;
}

const HOUR_MS = 60 * 60 * 1000;

function floorToHour(ms: number): number {
  return Math.floor(ms / HOUR_MS) * HOUR_MS;
}

function ceilToHour(ms: number): number {
  return Math.ceil(ms / HOUR_MS) * HOUR_MS;
}

function formatCoarseInstant(ms: number): string {
  return `${new Date(ms).toISOString().slice(0, 19)}Z`;
}

function localDayKey(ms: number, timeZone: string): string | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(ms));
    const bag: Record<string, string> = {};
    for (const part of parts) bag[part.type] = part.value;
    if (!bag.year || !bag.month || !bag.day) return null;
    return `${bag.year}-${bag.month}-${bag.day}`;
  } catch {
    return null;
  }
}

/** Coarse freshness only. Never minutes or hours. */
function freshnessBucket(updatedMs: number, nowMs: number, timeZone: string): WhereIAmFreshness {
  const age = nowMs - updatedMs;
  const updatedDay = localDayKey(updatedMs, timeZone);
  const today = localDayKey(nowMs, timeZone);
  if ((updatedDay !== null && updatedDay === today) || age <= TODAY_WINDOW_MS) return 'today';
  return 'yesterday';
}

type ParsedWhereIAm = {
  city: string;
  timeLabel: string;
  sinceMs: number;
  updatedMs: number;
  timeZone: string;
};

function parseWhereIAm(input: unknown, now: Date): ParsedWhereIAm | null {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) return null;
  let value = input;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  const record = readRecord(value);
  if (!record || record.show !== true || record.in_transit !== false) return null;
  if (typeof record.since !== 'string' || typeof record.updated_at !== 'string') return null;
  const sinceMs = parseInstant(record.since);
  const updatedMs = parseInstant(record.updated_at);
  if (sinceMs === null || updatedMs === null) return null;
  const nowMs = now.getTime();
  if (sinceMs > nowMs || updatedMs > nowMs) return null;
  if (nowMs - updatedMs > STALE_AFTER_MS) return null;
  const city = readCity(record.city);
  if (!city || typeof record.time_zone !== 'string' || typeof record.utc_offset !== 'string') return null;
  const offsetMinutes = parseOffsetMinutes(record.utc_offset);
  const zoneOffset = zoneOffsetMinutes(record.time_zone, nowMs);
  if (offsetMinutes === null || zoneOffset === null || offsetMinutes !== zoneOffset) return null;
  return {
    city,
    timeLabel: formatOffset(offsetMinutes),
    sinceMs,
    updatedMs,
    timeZone: record.time_zone,
  };
}

function coarsePayload(parsed: ParsedWhereIAm, nowMs: number): WhereIAmPayload | null {
  const hideMs = floorToHour(parsed.updatedMs + STALE_AFTER_MS);
  if (nowMs >= hideMs) return null;
  const payload: WhereIAmPayload = {
    city: parsed.city,
    timeLabel: parsed.timeLabel,
    freshness: freshnessBucket(parsed.updatedMs, nowMs, parsed.timeZone),
    hideAfter: formatCoarseInstant(hideMs),
  };
  if (nowMs - parsed.sinceMs < REVEAL_DELAY_MS) {
    const revealMs = ceilToHour(parsed.sinceMs + REVEAL_DELAY_MS);
    if (revealMs >= hideMs) return null;
    payload.revealAfter = formatCoarseInstant(revealMs);
  }
  return payload;
}

/**
 * Return the footer line, or null when the record must stay hidden at `now`.
 * The 6 hour delay is measured from `since` (arrival), not from `updated_at`.
 */
export function whereIAmLine(input: unknown, now: Date): string | null {
  const parsed = parseWhereIAm(input, now);
  if (!parsed) return null;
  const nowMs = now.getTime();
  if (nowMs - parsed.sinceMs < REVEAL_DELAY_MS) return null;
  return formatWhereIAmLine(
    parsed.city,
    parsed.timeLabel,
    freshnessBucket(parsed.updatedMs, nowMs, parsed.timeZone),
  );
}

/**
 * Coarse data to inline. Null leaves the city out of the HTML.
 * Raw arrival and update timestamps are never included.
 */
export function whereIAmClientPayload(input: unknown, now: Date): WhereIAmPayload | null {
  const parsed = parseWhereIAm(input, now);
  if (!parsed) return null;
  return coarsePayload(parsed, now.getTime());
}
