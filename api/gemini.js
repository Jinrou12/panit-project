/**
 * Vercel Serverless Function: /api/gemini
 * Keeps GEMINI_API_KEYS 100% hidden on the server in production with 2-Basket Auto-Rotation & Auto-Heal:
 *   Level 1 — Model Baskets (🟢 Healthy vs 🔒 Quarantined 503/Timeout/404)
 *   Level 2 — Key Baskets   (🟢 Healthy Round-Robin vs 🔒 Quarantined 429 RPM 65s / Daily 30m / 401-403)
 */

const MODEL_CHAIN = ['gemini-3-flash-preview', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.7-flash'];
const PER_MODEL_TIMEOUT_MS = 28000;
const RPM_COOLDOWN_MS = 65 * 1000;
const DAILY_COOLDOWN_MS = 30 * 60 * 1000;
const MODEL_COOLDOWN_MS = 90 * 1000;

// Warm-instance 2-Basket Quarantine Maps (persists across warm serverless invocations)
const quarantinedModels = new Map(); // model -> unblockTs
const quarantinedKeys = new Map(); // key -> unblockTs
let rrCursor = 0;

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

function isDailyQuotaMsg(txt = '') {
  const lower = String(txt || '').toLowerCase();
  return lower.includes('perday') || lower.includes('per_day') || lower.includes('per day') || /retry in \d+h/i.test(lower);
}

function getOrderedModels() {
  const now = Date.now();
  const healthy = [];
  const locked = [];
  MODEL_CHAIN.forEach((m) => {
    const until = quarantinedModels.get(m) || 0;
    if (until <= now) {
      quarantinedModels.delete(m);
      healthy.push(m);
    } else {
      locked.push(m);
    }
  });
  return [...healthy, ...locked];
}

function getOrderedKeys(allKeys) {
  const now = Date.now();
  const healthy = [];
  const locked = [];
  allKeys.forEach((k) => {
    const until = quarantinedKeys.get(k) || 0;
    if (until <= now) {
      quarantinedKeys.delete(k);
      healthy.push(k);
    } else {
      locked.push(k);
    }
  });
  let rotated = healthy;
  if (healthy.length > 1) {
    const off = rrCursor % healthy.length;
    rotated = [...healthy.slice(off), ...healthy.slice(0, off)];
    rrCursor = (rrCursor + 1) % 100000;
  }
  return [...rotated, ...locked];
}

function extractNonThoughtText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const nonThought = parts
    .filter((p) => !p?.thought && typeof p?.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();
  return nonThought || parts.map((p) => p?.text || '').join('\n').trim();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const allKeys = parseKeyPool();
  if (allKeys.length === 0) {
    return res.status(500).json({ error: 'Server missing GEMINI_API_KEYS or GEMINI_API_KEY environment variable' });
  }

  const {
    prompt,
    mimeType,
    base64Data,
    tableCropBase64 = '',
    extraImages = [],
    thinkingMode = 'medium'
  } = req.body || {};

  if (!prompt || !mimeType || !base64Data) {
    return res.status(400).json({ error: 'Missing prompt, mimeType, or base64Data' });
  }

  const parts = [
    { text: prompt },
    { inline_data: { mime_type: mimeType, data: base64Data } }
  ];
  if (tableCropBase64) {
    parts.push({ text: 'Zoomed Receipt Table & Totals Zone:' });
    parts.push({ inline_data: { mime_type: 'image/jpeg', data: tableCropBase64 } });
  }
  if (Array.isArray(extraImages) && extraImages.length > 0) {
    extraImages.forEach((imgObj) => {
      if (!imgObj?.base64) return;
      if (imgObj.label) parts.push({ text: imgObj.label });
      parts.push({ inline_data: { mime_type: 'image/jpeg', data: imgObj.base64 } });
    });
  }

  const orderedModels = getOrderedModels();
  const orderedKeys = getOrderedKeys(allKeys);
  const isLowThinking = thinkingMode === 'low';

  // Build (model, key) pairs from Basket 1 (🟢 Healthy) first:
  // Prioritize rotating healthy keys on the #1 healthy model first so a 429 on Key #1
  // immediately succeeds on Key #2 without stalling on unavailable fallback models.
  const pairs = [];
  const seen = new Set();
  const addPair = (m, k) => {
    const sig = `${m}::${k}`;
    if (seen.has(sig)) return;
    seen.add(sig);
    pairs.push({ model: m, key: k });
  };
  for (let k = 0; k < Math.min(orderedKeys.length, 6); k += 1) {
    addPair(orderedModels[0], orderedKeys[k]);
  }
  for (let m = 1; m < orderedModels.length; m += 1) {
    for (let k = 0; k < Math.min(orderedKeys.length, 3); k += 1) {
      addPair(orderedModels[m], orderedKeys[k]);
    }
  }

  let lastStatus = 500;
  let lastError = 'Gemini request failed';

  for (const { model, key } of pairs.slice(0, 8)) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), PER_MODEL_TIMEOUT_MS);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
      const generationConfig = {
        temperature: 0.0,
        responseMimeType: 'application/json',
        thinkingConfig:
          model === 'gemini-3-flash-preview'
            ? { thinkingLevel: isLowThinking ? 'LOW' : 'MEDIUM' }
            : { thinkingBudget: isLowThinking ? 512 : 1024 }
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        signal: ac.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig
        })
      });

      if (response.ok) {
        quarantinedModels.delete(model);
        quarantinedKeys.delete(key);
        const data = await response.json();
        const rawText = extractNonThoughtText(data);
        return res.status(200).json({ rawText, modelUsed: model });
      }

      lastStatus = response.status;
      lastError = await response.text().catch(() => '');

      if (response.status === 429) {
        quarantinedKeys.set(key, Date.now() + (isDailyQuotaMsg(lastError) ? DAILY_COOLDOWN_MS : RPM_COOLDOWN_MS));
        continue;
      }
      if ([400, 401, 403].includes(response.status)) {
        quarantinedKeys.set(key, Date.now() + 60 * 60 * 1000);
        continue;
      }
      if ([404, 500, 502, 503, 504].includes(response.status)) {
        quarantinedModels.set(model, Date.now() + MODEL_COOLDOWN_MS);
        continue;
      }
      break;
    } catch (err) {
      lastStatus = 504;
      lastError = err?.message || 'Network or timeout error';
      quarantinedModels.set(model, Date.now() + MODEL_COOLDOWN_MS);
    } finally {
      clearTimeout(timer);
    }
  }

  return res.status(lastStatus).json({ error: lastError });
}
