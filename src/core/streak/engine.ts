import { PORTFOLIO_TIMEZONE } from '../config';
import {
  dateKeyToDayNumber,
  normalizeQualifyingActivity,
  shiftDateKey,
  toTimezoneDateKey,
} from '../activity/normalize';
import type {
  ActivityEvent,
  StreakEngineResult,
  StreakPeriod,
} from '../types';

export interface CalculateStreakOptions {
  /** Reference "now" timestamp or YYYY-MM-DD date in IST for deterministic testing */
  referenceDate?: string | Date;
  timeZone?: string;
  /** Existing stored periods used to preserve original created_at timestamps on idempotent upsert */
  existingPeriods?: readonly StreakPeriod[];
}

/**
 * Pure, UI-independent streak & historical streak engine.
 * Single source of truth for:
 * - Current streak (header fire icon & history panel)
 * - Previous completed streaks
 * - All-time longest streak
 * - Total qualifying active days & LC/GFG solve totals
 *
 * Recalculation is deterministic and idempotent: running twice on the same
 * input produces identical period IDs (`streak_${start_date}`) with no duplicates.
 */
export function calculateStreakEngine(
  events: readonly ActivityEvent[],
  options: CalculateStreakOptions = {}
): StreakEngineResult {
  const timeZone = options.timeZone ?? PORTFOLIO_TIMEZONE;
  const referenceDate = options.referenceDate
    ? toTimezoneDateKey(options.referenceDate, timeZone)
    : toTimezoneDateKey(new Date(), timeZone);
  const referenceDayNum = dateKeyToDayNumber(referenceDate);
  const yesterdayKey = shiftDateKey(referenceDate, -1);

  const dailyActivity = normalizeQualifyingActivity(events, timeZone);

  // Only consider active dates up to and including referenceDate in chronological order.
  const activeDates = Object.keys(dailyActivity)
    .filter((d) => dateKeyToDayNumber(d) <= referenceDayNum && dailyActivity[d].isActive)
    .sort((a, b) => dateKeyToDayNumber(a) - dateKeyToDayNumber(b));

  const existingById = new Map<string, StreakPeriod>();
  for (const p of options.existingPeriods ?? []) {
    existingById.set(p.id, p);
  }

  let totalLeetCodeSolves = 0;
  let totalGfgSolves = 0;
  let totalCodeforcesSolves = 0;
  for (const dateKey of activeDates) {
    totalLeetCodeSolves += dailyActivity[dateKey].leetcodeSolves;
    totalGfgSolves += dailyActivity[dateKey].gfgSolves;
    totalCodeforcesSolves += dailyActivity[dateKey].codeforcesSolves ?? 0;
  }

  const nowIso = new Date().toISOString();
  const periods: StreakPeriod[] = [];
  let runningMax = 0;

  // Group consecutive calendar days into StreakPeriod records
  let i = 0;
  while (i < activeDates.length) {
    const startKey = activeDates[i];
    let endKey = startKey;
    let endDayNum = dateKeyToDayNumber(startKey);
    let lcSum = dailyActivity[startKey].leetcodeSolves;
    let gfgSum = dailyActivity[startKey].gfgSolves;
    let activeDays = 1;

    let j = i + 1;
    while (j < activeDates.length) {
      const nextKey = activeDates[j];
      const nextDayNum = dateKeyToDayNumber(nextKey);
      if (nextDayNum === endDayNum + 1) {
        endKey = nextKey;
        endDayNum = nextDayNum;
        lcSum += dailyActivity[nextKey].leetcodeSolves;
        gfgSum += dailyActivity[nextKey].gfgSolves;
        activeDays += 1;
        j += 1;
      } else {
        break;
      }
    }

    const durationDays = activeDays;
    const isCurrentPeriod = endKey === referenceDate || endKey === yesterdayKey;
    const id = `streak_${startKey}`;
    const existing = existingById.get(id);

    const wasLongestAtTime = durationDays > runningMax;
    if (durationDays > runningMax) {
      runningMax = durationDays;
    }

    periods.push({
      id,
      start_date: startKey,
      end_date: endKey,
      duration_days: durationDays,
      active_days: activeDays,
      leetcode_solves: lcSum,
      gfg_solves: gfgSum,
      was_longest_at_time: wasLongestAtTime,
      status: isCurrentPeriod ? 'CURRENT' : 'COMPLETED',
      created_at: existing?.created_at ?? nowIso,
      updated_at: nowIso,
    });

    i = j;
  }

  const lastQualifyingDate =
    activeDates.length > 0 ? activeDates[activeDates.length - 1] : null;

  const currentPeriod = periods.find((p) => p.status === 'CURRENT') ?? null;

  let currentStatus: StreakEngineResult['currentStatus'] = 'BROKEN_OR_EMPTY';
  if (currentPeriod) {
    currentStatus =
      currentPeriod.end_date === referenceDate
        ? 'ACTIVE_TODAY'
        : 'RETAINED_PENDING_TODAY';
  }

  // Previous completed streaks sorted newest first
  const previousStreaks = periods
    .filter((p) => p.status === 'COMPLETED')
    .sort((a, b) => dateKeyToDayNumber(b.end_date) - dateKeyToDayNumber(a.end_date));

  // Longest streak across all periods (ties broken by earliest record preserved)
  let longestStreak: StreakPeriod | null = null;
  for (const period of periods) {
    if (!longestStreak || period.duration_days > longestStreak.duration_days) {
      longestStreak = period;
    }
  }

  return {
    timezone: timeZone,
    referenceDate,
    currentStreak: currentPeriod?.duration_days ?? 0,
    currentStreakStartDate: currentPeriod?.start_date ?? null,
    lastQualifyingDate,
    currentStatus,
    longestStreak,
    longestStreakDays: longestStreak?.duration_days ?? 0,
    previousStreaks,
    allPeriods: periods,
    totalActiveDays: activeDates.length,
    totalLeetCodeSolves,
    totalGfgSolves,
    totalQualifyingSolves: totalLeetCodeSolves + totalGfgSolves + totalCodeforcesSolves,
    completedStreakCount: previousStreaks.length,
    dailyActivity,
  };
}
