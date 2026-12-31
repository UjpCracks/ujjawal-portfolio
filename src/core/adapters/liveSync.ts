import type {
  ActivityEvent,
  CodeChefStats,
  CodeforcesStats,
  CredlyCredential,
  DsaTopicStat,
  GfgStats,
  GitHubStats,
  HackerRankStats,
  LeetCodeStats,
  PlatformBadge,
  PracticeHistoryItem,
  ProjectItem,
} from '../types';

export interface LiveSnapshot {
  fetchedAt: string;
  sources: {
    github: boolean;
    leetcode: boolean;
    geeksforgeeks: boolean;
    hackerrank: boolean;
    codechef: boolean;
    credly: boolean;
    codeforces?: boolean;
  };
  github: GitHubStats | null;
  projects: ProjectItem[];
  leetcode: LeetCodeStats | null;
  topics: DsaTopicStat[];
  geeksforgeeks: GfgStats | null;
  hackerrank: HackerRankStats | null;
  codechef: CodeChefStats | null;
  codeforces?: CodeforcesStats | null;
  badges: PlatformBadge[];
  credentials: CredlyCredential[];
  activities: ActivityEvent[];
  practiceHistory?: PracticeHistoryItem[];
}

export const LIVE_SNAPSHOT_CACHE_KEY = 'ujjawal_portfolio_live_snapshot_v4';

function mergeHistoryLists(
  a: PracticeHistoryItem[] = [],
  b: PracticeHistoryItem[] = []
): PracticeHistoryItem[] {
  const byId = new Map<string, PracticeHistoryItem>();
  for (const item of a) {
    if (item && item.id) byId.set(item.id, item);
  }
  for (const item of b) {
    if (!item || !item.id) continue;
    const prev = byId.get(item.id);
    if (!prev) {
      byId.set(item.id, item);
      continue;
    }
    const prevTs = Date.parse(prev.submittedAt) || 0;
    const nextTs = Date.parse(item.submittedAt) || 0;
    const useNewTime = !item.timeUnknown && (prev.timeUnknown || nextTs >= prevTs);
    byId.set(item.id, {
      ...prev,
      ...item,
      submittedAt: useNewTime ? item.submittedAt : prev.submittedAt,
      timeUnknown: useNewTime ? item.timeUnknown : prev.timeUnknown && item.timeUnknown,
      submissions: Math.max(prev.submissions ?? 0, item.submissions ?? 0) || 1,
      topics: item.topics && item.topics.length > 0 ? item.topics : prev.topics,
      venue: prev.venue === 'college' ? 'college' : item.venue ?? prev.venue,
      category: item.category ?? prev.category,
    });
  }
  return Array.from(byId.values()).sort(
    (x, y) => (Date.parse(y.submittedAt) || 0) - (Date.parse(x.submittedAt) || 0)
  );
}

export function readCachedSnapshot(): LiveSnapshot | null {
  try {
    const raw = window.localStorage.getItem(LIVE_SNAPSHOT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveSnapshot;
    return parsed && typeof parsed.fetchedAt === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

export function writeCachedSnapshot(snapshot: LiveSnapshot): void {
  try {
    window.localStorage.setItem(LIVE_SNAPSHOT_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota / private browsing restrictions
  }
}

let inFlightLiveSync: Promise<LiveSnapshot | null> | null = null;

async function fetchJsonEndpoint(
  url: string,
  retries = 2,
  baseDelayMs = 450
): Promise<LiveSnapshot | null> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) {
        if (res.status >= 400 && res.status < 500 && res.status !== 429) {
          return null;
        }
        throw new Error(`HTTP ${res.status}`);
      }
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return null;
      const data = (await res.json()) as LiveSnapshot;
      if (data && typeof data.fetchedAt === 'string') {
        return data;
      }
      return null;
    } catch {
      if (attempt < retries) {
        const jitter = Math.floor(Math.random() * 150);
        await new Promise((r) => setTimeout(r, baseDelayMs * 2 ** attempt + jitter));
      }
    }
  }
  return null;
}

