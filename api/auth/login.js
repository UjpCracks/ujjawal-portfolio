import crypto from 'node:crypto';
import {
  buildOAuthStateCookie,
  getPublicOrigin,
  setCookie,
  setNoStore,
} from '../_lib/session.js';

export default function handler(req, res) {
  setNoStore(res);
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const clientId = process.env.GITHUB_CLIENT_ID?.trim();
  if (!clientId) {
    return res.status(503).send('Owner authentication is not configured yet.');
  }

  const state = crypto.randomBytes(24).toString('base64url');
  const redirectUri = `${getPublicOrigin(req)}/api/auth/callback`;

  setCookie(res, buildOAuthStateCookie(state, req));

  const authorizeUrl = new URL('https://github.com/login/oauth/authorize');
  authorizeUrl.searchParams.set('client_id', clientId);
  authorizeUrl.searchParams.set('redirect_uri', redirectUri);
  authorizeUrl.searchParams.set('scope', 'read:user');
  authorizeUrl.searchParams.set('state', state);

  res.writeHead(302, { Location: authorizeUrl.toString() });
  return res.end();
}
