import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Calendar, Check, ChevronDown, ChevronRight, Copy, Database, Download, ExternalLink, Eye, Filter, GraduationCap, Home, Info, Pencil, RotateCcw, Search, X } from 'lucide-react';
import { getHeatmapIntensityLevel, HEATMAP_LEVEL_COLORS } from '../../core/config';
import { dateKeyToDayNumber, formatReadableDate, shiftDateKey, toTimezoneDateKey } from '../../core/activity/normalize';
import {
  buildSpreadsheetHtml,
  buildSpreadsheetTsv,
  downloadSolvedProblemsXls,
  PLATFORM_SHEET_COLORS,
  SHEET_COLUMNS,
  SHEET_FILENAME,
  type SheetRow,
} from '../../core/utils/exportSpreadsheet';
import { getSafeHref } from '../../core/utils/security';
import { PlatformLogo } from '../ui/PlatformLogos';
import { SectionCard } from '../ui/Primitives';
import { SimpleTooltip } from '../ui/SimpleTooltip';
import type {
  CodeforcesStats,
  GfgStats,
  LeetCodeStats,
  PracticeHistoryItem,
  StreakEngineResult,
} from '../../core/types';

type PlatformFilter = 'all' | 'leetcode' | 'geeksforgeeks' | 'codeforces' | 'hackerrank' | 'codechef';
type DifficultyFilter = 'all' | 'Basic' | 'Easy' | 'Medium' | 'Hard';
type VenueFilter = 'all' | 'home' | 'college';
type CategoryFilter = 'all' | 'dsa' | 'competitive' | 'languages' | 'sql';
type DatePreset = 'all' | 'today' | '7d' | '30d' | 'custom';

const SQL_TITLE_REGEX =
  /\b(sql|mysql|postgres|postgresql|database|select\s+(all|by)|revising the select|weather observation station|japanese cities|employee\s+(names|salaries)|higher than \d+ marks|revising aggregations|average population|asian population|african cities|the pads|occupations|binary tree nodes|new companies|type of triangle|population census|top earners|draw the triangle|symmetric pairs|contest leaderboard|ollivander)\b/i;

function getItemCategory(item: PracticeHistoryItem): Exclude<CategoryFilter, 'all'> {
  if (item.category) return item.category;
  if (SQL_TITLE_REGEX.test(item.title) || /\bsql\b|\bdatabase\b/i.test(item.url)) {
    return 'sql';
  }
  if (item.platform === 'codechef' || item.platform === 'codeforces') {
    return 'competitive';
  }
  if (item.platform === 'hackerrank') {
    return 'languages';
  }
  return 'dsa';
}

function toIstDateKey(isoOrDate: string | Date): string {
  try {
    return toTimezoneDateKey(isoOrDate);
  } catch {
    return '';
  }
}

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'All',
  dsa: 'DSA',
  competitive: 'Competitive',
  languages: 'Languages',
  sql: 'SQL',
};

const PLATFORM_LABELS: Record<PracticeHistoryItem['platform'], string> = {
  leetcode: 'LeetCode',
  geeksforgeeks: 'GeeksforGeeks',
  codeforces: 'Codeforces',
  hackerrank: 'HackerRank',
  codechef: 'CodeChef',
};

const DIFFICULTY_STYLES: Record<NonNullable<PracticeHistoryItem['difficulty']>, string> = {
  Basic: 'text-zinc-400',
  Easy: 'text-[#2dd4bf]',
  Medium: 'text-[#f5b301]',
  Hard: 'text-[#ef4444]',
};

function formatProblemTitle(raw: string): { name: string; code: string | null } {
  const match = raw.trim().match(/^([A-Za-z0-9]+)\.\s+(.+)$/);
  if (match) {
    return { code: match[1], name: match[2].trim() };
  }
  return { code: null, name: raw.trim() };
}

