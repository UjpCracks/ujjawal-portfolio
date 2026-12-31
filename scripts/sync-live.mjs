import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchAllLivePortfolioData, mergePracticeHistory } from './live-fetcher.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, '../public/data/live-snapshot.json');

let previousSnapshot = null;
try {
  const existingRaw = await readFile(outPath, 'utf-8');
  previousSnapshot = JSON.parse(existingRaw);
} catch {
  // No previous snapshot yet
}

function mergeCodeChef(prev, fresh) {
  if (!fresh) return prev ?? null;
  if (!prev) return fresh;
  const rating = fresh.rating > 0 ? fresh.rating : prev.rating || 0;
  const maxRating = Math.max(fresh.maxRating || 0, prev.maxRating || 0, rating);
  const stars = fresh.stars > 0 ? fresh.stars : prev.stars || 0;
  const globalRank = fresh.globalRank > 0 ? fresh.globalRank : prev.globalRank || 0;
  const problemsSolved = Math.max(fresh.problemsSolved || 0, prev.problemsSolved || 0);
  const contestsAttended = Math.max(fresh.contestsAttended || 0, prev.contestsAttended || 0);
  const freshHasContest =
    (fresh.contestsAttended || 0) > 0 &&
    fresh.latestContest?.name &&
    fresh.latestContest.name !== 'No contests yet';
  const latestContest = freshHasContest
    ? fresh.latestContest
    : prev.latestContest || fresh.latestContest;
  const ratingHistory =
    Array.isArray(fresh.ratingHistory) && fresh.ratingHistory.length > 0
      ? fresh.ratingHistory
      : Array.isArray(prev.ratingHistory)
        ? prev.ratingHistory
        : [];
  return {
    ...fresh,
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

function mergeLeetCode(prev, fresh) {
  if (!fresh) return prev ?? null;
  if (!prev) return fresh;
  const contestsAttended = Math.max(fresh.contestsAttended || 0, prev.contestsAttended || 0);
  const contestRating =
    fresh.contestRating > 0 ? fresh.contestRating : prev.contestRating || 0;
  const contestSolved = Math.max(fresh.contestSolved || 0, prev.contestSolved || 0);
  const globalRanking =
    fresh.globalRanking > 0 ? fresh.globalRanking : prev.globalRanking || 0;
  return {
    ...fresh,
    contestsAttended,
    contestRating,
    contestSolved,
    globalRanking,
  };
}

function mergeCodeforces(prev, fresh) {
  if (!fresh) return prev ?? null;
  if (!prev) return fresh;
  const contestsAttended = Math.max(fresh.contestsAttended || 0, prev.contestsAttended || 0);
  const rating = fresh.rating > 0 ? fresh.rating : prev.rating || 0;
  const maxRating = Math.max(fresh.maxRating || 0, prev.maxRating || 0, rating);
  const bestRank =
    Number.isFinite(fresh.bestRank) && fresh.bestRank > 0
      ? fresh.bestRank
      : prev.bestRank;
  const rank =
    fresh.rank && fresh.rank !== 'Unrated' ? fresh.rank : prev.rank || fresh.rank;
  return {
    ...fresh,
    contestsAttended,
    rating,
    maxRating,
    rank,
    ...(Number.isFinite(bestRank) && bestRank > 0 ? { bestRank } : {}),
  };
}

const snapshot = await fetchAllLivePortfolioData();
if (previousSnapshot) {
  snapshot.github = snapshot.github ?? previousSnapshot.github ?? null;
  snapshot.leetcode = mergeLeetCode(previousSnapshot.leetcode, snapshot.leetcode);
  snapshot.geeksforgeeks = snapshot.geeksforgeeks ?? previousSnapshot.geeksforgeeks ?? null;
  snapshot.hackerrank = snapshot.hackerrank ?? previousSnapshot.hackerrank ?? null;
  snapshot.codechef = mergeCodeChef(previousSnapshot.codechef, snapshot.codechef);
  snapshot.codeforces = mergeCodeforces(previousSnapshot.codeforces, snapshot.codeforces);
  if (!snapshot.projects?.length && previousSnapshot.projects?.length) {
    snapshot.projects = previousSnapshot.projects;
  }
  if (!snapshot.topics?.length && previousSnapshot.topics?.length) {
    snapshot.topics = previousSnapshot.topics;
  }
  if (!snapshot.badges?.length && previousSnapshot.badges?.length) {
    snapshot.badges = previousSnapshot.badges;
  }
  if (!snapshot.credentials?.length && previousSnapshot.credentials?.length) {
    snapshot.credentials = previousSnapshot.credentials;
  }
  if (!snapshot.activities?.length && previousSnapshot.activities?.length) {
    snapshot.activities = previousSnapshot.activities;
  }
}
snapshot.practiceHistory = mergePracticeHistory(
  Array.isArray(previousSnapshot?.practiceHistory) ? previousSnapshot.practiceHistory : [],
  snapshot.practiceHistory
);

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(snapshot, null, 2), 'utf-8');

console.log('Saved live snapshot to', outPath);
console.log('Sources:', snapshot.sources);
console.log('Counts:', {
  lcSolved: snapshot.leetcode?.solved,
  gfgSolved: snapshot.geeksforgeeks?.solved,
  hrSolved: snapshot.hackerrank?.solved,
  ccSolved: snapshot.codechef?.problemsSolved,
  projects: snapshot.projects.length,
  credentials: snapshot.credentials.length,
  badges: snapshot.badges.length,
  topics: snapshot.topics.length,
  activities: snapshot.activities.length,
  practiceHistory: snapshot.practiceHistory.length,
});
