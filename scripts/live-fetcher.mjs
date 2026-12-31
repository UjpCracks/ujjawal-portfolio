import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = resolve(__dirname, '../public/data/platform-catalog.json');

const DEFAULT_CATALOG = {
  leetcode: { easyTotal: 983, mediumTotal: 2168, hardTotal: 1005 },
  geeksforgeeks: { basicTotal: 466, easyTotal: 1041, mediumTotal: 1174, hardTotal: 240 },
  codeforces: { easyTotal: 3203, mediumTotal: 2980, hardTotal: 5460 },
};

async function loadPlatformCatalog() {
  try {
    const raw = await readFile(CATALOG_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      leetcode: { ...DEFAULT_CATALOG.leetcode, ...(parsed?.leetcode || {}) },
      geeksforgeeks: { ...DEFAULT_CATALOG.geeksforgeeks, ...(parsed?.geeksforgeeks || {}) },
      codeforces: { ...DEFAULT_CATALOG.codeforces, ...(parsed?.codeforces || {}) },
    };
  } catch {
    return DEFAULT_CATALOG;
  }
}

const TIMEOUT_MS = 12_000;
const UA = 'Mozilla/5.0 (compatible; UjjawalPortfolioSync/1.0)';

export const PLATFORM_HANDLES = {
  github: 'UjpCracks',
  leetcode: 'UjjuP',
  geeksforgeeks: 'patelujjegx5',
  hackerrank: 'patelujjawal98',
  codechef: 'ujjawalp',
  codeforces: 'ujjup',
  credly: 'ujjawal-patel.dfc86c92',
};

function safeHttps(url, fallback = '') {
  if (!url || typeof url !== 'string') return fallback;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
}

function formatMonthYear(dateStr) {
  if (!dateStr) return '';
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return String(dateStr);
  return new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

function makeBadgeCode(title) {
  const words = String(title || 'CR')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || 'CR').slice(0, 3).toUpperCase();
}

async function fetchWithRetry(url, opts = {}, retries = 2, baseDelayMs = 400) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...opts,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { 'User-Agent': UA, ...(opts.headers || {}) },
      });
      if (res.ok) return res;
      // Don't retry 4xx client errors except 429 Too Many Requests
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        throw new Error(`${url} -> HTTP ${res.status}`);
      }
      lastErr = new Error(`${url} -> HTTP ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
    if (attempt < retries) {
      const jitter = Math.floor(Math.random() * 150);
      await new Promise((r) => setTimeout(r, baseDelayMs * 2 ** attempt + jitter));
    }
  }
  throw lastErr;
}

async function fetchJson(url, opts = {}) {
  const res = await fetchWithRetry(url, opts);
  return res.json();
}

async function fetchText(url, opts = {}) {
  const res = await fetchWithRetry(url, opts);
  return res.text();
}

const DASHBOARD_CLIPS_FOLDER = 'dashboards_clips';
const PREVIEW_IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;

async function fetchRepoPreviewImage(owner, repoName, headers) {
  try {
    const entries = await fetchJson(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/contents/${DASHBOARD_CLIPS_FOLDER}`,
      { headers },
    );
    if (!Array.isArray(entries)) return undefined;
    const imageFile = entries
      .filter((item) => item?.type === 'file' && typeof item?.name === 'string' && PREVIEW_IMAGE_EXT_RE.test(item.name))
      .sort((a, b) => a.name.localeCompare(b.name))[0];
    return imageFile?.download_url ? safeHttps(imageFile.download_url) || undefined : undefined;
  } catch {
    return undefined;
  }
}

