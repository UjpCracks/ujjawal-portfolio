import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Code2, Info } from 'lucide-react';
import {
  DEFAULT_HEATMAP_INTENSITY_CONFIG,
  getHeatmapIntensityLevel,
  HEATMAP_LEVEL_COLORS,
  type HeatmapLevel,
} from '../../core/config';
import { formatReadableDate, shiftDateKey } from '../../core/activity/normalize';
import { BadgeGlyph, PlatformLogo } from '../ui/PlatformLogos';
import { SimpleTooltip } from '../ui/SimpleTooltip';
import { SolvedGauge } from '../stats/SolvedGaugeCard';
import type {
  AllPlatformId,
  CodeforcesStats,
  GfgStats,
  LeetCodeStats,
  PlatformBadge,
  StreakEngineResult,
} from '../../core/types';

type GaugePlatformFilter = 'all' | 'leetcode' | 'geeksforgeeks' | 'codeforces';

const GAUGE_PLATFORM_OPTIONS: Array<{ id: GaugePlatformFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'leetcode', label: 'LeetCode' },
  { id: 'geeksforgeeks', label: 'GeeksforGeeks' },
  { id: 'codeforces', label: 'Codeforces' },
];

const FEATURED_BADGE_STORAGE_KEY = 'ujjawal_featured_badge_id';

interface PlatformRankEntry {
  platformId?: AllPlatformId;
  platform: string;
  rankLabel: string;
  detail?: string;
}

interface ContributionHeatmapProps {
  streak: StreakEngineResult;
  combinedSolved: number;
  leetcodeStats?: LeetCodeStats;
  gfgStats?: GfgStats;
  codeforcesStats?: CodeforcesStats;
  badges?: PlatformBadge[];
  totalContestsAttended?: number;
  highestRank?: PlatformRankEntry | null;
  platformRanks?: PlatformRankEntry[];
}

interface HeatmapCell {
  date: string;
  leetcode: number;
  gfg: number;
  total: number;
  level: HeatmapLevel;
}

/**
 * Top Question Dashboard + Exact Codolio-style 7-row month-grouped heatmap
 * with `Submissions | Max.Streak | Current.Streak | Current ▾` header
 * and horizontal scroll across the full year (scrolled to Aug–Dec by default).
 */
