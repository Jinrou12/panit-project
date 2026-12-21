import { metric } from '@vercel/functions';
import {
  getBearerToken,
  parseJsonBody,
  sanitizeUserForClient,
  verifyAuthToken
} from './_lib/authCore.js';
import {
  appendActivityLog,
  findUserById,
  getCloudStateMeta,
  getCloudStateSnapshot,
  getStorageMode,
  saveCloudStateSnapshot
} from './_lib/store.js';

/**
 * Vercel Serverless Function: /api/sync
 * Cloud Multi-Year State Sync with Strict Server-Side Role Enforcement:
 *  - GET  : Public read of latest authoritative cloud pagoda state (Viewers/All roles see live data).
 *  - POST : Requires verified Bearer token:
 *      * `owner` / `admin` : Full read/write sync across all years & documents.
 *      * `assistant`       : Server-side `mergeAssistantDonorEditsOnly()` — ONLY allows adding new
 *                            donors or editing donor name/riel/usd/note inside existing Ceremony
 *                            donor lists! All Budget, Admin Letters, Expenses, Titles, Locks &
 *                            Years are mathematically preserved from the authoritative cloud copy!
 *      * `viewer` (no auth): 401 Unauthorized.
 */

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4.4mb'
    }
  }
};

function mergeDonorArrayForAssistant(baseDonors = [], incomingDonors = []) {
  if (!Array.isArray(incomingDonors)) return baseDonors;
  const baseArr = Array.isArray(baseDonors) ? baseDonors : [];
  const incomingById = new Map();
  incomingDonors.forEach((d) => {
    if (d && d.id !== undefined && d.id !== null) {
      incomingById.set(String(d.id), d);
    }
  });

  const pickNum = (val, fallback) =>
    val !== undefined && val !== null && Number.isFinite(Number(val)) ? Number(val) : fallback;

  // Preserve ALL existing donors (assistants cannot delete pre-existing records),
  // allowing ONLY safe edits to donor name, offerings (amountRiel/Usd, cashRiel/Usd, qrRiel/Usd), and note!
  const merged = baseArr.map((orig) => {
    if (!orig || orig.id === undefined || orig.id === null) return orig;
    const edited = incomingById.get(String(orig.id));
    if (!edited) return orig;
    const next = {
      ...orig,
      name: typeof edited.name === 'string' ? edited.name : orig.name,
      note: typeof edited.note === 'string' ? edited.note : orig.note
    };
    if ('amountRiel' in orig || 'amountRiel' in edited) {
      next.amountRiel = pickNum(edited.amountRiel, orig.amountRiel || 0);
    }
    if ('amountUsd' in orig || 'amountUsd' in edited) {
      next.amountUsd = pickNum(edited.amountUsd, orig.amountUsd || 0);
    }
    if ('cashRiel' in orig || 'cashRiel' in edited) {
      next.cashRiel = pickNum(edited.cashRiel, orig.cashRiel || 0);
    }
    if ('cashUsd' in orig || 'cashUsd' in edited) {
      next.cashUsd = pickNum(edited.cashUsd, orig.cashUsd || 0);
    }
    if ('qrRiel' in orig || 'qrRiel' in edited) {
      next.qrRiel = pickNum(edited.qrRiel, orig.qrRiel || 0);
    }
    if ('qrUsd' in orig || 'qrUsd' in edited) {
      next.qrUsd = pickNum(edited.qrUsd, orig.qrUsd || 0);
    }
    if ('riel' in orig || 'riel' in edited) {
      next.riel = pickNum(edited.riel, orig.riel || 0);
    }
    if ('usd' in orig || 'usd' in edited) {
      next.usd = pickNum(edited.usd, orig.usd || 0);
    }
    return next;
  });

  // Allow appending brand-new donors added by the assistant
  const existingIds = new Set(baseArr.map((d) => String(d?.id ?? '')));
  incomingDonors.forEach((d) => {
    if (!d || d.id === undefined || d.id === null) return;
    const sid = String(d.id);
    if (!existingIds.has(sid)) {
      const cleanNew = {
        id: d.id,
        name: String(d.name || ''),
        note: String(d.note || '')
      };
      if ('amountRiel' in d || 'amountUsd' in d) {
        cleanNew.amountRiel = pickNum(d.amountRiel, 0);
        cleanNew.amountUsd = pickNum(d.amountUsd, 0);
      }
      if ('cashRiel' in d || 'cashUsd' in d || 'qrRiel' in d || 'qrUsd' in d) {
        cleanNew.cashRiel = pickNum(d.cashRiel, 0);
        cleanNew.cashUsd = pickNum(d.cashUsd, 0);
        cleanNew.qrRiel = pickNum(d.qrRiel, 0);
        cleanNew.qrUsd = pickNum(d.qrUsd, 0);
      }
      if ('riel' in d || 'usd' in d) {
        cleanNew.riel = pickNum(d.riel, 0);
        cleanNew.usd = pickNum(d.usd, 0);
      }
      merged.push(cleanNew);
      existingIds.add(sid);
    }
  });

  return merged;
}