function mergeCodeChefStats(
  base: CodeChefStats | null | undefined,
  incoming: CodeChefStats | null | undefined
): CodeChefStats | null {
  if (!incoming) return base ?? null;
  if (!base) return incoming;
  const rating = incoming.rating > 0 ? incoming.rating : base.rating || 0;
  const maxRating = Math.max(incoming.maxRating || 0, base.maxRating || 0, rating);
  const stars = incoming.stars > 0 ? incoming.stars : base.stars || 0;
  const globalRank = incoming.globalRank > 0 ? incoming.globalRank : base.globalRank || 0;
  const problemsSolved = Math.max(incoming.problemsSolved || 0, base.problemsSolved || 0);
  const contestsAttended = Math.max(
    incoming.contestsAttended || 0,
    base.contestsAttended || 0
  );
  const incomingHasContest =
    (incoming.contestsAttended || 0) > 0 &&
    incoming.latestContest?.name &&
    incoming.latestContest.name !== 'No contests yet';
  const latestContest = incomingHasContest
    ? incoming.latestContest
    : base.latestContest || incoming.latestContest;
  const ratingHistory =
    incoming.ratingHistory?.length > 0 ? incoming.ratingHistory : base.ratingHistory || [];
  return {
    ...incoming,
    rating,
    maxRating,
    stars,
    globalRank,
    problemsSolved,
    contestsAttended,
    latestContest,
    ratingHistory,
  };
}

function mergeLeetCodeStats(
  base: LeetCodeStats | null | undefined,
  incoming: LeetCodeStats | null | undefined
): LeetCodeStats | null {
  if (!incoming) return base ?? null;
  if (!base) return incoming;
  return {
    ...incoming,
    contestsAttended: Math.max(
      incoming.contestsAttended || 0,
      base.contestsAttended || 0
    ),
    contestRating:
      incoming.contestRating > 0 ? incoming.contestRating : base.contestRating || 0,
    contestSolved: Math.max(incoming.contestSolved || 0, base.contestSolved || 0),
    globalRanking:
      incoming.globalRanking > 0 ? incoming.globalRanking : base.globalRanking || 0,
  };
}

function mergeCodeforcesStats(
  base: CodeforcesStats | null | undefined,
  incoming: CodeforcesStats | null | undefined
): CodeforcesStats | null {
  if (!incoming) return base ?? null;
  if (!base) return incoming;
  const rating = incoming.rating > 0 ? incoming.rating : base.rating || 0;
  const maxRating = Math.max(incoming.maxRating || 0, base.maxRating || 0, rating);
  const bestRank =
    typeof incoming.bestRank === 'number' && incoming.bestRank > 0
      ? incoming.bestRank
      : base.bestRank;
  const rank =
    incoming.rank && incoming.rank !== 'Unrated'
      ? incoming.rank
      : base.rank || incoming.rank;
  return {
    ...incoming,
    contestsAttended: Math.max(
      incoming.contestsAttended || 0,
      base.contestsAttended || 0
    ),
    rating,
    maxRating,
    rank,
    ...(typeof bestRank === 'number' && bestRank > 0 ? { bestRank } : {}),
  };
}

function isValidCodeChefStats(cc: CodeChefStats | null | undefined): cc is CodeChefStats {
  if (!cc) return false;
  return (
    cc.rating > 0 ||
    cc.globalRank > 0 ||
    cc.problemsSolved > 0 ||
    cc.contestsAttended > 0
  );
}

/**
 * Merges a freshly fetched live snapshot into a previous/static snapshot without
 * overwriting valid platform stats or recorded contests with null or zeroed scrapes.
 */
