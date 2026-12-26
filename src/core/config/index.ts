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

export interface HeatmapIntensityConfig {
  /** Thresholds are inclusive minimums for levels 1, 2, 3, 4. */
  thresholds: [number, number, number, number];
}

/**
 * Configurable placeholder formula until the user provides exact thresholds.
 */
export const DEFAULT_HEATMAP_INTENSITY_CONFIG: HeatmapIntensityConfig = {
  thresholds: [1, 3, 5, 8],
};

export function getHeatmapIntensityLevel(
  qualifyingCount: number,
  config: HeatmapIntensityConfig = DEFAULT_HEATMAP_INTENSITY_CONFIG
): 0 | 1 | 2 | 3 | 4 {
  if (qualifyingCount <= 0) return 0;
  const [t1, t2, t3, t4] = config.thresholds;
  if (qualifyingCount >= t4) return 4;
  if (qualifyingCount >= t3) return 3;
  if (qualifyingCount >= t2) return 2;
  if (qualifyingCount >= t1) return 1;
  return 0;
}

export const HEATMAP_LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: '#27272a',
  1: '#14532d',
  2: '#166534',
  3: '#16a34a',
  4: '#22c55e',
};
