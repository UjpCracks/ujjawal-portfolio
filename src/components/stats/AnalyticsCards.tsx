import { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, ChevronDown, ChevronRight, Info, Star } from 'lucide-react';
import { CardHeader, SectionCard } from '../ui/Primitives';
import { BadgeGlyph } from '../ui/PlatformLogos';
import { SimpleTooltip } from '../ui/SimpleTooltip';
import type {
  CodeChefStats,
  CodeforcesStats,
  DsaTopicStat,
  GfgStats,
  HackerRankStats,
  LeetCodeStats,
  PlatformBadge,
} from '../../core/types';

export function RatingChartCard({ codechef }: { codechef: CodeChefStats }) {
  return (
    <SectionCard className="flex flex-1 flex-col justify-between">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] text-zinc-400">Rating</p>
          <p className="font-mono-num text-2xl font-bold leading-tight text-white">
            {codechef.rating}
          </p>
          <p className="mt-0.5 font-mono-num text-[10px] text-zinc-500">
            Max: {codechef.maxRating} • {codechef.stars}★
          </p>
        </div>
        <div className="text-right text-[11px] leading-snug">
          <p className="text-zinc-400">{codechef.latestContest.date}</p>
          <p className="font-medium text-zinc-200">{codechef.latestContest.name}</p>
          <p className="font-mono-num text-zinc-500">Rank: {codechef.latestContest.rank}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/6 pt-3 text-center text-[11px]">
        <div className="rounded-lg bg-[#161616] px-2 py-2">
          <p className="text-[9px] text-zinc-500 uppercase">Contests</p>
          <p className="mt-0.5 font-mono-num font-semibold text-zinc-100">
            {codechef.contestsAttended}
          </p>
        </div>
        <div className="rounded-lg bg-[#161616] px-2 py-2">
          <p className="text-[9px] text-zinc-500 uppercase">Global Rank</p>
          <p className="mt-0.5 font-mono-num font-semibold text-zinc-100">
            {codechef.globalRank}
          </p>
        </div>
        <div className="rounded-lg bg-[#161616] px-2 py-2">
          <p className="text-[9px] text-zinc-500 uppercase">Problems</p>
          <p className="mt-0.5 font-mono-num font-semibold text-zinc-100">
            {codechef.problemsSolved}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}

function DonutRing({ total, gradient }: { total: number; gradient: string }) {
  return (
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full md:h-[68px] md:w-[68px]"
      style={{ background: gradient }}
    >
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1c1c1c] font-mono-num text-[10px] font-bold text-white md:h-[54px] md:w-[54px] md:text-base">
        {total}
      </div>
    </div>
  );
}

