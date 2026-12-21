import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { hashPassword } from './authCore.js';

/**
 * Dual-Mode Server Data Store for Wat Khemavan RBAC + Cloud Sync + Stealth Owner Telemetry:
 *  - Mode 1 (Production / Cloud): Supabase PostgreSQL via native PostgREST fetch using
 *    SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (zero client key exposure, zero extra npm bundle).
 *  - Mode 2 (Local Vite Dev Testing): Persisted JSON file `.local-dev-db.json` (gitignored)
 *    when running locally without Supabase credentials yet, so Owner/Admin/Assistant/Viewer
 *    can be tested end-to-end immediately on PC & Mobile over LAN!
 */

const LOCAL_DB_PATH = path.resolve(process.cwd(), '.local-dev-db.json');
const STATE_SINGLETON_ID = 'wat_khemavan_main';

function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = String(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || ''
  ).trim();
  if (!url || !serviceKey) return null;
  return { url, serviceKey };
}

export function getStorageMode() {
  if (getSupabaseConfig()) return 'supabase';
  if (process.env.OA_VITE_DEV_LOCAL === '1') return 'local_dev_file';
  return 'unconfigured';
}

function buildInitialSeedUsers() {
  const now = new Date().toISOString();
  return [
    {
      id: 'usr_owner_thonvisal',
      username: 'Thonvisal',
      display_name: 'Thon Visal',
      role: 'owner',
      is_primary_admin: false,
      password_hash: hashPassword('123'),
      created_by: 'system',
      created_at: now,
      last_login_at: null
    },
    {
      id: 'usr_admin_phanit',
      username: 'Phanit',
      display_name: 'ភិក្ខុ យូ ផានិត',
      role: 'admin',
      is_primary_admin: true,
      password_hash: hashPassword('123'),
      created_by: 'system',
      created_at: now,
      last_login_at: null
    },
    {
      id: 'usr_assist_annkle',
      username: 'annkle',
      display_name: 'Annkle (ជំនួយការ)',
      role: 'assistant',
      is_primary_admin: false,
      password_hash: hashPassword('123'),
      created_by: 'Phanit',
      created_at: now,
      last_login_at: null
    }
  ];
}

// ============================================================================
// LOCAL DEV FILE STORE (Only active on localhost Vite dev when Supabase unset)
// ============================================================================
function readLocalDb() {
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8'));
      if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
        return parsed;
      }
    }
  } catch {
    // rebuild fresh dev db if corrupted
  }
  const fresh = {
    users: buildInitialSeedUsers(),
    stateSnapshot: null,
    activityLogs: [],
    visitorEvents: []
  };
  writeLocalDb(fresh);
  return fresh;
}

function writeLocalDb(dbObj) {
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(dbObj, null, 2), 'utf8');
}

// ============================================================================
// SUPABASE REST CLIENT (Zero external SDK needed; uses service_role on server)
// ============================================================================
async function sbFetch(sb, restPath, { method = 'GET', body = undefined, prefer = '' } = {}) {
  // Supabase new Secret API keys (`sb_secret_...`) authenticate via `apikey` header only
  // (sending `Authorization: Bearer sb_secret_...` fails PostgREST JWT validation);
  // Legacy `service_role` JWTs (`eyJ...`) send both `apikey` and `Authorization: Bearer`.
  const isNewSecretKey = String(sb.serviceKey || '').startsWith('sb_secret_');
  const headers = {
    apikey: sb.serviceKey,
    'Content-Type': 'application/json'
  };
  if (!isNewSecretKey) {
    headers.Authorization = `Bearer ${sb.serviceKey}`;
  }
  if (prefer) headers.Prefer = prefer;

  const res = await fetch(`${sb.url}/rest/v1/${restPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Supabase HTTP ${res.status}: ${txt.slice(0, 240)}`);
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

let supabaseSeededOnce = false;

async function ensureSupabaseSeeded(sb) {
  if (supabaseSeededOnce) return;
  const existing = await sbFetch(sb, 'app_users?select=id&limit=1');
  if (!Array.isArray(existing) || existing.length === 0) {
    const seedRows = buildInitialSeedUsers();
    await sbFetch(sb, 'app_users', {
      method: 'POST',
      body: seedRows,
      prefer: 'resolution=ignore-duplicates,return=minimal'
    });
  }
  supabaseSeededOnce = true;
}

// ============================================================================
// UNIFIED STORE OPERATIONS
// ============================================================================
export async function listAllUsersRaw() {
  const sb = getSupabaseConfig();
  if (sb) {
    await ensureSupabaseSeeded(sb);
    const rows = await sbFetch(sb, 'app_users?select=*&order=created_at.asc');
    return Array.isArray(rows) ? rows : [];
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    return readLocalDb().users;
  }
  throw new Error('CLOUD_DB_NOT_CONFIGURED');
}

export async function findUserByUsername(username) {
  const target = String(username || '').trim().toLowerCase();
  if (!target) return null;
  const all = await listAllUsersRaw();
  return all.find((u) => String(u.username || '').trim().toLowerCase() === target) || null;
}

export async function findUserById(userId) {
  const id = String(userId || '').trim();
  if (!id) return null;
  const all = await listAllUsersRaw();
  return all.find((u) => u.id === id) || null;
}

export async function createUserRecord({ username, displayName, role, password, createdBy }) {
  const cleanUser = String(username || '').trim();
  const cleanDisplay = String(displayName || cleanUser).trim() || cleanUser;
  const cleanRole = role === 'admin' ? 'admin' : 'assistant';
  const row = {
    id: `usr_${cleanRole}_${crypto.randomBytes(5).toString('hex')}`,
    username: cleanUser,
    display_name: cleanDisplay,
    role: cleanRole,
    is_primary_admin: false, // Only initial Admin #1 (Phanit) is primary!
    password_hash: hashPassword(password),
    created_by: String(createdBy || 'admin'),
    created_at: new Date().toISOString(),
    last_login_at: null
  };

  const sb = getSupabaseConfig();
  if (sb) {
    await ensureSupabaseSeeded(sb);
    const inserted = await sbFetch(sb, 'app_users', {
      method: 'POST',
      body: row,
      prefer: 'return=representation'
    });
    return Array.isArray(inserted) ? inserted[0] : row;
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    db.users.push(row);
    writeLocalDb(db);
    return row;
  }
  throw new Error('CLOUD_DB_NOT_CONFIGURED');
}

export async function deleteUserRecord(userId) {
  const id = String(userId || '').trim();
  const sb = getSupabaseConfig();
  if (sb) {
    await ensureSupabaseSeeded(sb);
    await sbFetch(sb, `app_users?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      prefer: 'return=minimal'
    });
    return true;
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    db.users = db.users.filter((u) => u.id !== id);
    writeLocalDb(db);
    return true;
  }
  throw new Error('CLOUD_DB_NOT_CONFIGURED');
}

export async function updateUserFields(userId, patchObj) {
  const id = String(userId || '').trim();
  const sb = getSupabaseConfig();
  if (sb) {
    await ensureSupabaseSeeded(sb);
    await sbFetch(sb, `app_users?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: patchObj,
      prefer: 'return=minimal'
    });
    return true;
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    const target = db.users.find((u) => u.id === id);
    if (target) {
      Object.assign(target, patchObj);
      writeLocalDb(db);
    }
    return true;
  }
  throw new Error('CLOUD_DB_NOT_CONFIGURED');
}

