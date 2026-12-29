import { useRef } from 'react';
import { Flame, RefreshCw } from 'lucide-react';
import { StreakHistoryPopover } from '../streak-history/StreakHistoryPopover';
import { SimpleTooltip } from '../ui/SimpleTooltip';
import type { StreakEngineResult } from '../../core/types';

interface DashboardHeaderProps {
  streak: StreakEngineResult;
  leetcodeSolved?: number;
  historyOpen: boolean;
  onToggleHistory: () => void;
  onCloseHistory: () => void;
  syncStatusLabel?: string;
  isSyncing?: boolean;
  onRefreshSync?: () => void;
}

/**
 * Top dashboard header bar featuring ONLY the minimal monochromatic outline
 * fire icon and current streak number. Clicking reveals the hidden streak history popover.
 */
export function DashboardHeader({
  streak,
  leetcodeSolved,
  historyOpen,
  onToggleHistory,
  onCloseHistory,
  isSyncing = false,
  onRefreshSync,
}: DashboardHeaderProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <div className="mb-5 hidden flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4 md:flex">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-white">
          Coding Analytics Dashboard
        </h2>
      </div>

      <div className="relative flex items-center gap-2.5">
        {onRefreshSync && (
          <SimpleTooltip content="Refresh live data">
            <button
              type="button"
              onClick={onRefreshSync}
              disabled={isSyncing}
              aria-label="Refresh public GitHub data"
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/25 hover:text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>
          </SimpleTooltip>
        )}

        <SimpleTooltip content="View streak history">
          <button
            ref={triggerRef}
            type="button"
            onClick={onToggleHistory}
            aria-expanded={historyOpen}
            aria-haspopup="dialog"
            aria-label={`Current streak ${streak.currentStreak} days. Click to view streak history.`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#181818] px-3 py-1.5 font-mono-num text-sm font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
          >
            <Flame
              className="h-4 w-4 text-zinc-300"
              strokeWidth={1.65}
              fill="none"
              aria-hidden="true"
            />
            <span>{streak.currentStreak}</span>
          </button>
        </SimpleTooltip>

        <StreakHistoryPopover
          open={historyOpen}
          onClose={onCloseHistory}
          streak={streak}
          leetcodeSolved={leetcodeSolved}
          anchorRef={triggerRef}
        />
      </div>
    </div>
  );
}
