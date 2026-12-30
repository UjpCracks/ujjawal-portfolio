import crypto from 'node:crypto';
import {
  buildClearOAuthStateCookie,
  buildPersistentSessionCookie,
  getPublicOrigin,
  OAUTH_STATE_COOKIE_NAME,
  parseCookies,
  safeEqual,
  setCookie,
  setNoStore,
  signSessionToken,
  storeActiveSession,
} from '../_lib/session.js';

export default async function handler(req, res) {
  setNoStore(res);
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const clientId = process.env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
  const ownerGithubId = process.env.OWNER_GITHUB_ID?.trim();
  const sessionSecret = process.env.SESSION_SECRET?.trim();

  if (!clientId || !clientSecret || !ownerGithubId || !sessionSecret) {
    return res.status(503).send('Owner authentication is not configured.');
  }

  const cookies = parseCookies(req);
  const expectedState = cookies[OAUTH_STATE_COOKIE_NAME] || '';
  const returnedState = typeof req.query?.state === 'string' ? req.query.state : '';
  const code = typeof req.query?.code === 'string' ? req.query.code : '';

  setCookie(res, buildClearOAuthStateCookie(req));

  if (!code || !expectedState || !returnedState || !safeEqual(expectedState, returnedState)) {
    return res.status(400).send('Invalid OAuth state. Please try again.');
  }

  try {
    const redirectUri = `${getPublicOrigin(req)}/api/auth/callback`;

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!tokenRes.ok) {
      return res.status(502).send('Failed to verify login with GitHub.');
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData?.access_token;
    if (!accessToken) {
      return res.status(401).send('GitHub authorization was not granted.');
    }

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'UjjawalPortfolioOwnerAuth/1.0',
      },
      signal: AbortSignal.timeout(10_000),
    });

    if (!userRes.ok) {
      return res.status(502).send('Failed to verify GitHub profile.');
    }

    const user = await userRes.json();
    const verifiedId = user?.id != null ? String(user.id) : '';
    if (!verifiedId || !safeEqual(verifiedId, ownerGithubId)) {
      return res.status(403).send('Forbidden: This account is not authorized for Owner Mode.');
    }

    const jti = crypto.randomBytes(24).toString('base64url');
    await storeActiveSession(jti, verifiedId);

    const sessionToken = signSessionToken({
      userId: verifiedId,
      login: user.login || '',
      jti,
    });

    setCookie(res, buildPersistentSessionCookie(sessionToken, req));

    // Clean redirect with ZERO tokens or auth params in the browser URL bar
    res.writeHead(302, { Location: '/' });
    return res.end();
  } catch {
    return res.status(500).send('Authentication failed. Please try again.');
  }
}
