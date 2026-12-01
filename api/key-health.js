/**
 * Vercel Serverless 2-Basket Health Caretaker (/api/key-health)
 * Adapted cleanly from ann klee's 2-Level Model + Key Basket architecture (standalone, zero external creds).
 * Probes all candidate Vision models & API keys in parallel using a real 1x1 PNG,
 * returning ONLY masked labels & non-reversible fingerprints (NEVER raw API keys).
 */

const CANDIDATE_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-3.1-flash-lite'
];

const TINY_PROBE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

const PROBE_TIMEOUT_MS = 5500;
const CACHE_TTL_MS = 3 * 60 * 1000;
let cachedSnapshot = null;

function parseKeyPool() {
  const rawList = [
    process.env.GEMINI_API_KEYS || '',
    process.env.VITE_GEMINI_API_KEYS || '',
    process.env.GEMINI_API_KEY || '',
    process.env.VITE_GEMINI_API_KEY || ''
  ].join(',');
  return Array.from(
    new Set(
      rawList
        .split(/[,\n\r;\s]+/)
        .map((k) => String(k || '').trim().replace(/^["']|["']$/g, ''))
        .filter((k) => k.length >= 16)
    )
  );
}

function maskKey(k) {
  const s = String(k || '').trim();
  return s.length <= 12 ? `${s.slice(0, 4)}...` : `${s.slice(0, 6)}...${s.slice(-4)}`;
}

function fingerprintKey(rawKey) {
  const s = String(rawKey || '').trim();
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

async function probeVision(model, key) {
  const t0 = Date.now();
  const ac = new AbortController();
  const tid = setTimeout(() => ac.abort(), PROBE_TIMEOUT_MS);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      signal: ac.signal,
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
    if (res.ok) return { ok: true, statusCode: res.status, latencyMs };
    return { ok: false, statusCode: res.status, latencyMs };
  } catch (err) {
    return { ok: false, statusCode: err?.name === 'AbortError' ? 504 : 0, latencyMs: Date.now() - t0 };
  } finally {
    clearTimeout(tid);
  }
}

export default async function handler(req, res) {
  const force = req.query?.force === '1';
  if (!force && cachedSnapshot && Date.now() - cachedSnapshot.checkedAt < CACHE_TTL_MS) {
    return res.status(200).json(cachedSnapshot);
  }

  const keys = parseKeyPool();
  if (keys.length === 0) {
    return res.status(200).json({
      checkedAt: Date.now(),
      totalKeys: 0,
      totalModels: CANDIDATE_MODELS.length,
      healthyModels: [],
      quarantinedModels: [],
      healthyKeys: [],
      quarantinedKeys: []
    });
  }

  // Level 1: Probe all models in parallel using first key
  const modelResults = await Promise.all(
    CANDIDATE_MODELS.map(async (model) => {
      const p = await probeVision(model, keys[0]);
      return {
        model,
        status: p.ok ? 'healthy' : 'quarantined',
        statusCode: p.statusCode,
        latencyMs: p.latencyMs
      };
    })
  );
  const healthyModels = modelResults.filter((m) => m.status === 'healthy').sort((a, b) => a.latencyMs - b.latencyMs);
  const quarantinedModels = modelResults.filter((m) => m.status !== 'healthy');
  const probeModel = healthyModels[0]?.model || CANDIDATE_MODELS[0];

  // Level 2: Probe all keys in parallel against the fastest healthy model
  const keyResults = await Promise.all(
    keys.map(async (k) => {
      const p = await probeVision(probeModel, k);
      return {
        id: fingerprintKey(k),
        masked: maskKey(k),
        status: p.ok ? 'healthy' : 'quarantined',
        statusCode: p.statusCode,
        latencyMs: p.latencyMs,
        retryInSeconds: p.ok ? 0 : p.statusCode === 429 ? 65 : 90
      };
    })
  );
  const healthyKeys = keyResults.filter((k) => k.status === 'healthy').sort((a, b) => a.latencyMs - b.latencyMs);
  const quarantinedKeys = keyResults.filter((k) => k.status !== 'healthy');

  cachedSnapshot = {
    checkedAt: Date.now(),
    totalKeys: keys.length,
    totalModels: CANDIDATE_MODELS.length,
    healthyModels,
    quarantinedModels,
    healthyKeys,
    quarantinedKeys
  };

  return res.status(200).json(cachedSnapshot);
}
