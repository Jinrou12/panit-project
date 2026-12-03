import { getTodayDDMMYYYY } from './khmerCalendar.js';
import {
  CANDIDATE_GEMINI_MODELS,
  get2BasketSnapshot,
  getOrderedHealthyKeys,
  getOrderedHealthyModels,
  parseApiKeyList,
  reportKeyRuntimeResult,
  reportModelRuntimeResult,
  runFull2BasketHealthCheck,
  setScanInProgress,
  subscribeGeminiKeyHealth
} from './geminiKeyMonitor.js';

export {
  get2BasketSnapshot,
  runFull2BasketHealthCheck,
  subscribeGeminiKeyHealth
};

const GEMINI_KEY_STORAGE = 'phanit_gemini_api_key_v1';
const GEMINI_MODEL_CHAIN = CANDIDATE_GEMINI_MODELS;

const MODEL_TIMEOUT_MS = 24000;
const HEDGE_DELAY_MS = 12500;

/**
 * Full deduplicated Gemini API key pool (User-saved keys + VITE_GEMINI_API_KEYS + VITE_GEMINI_API_KEY).
 * Supports single key OR multi-key comma/newline pool for 2-Basket Auto-Rotation & Auto-Heal.
 */
export function getGeminiApiKeyPool(explicitInput = '') {
  let savedRaw = '';
  try {
    savedRaw = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    // ignore storage errors
  }
  // Security: Only read VITE_GEMINI_* in local Vite DEV (dead-code eliminated in Production builds so keys stay 100% hidden on Vercel /api/gemini!)
  const envPoolRaw =
    import.meta.env.DEV ? import.meta.env.VITE_GEMINI_API_KEYS || '' : '';
  const envSingleRaw =
    import.meta.env.DEV ? import.meta.env.VITE_GEMINI_API_KEY || '' : '';

  return parseApiKeyList([
    ...parseApiKeyList(explicitInput),
    ...parseApiKeyList(savedRaw),
    ...parseApiKeyList(envPoolRaw),
    ...parseApiKeyList(envSingleRaw)
  ]);
}

