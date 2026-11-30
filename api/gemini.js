/**
 * Vercel Serverless Function: /api/gemini
 * Keeps GEMINI_API_KEY 100% hidden on the server in production,
 * with fast accurate 1-Key Model Fallback:
 *   gemini-3-flash-preview (thinkingLevel: LOW) -> gemini-3.6-flash -> gemini-3.5-flash
 */

const MODEL_CHAIN = ['gemini-3-flash-preview', 'gemini-3.6-flash', 'gemini-3.5-flash'];
const PER_MODEL_TIMEOUT_MS = 18000;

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

  const apiKey = String(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'Server missing GEMINI_API_KEY environment variable' });
  }

  const { prompt, mimeType, base64Data, tableCropBase64 = '' } = req.body || {};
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

  let lastStatus = 500;
  let lastError = 'Gemini request failed';

  for (const model of MODEL_CHAIN) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), PER_MODEL_TIMEOUT_MS);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const generationConfig = {
        temperature: 0.0,
        responseMimeType: 'application/json',
        thinkingConfig:
          model === 'gemini-3-flash-preview'
            ? { thinkingLevel: 'LOW' }
            : { thinkingBudget: 512 }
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
        const data = await response.json();
        const rawText = extractNonThoughtText(data);
        return res.status(200).json({ rawText, modelUsed: model });
      }

      lastStatus = response.status;
      lastError = await response.text().catch(() => '');

      if ([429, 500, 502, 503, 504].includes(response.status)) {
        continue;
      }
      break;
    } catch (err) {
      lastStatus = 504;
      lastError = err?.message || 'Network or timeout error';
    } finally {
      clearTimeout(timer);
    }
  }

  return res.status(lastStatus).json({ error: lastError });
}
