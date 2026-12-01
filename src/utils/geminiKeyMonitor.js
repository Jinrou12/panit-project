// 2-Level "2-Basket Fruit Caretaker" Self-Healing Health Monitor (adapted cleanly from ann klee)
//   Level 1 — Model Baskets:
//     Basket 1 (🟢 Healthy Models):     Verified 200 OK multimodal models sorted fastest-first.
//     Basket 2 (🔒 Quarantined Models): 503 / Timeout / 404 models isolated automatically,
//                                       auto-healed back into Basket 1 once 200 OK returns.
//   Level 2 — API Key Baskets:
//     Basket 1 (🟢 Healthy Keys):       Verified 200 OK keys balanced with Round-Robin rotation.
//     Basket 2 (🔒 Quarantined Keys):   429 (65s RPM / 30m Daily) / 401 / 403 / failed keys
//                                       locked away until an Auto-Heal probe returns 200 OK.
//
// Security: Persists ONLY non-reversible fingerprints + masked labels in localStorage (NEVER raw keys).

export const CANDIDATE_GEMINI_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-3.1-flash-lite'
];

// Valid 1x1 white PNG (67 bytes) to verify REAL multimodal vision endpoints during health probes
const TINY_PROBE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

const HEALTH_STORAGE_KEY = 'phanit_gemini_key_health_v1';
const RPM_HEAL_WAIT_MS = 65 * 1000; // 65s wait before auto-heal probe on 429 RPM
const DAILY_QUOTA_HEAL_WAIT_MS = 30 * 60 * 1000; // 30m wait before re-probing 429 Daily Quota
const INVALID_KEY_HEAL_WAIT_MS = 60 * 60 * 1000; // 60m wait on 401/403
const TRANSIENT_FIRST_HEAL_WAIT_MS = 20 * 1000; // 20s wait on first transient failure
const TRANSIENT_REPEAT_HEAL_WAIT_MS = 2 * 60 * 1000; // 2m wait on repeated transient failures
const MODEL_QUARANTINE_REPROBE_MS = 90 * 1000; // 90s before re-testing a quarantined model
const PROBE_TIMEOUT_MS = 5500;
const FAST_KEY_LATENCY_MS = 4500;

const healthStore = {
  checkedAt: 0,
  isChecking: false,
  isHealing: false,
  models: {}, // modelName -> { model, status: 'healthy'|'quarantined', latencyMs, statusCode, errorDetail, consecutiveFailures, nextHealProbeAt, lastCheckedAt }
  keys: {} // keyId -> { masked, status: 'healthy'|'quarantined', latencyMs, statusCode, errorDetail, isDailyQuota, consecutiveFailures, nextHealProbeAt, lastCheckedAt }
};

const listeners = new Set();
const scheduledHealTimers = new Map();
let roundRobinCursor = 0;
let activeScanCount = 0;
let inflightFullCheck = null;

export function setScanInProgress(active) {
  if (active) {
    activeScanCount += 1;
  } else {
    activeScanCount = Math.max(0, activeScanCount - 1);
  }
}

export function isScanInProgress() {
  return activeScanCount > 0;
}

