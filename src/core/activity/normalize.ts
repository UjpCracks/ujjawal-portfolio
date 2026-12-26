import { isEligiblePlatform, PORTFOLIO_TIMEZONE } from '../config';
import type { ActivityEvent, DailyActivityRecord } from '../types';

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Formats an ISO timestamp or YYYY-MM-DD date string into a YYYY-MM-DD calendar
 * date in the configured timezone (Asia/Kolkata / IST).
 */
export function toTimezoneDateKey(
  input: string | Date,
  timeZone: string = PORTFOLIO_TIMEZONE
): string {
  if (typeof input === 'string' && DATE_ONLY_REGEX.test(input.trim())) {
    return input.trim();
  }

  const dateObj = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(dateObj.getTime())) {
    throw new Error(`Invalid activity timestamp: ${String(input)}`);
  }

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.formatToParts(dateObj);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  if (!year || !month || !day) {
    throw new Error(`Failed to format date in timezone ${timeZone}`);
  }

  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD key into a UTC midnight epoch day index for exact,
 * DST-free calendar day arithmetic.
 */
export function dateKeyToDayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function dayNumberToDateKey(dayNumber: number): string {
  const dt = new Date(dayNumber * 86_400_000);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  return dayNumberToDateKey(dateKeyToDayNumber(dateKey) + deltaDays);
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

/**
 * Normalizes raw multi-platform activity into daily qualifying records.
 * Strictly ignores:
 * - HackerRank, CodeChef, Codeforces, GitHub, and any other excluded platform
 * - Non-accepted submissions or solvedCount <= 0
 * - Duplicate event IDs
 */
export function normalizeQualifyingActivity(
  events: readonly ActivityEvent[],
  timeZone: string = PORTFOLIO_TIMEZONE
): Record<string, DailyActivityRecord> {
  const dailyMap: Record<string, DailyActivityRecord> = {};
  const seenEventIds = new Set<string>();

  for (const event of events) {
    if (seenEventIds.has(event.id)) continue;
    seenEventIds.add(event.id);

    if (!event.accepted || event.solvedCount <= 0) continue;
    if (!isEligiblePlatform(event.platform)) continue;

    const dateKey = toTimezoneDateKey(event.occurredAt, timeZone);
    const existing = dailyMap[dateKey] ?? {
      date: dateKey,
      leetcodeSolves: 0,
      gfgSolves: 0,
      codeforcesSolves: 0,
      totalQualifyingSolves: 0,
      isActive: false,
    };

    if (event.platform === 'leetcode') {
      existing.leetcodeSolves += event.solvedCount;
    } else if (event.platform === 'geeksforgeeks') {
      existing.gfgSolves += event.solvedCount;
    } else if (event.platform === 'codeforces') {
      existing.codeforcesSolves = (existing.codeforcesSolves ?? 0) + event.solvedCount;
    }

    existing.totalQualifyingSolves =
      existing.leetcodeSolves + existing.gfgSolves + (existing.codeforcesSolves ?? 0);
    existing.isActive = existing.totalQualifyingSolves > 0;
    dailyMap[dateKey] = existing;
  }

  return dailyMap;
}
