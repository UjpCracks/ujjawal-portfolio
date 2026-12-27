import { describe, expect, it } from 'vitest';
import { computeCombinedSolved } from '../core/stats/combined';
import { getHeatmapIntensityLevel } from '../core/config';
import { isSafeUrl } from '../core/utils/security';

describe('computeCombinedSolved', () => {
  it('sums LeetCode, GeeksforGeeks, and Codeforces (excludes HR, CC, GitHub)', () => {
    const total = computeCombinedSolved({
      leetcodeSolved: 100,
      gfgSolved: 80,
      codeforcesSolved: 20,
      hackerrankSolved: 50,
      codechefSolved: 30,
      githubContributions: 400,
    });
    expect(total).toBe(200);
  });

  it('guards against negative or NaN counts', () => {
    expect(computeCombinedSolved({ leetcodeSolved: -5, gfgSolved: 12 })).toBe(12);
    expect(computeCombinedSolved({ leetcodeSolved: Number.NaN, gfgSolved: 7 })).toBe(7);
  });
});

describe('getHeatmapIntensityLevel', () => {
  it('returns 0 for zero/negative counts and maps 7 distinct green levels', () => {
    expect(getHeatmapIntensityLevel(0)).toBe(0);
    expect(getHeatmapIntensityLevel(1)).toBe(1);
    expect(getHeatmapIntensityLevel(2)).toBe(2);
    expect(getHeatmapIntensityLevel(3)).toBe(3);
    expect(getHeatmapIntensityLevel(4)).toBe(4);
    expect(getHeatmapIntensityLevel(6)).toBe(5);
    expect(getHeatmapIntensityLevel(8)).toBe(6);
    expect(getHeatmapIntensityLevel(11)).toBe(7);

    expect(getHeatmapIntensityLevel(2, { thresholds: [1, 2, 4, 6, 8, 10, 12] })).toBe(2);
  });
});

describe('isSafeUrl', () => {
  it('allows https, http, mailto, relative paths, and anchors', () => {
    expect(isSafeUrl('https://github.com/Ujjup')).toBe(true);
    expect(isSafeUrl('mailto:test@example.com')).toBe(true);
    expect(isSafeUrl('#projects')).toBe(true);
    expect(isSafeUrl('/images/ujjawal-portrait.png')).toBe(true);
  });

  it('blocks javascript:, data:, and invalid URLs', () => {
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeUrl('')).toBe(false);
  });
});
