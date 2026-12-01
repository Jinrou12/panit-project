# Transport, Auto-Orientation, Camera & Review UI Reference

Distilled from `phanit/api/gemini.js`, `phanit/src/utils/geminiCaptureService.js`, `phanit/src/components/ReceiptCameraModal.jsx`, `ann klee/src/utils/ocrCore.js`, and `ann klee/src/utils/ocrService.js`.

---

## 1. Model Chain, `thinkingConfig` & Vercel Serverless Proxy

Keep client and server settings **100% synced** so PC and Mobile produce identical results on Vercel:

- **Primary model**: `gemini-3-flash-preview` (`temperature: 0.0`, `responseMimeType: 'application/json'`):
  - **Short receipts / 1–8 line handwritten notes**: `thinkingConfig: { thinkingLevel: 'MEDIUM' }` (~7–9s).
  - **Dense 10–25 row donor/name sheets**: `thinkingConfig: { thinkingLevel: 'LOW' }` + **2-Half Zoomed Strips** (`topHalf 0..55%` + `bottomHalf 48..100%`) so dense sheets finish in ~6–12s instead of stalling >180s in `MEDIUM` thinking!
- **Fallback models (4-model free-tier resilient chain)**: `gemini-3.6-flash` -> `gemini-3.5-flash` -> `gemini-3.7-flash` (`thinkingBudget: 512` for dense lists, `1024` for receipts/notes). Note: `gemini-3.1-pro-preview` has `limit: 0` on free tier and `gemini-2.5-flash` is retired for new keys.
- **UI Guard Rule for Vercel Proxy**: NEVER block photo/audio scan on client with `if (!apiKey) return;` — let the service automatically fall back to `POST /api/gemini` on Vercel! Only open the API Key input box if `/api/gemini` itself fails with a missing-key error.
- **Timeouts & Hedged Racing**:
  - `MODEL_TIMEOUT_MS = 24000` (24s per model attempt)
  - `HEDGE_DELAY_MS = 12500` (if Model #1 stalls past 12.5s, launch Model #2 in parallel and take the first valid JSON winner, aborting the loser!).
- **Dual-Mode Routing**:
  - If explicit local key (`localStorage` or `VITE_GEMINI_API_KEY`) is present -> call Google API directly with hedged racing.
  - Otherwise (production Vercel) -> `POST /api/gemini` with `{ prompt, mimeType, base64Data, tableCropBase64 }`. The serverless function reads hidden `process.env.GEMINI_API_KEY` and executes the exact same 3-model fallback chain.
- **2-Basket Self-Healing Monitor (`geminiKeyMonitor.js` + `/api/key-health`, adapted from `ann klee`)**:
  - **Level 1 — Model Baskets**: Basket 1 (`🟢 Healthy`) sorted fastest-first vs Basket 2 (`🔒 Quarantined` 503/404/Timeout for `90s`, auto-healed via real 1×1 PNG vision probe).
  - **Level 2 — Key Baskets**: Basket 1 (`🟢 Healthy`, Round-Robin balanced across `GEMINI_API_KEYS` multi-key pool) vs Basket 2 (`🔒 Quarantined`: `65s` RPM `429`, `30m` Daily `429`, `60m` `401/403`, auto-healed in background).
  - Persist ONLY non-reversible key fingerprints + masked labels (`AQ.Ab8...xxxx`) in storage/API responses — NEVER expose raw keys.
  - Hedged Racing pairs `(Model #1, Key #1)` against `(Model #2, Key #2)` so a quota-hit key immediately hands off to a healthy key in milliseconds!

---

## 2. Two Proven Auto-Orientation Strategies

### Strategy A — 4-Thumbnail Upright Picker (`ann klee/ocrService.js`)
Best when scanning mixed document types (e.g., receipts + leave slips + forms):
1. Generate 4 tiny `256px` JPEG thumbnails (`quality: 0.52`, ~14 KB total) rotated `A=0°, B=90°, C=180°, D=270°`.
2. Send all 4 thumbnails in one fast call (`thinkingLevel: 'MINIMAL'`, `timeoutMs: 10000`) asking Gemini to pick `{"docType": "...", "uprightImage": "A"|"B"|"C"|"D"}`.
3. Rotate the full-res image upright on canvas **before** running the isolated domain engine.

### Strategy B — 2-Pass Inline Auto-Orient (`phanit/geminiCaptureService.js`)
Best for single-purpose receipt/note scanners (1 API call when already upright, 2 calls only when sideways):
1. Pass 1 (`thinkingLevel: 'MEDIUM'`) returns `rotateClockwiseDegrees` (`0 | 90 | 180 | 270`) + initial `items`.
2. If `[90, 180, 270].includes(rotateClockwiseDegrees)`:
   - Rotate original file upright on canvas (`rotateImageFileClockwise`, white `#ffffff` background, JPEG `0.88`).
   - Re-generate contrast-enhanced crop (`prepareReceiptImages`).
   - Run Pass 2 with explicit instruction: *"រូបភាពនេះត្រូវបានបង្វិលឈរត្រង់រួចហើយ (ដាក់ rotateClockwiseDegrees = 0)"* and return `{ ...secondRes, rotatedFile, rotatedDegrees }` so the UI preview thumbnail also displays upright!

---

## 3. Image Compression & Contrast-Enhanced Zone Crops

Always reset canvas dimensions (`canvas.width = 0; canvas.height = 0;`) after `toDataURL`/`toBlob` to prevent iOS Safari mobile memory crashes!

- **Full image**: max dimension `1400px`, JPEG quality `0.84`, white `#ffffff` fill before `drawImage`.
- **Receipt / Handwritten Note Zoom Crop**:
  - Zone: `x: 4%..96%, y: 12%..92%` (wide top margin so plain notes without headers are never clipped).
  - Target width `720–960px`, `ctx.filter = 'contrast(1.14)'`, JPEG quality `0.80`.
- **Structured Form / Name-Line Super-Zoom (`ann klee`)**:
  - Line 1 Name Zone (`x: 11%..95%, y: 25%..44%`, upscale 1.4x up to `1120px`, `contrast(1.12)`).
  - Bottom-right Signature Cross-Check Zone (`x: 52%..99%, y: 74%..99%`) to verify smudged handwritten names.

---

## 4. Honest Khmer Error Classifier (Never Mislead Users)

```js
export function formatKhmerScanError(err) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'គ្មានសេវាអ៊ីនធឺណិត (Offline) — សូមភ្ជាប់ Wi-Fi ឬទិន្នន័យចល័ត រួចសាកម្ដងទៀត';
  }
  if (/[\u1780-\u17FF]/.test(String(err?.message || ''))) return String(err.message);
  const msg = String(err?.message || err || '').toLowerCase();
  if (msg.includes('timeout') || msg.includes('timed out')) {
    return 'ប្រព័ន្ធ Google AI ឆ្លើយតបយឺតបណ្ដោះអាសន្ន (ផុតម៉ោងរង់ចាំ) — មិនមែនដាច់អ៊ីនធឺណិតទេ សូមសាកស្កេនម្ដងទៀត';
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return 'ការតភ្ជាប់អ៊ីនធឺណិតដាច់រអាក់រអួល — សូមពិនិត្យអ៊ីនធឺណិត រួចសាកម្ដងទៀត';
  }
  if (msg.includes('503') || msg.includes('500') || msg.includes('overloaded')) {
    return 'ប្រព័ន្ធ Google AI កំពុងមមាញឹកខ្លាំង (Server 503) — សូមរង់ចាំបន្តិច រួចសាកស្កេនម្ដងទៀត';
  }
  if (msg.includes('429') || msg.includes('quota') || msg.includes('rate')) {
    return 'ប្រព័ន្ធ AI ជាប់ដែនកំណត់បណ្ដោះអាសន្ន (429) — សូមរង់ចាំប្រមាណ ១ នាទី រួចសាកស្កេនម្ដងទៀត';
  }
  if (msg.includes('400') || msg.includes('401') || msg.includes('403') || msg.includes('api key')) {
    return 'Gemini API Key មិនត្រឹមត្រូវ ឬផុតកំណត់ — សូមពិនិត្យការកំណត់ AI Key';
  }
  return 'មិនអាចស្កេនដោយ Google AI បានបណ្ដោះអាសន្ន — សូមសាកស្កេនម្ដងទៀត';
}
```

---

## 5. In-App Camera Scanner & 2-Panel Review UX (PC + Mobile)

1. **In-App Guide-Frame Camera (`ReceiptCameraModal`)**:
   - Uses `getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } })`.
   - Draws a crisp Portrait guide frame and crops strictly to the visible guide rectangle using exact `object-fit: cover` coordinate math (eliminates 60%+ desk background & glare).
   - Exposes Torch/Flash toggle if `track.getCapabilities().torch` is supported.
   - Instant post-snap review with `↻ Rotate 90°`, `🔄 Retake`, and `✓ Scan`.
   - Graceful automatic fallback to `<input type="file" accept="image/*" capture="environment" />` if `getUserMedia` is unavailable (e.g., plain HTTP or restricted WebView).
2. **2-Panel Review Modal (`QuickCaptureModal`)**:
   - **PC**: 1 clean input panel when empty, expands smoothly to 2 side-by-side panels (Input + Editable Preview Cards) once items exist or AI is scanning.
   - **Mobile**: clean 2-tab switcher (`បញ្ចូល` / `ពិនិត្យលទ្ធផល`) so nothing overflows.
   - **Live Scan Overlay**: SVG circular `%` progress ring driven by real `XMLHttpRequest.upload.onprogress` (`30% -> 64%`) + smooth thinking ticker (`64% -> 92% -> 100%`) + active `AbortController` **✕ បោះបង់ការ Scan** button.
   - **Card Controls**: receipt thumbnail (tap for fullscreen zoom + manual `↻ 90°` rotate), `ចំណូល / ចំណាយ` toggle, description input, single money input with `៛ / $` switch, duplicate-entry warning badge, and clean batch commit button.
   - **Cleanup**: Always `URL.revokeObjectURL()` on modal close/unmount and stop all `MediaStream` tracks cleanly.
