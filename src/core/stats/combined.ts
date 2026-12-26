export interface CombinedSolvedInput {
  leetcodeSolved: number;
  gfgSolved: number;
  codeforcesSolved?: number;
  // Excluded platforms accepted only to prove they are NEVER added:
  hackerrankSolved?: number;
  codechefSolved?: number;
  githubContributions?: number;
}

/**
 * OVERALL QUESTIONS SOLVED = LEETCODE + GFG + CODEFORCES.
 * Never includes HackerRank, CodeChef, GitHub, or other platforms.
 */
export function computeCombinedSolved(input: CombinedSolvedInput): number {
  const lc = Number.isFinite(input.leetcodeSolved) ? Math.max(0, Math.floor(input.leetcodeSolved)) : 0;
  const gfg = Number.isFinite(input.gfgSolved) ? Math.max(0, Math.floor(input.gfgSolved)) : 0;
  const cf =
    typeof input.codeforcesSolved === 'number' && Number.isFinite(input.codeforcesSolved)
      ? Math.max(0, Math.floor(input.codeforcesSolved))
      : 0;
  return lc + gfg + cf;
}
