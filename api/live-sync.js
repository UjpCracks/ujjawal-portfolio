import { fetchAllLivePortfolioData } from '../scripts/live-fetcher.mjs';

let inFlight = null;

/**
 * Vercel Serverless Function: GET /api/live-sync
 * Fetches live stats from all 7 coding/profile platforms in parallel.
 * Uses edge caching (5 min fresh, 10 min stale-while-revalidate) to keep
 * responses fast and protect upstream platforms from rate limiting.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    if (!inFlight) {
      inFlight = fetchAllLivePortfolioData().finally(() => {
        inFlight = null;
      });
    }
    const data = await inFlight;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json(data);
  } catch {
    return res.status(500).json({ error: 'Failed to sync live platform data' });
  }
}
