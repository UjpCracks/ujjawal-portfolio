import {
  buildClearSessionCookie,
  isSameOrigin,
  parseCookies,
  revokeActiveSession,
  SESSION_COOKIE_NAME,
  setCookie,
  setNoStore,
  verifySessionToken,
} from '../_lib/session.js';

export default async function handler(req, res) {
  setNoStore(res);
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!isSameOrigin(req)) {
    return res.status(403).json({ error: 'Invalid Origin' });
  }

  let revoked = false;
  try {
    const cookies = parseCookies(req);
    const token = cookies[SESSION_COOKIE_NAME];
    const payload = token ? verifySessionToken(token) : null;
    if (payload?.jti) {
      revoked = await revokeActiveSession(payload.jti);
    }
  } catch {
    revoked = false;
  }

  setCookie(res, buildClearSessionCookie(req));
  return res.status(200).json({ ok: true, revoked });
}
