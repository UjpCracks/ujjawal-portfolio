import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, '../public/data/platform-catalog.json');
const TIMEOUT_MS = 20_000;
const UA = 'Mozilla/5.0 (compatible; UjjawalPortfolioCatalogSync/1.0)';

async function fetchJson(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'User-Agent': UA, ...(opts.headers || {}) },
  });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

async function fetchLeetCodeCatalog() {
  const json = await fetchJson('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({ query: '{ allQuestionsCount { difficulty count } }' }),
  });
  const list = json?.data?.allQuestionsCount || [];
  const get = (d) => list.find((x) => x.difficulty === d)?.count || 0;
  return {
    easyTotal: get('Easy'),
    mediumTotal: get('Medium'),
    hardTotal: get('Hard'),
  };
}

async function fetchGfgCatalog() {
  const [b, e, m, h] = await Promise.all([
    fetchJson('https://practiceapi.geeksforgeeks.org/api/vr/problems/?pageMode=explore&page=1&difficulty=-1'),
    fetchJson('https://practiceapi.geeksforgeeks.org/api/vr/problems/?pageMode=explore&page=1&difficulty=0'),
    fetchJson('https://practiceapi.geeksforgeeks.org/api/vr/problems/?pageMode=explore&page=1&difficulty=1'),
    fetchJson('https://practiceapi.geeksforgeeks.org/api/vr/problems/?pageMode=explore&page=1&difficulty=2'),
  ]);
  return {
    basicTotal: Number(b?.total || 0),
    easyTotal: Number(e?.total || 0),
    mediumTotal: Number(m?.total || 0),
    hardTotal: Number(h?.total || 0),
  };
}

async function fetchCodeforcesCatalog() {
  const json = await fetchJson('https://codeforces.com/api/problemset.problems');
  const probs = json?.result?.problems;
  if (!Array.isArray(probs) || probs.length === 0) {
    throw new Error('Codeforces problemset returned empty list');
  }
  let easyTotal = 0;
  let mediumTotal = 0;
  let hardTotal = 0;
  for (const p of probs) {
    const r = p?.rating;
    if (typeof r !== 'number' || r <= 1200) easyTotal += 1;
    else if (r <= 1800) mediumTotal += 1;
    else hardTotal += 1;
  }
  return { easyTotal, mediumTotal, hardTotal };
}

const results = await Promise.allSettled([
  fetchLeetCodeCatalog(),
  fetchGfgCatalog(),
  fetchCodeforcesCatalog(),
]);

const [lc, gfg, cf] = results.map((r) => (r.status === 'fulfilled' ? r.value : null));
const catalog = {
  updatedAt: new Date().toISOString(),
  sources: {
    leetcode: results[0].status === 'fulfilled',
    geeksforgeeks: results[1].status === 'fulfilled',
    codeforces: results[2].status === 'fulfilled',
  },
  leetcode: lc || { easyTotal: 982, mediumTotal: 2166, hardTotal: 1004 },
  geeksforgeeks: gfg || { basicTotal: 466, easyTotal: 1041, mediumTotal: 1174, hardTotal: 240 },
  codeforces: cf || { easyTotal: 3203, mediumTotal: 2980, hardTotal: 5460 },
};

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(catalog, null, 2), 'utf-8');
console.log('Saved monthly platform catalog to', outPath);
console.log(catalog);
