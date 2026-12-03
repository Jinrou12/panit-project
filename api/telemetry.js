import {
  getBearerToken,
  parseJsonBody,
  verifyAuthToken
} from './_lib/authCore.js';
import {
  findUserById,
  getOwnerTelemetrySummary,
  getStorageMode,
  recordVisitorEvent
} from './_lib/store.js';

/**
 * Vercel Serverless Function: /api/telemetry
 *  - POST { action: 'visit', visitorId, deviceType, path } : Lightweight public page-view beacon.
 *  - GET  : STEALTH OWNER-ONLY Dashboard Data (Visitors + Admin/Assistant Counts + Activity Log).
 *           Returns HTTP 404 Not Found to ALL non-owner roles (Admin, Assistant, Viewer) so nobody
 *           else can ever detect or discover the Owner's presence!
 */
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const storageMode = getStorageMode();

  if (req.method === 'POST') {
    if (storageMode === 'unconfigured') {
      return res.status(200).json({ ok: true, recorded: false });
    }
    let body = {};
    try {
      body = await parseJsonBody(req);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON' });
    }
    const action = String(body?.action || 'visit').trim();
    if (action === 'visit') {
      await recordVisitorEvent({
        visitorId: body?.visitorId || 'anon',
        deviceType: body?.deviceType === 'mobile' ? 'mobile' : 'desktop',
        pathStr: body?.path || '/'
      });
      return res.status(200).json({ ok: true, recorded: true });
    }
    return res.status(400).json({ ok: false, error: 'Unsupported telemetry action' });
  }

  if (req.method === 'GET') {
    const token = getBearerToken(req);
    const claims = verifyAuthToken(token);
    if (!claims?.uid || claims.role !== 'owner') {
      // Stealth response: 404 Not Found (never reveals Owner endpoint to Admins!)
      return res.status(404).json({ ok: false, error: 'Not Found' });
    }

    if (storageMode === 'unconfigured') {
      return res.status(503).json({
        ok: false,
        code: 'CLOUD_DB_NOT_CONFIGURED',
        error: 'Supabase មិនទាន់បានភ្ជាប់ទេ'
      });
    }

    try {
      const liveUser = await findUserById(claims.uid);
      if (!liveUser || liveUser.role !== 'owner') {
        return res.status(404).json({ ok: false, error: 'Not Found' });
      }
      const summary = await getOwnerTelemetrySummary();
      return res.status(200).json({ ok: true, ...summary });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err?.message || 'Failed to load owner telemetry'
      });
    }
  }

  return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
}
