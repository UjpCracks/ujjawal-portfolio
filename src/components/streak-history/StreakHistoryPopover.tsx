import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Trophy, X } from 'lucide-react';
import { formatReadableDate } from '../../core/activity/normalize';
import type { StreakEngineResult } from '../../core/types';

interface StreakHistoryPopoverProps {
  open: boolean;
  onClose: () => void;
  streak: StreakEngineResult;
  leetcodeSolved?: number;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}

const STATUS_LABELS: Record<StreakEngineResult['currentStatus'], string> = {
  ACTIVE_TODAY: 'Active today (IST)',
  RETAINED_PENDING_TODAY: 'Retained — awaiting today',
  BROKEN_OR_EMPTY: 'Reset / No active streak',
};

/**
 * Hidden-by-default streak history panel opened via the minimal outline fire icon.
 * Displays:
 * - Current streak details
 * - Previous completed streak periods
 * - All-time longest streak record
 * - Total qualifying activity (LeetCode + GeeksforGeeks ONLY)
 */
export function StreakHistoryPopover({
  open,
  onClose,
  streak,
  leetcodeSolved,
  anchorRef,
}: StreakHistoryPopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        anchorRef.current?.focus();
      }
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        anchorRef.current &&
        !anchorRef.current.contains(target)
      ) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [open, onClose, anchorRef]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-label="Streak history details"
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="absolute right-0 top-full z-50 mt-2.5 w-[min(92vw,360px)] overflow-hidden rounded-2xl border border-white/12 bg-[#161616] shadow-2xl shadow-black/70"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-zinc-300" strokeWidth={1.75} fill="none" />
              <span className="text-xs font-semibold tracking-wider text-zinc-200 uppercase">
                Streak History
              </span>
              <span className="rounded border border-white/10 px-1.5 py-0.5 font-mono-num text-[9px] text-zinc-400">
                IST
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close streak history"
              className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4">
            {/* CURRENT STREAK */}
            <div className="rounded-xl border border-white/8 bg-[#1c1c1c] p-3.5">
              <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                Current Streak
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-mono-num text-2xl font-bold text-white">
                  {streak.currentStreak}{' '}
                  <span className="text-sm font-normal text-zinc-400">
                    {streak.currentStreak === 1 ? 'day' : 'days'}
                  </span>
                </span>
                <span className="text-[11px] font-medium text-[#22c55e]">
                  {STATUS_LABELS[streak.currentStatus]}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-white/6 pt-2 text-[11px] text-zinc-400">
                <div>
                  <span className="block text-[10px] text-zinc-500">Start Date</span>
                  <span className="font-mono-num text-zinc-200">
                    {streak.currentStreakStartDate
                      ? formatReadableDate(streak.currentStreakStartDate)
                      : '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-zinc-500">Last Active</span>
                  <span className="font-mono-num text-zinc-200">
                    {streak.lastQualifyingDate
                      ? formatReadableDate(streak.lastQualifyingDate)
                      : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* ALL-TIME LONGEST STREAK */}
            <div className="rounded-xl border border-white/8 bg-[#1c1c1c] p-3.5">
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                  <Trophy className="h-3 w-3 text-zinc-300" />
                  All-Time Longest Streak
                </p>
                <span className="font-mono-num text-sm font-bold text-white">
                  {streak.longestStreakDays} days
                </span>
              </div>
              <p className="mt-1 font-mono-num text-[11px] text-zinc-400">
                {streak.longestStreak
                  ? `${formatReadableDate(streak.longestStreak.start_date)} – ${formatReadableDate(streak.longestStreak.end_date)}`
                  : 'No completed or active streak yet'}
              </p>
            </div>

            {/* PREVIOUS COMPLETED STREAKS */}
            <div>
              <p className="mb-2 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                Previous Streaks ({streak.completedStreakCount})
              </p>
              {streak.previousStreaks.length === 0 ? (
                <p className="rounded-lg border border-white/6 bg-[#1a1a1a] px-3 py-2.5 text-xs text-zinc-500">
                  No completed previous streaks recorded yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {streak.previousStreaks.map((period, idx) => (
                    <li
                      key={period.id}
                      className="rounded-xl border border-white/6 bg-[#1a1a1a] px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-xs font-semibold text-zinc-100">
                          #{idx + 1} — {period.duration_days}{' '}
                          {period.duration_days === 1 ? 'day' : 'days'}
                        </span>
                        {period.was_longest_at_time && (
                          <span className="rounded border border-[#22c55e]/30 bg-[#22c55e]/10 px-1.5 py-0.5 text-[9px] font-medium text-[#22c55e]">
                            Peak at time
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono-num text-[11px] text-zinc-400">
                        {formatReadableDate(period.start_date)} –{' '}
                        {formatReadableDate(period.end_date)}
                      </p>
                      <p className="mt-1 text-[10px] text-zinc-500">
                        {period.active_days} active days • LC: {period.leetcode_solves} • GFG:{' '}
                        {period.gfg_solves}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* TOTAL QUALIFYING ACTIVITY */}
            <div className="grid grid-cols-2 gap-2 border-t border-white/8 pt-3 text-xs">
              <div className="rounded-lg bg-[#1c1c1c] p-2.5">
                <span className="block text-[10px] text-zinc-500">Active Days</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  {streak.totalActiveDays}
                </span>
              </div>
              <div className="rounded-lg bg-[#1c1c1c] p-2.5">
                <span className="block text-[10px] text-zinc-500">Completed Streaks</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  {streak.completedStreakCount}
                </span>
              </div>
              <div className="rounded-lg bg-[#1c1c1c] p-2.5">
                <span className="block text-[10px] text-zinc-500">LeetCode Solves</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  {leetcodeSolved ?? streak.totalLeetCodeSolves}
                </span>
              </div>
              <div className="rounded-lg bg-[#1c1c1c] p-2.5">
                <span className="block text-[10px] text-zinc-500">GFG Solves</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  {streak.totalGfgSolves}
                </span>
              </div>
            </div>

            <p className="text-[10px] leading-relaxed text-zinc-500">
              Strict rule: Only LeetCode, GeeksforGeeks, and Codeforces count toward streaks.
              HackerRank, CodeChef, and GitHub are excluded.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