export async function getCloudStateMeta() {
  const sb = getSupabaseConfig();
  if (sb) {
    const rows = await sbFetch(
      sb,
      `app_state_snapshots?id=eq.${encodeURIComponent(STATE_SINGLETON_ID)}&select=updated_at,updated_by,updated_role,version&limit=1`
    );
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) return null;
    return {
      updatedAt: row.updated_at || '',
      updatedBy: row.updated_by || '',
      updatedRole: row.updated_role || '',
      version: Number(row.version) || 1
    };
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    const snap = db.stateSnapshot;
    if (!snap) return null;
    return {
      updatedAt: snap.updatedAt || '',
      updatedBy: snap.updatedBy || '',
      updatedRole: snap.updatedRole || '',
      version: Number(snap.version) || 1
    };
  }
  return null;
}

export async function pingSupabaseKeepAlive() {
  const sb = getSupabaseConfig();
  if (!sb) {
    return { ok: true, skipped: true, mode: getStorageMode() };
  }
  const rows = await sbFetch(
    sb,
    `app_state_snapshots?id=eq.${encodeURIComponent(STATE_SINGLETON_ID)}&select=id,version,updated_at&limit=1`
  );
  const row = Array.isArray(rows) ? rows[0] : null;
  return {
    ok: true,
    skipped: false,
    mode: 'supabase',
    hasSnapshot: Boolean(row),
    version: row ? Number(row.version) || 1 : 0,
    updatedAt: row?.updated_at || null
  };
}

export async function getCloudStateSnapshot() {
  const sb = getSupabaseConfig();
  if (sb) {
    const rows = await sbFetch(
      sb,
      `app_state_snapshots?id=eq.${encodeURIComponent(STATE_SINGLETON_ID)}&select=*&limit=1`
    );
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) return null;
    return {
      state: row.state_json,
      updatedAt: row.updated_at,
      updatedBy: row.updated_by || '',
      updatedRole: row.updated_role || '',
      version: Number(row.version) || 1
    };
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    return db.stateSnapshot || null;
  }
  return null;
}

export async function saveCloudStateSnapshot({ state, updatedBy, updatedRole }) {
  const now = new Date().toISOString();
  // Read ONLY lightweight metadata (~90 bytes) instead of downloading full state_json (~527 KB)
  const prevMeta = await getCloudStateMeta();
  const nextVersion = (Number(prevMeta?.version) || 0) + 1;
  const stateWithTs = {
    ...state,
    updatedAt: state?.updatedAt || now
  };

  const sb = getSupabaseConfig();
  if (sb) {
    const row = {
      id: STATE_SINGLETON_ID,
      state_json: stateWithTs,
      updated_at: now,
      updated_by: String(updatedBy || ''),
      updated_role: String(updatedRole || ''),
      version: nextVersion
    };
    await sbFetch(sb, 'app_state_snapshots?on_conflict=id', {
      method: 'POST',
      body: row,
      prefer: 'resolution=merge-duplicates,return=minimal'
    });
    return { updatedAt: now, version: nextVersion };
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    db.stateSnapshot = {
      state: stateWithTs,
      updatedAt: now,
      updatedBy: String(updatedBy || ''),
      updatedRole: String(updatedRole || ''),
      version: nextVersion
    };
    writeLocalDb(db);
    return { updatedAt: now, version: nextVersion };
  }
  throw new Error('CLOUD_DB_NOT_CONFIGURED');
}

