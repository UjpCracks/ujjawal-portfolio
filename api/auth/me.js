import { getAuthenticatedOwner, setNoStore } from '../_lib/session.js';

export default async function handler(req, res) {
  setNoStore(res);
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const owner = await getAuthenticatedOwner(req);
  if (!owner) {
    return res.status(200).json({ isOwner: false });
  }

  return res.status(200).json({
    isOwner: true,
    login: owner.login || undefined,
    expiresAt: owner.exp * 1000,
  });
}