function mergeAssistantDonorEditsOnly(baseState, incomingState) {
  const merged = JSON.parse(JSON.stringify(baseState));
  const baseYears = merged?.yearsArchive || {};
  const incYears = incomingState?.yearsArchive || {};

  Object.keys(baseYears).forEach((yr) => {
    const baseCer = baseYears[yr]?.ceremonies;
    const incCer = incYears[yr]?.ceremonies;
    if (!baseCer || !incCer) return;

    // 1. Pchum Ben shifts donors
    if (baseCer.pchum_ben?.shiftsData && incCer.pchum_ben?.shiftsData) {
      Object.keys(baseCer.pchum_ben.shiftsData).forEach((sk) => {
        if (baseCer.pchum_ben.shiftsData[sk] && incCer.pchum_ben.shiftsData[sk]) {
          baseCer.pchum_ben.shiftsData[sk].donors = mergeDonorArrayForAssistant(
            baseCer.pchum_ben.shiftsData[sk].donors,
            incCer.pchum_ben.shiftsData[sk].donors
          );
        }
      });
    }

    // 2. Kathin groups donors
    if (baseCer.kathin?.groupsData && incCer.kathin?.groupsData) {
      Object.keys(baseCer.kathin.groupsData).forEach((gk) => {
        if (baseCer.kathin.groupsData[gk] && incCer.kathin.groupsData[gk]) {
          baseCer.kathin.groupsData[gk].donors = mergeDonorArrayForAssistant(
            baseCer.kathin.groupsData[gk].donors,
            incCer.kathin.groupsData[gk].donors
          );
        }
      });
    }

    // 3. Khmer New Year 3-day donors
    if (baseCer.khmer_new_year?.daysData && incCer.khmer_new_year?.daysData) {
      Object.keys(baseCer.khmer_new_year.daysData).forEach((dk) => {
        if (baseCer.khmer_new_year.daysData[dk] && incCer.khmer_new_year.daysData[dk]) {
          baseCer.khmer_new_year.daysData[dk].donors = mergeDonorArrayForAssistant(
            baseCer.khmer_new_year.daysData[dk].donors,
            incCer.khmer_new_year.daysData[dk].donors
          );
        }
      });
    }

    // 4. Cheng Meng donors
    if (baseCer.cheng_meng && incCer.cheng_meng) {
      baseCer.cheng_meng.donors = mergeDonorArrayForAssistant(
        baseCer.cheng_meng.donors,
        incCer.cheng_meng.donors
      );
    }

    // 5. Existing Custom Ceremonies donors (assistants cannot add/delete ceremonies themselves)
    if (Array.isArray(baseCer.customList) && Array.isArray(incCer.customList)) {
      const incById = new Map(incCer.customList.filter((c) => c?.id).map((c) => [c.id, c]));
      baseCer.customList.forEach((c) => {
        const incItem = c?.id ? incById.get(c.id) : null;
        if (incItem) {
          c.donors = mergeDonorArrayForAssistant(c.donors, incItem.donors);
        }
      });
    }
  });

  merged.updatedAt = new Date().toISOString();
  return merged;
}

// Lightweight in-memory activity throttle so rapid inline edits don't flood the activity log
const lastSyncLogByUser = new Map();

function readSinceParam(req) {
  if (req?.query && typeof req.query.since === 'string') {
    return req.query.since.trim();
  }
  try {
    const u = new URL(req?.url || '/', 'http://localhost');
    return String(u.searchParams.get('since') || '').trim();
  } catch {
    return '';
  }
}