export function QuestionDistributionCard({
  leetcode,
  gfg,
  hackerrank,
  codechef,
  codeforces,
  mobileOpen: controlledMobileOpen,
  onToggleMobileOpen,
  onContentHeightChange,
}: {
  leetcode: LeetCodeStats;
  gfg: GfgStats;
  hackerrank: HackerRankStats;
  codechef: CodeChefStats;
  codeforces?: CodeforcesStats;
  mobileOpen?: boolean;
  onToggleMobileOpen?: () => void;
  onContentHeightChange?: (height: number) => void;
}) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [localMobileOpen, setLocalMobileOpen] = useState(false);
  const mobileOpen = controlledMobileOpen ?? localMobileOpen;
  const toggleMobileOpen = onToggleMobileOpen ?? (() => setLocalMobileOpen((prev) => !prev));
  const [cpExpanded, setCpExpanded] = useState(false);

  useEffect(() => {
    if (!onContentHeightChange) return;
    const el = contentRef.current;
    if (!el) return;
    const report = () => {
      onContentHeightChange(el.getBoundingClientRect().height);
    };
    report();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(report);
    observer.observe(el);
    return () => observer.disconnect();
  }, [onContentHeightChange, cpExpanded]);
  const fundTotal = gfg.basic + hackerrank.solved;
  const gfgBasicPct = (gfg.basic / Math.max(1, fundTotal)) * 100;

  const easyTotal = leetcode.easy + gfg.easy;
  const medTotal = leetcode.medium + gfg.medium;
  const hardTotal = leetcode.hard + gfg.hard;
  const dsaTotal = easyTotal + medTotal + hardTotal;
  const easyPct = (easyTotal / Math.max(1, dsaTotal)) * 100;
  const medPct = (medTotal / Math.max(1, dsaTotal)) * 100;

  const cpEntries = [
    { name: 'CodeChef', count: codechef.problemsSolved, color: '#10b981' },
    { name: 'Codeforces', count: codeforces?.problemsSolved ?? 0, color: '#3b82f6' },
    { name: 'LeetCode', count: leetcode.contestSolved ?? 0, color: '#f59e0b' },
  ].filter((entry) => entry.count > 0);
  const cpHasMore = cpEntries.length > 2;
  const visibleCpEntries = cpExpanded || !cpHasMore ? cpEntries : cpEntries.slice(0, 2);
  const cpTotal = cpEntries.reduce((sum, entry) => sum + entry.count, 0);
  const cpGradient = (() => {
    if (cpEntries.length === 0 || cpTotal === 0) return 'conic-gradient(#27272a 0% 100%)';
    let acc = 0;
    const stops = cpEntries.map((entry) => {
      const start = acc;
      acc += (entry.count / cpTotal) * 100;
      return `${entry.color} ${start}% ${acc}%`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  })();

  return (
    <SectionCard className="flex h-full min-h-[184px] min-w-0 flex-col justify-between overflow-hidden !p-2.5 md:min-h-0 md:!p-4">
      <div ref={contentRef}>
        <div className="mb-2 text-center md:mb-2.5">
          <h3 className="truncate text-[10px] font-semibold text-zinc-100 md:text-xs">
            Question Distribution
          </h3>
        </div>

        <div className="space-y-2 md:space-y-3.5">
        <div className={mobileOpen ? 'block' : 'hidden md:block'}>
          <div className="mb-0.5 text-center md:mb-1.5">
            <p className="inline-flex items-center gap-1 text-[9px] font-semibold text-zinc-200 md:text-[11px]">
              Fundamentals{' '}
              <SimpleTooltip content="GFG Basic + HackerRank solved">
                <span className="inline-flex text-zinc-500 transition-colors hover:text-zinc-300">
                  <Info className="h-2.5 w-2.5" />
                </span>
              </SimpleTooltip>
            </p>
            <p className="hidden text-[9px] text-zinc-500 md:block">Based on Platform</p>
          </div>
          <div className="flex items-center gap-1.5 md:gap-3">
            <DonutRing
              total={fundTotal}
              gradient={`conic-gradient(#3b82f6 0% ${gfgBasicPct}%, #a855f7 ${gfgBasicPct}% 100%)`}
            />
            <div className="min-w-0 flex-1 space-y-0.5 text-[9px] md:space-y-1 md:text-[11px]">
              <div className="flex items-center justify-between gap-1 rounded bg-[#161616] px-1.5 py-0.5 md:px-2 md:py-1">
                <span className="truncate text-zinc-300">GFG Basic</span>
                <span className="shrink-0 font-mono-num font-semibold text-white">{gfg.basic}</span>
              </div>
              <div className="flex items-center justify-between gap-1 rounded bg-[#161616] px-1.5 py-0.5 md:px-2 md:py-1">
                <span className="truncate text-zinc-300">HackerRank</span>
                <span className="shrink-0 font-mono-num font-semibold text-white">{hackerrank.solved}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-0.5 text-center md:mb-1.5">
            <p className="inline-flex items-center gap-1 text-[9px] font-semibold text-zinc-200 md:text-[11px]">
              DSA{' '}
              <SimpleTooltip content="LeetCode & GFG (Easy, Medium, Hard)">
                <span className="inline-flex text-zinc-500 transition-colors hover:text-zinc-300">
                  <Info className="h-2.5 w-2.5" />
                </span>
              </SimpleTooltip>
            </p>
            <p className="hidden text-[9px] text-zinc-500 md:block">Based on Difficulty</p>
          </div>
          <div className="flex items-center gap-1.5 md:gap-3">
            <DonutRing
              total={dsaTotal}
              gradient={`conic-gradient(#22c55e 0% ${easyPct}%, #eab308 ${easyPct}% ${easyPct + medPct}%, #ef4444 ${easyPct + medPct}% 100%)`}
            />
            <div className="min-w-0 flex-1 space-y-0.5 text-[9px] md:space-y-1 md:text-[11px]">
              <div className="flex items-center justify-between gap-1 rounded bg-[#161616] px-1.5 py-0.5 md:px-2 md:py-1">
                <span className="text-[#22c55e]">Easy</span>
                <span className="font-mono-num font-semibold text-white">{easyTotal}</span>
              </div>
              <div className="flex items-center justify-between gap-1 rounded bg-[#161616] px-1.5 py-0.5 md:px-2 md:py-1">
                <span className="text-amber-400">Medium</span>
                <span className="font-mono-num font-semibold text-white">{medTotal}</span>
              </div>
              <div className="flex items-center justify-between gap-1 rounded bg-[#161616] px-1.5 py-0.5 md:px-2 md:py-1">
                <span className="text-rose-400">Hard</span>
                <span className="font-mono-num font-semibold text-white">{hardTotal}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={mobileOpen ? 'block' : 'hidden md:block'}>
          <div className="mb-1 text-center md:mb-1.5">
            <p className="inline-flex flex-wrap items-center justify-center gap-1 text-[9px] font-semibold leading-tight text-zinc-200 md:text-[11px]">
              <span>Competitive Programming</span>
              <SimpleTooltip content="CodeChef & Codeforces (all solved) + LeetCode (accepted in contests)">
                <span className="inline-flex text-zinc-500 transition-colors hover:text-zinc-300">
                  <Info className="h-2.5 w-2.5" />
                </span>
              </SimpleTooltip>
            </p>
            <p className="hidden text-[9px] text-zinc-500 md:block">Based on Contests & Platforms</p>
          </div>
          <div className="flex items-center gap-1.5 md:gap-3">
            <DonutRing total={cpTotal} gradient={cpGradient} />
            <div className="min-w-0 flex-1 space-y-0.5 text-[9px] md:space-y-1 md:text-[11px]">
              {visibleCpEntries.length > 0 ? (
                visibleCpEntries.map((entry) => (
                  <div
                    key={entry.name}
                    className="flex items-center justify-between gap-1 rounded bg-[#161616] px-1.5 py-0.5 md:px-2 md:py-1"
                  >
                    <span className="truncate text-zinc-300">{entry.name}</span>
                    <span className="shrink-0 font-mono-num font-semibold text-white">
                      {entry.count}
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded bg-[#161616] px-2 py-1 text-center text-zinc-500">
                  No attempts yet
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Desktop-only bottom-right expand toggle (shown only when CP overflows 2 rows) */}
      {cpHasMore && (
        <div className="mt-3 hidden justify-end md:flex">
          <SimpleTooltip content={cpExpanded ? 'Show less' : `Show all ${cpEntries.length} platforms`}>
            <button
              type="button"
              onClick={() => setCpExpanded((prev) => !prev)}
              aria-expanded={cpExpanded}
              aria-label={cpExpanded ? 'Collapse competitive programming list' : 'Expand competitive programming list'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  cpExpanded ? 'rotate-180 text-zinc-200' : ''
                }`}
              />
            </button>
          </SimpleTooltip>
        </div>
      )}

      {/* Mobile-only synced bottom-right toggle */}
      <div className="mt-2 flex justify-end md:hidden">
        <button
          type="button"
          onClick={toggleMobileOpen}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Shrink cards' : 'Expand cards'}
          className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-zinc-100"
        >
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-200 ${
              mobileOpen ? 'rotate-180 text-zinc-200' : ''
            }`}
          />
        </button>
      </div>
    </SectionCard>
  );
}

export function AwardsCard({ badges }: { badges: PlatformBadge[] }) {
  const shown = badges.slice(0, 3);
  return (
    <SectionCard>
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h3 className="text-xs font-semibold text-zinc-100">Awards</h3>
          <span className="font-mono-num text-[11px] text-zinc-400">{badges.length}</span>
        </div>
        <span className="text-[9px] uppercase tracking-wider text-zinc-500">Demo</span>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {shown.map((b) => (
          <div key={b.id} className="flex flex-col items-center text-center">
            <div
              className="flex h-16 w-14 flex-col items-center justify-center gap-1 bg-[#262626] text-zinc-200"
              style={{
                clipPath:
                  'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
              }}
            >
              <BadgeGlyph badge={b} className="h-5 w-5" />
              <span className="text-[8px] text-zinc-500">★</span>
            </div>
            <p className="mt-1.5 line-clamp-1 text-[10px] text-zinc-400">
              {b.title.replace(' (Demo)', '')}
            </p>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export function DsaTopicAnalysisCard({
  topics,
  mobileOpen: controlledMobileOpen,
  onToggleMobileOpen,
  onViewAllTopics,
  maxDesktopHeight,
}: {
  topics: DsaTopicStat[];
  mobileOpen?: boolean;
  onToggleMobileOpen?: () => void;
  onViewAllTopics?: () => void;
  maxDesktopHeight?: number | null;
}) {
  const [expanded, setExpanded] = useState(false);
  const [localMobileOpen, setLocalMobileOpen] = useState(false);
  const mobileOpen = controlledMobileOpen ?? localMobileOpen;
  const toggleMobileOpen = onToggleMobileOpen ?? (() => setLocalMobileOpen((prev) => !prev));
  const sortedTopics = useMemo(
    () => [...topics].sort((a, b) => b.count - a.count),
    [topics]
  );
  const maxCount = Math.max(1, ...sortedTopics.map((t) => t.count));
  const initialCount = 10;
  const mobileCollapsedCount = 5;
  const mobileExpandedCount = 11;
  // Dynamically fit top most-solved topics up to the right card's content height on desktop
  // (each desktop bar row is 20px + 10px gap = 30px; header + bottom toggle overhead ≈ 70px)
  const desktopExpandedMax = maxDesktopHeight
    ? Math.max(initialCount, Math.floor((maxDesktopHeight - 70) / 30))
    : sortedTopics.length;
  const hasMore = sortedTopics.length > initialCount;
  const hasMoreMobile = sortedTopics.length > mobileExpandedCount;
  const hasMoreDesktop = sortedTopics.length > desktopExpandedMax;
  const visibleDesktopCount = expanded
    ? Math.min(sortedTopics.length, desktopExpandedMax)
    : Math.min(sortedTopics.length, initialCount);

  return (
    <SectionCard className="relative flex h-full min-h-[184px] min-w-0 flex-col justify-between overflow-hidden !p-2.5 md:min-h-0 md:!p-4">
      <div>
        <div className="mb-2 text-center md:hidden">
          <h3 className="truncate text-[10px] font-semibold text-zinc-100">
            DSA Topic Analysis
          </h3>
        </div>

        <div className="hidden md:block">
          <CardHeader
            title="DSA Topic Analysis"
            infoTooltip="Solved problem tags from LeetCode, GeeksforGeeks, and Codeforces"
          />
        </div>

        <div className="space-y-1.5 md:space-y-2.5">
          {sortedTopics.map((t, idx) => {
            const showMobile = mobileOpen
              ? idx < mobileExpandedCount
              : idx < mobileCollapsedCount;
            const showDesktop = idx < visibleDesktopCount;
            if (!showMobile && !showDesktop) return null;
            return (
              <div
                key={t.topic}
                className={`${
                  showMobile && showDesktop
                    ? 'grid'
                    : showMobile
                      ? 'grid md:hidden'
                      : 'hidden md:grid'
                } grid-cols-[54px_1fr] items-center gap-1.5 text-[10px] md:grid-cols-[112px_1fr] md:gap-3 md:text-xs`}
              >
                <span className="truncate text-right text-zinc-400">{t.topic}</span>
                <div className="h-3 overflow-hidden rounded-[3px] bg-[#151515] md:h-5 md:rounded-[4px]">
                  <div
                    className="flex h-full min-w-[18px] items-center justify-center rounded-[3px] bg-[#2563eb] px-1 font-mono-num text-[8px] font-bold text-white md:min-w-[26px] md:rounded-[4px] md:px-1.5 md:text-[11px]"
                    style={{ width: `${Math.max(12, (t.count / maxCount) * 100)}%` }}
                  >
                    {t.count}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile-only synced bottom controls: More (when expanded & overflowing) + shrink/expand arrow */}
      {topics.length > mobileCollapsedCount && (
        <div className="mt-2 flex items-center justify-end gap-1.5 md:hidden">
          {mobileOpen && hasMoreMobile && onViewAllTopics && (
            <button
              type="button"
              onClick={onViewAllTopics}
              className="inline-flex h-6 items-center gap-0.5 rounded-lg border border-white/10 bg-[#181818] px-2 text-[10px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              More
              <ChevronRight className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleMobileOpen}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Shrink cards' : 'Expand cards'}
            className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-zinc-100"
          >
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-200 ${
                mobileOpen ? 'rotate-180 text-zinc-200' : ''
              }`}
            />
          </button>
        </div>
      )}

      {/* Desktop-only toggle: More button (left of arrow when elongated & overflowing) + expand/shrink arrow */}
      {hasMore && (
        <div className="mt-3 hidden items-center justify-end gap-2 md:flex">
          {expanded && hasMoreDesktop && onViewAllTopics && (
            <button
              type="button"
              onClick={onViewAllTopics}
              className="inline-flex h-7 items-center gap-0.5 rounded-lg border border-white/10 bg-[#181818] px-2.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
            >
              More
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
          <SimpleTooltip
            content={
              expanded
                ? 'Show less'
                : hasMoreDesktop
                  ? `Show top ${desktopExpandedMax} topics`
                  : `Show all ${sortedTopics.length} topics`
            }
          >
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label={expanded ? 'Show fewer DSA topics' : 'Show more DSA topics'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  expanded ? 'rotate-180 text-zinc-200' : ''
                }`}
              />
            </button>
          </SimpleTooltip>
        </div>
      )}
    </SectionCard>
  );
}

export function DsaTopicsPage({ topics }: { topics: DsaTopicStat[] }) {
  const maxCount = Math.max(1, ...topics.map((t) => t.count));

  return (
    <section className="space-y-4">
      <div>
        <h3 className="flex items-center gap-2 text-base font-semibold text-white">
          <BarChart3 className="h-4 w-4 text-[#22c55e]" />
          All DSA Topics ({topics.length})
        </h3>
        <p className="text-xs text-zinc-500">
          Solved problem tags from LeetCode, GeeksforGeeks, and Codeforces.
        </p>
      </div>

      <SectionCard className="!p-4">
        <div className="space-y-2.5">
          {topics.map((t) => (
            <div
              key={t.topic}
              className="grid grid-cols-[120px_1fr] items-center gap-3 text-xs sm:grid-cols-[150px_1fr]"
            >
              <span className="truncate text-right text-zinc-300">{t.topic}</span>
              <div className="h-5 overflow-hidden rounded-[4px] bg-[#151515]">
                <div
                  className="flex h-full min-w-[26px] items-center justify-center rounded-[4px] bg-[#2563eb] px-1.5 font-mono-num text-[11px] font-bold text-white"
                  style={{ width: `${Math.max(12, (t.count / maxCount) * 100)}%` }}
                >
                  {t.count}
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </section>
  );
}

export function ContestRankingsCard({
  codechef,
  codeforces,
}: {
  codechef: CodeChefStats;
  codeforces: CodeforcesStats;
}) {
  return (
    <SectionCard className="flex h-full flex-col">
      <div className="mb-3 text-center">
        <h3 className="text-xs font-semibold text-zinc-100">Contest Rankings</h3>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-3">
        <div className="rounded-lg border border-white/6 bg-[#161616] p-3.5 text-center">
          <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
            CodeChef
          </p>
          <div className="mt-1.5 flex items-center justify-center gap-3">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-white/15 bg-[#222222] text-zinc-300">
              <Star className="h-3 w-3" />
            </span>
            <div>
              <p className="font-mono-num text-2xl font-bold leading-none text-white">
                {codechef.rating}
              </p>
              <p className="mt-0.5 font-mono-num text-[10px] text-zinc-500">
                (max : {codechef.maxRating})
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-white/6 bg-[#161616] p-3 text-center">
          <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
            Codeforces
          </p>
          <p className="mt-1 font-mono-num text-xl font-bold text-white">
            {codeforces.rating}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-500">
            {codeforces.rank} • (max : {codeforces.maxRating})
          </p>
        </div>
      </div>
    </SectionCard>
  );
}
