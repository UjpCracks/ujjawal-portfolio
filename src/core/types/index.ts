export type CodingPlatformId =
  | 'leetcode'
  | 'geeksforgeeks'
  | 'hackerrank'
  | 'codechef'
  | 'codeforces';

export type AllPlatformId = CodingPlatformId | 'github' | 'kaggle';

export type EligibleStreakPlatformId = 'leetcode' | 'geeksforgeeks' | 'codeforces';

export interface ActivityEvent {
  id: string;
  platform: AllPlatformId;
  /** ISO-8601 timestamp or YYYY-MM-DD calendar date */
  occurredAt: string;
  /** Number of successfully solved problems represented by this event */
  solvedCount: number;
  /** Only successfully solved questions count toward streaks */
  accepted: boolean;
}

export interface DailyActivityRecord {
  date: string; // YYYY-MM-DD in Asia/Kolkata (IST)
  leetcodeSolves: number;
  gfgSolves: number;
  codeforcesSolves?: number;
  totalQualifyingSolves: number;
  isActive: boolean;
}

export type StreakPeriodStatus = 'CURRENT' | 'COMPLETED';

export interface StreakPeriod {
  id: string;
  start_date: string;
  end_date: string;
  duration_days: number;
  active_days: number;
  leetcode_solves: number;
  gfg_solves: number;
  was_longest_at_time: boolean;
  status: StreakPeriodStatus;
  created_at: string;
  updated_at: string;
}

export interface StreakEngineResult {
  timezone: string;
  referenceDate: string; // Today in IST (YYYY-MM-DD)
  currentStreak: number;
  currentStreakStartDate: string | null;
  lastQualifyingDate: string | null;
  currentStatus: 'ACTIVE_TODAY' | 'RETAINED_PENDING_TODAY' | 'BROKEN_OR_EMPTY';
  longestStreak: StreakPeriod | null;
  longestStreakDays: number;
  previousStreaks: StreakPeriod[];
  allPeriods: StreakPeriod[];
  totalActiveDays: number;
  totalLeetCodeSolves: number;
  totalGfgSolves: number;
  totalQualifyingSolves: number;
  completedStreakCount: number;
  dailyActivity: Record<string, DailyActivityRecord>;
}

export interface PlatformStatMetric {
  label: string;
  value: string | number;
  hint?: string;
}

export interface PlatformProfile {
  id: AllPlatformId;
  name: string;
  category: 'problem-solving' | 'development';
  username: string;
  profileUrl: string;
  verified: boolean;
  solvedCount?: number;
  rating?: number;
  maxRating?: number;
  rankLabel?: string;
  stars?: number;
  contestsAttended?: number;
  metrics: PlatformStatMetric[];
}

export interface LeetCodeStats {
  solved: number;
  easy: number;
  easyTotal: number;
  medium: number;
  mediumTotal: number;
  hard: number;
  hardTotal: number;
  contestRating: number;
  contestsAttended?: number;
  contestSolved?: number;
  globalRanking: number;
  badgesCount: number;
  annualSubmissions: number;
}

export interface GfgStats {
  solved: number;
  codingScore: number;
  basic: number;
  easy: number;
  medium: number;
  hard: number;
  basicTotal?: number;
  easyTotal?: number;
  mediumTotal?: number;
  hardTotal?: number;
  instituteRank: number | null;
  badgesCount: number;
}

export interface HackerRankStats {
  solved: number;
  skills: string[];
  badgesCount: number;
  certificatesCount: number;
}

export interface CodeChefStats {
  rating: number;
  maxRating: number;
  stars: number;
  contestsAttended: number;
  globalRank: number;
  problemsSolved: number;
  latestContest: {
    name: string;
    date: string;
    rank: number;
    rating: number;
  };
  ratingHistory: Array<{ label: string; rating: number; date: string }>;
}

export interface CodeforcesStats {
  rating: number;
  maxRating: number;
  rank: string;
  contestsAttended: number;
  problemsSolved: number;
  contestSolved?: number;
  bestRank?: number;
  easy?: number;
  easyTotal?: number;
  medium?: number;
  mediumTotal?: number;
  hard?: number;
  hardTotal?: number;
}

export interface GitHubStats {
  publicRepos: number;
  followers: number;
  stars: number;
  publicContributions: number;
  topLanguages: Array<{ name: string; share: number }>;
  recentActivity: Array<{ repo: string; summary: string; date: string }>;
}

export interface DsaTopicStat {
  topic: string;
  count: number;
}

export interface PracticeHistoryItem {
  id: string;
  platform: 'leetcode' | 'geeksforgeeks' | 'codeforces' | 'hackerrank' | 'codechef';
  title: string;
  url: string;
  difficulty?: 'Basic' | 'Easy' | 'Medium' | 'Hard';
  /** ISO-8601 timestamp including date and time */
  submittedAt: string;
  status: string;
  /** Number of submissions recorded for this problem */
  submissions?: number;
  /** Where the problem was solved (defaults to 'home') */
  venue?: 'home' | 'college';
  /** Optional explicit category tag (e.g. 'sql', 'dsa', 'competitive', 'languages') */
  category?: 'dsa' | 'competitive' | 'sql' | 'languages';
  /** Per-problem topic tags fetched from the platform */
  topics?: string[];
  /** True when only the calendar date is known (clock time should be hidden) */
  timeUnknown?: boolean;
}

export interface PlatformBadge {
  id: string;
  title: string;
  platform: CodingPlatformId;
  achievedAt?: string;
  imageLabel: string;
  imageUrl?: string;
  subtitle?: string;
  stars?: number;
  solved?: number;
  sourceUrl?: string;
}

export interface CredlyCredential {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expirationDate?: string | null;
  credentialId?: string;
  verificationUrl: string;
  credlyUrl: string;
  badgeCode: string;
  imageUrl?: string;
  isRecent?: boolean;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  status: 'Active' | 'Completed' | 'In Progress' | 'Prototype';
  repoUrl: string;
  liveUrl?: string;
  screenshotLabel: string;
  previewImageUrl?: string;
}

export interface ContactInfo {
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl?: string;
}

export interface UserProfile {
  fullName: string;
  shortName: string;
  handle: string;
  verified: boolean;
  badgeLabel: string;
  interests: string[];
  location: string;
  education: string;
  about: string;
  portraitSrc: string;
  isDemoData: boolean;
}

export interface PortfolioSectionId {
  id: 'portfolio' | 'certifications' | 'credly' | 'projects' | 'contact' | 'help';
}
