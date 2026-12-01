/**
 * Vercel Serverless Function: /api/gemini
 * Keeps GEMINI_API_KEYS 100% hidden on the server in production with 2-Basket Auto-Rotation,
 * Smart In-Request 503/429 Skip, and Server-Side Hedged Racing:
 *   Level 1 — Model Baskets (🟢 Healthy vs 🔒 Quarantined 503/Timeout/404)
 *   Level 2 — Key Baskets   (🟢 Healthy Round-Robin vs 🔒 Quarantined 429 RPM 65s / Daily 30m / 401-403)
 */

const MODEL_CHAIN = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-3.1-flash-lite'
];
const PRIMARY_TIMEOUT_MS = 22000;
const FALLBACK_TIMEOUT_MS = 16000;
const SERVER_HEDGE_DELAY_MS = 10000;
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

function buildGenerationConfig(model, thinkingMode = 'medium') {
  const isLow = thinkingMode === 'low';
  if (model === 'gemini-3-flash-preview') {
    return {
      temperature: 0.0,
      responseMimeType: 'application/json',
      thinkingConfig: { thinkingLevel: isLow ? 'LOW' : 'MEDIUM' }
    };
  }
  if (model === 'gemini-3.5-flash-lite') {
    return {
      temperature: 0.0,
      responseMimeType: 'application/json',
      thinkingConfig: { thinkingBudget: isLow ? 512 : 1024 }
    };
  }
  return {
    temperature: 0.0,
    responseMimeType: 'application/json'
  };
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

async function runModelKeyAttempt({ model, key, parts, thinkingMode, timeoutMs, externalSignal }) {
  const ac = new AbortController();
  const onExternalAbort = () => ac.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      return { ok: false, aborted: true, kind: 'aborted', status: 499, error: 'Aborted' };
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      signal: ac.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: buildGenerationConfig(model, thinkingMode)
      })
    });

    if (response.ok) {
      quarantinedModels.delete(model);
      quarantinedKeys.delete(key);
      const data = await response.json();
      const rawText = extractNonThoughtText(data);
      if (!rawText) {
        return { ok: false, kind: 'model', status: 502, error: 'Empty response text from Gemini' };
      }
      return { ok: true, rawText, modelUsed: model };
    }

    const errText = await response.text().catch(() => '');
    if (response.status === 429) {
      quarantinedKeys.set(key, Date.now() + (isDailyQuotaMsg(errText) ? DAILY_COOLDOWN_MS : RPM_COOLDOWN_MS));
      return { ok: false, kind: 'key', status: 429, error: errText };
    }
    if ([401, 403].includes(response.status)) {
      quarantinedKeys.set(key, Date.now() + 60 * 60 * 1000);
      return { ok: false, kind: 'key', status: response.status, error: errText };
    }
    if ([404, 500, 502, 503, 504].includes(response.status)) {
      quarantinedModels.set(model, Date.now() + MODEL_COOLDOWN_MS);
      return { ok: false, kind: 'model', status: response.status, error: errText };
    }
    return { ok: false, kind: 'other', status: response.status, error: errText };
  } catch (err) {
    if (externalSignal?.aborted) {
      return { ok: false, aborted: true, kind: 'aborted', status: 499, error: 'Aborted' };
    }
    quarantinedModels.set(model, Date.now() + MODEL_COOLDOWN_MS);
    return { ok: false, kind: 'model', status: 504, error: err?.message || 'Timeout or network error' };
  } finally {
    clearTimeout(timer);
    if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
  }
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

  // Track failed models & keys inside this request so a 503 model is skipped immediately
  // (never wasting 6 retries on an overloaded model), while a 429 key switches to the next key!
  const deadModelsInReq = new Set();
  const deadKeysInReq = new Set();
  const triedPairs = new Set();

  let lastStatus = 500;
  let lastError = 'Gemini request failed';

  const recordFailure = (model, key, result) => {
    if (!result || result.aborted) return;
    lastStatus = result.status || 500;
    lastError = result.error || 'Gemini request failed';
    if (result.kind === 'model') {
      deadModelsInReq.add(model);
    } else if (result.kind === 'key') {
      deadKeysInReq.add(key);
    }
  };

  // Stage 1: Hedged Race — Primary model (#1) starts first; if it fails fast (e.g. 503) OR
  // hasn't responded within SERVER_HEDGE_DELAY_MS (10s), immediately launch Backup model (#2)
  // on a different key in parallel and return whichever succeeds first!
  const primaryModel = orderedModels[0];
  const backupModel = orderedModels[1] || orderedModels[0];
  const primaryKey = orderedKeys[0];
  const backupKey = orderedKeys[1] || orderedKeys[0];

  const primarySig = `${primaryModel}::${primaryKey}`;
  triedPairs.add(primarySig);

  const hedgedOutcome = await new Promise((resolve) => {
    const ctrl1 = new AbortController();
    const ctrl2 = new AbortController();
    let settled = false;
    let startedBackup = false;
    let hedgeTimer = null;
    let finishedCount = 0;

    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      if (hedgeTimer) {
        clearTimeout(hedgeTimer);
        hedgeTimer = null;
      }
      try {
        ctrl1.abort();
      } catch {
        // ignore
      }
      try {
        ctrl2.abort();
      } catch {
        // ignore
      }
      resolve(outcome);
    };

    const launchBackup = () => {
      if (settled || startedBackup) return;
      // Pick the best non-dead backup (model, key) pair dynamically
      let chosenModel = backupModel;
      let chosenKey = backupKey;
      if (deadKeysInReq.has(primaryKey) && !deadModelsInReq.has(primaryModel) && orderedKeys.length > 1) {
        // Primary failed due to 429 key limit -> retry primary model on Key #2 first!
        chosenModel = primaryModel;
        chosenKey = orderedKeys.find((k) => !deadKeysInReq.has(k)) || backupKey;
      } else if (deadModelsInReq.has(chosenModel)) {
        chosenModel = orderedModels.find((m) => !deadModelsInReq.has(m)) || chosenModel;
      }
      const sig = `${chosenModel}::${chosenKey}`;
      if (triedPairs.has(sig)) {
        if (finishedCount >= 1) finish({ ok: false });
        return;
      }
      startedBackup = true;
      triedPairs.add(sig);
      if (hedgeTimer) {
        clearTimeout(hedgeTimer);
        hedgeTimer = null;
      }
      runModelKeyAttempt({
        model: chosenModel,
        key: chosenKey,
        parts,
        thinkingMode,
        timeoutMs: FALLBACK_TIMEOUT_MS,
        externalSignal: ctrl2.signal
      }).then((r2) => {
        finishedCount += 1;
        if (r2.ok) {
          finish(r2);
          return;
        }
        recordFailure(chosenModel, chosenKey, r2);
        if (finishedCount >= 2) {
          finish({ ok: false });
        }
      });
    };

    runModelKeyAttempt({
      model: primaryModel,
      key: primaryKey,
      parts,
      thinkingMode,
      timeoutMs: PRIMARY_TIMEOUT_MS,
      externalSignal: ctrl1.signal
    }).then((r1) => {
      finishedCount += 1;
      if (r1.ok) {
        finish(r1);
        return;
      }
      recordFailure(primaryModel, primaryKey, r1);
      if (!startedBackup) {
        launchBackup();
      } else if (finishedCount >= 2) {
        finish({ ok: false });
      }
    });

    if (backupModel !== primaryModel || backupKey !== primaryKey) {
      hedgeTimer = setTimeout(() => {
        launchBackup();
      }, SERVER_HEDGE_DELAY_MS);
    }
  });

  if (hedgedOutcome?.ok) {
    return res.status(200).json({ rawText: hedgedOutcome.rawText, modelUsed: hedgedOutcome.modelUsed });
  }

  // Stage 2: Clean dynamic fallback across remaining healthy models & keys
  // Skips every 503-dead model and every 429-dead key automatically!
  let extraAttempts = 0;
  for (const model of orderedModels) {
    if (deadModelsInReq.has(model)) continue;
    for (const key of orderedKeys) {
      if (deadModelsInReq.has(model)) break;
      if (deadKeysInReq.has(key)) continue;
      const sig = `${model}::${key}`;
      if (triedPairs.has(sig)) continue;
      triedPairs.add(sig);
      extraAttempts += 1;
      if (extraAttempts > 5) break;

      const result = await runModelKeyAttempt({
        model,
        key,
        parts,
        thinkingMode,
        timeoutMs: FALLBACK_TIMEOUT_MS
      });
      if (result.ok) {
        return res.status(200).json({ rawText: result.rawText, modelUsed: result.modelUsed });
      }
      recordFailure(model, key, result);
    }
    if (extraAttempts > 5) break;
  }

  return res.status(lastStatus).json({ error: lastError });
}
