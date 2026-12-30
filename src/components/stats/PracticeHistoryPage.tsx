import { useMemo, useState } from 'react';
import { ArrowUpDown, Check, ExternalLink, Filter } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { PlatformLogo } from '../ui/PlatformLogos';
import { SectionCard } from '../ui/Primitives';
import type { PracticeHistoryItem } from '../../core/types';

type PlatformFilter = 'all' | 'leetcode' | 'geeksforgeeks' | 'codeforces';
type DifficultyFilter = 'all' | 'Basic' | 'Easy' | 'Medium' | 'Hard';

const PLATFORM_LABELS: Record<PracticeHistoryItem['platform'], string> = {
  leetcode: 'LeetCode',
  geeksforgeeks: 'GeeksforGeeks',
  codeforces: 'Codeforces',
};

const DIFFICULTY_STYLES: Record<PracticeHistoryItem['difficulty'], string> = {
  Basic: 'text-zinc-400',
  Easy: 'text-[#2dd4bf]',
  Medium: 'text-[#f5b301]',
  Hard: 'text-[#ef4444]',
};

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

export function PracticeHistoryPage({ items }: { items: PracticeHistoryItem[] }) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const filtered = useMemo(() => {
    return items
      .filter((item) => (platformFilter === 'all' ? true : item.platform === platformFilter))
      .filter((item) => (difficultyFilter === 'all' ? true : item.difficulty === difficultyFilter))
      .sort((a, b) => {
        const diff = new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
        return sortDir === 'desc' ? diff : -diff;
      });
  }, [items, platformFilter, difficultyFilter, sortDir]);

  const activeFiltersCount =
    (platformFilter !== 'all' ? 1 : 0) + (difficultyFilter !== 'all' ? 1 : 0);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-white">
            Practice History
          </h3>
          <p className="text-xs text-zinc-500">
            Showing {filtered.length} accepted {filtered.length === 1 ? 'problem' : 'problems'} across LeetCode (recent 20), GeeksforGeeks, and Codeforces.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((prev) => !prev)}
          aria-expanded={filterOpen}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            filterOpen || activeFiltersCount > 0
              ? 'border-white/25 bg-white/10 text-white'
              : 'border-white/12 bg-[#181818] text-zinc-300 hover:border-white/25 hover:text-white'
          }`}
        >
          <Filter className="h-3.5 w-3.5" />
          Filter{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
        </button>
      </div>

      {filterOpen && (
        <SectionCard className="flex flex-col gap-3 !p-3.5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              Platform:
            </span>
            {(['all', 'leetcode', 'geeksforgeeks', 'codeforces'] as PlatformFilter[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatformFilter(p)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                  platformFilter === p
                    ? 'border-[#22c55e]/50 bg-[#22c55e]/15 text-white'
                    : 'border-white/10 bg-[#161616] text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {p !== 'all' && <PlatformLogo platform={p} className="h-3 w-3 shrink-0" />}
                {p === 'all' ? 'All' : PLATFORM_LABELS[p]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              Difficulty:
            </span>
            {(['all', 'Basic', 'Easy', 'Medium', 'Hard'] as DifficultyFilter[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficultyFilter(d)}
                className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                  difficultyFilter === d
                    ? 'border-[#22c55e]/50 bg-[#22c55e]/15 text-white'
                    : 'border-white/10 bg-[#161616] text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {d === 'all' ? 'All' : d}
              </button>
            ))}
          </div>
        </SectionCard>
      )}

      {filtered.length === 0 ? (
        <SectionCard className="py-12 text-center">
          <p className="text-sm font-medium text-zinc-300">No matching problems found</p>
          <p className="mt-1 text-xs text-zinc-500">
            Try clearing your platform or difficulty filter.
          </p>
        </SectionCard>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-[#161616] md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/8 text-[11px] font-medium text-zinc-400">
                  <th className="w-[180px] px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      Date &amp; Time
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Problem</th>
                  <th className="w-[160px] px-4 py-3">Platform</th>
                  <th className="w-[110px] px-4 py-3 text-right">Result</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, idx) => {
                  const { date, time } = formatIstDateTime(item.submittedAt);
                  return (
                    <tr
                      key={item.id}
                      className={`border-b border-white/[0.04] transition-colors last:border-b-0 hover:bg-white/[0.03] ${
                        idx % 2 === 1 ? 'bg-white/[0.015]' : ''
                      }`}
                    >
                      <td className="px-4 py-3 align-middle">
                        <p className="font-mono-num text-xs text-zinc-200">{date}</p>
                        <p className="mt-0.5 font-mono-num text-[10px] text-zinc-500">
                          {time} IST
                        </p>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <div className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22c55e]"
                            strokeWidth={2.6}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <a
                              href={getSafeHref(item.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-100 transition-colors hover:text-[#22c55e]"
                            >
                              <span className="truncate">{item.title}</span>
                              <ExternalLink className="h-3 w-3 shrink-0 opacity-40" />
                            </a>
                            <p
                              className={`mt-0.5 text-[11px] font-medium ${DIFFICULTY_STYLES[item.difficulty]}`}
                            >
                              {item.difficulty}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <span className="inline-flex items-center gap-2 text-xs text-zinc-300">
                          <PlatformLogo platform={item.platform} className="h-3.5 w-3.5 shrink-0" />
                          <span>{PLATFORM_LABELS[item.platform]}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right align-middle text-xs font-medium text-zinc-300">
                        {item.status}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="space-y-2 md:hidden">
            {filtered.map((item) => {
              const { date, time } = formatIstDateTime(item.submittedAt);
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-white/8 bg-[#161616] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22c55e]"
                        strokeWidth={2.6}
                        aria-hidden="true"
                      />
                      <a
                        href={getSafeHref(item.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-w-0 text-xs font-semibold leading-snug text-zinc-100 hover:text-[#22c55e]"
                      >
                        {item.title}
                      </a>
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-semibold ${DIFFICULTY_STYLES[item.difficulty]}`}
                    >
                      {item.difficulty}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 text-[10px]">
                    <span className="inline-flex items-center gap-1.5 text-zinc-300">
                      <PlatformLogo platform={item.platform} className="h-3 w-3 shrink-0" />
                      {PLATFORM_LABELS[item.platform]}
                    </span>
                    <span className="font-mono-num text-zinc-400">
                      {date} • {time} IST
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
