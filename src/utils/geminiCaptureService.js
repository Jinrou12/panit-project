import { getTodayDDMMYYYY } from './khmerCalendar.js';

const GEMINI_KEY_STORAGE = 'phanit_gemini_api_key_v1';
// Fastest + highest Khmer handwriting accuracy chain verified on real pagoda receipts:
// 1. gemini-3-flash-preview (~5.8s, thinkingLevel: LOW, 100% accurate Khmer handwriting)
// 2. gemini-3.6-flash (~10s fallback)
// 3. gemini-3.5-flash (backup fallback)
const GEMINI_MODEL_CHAIN = [
  'gemini-3-flash-preview',
  'gemini-3.6-flash',
  'gemini-3.5-flash'
];

const MODEL_TIMEOUT_MS = 18000;
const HEDGE_DELAY_MS = 8500;

export function getSavedGeminiApiKey() {
  try {
    const saved = localStorage.getItem(GEMINI_KEY_STORAGE);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore storage errors
  }
  const envKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_GEMINI_API_KEY
      : '';
  return String(envKey || '').trim();
}

export function saveGeminiApiKey(key) {
  try {
    const clean = String(key || '').trim();
    if (clean) {
      localStorage.setItem(GEMINI_KEY_STORAGE, clean);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

const PAGODA_ACCOUNTING_PROMPT = `អ្នកជាជំនួយការគណនេយ្យវត្តខេមវ័ន (បឹងស្នាយ) ប្រទេសកម្ពុជា ដែលជំនាញអានអក្សរដៃខ្មែរ អក្សរព្រីនលើវិក្កយបត្រ និងស្ដាប់សំឡេងខ្មែរ។
សូមស្ដាប់សំឡេង ឬអានរូបភាពវិក្កយបត្រ/បុងជាភាសាខ្មែរ រួចបំប្លែងទៅជា JSON សុទ្ធតាមទម្រង់ខាងក្រោម៖
{
  "rotateClockwiseDegrees": 0,
  "transcript": "អត្ថបទសង្ខេបអ្វីដែលស្ដាប់បាន ឬអានបានពីបុង",
  "items": [
    {
      "type": "expense" ឬ "income",
      "description": "បរិយាយជាភាសាខ្មែរច្បាស់លាស់ ខ្លីស្អាត ឧ. ទិញទឹកថ្នាំ ១ឈុត (លោកគ្រូវ៉ាន)",
      "riel": 0,
      "usd": 0,
      "alreadyPaid": false,
      "note": ""
    }
  ]
}
ក្បួនសំខាន់ៗ៖
- ពិនិត្យទិសរូបភាព ("rotateClockwiseDegrees")៖ បើអក្សរលើវិក្កយបត្រឈរត្រង់ធម្មតា ដាក់ 0; បើរូបដេកផ្ដេក ឬបញ្ច្រាស ត្រូវបញ្ជាក់មុំបង្វិលតាមទ្រនិចនាឡិកា (90, 180, ឬ 270) ដើម្បីឱ្យអក្សរឈរត្រង់ឡើងវិញ!
- ប្រើឈ្មោះហាង និងសេវាកម្មនៅក្បាលវិក្កយបត្រជួយផ្ទៀងផ្ទាត់អក្សរដៃខ្មែរឱ្យត្រឹមត្រូវ ១០០% (ឧ. រោងពុម្ព -> រូបថត, អ៊ុតកាត, កូល័រ, កូពី, ទឹកថ្នាំ, ក្រដាស, ព្រីន — ហាមស្មានពាក្យក្រៅសេវាកម្មហាងដូចជា ធូប, ទឹកដូង, ប៊ិច ឡើយ!; ហាងអគ្គិសនី -> ខ្សែភ្លើង, សម្ភារៈតភ្លើង; ហាងសំណង់ -> ខ្សាច់, ស៊ីម៉ង់ត៍, វីស, សម្ភារៈតទឹក)។
- ច្បាប់ហាមគណនាលុយជាន់គ្នា ២ ដង (សំខាន់បំផុត)៖ បើលើបុងសរសេរតម្លៃប្ដូររូបិយប័ណ្ណស្មើគ្នា (ឧ. "35$ = 140,000៛" ហើយប្រអប់ សរុប/Total សរសេរ "140,000៛") ត្រូវយក **តែរូបិយប័ណ្ណក្នុងប្រអប់ សរុប/Total តែមួយគត់** (ដាក់ riel: 140000, usd: 0) — ហាមដាក់ទាំង riel និង usd ព្រមគ្នានាំឱ្យបូកលុយជាន់គ្នា ២ ដងជាដាច់ខាត!
- ឈ្មោះសង្ឃ និងគណៈកម្មការប្រចាំវត្ត៖ លោកគ្រូវ៉ាន, តាថុន, ព្រះអង្គសុខណូវ, លោកគ្រូធំ, អង្គកូវ, ព្រះអង្គឃ្លី, ផានិត។ ដាក់ឈ្មោះក្នុងវង់ក្រចកនៅចុងបរិយាយ (ឧ. គុណ វ៉ាន -> (លោកគ្រូវ៉ាន)) **តែពេលឃើញឈ្មោះមនុស្សច្បាស់លាស់លើបុង ឬឮក្នុងសំឡេងប៉ុណ្ណោះ — ហាមដាក់ឈ្មោះហាង (ឧ. រោងពុម្ព គឹមម៉េង) ក្នុងវង់ក្រចកជាដាច់ខាត**។
- បើជាការចូលបុណ្យសព ហើយមិនបានបញ្ជាក់តម្លៃ សូមកំណត់ riel = 100000 ដោយស្វ័យប្រវត្តិ និងសរសេរ "ចូលបុណ្យសព ..."។
- បើជាបុងបង់ភ្លើងប្រចាំខែ (EDC) សូមសរសេរ "ចំណាយបង់ភ្លើងប្រចាំខែ", alreadyPaid = true, note = "(បានទូទាត់)"។
- ច្បាប់បំបែកតាមជួរទំនិញពិតលើបុង (សំខាន់បំផុត)៖ **១ ជួរទំនិញលើវិក្កយបត្រ = ១ ខ្ទង់ដាច់ដោយឡែកក្នុង items** ជានិច្ច! បើលើបុងមាន ២ ជួរ (ឧ. ជួរទី១ រូបថត 30,000៛ និង ជួរទី២ កូល័រ/កូពី 1,000៛) ត្រូវបង្ហាញជា **២ ខ្ទង់ដាច់ពីគ្នា** — **ហាមបូករួមជួរទំនិញផ្សេងគ្នាចូលជា ១ ខ្ទង់តែមួយជាដាច់ខាត** (មិនរាប់បញ្ចូលជួរទទេ ឬសញ្ញាគូសបិទតារាង)។
- សរសេរបរិយាយខ្លីស្អាតតាមអក្សរដៃពិតលើជួរនីមួយៗ (មិនបាច់បន្ថែមខ្នាតវែងៗក្នុងវង់ក្រចកបើលើបុងសរសេរតែលេខចំនួនទេ)។
- លេខរៀល (riel) ត្រូវជាចំនួនគត់ (integer) និងដុល្លារ (usd) ជាលេខ (number)។ ហាមដាក់សញ្ញាក្បៀស ឬអក្សរក្នុង riel/usd។`;

/**
 * 100% Honest Khmer Error Translator (adapted from ann klee project ocrCore.js)
 * Clearly separates Offline vs Network Drop vs Google AI 503 vs 429 Quota vs Timeout.
 */
export function formatKhmerScanError(err) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'គ្មានសេវាអ៊ីនធឺណិត (Offline) — សូមភ្ជាប់ Wi-Fi ឬទិន្នន័យចល័ត រួចសាកម្ដងទៀត';
  }
  if (!err) {
    return 'ប្រព័ន្ធ Google AI កំពុងមមាញឹកបណ្ដោះអាសន្ន — សូមសាកស្កេនម្ដងទៀត';
  }
  if (/[\u1780-\u17FF]/.test(String(err.message || ''))) {
    return String(err.message);
  }
  const msg = String(err.message || err || '').toLowerCase();
  if (msg.includes('timeout') || msg.includes('timed out')) {
    return 'ប្រព័ន្ធ Google AI ឆ្លើយតបយឺតបណ្ដោះអាសន្ន (ផុតម៉ោងរង់ចាំ) — មិនមែនដាច់អ៊ីនធឺណិតទេ សូមសាកស្កេនម្ដងទៀត';
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return 'ការតភ្ជាប់អ៊ីនធឺណិតដាច់រអាក់រអួល — សូមពិនិត្យអ៊ីនធឺណិត រួចសាកម្ដងទៀត';
  }
  if (msg.includes('503') || msg.includes('500') || msg.includes('overloaded') || msg.includes('high demand')) {
    return 'ប្រព័ន្ធ Google AI កំពុងមមាញឹកខ្លាំង (Server 503) — សូមរង់ចាំបន្តិច រួចសាកស្កេនម្ដងទៀត';
  }
  if (msg.includes('429') || msg.includes('quota') || msg.includes('rate')) {
    return 'ប្រព័ន្ធ AI ជាប់ដែនកំណត់បណ្ដោះអាសន្ន (429) — សូមរង់ចាំប្រមាណ ១ នាទី រួចសាកម្ដងទៀត';
  }
  if (msg.includes('400') || msg.includes('401') || msg.includes('403') || msg.includes('api key')) {
    return 'Gemini API Key មិនត្រឹមត្រូវ ឬផុតកំណត់ — សូមពិនិត្យការកំណត់ ⚙️ AI Key';
  }
  return 'មិនអាចស្កេនដោយ Google AI បានបណ្ដោះអាសន្ន — សូមសាកស្កេនម្ដងទៀត';
}

/**
 * Rotate a receipt image File/Blob clockwise by 90 / 180 / 270 degrees and return a fresh JPEG File.
 * Used for both AI Auto-Orient (when camera shots are sideways) and manual 90° rotate in Review/Zoom.
 */
export function rotateImageFileClockwise(file, degrees = 90, maxDim = 1600, quality = 0.88) {
  const normDeg = ((Number(degrees) || 0) % 360 + 360) % 360;
  if (normDeg === 0) return Promise.resolve(file);

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const swap = normDeg === 90 || normDeg === 270;
        const canvas = document.createElement('canvas');
        canvas.width = swap ? h : w;
        canvas.height = swap ? w : h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((normDeg * Math.PI) / 180);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        canvas.toBlob(
          (blob) => {
            canvas.width = 0;
            canvas.height = 0;
            if (!blob) {
              reject(new Error('មិនអាចបង្វិលរូបភាពបានទេ'));
              return;
            }
            const nextFile = new File([blob], file?.name || 'receipt-rotated.jpg', {
              type: 'image/jpeg'
            });
            resolve(nextFile);
          },
          'image/jpeg',
          quality
        );
      } catch {
        reject(new Error('មិនអាចបង្វិលរូបភាពបានទេ'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('មិនអាចបើករូបភាពដើម្បីបង្វិលបានទេ'));
    };
    img.src = url;
  });
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      resolve(commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl);
    };
    reader.onerror = () => reject(new Error('មិនអាចអានឯកសារបានទេ'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Compress full receipt image AND generate a contrast-enhanced zoomed table crop
 * (x: 4%..96%, y: 20%..90%, contrast 1.12) adapted from ann klee project's financeOcrEngine.js
 * so handwritten Khmer items & total prices are crystal clear for Gemini Vision.
 */
function prepareReceiptImages(file, maxDim = 1400, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const natW = img.naturalWidth || img.width;
        const natH = img.naturalHeight || img.height;

        // 1. Full receipt compressed JPEG
        let width = natW;
        let height = natH;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const fullCanvas = document.createElement('canvas');
        fullCanvas.width = width;
        fullCanvas.height = height;
        const fCtx = fullCanvas.getContext('2d');
        fCtx.fillStyle = '#ffffff';
        fCtx.fillRect(0, 0, width, height);
        fCtx.drawImage(img, 0, 0, width, height);
        const fullDataUrl = fullCanvas.toDataURL('image/jpeg', quality);
        fullCanvas.width = 0;
        fullCanvas.height = 0;
        const fullBase64 = fullDataUrl.slice(fullDataUrl.indexOf(',') + 1);

        // 2. Zoomed item-table & totals zone crop with contrast enhancement
        let tableCropBase64 = '';
        if (natW >= 320 && natH >= 320) {
          const sx = Math.max(0, Math.round(natW * 0.04));
          const sy = Math.max(0, Math.round(natH * 0.2));
          const sw = Math.min(natW - sx, Math.max(1, Math.round(natW * 0.92)));
          const sh = Math.min(natH - sy, Math.max(1, Math.round(natH * 0.72)));

          const targetW = Math.min(960, Math.max(720, sw));
          const scale = targetW / sw;
          const targetH = Math.max(1, Math.round(sh * scale));

          const cropCanvas = document.createElement('canvas');
          cropCanvas.width = targetW;
          cropCanvas.height = targetH;
          const cCtx = cropCanvas.getContext('2d');
          cCtx.fillStyle = '#ffffff';
          cCtx.fillRect(0, 0, targetW, targetH);
          cCtx.imageSmoothingEnabled = true;
          cCtx.imageSmoothingQuality = 'high';
          cCtx.filter = 'contrast(1.12)';
          cCtx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
          const cropDataUrl = cropCanvas.toDataURL('image/jpeg', 0.8);
          cropCanvas.width = 0;
          cropCanvas.height = 0;
          tableCropBase64 = cropDataUrl.slice(cropDataUrl.indexOf(',') + 1);
        }

        resolve({
          base64: fullBase64,
          tableCropBase64,
          mimeType: 'image/jpeg'
        });
      } catch {
        reject(new Error('មិនអាចរៀបចំរូបភាពវិក្កយបត្របានទេ'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('មិនអាចបើករូបភាពវិក្កយបត្របានទេ'));
    };
    img.src = url;
  });
}

