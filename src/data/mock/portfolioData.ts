import type {
  ActivityEvent,
  CodeChefStats,
  CodeforcesStats,
  ContactInfo,
  CredlyCredential,
  DsaTopicStat,
  GfgStats,
  GitHubStats,
  HackerRankStats,
  LeetCodeStats,
  PlatformBadge,
  PlatformProfile,
  ProjectItem,
  UserProfile,
} from '../../core/types';

/**
 * DEMO DATA ONLY — Not real live statistics, certificates, or project links.
 * Replace via verified platform adapters (Phase 14) or user-supplied data.
 */
export const DEMO_REFERENCE_DATE = '2026-12-25';

export const DEMO_USER_PROFILE: UserProfile = {
  fullName: 'Ujjawal Patel',
  shortName: 'UJJAWAL',
  handle: '@Ujjup',
  verified: true,
  badgeLabel: 'Developer • Competitive Programmer',
  interests: ['AI/ML', 'Machine Learning', 'Data Science'],
  location: 'India',
  education: 'Gyan Ganga Institute of Technology and Sciences Jabalpur (MP)',
  about:
    'Focused on building intelligent full-stack software, sharpening data structures & algorithms, and tracking daily problem-solving consistency.',
  portraitSrc: '/images/ujjawal-portrait.png',
  isDemoData: true,
};

export const DEMO_CONTACT: ContactInfo = {
  email: 'patelujjawal98@gmail.com',
  githubUrl: 'https://github.com/UjpCracks',
  linkedinUrl: 'https://www.linkedin.com/in/ujjawal-patel-3a5730329',
  xUrl: 'https://x.com/UjjawalPat68300',
};

export const DEMO_LEETCODE_STATS: LeetCodeStats = {
  solved: 100,
  easy: 62,
  easyTotal: 982,
  medium: 32,
  mediumTotal: 2166,
  hard: 6,
  hardTotal: 1004,
  contestRating: 1482,
  globalRanking: 142310,
  badgesCount: 2,
  annualSubmissions: 214,
};

export const DEMO_GFG_STATS: GfgStats = {
  solved: 80,
  codingScore: 420,
  basic: 18,
  easy: 41,
  medium: 19,
  hard: 2,
  instituteRank: 34,
  badgesCount: 1,
};

export const DEMO_HACKERRANK_STATS: HackerRankStats = {
  solved: 50,
  skills: ['SQL', 'Python', 'C++', 'Problem Solving'],
  badgesCount: 3,
  certificatesCount: 2,
};

export const DEMO_CODECHEF_STATS: CodeChefStats = {
  rating: 763,
  maxRating: 763,
  stars: 1,
  contestsAttended: 1,
  globalRank: 15079,
  problemsSolved: 30,
  latestContest: {
    name: 'Starters 270 (Rated)',
    date: '23 Dec 2026',
    rank: 15079,
    rating: 763,
  },
  ratingHistory: [
    { label: 'S1', rating: 750, date: '10 Nov' },
    { label: 'S2', rating: 756, date: '24 Nov' },
    { label: 'S3', rating: 754, date: '08 Dec' },
    { label: 'S4', rating: 763, date: '23 Dec' },
  ],
};

export const DEMO_CODEFORCES_STATS: CodeforcesStats = {
  rating: 912,
  maxRating: 940,
  rank: 'Newbie',
  contestsAttended: 4,
  problemsSolved: 20,
};

export const DEMO_GITHUB_STATS: GitHubStats = {
  publicRepos: 18,
  followers: 14,
  stars: 22,
  publicContributions: 196,
  topLanguages: [
    { name: 'TypeScript', share: 38 },
    { name: 'Python', share: 34 },
    { name: 'C++', share: 18 },
    { name: 'SQL', share: 10 },
  ],
  recentActivity: [
    { repo: 'portfolio-analytics', summary: 'Added IST streak engine tests', date: '24 Dec 2026' },
    { repo: 'ml-experiments', summary: 'Benchmarking tabular pipelines', date: '19 Dec 2026' },
    { repo: 'dsa-journal', summary: 'Documented DP & graph patterns', date: '12 Dec 2026' },
  ],
};

