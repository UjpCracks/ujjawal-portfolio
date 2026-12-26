import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchAllLivePortfolioData } from './live-fetcher.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, '../public/data/live-snapshot.json');

const snapshot = await fetchAllLivePortfolioData();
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
});
