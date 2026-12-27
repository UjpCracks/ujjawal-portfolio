import { useEffect, useMemo, useRef } from 'react';
import { Code2, Github, Linkedin, RefreshCw } from 'lucide-react';
import { getHeatmapIntensityLevel, HEATMAP_LEVEL_COLORS, type HeatmapLevel } from '../../core/config';
import { shiftDateKey } from '../../core/activity/normalize';
import { getSafeHref } from '../../core/utils/security';
import { BadgeGlyph } from '../ui/PlatformLogos';
import { SimpleTooltip } from '../ui/SimpleTooltip';
import { SolvedGauge } from '../stats/SolvedGaugeCard';
import type {
  CodeforcesStats,
  ContactInfo,
  GfgStats,
  LeetCodeStats,
  PlatformBadge,
  StreakEngineResult,
  UserProfile,
} from '../../core/types';

interface HeroSectionProps {
  profile: UserProfile;
  contact: ContactInfo;
  combinedSolved: number;
  leetcodeStats: LeetCodeStats;
  gfgStats?: GfgStats;
  codeforcesStats?: CodeforcesStats;
  badges?: PlatformBadge[];
  badgesCount?: number;
  streak: StreakEngineResult;
  isSyncing?: boolean;
  onRefreshSync?: () => void;
}

function XIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/**
 * Reference 1 Hero Section — exact single-viewport fit so UJJAWAL, green underline,
 * and GitHub/LinkedIn/X are immediately visible, with the portrait rising up to
 * overlap the navbar line cleanly on desktop.
 */