async function fetchGitHub() {
  const handle = PLATFORM_HANDLES.github;
  const headers = { Accept: 'application/vnd.github+json' };
  const [user, repos] = await Promise.all([
    fetchJson(`https://api.github.com/users/${handle}`, { headers }),
    fetchJson(`https://api.github.com/users/${handle}/repos?sort=updated&per_page=15`, {
      headers,
    }),
  ]);

  const nonForks = Array.isArray(repos) ? repos.filter((r) => !r.fork) : [];
  const source = nonForks.length > 0 ? nonForks : Array.isArray(repos) ? repos : [];

  let stars = 0;
  const langCounts = {};
  for (const r of source) {
    stars += Number.isFinite(r.stargazers_count) ? r.stargazers_count : 0;
    if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
  }
  const langTotal = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
  const topLanguages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, c]) => ({ name, share: Math.round((c / langTotal) * 100) }));

  const topRepos = source.slice(0, 9);
  const previewResults = await Promise.allSettled(
    topRepos.map((repo) => fetchRepoPreviewImage(repo.owner?.login || handle, repo.name, headers)),
  );

  const projects = topRepos.map((repo, idx) => {
    const previewResult = previewResults[idx];
    const previewImageUrl =
      previewResult?.status === 'fulfilled' ? previewResult.value : undefined;
    return {
      id: `gh-${repo.id}`,
      name: repo.name,
      description: repo.description?.trim() || `Public repository by @${handle}.`,
      technologies: [
        ...(repo.language ? [repo.language] : []),
        ...(Array.isArray(repo.topics) ? repo.topics.slice(0, 3) : []),
      ],
      status: 'Active',
      repoUrl: safeHttps(repo.html_url, `https://github.com/${handle}`),
      liveUrl: repo.homepage ? safeHttps(repo.homepage) || undefined : undefined,
      screenshotLabel: `${repo.name.toUpperCase().slice(0, 20)} • GITHUB`,
      ...(previewImageUrl ? { previewImageUrl } : {}),
      stars: repo.stargazers_count || 0,
    };
  });

  return {
    stats: {
      publicRepos: typeof user.public_repos === 'number' ? user.public_repos : source.length,
      followers: typeof user.followers === 'number' ? user.followers : 0,
      stars,
      publicContributions: 0,
      topLanguages,
      recentActivity: source.slice(0, 3).map((r) => ({
        repo: r.name,
        summary: r.description || 'Updated repository',
        date: formatMonthYear(r.updated_at),
      })),
    },
    projects,
  };
}