export async function appendActivityLog({ actorUsername, actorRole, action, detail = '' }) {
  const entry = {
    actor_username: String(actorUsername || 'unknown'),
    actor_role: String(actorRole || 'viewer'),
    action: String(action || 'event'),
    detail: String(detail || '').slice(0, 400),
    created_at: new Date().toISOString()
  };

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      await sbFetch(sb, 'app_activity_logs', {
        method: 'POST',
        body: entry,
        prefer: 'return=minimal'
      });
    } catch {
      // non-fatal telemetry write
    }
    return;
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    db.activityLogs = db.activityLogs || [];
    db.activityLogs.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      ...entry
    });
    if (db.activityLogs.length > 300) {
      db.activityLogs = db.activityLogs.slice(0, 300);
    }
    writeLocalDb(db);
  }
}

export async function recordVisitorEvent({ visitorId, deviceType = 'desktop', pathStr = '/' }) {
  const row = {
    visitor_id: String(visitorId || 'anon').slice(0, 80),
    device_type: deviceType === 'mobile' ? 'mobile' : 'desktop',
    path: String(pathStr || '/').slice(0, 120),
    created_at: new Date().toISOString()
  };

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      await sbFetch(sb, 'app_visitor_events', {
        method: 'POST',
        body: row,
        prefer: 'return=minimal'
      });
    } catch {
      // non-fatal
    }
    return;
  }
  if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    db.visitorEvents = db.visitorEvents || [];
    db.visitorEvents.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      ...row
    });
    if (db.visitorEvents.length > 2000) {
      db.visitorEvents = db.visitorEvents.slice(0, 2000);
    }
    writeLocalDb(db);
  }
}

export async function getOwnerTelemetrySummary() {
  const sb = getSupabaseConfig();
  let users = [];
  let logs = [];
  let visits = [];

  if (sb) {
    await ensureSupabaseSeeded(sb);
    const [uRows, lRows, vRows] = await Promise.all([
      sbFetch(sb, 'app_users?select=id,username,display_name,role,is_primary_admin,created_by,created_at,last_login_at&order=created_at.asc'),
      sbFetch(sb, 'app_activity_logs?select=*&order=created_at.desc&limit=100'),
      sbFetch(sb, 'app_visitor_events?select=visitor_id,device_type,created_at&order=created_at.desc&limit=2000')
    ]);
    users = Array.isArray(uRows) ? uRows : [];
    logs = Array.isArray(lRows) ? lRows : [];
    visits = Array.isArray(vRows) ? vRows : [];
  } else if (process.env.OA_VITE_DEV_LOCAL === '1') {
    const db = readLocalDb();
    users = db.users || [];
    logs = (db.activityLogs || []).slice(0, 100);
    visits = (db.visitorEvents || []).slice(0, 2000);
  } else {
    throw new Error('CLOUD_DB_NOT_CONFIGURED');
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const uniqueSet = new Set();
  let todayViews = 0;
  let mobileViews = 0;
  let desktopViews = 0;

  visits.forEach((v) => {
    if (v?.visitor_id) uniqueSet.add(v.visitor_id);
    if (String(v?.created_at || '').startsWith(todayIso)) todayViews += 1;
    if (v?.device_type === 'mobile') mobileViews += 1;
    else desktopViews += 1;
  });

  const admins = users
    .filter((u) => u.role === 'admin')
    .map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.display_name || u.username,
      role: u.role,
      isPrimaryAdmin: Boolean(u.is_primary_admin),
      createdBy: u.created_by || 'system',
      createdAt: u.created_at || null,
      lastLoginAt: u.last_login_at || null
    }));

  const assistants = users
    .filter((u) => u.role === 'assistant')
    .map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.display_name || u.username,
      role: u.role,
      isPrimaryAdmin: false,
      createdBy: u.created_by || 'system',
      createdAt: u.created_at || null,
      lastLoginAt: u.last_login_at || null
    }));

  return {
    storageMode: getStorageMode(),
    visitors: {
      totalViews: visits.length,
      uniqueVisitors: uniqueSet.size,
      todayViews,
      mobileViews,
      desktopViews
    },
    teamCounts: {
      totalAdmins: admins.length,
      totalAssistants: assistants.length,
      admins,
      assistants
    },
    recentActivities: logs.map((l) => ({
      id: l.id,
      actorUsername: l.actor_username,
      actorRole: l.actor_role,
      action: l.action,
      detail: l.detail || '',
      createdAt: l.created_at
    }))
  };
}
