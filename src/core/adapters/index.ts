import type {
  ActivityEvent,
  AllPlatformId,
  CodeChefStats,
  CodeforcesStats,
  CredlyCredential,
  GfgStats,
  GitHubStats,
  HackerRankStats,
  LeetCodeStats,
  PlatformBadge,
} from '../types';

/**
 * PHASE 14 — MODULAR ADAPTER CONTRACTS (NOT IMPLEMENTED YET)
 *
 * Pipeline:
 * Platform adapters -> Data validation -> Data normalization ->
 * Statistics engine -> Streak & history engine -> Database/Cache -> Frontend
 *
 * Security rule: All private tokens and external fetches live strictly server-side.
 * Never assume every platform provides an official public API; use only authorized sources.
 */
export interface PlatformAdapterResult<TStats> {
  platform: AllPlatformId;
  username: string;
  verified: boolean;
  fetchedAt: string;
  stats: TStats;
  activities: ActivityEvent[];
  badges: PlatformBadge[];
}

export interface PlatformAdapter<TStats> {
  readonly platform: AllPlatformId;
  fetchProfile(username: string): Promise<PlatformAdapterResult<TStats>>;
}

export interface CredlyAdapter {
  fetchCredentials(profileUrlOrId: string): Promise<CredlyCredential[]>;
}

export type AdapterRegistry = {
  leetcode: PlatformAdapter<LeetCodeStats>;
  geeksforgeeks: PlatformAdapter<GfgStats>;
  hackerrank: PlatformAdapter<HackerRankStats>;
  codechef: PlatformAdapter<CodeChefStats>;
  codeforces: PlatformAdapter<CodeforcesStats>;
  github: PlatformAdapter<GitHubStats>;
  credly: CredlyAdapter;
};
