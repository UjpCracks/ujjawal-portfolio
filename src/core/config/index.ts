import type { AllPlatformId, EligibleStreakPlatformId } from '../types';

export const PORTFOLIO_TIMEZONE = 'Asia/Kolkata';

/**
 * ELIGIBILITY RULE:
 * LeetCode, GeeksforGeeks, and Codeforces influence:
 * - Combined questions solved
 * - Current streak
 * - Previous streak history
 * - Maximum streak
 * - Green contribution heatmap boxes
 */
export const ELIGIBLE_STREAK_PLATFORMS: readonly EligibleStreakPlatformId[] = [
  'leetcode',
  'geeksforgeeks',
  'codeforces',
] as const;

export function isEligiblePlatform(
  platform: AllPlatformId
): platform is EligibleStreakPlatformId {
  return (
    platform === 'leetcode' ||
    platform === 'geeksforgeeks' ||
    platform === 'codeforces'
  );
}

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface HeatmapIntensityConfig {
  /** Thresholds are inclusive minimums for levels 1 through 7. */
  thresholds: [number, number, number, number, number, number, number];
}

export const DEFAULT_HEATMAP_INTENSITY_CONFIG: HeatmapIntensityConfig = {
  thresholds: [1, 2, 3, 4, 6, 8, 11],
};

export function getHeatmapIntensityLevel(
  qualifyingCount: number,
  config: HeatmapIntensityConfig = DEFAULT_HEATMAP_INTENSITY_CONFIG
): HeatmapLevel {
  if (qualifyingCount <= 0) return 0;
  const [t1, t2, t3, t4, t5, t6, t7] = config.thresholds;
  if (qualifyingCount >= t7) return 7;
  if (qualifyingCount >= t6) return 6;
  if (qualifyingCount >= t5) return 5;
  if (qualifyingCount >= t4) return 4;
  if (qualifyingCount >= t3) return 3;
  if (qualifyingCount >= t2) return 2;
  if (qualifyingCount >= t1) return 1;
  return 0;
}

export const HEATMAP_LEVEL_COLORS: Record<HeatmapLevel, string> = {
  0: '#27272a',
  1: '#0d3320',
  2: '#115230',
  3: '#15733f',
  4: '#19964e',
  5: '#1fba5f',
  6: '#2ed970',
  7: '#4ade80',
};
