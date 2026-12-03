import {
  getBearerToken,
  parseJsonBody,
  sanitizeUserForClient,
  verifyAuthToken
} from './_lib/authCore.js';
import {
  appendActivityLog,
  createUserRecord,
  deleteUserRecord,
  findUserById,
  findUserByUsername,
  getStorageMode,
  listAllUsersRaw
} from './_lib/store.js';

/**
 * Vercel Serverless Function: /api/users
 * Strict Team Hierarchy & Stealth Owner Protection:
 *  - Owner (`Thonvisal`): Full access; NEVER visible in any Admin response (100% Stealth!).
 *  - Primary Admin (`Phanit`, is_primary_admin=true): Can list (Admins + Assistants ONLY),
 *    add Admins & Assistants, and remove Secondary Admins & Assistants.
 *  - Secondary Admin (Admin #2+, is_primary_admin=false): Can list (Admins + Assistants ONLY)
 *    and add Admins & Assistants, but STRICTLY BLOCKED (403) from removing Primary Admin
 *    OR removing any Assistant!
 *  - Assistant / Viewer: Strictly 403 Forbidden.
 */
async function authenticateCaller(req) {
  const token = getBearerToken(req);
  const claims = verifyAuthToken(token);
  if (!claims?.uid) return null;
  const live = await findUserById(claims.uid);
  if (!live) return null;
  return sanitizeUserForClient(live);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (getStorageMode() === 'unconfigured') {
    return res.status(503).json({
      ok: false,
      code: 'CLOUD_DB_NOT_CONFIGURED',
      error: 'Server មិនទាន់បានកំណត់ Supabase Database ទេ'
    });
  }

  let caller;
  try {
    caller = await authenticateCaller(req);
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Auth error' });
  }

  if (!caller) {
    return res.status(401).json({ ok: false, error: 'សូមចូលគណនីជាមុនសិន' });
  }

  if (caller.role !== 'owner' && caller.role !== 'admin') {
    return res.status(403).json({
      ok: false,
      error: 'អ្នកមិនមានសិទ្ធិគ្រប់គ្រងសមាជិកទេ'
    });
  }

  // GET: List team members (Stealth Guarantee: ALWAYS strip `owner` accounts for non-owners!)
  if (req.method === 'GET') {
    try {
      const rawUsers = await listAllUsersRaw();
      // Even for Owner's team tab, team management displays Admins + Assistants cleanly
      // and NEVER leaks Owner into Admin's response!
      const visibleUsers = rawUsers
        .filter((u) => u.role !== 'owner')
        .map((u) => {
          const clean = sanitizeUserForClient(u);
          // Determine whether THIS caller is permitted to delete `clean`
          let canRemove = false;
          if (clean.id !== caller.id) {
            if (caller.role === 'owner') {
              canRemove = true;
            } else if (caller.role === 'admin' && caller.isPrimaryAdmin) {
              // Admin #1 (Phanit) can remove Admin #2+ and Assistants
              canRemove = !clean.isPrimaryAdmin;
            } else if (caller.role === 'admin' && !caller.isPrimaryAdmin) {
              // Admin #2+ CANNOT remove Admin #1 AND CANNOT remove Assistants!
              canRemove = false;
            }
          }
          return {
            ...clean,
            canRemove
          };
        });

      return res.status(200).json({
        ok: true,
        users: visibleUsers,
        counts: {
          admins: visibleUsers.filter((u) => u.role === 'admin').length,
          assistants: visibleUsers.filter((u) => u.role === 'assistant').length
        }
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err?.message || 'Failed to load users' });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body' });
  }

  const action = String(body?.action || '').trim();

  // CREATE / INVITE new Admin (#2+) or Assistant
  if (action === 'create') {
    const username = String(body?.username || '').trim();
    const displayName = String(body?.displayName || username).trim();
    const role = String(body?.role || '').trim();
    const password = String(body?.password || '');

    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
      return res.status(400).json({
        ok: false,
        error: 'ឈ្មោះគណនីត្រូវមាន ៣–៣២ តួអក្សរអង់គ្លេស/លេខ (គ្មានដកឃ្លា)'
      });
    }
    if (role !== 'admin' && role !== 'assistant') {
      return res.status(400).json({
        ok: false,
        error: 'អាចបង្កើតបានតែឋានៈ Admin ឬ Assistant ប៉ុណ្ណោះ'
      });
    }
    if (password.length < 3) {
      return res.status(400).json({
        ok: false,
        error: 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៣ តួអក្សរ'
      });
    }

    try {
      const dup = await findUserByUsername(username);
      if (dup) {
        return res.status(409).json({
          ok: false,
          error: 'ឈ្មោះគណនីនេះមានរួចហើយ — សូមជ្រើសឈ្មោះផ្សេង'
        });
      }

      const created = await createUserRecord({
        username,
        displayName,
        role,
        password,
        createdBy: caller.username
      });

      await appendActivityLog({
        actorUsername: caller.username,
        actorRole: caller.role,
        action: 'user_create',
        detail: `បន្ថែម ${role === 'admin' ? 'Admin' : 'Assistant'} ថ្មី៖ ${username} (${displayName})`
      });

      return res.status(200).json({
        ok: true,
        user: sanitizeUserForClient(created)
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err?.message || 'មិនអាចបង្កើតគណនីបានទេ'
      });
    }
  }

  // DELETE member with strict hierarchy enforcement
  if (action === 'delete') {
    const targetId = String(body?.userId || '').trim();
    if (!targetId) {
      return res.status(400).json({ ok: false, error: 'Missing userId' });
    }
    if (targetId === caller.id) {
      return res.status(400).json({ ok: false, error: 'មិនអាចលុបគណនីខ្លួនឯងបានទេ' });
    }

    try {
      const targetRow = await findUserById(targetId);
      // Stealth Guarantee: Never confirm existence of an `owner` account to non-owners!
      if (!targetRow || targetRow.role === 'owner') {
        return res.status(404).json({ ok: false, error: 'រកមិនឃើញគណនីនេះទេ' });
      }

      const target = sanitizeUserForClient(targetRow);

      // Strict Hierarchy Rules:
      // 1. Admin #2+ (isPrimaryAdmin === false) CANNOT remove Admin #1 AND CANNOT remove Assistants!
      if (caller.role === 'admin' && !caller.isPrimaryAdmin) {
        if (target.isPrimaryAdmin) {
          return res.status(403).json({
            ok: false,
            error: 'Admin ទី ២ មិនមានសិទ្ធិលុប Admin ទី ១ បានទេ!'
          });
        }
        if (target.role === 'assistant') {
          return res.status(403).json({
            ok: false,
            error: 'Admin ទី ២ មិនមានសិទ្ធិលុប Assistant បានទេ!'
          });
        }
        return res.status(403).json({
          ok: false,
          error: 'មានតែ Admin ទី ១ ប៉ុណ្ណោះដែលមានសិទ្ធិលុបសមាជិកបាន!'
        });
      }

      // 2. Primary Admin (Phanit) can remove Admin #2+ and Assistants (cannot remove another primary)
      if (caller.role === 'admin' && caller.isPrimaryAdmin && target.isPrimaryAdmin) {
        return res.status(403).json({
          ok: false,
          error: 'មិនអាចលុប Admin ទី ១ បានទេ!'
        });
      }

      await deleteUserRecord(target.id);

      await appendActivityLog({
        actorUsername: caller.username,
        actorRole: caller.role,
        action: 'user_delete',
        detail: `លុប ${target.role === 'admin' ? 'Admin' : 'Assistant'}៖ ${target.username} (${target.displayName})`
      });

      return res.status(200).json({ ok: true, deletedId: target.id });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err?.message || 'មិនអាចលុបគណនីបានទេ'
      });
    }
  }

  return res.status(400).json({ ok: false, error: `Unsupported action: ${action}` });
}