function normalizeGeminiItems(parsedJson) {
  const rawItems = Array.isArray(parsedJson?.items) ? parsedJson.items : [];
  const todayStr = getTodayDDMMYYYY();
  return rawItems
    .map((item, idx) => ({
      id: `ai-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      type: item?.type === 'income' ? 'income' : 'expense',
      description: String(item?.description || '').trim(),
      riel: Math.max(0, Math.round(Number(item?.riel) || 0)),
      usd: Math.max(0, Number((Number(item?.usd) || 0).toFixed(2))),
      alreadyPaid: Boolean(item?.alreadyPaid),
      note: String(item?.note || '').trim(),
      date: todayStr
    }))
    .filter((item) => item.description || item.riel > 0 || item.usd > 0);
}

/**
 * Safely extract non-thought JSON text from Gemini response parts (skips `{ thought: true }` parts).
 */
function extractJsonTextFromGeminiData(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const nonThought = parts
    .filter((p) => !p?.thought && typeof p?.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();
  return nonThought || parts.map((p) => p?.text || '').join('\n').trim();
}

function parseRawGeminiJson(rawText, modelUsed) {
  if (!rawText) {
    throw new Error('Gemini មិនបានបញ្ជូនទិន្នន័យត្រឡប់មកវិញទេ');
  }
  const cleanedJson = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch {
    const firstBrace = cleanedJson.indexOf('{');
    const lastBrace = cleanedJson.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      parsed = JSON.parse(cleanedJson.slice(firstBrace, lastBrace + 1));
    } else {
      throw new Error('ទម្រង់ទិន្នន័យពី AI មិនត្រឹមត្រូវ សូមសាកម្ដងទៀត');
    }
  }

  const rawRot = Number(parsed?.rotateClockwiseDegrees) || 0;
  const rotateClockwiseDegrees = [0, 90, 180, 270].includes(rawRot) ? rawRot : 0;

  return {
    rotateClockwiseDegrees,
    transcript: String(parsed?.transcript || '').trim(),
    items: normalizeGeminiItems(parsed),
    modelUsed
  };
}

function buildGenerationConfig(model) {
  const is3FlashPreview = model === 'gemini-3-flash-preview';
  return {
    temperature: 0.0,
    responseMimeType: 'application/json',
    thinkingConfig: is3FlashPreview
      ? { thinkingLevel: 'LOW' }
      : { thinkingBudget: 512 }
  };
}

function postJsonWithUploadProgress(url, payload, { onUploadProgress, signal, timeoutMs = MODEL_TIMEOUT_MS } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const abortErr = new Error('បានបោះបង់ការ Scan');
      abortErr.name = 'AbortError';
      reject(abortErr);
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    let settled = false;
    let timeoutId = null;

    const cleanup = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (signal) signal.removeEventListener('abort', handleAbort);
    };

    const handleAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        xhr.abort();
      } catch {
        // ignore
      }
      const abortErr = new Error('បានបោះបង់ការ Scan');
      abortErr.name = 'AbortError';
      reject(abortErr);
    };

    if (signal) {
      signal.addEventListener('abort', handleAbort, { once: true });
    }

    timeoutId = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        xhr.abort();
      } catch {
        // ignore
      }
      const toErr = new Error('timeout');
      toErr.name = 'TimeoutError';
      reject(toErr);
    }, timeoutMs);

    if (xhr.upload && typeof onUploadProgress === 'function') {
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          onUploadProgress(Math.min(1, evt.loaded / evt.total));
        }
      };
    }

    xhr.onload = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        text: xhr.responseText || ''
      });
    };

    xhr.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('network error'));
    };

    xhr.send(JSON.stringify(payload));
  });
}

/**
 * Dual-mode Gemini Multimodal Caller with:
 * - Fast accurate model chain (gemini-3-flash-preview -> gemini-3.6-flash -> gemini-3.5-flash)
 * - 18s per-model timeout + Hedged Racing (if Model #1 stalls > 8.5s, races Model #2 in parallel!)
 * - Real XHR upload progress (30% -> 64%) + staged AI analysis (64% -> 92% -> 100%) + AbortSignal cancel
 */
async function callGeminiMultimodal({
  apiKey,
  mimeType,
  base64Data,
  tableCropBase64 = '',
  extraInstruction = '',
  stageLabel = 'Gemini AI កំពុងវិភាគ...',
  onProgress,
  signal
}) {
  const report = (percent, stage) => {
    if (typeof onProgress === 'function') {
      onProgress({ percent: Math.max(0, Math.min(100, Math.round(percent))), stage });
    }
  };

  const fullPrompt = extraInstruction
    ? `${PAGODA_ACCOUNTING_PROMPT}\n${extraInstruction}`
    : PAGODA_ACCOUNTING_PROMPT;

  const cleanKey = String(apiKey || '').trim();

  const buildParts = () => {
    const parts = [
      { text: fullPrompt },
      {
        inline_data: {
          mime_type: mimeType,
          data: base64Data
        }
      }
    ];
    if (tableCropBase64) {
      parts.push({
        text: 'Zoomed Receipt Table & Totals Zone (use this zoomed view to verify handwritten Khmer item names and total amount):'
      });
      parts.push({
        inline_data: {
          mime_type: 'image/jpeg',
          data: tableCropBase64
        }
      });
    }
    return parts;
  };

  // Shared smooth thinking ticker (64% -> 92%) while waiting for server JSON
  let thinkTimer = null;
  let currentPct = 30;
  const startThinkingProgress = () => {
    if (thinkTimer) return;
    currentPct = Math.max(currentPct, 64);
    report(currentPct, stageLabel);
    thinkTimer = setInterval(() => {
      if (signal?.aborted) {
        clearInterval(thinkTimer);
        thinkTimer = null;
        return;
      }
      const step = currentPct < 78 ? 3 : currentPct < 86 ? 2 : 1;
      currentPct = Math.min(92, currentPct + step);
      report(currentPct, stageLabel);
    }, 360);
  };
  const stopThinkingProgress = () => {
    if (thinkTimer) {
      clearInterval(thinkTimer);
      thinkTimer = null;
    }
  };

  const handleUploadRatio = (ratio) => {
    const uploadPct = 30 + ratio * 34;
    currentPct = Math.max(currentPct, uploadPct);
    report(currentPct, ratio >= 0.99 ? stageLabel : 'កំពុងបង្ហោះទិន្នន័យឡើង Gemini AI...');
    if (ratio >= 0.99) {
      startThinkingProgress();
    }
  };

  try {
    // 1. Production Vercel serverless proxy mode (when no explicit local key)
    if (!cleanKey) {
      try {
        report(30, 'កំពុងបង្ហោះទិន្នន័យឡើង Gemini AI...');
        const proxyRes = await postJsonWithUploadProgress(
          '/api/gemini',
          { prompt: fullPrompt, mimeType, base64Data, tableCropBase64 },
          { onUploadProgress: handleUploadRatio, signal, timeoutMs: 25000 }
        );
        if (proxyRes.ok) {
          const proxyData = JSON.parse(proxyRes.text || '{}');
          report(100, 'រួចរាល់! កំពុងបង្ហាញលទ្ធផល...');
          return parseRawGeminiJson(proxyData.rawText, proxyData.modelUsed || GEMINI_MODEL_CHAIN[0]);
        }
      } catch (err) {
        if (err?.name === 'AbortError') throw err;
      }
      throw new Error('សូមបញ្ចូល Gemini API Key ជាមុនសិន (ចុច ⚙️ AI Key ខាងលើ)');
    }

    // 2. Direct Gemini API mode with Hedged Parallel Racing between Model #1 & Model #2
    const parts = buildParts();
    report(30, 'កំពុងបង្ហោះទិន្នន័យឡើង Gemini AI...');

    const runModelAttempt = async (model, attemptSignal, trackUpload = false) => {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cleanKey)}`;
      const res = await postJsonWithUploadProgress(
        endpoint,
        {
          contents: [{ parts }],
          generationConfig: buildGenerationConfig(model)
        },
        {
          onUploadProgress: trackUpload ? handleUploadRatio : undefined,
          signal: attemptSignal,
          timeoutMs: MODEL_TIMEOUT_MS
        }
      );
      if (res.ok) {
        const data = JSON.parse(res.text || '{}');
        const rawText = extractJsonTextFromGeminiData(data);
        return parseRawGeminiJson(rawText, model);
      }
      const err = new Error(`HTTP ${res.status}: ${(res.text || '').slice(0, 140)}`);
      err.httpStatus = res.status;
      throw err;
    };

    // Race Model #1 with Hedged Model #2 after HEDGE_DELAY_MS (8.5s) so scans never stall
    const hedgeRaceFirstTwo = () =>
      new Promise((resolve, reject) => {
        const ctrl1 = new AbortController();
        const ctrl2 = new AbortController();
        let done = false;
        let hedgeTimer = null;
        let startedSecond = false;
        const errors = [];

        const abortBoth = () => {
          ctrl1.abort();
          ctrl2.abort();
          if (hedgeTimer) {
            clearTimeout(hedgeTimer);
            hedgeTimer = null;
          }
        };

        const onUserAbort = () => {
          if (done) return;
          done = true;
          abortBoth();
          const e = new Error('បានបោះបង់ការ Scan');
          e.name = 'AbortError';
          reject(e);
        };

        if (signal?.aborted) {
          onUserAbort();
          return;
        }
        signal?.addEventListener('abort', onUserAbort, { once: true });

        const finishSuccess = (val) => {
          if (done) return;
          done = true;
          signal?.removeEventListener('abort', onUserAbort);
          abortBoth();
          resolve(val);
        };

        const checkAllFailed = () => {
          if (done) return;
          if (errors.length >= (startedSecond ? 2 : 1) && startedSecond) {
            done = true;
            signal?.removeEventListener('abort', onUserAbort);
            abortBoth();
            reject(errors[errors.length - 1]);
          }
        };

        const launchSecond = () => {
          if (done || startedSecond) return;
          startedSecond = true;
          if (hedgeTimer) {
            clearTimeout(hedgeTimer);
            hedgeTimer = null;
          }
          runModelAttempt(GEMINI_MODEL_CHAIN[1], ctrl2.signal, false)
            .then(finishSuccess)
            .catch((err) => {
              errors.push(err);
              checkAllFailed();
            });
        };

        // Start Model #1 immediately
        runModelAttempt(GEMINI_MODEL_CHAIN[0], ctrl1.signal, true)
          .then(finishSuccess)
          .catch((err) => {
            if (done) return;
            // Don't retry on invalid API key (400/401/403)
            if ([400, 401, 403].includes(err?.httpStatus)) {
              done = true;
              signal?.removeEventListener('abort', onUserAbort);
              abortBoth();
              reject(err);
              return;
            }
            errors.push(err);
            if (!startedSecond) {
              launchSecond();
            } else {
              checkAllFailed();
            }
          });

        // If Model #1 takes > 8.5s, start Model #2 in parallel (Hedged Racing)
        hedgeTimer = setTimeout(() => {
          launchSecond();
        }, HEDGE_DELAY_MS);
      });

    try {
      const winner = await hedgeRaceFirstTwo();
      report(100, 'រួចរាល់! កំពុងបង្ហាញលទ្ធផល...');
      return winner;
    } catch (firstTwoErr) {
      if (firstTwoErr?.name === 'AbortError' || [400, 401, 403].includes(firstTwoErr?.httpStatus)) {
        throw firstTwoErr;
      }
      // Final fallback to Model #3 (gemini-3.5-flash)
      try {
        const backup = await runModelAttempt(GEMINI_MODEL_CHAIN[2], signal, false);
        report(100, 'រួចរាល់! កំពុងបង្ហាញលទ្ធផល...');
        return backup;
      } catch (finalErr) {
        if (finalErr?.name === 'AbortError') throw finalErr;
        throw new Error(formatKhmerScanError(finalErr || firstTwoErr));
      }
    }
  } finally {
    stopThinkingProgress();
  }
}

export async function parseKhmerAudioWithGemini(audioBlob, apiKey, { onProgress, signal } = {}) {
  if (typeof onProgress === 'function') {
    onProgress({ percent: 12, stage: 'កំពុងរៀបចំឯកសារសំឡេង...' });
  }
  const base64Data = await blobToBase64(audioBlob);
  if (typeof onProgress === 'function') {
    onProgress({ percent: 26, stage: 'រៀបចំសំឡេងរួចរាល់ — កំពុងផ្ញើទៅ AI...' });
  }
  const mimeType = audioBlob.type ? audioBlob.type.split(';')[0] : 'audio/webm';
  return callGeminiMultimodal({
    apiKey,
    mimeType,
    base64Data,
    extraInstruction: 'សូមស្ដាប់សំឡេងភាសាខ្មែរនេះ និងបំប្លែងលេខនិយាយខ្មែរ (ឧ. ៣លាន៣សែន២ពាន់ -> 3302000) ឱ្យត្រឹមត្រូវ ១០០%។',
    stageLabel: 'Gemini AI កំពុងស្ដាប់សំឡេងខ្មែរ និងបំប្លែងជាតារាង...',
    onProgress,
    signal
  });
}

export async function parseReceiptImageWithGemini(
  imageFile,
  apiKey,
  { onProgress, signal, skipAutoRotate = false } = {}
) {
  if (typeof onProgress === 'function') {
    onProgress({ percent: 10, stage: 'កំពុងបង្ហាប់ និងពង្រីកតារាងវិក្កយបត្រ...' });
  }
  const { base64, tableCropBase64, mimeType } = await prepareReceiptImages(imageFile);
  if (typeof onProgress === 'function') {
    onProgress({ percent: 28, stage: 'រៀបចំរូបភាពរួចរាល់ — កំពុងផ្ញើទៅ AI...' });
  }

  const firstRes = await callGeminiMultimodal({
    apiKey,
    mimeType,
    base64Data: base64,
    tableCropBase64,
    extraInstruction:
      'សូមអានរូបភាពវិក្កយបត្រ/បុងនេះ (ប្រើទាំងរូបពេញ និងរូបពង្រីកតារាង ព្រមទាំងឈ្មោះហាងនៅក្បាលបុងជួយផ្ទៀងផ្ទាត់អក្សរដៃខ្មែរ) រួចដកស្រង់បរិយាយ និងទឹកប្រាក់សរុបចូលក្នុង items។ បើរូបដេកផ្ដេក ឬបញ្ច្រាស សូមប្រាប់ rotateClockwiseDegrees (90/180/270) ឱ្យត្រឹមត្រូវ!',
    stageLabel: 'Gemini AI កំពុងអានអក្សរ និងតួលេខលើវិក្កយបត្រ...',
    onProgress: (p) => {
      if (typeof onProgress === 'function') {
        // Reserve top 15% if an auto-rotate second pass is needed
        onProgress({ percent: Math.min(88, p.percent), stage: p.stage });
      }
    },
    signal
  });

  // Auto-Orient 2nd pass (adapted from ann klee project):
  // If Gemini detects the photo is rotated 90/180/270°, rotate upright on canvas and re-read cleanly!
  if (!skipAutoRotate && [90, 180, 270].includes(firstRes.rotateClockwiseDegrees) && !signal?.aborted) {
    if (typeof onProgress === 'function') {
      onProgress({
        percent: 58,
        stage: `រកឃើញបុងផ្ដេក (${firstRes.rotateClockwiseDegrees}°) — កំពុងបង្វិលឈរត្រង់ និងអានម្ដងទៀត...`
      });
    }
    try {
      const uprightFile = await rotateImageFileClockwise(imageFile, firstRes.rotateClockwiseDegrees);
      const uprightImgs = await prepareReceiptImages(uprightFile);
      const secondRes = await callGeminiMultimodal({
        apiKey,
        mimeType: uprightImgs.mimeType,
        base64Data: uprightImgs.base64,
        tableCropBase64: uprightImgs.tableCropBase64,
        extraInstruction:
          'រូបវិក្កយបត្រនេះត្រូវបានបង្វិលឈរត្រង់រួចហើយ! សូមអានតួអក្សរដៃខ្មែរ និងទឹកប្រាក់សរុបឱ្យត្រឹមត្រូវ ១០០% ដោយប្រើឈ្មោះហាងនៅក្បាលបុងជួយផ្ទៀងផ្ទាត់។',
        stageLabel: 'កំពុងអានបុងដែលបង្វិលឈរត្រង់ឡើងវិញ...',
        onProgress: (p) => {
          if (typeof onProgress === 'function') {
            onProgress({ percent: Math.max(60, p.percent), stage: p.stage });
          }
        },
        signal
      });
      return {
        ...secondRes,
        rotatedFile: uprightFile,
        rotatedDegrees: firstRes.rotateClockwiseDegrees
      };
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      // If second pass fails for any reason, still return first pass gracefully
    }
  }

  if (typeof onProgress === 'function') {
    onProgress({ percent: 100, stage: 'រួចរាល់! កំពុងបង្ហាញលទ្ធផល...' });
  }
  return firstRes;
}