export const DEMO_PLATFORM_PROFILES: PlatformProfile[] = [
  {
    id: 'leetcode',
    name: 'LeetCode',
    category: 'problem-solving',
    username: '@UjjuP',
    profileUrl: 'https://leetcode.com/u/UjjuP/',
    verified: true,
    solvedCount: DEMO_LEETCODE_STATS.solved,
    rating: DEMO_LEETCODE_STATS.contestRating,
    metrics: [
      { label: 'Solved', value: DEMO_LEETCODE_STATS.solved },
      { label: 'Easy / Med / Hard', value: `${DEMO_LEETCODE_STATS.easy} / ${DEMO_LEETCODE_STATS.medium} / ${DEMO_LEETCODE_STATS.hard}` },
      { label: 'Contest Rating', value: DEMO_LEETCODE_STATS.contestRating },
    ],
  },
  {
    id: 'geeksforgeeks',
    name: 'GeeksforGeeks',
    category: 'problem-solving',
    username: '@patelujjegx5',
    profileUrl: 'https://www.geeksforgeeks.org/profile/patelujjegx5',
    verified: true,
    solvedCount: DEMO_GFG_STATS.solved,
    metrics: [
      { label: 'Solved', value: DEMO_GFG_STATS.solved },
      { label: 'Coding Score', value: DEMO_GFG_STATS.codingScore },
      { label: 'Institute Rank', value: `#${DEMO_GFG_STATS.instituteRank}` },
    ],
  },
  {
    id: 'hackerrank',
    name: 'HackerRank',
    category: 'problem-solving',
    username: '@patelujjawal98',
    profileUrl: 'https://www.hackerrank.com/profile/patelujjawal98',
    verified: true,
    solvedCount: DEMO_HACKERRANK_STATS.solved,
    metrics: [
      { label: 'Problems', value: DEMO_HACKERRANK_STATS.solved },
      { label: 'Badges', value: DEMO_HACKERRANK_STATS.badgesCount },
      { label: 'Certificates', value: DEMO_HACKERRANK_STATS.certificatesCount },
    ],
  },
  {
    id: 'codechef',
    name: 'CodeChef',
    category: 'problem-solving',
    username: '@ujjawalp',
    profileUrl: 'https://www.codechef.com/users/ujjawalp',
    verified: true,
    solvedCount: DEMO_CODECHEF_STATS.problemsSolved,
    rating: DEMO_CODECHEF_STATS.rating,
    maxRating: DEMO_CODECHEF_STATS.maxRating,
    stars: DEMO_CODECHEF_STATS.stars,
    contestsAttended: DEMO_CODECHEF_STATS.contestsAttended,
    metrics: [
      { label: 'Rating', value: DEMO_CODECHEF_STATS.rating },
      { label: 'Stars', value: `${DEMO_CODECHEF_STATS.stars}★` },
      { label: 'Contests', value: DEMO_CODECHEF_STATS.contestsAttended },
    ],
  },
  {
    id: 'codeforces',
    name: 'Codeforces',
    category: 'problem-solving',
    username: '@ujjup',
    profileUrl: 'https://codeforces.com/profile/ujjup',
    verified: true,
    solvedCount: DEMO_CODEFORCES_STATS.problemsSolved,
    rating: DEMO_CODEFORCES_STATS.rating,
    maxRating: DEMO_CODEFORCES_STATS.maxRating,
    rankLabel: DEMO_CODEFORCES_STATS.rank,
    contestsAttended: DEMO_CODEFORCES_STATS.contestsAttended,
    metrics: [
      { label: 'Rating', value: DEMO_CODEFORCES_STATS.rating },
      { label: 'Rank', value: DEMO_CODEFORCES_STATS.rank },
      { label: 'Solved', value: DEMO_CODEFORCES_STATS.problemsSolved },
    ],
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'development',
    username: '@UjpCracks',
    profileUrl: 'https://github.com/UjpCracks',
    verified: true,
    metrics: [
      { label: 'Public Repos', value: DEMO_GITHUB_STATS.publicRepos },
      { label: 'Stars', value: DEMO_GITHUB_STATS.stars },
      { label: 'Contributions', value: DEMO_GITHUB_STATS.publicContributions },
    ],
  },
  {
    id: 'kaggle',
    name: 'Kaggle',
    category: 'development',
    username: '@ujjupat',
    profileUrl: 'https://www.kaggle.com/ujjupat',
    verified: true,
    metrics: [
      { label: 'Notebooks', value: 0 },
      { label: 'Datasets', value: 0 },
    ],
  },
];