export function ContributionHeatmap({
  streak,
  combinedSolved,
  leetcodeStats,
  gfgStats,
  codeforcesStats,
  badges = [],
  totalContestsAttended = 0,
  highestRank = null,
  platformRanks = [],
}: ContributionHeatmapProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const badgeMenuRef = useRef<HTMLDivElement | null>(null);
  const rankMenuRef = useRef<HTMLDivElement | null>(null);
  const platformMenuRef = useRef<HTMLDivElement | null>(null);
  const [range, setRange] = useState<'current' | '6m' | '1y'>('current');
  const [infoHovered, setInfoHovered] = useState(false);
  const [hovered, setHovered] = useState<{
    cell: HeatmapCell;
    x: number;
    y: number;
  } | null>(null);
  const [ranksMenuOpen, setRanksMenuOpen] = useState(false);
  const [ranksMenuPinned, setRanksMenuPinned] = useState(false);
  const [badgesMenuOpen, setBadgesMenuOpen] = useState(false);
  const [badgesMenuPinned, setBadgesMenuPinned] = useState(false);
  const [platformMenuOpen, setPlatformMenuOpen] = useState(false);
  const [platformMenuPinned, setPlatformMenuPinned] = useState(false);
  const [gaugeFilter, setGaugeFilter] = useState<GaugePlatformFilter>('all');
  const [selectedBadgeId, setSelectedBadgeId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(FEATURED_BADGE_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const featuredBadge = useMemo(() => {
    if (badges.length === 0) return null;
    return badges.find((b) => b.id === selectedBadgeId) ?? badges[0];
  }, [badges, selectedBadgeId]);

  const handleSelectBadge = (badgeId: string) => {
    setSelectedBadgeId(badgeId);
    try {
      window.localStorage.setItem(FEATURED_BADGE_STORAGE_KEY, badgeId);
    } catch {
      // Ignore storage errors (e.g. private browsing)
    }
    setBadgesMenuPinned(false);
    setBadgesMenuOpen(false);
  };

  useEffect(() => {
    if (!badgesMenuOpen && !ranksMenuOpen && !platformMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBadgesMenuPinned(false);
        setBadgesMenuOpen(false);
        setRanksMenuPinned(false);
        setRanksMenuOpen(false);
        setPlatformMenuPinned(false);
        setPlatformMenuOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (badgeMenuRef.current && !badgeMenuRef.current.contains(e.target as Node)) {
        setBadgesMenuPinned(false);
        setBadgesMenuOpen(false);
      }
      if (rankMenuRef.current && !rankMenuRef.current.contains(e.target as Node)) {
        setRanksMenuPinned(false);
        setRanksMenuOpen(false);
      }
      if (platformMenuRef.current && !platformMenuRef.current.contains(e.target as Node)) {
        setPlatformMenuPinned(false);
        setPlatformMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [badgesMenuOpen, ranksMenuOpen, platformMenuOpen]);

  // Dismiss heatmap cell & info popups instantly on any scroll or touch swipe
  useEffect(() => {
    if (!hovered && !infoHovered) return;
    const dismiss = () => {
      setHovered(null);
      setInfoHovered(false);
    };
    window.addEventListener('scroll', dismiss, { capture: true, passive: true });
    window.addEventListener('touchmove', dismiss, { passive: true });
    window.addEventListener('resize', dismiss, { passive: true });
    return () => {
      window.removeEventListener('scroll', dismiss, { capture: true });
      window.removeEventListener('touchmove', dismiss);
      window.removeEventListener('resize', dismiss);
    };
  }, [hovered, infoHovered]);

  const monthBlocks = useMemo(() => {
    const endKey = streak.referenceDate;
    const lookbackDays = range === '6m' ? 182 : 364;
    const startKey = shiftDateKey(endKey, -lookbackDays);

    const blocks: Array<{ key: string; label: string; weeks: Array<Array<HeatmapCell | null>> }> = [];
    let cursor = startKey;
    let currentMonthKey = '';
    let currentLabel = '';
    let currentWeeks: Array<Array<HeatmapCell | null>> = [];
    let currentCol: Array<HeatmapCell | null> = Array(7).fill(null);

    while (cursor <= endKey) {
      const mKey = cursor.slice(0, 7);
      const dt = new Date(`${cursor}T00:00:00Z`);
      const dow = dt.getUTCDay();

      if (mKey !== currentMonthKey) {
        if (currentMonthKey) {
          if (currentCol.some(Boolean)) currentWeeks.push(currentCol);
          blocks.push({ key: currentMonthKey, label: currentLabel, weeks: currentWeeks });
        }
        currentMonthKey = mKey;
        currentLabel = new Intl.DateTimeFormat('en-US', {
          timeZone: 'UTC',
          month: 'short',
        }).format(dt);
        currentWeeks = [];
        currentCol = Array(7).fill(null);
      }

      const rec = streak.dailyActivity[cursor];
      const total = rec?.totalQualifyingSolves ?? 0;
      currentCol[dow] = {
        date: cursor,
        leetcode: rec?.leetcodeSolves ?? 0,
        gfg: rec?.gfgSolves ?? 0,
        total,
        level: getHeatmapIntensityLevel(total, DEFAULT_HEATMAP_INTENSITY_CONFIG),
      };

      if (dow === 6) {
        currentWeeks.push(currentCol);
        currentCol = Array(7).fill(null);
      }

      cursor = shiftDateKey(cursor, 1);
    }

    if (currentCol.some(Boolean)) currentWeeks.push(currentCol);
    if (currentMonthKey) blocks.push({ key: currentMonthKey, label: currentLabel, weeks: currentWeeks });

    return blocks;
  }, [streak, range]);

  // Default scroll to the latest months (Aug–Dec) just like the reference image
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [monthBlocks.length, range]);

  const lcEasy = leetcodeStats?.easy ?? 0;
  const lcMed = leetcodeStats?.medium ?? 0;
  const lcHard = leetcodeStats?.hard ?? 0;
  const gfgBasic = gfgStats?.basic ?? 0;
  const gfgEasy = gfgStats?.easy ?? 0;
  const gfgMed = gfgStats?.medium ?? 0;
  const gfgHard = gfgStats?.hard ?? 0;

  const lcEasyTotal = leetcodeStats?.easyTotal ?? 982;
  const lcMedTotal = leetcodeStats?.mediumTotal ?? 2166;
  const lcHardTotal = leetcodeStats?.hardTotal ?? 1004;
  const gfgBasicTotal = gfgStats?.basicTotal ?? 466;
  const gfgEasyTotal = gfgStats?.easyTotal ?? 1041;
  const gfgMedTotal = gfgStats?.mediumTotal ?? 1174;
  const gfgHardTotal = gfgStats?.hardTotal ?? 240;
  const cfEasy = codeforcesStats?.easy ?? 0;
  const cfMed = codeforcesStats?.medium ?? 0;
  const cfHard = codeforcesStats?.hard ?? 0;
  const cfEasyTotal = codeforcesStats?.easyTotal ?? 3203;
  const cfMedTotal = codeforcesStats?.mediumTotal ?? 2980;
  const cfHardTotal = codeforcesStats?.hardTotal ?? 5460;

  // Combined Easy / Medium / Hard solved & catalog totals (LeetCode + GFG + Codeforces)
  const combinedEasy = lcEasy + gfgEasy + gfgBasic + cfEasy;
  const combinedMed = lcMed + gfgMed + cfMed;
  const combinedHard = lcHard + gfgHard + cfHard;

  const combinedEasyTotal = lcEasyTotal + gfgEasyTotal + gfgBasicTotal + cfEasyTotal;
  const combinedMedTotal = lcMedTotal + gfgMedTotal + cfMedTotal;
  const combinedHardTotal = lcHardTotal + gfgHardTotal + cfHardTotal;
  const combinedGrandTotal = combinedEasyTotal + combinedMedTotal + combinedHardTotal;

  const gaugeView = useMemo(() => {
    if (gaugeFilter === 'leetcode') {
      const easyTotal = lcEasyTotal;
      const medTotal = lcMedTotal;
      const hardTotal = lcHardTotal;
      return {
        easy: lcEasy,
        easyTotal,
        medium: lcMed,
        mediumTotal: medTotal,
        hard: lcHard,
        hardTotal,
        totalSolved: leetcodeStats?.solved ?? lcEasy + lcMed + lcHard,
        grandTotal: easyTotal + medTotal + hardTotal,
        footerLabel: 'LeetCode',
      };
    }
    if (gaugeFilter === 'geeksforgeeks') {
      const easy = gfgEasy + gfgBasic;
      const easyTotal = gfgEasyTotal + gfgBasicTotal;
      return {
        easy,
        easyTotal,
        medium: gfgMed,
        mediumTotal: gfgMedTotal,
        hard: gfgHard,
        hardTotal: gfgHardTotal,
        totalSolved: gfgStats?.solved ?? easy + gfgMed + gfgHard,
        grandTotal: easyTotal + gfgMedTotal + gfgHardTotal,
        footerLabel: 'GeeksforGeeks',
      };
    }
    if (gaugeFilter === 'codeforces') {
      return {
        easy: cfEasy,
        easyTotal: cfEasyTotal,
        medium: cfMed,
        mediumTotal: cfMedTotal,
        hard: cfHard,
        hardTotal: cfHardTotal,
        totalSolved: codeforcesStats?.problemsSolved ?? cfEasy + cfMed + cfHard,
        grandTotal: cfEasyTotal + cfMedTotal + cfHardTotal,
        footerLabel: 'Codeforces',
      };
    }
    return {
      easy: combinedEasy,
      easyTotal: combinedEasyTotal,
      medium: combinedMed,
      mediumTotal: combinedMedTotal,
      hard: combinedHard,
      hardTotal: combinedHardTotal,
      totalSolved: combinedSolved,
      grandTotal: combinedGrandTotal,
      footerLabel: `Streak: ${streak.currentStreak}d`,
    };
  }, [
    gaugeFilter,
    lcEasy,
    lcMed,
    lcHard,
    lcEasyTotal,
    lcMedTotal,
    lcHardTotal,
    leetcodeStats?.solved,
    gfgBasic,
    gfgEasy,
    gfgMed,
    gfgHard,
    gfgBasicTotal,
    gfgEasyTotal,
    gfgMedTotal,
    gfgHardTotal,
    gfgStats?.solved,
    codeforcesStats?.problemsSolved,
    cfEasy,
    cfMed,
    cfHard,
    cfEasyTotal,
    cfMedTotal,
    cfHardTotal,
    combinedEasy,
    combinedMed,
    combinedHard,
    combinedEasyTotal,
    combinedMedTotal,
    combinedHardTotal,
    combinedSolved,
    combinedGrandTotal,
    streak.currentStreak,
  ]);

  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      {/* Separate Boxes: [Solved + Easy/Med/Hard] | [Badges] | [Contests & Highest Rank] */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-1 md:gap-3.5 lg:grid-cols-[1.45fr_0.9fr_1fr]">
        {/* Box 1: Segmented arc gauge — dashboard-only platform filter (All / LC / GFG / CF) */}
        <div className="dashboard-card relative col-span-2 flex items-center justify-center p-4 md:col-span-1">
          <div
            ref={platformMenuRef}
            className="absolute left-2.5 top-2.5 z-20"
            onMouseEnter={() => setPlatformMenuOpen(true)}
            onMouseLeave={() => {
              if (!platformMenuPinned) setPlatformMenuOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => {
                setPlatformMenuPinned((prev) => {
                  const next = !prev;
                  setPlatformMenuOpen(next);
                  return next;
                });
              }}
              aria-label="Filter stats by coding platform"
              aria-expanded={platformMenuOpen}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 md:h-7 md:w-7 ${
                platformMenuPinned || gaugeFilter !== 'all'
                  ? 'border-white/25 text-zinc-100'
                  : 'border-white/10'
              }`}
            >
              <ChevronDown
                className={`h-3 w-3 transition-transform md:h-3.5 md:w-3.5 ${
                  platformMenuOpen ? 'rotate-180 text-zinc-200' : ''
                }`}
              />
            </button>

            {platformMenuOpen && (
              <div
                role="listbox"
                aria-label="Select coding platform"
                className="absolute left-0 top-full z-40 mt-2 w-48 max-w-[calc(100vw-2.5rem)] rounded-xl border border-white/10 bg-[#1a1a1a] p-1.5 shadow-xl shadow-black/60"
              >
                <ul className="space-y-0.5">
                  {GAUGE_PLATFORM_OPTIONS.map((option) => {
                    const isSelected = gaugeFilter === option.id;
                    const solvedCount =
                      option.id === 'leetcode'
                        ? (leetcodeStats?.solved ?? lcEasy + lcMed + lcHard)
                        : option.id === 'geeksforgeeks'
                          ? (gfgStats?.solved ?? gfgEasy + gfgBasic + gfgMed + gfgHard)
                          : option.id === 'codeforces'
                            ? (codeforcesStats?.problemsSolved ?? cfEasy + cfMed + cfHard)
                            : combinedSolved;
                    return (
                      <li key={option.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setGaugeFilter(option.id);
                            setPlatformMenuPinned(false);
                            setPlatformMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                            isSelected
                              ? 'bg-white/10 font-medium text-white'
                              : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2 truncate">
                            {option.id !== 'all' && (
                              <PlatformLogo platform={option.id} className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span className="truncate">{option.label}</span>
                          </span>
                          <span
                            className={`shrink-0 font-mono-num text-[11px] ${
                              isSelected ? 'text-white' : 'text-zinc-400'
                            }`}
                          >
                            {solvedCount}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <div className="w-full">
            <SolvedGauge
              easy={gaugeView.easy}
              easyTotal={gaugeView.easyTotal}
              medium={gaugeView.medium}
              mediumTotal={gaugeView.mediumTotal}
              hard={gaugeView.hard}
              hardTotal={gaugeView.hardTotal}
              totalSolved={gaugeView.totalSolved}
              grandTotal={gaugeView.grandTotal}
              footerLabel={gaugeView.footerLabel}
            />
          </div>
        </div>

        {/* Box 2: Badges (select ONE featured badge; hover arrow expands scrollable list) */}
        <div className="dashboard-card relative flex h-full min-w-0 flex-col justify-between gap-2.5 p-3 md:gap-3 md:p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] text-zinc-400 md:text-xs">Badges</p>
              <p className="font-mono-num text-xl font-bold text-white md:text-2xl">
                {badges.length}
              </p>
            </div>

            {badges.length > 0 && (
              <div
                ref={badgeMenuRef}
                className="md:relative"
                onMouseEnter={() => setBadgesMenuOpen(true)}
                onMouseLeave={() => {
                  if (!badgesMenuPinned) setBadgesMenuOpen(false);
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setBadgesMenuPinned((prev) => {
                      const next = !prev;
                      setBadgesMenuOpen(next);
                      return next;
                    });
                  }}
                  aria-label="Browse and pick featured badge"
                  aria-expanded={badgesMenuOpen}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
                    badgesMenuPinned ? 'border-white/25 text-zinc-100' : 'border-white/10'
                  }`}
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      badgesMenuOpen ? 'rotate-180 text-zinc-200' : ''
                    }`}
                  />
                </button>

                {badgesMenuOpen && (
                  <div
                    role="listbox"
                    aria-label="All coding platform badges"
                    className="absolute left-0 top-12 z-40 w-60 max-w-[calc(100vw-2.5rem)] rounded-xl border border-white/10 bg-[#1a1a1a] p-2 shadow-xl shadow-black/60 md:left-auto md:right-0 md:top-full md:mt-2 md:max-w-none"
                  >
                    <p className="mb-1.5 px-1.5 text-[10px] font-medium text-zinc-400">
                      All Badges ({badges.length})
                    </p>

                    <ul className="max-h-52 space-y-1 overflow-y-auto pr-1">
                      {badges.map((badge) => {
                        const isSelected = featuredBadge?.id === badge.id;
                        return (
                          <li key={badge.id}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => handleSelectBadge(badge.id)}
                              className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors ${
                                isSelected
                                  ? 'bg-white/10 text-white'
                                  : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                              }`}
                            >
                              <div
                                className="flex h-8 w-7 shrink-0 items-center justify-center bg-[#242424] text-zinc-200"
                                style={{
                                  clipPath:
                                    'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                                }}
                              >
                                <BadgeGlyph badge={badge} className="h-3.5 w-3.5" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-medium">
                                  {badge.title.replace(' (Demo)', '')}
                                </p>
                                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-500 capitalize">
                                  <PlatformLogo platform={badge.platform} className="h-3 w-3 shrink-0" />
                                  <span className="truncate">
                                    {badge.platform}
                                    {badge.achievedAt ? ` • ${badge.achievedAt}` : ''}
                                  </span>
                                </p>
                              </div>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-3.5">
            <SimpleTooltip content={featuredBadge?.title ?? 'No badge selected'}>
              <div
                className="flex h-10 w-9 shrink-0 flex-col items-center justify-center bg-[#262626] text-zinc-200 md:h-16 md:w-[60px]"
                style={{
                  clipPath:
                    'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                }}
              >
                {featuredBadge ? (
                  <BadgeGlyph badge={featuredBadge} className="h-4 w-4 md:h-7 md:w-7" />
                ) : (
                  <Code2 className="h-4 w-4 text-zinc-500 md:h-6 md:w-6" />
                )}
              </div>
            </SimpleTooltip>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-zinc-100 md:text-sm" title={featuredBadge?.title}>
                {featuredBadge ? featuredBadge.title.replace(' (Demo)', '') : '—'}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-zinc-500 capitalize md:text-[11px]">
                {featuredBadge ? featuredBadge.platform : 'No badges'}
              </p>
            </div>
          </div>
        </div>

        {/* Box 3: Contests Attended & Highest Rank (hover arrow expands platform ranks) */}
        <div className="dashboard-card relative flex h-full min-w-0 flex-col justify-between gap-2.5 p-3 md:gap-3 md:p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] text-zinc-400 md:text-xs">Contests</p>
              <p className="font-mono-num text-xl font-bold text-white md:text-2xl">
                {totalContestsAttended}
              </p>
            </div>

            {platformRanks.length > 0 && (
              <div
                ref={rankMenuRef}
                className="relative"
                onMouseEnter={() => setRanksMenuOpen(true)}
                onMouseLeave={() => {
                  if (!ranksMenuPinned) setRanksMenuOpen(false);
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setRanksMenuPinned((prev) => {
                      const next = !prev;
                      setRanksMenuOpen(next);
                      return next;
                    });
                  }}
                  aria-label="View rank for each coding platform"
                  aria-expanded={ranksMenuOpen}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
                    ranksMenuPinned ? 'border-white/25 text-zinc-100' : 'border-white/10'
                  }`}
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      ranksMenuOpen ? 'rotate-180 text-zinc-200' : ''
                    }`}
                  />
                </button>

                {ranksMenuOpen && (
                  <div
                    role="listbox"
                    aria-label="All coding platform ranks"
                    className="absolute right-0 top-full z-40 mt-2 w-60 max-w-[calc(100vw-2.5rem)] rounded-xl border border-white/10 bg-[#1a1a1a] p-2 shadow-xl shadow-black/60 md:max-w-none"
                  >
                    <p className="mb-1.5 px-1.5 text-[10px] font-medium text-zinc-400">
                      Platform Ranks ({platformRanks.length})
                    </p>
                    <ul className="max-h-52 space-y-1 overflow-y-auto pr-1">
                      {platformRanks.map((entry) => {
                        const isBest = highestRank?.platform === entry.platform;
                        return (
                          <li
                            key={entry.platform}
                            role="option"
                            aria-selected={isBest}
                            className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors ${
                              isBest
                                ? 'bg-white/10 text-white'
                                : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <div
                              className="flex h-8 w-7 shrink-0 items-center justify-center bg-[#242424] text-zinc-200"
                              style={{
                                clipPath:
                                  'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                              }}
                            >
                              {entry.platformId ? (
                                <PlatformLogo
                                  platform={entry.platformId}
                                  className="h-3.5 w-3.5 shrink-0"
                                />
                              ) : (
                                <Code2 className="h-3.5 w-3.5 text-zinc-500" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium">
                                {entry.rankLabel}
                              </p>
                              <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                                {entry.platform}
                                {isBest ? ' • Best' : ''}
                              </p>
                            </div>
                            {isBest && (
                              <Check className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-3.5">
            <div
              className="flex h-10 w-9 shrink-0 items-center justify-center bg-[#262626] text-zinc-200 md:h-16 md:w-[60px]"
              style={{
                clipPath:
                  'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
              }}
            >
              {highestRank?.platformId ? (
                <PlatformLogo platform={highestRank.platformId} className="h-4 w-4 md:h-7 md:w-7" />
              ) : (
                <Code2 className="h-4 w-4 text-zinc-500 md:h-6 md:w-6" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-mono-num text-xs font-semibold text-zinc-100 md:text-sm">
                {highestRank ? highestRank.rankLabel : '—'}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-zinc-500 md:text-[11px]">
                {highestRank ? `Highest • ${highestRank.platform}` : 'No rank recorded'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* EXACT CODOLIO-STYLE MONTH-GROUPED HEATMAP */}
      <div className="dashboard-card relative min-w-0 overflow-hidden p-4">
        <div
          className="absolute right-3 top-2.5"
          onMouseEnter={() => setInfoHovered(true)}
          onMouseLeave={() => setInfoHovered(false)}
        >
          <button
            type="button"
            onFocus={() => setInfoHovered(true)}
            onBlur={() => setInfoHovered(false)}
            aria-label="Stats based on LeetCode, GFG, and Codeforces questions"
            className="text-zinc-500 transition-colors hover:text-zinc-200 focus-visible:outline-none"
          >
            <Info className="h-3.5 w-3.5" />
          </button>

          {infoHovered && (
            <div
              role="tooltip"
              className="pointer-events-none absolute right-0 top-full z-40 mt-1.5 whitespace-nowrap rounded-md border border-white/10 bg-[#181818] px-2.5 py-1.5 text-[10px] text-zinc-200"
            >
              Stats based on LeetCode, GFG, and Codeforces
            </div>
          )}
        </div>

        {/* Single-line header: Submissions | Max.Streak | Current.Streak | Current ▾ */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 pr-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-400">
            <span>
              Submissions{' '}
              <strong className="font-mono-num text-white">
                {streak.totalQualifyingSolves}
              </strong>
            </span>
            <span>
              Max.Streak{' '}
              <strong className="font-mono-num text-white">
                {streak.longestStreakDays}
              </strong>
            </span>
            <span>
              Current.Streak{' '}
              <strong className="font-mono-num text-white">
                {streak.currentStreak}
              </strong>
            </span>
          </div>

          <select
            aria-label="Heatmap date range"
            value={range}
            onChange={(e) => setRange(e.target.value as 'current' | '6m' | '1y')}
            className="rounded-lg border border-white/12 bg-[#161616] px-2.5 py-1 text-[11px] font-medium text-zinc-200 outline-none transition-colors hover:border-white/25 focus:border-[#22c55e]"
          >
            <option value="current">Current</option>
            <option value="6m">Last 6 months</option>
            <option value="1y">Last 12 months</option>
          </select>
        </div>

        {/* Month-grouped 7-row scrollable calendar grid */}
        <div
          ref={scrollRef}
          className="overflow-x-auto pb-2.5"
        >
          <div className="flex w-max items-start gap-6">
            {monthBlocks.map((block) => (
              <div key={block.key} className="flex flex-col items-center gap-2">
                <div className="flex gap-[3px]">
                  {block.weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-[3px]">
                      {week.map((cell, dIdx) =>
                        cell ? (
                          <button
                            key={cell.date}
                            type="button"
                            onMouseEnter={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setHovered({
                                cell,
                                x: rect.left + rect.width / 2,
                                y: rect.top,
                              });
                            }}
                            onMouseLeave={() => setHovered(null)}
                            onFocus={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setHovered({
                                cell,
                                x: rect.left + rect.width / 2,
                                y: rect.top,
                              });
                            }}
                            onBlur={() => setHovered(null)}
                            aria-label={`${formatReadableDate(cell.date)}: ${cell.total} solves (LC ${cell.leetcode}, GFG ${cell.gfg})`}
                            className="h-[11px] w-[11px] rounded-[2px] transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                            style={{ backgroundColor: HEATMAP_LEVEL_COLORS[cell.level] }}
                          />
                        ) : (
                          <span key={dIdx} className="h-[11px] w-[11px]" />
                        )
                      )}
                    </div>
                  ))}
                </div>
                <span className="text-[11px] text-zinc-500">{block.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Floating hover tooltip box — clamped inside viewport, zero layout shift */}
        {hovered && (() => {
          const halfW = 104;
          const clampedX = Math.min(
            Math.max(halfW + 12, hovered.x),
            (typeof window !== 'undefined' ? window.innerWidth : 1280) - halfW - 12
          );
          const showBelow = hovered.y < 68;
          return (
            <div
              role="tooltip"
              style={{
                left: clampedX,
                top: showBelow ? hovered.y + 20 : hovered.y - 10,
                transform: showBelow ? 'translate(-50%, 0%)' : 'translate(-50%, -100%)',
              }}
              className="pointer-events-none fixed z-50 whitespace-nowrap rounded-md border border-white/10 bg-[#181818] px-2.5 py-1.5 text-[10px]"
            >
              <p className="font-mono-num font-semibold text-zinc-100">
                {hovered.cell.total} {hovered.cell.total === 1 ? 'submission' : 'submissions'} •{' '}
                {formatReadableDate(hovered.cell.date)}
              </p>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
