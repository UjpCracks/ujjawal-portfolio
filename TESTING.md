# TESTING.md

## Automated Test Suite (`vitest run`)
Located in `src/tests/`:
- `streak-engine.test.ts` — verifies:
  1. Only LeetCode & GeeksforGeeks create/extend streaks; HackerRank, CodeChef, Codeforces, GitHub are ignored.
  2. Multiple solves on the same IST date count as **1 active day**.
  3. Simultaneous LC + GFG activity on the same IST date counts as **1 active day**.
  4. Missed completed calendar day closes the streak period; next qualifying day starts at `1`.
  5. Current-day handling: yesterday active + today empty retains streak; yesterday missed + today empty = `0`; today first solve after miss = `1`.
  6. `Asia/Kolkata` (IST) UTC boundary rollover (`18:30Z` = next day in IST).
  7. Historical `StreakPeriod` persistence, `was_longest_at_time`, and all-time longest streak preservation.
  8. Idempotent recalculation (processing identical activity twice produces zero duplicate periods).
  9. Total qualifying activity breakdown (LC solves vs GFG solves only).
- `combined-stats.test.ts` — verifies:
  1. `computeCombinedSolved()` equals `LeetCode + GeeksforGeeks` ONLY (ignores HackerRank, CodeChef, Codeforces, GitHub).
  2. Configurable heatmap intensity levels ignore excluded platforms.
  3. `isSafeUrl()` blocks `javascript:` and `data:` links while allowing `https://` and `mailto:`.

## Verification Log
- `2026-12-25`:
  - `npm run typecheck` (`tsc --noEmit`): **PASS** (0 errors)
  - `npm test` (`vitest run`): **PASS** (2 test files, 12/12 tests passed)
  - `npm run build` (`tsc -b && vite build`): **PASS** (2000 modules, `dist/assets/index-CJX87fPo.js` 435.62 kB / gzip 133.15 kB)
  - Browser visual & responsive QA pending user review (`npm run dev`).