export const DEMO_DSA_TOPICS: DsaTopicStat[] = [
  { topic: 'Arrays', count: 38 },
  { topic: 'Math', count: 29 },
  { topic: 'Strings', count: 24 },
  { topic: 'Algorithms', count: 19 },
  { topic: 'Sorting', count: 16 },
  { topic: 'HashMap & Set', count: 14 },
  { topic: 'Two Pointers', count: 11 },
  { topic: 'Bit Manipulation', count: 9 },
  { topic: 'Recursion & DP', count: 8 },
  { topic: 'Divide & Conquer', count: 6 },
];

export const DEMO_PLATFORM_BADGES: PlatformBadge[] = [
  {
    id: 'b-hr-sql',
    title: 'SQL Badge (Demo)',
    platform: 'hackerrank',
    imageLabel: 'SQL',
    subtitle: 'Bronze • Demo',
    achievedAt: 'Nov 2026',
  },
  {
    id: 'b-hr-py',
    title: 'Python Badge (Demo)',
    platform: 'hackerrank',
    imageLabel: 'PY',
    subtitle: 'Bronze • Demo',
    achievedAt: 'Nov 2026',
  },
  {
    id: 'b-hr-cpp',
    title: 'C++ Badge (Demo)',
    platform: 'hackerrank',
    imageLabel: 'C++',
    subtitle: 'Bronze • Demo',
    achievedAt: 'Dec 2026',
  },
  {
    id: 'b-lc-dec',
    title: 'Monthly Challenge (Demo)',
    platform: 'leetcode',
    imageLabel: 'LC',
    subtitle: 'LeetCode • Demo',
    achievedAt: 'Dec 2026',
  },
  {
    id: 'b-gfg-streak',
    title: 'Consistent Coder (Demo)',
    platform: 'geeksforgeeks',
    imageLabel: 'GFG',
    subtitle: 'GeeksforGeeks • Demo',
    achievedAt: 'Dec 2026',
  },
];

export const DEMO_CREDLY_CREDENTIALS: CredlyCredential[] = [
  {
    id: 'cred-1',
    title: 'Placeholder — Cloud Foundations Credential',
    issuer: 'Issuing Organization (Pending Credly Sync)',
    issueDate: 'Dec 2026',
    expirationDate: null,
    credentialId: 'DEMO-CRED-001',
    verificationUrl: 'https://www.credly.com/users/ujjawal-patel.dfc86c92',
    credlyUrl: 'https://www.credly.com/users/ujjawal-patel.dfc86c92',
    badgeCode: 'CLD',
    isRecent: true,
  },
  {
    id: 'cred-2',
    title: 'Placeholder — Data Science Essentials',
    issuer: 'Issuing Organization (Pending Credly Sync)',
    issueDate: 'Oct 2026',
    expirationDate: null,
    credentialId: 'DEMO-CRED-002',
    verificationUrl: 'https://www.credly.com/users/ujjawal-patel.dfc86c92',
    credlyUrl: 'https://www.credly.com/users/ujjawal-patel.dfc86c92',
    badgeCode: 'DS',
    isRecent: true,
  },
  {
    id: 'cred-3',
    title: 'Placeholder — Python Programming Verified Badge',
    issuer: 'Issuing Organization (Pending Credly Sync)',
    issueDate: 'Aug 2026',
    expirationDate: 'Aug 2029',
    credentialId: 'DEMO-CRED-003',
    verificationUrl: 'https://www.credly.com/users/ujjawal-patel.dfc86c92',
    credlyUrl: 'https://www.credly.com/users/ujjawal-patel.dfc86c92',
    badgeCode: 'PY',
    isRecent: false,
  },
];

export const DEMO_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    name: 'Placeholder Project — Coding Analytics Engine',
    description:
      'Live GitHub repositories from @UjpCracks will load automatically when online.',
    technologies: ['TypeScript', 'React', 'Tailwind CSS', 'Vitest'],
    status: 'Prototype',
    repoUrl: 'https://github.com/UjpCracks',
    screenshotLabel: 'ANALYTICS UI PREVIEW',
  },
  {
    id: 'proj-2',
    name: 'Placeholder Project — ML Pipeline Workspace',
    description:
      'Replace with your real AI/ML or Data Science project. Keep real deployment URLs verified before publishing.',
    technologies: ['Python', 'FastAPI', 'PostgreSQL', 'Scikit-learn'],
    status: 'In Progress',
    repoUrl: 'https://github.com/UjpCracks',
    screenshotLabel: 'ML PIPELINE PREVIEW',
  },
  {
    id: 'proj-3',
    name: 'Placeholder Project — Full-Stack Web App',
    description:
      'Replace with your real full-stack application summary, key outcomes, and live link once ready.',
    technologies: ['React', 'Node.js', 'REST API', 'SQL'],
    status: 'Completed',
    repoUrl: 'https://github.com/UjpCracks',
    screenshotLabel: 'WEB APP PREVIEW',
  },
];