function formatIstDateTime(iso: string): { date: string; time: string } {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return { date: iso, time: '' };
  const date = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(dt);
  const time = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(dt);
  return { date, time };
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

function SplitRingGauge({
  easy,
  easyTotal,
  medium,
  mediumTotal,
  hard,
  hardTotal,
  totalSolved,
}: {
  easy: number;
  easyTotal: number;
  medium: number;
  mediumTotal: number;
  hard: number;
  hardTotal: number;
  totalSolved: number;
}) {
  const [hovered, setHovered] = useState<'easy' | 'medium' | 'hard' | null>(null);
  const size = 148;
  const cx = size / 2;
  const cy = size / 2;
  const r = 60;
  const strokeW = 7;
  const gap = 10;
  const usable = 360 - gap * 3;
  const grandTotal = easyTotal + mediumTotal + hardTotal;
  const sum = Math.max(1, grandTotal);

  const segDefs = [
    { key: 'easy' as const, label: 'Easy', solved: easy, total: easyTotal, track: '#15472b', active: '#22c55e', text: 'text-[#22c55e]' },
    { key: 'medium' as const, label: 'Med.', solved: medium, total: mediumTotal, track: '#59471b', active: '#f5b301', text: 'text-[#f5b301]' },
    { key: 'hard' as const, label: 'Hard', solved: hard, total: hardTotal, track: '#5c2329', active: '#ef4444', text: 'text-[#ef4444]' },
  ];

  const minSpan = 22;
  const rawSpans = segDefs.map((s) => Math.max(minSpan, (Math.max(0, s.total) / sum) * usable));
  const rawSum = rawSpans.reduce((a, b) => a + b, 0);
  let cursor = 5;
  const segments = segDefs.map((s, idx) => {
    const span = (rawSpans[idx] / rawSum) * usable;
    const startAngle = cursor;
    const endAngle = startAngle + span;
    cursor = endAngle + gap;
    const frac = s.total > 0 ? Math.min(1, s.solved / s.total) : 0;
    const fillEnd = s.solved > 0 ? startAngle + Math.max(2, span * frac) : null;
    return { ...s, startAngle, endAngle, fillEnd };
  });

  const activeSeg = hovered ? segments.find((s) => s.key === hovered) : null;
  const centerSolved = activeSeg ? activeSeg.solved : totalSolved;
  const centerTotal = activeSeg ? activeSeg.total : grandTotal;

  return (
    <div className="relative flex h-[86px] w-[86px] shrink-0 items-center justify-center md:h-[148px] md:w-[148px]">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full overflow-visible">
        {segments.map((seg) => {
          const isActive = hovered === seg.key;
          return (
            <g
              key={seg.key}
              className="cursor-pointer transition-opacity duration-200"
              style={{ opacity: hovered && !isActive ? 0.25 : 1 }}
              onMouseEnter={() => setHovered(seg.key)}
              onMouseLeave={() => setHovered(null)}
            >
              <path
                d={describeArc(cx, cy, r, seg.startAngle, seg.endAngle)}
                fill="none"
                stroke="transparent"
                strokeWidth={16}
              />
              <path
                d={describeArc(cx, cy, r, seg.startAngle, seg.endAngle)}
                fill="none"
                stroke={seg.track}
                strokeWidth={isActive ? strokeW + 2 : strokeW}
                strokeLinecap="round"
                className="transition-all duration-200"
              />
              {seg.fillEnd !== null && (
                <path
                  d={describeArc(cx, cy, r, seg.startAngle, seg.fillEnd)}
                  fill="none"
                  stroke={seg.active}
                  strokeWidth={isActive ? strokeW + 2 : strokeW}
                  strokeLinecap="round"
                  className="transition-all duration-200"
                />
              )}
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="flex items-baseline font-mono-num leading-none">
          <span className="text-base font-bold text-white md:text-[1.85rem]">{centerSolved}</span>
          <span className="ml-0.5 text-[8px] font-medium text-zinc-400 md:text-xs">
            /{centerTotal.toLocaleString()}
          </span>
        </div>
        <span
          className={`mt-0.5 inline-flex items-center gap-0.5 text-[9px] font-medium md:mt-1.5 md:gap-1 md:text-xs ${
            activeSeg ? activeSeg.text : 'text-zinc-300'
          }`}
        >
          {activeSeg ? (
            <>
              {activeSeg.label} •{' '}
              {activeSeg.total > 0 ? ((activeSeg.solved / activeSeg.total) * 100).toFixed(1) : '0.0'}%
            </>
          ) : (
            <>
              <Check className="h-2.5 w-2.5 text-[#22c55e] md:h-3.5 md:w-3.5" strokeWidth={2.7} aria-hidden="true" />
              Solved
            </>
          )}
        </span>
      </div>
    </div>
  );
}

const MAX_INLINE_TOPICS = 2;

function ProblemTopicPills({ topics }: { topics?: string[] }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', close, { capture: true, passive: true });
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', close, { capture: true });
    };
  }, [open]);

  if (!topics || topics.length === 0) return null;

  const visible = topics.slice(0, MAX_INLINE_TOPICS);
  const hidden = topics.slice(MAX_INLINE_TOPICS);

  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {visible.map((topic) => (
        <span
          key={topic}
          className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium leading-none text-zinc-300"
        >
          {topic}
        </span>
      ))}
      {hidden.length > 0 && (
        <span ref={wrapRef} className="relative inline-flex">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((prev) => !prev);
            }}
            aria-expanded={open}
            aria-label={`Show ${hidden.length} more topics`}
            className="inline-flex items-center gap-0.5 rounded-full border border-white/12 bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-medium leading-none text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            +{hidden.length}
            <ChevronDown
              className={`h-2.5 w-2.5 transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          {open && (
            <div
              role="menu"
              aria-label="More topics"
              className="absolute left-0 top-full z-40 mt-1.5 flex w-max max-w-[240px] flex-wrap gap-1 rounded-xl border border-white/12 bg-[#181818] p-2 shadow-xl shadow-black/70"
            >
              {hidden.map((topic) => (
                <span
                  key={topic}
                  className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium leading-none text-zinc-300"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
        </span>
      )}
    </span>
  );
}

const VENUE_PILL_CUTOFF_MS = Date.parse('2026-12-30T19:09:00Z');
const VENUE_PILL_WINDOW_MS = 24 * 60 * 60 * 1000;

function isWithinVenuePillWindow(submittedAt: string): boolean {
  const ms = Date.parse(submittedAt);
  if (Number.isNaN(ms)) return false;
  return ms >= VENUE_PILL_CUTOFF_MS && Date.now() - ms <= VENUE_PILL_WINDOW_MS;
}

export function PracticeHistoryPage({
  items,
  streak,
  leetcode,
  gfg,
  codeforces,
  isOwner = false,
  venueOverrides,
  onSetVenue,
  sheetDateOverrides,
  onSetSheetDate,
}: {
  items: PracticeHistoryItem[];
  streak: StreakEngineResult;
  leetcode?: LeetCodeStats;
  gfg?: GfgStats;
  codeforces?: CodeforcesStats;
  isOwner?: boolean;
  venueOverrides?: Record<string, 'home' | 'college'>;
  onSetVenue?: (id: string, venue: 'home' | 'college') => void;
  sheetDateOverrides?: Record<string, string>;
  onSetSheetDate?: (id: string, dateKey: string | null) => void;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const filterRef = useRef<HTMLDivElement | null>(null);
  const venueMenuRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState<{
    date: string;
    total: number;
    x: number;
    y: number;
  } | null>(null);
  const [venueMenu, setVenueMenu] = useState<{
    id: string;
    current: 'home' | 'college';
    x: number;
    y: number;
  } | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [sheetsGuideOpen, setSheetsGuideOpen] = useState(false);
  const [copiedSheet, setCopiedSheet] = useState(false);
  const [editingDateRowId, setEditingDateRowId] = useState<string | null>(null);
  const [editingDateValue, setEditingDateValue] = useState('');
  const [platformFilters, setPlatformFilters] = useState<Array<Exclude<PlatformFilter, 'all'>>>([]);
  const [categoryFilters, setCategoryFilters] = useState<Array<Exclude<CategoryFilter, 'all'>>>([]);
  const [difficultyFilters, setDifficultyFilters] = useState<Array<Exclude<DifficultyFilter, 'all'>>>([]);
  const [venueFilters, setVenueFilters] = useState<Array<Exclude<VenueFilter, 'all'>>>([]);
  const [statusFilters, setStatusFilters] = useState<Array<'accepted' | 'failed'>>([]);
  const [topicFilters, setTopicFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const toggleItem = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((x) => x !== value) : [...list, value];

  const resetAllFilters = () => {
    setPlatformFilters([]);
    setCategoryFilters([]);
    setDifficultyFilters([]);
    setVenueFilters([]);
    setStatusFilters([]);
    setTopicFilters([]);
    setSearchQuery('');
    setDatePreset('all');
    setDateFrom('');
    setDateTo('');
  };

  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [filterOpen]);

  const monthBlocks = useMemo(() => {
    const endKey = streak.referenceDate;
    const startKey = shiftDateKey(endKey, -364);
    const blocks: Array<{
      key: string;
      label: string;
      weeks: Array<Array<{ date: string; total: number; level: ReturnType<typeof getHeatmapIntensityLevel> } | null>>;
    }> = [];
    let cursor = startKey;
    let currentMonthKey = '';
    let currentLabel = '';
    let currentWeeks: Array<Array<{ date: string; total: number; level: ReturnType<typeof getHeatmapIntensityLevel> } | null>> = [];
    let currentCol: Array<{ date: string; total: number; level: ReturnType<typeof getHeatmapIntensityLevel> } | null> =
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

      const total = streak.dailyActivity[cursor]?.totalQualifyingSolves ?? 0;
      currentCol[dow] = {
        date: cursor,
        total,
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

  const annualTotal = useMemo(
    () =>
      Object.values(streak.dailyActivity).reduce(
        (sum, rec) => sum + (rec?.totalQualifyingSolves ?? 0),
        0
      ),
    [streak.dailyActivity]
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [monthBlocks.length]);

  useEffect(() => {
    if (!venueMenu) return;
    const close = () => setVenueMenu(null);
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (venueMenuRef.current && !venueMenuRef.current.contains(e.target as Node)) {
        setVenueMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVenueMenu(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', close, { capture: true, passive: true });
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', close, { capture: true });
    };
  }, [venueMenu]);

  const resolveVenue = (item: PracticeHistoryItem): 'home' | 'college' =>
    venueOverrides?.[item.id] ?? (item.venue === 'college' ? 'college' : 'home');

  const openVenueContextMenu = (
    e: React.MouseEvent,
    item: PracticeHistoryItem,
    current: 'home' | 'college'
  ) => {
    if (!isOwner || !onSetVenue) return;
    e.preventDefault();
    const menuW = 168;
    const menuH = 44;
    const x = Math.min(e.clientX, Math.max(8, window.innerWidth - menuW - 8));
    const y = Math.min(e.clientY, Math.max(8, window.innerHeight - menuH - 8));
    setVenueMenu({ id: item.id, current, x, y });
  };

  useEffect(() => {
    if (!hovered) return;
    const dismiss = () => setHovered(null);
    window.addEventListener('scroll', dismiss, { capture: true, passive: true });
    window.addEventListener('touchmove', dismiss, { passive: true });
    return () => {
      window.removeEventListener('scroll', dismiss, { capture: true });
      window.removeEventListener('touchmove', dismiss);
    };
  }, [hovered]);

  const effectiveItems = useMemo(
    () =>
      items.map((item) => {
        const overrideKey = sheetDateOverrides?.[item.id];
        if (overrideKey && /^\d{4}-\d{2}-\d{2}$/.test(overrideKey)) {
          return {
            ...item,
            submittedAt: `${overrideKey}T12:00:00+05:30`,
            timeUnknown: true,
          };
        }
        return item;
      }),
    [items, sheetDateOverrides]
  );

  const filtered = useMemo(() => {
    const todayKey = toIstDateKey(new Date());
    const todayDay = dateKeyToDayNumber(todayKey);
    const minPresetDay =
      datePreset === 'today'
        ? todayDay
        : datePreset === '7d'
          ? dateKeyToDayNumber(shiftDateKey(todayKey, -6))
          : datePreset === '30d'
            ? dateKeyToDayNumber(shiftDateKey(todayKey, -29))
            : null;

    const hasFrom = Boolean(dateFrom);
    const hasTo = Boolean(dateTo);
    const singleSelectedDate =
      hasFrom && !hasTo ? dateFrom : !hasFrom && hasTo ? dateTo : null;
    const rangeStartDay =
      hasFrom && hasTo
        ? Math.min(dateKeyToDayNumber(dateFrom), dateKeyToDayNumber(dateTo))
        : null;
    const rangeEndDay =
      hasFrom && hasTo
        ? Math.max(dateKeyToDayNumber(dateFrom), dateKeyToDayNumber(dateTo))
        : null;

    return effectiveItems
      .filter((item) => {
        const cat = getItemCategory(item);
        // Selecting "All" (none selected) intentionally excludes SQL / Database problems.
        if (categoryFilters.length === 0) return cat !== 'sql';
        return categoryFilters.includes(cat);
      })
      .filter((item) =>
        platformFilters.length === 0 ? true : platformFilters.includes(item.platform)
      )
      .filter((item) =>
        difficultyFilters.length === 0
          ? true
          : item.difficulty !== undefined && difficultyFilters.includes(item.difficulty)
      )
      .filter((item) => {
        if (venueFilters.length === 0) return true;
        const venue = venueOverrides?.[item.id] ?? (item.venue === 'college' ? 'college' : 'home');
        return venueFilters.includes(venue);
      })
      .filter((item) => {
        if (statusFilters.length === 0) return true;
        const bucket = item.status === 'Accepted' ? 'accepted' : 'failed';
        return statusFilters.includes(bucket);
      })
      .filter((item) => {
        if (topicFilters.length === 0) return true;
        return (
          Array.isArray(item.topics) &&
          item.topics.some((t) => topicFilters.includes(t.trim()))
        );
      })
      .filter((item) => {
        const rawQ = searchQuery.trim().toLowerCase();
        if (!rawQ) return true;
        const cleanQ = rawQ.replace(/^[#(\s]+|[)\s]+$/g, '').replace(/\s+/g, ' ');
        if (!cleanQ) return true;
        const { name, code } = formatProblemTitle(item.title);
        const nameLower = name.toLowerCase();
        const codeLower = (code ?? '').toLowerCase();
        const displayLower = code ? `${nameLower} (${codeLower})` : nameLower;
        const inTitle =
          item.title.toLowerCase().includes(cleanQ) ||
          nameLower.includes(cleanQ) ||
          displayLower.includes(cleanQ);
        const inCode = codeLower !== '' && codeLower.includes(cleanQ);
        const inUrl = (item.url || '').toLowerCase().includes(cleanQ);
        const inPlatform = PLATFORM_LABELS[item.platform].toLowerCase().includes(cleanQ);
        const inTopics =
          Array.isArray(item.topics) &&
          item.topics.some((t) => t.toLowerCase().includes(cleanQ));
        return inTitle || inCode || inUrl || inPlatform || inTopics;
      })
      .filter((item) => {
        const itemDate = toIstDateKey(item.submittedAt);
        if (!itemDate) return datePreset === 'all' && !hasFrom && !hasTo;
        if (datePreset === 'custom') {
          if (singleSelectedDate) return itemDate === singleSelectedDate;
          if (rangeStartDay !== null && rangeEndDay !== null) {
            const itemDay = dateKeyToDayNumber(itemDate);
            return itemDay >= rangeStartDay && itemDay <= rangeEndDay;
          }
          return true;
        }
        if (minPresetDay !== null) {
          const itemDay = dateKeyToDayNumber(itemDate);
          return itemDay >= minPresetDay && itemDay <= todayDay;
        }
        return true;
      })
      .sort((a, b) => {
        const diff = new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
        return sortDir === 'desc' ? diff : -diff;
      });
  }, [effectiveItems, categoryFilters, platformFilters, difficultyFilters, venueFilters, statusFilters, topicFilters, searchQuery, venueOverrides, datePreset, dateFrom, dateTo, sortDir]);

  const availableTopics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      if (!Array.isArray(item.topics)) continue;
      for (const raw of item.topics) {
        const t = raw.trim();
        if (!t) continue;
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [items]);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [previewOpen]);

  const sqlCount = useMemo(
    () => items.filter((item) => getItemCategory(item) === 'sql').length,
    [items]
  );

  const sheetRows = useMemo<SheetRow[]>(
    () =>
      filtered
        .filter((item) => item.status === 'Accepted')
        .map((item, idx) => {
          const { name, code } = formatProblemTitle(item.title);
          const { date, time } = formatIstDateTime(item.submittedAt);
          const venue = venueOverrides?.[item.id] ?? (item.venue === 'college' ? 'college' : 'home');
          const cat = getItemCategory(item);

          // For College problems in the spreadsheet ONLY: map Tuesday -> Monday, Thursday -> Wednesday, date only.
          // If the Owner saved a manual date override for this row, always use that.
          const istKey = toIstDateKey(item.submittedAt);
          const manualDateKey = sheetDateOverrides?.[item.id];
          let resolvedDateKey = istKey;
          let sheetDateTime = !item.timeUnknown && time ? `${date}, ${time} IST` : date;
          if (manualDateKey && /^\d{4}-\d{2}-\d{2}$/.test(manualDateKey)) {
            resolvedDateKey = manualDateKey;
            sheetDateTime = formatReadableDate(manualDateKey);
          } else if (venue === 'college') {
            if (istKey) {
              const [y, m, d] = istKey.split('-').map(Number);
              const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
              resolvedDateKey = dow === 2 || dow === 4 ? shiftDateKey(istKey, -1) : istKey;
              sheetDateTime = formatReadableDate(resolvedDateKey);
            } else {
              sheetDateTime = date;
            }
          }

          return {
            id: item.id,
            dateKey: resolvedDateKey,
            index: idx + 1,
            title: code ? `${name} (${code})` : name,
            category: CATEGORY_LABELS[cat],
            difficulty: item.difficulty ?? '-',
            topics: item.topics && item.topics.length > 0 ? item.topics.join(', ') : '-',
            venue: venue === 'college' ? 'College' : 'Home',
            platform: item.platform,
            platformLabel: PLATFORM_LABELS[item.platform],
            dateTimeIst: sheetDateTime,
            result: item.status,
            url: getSafeHref(item.url),
          };
        }),
    [filtered, venueOverrides, sheetDateOverrides]
  );

  const copyRichTableForSheets = async (): Promise<boolean> => {
    const html = buildSpreadsheetHtml(sheetRows);
    const tsv = buildSpreadsheetTsv(sheetRows);
    // Prefer ClipboardItem with text/html so Google Sheets pastes colors, header, alignment & links
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([tsv], { type: 'text/plain' }),
          }),
        ]);
        return true;
      } catch {
        // Fall back to plain text below if rich write is blocked
      }
    }
    try {
      await navigator.clipboard.writeText(tsv);
      return true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = tsv;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch {
        return false;
      }
    }
  };

  const handleCopyForSheets = async () => {
    const ok = await copyRichTableForSheets();
    if (ok) {
      setCopiedSheet(true);
      setTimeout(() => setCopiedSheet(false), 2600);
    }
  };

  const handleConfirmOpenSheets = async () => {
    await copyRichTableForSheets();
    setCopiedSheet(true);
    setTimeout(() => setCopiedSheet(false), 2600);
    setSheetsGuideOpen(false);
    window.open('https://sheets.new', '_blank', 'noopener,noreferrer');
  };

  const activeFiltersCount =
    platformFilters.length +
    categoryFilters.length +
    difficultyFilters.length +
    venueFilters.length +
    statusFilters.length +
    topicFilters.length +
    (datePreset !== 'all' && (datePreset !== 'custom' || dateFrom || dateTo) ? 1 : 0);

  const ringStats = useMemo(() => {
    const lcE = leetcode?.easy ?? 0;
    const lcM = leetcode?.medium ?? 0;
    const lcH = leetcode?.hard ?? 0;
    const lcET = leetcode?.easyTotal ?? 983;
    const lcMT = leetcode?.mediumTotal ?? 2168;
    const lcHT = leetcode?.hardTotal ?? 1005;
    const lcSolved = leetcode?.solved ?? lcE + lcM + lcH;
    const gfgE = (gfg?.easy ?? 0) + (gfg?.basic ?? 0);
    const gfgM = gfg?.medium ?? 0;
    const gfgH = gfg?.hard ?? 0;
    const gfgET = (gfg?.easyTotal ?? 1041) + (gfg?.basicTotal ?? 466);
    const gfgMT = gfg?.mediumTotal ?? 1174;
    const gfgHT = gfg?.hardTotal ?? 240;
    const gfgSolved = gfg?.solved ?? gfgE + gfgM + gfgH;
    const cfE = codeforces?.easy ?? 0;
    const cfM = codeforces?.medium ?? 0;
    const cfH = codeforces?.hard ?? 0;
    const cfET = codeforces?.easyTotal ?? 3203;
    const cfMT = codeforces?.mediumTotal ?? 2980;
    const cfHT = codeforces?.hardTotal ?? 5460;
    const cfSolved = codeforces?.problemsSolved ?? cfE + cfM + cfH;

    const selectedQualifying = platformFilters.filter(
      (p) => p === 'leetcode' || p === 'geeksforgeeks' || p === 'codeforces'
    );
    const useAll = selectedQualifying.length === 0;
    const incLc = useAll || selectedQualifying.includes('leetcode');
    const incGfg = useAll || selectedQualifying.includes('geeksforgeeks');
    const incCf = useAll || selectedQualifying.includes('codeforces');

    return {
      easy: (incLc ? lcE : 0) + (incGfg ? gfgE : 0) + (incCf ? cfE : 0),
      easyTotal: (incLc ? lcET : 0) + (incGfg ? gfgET : 0) + (incCf ? cfET : 0),
      medium: (incLc ? lcM : 0) + (incGfg ? gfgM : 0) + (incCf ? cfM : 0),
      mediumTotal: (incLc ? lcMT : 0) + (incGfg ? gfgMT : 0) + (incCf ? cfMT : 0),
      hard: (incLc ? lcH : 0) + (incGfg ? gfgH : 0) + (incCf ? cfH : 0),
      hardTotal: (incLc ? lcHT : 0) + (incGfg ? gfgHT : 0) + (incCf ? cfHT : 0),
      totalSolved: (incLc ? lcSolved : 0) + (incGfg ? gfgSolved : 0) + (incCf ? cfSolved : 0),
    };
  }, [platformFilters, leetcode, gfg, codeforces]);

  return (
    <section className="space-y-5">
      {/* Split Overview Card: Heatmap (left) | Full-circle Difficulty Ring (right) */}
      <SectionCard className="!p-3 md:!p-5">
        <div className="flex flex-row items-center gap-2.5 md:gap-6">
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-[11px] text-zinc-400 md:mb-0 md:text-sm">
              <span className="font-mono-num text-sm font-bold text-white md:text-xl">{annualTotal}</span>{' '}
              submissions in the past year
            </p>
            <div className="mt-1 mb-3.5 hidden flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-400 md:flex">
              <span>
                Total active days:{' '}
                <strong className="font-mono-num font-semibold text-zinc-100">
                  {streak.totalActiveDays}
                </strong>
              </span>
              <span className="text-white/15">|</span>
              <span>
                All-time max streak:{' '}
                <strong className="font-mono-num font-semibold text-zinc-100">
                  {streak.longestStreakDays}
                </strong>
              </span>
            </div>

            <div ref={scrollRef} className="overflow-x-auto pb-0.5 md:pb-1.5">
              <div className="flex w-max items-start gap-2.5 md:gap-6">
                {monthBlocks.map((block, mIdx) => (
                  <div
                    key={block.key}
                    className={`${
                      mIdx < monthBlocks.length - 6 ? 'hidden md:flex' : 'flex'
                    } flex-col items-center gap-1 md:gap-2`}
                  >
                    <div className="flex gap-[2px] md:gap-[3px]">
                      {block.weeks.map((week, wIdx) => (
                        <div key={wIdx} className="flex flex-col gap-[2px] md:gap-[3px]">
                          {week.map((cell, dIdx) =>
                            cell ? (
                              <button
                                key={cell.date}
                                type="button"
                                onMouseEnter={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  setHovered({
                                    date: cell.date,
                                    total: cell.total,
                                    x: rect.left + rect.width / 2,
                                    y: rect.top,
                                  });
                                }}
                                onMouseLeave={() => setHovered(null)}
                                onFocus={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  setHovered({
                                    date: cell.date,
                                    total: cell.total,
                                    x: rect.left + rect.width / 2,
                                    y: rect.top,
                                  });
                                }}
                                onBlur={() => setHovered(null)}
                                aria-label={`${formatReadableDate(cell.date)}: ${cell.total} submissions`}
                                className="h-[8px] w-[8px] rounded-[1.5px] transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white md:h-[11px] md:w-[11px] md:rounded-[2px]"
                                style={{ backgroundColor: HEATMAP_LEVEL_COLORS[cell.level] }}
                              />
                            ) : (
                              <span key={dIdx} className="h-[8px] w-[8px] md:h-[11px] md:w-[11px]" />
                            )
                          )}
                        </div>
                      ))}
                    </div>
                    <span className="text-[9px] text-zinc-500 md:text-[11px]">{block.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-center border-l border-white/8 pl-2.5 md:pl-6">
            <SplitRingGauge {...ringStats} />
          </div>
        </div>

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
                {hovered.total} {hovered.total === 1 ? 'submission' : 'submissions'} •{' '}
                {formatReadableDate(hovered.date)}
              </p>
            </div>
          );
        })()}
      </SectionCard>

      <div className="space-y-2.5 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:space-y-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="whitespace-nowrap text-[17px] font-semibold tracking-tight text-white sm:text-lg">
              Practice History
            </h3>
            <span className="hidden sm:inline-flex">
              <SimpleTooltip
                content={
                  categoryFilters.length === 1 && categoryFilters[0] === 'sql'
                    ? `Showing ${filtered.length} SQL / Database ${filtered.length === 1 ? 'problem' : 'problems'}.`
                    : `Showing ${filtered.length} ${filtered.length === 1 ? 'problem' : 'problems'} across LeetCode, GeeksforGeeks, Codeforces, HackerRank, and CodeChef${categoryFilters.length === 0 && sqlCount > 0 ? ` (excludes ${sqlCount} SQL)` : ''}.`
                }
              >
                <span
                  aria-label={`Showing ${filtered.length} problems`}
                  className="inline-flex text-zinc-500 transition-colors hover:text-zinc-300"
                >
                  <Info className="h-3.5 w-3.5" />
                </span>
              </SimpleTooltip>
            </span>
          </div>

          {/* Mobile-only right controls on the same row as Practice History */}
          <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
            <div
              role="group"
              aria-label="Spreadsheet actions"
              className="inline-flex items-center overflow-hidden rounded-full border border-white/12 bg-[#181818]"
            >
              <button
                type="button"
                disabled={sheetRows.length === 0}
                onClick={() => downloadSolvedProblemsXls(sheetRows)}
                aria-label={`Download ${SHEET_FILENAME}`}
                className="inline-flex items-center justify-center px-2.5 py-1.5 text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
              <span className="h-3.5 w-px bg-white/12" aria-hidden="true" />
              <button
                type="button"
                disabled={sheetRows.length === 0}
                onClick={() => setPreviewOpen(true)}
                aria-label="Preview spreadsheet"
                className="inline-flex items-center justify-center px-2.5 py-1.5 text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-expanded={filterOpen}
              aria-haspopup="dialog"
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                filterOpen || activeFiltersCount > 0
                  ? 'border-[#22c55e]/45 bg-[#22c55e]/12 text-white'
                  : 'border-white/12 bg-[#181818] text-zinc-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              Filter
              {activeFiltersCount > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#22c55e] px-1 font-mono-num text-[10px] font-bold text-black">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
          <div className="relative flex w-full items-center sm:w-[210px] md:w-[240px]">
            <Search
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problems..."
              aria-label="Search problems"
              className="w-full rounded-full border border-white/12 bg-[#181818] py-1.5 pl-8 pr-7 text-xs text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#22c55e]/50 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 inline-flex h-4 w-4 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/10 hover:text-zinc-200"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Spreadsheet actions"
            className="hidden items-center overflow-hidden rounded-full border border-white/12 bg-[#181818] sm:inline-flex"
          >
            <SimpleTooltip content={`Download ${SHEET_FILENAME} (${filtered.length})`}>
              <button
                type="button"
                disabled={sheetRows.length === 0}
                onClick={() => downloadSolvedProblemsXls(sheetRows)}
                aria-label={`Download ${SHEET_FILENAME}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Sheet</span>
              </button>
            </SimpleTooltip>
            <span className="h-3.5 w-px bg-white/12" aria-hidden="true" />
            <SimpleTooltip content="Preview spreadsheet">
              <button
                type="button"
                disabled={sheetRows.length === 0}
                onClick={() => setPreviewOpen(true)}
                aria-label="Preview spreadsheet"
                className="inline-flex items-center justify-center px-2.5 py-1.5 text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            </SimpleTooltip>
          </div>

          <div ref={filterRef} className="relative">
          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            aria-expanded={filterOpen}
            aria-haspopup="dialog"
            className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:inline-flex ${
              filterOpen || activeFiltersCount > 0
                ? 'border-[#22c55e]/45 bg-[#22c55e]/12 text-white'
                : 'border-white/12 bg-[#181818] text-zinc-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            Filter
            {activeFiltersCount > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#22c55e] px-1 font-mono-num text-[10px] font-bold text-black">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {filterOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={() => setFilterOpen(false)}
                className="fixed inset-0 z-40 bg-black/55 sm:hidden"
              />
              <div
                role="dialog"
                aria-label="Practice history filters"
                className="fixed inset-x-3 top-20 z-50 mx-auto flex max-h-[82vh] w-auto max-w-[420px] flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#141414] shadow-2xl shadow-black/70 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:z-40 sm:mx-0 sm:mt-2 sm:block sm:max-h-none sm:w-[580px] sm:max-w-none lg:w-[640px]"
              >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
                <span className="text-xs font-semibold text-white">Filter Problems</span>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  disabled={activeFiltersCount === 0}
                  className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors ${
                    activeFiltersCount > 0
                      ? 'text-zinc-300 hover:text-white'
                      : 'cursor-default text-zinc-600'
                  }`}
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3 sm:overflow-visible">
                {/* Row 1: Category | Venue */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.4fr_0.9fr]">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                        Category
                      </span>
                      <span className="text-[10px] text-zinc-500">All excludes SQL</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'dsa', 'competitive', 'languages', 'sql'] as CategoryFilter[]).map((c) => {
                        const active =
                          c === 'all' ? categoryFilters.length === 0 : categoryFilters.includes(c);
                        const isSql = c === 'sql';
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() =>
                              c === 'all'
                                ? setCategoryFilters([])
                                : setCategoryFilters((prev) => toggleItem(prev, c))
                            }
                            aria-pressed={active}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              active
                                ? isSql
                                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                                  : 'border-[#22c55e]/50 bg-[#22c55e]/15 text-white'
                                : 'border-white/[0.08] bg-[#1b1b1b] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                            }`}
                          >
                            {isSql && <Database className="h-3 w-3 shrink-0 text-sky-400" />}
                            {CATEGORY_LABELS[c]}
                            {isSql && sqlCount > 0 && (
                              <span className="font-mono-num text-[10px] text-zinc-500">
                                {sqlCount}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-white/[0.06] pt-2.5 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                    <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Venue
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'home', 'college'] as VenueFilter[]).map((v) => {
                        const active =
                          v === 'all' ? venueFilters.length === 0 : venueFilters.includes(v);
                        return (
                          <button
                            key={v}
                            type="button"
                            onClick={() =>
                              v === 'all'
                                ? setVenueFilters([])
                                : setVenueFilters((prev) => toggleItem(prev, v))
                            }
                            aria-pressed={active}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              active
                                ? 'border-[#22c55e]/50 bg-[#22c55e]/15 text-white'
                                : 'border-white/[0.08] bg-[#1b1b1b] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                            }`}
                          >
                            {v === 'home' && <Home className="h-3 w-3 shrink-0" />}
                            {v === 'college' && (
                              <GraduationCap className="h-3 w-3 shrink-0 text-[#22c55e]" />
                            )}
                            {v === 'all' ? 'All' : v === 'home' ? 'Home' : 'College'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Result filter (Accepted / Rejected & Failed) */}
                <div className="border-t border-white/[0.06] pt-2.5">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Result
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'accepted', label: 'Accepted' },
                        { id: 'failed', label: 'Rejected / Failed' },
                      ] as const
                    ).map((opt) => {
                      const active =
                        opt.id === 'all'
                          ? statusFilters.length === 0
                          : statusFilters.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            opt.id === 'all'
                              ? setStatusFilters([])
                              : setStatusFilters((prev) => toggleItem(prev, opt.id))
                          }
                          aria-pressed={active}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? opt.id === 'failed'
                                ? 'border-[#ef4444]/50 bg-[#ef4444]/15 text-red-200'
                                : 'border-[#22c55e]/50 bg-[#22c55e]/15 text-white'
                              : 'border-white/[0.08] bg-[#1b1b1b] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Row 2: Coding Platform (full width) */}
                <div className="border-t border-white/[0.06] pt-2.5">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Coding Platform
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'leetcode', 'geeksforgeeks', 'codeforces', 'hackerrank', 'codechef'] as PlatformFilter[]).map((p) => {
                      const active =
                        p === 'all' ? platformFilters.length === 0 : platformFilters.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            p === 'all'
                              ? setPlatformFilters([])
                              : setPlatformFilters((prev) => toggleItem(prev, p))
                          }
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-[#22c55e]/50 bg-[#22c55e]/15 text-white'
                              : 'border-white/[0.08] bg-[#1b1b1b] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                          }`}
                        >
                          {p !== 'all' && <PlatformLogo platform={p} className="h-3 w-3 shrink-0" />}
                          {p === 'all' ? 'All' : PLATFORM_LABELS[p]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Row 2b: Topic multi-select dropdown */}
                <div className="border-t border-white/[0.06] pt-2.5">
                  <div className="flex items-center gap-3">
                    <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Topic
                    </span>
                    <select
                      value=""
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__all__') {
                          setTopicFilters([]);
                        } else if (val) {
                          setTopicFilters((prev) => (prev.includes(val) ? prev : [...prev, val]));
                        }
                      }}
                      aria-label="Add topic filter"
                      className="w-full min-w-0 rounded-lg border border-white/[0.09] bg-[#1b1b1b] px-2.5 py-1.5 text-[11px] text-zinc-200 [color-scheme:dark] focus:border-[#22c55e]/50 focus:outline-none"
                    >
                      <option value="">
                        {topicFilters.length === 0
                          ? `All topics${availableTopics.length > 0 ? ` (${availableTopics.length})` : ''}`
                          : `Add another topic (${topicFilters.length} selected)`}
                      </option>
                      {topicFilters.length > 0 && (
                        <option value="__all__">Clear selected topics</option>
                      )}
                      {availableTopics
                        .filter((t) => !topicFilters.includes(t.name))
                        .map((t) => (
                          <option key={t.name} value={t.name}>
                            {t.name} ({t.count})
                          </option>
                        ))}
                    </select>
                  </div>
                  {topicFilters.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {topicFilters.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopicFilters((prev) => prev.filter((x) => x !== t))}
                          className="inline-flex items-center gap-1 rounded-full border border-[#22c55e]/40 bg-[#22c55e]/15 px-2 py-0.5 text-[10px] font-medium text-white transition-colors hover:bg-[#22c55e]/25"
                        >
                          {t}
                          <X className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Row 3: Difficulty | Date */}
                <div className="grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-2.5 sm:grid-cols-[0.95fr_1.35fr]">
                  <div>
                    <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Difficulty
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'Basic', 'Easy', 'Medium', 'Hard'] as DifficultyFilter[]).map((d) => {
                        const active =
                          d === 'all' ? difficultyFilters.length === 0 : difficultyFilters.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() =>
                              d === 'all'
                                ? setDifficultyFilters([])
                                : setDifficultyFilters((prev) => toggleItem(prev, d))
                            }
                            aria-pressed={active}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              active
                                ? 'border-[#22c55e]/50 bg-[#22c55e]/15 text-white'
                                : 'border-white/[0.08] bg-[#1b1b1b] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                            }`}
                          >
                            {d === 'all' ? 'All' : d}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-white/[0.06] pt-2.5 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                        <Calendar className="h-3 w-3 text-zinc-500" />
                        Date
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {(
                          [
                            { id: 'all', label: 'All' },
                            { id: 'today', label: 'Today' },
                            { id: '7d', label: '7d' },
                            { id: '30d', label: '30d' },
                          ] as Array<{ id: DatePreset; label: string }>
                        ).map((opt) => {
                          const active = datePreset === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setDatePreset(opt.id);
                                if (opt.id !== 'custom') {
                                  setDateFrom('');
                                  setDateTo('');
                                }
                              }}
                              className={`rounded-lg border px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                                active
                                  ? 'border-[#22c55e]/50 bg-[#22c55e]/15 text-white'
                                  : 'border-white/[0.08] bg-[#1b1b1b] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <label className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1b1b1b] px-2 py-1 focus-within:border-[#22c55e]/50">
                        <span className="shrink-0 text-[10px] text-zinc-500">From</span>
                        <input
                          type="date"
                          value={dateFrom}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDateFrom(val);
                            setDatePreset(val || dateTo ? 'custom' : 'all');
                          }}
                          className="w-full min-w-0 bg-transparent text-[10.5px] text-zinc-200 [color-scheme:dark] focus:outline-none"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1b1b1b] px-2 py-1 focus-within:border-[#22c55e]/50">
                        <span className="shrink-0 text-[10px] text-zinc-500">To</span>
                        <input
                          type="date"
                          value={dateTo}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDateTo(val);
                            setDatePreset(dateFrom || val ? 'custom' : 'all');
                          }}
                          className="w-full min-w-0 bg-transparent text-[10.5px] text-zinc-200 [color-scheme:dark] focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-white/[0.07] bg-white/[0.015] px-4 py-2.5">
                <span className="font-mono-num text-[11px] text-zinc-400">
                  {filtered.length} {filtered.length === 1 ? 'problem' : 'problems'}
                </span>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="rounded-lg bg-white px-3 py-1 text-[11px] font-semibold text-black transition-opacity hover:opacity-90"
                >
                  Done
                </button>
              </div>
              </div>
            </>
          )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <SectionCard className="py-12 text-center">
          <p className="text-sm font-medium text-zinc-300">No matching problems found</p>
          <p className="mt-1 text-xs text-zinc-500">
            Try adjusting or resetting your filters.
          </p>
          {activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </SectionCard>
      ) : (
        <>
          {/* Desktop Table View: Problem | Venue | Platform | Submissions | Date & Time | Result */}
          <div className="hidden overflow-visible rounded-2xl border border-white/10 bg-[#161616] md:block">
            <table className="w-full table-fixed border-collapse text-left">
              <thead>
                <tr className="border-b border-white/8 text-[11px] font-medium text-zinc-400">
                  <th className="px-4 py-3">Problem</th>
                  <th className="w-[92px] px-3 py-3 text-center">Venue</th>
                  <th className="w-[155px] px-4 py-3">Platform</th>
                  <th className="w-[100px] px-4 py-3 text-center">Submissions</th>
                  <th className="w-[140px] px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                      className="inline-flex items-center gap-1 font-semibold text-zinc-200 hover:text-white"
                    >
                      Date &amp; Time
                      {sortDir === 'desc' ? (
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </th>
                  <th className="w-[140px] px-4 py-3 text-right">Result</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, idx) => {
                  const { date, time } = formatIstDateTime(item.submittedAt);
                  const isAccepted = item.status === 'Accepted';
                  return (
                    <tr
                      key={item.id}
                      className={`border-b border-white/[0.04] transition-colors last:border-b-0 hover:bg-white/[0.03] ${
                        idx % 2 === 1 ? 'bg-white/[0.015]' : ''
                      }`}
                    >
                      <td className="px-4 py-3 align-middle">
                        <div className="flex items-start gap-2.5">
                          {isAccepted ? (
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22c55e]"
                              strokeWidth={2.6}
                              aria-hidden="true"
                            />
                          ) : (
                            <X
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ef4444]"
                              strokeWidth={2.6}
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <a
                              href={getSafeHref(item.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={item.title}
                              className="inline-flex max-w-full items-baseline gap-1.5 text-sm font-medium text-zinc-100 transition-colors hover:text-[#22c55e]"
                            >
                              {(() => {
                                const { name, code } = formatProblemTitle(item.title);
                                return (
                                  <>
                                    <span className="truncate">{name}</span>
                                    {code && (
                                      <span className="shrink-0 font-mono-num text-[11px] font-normal text-zinc-500">
                                        ({code})
                                      </span>
                                    )}
                                  </>
                                );
                              })()}
                            </a>
                            {(item.difficulty || (item.topics && item.topics.length > 0)) && (
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                {item.difficulty && (
                                  <span
                                    className={`text-[11px] font-medium leading-none ${DIFFICULTY_STYLES[item.difficulty]}`}
                                  >
                                    {item.difficulty}
                                  </span>
                                )}
                                <ProblemTopicPills topics={item.topics} />
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td
                        className={`px-3 py-3 text-center align-middle ${
                          isOwner && onSetVenue && !isWithinVenuePillWindow(item.submittedAt)
                            ? 'cursor-context-menu'
                            : ''
                        }`}
                        onContextMenu={
                          isOwner && onSetVenue && !isWithinVenuePillWindow(item.submittedAt)
                            ? (e) => openVenueContextMenu(e, item, resolveVenue(item))
                            : undefined
                        }
                      >
                        {(() => {
                          const venue = resolveVenue(item);
                          const showPill = isOwner && Boolean(onSetVenue) && isWithinVenuePillWindow(item.submittedAt);
                          if (showPill) {
                            return (
                              <div
                                role="group"
                                aria-label="Select venue"
                                className="inline-flex items-center overflow-hidden rounded-full border border-white/12 bg-[#121212]"
                              >
                                <SimpleTooltip content="College">
                                  <button
                                    type="button"
                                    onClick={() => onSetVenue?.(item.id, 'college')}
                                    aria-label="Mark as College"
                                    aria-pressed={venue === 'college'}
                                    className={`inline-flex h-6 w-7 items-center justify-center transition-colors ${
                                      venue === 'college'
                                        ? 'bg-[#22c55e]/20 text-[#22c55e]'
                                        : 'text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200'
                                    }`}
                                  >
                                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </SimpleTooltip>
                                <span className="h-3.5 w-px bg-white/10" aria-hidden="true" />
                                <SimpleTooltip content="Home">
                                  <button
                                    type="button"
                                    onClick={() => onSetVenue?.(item.id, 'home')}
                                    aria-label="Mark as Home"
                                    aria-pressed={venue === 'home'}
                                    className={`inline-flex h-6 w-7 items-center justify-center transition-colors ${
                                      venue === 'home'
                                        ? 'bg-white/15 text-white'
                                        : 'text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200'
                                    }`}
                                  >
                                    <Home className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </SimpleTooltip>
                              </div>
                            );
                          }
                          return (
                            <SimpleTooltip
                              content={
                                venue === 'college'
                                  ? isOwner
                                    ? 'College (right-click to change)'
                                    : 'College'
                                  : isOwner
                                    ? 'Home (right-click to change)'
                                    : 'Home'
                              }
                            >
                              <span
                                aria-label={venue === 'college' ? 'Solved at college' : 'Solved at home'}
                                className={`inline-flex items-center justify-center ${
                                  isOwner && onSetVenue ? 'rounded p-1 hover:bg-white/[0.06]' : ''
                                }`}
                              >
                                {venue === 'college' ? (
                                  <GraduationCap className="h-3.5 w-3.5 text-[#22c55e]" aria-hidden="true" />
                                ) : (
                                  <Home className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                                )}
                              </span>
                            </SimpleTooltip>
                          );
                        })()}
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-zinc-100">
                          <PlatformLogo platform={item.platform} className="h-[18px] w-[18px] shrink-0" />
                          <span>{PLATFORM_LABELS[item.platform]}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center align-middle font-mono-num text-[13px] font-semibold text-white">
                        {item.submissions ?? 1}
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <p className="font-mono-num text-[13px] font-semibold text-zinc-100">{date}</p>
                        {!item.timeUnknown && time && (
                          <p className="mt-0.5 font-mono-num text-[11px] text-zinc-400">
                            {time} IST
                          </p>
                        )}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right align-middle text-[13px] font-semibold ${
                          isAccepted ? 'text-[#22c55e]' : 'text-[#ef4444]'
                        }`}
                      >
                        {item.status}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile List View — single container with inset horizontal dividers */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#1a1a1a] md:hidden">
            {filtered.map((item, idx) => {
              const { date, time } = formatIstDateTime(item.submittedAt);
              const shortDate = date.replace(/\s+\d{4}$/, '');
              const isAccepted = item.status === 'Accepted';
              const safeUrl = getSafeHref(item.url);
              const venue = resolveVenue(item);
              const showPill = isOwner && Boolean(onSetVenue) && isWithinVenuePillWindow(item.submittedAt);
              return (
                <div key={item.id}>
                  <article className="px-3.5 py-3">
                  {/* Row 1: tick + title + difficulty */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {isAccepted ? (
                        <Check
                          className="h-[14.5px] w-[14.5px] shrink-0 text-[#22c55e]"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                      ) : (
                        <X
                          className="h-[14.5px] w-[14.5px] shrink-0 text-[#ef4444]"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                      )}
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate text-[13.5px] font-medium text-zinc-100 hover:text-[#22c55e]"
                      >
                        {(() => {
                          const { name, code } = formatProblemTitle(item.title);
                          return (
                            <>
                              {name}
                              {code && (
                                <span className="ml-1 font-mono-num text-[11px] font-normal text-zinc-500">
                                  ({code})
                                </span>
                              )}
                            </>
                          );
                        })()}
                      </a>
                    </div>
                    {item.difficulty && (
                      <span
                        className={`shrink-0 text-[11px] font-semibold ${DIFFICULTY_STYLES[item.difficulty]}`}
                      >
                        {item.difficulty}
                      </span>
                    )}
                  </div>

                  {/* Row 2: quiet metadata line (platform · date · time · venue) */}
                  <div className="mt-1.5 flex items-center justify-between gap-2 pl-[22.5px] text-[10.5px] text-zinc-500">
                    <div className="flex min-w-0 items-center gap-1.5 whitespace-nowrap">
                      <PlatformLogo platform={item.platform} className="h-[12.5px] w-[12.5px] shrink-0" />
                      <span className="text-zinc-400">
                        {item.platform === 'geeksforgeeks' ? 'GFG' : PLATFORM_LABELS[item.platform]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">
                        {shortDate}
                        {!item.timeUnknown && time ? `, ${time}` : ''}
                      </span>
                      {showPill ? (
                        <span
                          role="group"
                          aria-label="Select venue"
                          className="ml-0.5 inline-flex items-center overflow-hidden rounded-full border border-white/12 bg-[#121212]"
                        >
                          <button
                            type="button"
                            onClick={() => onSetVenue?.(item.id, 'college')}
                            aria-label="Mark as College"
                            aria-pressed={venue === 'college'}
                            className={`inline-flex h-[18px] w-5 items-center justify-center transition-colors ${
                              venue === 'college'
                                ? 'bg-[#22c55e]/20 text-[#22c55e]'
                                : 'text-zinc-500'
                            }`}
                          >
                            <GraduationCap className="h-2.5 w-2.5" aria-hidden="true" />
                          </button>
                          <span className="h-2.5 w-px bg-white/10" aria-hidden="true" />
                          <button
                            type="button"
                            onClick={() => onSetVenue?.(item.id, 'home')}
                            aria-label="Mark as Home"
                            aria-pressed={venue === 'home'}
                            className={`inline-flex h-[18px] w-5 items-center justify-center transition-colors ${
                              venue === 'home'
                                ? 'bg-white/15 text-white'
                                : 'text-zinc-500'
                            }`}
                          >
                            <Home className="h-2.5 w-2.5" aria-hidden="true" />
                          </button>
                        </span>
                      ) : (
                        <span
                          onContextMenu={
                            isOwner && onSetVenue
                              ? (e) => openVenueContextMenu(e, item, venue)
                              : undefined
                          }
                          aria-label={venue === 'college' ? 'Solved at college' : 'Solved at home'}
                          className={`ml-0.5 inline-flex items-center ${isOwner && onSetVenue ? 'cursor-context-menu' : ''}`}
                        >
                          {venue === 'college' ? (
                            <GraduationCap className="h-[12.5px] w-[12.5px] shrink-0 text-[#22c55e]" aria-hidden="true" />
                          ) : (
                            <Home className="h-[12.5px] w-[12.5px] shrink-0 text-zinc-500" aria-hidden="true" />
                          )}
                        </span>
                      )}
                    </div>

                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.title}`}
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-zinc-600 transition-colors hover:text-zinc-200"
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  </article>
                  {idx < filtered.length - 1 && (
                    <div aria-hidden="true" className="mx-3.5 h-px bg-white/[0.06]" />
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {isOwner && venueMenu && onSetVenue && (
        <div
          ref={venueMenuRef}
          role="menu"
          aria-label="Change venue"
          style={{ left: venueMenu.x, top: venueMenu.y }}
          className="fixed z-[70] min-w-[164px] rounded-xl border border-white/15 bg-[#181818] p-1 shadow-2xl shadow-black/70"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const nextVenue = venueMenu.current === 'home' ? 'college' : 'home';
              onSetVenue(venueMenu.id, nextVenue);
              setVenueMenu(null);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            {venueMenu.current === 'home' ? (
              <>
                <GraduationCap className="h-3.5 w-3.5 text-[#22c55e]" aria-hidden="true" />
                Change to College
              </>
            ) : (
              <>
                <Home className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                Change to Home
              </>
            )}
          </button>
        </div>
      )}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Spreadsheet preview"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-[1200px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#141414] shadow-2xl shadow-black/80"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{SHEET_FILENAME}</p>
                <p className="text-[11px] text-zinc-400">
                  {sheetRows.length} {sheetRows.length === 1 ? 'row' : 'rows'} matching current filter • pastel color-coded by platform
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyForSheets()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.12] hover:text-white"
                >
                  {copiedSheet ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#22c55e]" />
                      Copied — press Ctrl+V
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy for Sheets
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSheetsGuideOpen(true)}
                  aria-label="Open in Google Sheets"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#0F9D58]/50 hover:bg-[#0F9D58]/15 hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#0F9D58"
                      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"
                    />
                    <path fill="#87CEAC" d="M14 2v6h6l-6-6Z" />
                    <path
                      fill="#FFFFFF"
                      d="M7.5 11.5h9v7h-9v-7Zm1 1v2h3v-2h-3Zm4 0v2h3v-2h-3Zm-4 3v2h3v-2h-3Zm4 0v2h3v-2h-3Z"
                    />
                  </svg>
                  <span>Sheets</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadSolvedProblemsXls(sheetRows)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#22c55e] px-3 py-1.5 text-xs font-semibold text-black transition-opacity hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Sheet
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Platform Color Legend */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] bg-[#1a1a1a] px-4 py-2">
              {(['leetcode', 'geeksforgeeks', 'codeforces', 'hackerrank', 'codechef'] as const).map(
                (p) => (
                  <span
                    key={p}
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium text-[#1F2937]"
                    style={{ backgroundColor: PLATFORM_SHEET_COLORS[p].badgeBg }}
                  >
                    {PLATFORM_LABELS[p]}
                  </span>
                )
              )}
            </div>

            {/* Excel-style Grid */}
            <div className="flex-1 overflow-auto bg-white">
              <table className="w-max min-w-full border-collapse text-left text-[11px] text-[#1F2937]">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#E5E7EB] text-[10px] font-semibold text-[#4B5563]">
                    <th className="w-8 border-b border-r border-[#D1D5DB] px-2 py-1 text-center" />
                    {SHEET_COLUMNS.map((_, cIdx) => (
                      <th
                        key={cIdx}
                        className="border-b border-r border-[#D1D5DB] px-2 py-1 text-center font-mono-num"
                      >
                        {String.fromCharCode(65 + cIdx)}
                      </th>
                    ))}
                  </tr>
                  <tr className="bg-[#1E3A5F] text-[10.5px] font-semibold text-white">
                    <th className="border-b border-r border-[#2B4C7E] px-2 py-1.5 text-center font-mono-num text-blue-200/80">
                      1
                    </th>
                    {SHEET_COLUMNS.map((col) => (
                      <th
                        key={col.key}
                        className="whitespace-nowrap border-b border-r border-[#2B4C7E] px-2.5 py-1.5 text-center"
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sheetRows.map((row, rIdx) => {
                    const colors = PLATFORM_SHEET_COLORS[row.platform];
                    return (
                      <tr key={`${row.platform}-${row.index}`} style={{ backgroundColor: colors.bg }}>
                        <td className="border-b border-r border-[#D1D5DB] bg-[#F3F4F6] px-2 py-1 text-center font-mono-num text-[10px] text-[#6B7280]">
                          {rIdx + 2}
                        </td>
                        <td className="border-b border-r border-[#E5E7EB] px-2 py-1 text-center font-mono-num">
                          {row.index}
                        </td>
                        <td className="max-w-[230px] truncate border-b border-r border-[#E5E7EB] px-2 py-1 font-medium">
                          {row.url && row.url !== '#' ? (
                            <a
                              href={row.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex max-w-full items-center gap-1 text-[#1F2937] transition-colors hover:text-[#1D4ED8]"
                            >
                              <span className="truncate">{row.title}</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                            </a>
                          ) : (
                            row.title
                          )}
                        </td>
                        <td className="whitespace-nowrap border-b border-r border-[#E5E7EB] px-2.5 py-1 text-left font-medium">
                          {row.platformLabel}
                        </td>
                        <td className="max-w-[170px] truncate border-b border-r border-[#E5E7EB] px-2 py-1">
                          {row.topics}
                        </td>
                        <td className="border-b border-r border-[#E5E7EB] px-2 py-1 text-left">
                          {row.difficulty}
                        </td>
                        <td className="border-b border-r border-[#E5E7EB] px-2 py-1 text-center">
                          {row.category}
                        </td>
                        <td className="border-b border-r border-[#E5E7EB] px-2 py-1 text-center">
                          {row.venue}
                        </td>
                        <td className="whitespace-nowrap border-b border-r border-[#E5E7EB] px-2.5 py-1 font-mono-num">
                          {isOwner && onSetSheetDate && row.id && editingDateRowId === row.id ? (
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="date"
                                value={editingDateValue}
                                onChange={(e) => setEditingDateValue(e.target.value)}
                                className="rounded border border-[#1E3A5F]/40 bg-white px-1.5 py-0.5 text-[10.5px] text-[#1E293B] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (row.id && /^\d{4}-\d{2}-\d{2}$/.test(editingDateValue)) {
                                    onSetSheetDate(row.id, editingDateValue);
                                  }
                                  setEditingDateRowId(null);
                                }}
                                aria-label="Save sheet date"
                                className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#22c55e] text-black hover:opacity-90"
                              >
                                <Check className="h-3 w-3" />
                              </button>
                              {sheetDateOverrides?.[row.id] && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (row.id) onSetSheetDate(row.id, null);
                                    setEditingDateRowId(null);
                                  }}
                                  aria-label="Reset to auto date"
                                  title="Reset to auto date"
                                  className="inline-flex h-5 w-5 items-center justify-center rounded bg-zinc-200 text-zinc-700 hover:bg-zinc-300"
                                >
                                  <RotateCcw className="h-2.5 w-2.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setEditingDateRowId(null)}
                                aria-label="Cancel date edit"
                                className="inline-flex h-5 w-5 items-center justify-center rounded bg-zinc-200 text-zinc-700 hover:bg-zinc-300"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1.5">
                              <span>{row.dateTimeIst}</span>
                              {isOwner && onSetSheetDate && row.id && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingDateRowId(row.id ?? null);
                                    setEditingDateValue(row.dateKey ?? '');
                                  }}
                                  aria-label="Edit spreadsheet date"
                                  title="Edit spreadsheet date"
                                  className="inline-flex h-4 w-4 items-center justify-center rounded text-[#475569] opacity-60 transition-opacity hover:bg-black/10 hover:opacity-100"
                                >
                                  <Pencil className="h-2.5 w-2.5" />
                                </button>
                              )}
                            </span>
                          )}
                        </td>
                        <td className="border-b border-r border-[#E5E7EB] px-2 py-1 text-center">
                          {row.result}
                        </td>
                        <td className="max-w-[260px] truncate border-b border-r border-[#E5E7EB] px-2 py-1">
                          {row.url && row.url !== '#' ? (
                            <a
                              href={row.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#1D4ED8] underline"
                            >
                              {row.url}
                            </a>
                          ) : (
                            '-'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {sheetsGuideOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Open in Google Sheets instructions"
              className="fixed inset-0 z-[90] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
              onClick={() => setSheetsGuideOpen(false)}
            >
              <div
                className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#161616] p-5 text-left shadow-2xl shadow-black/80"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2.5">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
                    <path
                      fill="#0F9D58"
                      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"
                    />
                    <path fill="#87CEAC" d="M14 2v6h6l-6-6Z" />
                    <path
                      fill="#FFFFFF"
                      d="M7.5 11.5h9v7h-9v-7Zm1 1v2h3v-2h-3Zm4 0v2h3v-2h-3Zm-4 3v2h3v-2h-3Zm4 0v2h3v-2h-3Z"
                    />
                  </svg>
                  <h4 className="text-sm font-semibold text-white">Open in Google Sheets</h4>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                  Clicking <strong className="text-white">Done</strong> will copy all{' '}
                  <strong className="text-white">{sheetRows.length}</strong> rows with colors,
                  formatting, and links, then open a new Google Sheet.
                </p>
                <p className="mt-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs text-zinc-200">
                  Once Google Sheets opens, press{' '}
                  <kbd className="rounded border border-white/20 bg-black/50 px-1.5 py-0.5 font-mono-num text-[11px] font-semibold text-white">
                    Ctrl + V
                  </kbd>{' '}
                  in cell <strong className="font-mono-num text-white">A1</strong> to paste everything.
                </p>
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSheetsGuideOpen(false)}
                    className="rounded-lg border border-white/12 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConfirmOpenSheets()}
                    className="rounded-lg bg-[#22c55e] px-4 py-1.5 text-xs font-semibold text-black transition-opacity hover:opacity-90"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