export function mergeSnapshots(
  base: LiveSnapshot | null | undefined,
  incoming: LiveSnapshot
): LiveSnapshot {
  if (!base) return incoming;

  const codechef = mergeCodeChefStats(base.codechef, incoming.codechef);
  const leetcode = mergeLeetCodeStats(base.leetcode, incoming.leetcode);
  const codeforces = mergeCodeforcesStats(base.codeforces, incoming.codeforces);

  return {
    ...incoming,
    github: incoming.github ?? base.github,
    leetcode,
    geeksforgeeks: incoming.geeksforgeeks ?? base.geeksforgeeks,
    hackerrank: incoming.hackerrank ?? base.hackerrank,
    codechef,
    codeforces,
    projects: incoming.projects?.length ? incoming.projects : base.projects,
    topics: incoming.topics?.length ? incoming.topics : base.topics,
    badges: incoming.badges?.length ? incoming.badges : base.badges,
    credentials: incoming.credentials?.length ? incoming.credentials : base.credentials,
    activities: incoming.activities?.length ? incoming.activities : base.activities,
    practiceHistory: mergeHistoryLists(base.practiceHistory, incoming.practiceHistory),
    sources: {
      github: Boolean(incoming.sources?.github || incoming.github || base.github),
      leetcode: Boolean(incoming.sources?.leetcode || leetcode),
      geeksforgeeks: Boolean(
        incoming.sources?.geeksforgeeks || incoming.geeksforgeeks || base.geeksforgeeks
      ),
      hackerrank: Boolean(incoming.sources?.hackerrank || incoming.hackerrank || base.hackerrank),
      codechef: Boolean(incoming.sources?.codechef || isValidCodeChefStats(codechef)),
      credly: Boolean(incoming.sources?.credly || incoming.credentials?.length || base.credentials?.length),
      codeforces: Boolean(incoming.sources?.codeforces || codeforces),
    },
  };
}

/**
 * Loads real static snapshot immediately (zero demo flash), then fetches live
 * `/api/live-sync` so fresh platform changes appear on every reload.
 * Never overwrites a newer cached snapshot with an older static file, and never
 * lets a broken/zeroed cached CodeChef scrape hide valid static stats.
 */
export async function fetchStaticSnapshot(): Promise<LiveSnapshot | null> {
  const data = await fetchJsonEndpoint('/data/live-snapshot.json', 1, 300);
  if (!data) return null;
  const cached = readCachedSnapshot();
  const cachedTs = cached ? new Date(cached.fetchedAt).getTime() : 0;
  const staticTs = new Date(data.fetchedAt).getTime();
  if (cached && Number.isFinite(cachedTs) && cachedTs > staticTs) {
    const merged = mergeSnapshots(data, cached);
    writeCachedSnapshot(merged);
    return merged;
  }
  writeCachedSnapshot(data);
  return data;
}

/**
 * Deduplicates concurrent live sync requests so multiple clicks or parallel
 * callers share a single outbound request instead of flooding the server.
 */
export async function fetchFreshLiveSnapshot(forceFresh = false): Promise<LiveSnapshot | null> {
  if (!forceFresh && inFlightLiveSync) return inFlightLiveSync;
  const endpoint = forceFresh ? `/api/live-sync?fresh=1&t=${Date.now()}` : '/api/live-sync';
  const request = fetchJsonEndpoint(endpoint, 2, 500)
    .then((data) => {
      if (data) {
        const merged = mergeSnapshots(readCachedSnapshot(), data);
        writeCachedSnapshot(merged);
        return merged;
      }
      return data;
    })
    .finally(() => {
      if (inFlightLiveSync === request) inFlightLiveSync = null;
    });
  inFlightLiveSync = request;
  return request;
}

export function formatSyncLabel(snapshot: LiveSnapshot | null, isSyncing: boolean): string {
  if (isSyncing && !snapshot) return 'SYNCING LIVE...';
  if (!snapshot) return 'OFFLINE SNAPSHOT';
  const okCount = Object.values(snapshot.sources || {}).filter(Boolean).length;
  if (isSyncing) return `REFRESHING (${okCount}/6)...`;
  const ts = new Date(snapshot.fetchedAt).getTime();
  if (Number.isNaN(ts)) return `LIVE (${okCount}/6)`;
  const mins = Math.floor((Date.now() - ts) / 60_000);
  const age =
    mins < 1 ? 'just now' : mins < 60 ? `${mins}m ago` : `${Math.floor(mins / 60)}h ago`;
  return `LIVE ${okCount}/6 • ${age}`;
}
