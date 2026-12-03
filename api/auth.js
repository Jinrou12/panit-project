import {
  getBearerToken,
  hashPassword,
  parseJsonBody,
  sanitizeUserForClient,
  signAuthToken,
  verifyAuthToken,
  verifyPassword
} from './_lib/authCore.js';
import {
  appendActivityLog,
  findUserById,
  findUserByUsername,
  getStorageMode,
  updateUserFields
} from './_lib/store.js';

/**
 * Vercel Serverless Function: /api/auth
 * - GET  : Verify live Bearer session token (revokes immediately if user was removed).
 * - POST { action: 'login', username, password } : Authenticate Owner / Admin / Assistant.
 * - POST { action: 'changePassword', currentPassword, newPassword } : Self-service password update.
 */
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const storageMode = getStorageMode();

  if (req.method === 'GET') {
    if (storageMode === 'unconfigured') {
      return res.status(200).json({
        ok: true,
        authenticated: false,
        storageMode,
        cloudConfigured: false
      });
    }

    const token = getBearerToken(req);
    if (!token) {
      return res.status(200).json({
        ok: true,
        authenticated: false,
        storageMode,
        cloudConfigured: true
      });
    }

    const claims = verifyAuthToken(token);
    if (!claims?.uid) {
      return res.status(200).json({
        ok: true,
        authenticated: false,
        storageMode,
        cloudConfigured: true
      });
    }

    try {
      const liveUser = await findUserById(claims.uid);
      if (!liveUser) {
        return res.status(200).json({
          ok: true,
          authenticated: false,
          storageMode,
          cloudConfigured: true
        });
      }
      return res.status(200).json({
        ok: true,
        authenticated: true,
        storageMode,
        cloudConfigured: true,
        user: sanitizeUserForClient(liveUser)
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err?.message || 'Auth verification error'
      });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  if (storageMode === 'unconfigured') {
    return res.status(503).json({
      ok: false,
      code: 'CLOUD_DB_NOT_CONFIGURED',
      error: 'Server មិនទាន់បានកំណត់ SUPABASE_URL និង SUPABASE_SERVICE_ROLE_KEY ទេ'
    });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body' });
  }

  const action = String(body?.action || '').trim();

  if (action === 'login') {
    const username = String(body?.username || '').trim();
    const password = String(body?.password || '');
    if (!username || !password) {
      return res.status(400).json({
        ok: false,
        error: 'សូមបញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់'
      });
    }

    try {
      const userRow = await findUserByUsername(username);
      if (!userRow || !verifyPassword(password, userRow.password_hash)) {
        return res.status(401).json({
          ok: false,
          error: 'ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ!'
        });
      }

      const nowIso = new Date().toISOString();
      await updateUserFields(userRow.id, { last_login_at: nowIso });
      const clientUser = sanitizeUserForClient({ ...userRow, last_login_at: nowIso });
      const token = signAuthToken(clientUser);

      await appendActivityLog({
        actorUsername: clientUser.username,
        actorRole: clientUser.role,
        action: 'login',
        detail: `ចូលប្រព័ន្ធ (${clientUser.displayName})`
      });

      return res.status(200).json({
        ok: true,
        token,
        user: clientUser,
        storageMode
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err?.message || 'មានបញ្ហាបច្ចេកទេសពេលចូលគណនី'
      });
    }
  }

  if (action === 'changePassword') {
    const token = getBearerToken(req);
    const claims = verifyAuthToken(token);
    if (!claims?.uid) {
      return res.status(401).json({ ok: false, error: 'សូមចូលគណនីជាមុនសិន' });
    }

    const currentPassword = String(body?.currentPassword || '');
    const newPassword = String(body?.newPassword || '');
    if (!currentPassword || newPassword.length < 3) {
      return res.status(400).json({
        ok: false,
        error: 'ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងតិច ៣ តួអក្សរ'
      });
    }

    try {
      const liveUser = await findUserById(claims.uid);
      if (!liveUser) {
        return res.status(401).json({ ok: false, error: 'គណនីមិនមានសុពលភាពទេ' });
      }
      if (!verifyPassword(currentPassword, liveUser.password_hash)) {
        return res.status(401).json({ ok: false, error: 'ពាក្យសម្ងាត់ចាស់មិនត្រឹមត្រូវទេ' });
      }

      await updateUserFields(liveUser.id, {
        password_hash: hashPassword(newPassword)
      });

      await appendActivityLog({
        actorUsername: liveUser.username,
        actorRole: liveUser.role,
        action: 'password_change',
        detail: 'បានប្ដូរពាក្យសម្ងាត់ផ្ទាល់ខ្លួន'
      });

      return res.status(200).json({
        ok: true,
        message: '✅ បានប្ដូរពាក្យសម្ងាត់ជោគជ័យ!'
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err?.message || 'មិនអាចប្ដូរពាក្យសម្ងាត់បានទេ'
      });
    }
  }

  return res.status(400).json({ ok: false, error: `Unsupported action: ${action}` });
}
