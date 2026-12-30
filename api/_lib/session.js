import crypto from 'node:crypto';

export const SESSION_COOKIE_NAME = 'up_owner_session';
export const OAUTH_STATE_COOKIE_NAME = 'up_oauth_state';
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

function getEnv(name) {
  const value = process.env[name];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : '';
}

export function isProdLike(req) {
  const proto = String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (proto === 'https') return true;
  const host = String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return !host.startsWith('localhost') && !host.startsWith('127.0.0.1');
}

export function parseCookies(req) {
  const header = req?.headers?.cookie || '';
  const result = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function serializeCookie(name, value, { maxAge, secure, sameSite = 'Lax', path = '/' }) {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${path}`,
    'HttpOnly',
    `SameSite=${sameSite}`,
  ];
  if (typeof maxAge === 'number') {
    attrs.push(`Max-Age=${maxAge}`);
    attrs.push(`Expires=${new Date(Date.now() + maxAge * 1000).toUTCString()}`);
  }
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export function setCookie(res, cookieStr) {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', [cookieStr]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieStr]);
  }
}

export function buildPersistentSessionCookie(token, req) {
  return serializeCookie(SESSION_COOKIE_NAME, token, {
    maxAge: SESSION_TTL_SECONDS,
    secure: isProdLike(req),
    sameSite: 'Lax',
  });
}

export function buildClearSessionCookie(req) {
  return serializeCookie(SESSION_COOKIE_NAME, '', {
    maxAge: 0,
    secure: isProdLike(req),
    sameSite: 'Lax',
  });
}

export function buildOAuthStateCookie(state, req) {
  return serializeCookie(OAUTH_STATE_COOKIE_NAME, state, {
    maxAge: 600, // 10 minutes
    secure: isProdLike(req),
    sameSite: 'Lax',
  });
}

export function buildClearOAuthStateCookie(req) {
  return serializeCookie(OAUTH_STATE_COOKIE_NAME, '', {
    maxAge: 0,
    secure: isProdLike(req),
    sameSite: 'Lax',
  });
}

export function safeEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a ?? '')).digest();
  const hashB = crypto.createHash('sha256').update(String(b ?? '')).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf-8');
}

function signPayload(encodedPayload, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

export function signSessionToken({ userId, login, jti }) {
  const secret = getEnv('SESSION_SECRET');
  if (secret.length < 32) {
    throw new Error('SESSION_SECRET must be at least 32 characters');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    sub: String(userId),
    login: String(login || ''),
    jti,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token) {
  const secret = getEnv('SESSION_SECRET');
  const ownerId = getEnv('OWNER_GITHUB_ID');
  if (secret.length < 32 || !ownerId || !token || typeof token !== 'string') return null;

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = signPayload(encoded, secret);
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(encoded));
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    if (!payload.jti || typeof payload.jti !== 'string') return null;
    if (!safeEqual(String(payload.sub || ''), ownerId)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function isSameOrigin(req) {
  const host = String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const origin = req?.headers?.origin;
  const referer = req?.headers?.referer;
  const candidate = origin || referer;
  if (!candidate || !host) return false;
  try {
    return new URL(candidate).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

// Optional Upstash Redis / Vercel KV REST session & featured-picks store
function getRedisConfig() {
  const url = getEnv('UPSTASH_REDIS_REST_URL') || getEnv('KV_REST_API_URL');
  const token = getEnv('UPSTASH_REDIS_REST_TOKEN') || getEnv('KV_REST_API_TOKEN');
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

async function redisCommand(args) {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Redis error HTTP ${res.status}`);
  return res.json();
}

export async function storeActiveSession(jti, ownerId) {
  if (!getRedisConfig()) return false;
  await redisCommand(['SET', `owner_session:${jti}`, String(ownerId), 'EX', String(SESSION_TTL_SECONDS)]);
  return true;
}

export async function isSessionActiveServerSide(jti, ownerId) {
  if (!getRedisConfig()) return true;
  const res = await redisCommand(['GET', `owner_session:${jti}`]);
  return typeof res?.result === 'string' && safeEqual(res.result, ownerId);
}

export async function revokeActiveSession(jti) {
  if (!getRedisConfig() || !jti) return false;
  await redisCommand(['DEL', `owner_session:${jti}`]);
  return true;
}

export function isRedisConfigured() {
  return Boolean(getRedisConfig());
}

export async function readRedisJson(key) {
  if (!getRedisConfig()) return null;
  const res = await redisCommand(['GET', key]);
  if (typeof res?.result !== 'string') return null;
  try {
    return JSON.parse(res.result);
  } catch {
    return null;
  }
}

export async function writeRedisJson(key, value) {
  if (!getRedisConfig()) return false;
  await redisCommand(['SET', key, JSON.stringify(value)]);
  return true;
}

export async function getAuthenticatedOwner(req) {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload) return null;

  try {
    const active = await isSessionActiveServerSide(payload.jti, payload.sub);
    if (!active) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getPublicOrigin(req) {
  const configured = getEnv('APP_ORIGIN');
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Fall through to validated request host
    }
  }
  const rawProto = String(req?.headers?.['x-forwarded-proto'] || (isProdLike(req) ? 'https' : 'http'))
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = rawProto === 'http' && !isProdLike(req) ? 'http' : 'https';
  const rawHost = String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '')
    .split(',')[0]
    .trim();
  const host = /^[a-zA-Z0-9.-]+(?::\d+)?$/.test(rawHost) ? rawHost : '';
  if (!host) throw new Error('Unable to determine request origin');
  return `${proto}://${host}`;
}

export function setNoStore(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
}