export function parseApiKeyList(raw) {
  if (!raw) return [];
  const items = Array.isArray(raw) ? raw : String(raw).split(/[,\n\r;\s]+/);
  return Array.from(
    new Set(
      items
        .map((k) => String(k || '').trim().replace(/^["']|["']$/g, ''))
        .filter((k) => k.length >= 16)
    )
  );
}

/**
 * Deterministic short non-reversible fingerprint (never stores raw API keys in health storage).
 */
export function getKeyHealthId(rawKey) {
  const s = String(rawKey || '').trim();
  if (!s) return '';
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `k_${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function maskApiKey(rawKey) {
  const s = String(rawKey || '').trim();
  if (!s) return '—';
  if (s.length <= 12) return `${s.slice(0, 4)}...`;
  return `${s.slice(0, 6)}...${s.slice(-4)}`;
}

function isDailyQuotaMessage(text = '') {
  const lower = String(text || '').toLowerCase();
  return (
    lower.includes('perday') ||
    lower.includes('per_day') ||
    lower.includes('per day') ||
    /retry in \d+h/i.test(lower) ||
    /retry in [5-9]\dm/i.test(lower)
  );
}

function notifyListeners() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore subscriber errors
    }
  });
}

export function subscribeGeminiKeyHealth(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function saveHealthLocal() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        HEALTH_STORAGE_KEY,
        JSON.stringify({
          checkedAt: healthStore.checkedAt,
          models: healthStore.models,
          keys: healthStore.keys
        })
      );
    }
  } catch {
    // ignore storage quota errors
  }
}

function hydrateHealthLocal() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(HEALTH_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    healthStore.checkedAt = Number(parsed.checkedAt) || 0;
    if (parsed.models && typeof parsed.models === 'object') {
      healthStore.models = { ...parsed.models };
    }
    if (parsed.keys && typeof parsed.keys === 'object') {
      healthStore.keys = { ...parsed.keys };
    }
  } catch {
    // ignore malformed storage
  }
}

hydrateHealthLocal();

export function isModelHealthyNow(model) {
  const entry = healthStore.models[model];
  if (!entry) return true; // Optimistic until proven bad
  if (entry.status !== 'quarantined') return true;
  if (entry.nextHealProbeAt && Date.now() >= entry.nextHealProbeAt) return true;
  return false;
}

export function isKeyHealthyNow(rawKey) {
  const id = getKeyHealthId(rawKey);
  if (!id) return false;
  const entry = healthStore.keys[id];
  if (!entry) return true; // Optimistic until proven bad
  if (entry.status !== 'quarantined') return true;
  if (entry.nextHealProbeAt && Date.now() >= entry.nextHealProbeAt) return true;
  return false;
}

/**
 * Basket 1 (🟢 Healthy) models sorted fastest-first (with quality preference when desired),
 * followed by Basket 2 (🔒 Quarantined) models as last-resort fallback.
 */
export function getOrderedHealthyModels({
  candidates = CANDIDATE_GEMINI_MODELS,
  preferQuality = true
} = {}) {
  const healthy = [];
  const quarantined = [];

  candidates.forEach((model, idx) => {
    const entry = healthStore.models[model];
    const isOk = isModelHealthyNow(model);
    const baseLatency = Number(entry?.latencyMs) || 1800 + idx * 250;
    // Slight preference for primary model on tie when preferQuality is enabled
    const qualityBias = preferQuality && model === 'gemini-3-flash-preview' ? -300 : 0;
    const score = baseLatency + qualityBias;

    if (isOk) {
      healthy.push({ model, score, idx });
    } else {
      quarantined.push({ model, nextHeal: Number(entry?.nextHealProbeAt) || 0, idx });
    }
  });

  healthy.sort((a, b) => a.score - b.score || a.idx - b.idx);
  quarantined.sort((a, b) => a.nextHeal - b.nextHeal || a.idx - b.idx);

  return [...healthy.map((x) => x.model), ...quarantined.map((x) => x.model)];
}

/**
 * Basket 1 (🟢 Healthy) API keys balanced with Round-Robin rotation across fast healthy keys,
 * followed by Basket 2 (🔒 Quarantined) keys as last-resort fallback.
 */
export function getOrderedHealthyKeys(rawKeys = [], { advanceCursor = false } = {}) {
  const uniqueKeys = parseApiKeyList(rawKeys);
  if (uniqueKeys.length <= 1) return uniqueKeys;

  const fastHealthy = [];
  const slowHealthy = [];
  const quarantined = [];

  uniqueKeys.forEach((key, idx) => {
    const id = getKeyHealthId(key);
    const entry = healthStore.keys[id];
    const isOk = isKeyHealthyNow(key);
    const latency = Number(entry?.latencyMs) || 1500;

    if (isOk) {
      if (latency <= FAST_KEY_LATENCY_MS) {
        fastHealthy.push({ key, latency, idx });
      } else {
        slowHealthy.push({ key, latency, idx });
      }
    } else {
      quarantined.push({ key, nextHeal: Number(entry?.nextHealProbeAt) || 0, idx });
    }
  });

  // Round-robin rotation among fast healthy keys so quota spreads evenly across all 6 keys
  let rotatedFast = fastHealthy.map((x) => x.key);
  if (rotatedFast.length > 1) {
    const offset = roundRobinCursor % rotatedFast.length;
    rotatedFast = [...rotatedFast.slice(offset), ...rotatedFast.slice(0, offset)];
    if (advanceCursor) {
      roundRobinCursor = (roundRobinCursor + 1) % 100000;
    }
  }

  slowHealthy.sort((a, b) => a.latency - b.latency || a.idx - b.idx);
  quarantined.sort((a, b) => a.nextHeal - b.nextHeal || a.idx - b.idx);

  return [
    ...rotatedFast,
    ...slowHealthy.map((x) => x.key),
    ...quarantined.map((x) => x.key)
  ];
}

function scheduleSingleHealProbe(timerKey, delayMs, probeFn) {
  if (typeof window === 'undefined') return;
  if (scheduledHealTimers.has(timerKey)) {
    clearTimeout(scheduledHealTimers.get(timerKey));
  }
  const safeDelay = Math.max(5000, Math.min(delayMs, 35 * 60 * 1000));
  const tid = setTimeout(async () => {
    scheduledHealTimers.delete(timerKey);
    if (isScanInProgress()) {
      // Defer background heal if user is actively scanning
      scheduleSingleHealProbe(timerKey, 15000, probeFn);
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    try {
      await probeFn();
    } catch {
      // ignore background heal errors
    }
  }, safeDelay);
  scheduledHealTimers.set(timerKey, tid);
}

async function probeGeminiVisionEndpoint(model, apiKey, timeoutMs = PROBE_TIMEOUT_MS) {
  const t0 = Date.now();
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: 'Reply OK' },
              { inline_data: { mime_type: 'image/png', data: TINY_PROBE_PNG_BASE64 } }
            ]
          }
        ],
        generationConfig: { maxOutputTokens: 4, temperature: 0 }
      })
    });
    const latencyMs = Date.now() - t0;
    if (res.ok) {
      return { ok: true, statusCode: res.status, latencyMs, errorDetail: '' };
    }
    const errBody = await res.text().catch(() => '');
    return {
      ok: false,
      statusCode: res.status,
      latencyMs,
      errorDetail: errBody.slice(0, 220)
    };
  } catch (err) {
    return {
      ok: false,
      statusCode: err?.name === 'AbortError' ? 504 : 0,
      latencyMs: Date.now() - t0,
      errorDetail: String(err?.message || 'timeout')
    };
  } finally {
    clearTimeout(tid);
  }
}

/**
 * Record live runtime result for a Model -> moves broken models to Basket 2 (🔒) & schedules Auto-Heal.
 */
export function reportModelRuntimeResult(
  model,
  { ok, latencyMs = 0, statusCode = 200, errorDetail = '', sampleKey = '' } = {}
) {
  if (!model) return;
  const now = Date.now();
  const prev = healthStore.models[model] || {};

  if (ok) {
    healthStore.models[model] = {
      model,
      status: 'healthy',
      latencyMs: Math.max(1, Math.round(latencyMs || prev.latencyMs || 1500)),
      statusCode: 200,
      errorDetail: '',
      consecutiveFailures: 0,
      nextHealProbeAt: 0,
      lastCheckedAt: now
    };
  } else if ([404, 500, 502, 503, 504].includes(Number(statusCode))) {
    // Only quarantine a MODEL on server/model errors (404/5xx/timeout) — never on key-specific 429/401/403
    const fails = (Number(prev.consecutiveFailures) || 0) + 1;
    const waitMs = Number(statusCode) === 404 ? INVALID_KEY_HEAL_WAIT_MS : MODEL_QUARANTINE_REPROBE_MS;
    healthStore.models[model] = {
      model,
      status: 'quarantined',
      latencyMs: Math.round(latencyMs || 0),
      statusCode: Number(statusCode) || 503,
      errorDetail: String(errorDetail || '').slice(0, 140),
      consecutiveFailures: fails,
      nextHealProbeAt: now + waitMs,
      lastCheckedAt: now
    };

    if (sampleKey && Number(statusCode) !== 404) {
      scheduleSingleHealProbe(`model:${model}`, waitMs + 1500, async () => {
        const probe = await probeGeminiVisionEndpoint(model, sampleKey);
        reportModelRuntimeResult(model, { ...probe, sampleKey });
      });
    }
  }

  healthStore.checkedAt = now;
  saveHealthLocal();
  notifyListeners();
}

/**
 * Record live runtime result for an API Key -> moves 429/401/403 keys to Basket 2 (🔒) & schedules Auto-Heal.
 */
export function reportKeyRuntimeResult(
  rawKey,
  { ok, latencyMs = 0, statusCode = 200, errorDetail = '', probeModel = '' } = {}
) {
  const id = getKeyHealthId(rawKey);
  if (!id) return;
  const now = Date.now();
  const prev = healthStore.keys[id] || {};
  const masked = maskApiKey(rawKey);

  if (ok) {
    healthStore.keys[id] = {
      id,
      masked,
      status: 'healthy',
      latencyMs: Math.max(1, Math.round(latencyMs || prev.latencyMs || 1500)),
      statusCode: 200,
      errorDetail: '',
      isDailyQuota: false,
      consecutiveFailures: 0,
      nextHealProbeAt: 0,
      lastCheckedAt: now
    };
  } else {
    const code = Number(statusCode) || 0;
    const fails = (Number(prev.consecutiveFailures) || 0) + 1;
    const daily = code === 429 && isDailyQuotaMessage(errorDetail);

    let waitMs = TRANSIENT_FIRST_HEAL_WAIT_MS;
    if (code === 429) {
      waitMs = daily ? DAILY_QUOTA_HEAL_WAIT_MS : RPM_HEAL_WAIT_MS;
    } else if ([400, 401, 403].includes(code)) {
      waitMs = INVALID_KEY_HEAL_WAIT_MS;
    } else if (fails >= 2) {
      waitMs = TRANSIENT_REPEAT_HEAL_WAIT_MS;
    }

    healthStore.keys[id] = {
      id,
      masked,
      status: 'quarantined',
      latencyMs: Math.round(latencyMs || 0),
      statusCode: code,
      errorDetail: String(errorDetail || '').slice(0, 140),
      isDailyQuota: daily,
      consecutiveFailures: fails,
      nextHealProbeAt: now + waitMs,
      lastCheckedAt: now
    };

    // Automatically schedule background Auto-Heal probe when cooldown expires (except invalid 401/403)
    if (![400, 401, 403].includes(code)) {
      const healModel = probeModel || getOrderedHealthyModels()[0] || CANDIDATE_GEMINI_MODELS[1];
      scheduleSingleHealProbe(`key:${id}`, waitMs + 2000, async () => {
        const probe = await probeGeminiVisionEndpoint(healModel, rawKey);
        reportKeyRuntimeResult(rawKey, { ...probe, probeModel: healModel });
      });
    }
  }

  healthStore.checkedAt = now;
  saveHealthLocal();
  notifyListeners();
}

/**
 * On-demand 2-Basket Health Check:
 *  1. Probes candidate Vision models in parallel with a real 1x1 PNG (using first available key)
 *  2. Uses the fastest healthy model to probe all API keys in parallel
 *  3. Populates Basket 1 (🟢 Healthy) and Basket 2 (🔒 Quarantined) cleanly!
 */
export async function runFull2BasketHealthCheck(rawKeys = []) {
  const keys = parseApiKeyList(rawKeys);
  if (keys.length === 0) {
    return get2BasketSnapshot([]);
  }
  if (inflightFullCheck) return inflightFullCheck;

  healthStore.isChecking = true;
  notifyListeners();

  inflightFullCheck = (async () => {
    try {
      const probeKey = getOrderedHealthyKeys(keys)[0] || keys[0];

      // Level 1: Probe candidate models in parallel
      await Promise.all(
        CANDIDATE_GEMINI_MODELS.map(async (model) => {
          const res = await probeGeminiVisionEndpoint(model, probeKey);
          if (res.ok || [404, 500, 502, 503, 504].includes(res.statusCode)) {
            reportModelRuntimeResult(model, { ...res, sampleKey: probeKey });
          }
        })
      );

      const bestModel = getOrderedHealthyModels({ preferQuality: false })[0] || CANDIDATE_GEMINI_MODELS[1];

      // Level 2: Probe every key in parallel against the fastest verified model
      await Promise.all(
        keys.map(async (k) => {
          const res = await probeGeminiVisionEndpoint(bestModel, k);
          reportKeyRuntimeResult(k, { ...res, probeModel: bestModel });
        })
      );

      healthStore.checkedAt = Date.now();
      saveHealthLocal();
      return get2BasketSnapshot(keys);
    } finally {
      healthStore.isChecking = false;
      inflightFullCheck = null;
      notifyListeners();
    }
  })();

  return inflightFullCheck;
}

/**
 * Clean UI snapshot of Basket 1 (🟢 Healthy) & Basket 2 (🔒 Quarantined) for Models & Keys.
 */
export function get2BasketSnapshot(rawKeys = []) {
  const keys = parseApiKeyList(rawKeys);
  const now = Date.now();

  const healthyModels = [];
  const quarantinedModels = [];
  CANDIDATE_GEMINI_MODELS.forEach((m) => {
    const entry = healthStore.models[m] || { model: m, status: 'healthy', latencyMs: 0 };
    if (isModelHealthyNow(m)) {
      healthyModels.push(entry);
    } else {
      quarantinedModels.push(entry);
    }
  });

  const healthyKeys = [];
  const quarantinedKeys = [];
  keys.forEach((k) => {
    const id = getKeyHealthId(k);
    const entry = healthStore.keys[id] || {
      id,
      masked: maskApiKey(k),
      status: 'healthy',
      latencyMs: 0,
      statusCode: 0,
      isDailyQuota: false,
      nextHealProbeAt: 0
    };
    const remSec =
      entry.nextHealProbeAt && entry.nextHealProbeAt > now
        ? Math.ceil((entry.nextHealProbeAt - now) / 1000)
        : 0;
    const item = { ...entry, masked: maskApiKey(k), retryInSeconds: remSec };
    if (isKeyHealthyNow(k)) {
      healthyKeys.push(item);
    } else {
      quarantinedKeys.push(item);
    }
  });

  return {
    checkedAt: healthStore.checkedAt,
    isChecking: healthStore.isChecking,
    totalKeys: keys.length,
    totalModels: CANDIDATE_GEMINI_MODELS.length,
    healthyModels,
    quarantinedModels,
    healthyKeys,
    quarantinedKeys
  };
}