export function HeroSection({
  profile,
  contact,
  combinedSolved,
  leetcodeStats,
  gfgStats,
  codeforcesStats,
  badges = [],
  badgesCount,
  streak,
  isSyncing = false,
  onRefreshSync,
}: HeroSectionProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const featuredBadge = badges[0] ?? null;

  // Month-grouped 7-row heatmap identical to the Dashboard card below
  const monthBlocks = useMemo(() => {
    const endKey = streak.referenceDate;
    const startKey = shiftDateKey(endKey, -210);
    const blocks: Array<{
      key: string;
      label: string;
      weeks: Array<Array<{ date: string; level: HeatmapLevel } | null>>;
    }> = [];
    let cursor = startKey;
    let currentMonthKey = '';
    let currentLabel = '';
    let currentWeeks: Array<Array<{ date: string; level: HeatmapLevel } | null>> = [];
    let currentCol: Array<{ date: string; level: HeatmapLevel } | null> =
      Array(7).fill(null);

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
        level: getHeatmapIntensityLevel(total),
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
  }, [streak]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [monthBlocks.length]);

  const combinedEasy =
    leetcodeStats.easy +
    (gfgStats?.easy ?? 0) +
    (gfgStats?.basic ?? 0) +
    (codeforcesStats?.easy ?? 0);
  const combinedMed =
    leetcodeStats.medium + (gfgStats?.medium ?? 0) + (codeforcesStats?.medium ?? 0);
  const combinedHard =
    leetcodeStats.hard + (gfgStats?.hard ?? 0) + (codeforcesStats?.hard ?? 0);
  const combinedEasyTotal =
    leetcodeStats.easyTotal +
    (gfgStats?.easyTotal ?? 1041) +
    (gfgStats?.basicTotal ?? 466) +
    (codeforcesStats?.easyTotal ?? 3203);
  const combinedMedTotal =
    leetcodeStats.mediumTotal +
    (gfgStats?.mediumTotal ?? 1174) +
    (codeforcesStats?.mediumTotal ?? 2980);
  const combinedHardTotal =
    leetcodeStats.hardTotal +
    (gfgStats?.hardTotal ?? 240) +
    (codeforcesStats?.hardTotal ?? 5460);
  const combinedGrandTotal = combinedEasyTotal + combinedMedTotal + combinedHardTotal;

  return (
    <section
      id="hero"
      className="relative flex flex-col justify-between overflow-hidden bg-[#101010] md:min-h-screen md:border-b md:border-white/8 lg:h-[100dvh] lg:min-h-[600px]"
    >
      {/* Subtle radial spotlight behind the portrait + green bottom-right ambient tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_68%_at_76%_46%,rgba(255,255,255,0.09),transparent_68%),radial-gradient(ellipse_38%_34%_at_96%_82%,rgba(34,197,94,0.14),transparent_68%)]"
      />

      {/* Translucent UJJAWAL watermark behind portrait on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[2%] top-[27%] z-10 hidden select-none text-[clamp(4.2rem,9.2vw,8.2rem)] font-black leading-none tracking-[0.04em] text-white/[0.08] lg:block"
      >
        {profile.shortName}
      </div>

      {/* Desktop Portrait: positioned HIGH so top of head overlaps the navbar hairline */}
      <div className="pointer-events-none absolute bottom-0 right-[2%] top-[24px] z-[45] hidden items-end justify-end lg:flex xl:right-[4%]">
        <img
          src={profile.portraitSrc}
          alt={profile.fullName}
          className="h-full max-h-[97dvh] w-auto max-w-[48vw] object-contain object-bottom grayscale contrast-[1.06] select-none"
          draggable={false}
        />
      </div>

      {/* Main content container fitted cleanly inside 100dvh */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pb-2 pt-20 sm:px-8 md:pb-4 lg:justify-between lg:px-12 lg:pb-5 lg:pt-[72px]">
        {/* LEFT COLUMN — compacted so everything including UJJAWAL fits in one screen */}
        <div className="flex max-w-[520px] flex-col gap-3 lg:mt-8 lg:gap-3.5 xl:mt-10">
          {/* Pill Badge */}
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-[#161616]/90 px-3 py-1 text-[11px] font-medium text-zinc-200">
            <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
            <span>{profile.badgeLabel}</span>
          </div>

          {/* Main heading */}
          <h1 className="text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[2.45rem] xl:text-[2.75rem]">
            Building <span className="text-[#22c55e]">intelligent</span> solutions
            with code, data and ideas.
          </h1>

          {/* Interests */}
          <p className="text-xs font-medium tracking-wide text-zinc-400 sm:text-[13px]">
            {profile.interests.join('  •  ')}
          </p>

          {/* Separate Boxes: [Problem Solved] | [Badges] — hidden on phone only */}
          <div className="hidden w-full max-w-[520px] grid-cols-1 gap-3.5 sm:grid-cols-[1.55fr_1fr] md:grid">
            {/* Box 1: Problem Solved (LC + GFG segmented arc gauge) */}
            <div className="rounded-xl border border-white/10 bg-[#1c1c1c]/95 p-3.5">
              <SolvedGauge
                easy={combinedEasy}
                easyTotal={combinedEasyTotal}
                medium={combinedMed}
                mediumTotal={combinedMedTotal}
                hard={combinedHard}
                hardTotal={combinedHardTotal}
                totalSolved={combinedSolved}
                grandTotal={combinedGrandTotal}
                footerLabel={`Streak: ${streak.currentStreak}d`}
                easyTooltip={`Easy: ${combinedEasy}/${combinedEasyTotal} (LC: ${leetcodeStats.easy}, GFG: ${(gfgStats?.easy ?? 0) + (gfgStats?.basic ?? 0)})`}
                mediumTooltip={`Medium: ${combinedMed}/${combinedMedTotal} (LC: ${leetcodeStats.medium}, GFG: ${gfgStats?.medium ?? 0})`}
                hardTooltip={`Hard: ${combinedHard}/${combinedHardTotal} (LC: ${leetcodeStats.hard}, GFG: ${gfgStats?.hard ?? 0})`}
                compact
                surface="card"
              />
            </div>

            {/* Box 2: Badges (separate card) — hidden on phone only */}
            <div className="hidden flex-col justify-between gap-2 rounded-xl border border-white/10 bg-[#1c1c1c]/95 p-3.5 md:flex">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] text-zinc-400">Badges</p>
                  <p className="font-mono-num text-xl font-bold leading-tight text-white">
                    {badgesCount ?? badges.length}
                  </p>
                </div>

                {onRefreshSync && (
                  <SimpleTooltip content="Refresh live data">
                    <button
                      type="button"
                      onClick={onRefreshSync}
                      disabled={isSyncing}
                      aria-label="Refresh live data"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/25 hover:text-white disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
                    </button>
                  </SimpleTooltip>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <SimpleTooltip content={featuredBadge?.title ?? 'No badge yet'}>
                  <div
                    className="flex h-12 w-11 shrink-0 items-center justify-center bg-[#262626] text-zinc-200"
                    style={{
                      clipPath:
                        'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                    }}
                  >
                    {featuredBadge ? (
                      <BadgeGlyph badge={featuredBadge} className="h-5 w-5" />
                    ) : (
                      <Code2 className="h-4 w-4 text-zinc-500" />
                    )}
                  </div>
                </SimpleTooltip>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-100">
                    {featuredBadge ? featuredBadge.title.replace(' (Demo)', '') : '—'}
                  </p>
                  <p className="truncate text-[10px] text-zinc-500 capitalize">
                    {featuredBadge ? featuredBadge.platform : 'No badges'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contribution calendar — exact same width & month-grouped style as Dashboard below (hidden on phone only) */}
          <div className="relative hidden w-full max-w-[520px] min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#1c1c1c]/95 p-3.5 md:block">
            <div className="mb-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-zinc-400">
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

            <div ref={scrollRef} className="overflow-x-auto pb-1">
              <div className="flex w-max items-start gap-4">
                {monthBlocks.map((block) => (
                  <div key={block.key} className="flex flex-col items-center gap-1.5">
                    <div className="flex gap-[2.5px]">
                      {block.weeks.map((week, wIdx) => (
                        <div key={wIdx} className="flex flex-col gap-[2.5px]">
                          {week.map((cell, dIdx) =>
                            cell ? (
                              <span
                                key={cell.date}
                                className="h-[8px] w-[8px] rounded-[1.5px]"
                                style={{ backgroundColor: HEATMAP_LEVEL_COLORS[cell.level] }}
                              />
                            ) : (
                              <span key={dIdx} className="h-[8px] w-[8px]" />
                            )
                          )}
                        </div>
                      ))}
                    </div>
                    <span className="text-[9px] text-zinc-500">{block.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tablet portrait fallback (hidden on phone & desktop) */}
        <div className="relative mt-6 hidden items-end justify-center md:flex lg:hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[24%] select-none text-center text-[4rem] font-black leading-none text-white/[0.08]"
          >
            {profile.shortName}
          </div>
          <img
            src={profile.portraitSrc}
            alt={profile.fullName}
            className="relative z-10 max-h-[340px] w-auto object-contain object-bottom grayscale contrast-[1.06] select-none"
            draggable={false}
          />
        </div>

        {/* BOTTOM ROW: Selected Skills from Resume (left) & GitHub / LinkedIn / X (right) — hidden on phone only */}
        <div className="relative z-[50] hidden items-end justify-between gap-4 pt-2 md:flex">
          <div className="flex max-w-[560px] flex-wrap items-center gap-2 pb-1">
            {[
              'Python',
              'C++',
              'SQL',
              'PyTorch',
              'Scikit-learn',
              'Transformers',
              'FastAPI',
              'PostgreSQL',
            ].map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/10 bg-[#181818]/90 px-2.5 py-1 text-[11px] font-medium text-zinc-200"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4 pb-1 text-zinc-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            <a
              href={getSafeHref(contact.githubUrl)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="transition-colors hover:text-[#22c55e]"
            >
              <Github className="h-[18px] w-[18px]" />
            </a>
            <a
              href={getSafeHref(contact.linkedinUrl)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="transition-colors hover:text-[#22c55e]"
            >
              <Linkedin className="h-[18px] w-[18px]" />
            </a>
            {contact.xUrl && (
              <a
                href={getSafeHref(contact.xUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X profile"
                className="transition-colors hover:text-[#22c55e]"
              >
                <XIcon className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
