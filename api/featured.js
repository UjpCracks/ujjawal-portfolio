import {
  getAuthenticatedOwner,
  isRedisConfigured,
  isSameOrigin,
  readRedisJson,
  setNoStore,
  writeRedisJson,
} from './_lib/session.js';

const FEATURED_KEY = 'portfolio_featured_v1';
const MAX_SELECTED_CERTS = 200;
const MAX_VENUE_OVERRIDES = 2000;
const MAX_ID_LENGTH = 120;

function sanitizeId(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_ID_LENGTH) return null;
  return trimmed;
}

function sanitizeFeaturedPayload(body) {
  if (!body || typeof body !== 'object') return null;
  const out = {};

  if ('selectedCertIds' in body) {
    if (!Array.isArray(body.selectedCertIds) || body.selectedCertIds.length > MAX_SELECTED_CERTS) {
      return null;
    }
    const cleaned = Array.from(
      new Set(body.selectedCertIds.map(sanitizeId).filter((id) => typeof id === 'string'))
    );
    out.selectedCertIds = cleaned;
  }

  if ('featuredCertId' in body) {
    if (body.featuredCertId !== null && typeof body.featuredCertId !== 'string') return null;
    out.featuredCertId = sanitizeId(body.featuredCertId);
  }

  if ('featuredProjectId' in body) {
    if (body.featuredProjectId !== null && typeof body.featuredProjectId !== 'string') return null;
    out.featuredProjectId = sanitizeId(body.featuredProjectId);
  }

  if ('hiddenProjectIds' in body) {
    if (!Array.isArray(body.hiddenProjectIds) || body.hiddenProjectIds.length > MAX_SELECTED_CERTS) {
      return null;
    }
    const cleaned = Array.from(
      new Set(body.hiddenProjectIds.map(sanitizeId).filter((id) => typeof id === 'string'))
    );
    out.hiddenProjectIds = cleaned;
  }

  if ('venueOverrides' in body) {
    if (!body.venueOverrides || typeof body.venueOverrides !== 'object' || Array.isArray(body.venueOverrides)) {
      return null;
    }
    const entries = Object.entries(body.venueOverrides);
    if (entries.length > MAX_VENUE_OVERRIDES) return null;
    const cleaned = {};
    for (const [rawKey, rawVal] of entries) {
      const key = sanitizeId(rawKey);
      if (!key) continue;
      if (rawVal === 'home' || rawVal === 'college') {
        cleaned[key] = rawVal;
      }
    }
    out.venueOverrides = cleaned;
  }

  if ('sheetDateOverrides' in body) {
    if (!body.sheetDateOverrides || typeof body.sheetDateOverrides !== 'object' || Array.isArray(body.sheetDateOverrides)) {
      return null;
    }
    const entries = Object.entries(body.sheetDateOverrides);
    if (entries.length > MAX_VENUE_OVERRIDES) return null;
    const cleaned = {};
    for (const [rawKey, rawVal] of entries) {
      const key = sanitizeId(rawKey);
      if (!key) continue;
      if (typeof rawVal === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawVal.trim())) {
        cleaned[key] = rawVal.trim();
      }
    }
    out.sheetDateOverrides = cleaned;
  }

  return out;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    try {
      const saved = await readRedisJson(FEATURED_KEY);
      return res.status(200).json(saved || {});
    } catch {
      return res.status(200).json({});
    }
  }

  if (req.method === 'POST') {
    setNoStore(res);

    if (!isSameOrigin(req)) {
      return res.status(403).json({ error: 'Invalid Origin' });
    }

    const owner = await getAuthenticatedOwner(req);
    if (!owner) {
      return res.status(401).json({ error: 'Owner authentication required' });
    }

    if (!isRedisConfigured()) {
      return res.status(503).json({
        error: 'Storage not configured. Connect Upstash Redis in Vercel Storage.',
      });
    }

    const patch = sanitizeFeaturedPayload(req.body);
    if (!patch) {
      return res.status(400).json({ error: 'Invalid payload' });
    }

    try {
      const existing = (await readRedisJson(FEATURED_KEY)) || {};
      const next = {
        ...existing,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      await writeRedisJson(FEATURED_KEY, next);
      return res.status(200).json(next);
    } catch {
      return res.status(500).json({ error: 'Failed to save featured selections' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method Not Allowed' });
}