function isSameSyncTimestamp(remoteIso, clientSinceIso) {
  if (!remoteIso || !clientSinceIso) return false;
  if (remoteIso === clientSinceIso) return true;
  const rMs = Date.parse(remoteIso);
  const cMs = Date.parse(clientSinceIso);
  return Number.isFinite(rMs) && Number.isFinite(cMs) && rMs === cMs;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const storageMode = getStorageMode();

  if (req.method === 'GET') {
    if (storageMode === 'unconfigured') {
      return res.status(200).json({
        ok: true,
        cloudConfigured: false,
        storageMode,
        snapshot: null
      });
    }
    const startedAt = performance.now();
    try {
      const since = readSinceParam(req);
      // Egress-Saving Fast Path: check ~90-byte metadata first when client supplies `?since=`
      if (since) {
        const meta = await getCloudStateMeta();
        if (!meta) {
          metric('sync.read', 1, { outcome: 'empty', mode: 'meta' });
          return res.status(200).json({
            ok: true,
            cloudConfigured: true,
            storageMode,
            unchanged: false,
            snapshot: null
          });
        }
        if (isSameSyncTimestamp(meta.updatedAt, since)) {
          metric('sync.read', 1, { outcome: 'unchanged', mode: 'meta' });
          metric('sync.duration_ms', performance.now() - startedAt, { op: 'read', mode: 'meta' });
          return res.status(200).json({
            ok: true,
            cloudConfigured: true,
            storageMode,
            unchanged: true,
            updatedAt: meta.updatedAt,
            version: meta.version
          });
        }
      }

      const snapshot = await getCloudStateSnapshot();
      metric('sync.read', 1, { outcome: 'full', mode: since ? 'delta_miss' : 'initial' });
      metric('sync.duration_ms', performance.now() - startedAt, { op: 'read', mode: 'full' });
      return res.status(200).json({
        ok: true,
        cloudConfigured: true,
        storageMode,
        unchanged: false,
        snapshot
      });
    } catch (err) {
      metric('sync.read', 1, { outcome: 'error', mode: 'read' });
      return res.status(500).json({
        ok: false,
        error: err?.message || 'Failed to read cloud state'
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
      error: 'Cloud Sync មិនទាន់ភ្ជាប់ Supabase ទេ'
    });
  }

  const token = getBearerToken(req);
  const claims = verifyAuthToken(token);
  if (!claims?.uid) {
    return res.status(401).json({
      ok: false,
      error: 'សូមចូលគណនីជាមុនសិន ដើម្បីរក្សាទុកទិន្នន័យឡើង Cloud'
    });
  }

  let caller;
  try {
    const liveRow = await findUserById(claims.uid);
    if (!liveRow) {
      return res.status(401).json({ ok: false, error: 'សម័យចូលគណនីផុតកំណត់ហើយ' });
    }
    caller = sanitizeUserForClient(liveRow);
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Auth lookup error' });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
  }

  const incomingState = body?.state;
  const summaryNote = String(body?.summaryNote || '').trim();
  if (!incomingState || typeof incomingState !== 'object' || !incomingState.yearsArchive) {
    return res.status(400).json({ ok: false, error: 'Invalid state snapshot payload' });
  }

  const writeStartedAt = performance.now();
  try {
    let stateToPersist = incomingState;
    let actionName = 'state_sync';

    if (caller.role === 'assistant') {
      actionName = 'donor_sync';
      const existingSnap = await getCloudStateSnapshot();
      if (existingSnap?.state) {
        // Strict server-side donor-only merge guard!
        stateToPersist = mergeAssistantDonorEditsOnly(existingSnap.state, incomingState);
      }
    } else if (caller.role !== 'owner' && caller.role !== 'admin') {
      return res.status(403).json({ ok: false, error: 'គ្មានសិទ្ធិកែប្រែទិន្នន័យទេ' });
    }

    const saved = await saveCloudStateSnapshot({
      state: stateToPersist,
      updatedBy: caller.username,
      updatedRole: caller.role
    });

    const nowMs = Date.now();
    const prevLogTs = lastSyncLogByUser.get(caller.username) || 0;
    if (nowMs - prevLogTs > 20000 || summaryNote) {
      lastSyncLogByUser.set(caller.username, nowMs);
      await appendActivityLog({
        actorUsername: caller.username,
        actorRole: caller.role,
        action: actionName,
        detail:
          summaryNote ||
          (caller.role === 'assistant'
            ? 'បានបន្ថែម/កែឈ្មោះ និងបច្ច័យសប្បុរសជនពិធីបុណ្យ'
            : `បានរក្សាទុកការកែប្រែទិន្នន័យ (ឆ្នាំ ${stateToPersist.activeYear || ''})`)
      });
    }

    metric('sync.write', 1, { outcome: 'success', role: caller.role });
    metric('sync.duration_ms', performance.now() - writeStartedAt, { op: 'write', mode: caller.role });

    return res.status(200).json({
      ok: true,
      updatedAt: saved.updatedAt,
      version: saved.version,
      // When assistant submits, return merged authoritative state so client immediately aligns
      mergedState: caller.role === 'assistant' ? stateToPersist : undefined
    });
  } catch (err) {
    metric('sync.write', 1, { outcome: 'error', role: caller.role });
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Failed to sync state to cloud'
    });
  }
}
