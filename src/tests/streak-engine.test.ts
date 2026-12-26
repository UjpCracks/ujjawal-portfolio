import { describe, expect, it } from 'vitest';
import { calculateStreakEngine } from '../core/streak/engine';
import type { ActivityEvent } from '../core/types';

describe('calculateStreakEngine (strict LeetCode + GFG only)', () => {
  it('handles the spec example: Mon-Wed active, Thu missed, Fri active => current 1, previous 3, max 3', () => {
    const events: ActivityEvent[] = [
      { id: '1', platform: 'leetcode', occurredAt: '2026-12-21', solvedCount: 1, accepted: true }, // Mon
      { id: '2', platform: 'geeksforgeeks', occurredAt: '2026-12-22', solvedCount: 2, accepted: true }, // Tue
      { id: '3', platform: 'leetcode', occurredAt: '2026-12-23', solvedCount: 1, accepted: true }, // Wed
      // Thu 2026-12-24 missed
      { id: '4', platform: 'geeksforgeeks', occurredAt: '2026-12-25', solvedCount: 1, accepted: true }, // Fri
    ];

    const res = calculateStreakEngine(events, { referenceDate: '2026-12-25' });
    expect(res.currentStreak).toBe(1);
    expect(res.currentStatus).toBe('ACTIVE_TODAY');
    expect(res.longestStreakDays).toBe(3);
    expect(res.previousStreaks).toHaveLength(1);
    expect(res.previousStreaks[0]).toMatchObject({
      start_date: '2026-12-21',
      end_date: '2026-12-23',
      duration_days: 3,
      status: 'COMPLETED',
    });
  });

  it('includes Codeforces and ignores excluded platforms (HackerRank, CodeChef, GitHub)', () => {
    const events: ActivityEvent[] = [
      { id: '1', platform: 'leetcode', occurredAt: '2026-12-20', solvedCount: 1, accepted: true },
      { id: '2', platform: 'hackerrank', occurredAt: '2026-12-21', solvedCount: 10, accepted: true },
      { id: '3', platform: 'codechef', occurredAt: '2026-12-22', solvedCount: 5, accepted: true },
      { id: '4', platform: 'codeforces', occurredAt: '2026-12-23', solvedCount: 4, accepted: true },
      { id: '5', platform: 'github', occurredAt: '2026-12-24', solvedCount: 12, accepted: true },
      { id: '6', platform: 'geeksforgeeks', occurredAt: '2026-12-25', solvedCount: 1, accepted: true },
    ];

    const res = calculateStreakEngine(events, { referenceDate: '2026-12-25' });
    expect(res.currentStreak).toBe(1);
    expect(res.totalActiveDays).toBe(3);
    expect(res.totalQualifyingSolves).toBe(6);
    expect(res.dailyActivity['2026-12-21']).toBeUndefined();
    expect(res.dailyActivity['2026-12-22']).toBeUndefined();
    expect(res.dailyActivity['2026-12-23']).toBeDefined();
    expect(res.dailyActivity['2026-12-24']).toBeUndefined();
  });

  it('counts multiple solves and both platforms on the same date as one active day', () => {
    const events: ActivityEvent[] = [
      { id: '1', platform: 'leetcode', occurredAt: '2026-12-25', solvedCount: 3, accepted: true },
      { id: '2', platform: 'leetcode', occurredAt: '2026-12-25', solvedCount: 2, accepted: true },
      { id: '3', platform: 'geeksforgeeks', occurredAt: '2026-12-25', solvedCount: 4, accepted: true },
    ];

    const res = calculateStreakEngine(events, { referenceDate: '2026-12-25' });
    expect(res.currentStreak).toBe(1);
    expect(res.totalActiveDays).toBe(1);
    expect(res.totalLeetCodeSolves).toBe(5);
    expect(res.totalGfgSolves).toBe(4);
    expect(res.totalQualifyingSolves).toBe(9);
  });

  it('retains streak when yesterday was active and today has no activity yet', () => {
    const events: ActivityEvent[] = [
      { id: '1', platform: 'leetcode', occurredAt: '2026-12-23', solvedCount: 1, accepted: true },
      { id: '2', platform: 'geeksforgeeks', occurredAt: '2026-12-24', solvedCount: 1, accepted: true },
    ];

    const res = calculateStreakEngine(events, { referenceDate: '2026-12-25' });
    expect(res.currentStreak).toBe(2);
    expect(res.currentStatus).toBe('RETAINED_PENDING_TODAY');
  });

  it('returns currentStreak = 0 when yesterday was missed and today has no activity yet', () => {
    const events: ActivityEvent[] = [
      { id: '1', platform: 'leetcode', occurredAt: '2026-12-22', solvedCount: 1, accepted: true },
      { id: '2', platform: 'leetcode', occurredAt: '2026-12-23', solvedCount: 1, accepted: true },
    ];

    const res = calculateStreakEngine(events, { referenceDate: '2026-12-25' });
    expect(res.currentStreak).toBe(0);
    expect(res.currentStatus).toBe('BROKEN_OR_EMPTY');
    expect(res.longestStreakDays).toBe(2);
    expect(res.previousStreaks).toHaveLength(1);
  });

  it('converts UTC timestamps accurately to Asia/Kolkata (IST) calendar dates', () => {
    // 2026-12-24T19:00:00Z is 2026-12-25 00:30:00 IST
    const events: ActivityEvent[] = [
      { id: '1', platform: 'leetcode', occurredAt: '2026-12-24T19:00:00Z', solvedCount: 1, accepted: true },
    ];

    const res = calculateStreakEngine(events, {
      referenceDate: '2026-12-25',
      timeZone: 'Asia/Kolkata',
    });
    expect(res.dailyActivity['2026-12-25']).toBeDefined();
    expect(res.dailyActivity['2026-12-24']).toBeUndefined();
    expect(res.currentStreak).toBe(1);
    expect(res.currentStatus).toBe('ACTIVE_TODAY');
  });

  it('recalculates idempotently without duplicating historical StreakPeriod records', () => {
    const events: ActivityEvent[] = [
      { id: '1', platform: 'leetcode', occurredAt: '2026-11-01', solvedCount: 1, accepted: true },
      { id: '2', platform: 'leetcode', occurredAt: '2026-11-02', solvedCount: 1, accepted: true },
      { id: '3', platform: 'gfg' as never, occurredAt: '2026-11-05', solvedCount: 1, accepted: true },
      { id: '4', platform: 'geeksforgeeks', occurredAt: '2026-11-05', solvedCount: 2, accepted: true },
      { id: '4', platform: 'geeksforgeeks', occurredAt: '2026-11-05', solvedCount: 2, accepted: true }, // duplicate event ID
    ];

    const first = calculateStreakEngine(events, { referenceDate: '2026-11-10' });
    const second = calculateStreakEngine(events, {
      referenceDate: '2026-11-10',
      existingPeriods: first.allPeriods,
    });

    expect(second.allPeriods).toHaveLength(first.allPeriods.length);
    expect(second.allPeriods.map((p) => p.id)).toEqual(first.allPeriods.map((p) => p.id));
    expect(second.allPeriods[0].created_at).toBe(first.allPeriods[0].created_at);
    expect(second.totalQualifyingSolves).toBe(4);
  });
});
