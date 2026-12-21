/**
 * Client-Side Auth, 4-Tier RBAC Capabilities, Cloud Sync & Visitor Telemetry Service
 * Routes 100% of sensitive operations through server-side `/api/*` endpoints.
 * Zero passwords, zero Supabase keys, and zero Owner references are leaked to non-owners.
 */

const AUTH_STORAGE_KEY = 'oa_wat_khemavan_rbac_session_v1';
const VISITOR_ID_KEY = 'oa_wat_khemavan_visitor_uid_v1';
const VISIT_SESSION_SENT_KEY = 'oa_wat_khemavan_visit_sent_v1';

export function getSavedAuthSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user?.role) return null;
    return parsed; // { token, user }
  } catch {
    return null;
  }
}

export function saveAuthSession(sessionObj) {
  if (typeof window === 'undefined') return;
  try {
    if (sessionObj?.token && sessionObj?.user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionObj));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAuthSession() {
  saveAuthSession(null);
}

/**
 * Compute exact 4-tier RBAC permissions from current authenticated user (or null = Viewer).
 */
export function getRoleCapabilities(authUser) {
  const role = authUser?.role || 'viewer';
  const isOwner = role === 'owner';
  const isAdmin = role === 'admin';
  const isAdminOrOwner = isOwner || isAdmin;
  const isPrimaryAdmin = isAdmin && Boolean(authUser?.isPrimaryAdmin);
  const isAssistant = role === 'assistant';
  const isViewer = !isOwner && !isAdmin && !isAssistant;

  return {
    role,
    isOwner,
    isAdmin,
    isAdminOrOwner,
    isPrimaryAdmin,
    isAssistant,
    isViewer,
    // Full edit on Budget, Admin Letters, Ceremony Expenses/Metadata, Transfers, Years, Backup/Restore, Unlock
    canEditFullDocs: isAdminOrOwner,
    // Assistant can ONLY add/edit Ceremony donor names & offerings (plus Admin/Owner)
    canEditCeremonyDonors: isAdminOrOwner || isAssistant,
    // Strict Q2 rule: Viewers (not logged in) CANNOT click PDF / Word / Excel / Print / Telegram
    canExportDocuments: isAdminOrOwner || isAssistant,
    canManageTeam: isAdminOrOwner,
    // Stealth Owner ONLY
    canSeeOwnerTelemetry: isOwner
  };
}

function getAuthHeaders(extra = {}) {
  const session = getSavedAuthSession();
  const headers = { 'Content-Type': 'application/json', ...extra };
  if (session?.token) {
    headers.Authorization = `Bearer ${session.token}`;
  }
  return headers;
}

async function safeJsonFetch(url, options = {}) {
  const res = await fetch(url, options);
  const ct = String(res.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) {
    return {
      ok: false,
      status: res.status,
      unavailable: res.status === 404 || ct.includes('text/html'),
      error: `Server HTTP ${res.status}`
    };
  }
  const json = await res.json();
  return { ...json, status: res.status };
}

export async function verifyAuthSession() {
  try {
    const data = await safeJsonFetch('/api/auth', {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (data.unavailable) {
      return { ok: false, unavailable: true, authenticated: false, user: null };
    }
    if (data.ok && data.authenticated && data.user) {
      const existing = getSavedAuthSession();
      if (existing?.token) {
        saveAuthSession({ token: existing.token, user: data.user });
      }
      return {
        ok: true,
        authenticated: true,
        user: data.user,
        storageMode: data.storageMode,
        cloudConfigured: Boolean(data.cloudConfigured)
      };
    }
    if (data.ok && !data.authenticated) {
      clearAuthSession();
    }
    return {
      ok: Boolean(data.ok),
      authenticated: false,
      user: null,
      storageMode: data.storageMode,
      cloudConfigured: Boolean(data.cloudConfigured)
    };
  } catch {
    return { ok: false, offline: true, authenticated: false, user: getSavedAuthSession()?.user || null };
  }
}

export async function loginWithCredentials(username, password) {
  const data = await safeJsonFetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'login', username, password })
  });
  if (!data.ok || !data.token || !data.user) {
    throw new Error(data.error || 'ចូលប្រព័ន្ធមិនជោគជ័យទេ');
  }
  saveAuthSession({ token: data.token, user: data.user });
  return { user: data.user, token: data.token, storageMode: data.storageMode };
}

export async function changeOwnPassword(currentPassword, newPassword) {
  const data = await safeJsonFetch('/api/auth', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ action: 'changePassword', currentPassword, newPassword })
  });
  if (!data.ok) {
    throw new Error(data.error || 'មិនអាចប្ដូរពាក្យសម្ងាត់បានទេ');
  }
  return data;
}

export async function fetchTeamUsers() {
  const data = await safeJsonFetch('/api/users', {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!data.ok) {
    throw new Error(data.error || 'មិនអាចទាញបញ្ជីសមាជិកបានទេ');
  }
  return data;
}

export async function createTeamUser({ username, displayName, role, password }) {
  const data = await safeJsonFetch('/api/users', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ action: 'create', username, displayName, role, password })
  });
  if (!data.ok) {
    throw new Error(data.error || 'មិនអាចបន្ថែមគណនីបានទេ');
  }
  return data;
}

export async function deleteTeamUser(userId) {
  const data = await safeJsonFetch('/api/users', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ action: 'delete', userId })
  });
  if (!data.ok) {
    throw new Error(data.error || 'មិនអាចលុបគណនីបានទេ');
  }
  return data;
}

export async function fetchCloudState(since = '') {
  try {
    const cleanSince = String(since || '').trim();
    const url = cleanSince
      ? `/api/sync?since=${encodeURIComponent(cleanSince)}`
      : '/api/sync';
    const data = await safeJsonFetch(url, { method: 'GET' });
    return data;
  } catch {
    return { ok: false, offline: true };
  }
}

export async function pushCloudState(state, summaryNote = '') {
  const session = getSavedAuthSession();
  if (!session?.token) return { ok: false, skipped: true };
  try {
    const data = await safeJsonFetch('/api/sync', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ state, summaryNote })
    });
    return data;
  } catch (err) {
    return { ok: false, offline: true, error: err?.message || 'Network error' };
  }
}

export async function sendVisitorBeacon(isMobile = false) {
  if (typeof window === 'undefined') return;
  try {
    if (window.sessionStorage.getItem(VISIT_SESSION_SENT_KEY) === '1') return;
    let vid = window.localStorage.getItem(VISITOR_ID_KEY);
    if (!vid) {
      vid = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(VISITOR_ID_KEY, vid);
    }
    window.sessionStorage.setItem(VISIT_SESSION_SENT_KEY, '1');
    await fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'visit',
        visitorId: vid,
        deviceType: isMobile ? 'mobile' : 'desktop',
        path: window.location.pathname || '/'
      })
    });
  } catch {
    // ignore beacon errors
  }
}

export async function fetchOwnerTelemetry() {
  const data = await safeJsonFetch('/api/telemetry', {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!data.ok) {
    throw new Error(data.error || 'មិនអាចទាញទិន្នន័យត្រួតពិនិត្យបានទេ');
  }
  return data;
}