/**
 * Deterministic DEMO activity log (IST dates ending 2026-12-25).
 * Includes:
 * - Current streak of 11 days (15 Dec – 25 Dec 2026) on LC + GFG
 * - Completed streak of 14 days (24 Nov – 07 Dec 2026) -> ALL-TIME LONGEST
 * - Completed streak of 6 days (10 Nov – 15 Nov 2026)
 * - Completed streak of 5 days (18 Oct – 22 Oct 2026)
 * - Excluded platform events (HackerRank, CodeChef, Codeforces, GitHub) on
 *   missed gap days (e.g., 10 Dec, 11 Dec, 14 Dec) to prove they NEVER turn
 *   heatmap boxes green or bridge broken streaks.
 */
function createRangeEvents(
  prefix: string,
  dates: string[],
  platform: 'leetcode' | 'geeksforgeeks',
  counts: number[]
): ActivityEvent[] {
  return dates.map((date, idx) => ({
    id: `${prefix}-${date}-${platform}`,
    platform,
    occurredAt: date,
    solvedCount: counts[idx % counts.length],
    accepted: true,
  }));
}

function dateRange(startIso: string, endIso: string): string[] {
  const result: string[] = [];
  const start = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  const cur = new Date(start);
  while (cur <= end) {
    result.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return result;
}

export const DEMO_ACTIVITY_EVENTS: ActivityEvent[] = [
  // Scattered earlier qualifying days
  { id: 'early-1', platform: 'leetcode', occurredAt: '2026-06-14', solvedCount: 2, accepted: true },
  { id: 'early-2', platform: 'geeksforgeeks', occurredAt: '2026-07-08', solvedCount: 3, accepted: true },
  { id: 'early-3', platform: 'leetcode', occurredAt: '2026-08-22', solvedCount: 1, accepted: true },
  { id: 'early-4', platform: 'geeksforgeeks', occurredAt: '2026-09-11', solvedCount: 4, accepted: true },
  { id: 'early-5', platform: 'leetcode', occurredAt: '2026-09-12', solvedCount: 2, accepted: true },

  // Previous completed streak: 5 days (18 Oct – 22 Oct 2026)
  ...createRangeEvents('oct', dateRange('2026-10-18', '2026-10-22'), 'geeksforgeeks', [1, 2, 1, 3, 2]),

  // Previous completed streak: 6 days (10 Nov – 15 Nov 2026)
  ...createRangeEvents('nov-a', dateRange('2026-11-10', '2026-11-15'), 'leetcode', [1, 2, 3, 1, 4, 2]),

  // Previous completed streak: 14 days (24 Nov – 07 Dec 2026) — Longest!
  ...createRangeEvents('nov-b-lc', dateRange('2026-11-24', '2026-12-07'), 'leetcode', [2, 1, 3, 4, 2, 1, 5]),
  ...createRangeEvents('nov-b-gfg', ['2026-11-26', '2026-11-30', '2026-12-03', '2026-12-06'], 'geeksforgeeks', [2, 3, 1, 4]),

  // EXCLUDED platform events on gap days (MUST NOT affect streak or green boxes)
  { id: 'excl-hr-1', platform: 'hackerrank', occurredAt: '2026-12-09', solvedCount: 5, accepted: true },
  { id: 'excl-cc-1', platform: 'codechef', occurredAt: '2026-12-10', solvedCount: 3, accepted: true },
  { id: 'excl-cf-1', platform: 'codeforces', occurredAt: '2026-12-11', solvedCount: 4, accepted: true },
  { id: 'excl-gh-1', platform: 'github', occurredAt: '2026-12-14', solvedCount: 8, accepted: true },

  // Current streak: 11 days (15 Dec – 25 Dec 2026)
  ...createRangeEvents('cur-lc', dateRange('2026-12-15', '2026-12-25'), 'leetcode', [2, 4, 1, 3, 5, 2, 6, 3, 2, 4, 3]),
  ...createRangeEvents('cur-gfg', ['2026-12-15', '2026-12-18', '2026-12-20', '2026-12-22', '2026-12-25'], 'geeksforgeeks', [1, 2, 3, 2, 2]),
];