async function fetchLeetCode() {
  const query = `query ($username: String!) {
    allQuestionsCount { difficulty count }
    matchedUser(username: $username) {
      username
      profile { ranking }
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      tagProblemCounts {
        advanced { tagName problemsSolved }
        intermediate { tagName problemsSolved }
        fundamental { tagName problemsSolved }
      }
      badges { id displayName icon creationDate }
      userCalendar { streak totalActiveDays submissionCalendar }
    }
    userContestRanking(username: $username) {
      rating
      globalRanking
      attendedContestsCount
    }
    userContestRankingHistory(username: $username) {
      attended
      problemsSolved
    }
    recentAcSubmissionList(username: $username, limit: 20) {
      id
      title
      titleSlug
      timestamp
    }
  }`;

  const json = await fetchJson('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({ query, variables: { username: PLATFORM_HANDLES.leetcode } }),
  });

  const user = json?.data?.matchedUser;
  if (!user) throw new Error('LeetCode user not found');

  const acList = user.submitStatsGlobal?.acSubmissionNum || [];
  const getCount = (diff) => acList.find((x) => x.difficulty === diff)?.count || 0;
  const allList = json?.data?.allQuestionsCount || [];
  const getCatalog = (diff, fallback) => allList.find((x) => x.difficulty === diff)?.count || fallback;

  const calendarRaw = user.userCalendar?.submissionCalendar;
  const activities = [];
  let annualSubmissions = 0;
  if (calendarRaw) {
    const parsed = JSON.parse(calendarRaw);
    for (const [epochSec, count] of Object.entries(parsed)) {
      const n = Number(count);
      if (Number.isFinite(n) && n > 0) {
        annualSubmissions += n;
        const iso = new Date(Number(epochSec) * 1000).toISOString();
        activities.push({
          id: `lc-${epochSec}`,
          platform: 'leetcode',
          occurredAt: iso,
          solvedCount: n,
          accepted: true,
        });
      }
    }
  }

  const tagMap = {};
  const tagGroups = user.tagProblemCounts || {};
  for (const grp of ['fundamental', 'intermediate', 'advanced']) {
    for (const item of tagGroups[grp] || []) {
      if (item?.tagName && item?.problemsSolved > 0) {
        tagMap[item.tagName] = (tagMap[item.tagName] || 0) + item.problemsSolved;
      }
    }
  }
  const topics = Object.entries(tagMap)
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);

  const badges = (user.badges || []).map((b) => ({
    id: `lc-badge-${b.id}`,
    title: b.displayName || 'LeetCode Badge',
    platform: 'leetcode',
    imageLabel: 'LC',
    imageUrl: b.icon ? safeHttps(b.icon.startsWith('http') ? b.icon : `https://leetcode.com${b.icon}`) : undefined,
    achievedAt: formatMonthYear(b.creationDate),
    sourceUrl: `https://leetcode.com/u/${PLATFORM_HANDLES.leetcode}/`,
  }));

  const contest = json?.data?.userContestRanking;
  const contestHistory = Array.isArray(json?.data?.userContestRankingHistory)
    ? json.data.userContestRankingHistory
    : [];
  const contestSolved = contestHistory.reduce(
    (sum, item) => sum + (item?.attended ? Number(item.problemsSolved) || 0 : 0),
    0
  );
  const solved = getCount('All');
  const easy = getCount('Easy');
  const medium = getCount('Medium');
  const hard = getCount('Hard');

  // Build per-problem Practice History from recentAcSubmissionList with exact difficulty & question ID
  const recentRaw = Array.isArray(json?.data?.recentAcSubmissionList)
    ? json.data.recentAcSubmissionList
    : [];
  const seenSlugs = new Set();
  const lcSubCounts = {};
  const uniqueRecent = [];
  for (const item of recentRaw) {
    if (!item?.titleSlug) continue;
    lcSubCounts[item.titleSlug] = (lcSubCounts[item.titleSlug] || 0) + 1;
    if (seenSlugs.has(item.titleSlug)) continue;
    seenSlugs.add(item.titleSlug);
    uniqueRecent.push(item);
  }

  const metaMap = {};
  const LC_BATCH = 8;
  for (let i = 0; i < uniqueRecent.length; i += LC_BATCH) {
    const batch = uniqueRecent.slice(i, i + LC_BATCH);
    const metaResults = await Promise.allSettled(
      batch.map((item) =>
        fetchJson('https://leetcode.com/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
          body: JSON.stringify({
            query: 'query ($titleSlug: String!) { question(titleSlug: $titleSlug) { questionFrontendId difficulty topicTags { name } } }',
            variables: { titleSlug: item.titleSlug },
          }),
        })
      )
    );
    batch.forEach((item, idx) => {
      const r = metaResults[idx];
      if (r.status === 'fulfilled' && r.value?.data?.question) {
        metaMap[item.titleSlug] = r.value.data.question;
      }
    });
  }

  const practiceHistory = uniqueRecent
    .map((item) => {
      const ts = Number(item.timestamp);
      if (!Number.isFinite(ts) || ts <= 0) return null;
      const meta = metaMap[item.titleSlug];
      const diff =
        meta?.difficulty === 'Hard' || meta?.difficulty === 'Medium' ? meta.difficulty : 'Easy';
      const title = meta?.questionFrontendId
        ? `${meta.questionFrontendId}. ${item.title}`
        : item.title;
      const topics = Array.isArray(meta?.topicTags)
        ? meta.topicTags
            .map((t) => (typeof t?.name === 'string' ? t.name.trim() : ''))
            .filter(Boolean)
        : [];
      return {
        id: `lc-ph-${item.titleSlug}`,
        platform: 'leetcode',
        title,
        url: safeHttps(`https://leetcode.com/problems/${item.titleSlug}/`),
        difficulty: diff,
        submittedAt: new Date(ts * 1000).toISOString(),
        status: 'Accepted',
        submissions: lcSubCounts[item.titleSlug] || 1,
        ...(topics.length > 0 ? { topics } : {}),
      };
    })
    .filter(Boolean);

  return {
    stats: {
      solved,
      easy,
      easyTotal: getCatalog('Easy', 982),
      medium,
      mediumTotal: getCatalog('Medium', 2166),
      hard,
      hardTotal: getCatalog('Hard', 1004),
      contestRating: contest?.rating ? Math.round(contest.rating) : 0,
      contestsAttended: contest?.attendedContestsCount || 0,
      contestSolved,
      globalRanking: user.profile?.ranking || 0,
      badgesCount: badges.length,
      annualSubmissions,
    },
    topics,
    badges,
    activities,
    practiceHistory,
  };
}

