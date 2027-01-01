import { z } from 'astro/zod';
import entryData from './daily-business.json';

const demoValue = z.string().refine(
  (value) => value === '' || value.startsWith('https://') || /^\/(?!\/)/.test(value),
  'Use an empty demo, an HTTPS URL, or a site path that starts with /.',
);

const entrySchema = z.object({
  day: z.number().int().positive().max(365), // Ordinal date in 2027, including gaps.
  status: z.enum(['Work in progress', 'Complete']),
  title: z.string().min(1),
  description: z.string().min(1),
  demo: demoValue,
  summary: z.string(),
  learnings: z.string(),
  prediction: z.string().trim().min(1).optional(),
  hours: z.number().nonnegative().optional(),
  hoursEstimated: z.boolean().optional(),
  netCents: z.number().int().optional(), // Cash net excludes allocated subscription costs.
  spendCents: z.number().int().nonnegative().optional(),
  revenueCents: z.number().int().nonnegative().optional(),
  tokensUsed: z.string().trim().min(1).optional(),
  apiPriceEquivalent: z.string().trim().min(1).optional(),
  copilotCredits: z.number().int().nonnegative().optional(),
});

export type DailyBusinessEntry = z.infer<typeof entrySchema>;

export const dailyBusinessEntries = z.array(entrySchema).parse(entryData).sort((a, b) => b.day - a.day);

if (new Set(dailyBusinessEntries.map((entry) => entry.day)).size !== dailyBusinessEntries.length) {
  throw new Error('Daily business day numbers must be unique.');
}

export function entrySlug(day: number) {
  return `day-${day}`;
}

export function entryPath(day: number, base = '/') {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  return `${prefix}daily-business/${entrySlug(day)}/`;
}

export function dayLabel(day: number) {
  return `Day ${String(day).padStart(2, '0')}`;
}

export function challengeDateLabel(day: number) {
  return new Date(Date.UTC(2027, 0, day)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function filled(value: string) {
  return value.trim().length > 0;
}