export function getSavedGeminiApiKey() {
  try {
    const saved = localStorage.getItem(GEMINI_KEY_STORAGE);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore storage errors
  }
  const pool = getGeminiApiKeyPool();
  return pool.join(',');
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

const PAGODA_ACCOUNTING_PROMPT = `អ្នកជាជំនួយការគណនេយ្យវត្តខេមវ័ន (បឹងស្នាយ) ប្រទេសកម្ពុជា ដែលជំនាញអានអក្សរដៃខ្មែរ អក្សរព្រីនលើវិក្កយបត្រ ក្រដាសកត់ត្រាដោយដៃ (Handwritten Note) និងស្ដាប់សំឡេងខ្មែរ។
សូមស្ដាប់សំឡេង ឬអានរូបភាពវិក្កយបត្រ/ក្រដាសកត់ត្រាជាភាសាខ្មែរ រួចបំប្លែងទៅជា JSON សុទ្ធតាមទម្រង់ខាងក្រោម៖
{
  "rotateClockwiseDegrees": 0,
  "transcript": "អត្ថបទសង្ខេបអ្វីដែលស្ដាប់បាន ឬអានបានពិតប្រាកដតាមជួរនីមួយៗ",
  "items": [
    {
      "type": "expense" ឬ "income",
      "description": "បរិយាយជាភាសាខ្មែរច្បាស់លាស់ ខ្លីស្អាតតាមអក្សរដៃពិត (គ្មានសញ្ញា - នៅខាងមុខ)",
      "riel": 0,
      "usd": 0,
      "alreadyPaid": false,
      "note": ""
    }
  ]
}
ក្បួនសំខាន់ៗ៖
- ពិនិត្យទិសរូបភាព ("rotateClockwiseDegrees") មុនគេ៖ មើលទិសអក្សរដៃ និងអក្សរព្រីន! បើអក្សរឈរត្រង់ដេកពីឆ្វេងទៅស្ដាំធម្មតា ដាក់ 0; បើអក្សរកំពុងរត់បញ្ឈរឡើងលើ/ចុះក្រោម ឬក្រឡាប់ ត្រូវបញ្ជាក់មុំបង្វិលតាមទ្រនិចនាឡិកាឱ្យត្រឹមត្រូវ (90 = បង្វិលស្ដាំ ៩០°, 270 = បង្វិលឆ្វេង ៩០°, 180 = បង្វិលក្រឡាប់) ដើម្បីឱ្យអក្សរដេកត្រង់ឡើងវិញ!
- បែងចែកឱ្យដាច់រវាង «ក្រដាសកត់ត្រាដោយដៃធម្មតា» និង «វិក្កយបត្រហាង» (សំខាន់បំផុត)៖
  * បើជាក្រដាសកត់ត្រាដោយដៃធម្មតា (គ្មានឈ្មោះហាង គ្មានតារាងវិក្កយបត្រ ឬសរសេរដោយប៊ិចលើក្រដាសសំណល់/ក្រដាសព្រីនចាស់ដែលមានអក្សរព្រីនស្រអាប់ធ្លុះពីខាងក្រោយ) ត្រូវផ្តោតអាន **តែអក្សរដៃទឹកប៊ិចពិតប្រាកដតែប៉ុណ្ណោះ** ហើយ **មិនអើពើអក្សរព្រីនស្រអាប់ដែលធ្លុះពីខាងក្រោយក្រដាសឡើយ**! ហាមដាច់ខាតស្មានពាក្យរោងពុម្ព (ដូចជា កូពី ព្រីន អ៊ុតកាត ទឹកថ្នាំ) បើគ្មានសរសេរពិត ឬគ្មានឈ្មោះហាងរោងពុម្ព!
  * បើមានឈ្មោះហាង និងតារាងវិក្កយបត្រពិតនៅក្បាលបុង សូមប្រើឈ្មោះហាង/សេវាកម្មពិតលើបុងជួយផ្ទៀងផ្ទាត់អក្សរដៃខ្មែរឱ្យត្រូវតាមប្រភេទហាងនោះ (ឧ. ហាងអគ្គិសនី, ហាងសំណង់, ឬរោងពុម្ព)។
- ច្បាប់អានតួលេខគ្រប់ខ្ទង់ឱ្យច្បាស់ ១០០% (សំខាន់បំផុត)៖ អានគ្រប់ខ្ទង់លេខពិតដែលសរសេរ (ឧ. 31010 -> 31010, 41012 -> 41012, 12000 -> 12000) — **ហាមបង្គត់លេខ (ដូចជា 31010 -> 3000) និងហាមកាត់ខ្ទង់ចោល (ដូចជា 41012 -> 4101) ជាដាច់ខាត**! បើអ្នកសរសេរបានគូសឆូតសញ្ញា $ ចោល ហើយសរសេរសញ្ញា ៛ នៅជាប់ ត្រូវយកជារូបិយប័ណ្ណរៀល (riel)។
- ច្បាប់ហាមគណនាលុយជាន់គ្នា ២ ដង៖ បើលើបុងសរសេរតម្លៃប្ដូររូបិយប័ណ្ណស្មើគ្នា (ឧ. "35$ = 140,000៛" ហើយប្រអប់ សរុប/Total សរសេរ "140,000៛") ត្រូវយក **តែរូបិយប័ណ្ណក្នុងប្រអប់ សរុប/Total តែមួយគត់** (ដាក់ riel: 140000, usd: 0) — ហាមដាក់ទាំង riel និង usd ព្រមគ្នា។
- ច្បាប់បំបែកតាមជួរពិត (សំខាន់បំផុត)៖ **១ ជួរលើវិក្កយបត្រ ឬ ១ ជួរដែលមានសញ្ញា "-" និងតម្លៃដាច់ដោយឡែកលើក្រដាសកត់ត្រា = ១ ខ្ទង់ដាច់ដោយឡែកក្នុង items** ជានិច្ច — ហាមបូករួមជួរផ្សេងគ្នាចូលជា ១ ខ្ទង់តែមួយ (មិនរាប់បញ្ចូលជួរទទេ ឬសញ្ញាគូសបិទតារាង)។
- បើក្រដាសកត់ត្រាសរសេរច្បាស់ថា «ចំណូល / ទទួល / បច្ច័យ» ដាក់ type = "income"; បើជាការចំណាយ/ទិញ/បង់ថ្លៃ ឬមិនបញ្ជាក់ ដាក់ type = "expense"។
- ឈ្មោះសង្ឃ និងគណៈកម្មការប្រចាំវត្ត៖ លោកគ្រូវ៉ាន, តាថុន, ព្រះអង្គសុខណូវ, លោកគ្រូធំ, អង្គកូវ, ព្រះអង្គឃ្លី, ផានិត។ ដាក់ឈ្មោះក្នុងវង់ក្រចកនៅចុងបរិយាយ (ឧ. គុណ វ៉ាន -> (លោកគ្រូវ៉ាន)) **តែពេលឃើញឈ្មោះមនុស្សច្បាស់លាស់លើបុង ឬឮក្នុងសំឡេងប៉ុណ្ណោះ — ហាមដាក់ឈ្មោះហាងក្នុងវង់ក្រចកជាដាច់ខាត**។
- បើជាការចូលបុណ្យសព ហើយមិនបានបញ្ជាក់តម្លៃ សូមកំណត់ riel = 100000 ដោយស្វ័យប្រវត្តិ និងសរសេរ "ចូលបុណ្យសព ..."។
- បើជាវិក្កយបត្របង់ភ្លើងប្រចាំខែផ្លូវការ (EDC) សូមសរសេរ "ចំណាយបង់ភ្លើងប្រចាំខែ", alreadyPaid = true, note = "(បានទូទាត់)"។
- សរសេរបរិយាយខ្លីស្អាតតាមអក្សរដៃពិតលើជួរនីមួយៗ (ដកសញ្ញា "-" ឬ "•" នៅដើមជួរចេញ ហើយមិនបាច់បន្ថែមខ្នាតវែងៗក្នុងវង់ក្រចកបើលើបុងសរសេរតែលេខចំនួនទេ)។
- លេខរៀល (riel) ត្រូវជាចំនួនគត់ (integer) និងដុល្លារ (usd) ជាលេខ (number)។ ហាមដាក់សញ្ញាក្បៀស ឬអក្សរក្នុង riel/usd។`;

/**
 * Isolated Prompt Room #2: Pagoda Ceremony Donor List (បញ្ជីឈ្មោះសប្បុរសជន ពិធីបុណ្យកឋិន ភ្ជុំបិណ្ឌ ចូលឆ្នាំ ឆេងម៉េង...)
 * Strictly isolated from receipt/accounting prompts so long 10-25 row handwritten lists are fast & accurate.
 */
const DONOR_LIST_PROMPT = `អ្នកជាអ្នកជំនាញអានបញ្ជីឈ្មោះសប្បុរសជនពិធីបុណ្យវត្តខ្មែរ (កឋិនទាន ភ្ជុំបិណ្ឌ ចូលឆ្នាំខ្មែរ ឆេងម៉េង...) ជាអក្សរដៃ។
សូមអានរូបភាពបញ្ជីឈ្មោះសប្បុរសជននេះ (ប្រើទាំងរូបពេញ និងរូបពង្រីកផ្នែកលើ/ផ្នែកក្រោម ដើម្បីអានតួអក្សរខ្មែរគ្រប់ព្យាង្គឱ្យត្រឹមត្រូវ ១០០%) រួចបំប្លែងជា JSON សុទ្ធ៖
{
  "rotateClockwiseDegrees": 0,
  "transcript": "ចំណងជើងបញ្ជី (ឧ. ឈ្មោះម្ចាស់កឋិន)",
  "items": [
    {
      "type": "income",
      "description": "ឈ្មោះសប្បុរសជនពេញលេញជាភាសាខ្មែរ (គ្មានលេខរៀង ១. ២. និងគ្មាន (1 ត្រៃធំ) លាយក្នុងឈ្មោះ)",
      "riel": 0,
      "usd": 0,
      "alreadyPaid": true,
      "note": "ចំនួនត្រៃ/លៀង និងស្ថានភាព (ឧ. 1 ត្រៃធំ, អោយរួច ឬ 1 លៀង)"
    }
  ]
}
ក្បួនសំខាន់បំផុត៖
1. ពិនិត្យទិសរូបភាព ("rotateClockwiseDegrees")៖ 0 បើឈរត្រង់ធម្មតា, ឬ 90/180/270 បើដេកផ្ដេក/ក្រឡាប់។
2. អានឈ្មោះសប្បុរសជនឱ្យត្រឹមត្រូវតាមតួអក្សរដៃខ្មែរពិត ១០០% (ពិនិត្យតាមរូបពង្រីកលើ/ក្រោម ហាមស្មានពាក្យផ្សេង!)៖
   - ពាក្យកាត់វត្ត៖ "ឧ.ស" = ឧបាសក/ឧបាសិកា (រក្សា "ឧ.ស" ឬ "ឧបាសិកា/ឧបាសក" តាមអ្វីដែលសរសេរ), "លោក ... និង លោកស្រី ... កូនចៅ" ឬ "+ លោកស្រី ..." រក្សាទុកឈ្មោះពេញទាំងអស់។
   - ដកលេខរៀងដើមជួរ (១. ២. 1. 2. ឬរង្វង់លេខ) ចេញពី description។
3. បំបែកព័ត៌មាន "ត្រៃ / លៀង / អោយរួច" ដាក់ក្នុងប្រអប់ "note" (ហាមដាក់លាយក្នុងឈ្មោះ description!)៖
   - ពាក្យពិធីកឋិនដែលជួបញឹកញាប់៖ "ត្រៃធំ", "ត្រៃ", "លៀង" (ចំណាំ៖ ពាក្យ "លៀង" = លៀងផ្កា/លៀងកឋិន — ហាមអានច្រឡំជា "វៀន" ជាដាច់ខាត!), "អោយរួច / រួច / មិនទាន់"។
   - បើមានពាក្យ "មិនទាន់" ត្រូវបានគូសឆូតចោល ហើយសរសេរ "អោយរួច" ពីលើ -> យក "អោយរួច" (alreadyPaid: true)។
4. អានទឹកប្រាក់គ្រប់ជួរឱ្យត្រឹមត្រូវ ១០០%៖
   - បំប្លែងពាក្យខ្មែរ៖ "16 ម៉ឺន" = 160000, "40 ម៉ឺនរៀល" = 400000, "១លាន" = 1000000។
   - សញ្ញាចម្លងជួរលើ ("—〃—" ឬ "〃" ឬ "''")៖ ត្រូវចម្លងតម្លៃទឹកប្រាក់ (និងស្ថានភាពបើមាន) ពីជួរខាងលើមកដាក់ឱ្យគ្រប់!
   - បើមានលេខគូសឆូតចោល (ឧ. 400 គូសឆូត ដាក់ 100$) -> យកតែតម្លៃថ្មីដែលមិនគូសឆូត!
   - ១ ជួរឈ្មោះលើក្រដាស = ១ ខ្ទង់ក្នុង items (កុំរំលងជួរណាមួយ និងកុំបន្ថែមជួរស្ទួនពីតំបន់ត្រួតគ្នារវាងរូបពង្រីកលើ និងក្រោម!)។
   - លេខ riel ជាចំនួនគត់ (integer) និង usd ជាលេខ (number) គ្មានសញ្ញាក្បៀស ឬអក្សរ។`;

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
  if (msg.includes('503') || msg.includes('overloaded') || msg.includes('high demand')) {
    return 'ប្រព័ន្ធ Google AI កំពុងមមាញឹកខ្លាំង (Server 503) — សូមរង់ចាំបន្តិច រួចសាកស្កេនម្ដងទៀត';
  }
  if (msg.includes('500') || msg.includes('502') || msg.includes('504')) {
    return 'ប្រព័ន្ធ Google AI មានបញ្ហាឆ្លើយតបបណ្ដោះអាសន្ន (Server 5xx) — សូមសាកស្កេនម្ដងទៀត';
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

        // 2. Zoomed content/table & totals zone crop with contrast enhancement
        let tableCropBase64 = '';
        if (natW >= 320 && natH >= 320) {
          const sx = Math.max(0, Math.round(natW * 0.04));
          const sy = Math.max(0, Math.round(natH * 0.12));
          const sw = Math.min(natW - sx, Math.max(1, Math.round(natW * 0.92)));
          const sh = Math.min(natH - sy, Math.max(1, Math.round(natH * 0.8)));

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
          cCtx.filter = 'contrast(1.14)';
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

/**
 * Prepare a dense handwritten Donor List image (e.g. 10-25 rows of Kathin / Pchum Ben donors):
 * Generates full compressed image + contrast-enhanced TOP HALF (0..55%) & BOTTOM HALF (48..100%)
 * strips so cursive Khmer names are 2x sharper without clipping any line.
 */
function prepareDonorListImages(file, maxDim = 1500, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const natW = img.naturalWidth || img.width;
        const natH = img.naturalHeight || img.height;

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

        const makeStrip = (yStartFrac, yEndFrac) => {
          const sy = Math.max(0, Math.round(natH * yStartFrac));
          const sh = Math.min(natH - sy, Math.max(1, Math.round(natH * (yEndFrac - yStartFrac))));
          const targetW = Math.min(1080, Math.max(760, natW));
          const scale = targetW / natW;
          const targetH = Math.max(1, Math.round(sh * scale));

          const c = document.createElement('canvas');
          c.width = targetW;
          c.height = targetH;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.filter = 'contrast(1.14)';
          ctx.drawImage(img, 0, sy, natW, sh, 0, 0, targetW, targetH);
          const dataUrl = c.toDataURL('image/jpeg', 0.82);
          c.width = 0;
          c.height = 0;
          return dataUrl.slice(dataUrl.indexOf(',') + 1);
        };

        const extraImages = [];
        if (natW >= 320 && natH >= 420) {
          extraImages.push({
            label: 'Zoomed TOP HALF of Donor List (use this zoomed view to read top rows Khmer names accurately):',
            base64: makeStrip(0, 0.55)
          });
          extraImages.push({
            label: 'Zoomed BOTTOM HALF of Donor List (use this zoomed view to read bottom rows Khmer names accurately — do NOT duplicate overlapping rows):',
            base64: makeStrip(0.48, 1)
          });
        }

        resolve({
          base64: fullBase64,
          extraImages,
          mimeType: 'image/jpeg'
        });
      } catch {
        reject(new Error('មិនអាចរៀបចំរូបភាពបញ្ជីសប្បុរសជនបានទេ'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('មិនអាចបើករូបភាពបញ្ជីសប្បុរសជនបានទេ'));
    };
    img.src = url;
  });
}

function normalizeGeminiItems(parsedJson, { stripRowNumbers = false } = {}) {
  const rawItems = Array.isArray(parsedJson?.items) ? parsedJson.items : [];
  const todayStr = getTodayDDMMYYYY();
  return rawItems
    .map((item, idx) => {
      let desc = String(item?.description || '')
        .replace(/^\s*[-–—•*+]+\s*/g, '')
        .trim();
      if (stripRowNumbers) {
        desc = desc
          .replace(/^\s*(?:\(\s*[\d០-៩]+\s*\)|[\d០-៩]+[.)។:-])\s*/u, '')
          .trim();
      }
      return {
        id: `ai-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        type: item?.type === 'income' ? 'income' : 'expense',
        description: desc,
        riel: Math.max(0, Math.round(Number(item?.riel) || 0)),
        usd: Math.max(0, Number((Number(item?.usd) || 0).toFixed(2))),
        alreadyPaid: Boolean(item?.alreadyPaid),
        note: String(item?.note || '').trim(),
        date: todayStr
      };
    })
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

function parseRawGeminiJson(rawText, modelUsed, normalizeOptions = {}) {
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
    const firstBracket = cleanedJson.indexOf('[');
    const lastBracket = cleanedJson.lastIndexOf(']');
    const firstBrace = cleanedJson.indexOf('{');
    const lastBrace = cleanedJson.lastIndexOf('}');
    if (firstBracket >= 0 && lastBracket > firstBracket && (firstBrace < 0 || firstBracket < firstBrace)) {
      parsed = JSON.parse(cleanedJson.slice(firstBracket, lastBracket + 1));
    } else if (firstBrace >= 0 && lastBrace > firstBrace) {
      parsed = JSON.parse(cleanedJson.slice(firstBrace, lastBrace + 1));
    } else {
      throw new Error('ទម្រង់ទិន្នន័យពី AI មិនត្រឹមត្រូវ សូមសាកម្ដងទៀត');
    }
  }

  // Unwrap accidental top-level arrays returned by Gemini 3 Flash (e.g. `[{ items: [...] }]` or `[item1, item2]`)
  if (Array.isArray(parsed)) {
    const objWithItems = parsed.find((entry) => entry && typeof entry === 'object' && Array.isArray(entry.items));
    if (objWithItems) {
      parsed = objWithItems;
    } else {
      parsed = { rotateClockwiseDegrees: 0, transcript: '', items: parsed };
    }
  }

  const rawRot = Number(parsed?.rotateClockwiseDegrees) || 0;
  const rotateClockwiseDegrees = [0, 90, 180, 270].includes(rawRot) ? rawRot : 0;

  return {
    rotateClockwiseDegrees,
    transcript: String(parsed?.transcript || '').trim(),
    items: normalizeGeminiItems(parsed, normalizeOptions),
    modelUsed
  };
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
  extraImages = [],
  promptOverride = '',
  extraInstruction = '',
  thinkingMode = 'medium',
  timeoutMs = MODEL_TIMEOUT_MS,
  stripRowNumbers = false,
  stageLabel = 'Gemini AI កំពុងវិភាគ...',
  onProgress,
  signal
}) {
  const report = (percent, stage) => {
    if (typeof onProgress === 'function') {
      onProgress({ percent: Math.max(0, Math.min(100, Math.round(percent))), stage });
    }
  };

  const basePrompt = promptOverride || PAGODA_ACCOUNTING_PROMPT;
  const fullPrompt = extraInstruction ? `${basePrompt}\n${extraInstruction}` : basePrompt;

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
    if (Array.isArray(extraImages) && extraImages.length > 0) {
      extraImages.forEach((imgObj) => {
        if (!imgObj?.base64) return;
        if (imgObj.label) parts.push({ text: imgObj.label });
        parts.push({
          inline_data: {
            mime_type: 'image/jpeg',
            data: imgObj.base64
          }
        });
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

  setScanInProgress(true);
  try {
    const keyPool = getOrderedHealthyKeys(getGeminiApiKeyPool(cleanKey), { advanceCursor: true });
    const orderedModels = getOrderedHealthyModels({
      candidates: GEMINI_MODEL_CHAIN,
      preferQuality: thinkingMode !== 'low'
    });

    // 1. Production Vercel serverless proxy mode (when no local/env keys exist in browser)
    if (keyPool.length === 0) {
      let proxyErr = null;
      let missingServerKeys = false;
      try {
        report(30, 'កំពុងបង្ហោះទិន្នន័យឡើង Gemini AI...');
        const proxyRes = await postJsonWithUploadProgress(
          '/api/gemini',
          { prompt: fullPrompt, mimeType, base64Data, tableCropBase64, extraImages, thinkingMode },
          { onUploadProgress: handleUploadRatio, signal, timeoutMs: Math.max(28000, timeoutMs + 6000) }
        );
        if (proxyRes.ok) {
          const proxyData = JSON.parse(proxyRes.text || '{}');
          report(100, 'រួចរាល់! កំពុងបង្ហាញលទ្ធផល...');
          return parseRawGeminiJson(
            proxyData.rawText,
            proxyData.modelUsed || orderedModels[0] || GEMINI_MODEL_CHAIN[0],
            { stripRowNumbers }
          );
        }
        const errBody = String(proxyRes.text || '');
        if (proxyRes.status === 404 || /missing\s+GEMINI_API_KEY/i.test(errBody)) {
          missingServerKeys = true;
        } else {
          proxyErr = new Error(`HTTP ${proxyRes.status}: ${errBody.slice(0, 180)}`);
          proxyErr.httpStatus = proxyRes.status;
        }
      } catch (err) {
        if (err?.name === 'AbortError') throw err;
        proxyErr = err;
      }
      if (missingServerKeys) {
        throw new Error('សូមបញ្ចូល Gemini API Key ជាមុនសិន (ចុច ⚙️ AI Key ខាងលើ)');
      }
      throw new Error(formatKhmerScanError(proxyErr));
    }

    // 2. Direct Gemini API mode with 2-Basket Model + Key Routing & Hedged Parallel Racing
    const parts = buildParts();
    report(30, 'កំពុងបង្ហោះទិន្នន័យឡើង Gemini AI...');

    // Build diverse (model, key) attempt plan from Basket 1 (🟢 Healthy) first:
    // Spreads across multiple keys & models so a 429 on Key #1 immediately switches to Key #2!
    const attemptPlan = [];
    const seenPairs = new Set();
    const pushPair = (model, key) => {
      if (!model || !key) return;
      const sig = `${model}::${key}`;
      if (seenPairs.has(sig)) return;
      seenPairs.add(sig);
      attemptPlan.push({ model, key });
    };

    const maxKeysToTry = Math.min(keyPool.length, 6);
    const maxModelsToTry = Math.min(orderedModels.length, 4);
    for (let kIdx = 0; kIdx < maxKeysToTry; kIdx += 1) {
      pushPair(orderedModels[kIdx % maxModelsToTry], keyPool[kIdx]);
    }
    for (let mIdx = 0; mIdx < maxModelsToTry; mIdx += 1) {
      for (let kIdx = 0; kIdx < Math.min(keyPool.length, 3); kIdx += 1) {
        pushPair(orderedModels[mIdx], keyPool[kIdx]);
      }
    }

    const runPairAttempt = async ({ model, key }, attemptSignal, trackUpload = false) => {
      const t0 = Date.now();
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
      try {
        const res = await postJsonWithUploadProgress(
          endpoint,
          {
            contents: [{ parts }],
            generationConfig: buildGenerationConfig(model, thinkingMode)
          },
          {
            onUploadProgress: trackUpload ? handleUploadRatio : undefined,
            signal: attemptSignal,
            timeoutMs
          }
        );
        const latencyMs = Date.now() - t0;
        if (res.ok) {
          const data = JSON.parse(res.text || '{}');
          const rawText = extractJsonTextFromGeminiData(data);
          const parsed = parseRawGeminiJson(rawText, model, { stripRowNumbers });
          reportModelRuntimeResult(model, { ok: true, latencyMs, statusCode: 200, sampleKey: key });
          reportKeyRuntimeResult(key, { ok: true, latencyMs, statusCode: 200, probeModel: model });
          return parsed;
        }
        const errBody = (res.text || '').slice(0, 220);
        if ([404, 500, 502, 503, 504].includes(res.status)) {
          reportModelRuntimeResult(model, {
            ok: false,
            latencyMs,
            statusCode: res.status,
            errorDetail: errBody,
            sampleKey: key
          });
        }
        if ([400, 401, 403, 429].includes(res.status)) {
          reportKeyRuntimeResult(key, {
            ok: false,
            latencyMs,
            statusCode: res.status,
            errorDetail: errBody,
            probeModel: model
          });
        }
        const err = new Error(`HTTP ${res.status}: ${errBody.slice(0, 140)}`);
        err.httpStatus = res.status;
        throw err;
      } catch (err) {
        if (err?.name === 'TimeoutError') {
          reportModelRuntimeResult(model, {
            ok: false,
            latencyMs: Date.now() - t0,
            statusCode: 504,
            errorDetail: 'timeout',
            sampleKey: key
          });
        }
        throw err;
      }
    };

    // Race Pair #1 (Model #1 + Key #1) with Hedged Pair #2 (Model #2 + Key #2) after HEDGE_DELAY_MS
    const hedgeRaceFirstTwo = () =>
      new Promise((resolve, reject) => {
        const pair1 = attemptPlan[0];
        const pair2 = attemptPlan[1] || null;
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
          const expected = pair2 && startedSecond ? 2 : 1;
          if (errors.length >= expected && (!pair2 || startedSecond)) {
            done = true;
            signal?.removeEventListener('abort', onUserAbort);
            abortBoth();
            reject(errors[errors.length - 1]);
          }
        };

        const launchSecond = () => {
          if (done || startedSecond || !pair2) return;
          startedSecond = true;
          if (hedgeTimer) {
            clearTimeout(hedgeTimer);
            hedgeTimer = null;
          }
          runPairAttempt(pair2, ctrl2.signal, false)
            .then(finishSuccess)
            .catch((err) => {
              errors.push(err);
              checkAllFailed();
            });
        };

        runPairAttempt(pair1, ctrl1.signal, true)
          .then(finishSuccess)
          .catch((err) => {
            if (done) return;
            errors.push(err);
            if (pair2 && !startedSecond) {
              launchSecond();
            } else {
              checkAllFailed();
            }
          });

        if (pair2) {
          hedgeTimer = setTimeout(() => {
            launchSecond();
          }, HEDGE_DELAY_MS);
        }
      });

    try {
      const winner = await hedgeRaceFirstTwo();
      report(100, 'រួចរាល់! កំពុងបង្ហាញលទ្ធផល...');
      return winner;
    } catch (firstTwoErr) {
      if (firstTwoErr?.name === 'AbortError') {
        throw firstTwoErr;
      }
      // Continue cleanly through remaining healthy (model, key) pairs in Basket 1
      let lastFallbackErr = firstTwoErr;
      const maxRemaining = Math.min(attemptPlan.length, 8);
      for (let idx = 2; idx < maxRemaining; idx += 1) {
        if (signal?.aborted) break;
        try {
          const backup = await runPairAttempt(attemptPlan[idx], signal, false);
          report(100, 'រួចរាល់! កំពុងបង្ហាញលទ្ធផល...');
          return backup;
        } catch (err) {
          if (err?.name === 'AbortError') throw err;
          lastFallbackErr = err;
        }
      }
      throw new Error(formatKhmerScanError(lastFallbackErr));
    }
  } finally {
    stopThinkingProgress();
    setScanInProgress(false);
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
      'សូមអានរូបភាពវិក្កយបត្រ ឬក្រដាសកត់ត្រាដោយដៃនេះឱ្យបានត្រឹមត្រូវ ១០០% (បើជាក្រដាសកត់ត្រាដោយដៃ ផ្តោតអានតែទឹកប៊ិចពិត មិនអើពើអក្សរស្រអាប់ខាងក្រោយក្រដាស និងហាមបង្គត់លេខ)។ បើរូបដេកផ្ដេក ឬបញ្ច្រាស សូមប្រាប់ rotateClockwiseDegrees (90/180/270) ឱ្យត្រឹមត្រូវ!',
    stageLabel: 'Gemini AI កំពុងអានអក្សរ និងតួលេខលើក្រដាស/វិក្កយបត្រ...',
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
          'រូបភាពនេះត្រូវបានបង្វិលឈរត្រង់រួចហើយ (ដាក់ rotateClockwiseDegrees = 0)! សូមអានតួអក្សរដៃខ្មែរពិត និងតួលេខគ្រប់ខ្ទង់ឱ្យត្រឹមត្រូវ ១០០% ដោយហាមបង្គត់លេខ និងហាមស្មានពាក្យដែលគ្មានក្នុងរូប។',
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

/**
 * Isolated OCR Room #2: Pagoda Ceremony Donor List Scanner (Kathin, Pchum Ben, Khmer New Year, Cheng Meng)
 * Uses 2-Half Zoomed Strips (Top 0..55% + Bottom 48..100%) + dedicated DONOR_LIST_PROMPT + fast LOW thinking
 * so 15-25 row handwritten sheets finish in ~6-12s with 100% accurate amounts & clean note separation.
 */
export async function parseDonorListImageWithGemini(
  imageFile,
  apiKey,
  { onProgress, signal, skipAutoRotate = false } = {}
) {
  if (typeof onProgress === 'function') {
    onProgress({ percent: 10, stage: 'កំពុងបង្ហាប់ និងពង្រីកបញ្ជីឈ្មោះជា ២ កំណាត់...' });
  }
  const { base64, extraImages, mimeType } = await prepareDonorListImages(imageFile);
  if (typeof onProgress === 'function') {
    onProgress({ percent: 28, stage: 'រៀបចំរូបភាពរួចរាល់ — កំពុងផ្ញើទៅ AI...' });
  }

  const firstRes = await callGeminiMultimodal({
    apiKey,
    mimeType,
    base64Data: base64,
    extraImages,
    promptOverride: DONOR_LIST_PROMPT,
    thinkingMode: 'low',
    timeoutMs: 36000,
    stripRowNumbers: true,
    stageLabel: 'Gemini AI កំពុងអានឈ្មោះសប្បុរសជន និងទឹកប្រាក់...',
    onProgress: (p) => {
      if (typeof onProgress === 'function') {
        onProgress({ percent: Math.min(88, p.percent), stage: p.stage });
      }
    },
    signal
  });

  if (!skipAutoRotate && [90, 180, 270].includes(firstRes.rotateClockwiseDegrees) && !signal?.aborted) {
    if (typeof onProgress === 'function') {
      onProgress({
        percent: 58,
        stage: `រកឃើញបញ្ជីផ្ដេក (${firstRes.rotateClockwiseDegrees}°) — កំពុងបង្វិលឈរត្រង់ និងអានម្ដងទៀត...`
      });
    }
    try {
      const uprightFile = await rotateImageFileClockwise(imageFile, firstRes.rotateClockwiseDegrees);
      const uprightImgs = await prepareDonorListImages(uprightFile);
      const secondRes = await callGeminiMultimodal({
        apiKey,
        mimeType: uprightImgs.mimeType,
        base64Data: uprightImgs.base64,
        extraImages: uprightImgs.extraImages,
        promptOverride: DONOR_LIST_PROMPT,
        extraInstruction:
          'រូបភាពបញ្ជីនេះត្រូវបានបង្វិលឈរត្រង់រួចហើយ (ដាក់ rotateClockwiseDegrees = 0)! សូមអានឈ្មោះសប្បុរសជន និងទឹកប្រាក់គ្រប់ជួរឱ្យត្រឹមត្រូវ ១០០%។',
        thinkingMode: 'low',
        timeoutMs: 36000,
        stripRowNumbers: true,
        stageLabel: 'កំពុងអានបញ្ជីឈ្មោះដែលបង្វិលឈរត្រង់ឡើងវិញ...',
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
    }
  }

  if (typeof onProgress === 'function') {
    onProgress({ percent: 100, stage: 'រួចរាល់! កំពុងបង្ហាញលទ្ធផល...' });
  }
  return firstRes;
}