async function fetchGeeksforGeeks() {
  const handle = PLATFORM_HANDLES.geeksforgeeks;
  const [subJson, html, catBasic, catEasy, catMed, catHard] = await Promise.all([
    fetchJson('https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle, requestType: '', year: '', month: '' }),
    }),
    fetchText(`https://www.geeksforgeeks.org/profile/${handle}`).catch(() => ''),
    fetchJson('https://practiceapi.geeksforgeeks.org/api/vr/problems/?pageMode=explore&page=1&difficulty=-1').catch(() => null),
    fetchJson('https://practiceapi.geeksforgeeks.org/api/vr/problems/?pageMode=explore&page=1&difficulty=0').catch(() => null),
    fetchJson('https://practiceapi.geeksforgeeks.org/api/vr/problems/?pageMode=explore&page=1&difficulty=1').catch(() => null),
    fetchJson('https://practiceapi.geeksforgeeks.org/api/vr/problems/?pageMode=explore&page=1&difficulty=2').catch(() => null),
  ]);

  const result = subJson?.result || {};
  const countBucket = (k) => (result[k] && typeof result[k] === 'object' ? Object.keys(result[k]).length : 0);

  const school = countBucket('School');
  const basic = countBucket('Basic');
  const easy = countBucket('Easy');
  const medium = countBucket('Medium');
  const hard = countBucket('Hard');
  const computedTotal = school + basic + easy + medium + hard;

  // Build qualifying activity events & practice history strictly from GFG user_subtime timestamps (IST)
  const activities = [];
  const practiceHistory = [];
  const solvedSlugs = new Set();
  for (const bucket of ['School', 'Basic', 'Easy', 'Medium', 'Hard']) {
    const items = result[bucket];
    if (!items || typeof items !== 'object') continue;
    const difficulty =
      bucket === 'Hard' || bucket === 'Medium' || bucket === 'Easy' ? bucket : 'Basic';
    for (const [id, entry] of Object.entries(items)) {
      if (entry?.slug && typeof entry.slug === 'string') {
        solvedSlugs.add(entry.slug);
      }
      const subtime = entry?.user_subtime;
      if (!subtime || typeof subtime !== 'string') continue;
      // GFG timestamps are recorded in IST (YYYY-MM-DD HH:mm:ss)
      const dateOnly = subtime.slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
        activities.push({
          id: `gfg-${bucket}-${id}`,
          platform: 'geeksforgeeks',
          occurredAt: dateOnly,
          solvedCount: 1,
          accepted: true,
        });
        if (entry?.pname && entry?.slug) {
          const isoWithIst = subtime.includes(' ')
            ? `${subtime.replace(' ', 'T')}+05:30`
            : `${dateOnly}T00:00:00+05:30`;
          const dt = new Date(isoWithIst);
          practiceHistory.push({
            id: `gfg-ph-${bucket}-${id}`,
            platform: 'geeksforgeeks',
            title: String(entry.pname).trim(),
            url: safeHttps(`https://www.geeksforgeeks.org/problems/${entry.slug}/1`),
            difficulty,
            submittedAt: Number.isNaN(dt.getTime()) ? `${dateOnly}T00:00:00.000Z` : dt.toISOString(),
            status: 'Accepted',
            submissions: 1,
            _slug: String(entry.slug),
          });
        }
      }
    }
  }

  // Fetch topic_tags for solved GFG problems in parallel batches of 8 (cap 40 for speed)
  const gfgTopicMap = {};
  const gfgSlugTopics = {};
  const slugList = Array.from(solvedSlugs).slice(0, 40);
  const BATCH_SIZE = 8;
  for (let i = 0; i < slugList.length; i += BATCH_SIZE) {
    const batch = slugList.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.allSettled(
      batch.map((slug) =>
        fetchJson(`https://practiceapi.geeksforgeeks.org/api/vr/problems/${encodeURIComponent(slug)}/`),
      ),
    );
    batch.forEach((slug, idx) => {
      const res = batchResults[idx];
      if (res.status !== 'fulfilled') return;
      const tags = res.value?.results?.tags?.topic_tags;
      if (!Array.isArray(tags)) return;
      const cleaned = [];
      for (const tag of tags) {
        if (typeof tag === 'string' && tag.trim()) {
          const t = tag.trim();
          cleaned.push(t);
          gfgTopicMap[t] = (gfgTopicMap[t] || 0) + 1;
        }
      }
      if (cleaned.length > 0) gfgSlugTopics[slug] = cleaned;
    });
  }
  const finalizedPracticeHistory = practiceHistory.map(({ _slug, ...rest }) => {
    const itemTopics = _slug ? gfgSlugTopics[_slug] : undefined;
    return itemTopics && itemTopics.length > 0 ? { ...rest, topics: itemTopics } : rest;
  });
  const topics = Object.entries(gfgTopicMap).map(([topic, count]) => ({ topic, count }));

  const htmlSolved = Number(html.match(/total_problems_solved\\?":\s*(\d+)/)?.[1] || 0);
  const instRank = Number(html.match(/institute_rank\\?":\s*(\d+)/)?.[1] || 0);
  const codingScore = Number(html.match(/\\"score\\":\s*(\d+)/)?.[1] || html.match(/"score":\s*(\d+)/)?.[1] || 0);

  return {
    stats: {
      solved: computedTotal || htmlSolved,
      codingScore,
      basic: school + basic,
      easy,
      medium,
      hard,
      basicTotal: Number(catBasic?.total || 466),
      easyTotal: Number(catEasy?.total || 1041),
      mediumTotal: Number(catMed?.total || 1174),
      hardTotal: Number(catHard?.total || 240),
      instituteRank: instRank > 0 ? instRank : null,
      badgesCount: 0,
    },
    topics,
    activities,
    practiceHistory: finalizedPracticeHistory,
  };
}

async function fetchHackerRank() {
  const handle = PLATFORM_HANDLES.hackerrank;
  const [json, recentJson] = await Promise.all([
    fetchJson(`https://www.hackerrank.com/rest/hackers/${handle}/badges`, {
      headers: { Accept: 'application/json' },
    }),
    fetchJson(`https://www.hackerrank.com/rest/hackers/${handle}/recent_challenges?limit=30`, {
      headers: { Accept: 'application/json' },
    }).catch(() => ({ models: [] })),
  ]);

  const models = Array.isArray(json?.models) ? json.models : [];
  let totalSolved = 0;
  const skills = [];
  const badges = [];

  for (const m of models) {
    if (typeof m.solved === 'number') totalSolved += m.solved;
    if (m.badge_name) skills.push(m.badge_name);
    if (m.stars > 0 || m.solved > 0) {
      badges.push({
        id: `hr-${m.badge_type || m.badge_name}`,
        title: m.badge_name || 'HackerRank Badge',
        platform: 'hackerrank',
        imageLabel: m.badge_short_name || m.badge_name || 'HR',
        subtitle: `${m.stars || 0}★ • ${m.solved || 0} solved`,
        stars: m.stars || 0,
        solved: m.solved || 0,
        sourceUrl: `https://www.hackerrank.com/profile/${handle}`,
      });
    }
  }

  const recentModels = Array.isArray(recentJson?.models) ? recentJson.models : [];
  const practiceHistory = recentModels
    .filter((item) => item?.name && item?.created_at)
    .map((item, idx) => ({
      id: `hr-ph-${item.ch_slug || idx}`,
      platform: 'hackerrank',
      title: String(item.name).trim(),
      url: safeHttps(
        item.url
          ? item.url.startsWith('http')
            ? item.url
            : `https://www.hackerrank.com${item.url}`
          : `https://www.hackerrank.com/profile/${handle}`
      ),
      submittedAt: new Date(item.created_at).toISOString(),
      status: 'Accepted',
      submissions: 1,
    }));

  return {
    stats: {
      solved: totalSolved,
      skills,
      badgesCount: badges.length,
      certificatesCount: 0,
    },
    badges,
    practiceHistory,
  };
}

function parseCodeChefTimeToIso(raw) {
  // e.g. "09:54 PM 23/12/26" (IST)
  const m = String(raw || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)\s+(\d{1,2})\/(\d{1,2})\/(\d{2,4})/i);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = Number(m[2]);
  const ampm = m[3].toUpperCase();
  const day = Number(m[4]);
  const month = Number(m[5]);
  const year = m[6].length === 2 ? 2000 + Number(m[6]) : Number(m[6]);
  if (ampm === 'PM' && hour < 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00+05:30`;
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime()) ? null : dt.toISOString();
}

async function fetchCodeChef() {
  const handle = PLATFORM_HANDLES.codechef;
  const [html, recentJson] = await Promise.all([
    fetchText(`https://www.codechef.com/users/${handle}`),
    fetchJson(`https://www.codechef.com/recent/user?page=0&user_handle=${encodeURIComponent(handle)}`, {
      headers: { Accept: 'application/json' },
    }).catch(() => null),
  ]);

  const rating = Number(html.match(/class="rating-number">\s*(\d+)/)?.[1] || 0);
  const maxRating = Number(html.match(/Highest Rating\s*(\d+)/)?.[1] || rating);
  const starRaw = html.match(/class="rating-star"[^>]*>([\s\S]*?)<\/span>/)?.[1] || '';
  const stars = (starRaw.match(/&#9733;|★/g) || []).length || (rating >= 1400 ? 2 : rating > 0 ? 1 : 0);
  const globalRank = Number(html.match(/ratings\/all">\s*<strong>\s*(\d+)\s*<\/strong>/i)?.[1] || 0);
  const problemsSolved = Number(html.match(/Total Problems Solved:\s*(\d+)/i)?.[1] || 0);
  let contestsAttended = Number(html.match(/Contests\s*\((\d+)\)/i)?.[1] || 0);
  if (contestsAttended === 0) {
    const ratingArrMatch = html.match(/var\s+all_rating\s*=\s*(\[[\s\S]*?\]);/i);
    if (ratingArrMatch) {
      try {
        const parsedRatings = JSON.parse(ratingArrMatch[1]);
        if (Array.isArray(parsedRatings)) {
          contestsAttended = parsedRatings.length;
        }
      } catch {
        // Ignore malformed inline JSON
      }
    }
  }

  // Guard against anti-bot / empty / changed HTML pages returning HTTP 200 with all zeros
  if (rating === 0 && globalRank === 0 && problemsSolved === 0 && contestsAttended === 0) {
    throw new Error('CodeChef profile HTML did not contain valid stats');
  }

  const practiceMap = new Map();
  const contentHtml = typeof recentJson?.content === 'string' ? recentJson.content : '';
  const rowMatches = contentHtml.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  for (const row of rowMatches) {
    const timeRaw = row.match(/title='([^']+\d{2}\/\d{2}\/\d{2,4})'/i)?.[1] || '';
    const probMatch = row.match(/href=['"]([^'"]*\/problems\/([^'"?]+))['"][^>]*>([^<]+)<\/a>/i);
    if (!probMatch || !timeRaw) continue;
    const submittedAt = parseCodeChefTimeToIso(timeRaw);
    if (!submittedAt) continue;
    const url = safeHttps(
      probMatch[1].startsWith('http') ? probMatch[1] : `https://www.codechef.com${probMatch[1]}`
    );
    const code = probMatch[2].trim();
    const title = probMatch[3].trim();
    const isAccepted = /title='accepted'/i.test(row) || /tick-icon/i.test(row) || /100/.test(row);
    const status = isAccepted ? 'Accepted' : 'Attempted';
    const existing = practiceMap.get(code);
    if (existing) {
      existing.submissions += 1;
      if (isAccepted) existing.status = 'Accepted';
      if (new Date(submittedAt) > new Date(existing.submittedAt)) {
        existing.submittedAt = submittedAt;
      }
    } else {
      practiceMap.set(code, {
        id: `cc-ph-${code}`,
        platform: 'codechef',
        title,
        url,
        submittedAt,
        status,
        submissions: 1,
      });
    }
  }
  const practiceHistory = Array.from(practiceMap.values());

  return {
    stats: {
      rating,
      maxRating,
      stars,
      contestsAttended,
      globalRank,
      problemsSolved,
      latestContest: {
        name: contestsAttended > 0 ? 'Latest Rated Contest' : 'No contests yet',
        date: '',
        rank: globalRank,
        rating,
      },
      ratingHistory: rating > 0 ? [{ label: 'Now', rating, date: 'Current' }] : [],
    },
    practiceHistory,
  };
}

async function fetchCredly() {
  const handle = PLATFORM_HANDLES.credly;
  const json = await fetchJson(`https://www.credly.com/users/${handle}/badges.json`, {
    headers: { Accept: 'application/json' },
  });
  const data = Array.isArray(json?.data) ? json.data : [];

  const credentials = data.map((b, idx) => {
    const title = b.badge_template?.name || 'Verified Credential';
    const issuer = b.issuer?.entities?.[0]?.entity?.name || 'Credly Issuer';
    const badgeUrl = `https://www.credly.com/badges/${b.id}/public_url`;
    return {
      id: `credly-${b.id}`,
      title,
      issuer,
      issueDate: formatMonthYear(b.issued_at_date),
      expirationDate: b.expires_at_date ? formatMonthYear(b.expires_at_date) : null,
      credentialId: b.id,
      verificationUrl: safeHttps(badgeUrl, `https://www.credly.com/users/${handle}`),
      credlyUrl: `https://www.credly.com/users/${handle}`,
      badgeCode: makeBadgeCode(title),
      imageUrl: safeHttps(b.image_url) || undefined,
      isRecent: idx < 4,
    };
  });

  return { credentials };
}

function classifyCodeforcesRating(rating) {
  if (typeof rating !== 'number' || rating <= 1200) return 'easy';
  if (rating <= 1800) return 'medium';
  return 'hard';
}

async function fetchCodeforces(catalogTotals) {
  const handle = PLATFORM_HANDLES.codeforces;
  const [infoJson, ratingJson, statusJson] = await Promise.all([
    fetchJson(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
    fetchJson(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`).catch(() => ({ result: [] })),
    fetchJson(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}`).catch(() => ({ result: [] })),
  ]);

  const user = infoJson?.result?.[0];
  if (!user) throw new Error('Codeforces user not found');

  const ratings = Array.isArray(ratingJson?.result) ? ratingJson.result : [];
  const contestsAttended = ratings.length;
  const bestRank =
    contestsAttended > 0
      ? Math.min(...ratings.map((c) => Number(c.rank)).filter((n) => Number.isFinite(n) && n > 0))
      : undefined;

  const easyTotal = catalogTotals?.easyTotal ?? DEFAULT_CATALOG.codeforces.easyTotal;
  const mediumTotal = catalogTotals?.mediumTotal ?? DEFAULT_CATALOG.codeforces.mediumTotal;
  const hardTotal = catalogTotals?.hardTotal ?? DEFAULT_CATALOG.codeforces.hardTotal;

  let cfEasy = 0;
  let cfMedium = 0;
  let cfHard = 0;
  const solvedSet = new Set();
  const contestSolvedSet = new Set();
  const cfSubCounts = {};
  const cfTopicMap = {};
  const activities = [];
  const practiceHistory = [];
  const cfSubs = Array.isArray(statusJson?.result) ? statusJson.result : [];
  for (const sub of cfSubs) {
    if (sub?.problem?.name) {
      const k = `${sub.problem.contestId ?? ''}-${sub.problem.index ?? ''}-${sub.problem.name}`;
      cfSubCounts[k] = (cfSubCounts[k] || 0) + 1;
    }
  }
  for (const sub of cfSubs) {
    if (sub?.verdict === 'OK' && sub?.problem?.name) {
      const key = `${sub.problem.contestId ?? ''}-${sub.problem.index ?? ''}-${sub.problem.name}`;
      if (!solvedSet.has(key)) {
        solvedSet.add(key);
        const bucket = classifyCodeforcesRating(sub.problem.rating);
        if (bucket === 'easy') cfEasy += 1;
        else if (bucket === 'medium') cfMedium += 1;
        else cfHard += 1;
        if (Array.isArray(sub.problem.tags)) {
          for (const tag of sub.problem.tags) {
            if (typeof tag === 'string' && tag.trim()) {
              cfTopicMap[tag.trim()] = (cfTopicMap[tag.trim()] || 0) + 1;
            }
          }
        }
        if (typeof sub.creationTimeSeconds === 'number') {
          const iso = new Date(sub.creationTimeSeconds * 1000).toISOString();
          activities.push({
            id: `cf-${sub.id ?? key}`,
            platform: 'codeforces',
            occurredAt: iso,
            solvedCount: 1,
            accepted: true,
          });
          const probUrl =
            sub.problem.contestId && sub.problem.index
              ? `https://codeforces.com/problemset/problem/${sub.problem.contestId}/${sub.problem.index}`
              : `https://codeforces.com/profile/${handle}`;
          const cfItemTopics = Array.isArray(sub.problem.tags)
            ? sub.problem.tags
                .filter((t) => typeof t === 'string' && t.trim())
                .map((t) => t.trim())
            : [];
          practiceHistory.push({
            id: `cf-ph-${sub.id ?? key}`,
            platform: 'codeforces',
            title: sub.problem.index
              ? `${sub.problem.index}. ${sub.problem.name}`
              : String(sub.problem.name),
            url: safeHttps(probUrl),
            difficulty: bucket === 'hard' ? 'Hard' : bucket === 'medium' ? 'Medium' : 'Easy',
            submittedAt: iso,
            status: 'Accepted',
            submissions: cfSubCounts[key] || 1,
            ...(cfItemTopics.length > 0 ? { topics: cfItemTopics } : {}),
          });
        }
      }
      if (sub?.author?.participantType === 'CONTESTANT') {
        contestSolvedSet.add(key);
      }
    }
  }
  const topics = Object.entries(cfTopicMap).map(([topic, count]) => ({ topic, count }));

  return {
    stats: {
      rating: typeof user.rating === 'number' ? user.rating : 0,
      maxRating: typeof user.maxRating === 'number' ? user.maxRating : 0,
      rank: user.rank ? String(user.rank).replace(/\b\w/g, (c) => c.toUpperCase()) : 'Unrated',
      contestsAttended,
      problemsSolved: solvedSet.size,
      contestSolved: contestSolvedSet.size,
      easy: cfEasy,
      easyTotal,
      medium: cfMedium,
      mediumTotal,
      hard: cfHard,
      hardTotal,
      ...(Number.isFinite(bestRank) ? { bestRank } : {}),
    },
    topics,
    activities,
    practiceHistory,
  };
}

const TOPIC_ALIASES = {
  arrays: 'Array',
  array: 'Array',
  strings: 'String',
  string: 'String',
  mathematical: 'Math',
  mathematics: 'Math',
  math: 'Math',
  sorting: 'Sorting',
  sortings: 'Sorting',
  hash: 'Hash Table',
  hashing: 'Hash Table',
  'hash table': 'Hash Table',
  'bit magic': 'Bit Manipulation',
  bitmasks: 'Bit Manipulation',
  'bit manipulation': 'Bit Manipulation',
  greedy: 'Greedy',
  recursion: 'Recursion',
  'two pointers': 'Two Pointers',
  'two-pointer-algorithm': 'Two Pointers',
  'binary search': 'Binary Search',
  'dynamic programming': 'Dynamic Programming',
  dp: 'Dynamic Programming',
  simulation: 'Simulation',
  implementation: 'Implementation',
  'number theory': 'Number Theory',
  'brute force': 'Brute Force',
  'data structures': 'Data Structures',
};

function normalizeTopicName(raw) {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return '';
  const mapped = TOPIC_ALIASES[cleaned.toLowerCase()];
  if (mapped) return mapped;
  return cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
}

function mergeTopics(...lists) {
  const merged = {};
  for (const list of lists) {
    for (const item of list || []) {
      const name = normalizeTopicName(item?.topic);
      const count = Number(item?.count) || 0;
      if (!name || count <= 0) continue;
      merged[name] = (merged[name] || 0) + count;
    }
  }
  return Object.entries(merged)
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Fetches all 7 platforms in parallel. Partial failures degrade gracefully
 * while reporting which sources succeeded.
 */
/**
 * Permanently merges newly fetched practiceHistory items with previously saved
 * items (keyed by id), so older LeetCode / CodeChef problems never disappear
 * once they fall off the platform's public "recent submissions" cap.
 */
export function mergePracticeHistory(previous = [], fresh = []) {
  const byId = new Map();
  if (Array.isArray(previous)) {
    for (const item of previous) {
      if (item && typeof item.id === 'string' && item.id) {
        byId.set(item.id, item);
      }
    }
  }
  if (Array.isArray(fresh)) {
    for (const item of fresh) {
      if (!item || typeof item.id !== 'string' || !item.id) continue;
      const prev = byId.get(item.id);
      if (!prev) {
        byId.set(item.id, item);
        continue;
      }
      const prevTs = Date.parse(prev.submittedAt) || 0;
      const nextTs = Date.parse(item.submittedAt) || 0;
      const useFreshTime = !item.timeUnknown && (prev.timeUnknown || nextTs >= prevTs);
      byId.set(item.id, {
        ...prev,
        ...item,
        submittedAt: useFreshTime ? item.submittedAt : prev.submittedAt,
        ...(useFreshTime ? (item.timeUnknown ? { timeUnknown: true } : {}) : prev.timeUnknown ? { timeUnknown: true } : {}),
        submissions: Math.max(Number(prev.submissions) || 0, Number(item.submissions) || 0) || 1,
        topics:
          Array.isArray(item.topics) && item.topics.length > 0
            ? item.topics
            : prev.topics,
        venue: prev.venue === 'college' ? 'college' : item.venue ?? prev.venue,
        category: item.category ?? prev.category,
      });
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => (Date.parse(b.submittedAt) || 0) - (Date.parse(a.submittedAt) || 0)
  );
}

export async function fetchAllLivePortfolioData() {
  const catalog = await loadPlatformCatalog();
  const results = await Promise.allSettled([
    fetchGitHub(),
    fetchLeetCode(),
    fetchGeeksforGeeks(),
    fetchHackerRank(),
    fetchCodeChef(),
    fetchCredly(),
    fetchCodeforces(catalog.codeforces),
  ]);

  const [gh, lc, gfg, hr, cc, credly, cf] = results.map((r) =>
    r.status === 'fulfilled' ? r.value : null
  );

  const sources = {
    github: results[0].status === 'fulfilled',
    leetcode: results[1].status === 'fulfilled',
    geeksforgeeks: results[2].status === 'fulfilled',
    hackerrank: results[3].status === 'fulfilled',
    codechef: results[4].status === 'fulfilled',
    credly: results[5].status === 'fulfilled',
    codeforces: results[6].status === 'fulfilled',
  };

  // Merge eligible streak activities (LeetCode + GeeksforGeeks + Codeforces)
  const activities = [
    ...(lc?.activities || []),
    ...(gfg?.activities || []),
    ...(cf?.activities || []),
  ];

  // Merge coding-platform badges (kept separate from Credly professional certifications)
  const badges = [
    ...(hr?.badges || []),
    ...(lc?.badges || []),
  ];

  // Merge DSA topic tags from LeetCode + GeeksforGeeks + Codeforces
  const topics = mergeTopics(lc?.topics, gfg?.topics, cf?.topics);

  // Merge per-problem Practice History across all 5 coding platforms (newest first)
  // NOTE: `activities` / box chart / streaks stay strictly LeetCode + GFG + Codeforces!
  const practiceHistory = [
    ...(lc?.practiceHistory || []),
    ...(gfg?.practiceHistory || []),
    ...(cf?.practiceHistory || []),
    ...(hr?.practiceHistory || []),
    ...(cc?.practiceHistory || []),
  ].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  return {
    fetchedAt: new Date().toISOString(),
    sources,
    github: gh?.stats || null,
    projects: gh?.projects || [],
    leetcode: lc?.stats || null,
    topics,
    geeksforgeeks: gfg?.stats || null,
    hackerrank: hr?.stats || null,
    codechef: cc?.stats || null,
    codeforces: cf?.stats || null,
    badges,
    credentials: credly?.credentials || [],
    activities,
    practiceHistory,
  };
}
