/**
 * Per-User Private Telegram Login & Document Delivery Service (PC + Mobile + Vercel + Localhost)
 *
 * Privacy Model:
 *  - Every user signs in with their OWN Telegram account via 1-click Deep Link (`/start KHM...`).
 *  - On Vercel Production: `/api/telegram` issues an HMAC-SHA256 signed `sessionToken` bound strictly
 *    to THAT user's private `chatId` — whoever requests a document receives it ONLY in their own DM!
 *  - On Localhost Vite dev: seamlessly runs the exact same 1-click Deep-Link login flow using
 *    `VITE_TELEGRAM_BOT_TOKEN` from `.env.local` so local testing matches Production 100%.
 */

const SESSION_STORAGE_KEY = 'oa_wat_khemavan_tg_user_session_v2';
const SESSION_CHANGE_EVENT = 'oa-telegram-user-session-changed';

function getLocalDevBotToken() {
  return String(import.meta.env?.VITE_TELEGRAM_BOT_TOKEN || '').trim();
}

export function getSavedTelegramUserSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.user?.chatId) return null;
    return parsed; // { mode: 'vercel_signed' | 'local_dev', sessionToken, user: { chatId, name, username }, loggedInAt }
  } catch {
    return null;
  }
}

export function saveTelegramUserSession(sessionObj) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionObj));
    window.dispatchEvent(new CustomEvent(SESSION_CHANGE_EVENT, { detail: sessionObj }));
  } catch {
    // ignore storage quota errors
  }
}

export function logoutTelegramUser() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(SESSION_CHANGE_EVENT, { detail: null }));
  } catch {
    // ignore
  }
}

export function subscribeTelegramUserSession(listener) {
  if (typeof window === 'undefined') return () => {};
  const onCustom = (e) => listener(e.detail ?? getSavedTelegramUserSession());
  const onStorage = (e) => {
    if (e.key === SESSION_STORAGE_KEY) {
      listener(getSavedTelegramUserSession());
    }
  };
  window.addEventListener(SESSION_CHANGE_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(SESSION_CHANGE_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      const idx = dataUrl.indexOf(',');
      resolve(idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl);
    };
    reader.onerror = () => reject(new Error('មិនអាចអានទិន្នន័យឯកសារបានទេ'));
    reader.readAsDataURL(blob);
  });
}

async function tryProxyPost(body) {
  try {
    const res = await fetch('/api/telegram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    // Only treat 404 or Vite SPA HTML fallback as proxy unavailable (localhost Vite dev)
    if (res.status === 404 || (res.status === 200 && ct.includes('text/html'))) {
      return { proxyAvailable: false };
    }
    if (res.status === 413) {
      return {
        proxyAvailable: true,
        status: 413,
        json: {
          ok: false,
          code: 'PAYLOAD_TOO_LARGE',
          error: 'ឯកសារមានទំហំធំពេក (> 4MB) — សូមសាកផ្ញើជា Word ឬ Excel ជំនួសវិញ'
        }
      };
    }
    if (!ct.includes('application/json')) {
      const txt = await res.text().catch(() => '');
      return {
        proxyAvailable: true,
        status: res.status,
        json: {
          ok: false,
          code: 'SERVER_ERROR',
          error: `Server ឆ្លើយតបកំហុស HTTP ${res.status}${txt ? `: ${txt.slice(0, 120)}` : ''}`
        }
      };
    }
    const json = await res.json();
    return { proxyAvailable: true, status: res.status, json };
  } catch {
    return { proxyAvailable: false };
  }
}

function generateLocalLoginCode() {
  const bytes = new Uint8Array(5);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 5; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `KHM${hex}`;
}

/**
 * Step 1 of 1-Click Telegram Login:
 * Generates a unique one-time login code + deep link `https://t.me/<BotUsername>?start=KHM...`
 */
export async function startTelegramUserLogin() {
  const proxy = await tryProxyPost({ action: 'startLogin' });
  if (proxy.proxyAvailable && proxy.json) {
    if (!proxy.json.ok) {
      throw new Error(proxy.json.error || 'មិនអាចបង្កើតតំណភ្ជាប់ Telegram Login បានទេ');
    }
    return {
      mode: 'vercel_signed',
      code: proxy.json.code,
      loginTicket: proxy.json.loginTicket,
      botUsername: proxy.json.botUsername,
      botFirstName: proxy.json.botFirstName || '',
      deepLink: proxy.json.deepLink
    };
  }

  // Localhost Vite dev fallback using VITE_TELEGRAM_BOT_TOKEN from .env.local
  const localToken = getLocalDevBotToken();
  if (!localToken) {
    throw new Error('មិនទាន់មាន Bot Token ក្នុង Server ឬ .env.local ទេ');
  }
  const meRes = await fetch(`https://api.telegram.org/bot${encodeURIComponent(localToken)}/getMe`);
  const meJson = await meRes.json();
  if (!meJson?.ok || !meJson?.result?.username) {
    throw new Error(meJson?.description || 'Bot Token មិនត្រឹមត្រូវ');
  }
  const code = generateLocalLoginCode();
  return {
    mode: 'local_dev',
    code,
    loginTicket: code,
    botUsername: meJson.result.username,
    botFirstName: meJson.result.first_name || '',
    deepLink: `https://t.me/${meJson.result.username}?start=${code}`
  };
}

/**
 * Step 2 of 1-Click Telegram Login:
 * Polls to check if the user tapped `Start` in Telegram with their unique login code.
 * On success, persists the signed user session strictly for THIS browser/device.
 */
export async function pollTelegramUserLogin(loginChallenge) {
  if (!loginChallenge) return { authenticated: false };

  if (loginChallenge.mode === 'vercel_signed') {
    const proxy = await tryProxyPost({
      action: 'pollLogin',
      loginTicket: loginChallenge.loginTicket
    });
    if (!proxy.proxyAvailable || !proxy.json) {
      throw new Error('មិនអាចភ្ជាប់ទៅ Server ដើម្បីផ្ទៀងផ្ទាត់បានទេ');
    }
    if (!proxy.json.ok) {
      const err = new Error(proxy.json.error || 'ការផ្ទៀងផ្ទាត់បរាជ័យ');
      err.code = proxy.json.code;
      throw err;
    }
    if (!proxy.json.authenticated) {
      return { authenticated: false };
    }

    const sessionObj = {
      mode: 'vercel_signed',
      sessionToken: proxy.json.sessionToken,
      user: proxy.json.user,
      loggedInAt: Date.now()
    };
    saveTelegramUserSession(sessionObj);
    return { authenticated: true, session: sessionObj };
  }

  // Localhost Vite dev direct polling
  const localToken = getLocalDevBotToken();
  if (!localToken) throw new Error('គ្មាន VITE_TELEGRAM_BOT_TOKEN ក្នុង .env.local');

  const res = await fetch(
    `https://api.telegram.org/bot${encodeURIComponent(localToken)}/getUpdates?limit=60&allowed_updates=${encodeURIComponent('["message"]')}`
  );
  const tgJson = await res.json();
  if (!tgJson?.ok) {
    throw new Error(tgJson?.description || 'មិនអាចពិនិត្យសារពី Telegram បានទេ');
  }

  const updates = Array.isArray(tgJson.result) ? tgJson.result : [];
  const codeRe = new RegExp(`^\\/start(?:@\\S+)?\\s+${loginChallenge.code}\\b`, 'i');
  let matchedMsg = null;
  for (let i = updates.length - 1; i >= 0; i -= 1) {
    const msg = updates[i]?.message;
    if (!msg || !msg.chat || msg.chat.type !== 'private') continue;
    if (codeRe.test(String(msg.text || '').trim())) {
      matchedMsg = msg;
      break;
    }
  }

  if (!matchedMsg) return { authenticated: false };

  const chatId = String(matchedMsg.chat.id);
  const from = matchedMsg.from || matchedMsg.chat;
  const name =
    [from.first_name, from.last_name].filter(Boolean).join(' ').trim() ||
    (from.username ? `@${from.username}` : `User ${chatId.slice(-4)}`);
  const username = String(from.username || '').trim();

  // Send welcome confirmation privately to THIS user
  fetch(`https://api.telegram.org/bot${encodeURIComponent(localToken)}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: `✅ ភ្ជាប់គណនីជោគជ័យ (${name})!\n\nរាល់ឯកសារ PDF / Word / Excel ដែលអ្នកស្នើពីប្រព័ន្ធវត្តខេមវ័ន នឹងផ្ញើចូលគណនី Telegram ផ្ទាល់ខ្លួនរបស់អ្នកនៅទីនេះតែម្នាក់ឯង។`
    })
  }).catch(() => {});

  const sessionObj = {
    mode: 'local_dev',
    sessionToken: '',
    user: { chatId, name, username },
    loggedInAt: Date.now()
  };
  saveTelegramUserSession(sessionObj);
  return { authenticated: true, session: sessionObj };
}

function postTelegramProxyWithProgress(body, fileSizeBytes = 0, onProgress = null) {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    const totalKb = Math.max(1, Math.round((Number(fileSizeBytes) || 0) / 1024));
    let parsedOffset = 0;
    let lineRemainder = '';
    let finalDoneObj = null;

    const emit = (pct, stage, label, extra = {}) => {
      if (typeof onProgress === 'function') {
        onProgress({ pct, stage, label, totalKb, ...extra });
      }
    };

    const handleStreamEvent = (evt) => {
      if (!evt || typeof evt !== 'object') return;
      if (evt.type === 'progress') {
        const pct = Number(evt.pct);
        if (evt.stage === 'connecting') {
          emit(Number.isFinite(pct) ? pct : 62, 'connecting', 'កំពុងភ្ជាប់ Telegram Bot...');
        } else if (evt.stage === 'uploading') {
          const ratioPct =
            typeof evt.ratio === 'number' && Number.isFinite(evt.ratio)
              ? Math.round(evt.ratio * 100)
              : null;
          emit(
            Number.isFinite(pct) ? pct : 76,
            'telegram_upload',
            ratioPct !== null
              ? `កំពុងផ្ញើចូល Telegram (${ratioPct}%)...`
              : 'កំពុងផ្ញើចូល Telegram...'
          );
        } else if (evt.stage === 'delivering') {
          emit(Number.isFinite(pct) ? pct : 96, 'delivering', 'កំពុងបញ្ជាក់ការទទួលក្នុង Telegram...');
        } else if (evt.stage === 'fallback') {
          emit(Number.isFinite(pct) ? pct : 72, 'telegram_upload', 'កំពុងបន្តផ្ញើតាមផ្លូវបម្រុង...');
        }
      } else if (evt.type === 'done') {
        finalDoneObj = evt;
      }
    };

    const consumeIncomingLines = (isFinal = false) => {
      const text = xhr.responseText || '';
      if (text.length <= parsedOffset && !isFinal) return;
      const chunk = text.slice(parsedOffset);
      parsedOffset = text.length;
      const combined = lineRemainder + chunk;
      const lines = combined.split('\n');
      lineRemainder = isFinal ? '' : lines.pop() || '';
      for (const rawLine of lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;
        try {
          handleStreamEvent(JSON.parse(trimmed));
        } catch {
          // ignore partial or non-JSON lines
        }
      }
      if (isFinal && lineRemainder.trim()) {
        try {
          handleStreamEvent(JSON.parse(lineRemainder.trim()));
        } catch {
          // ignore
        }
      }
    };

    xhr.open('POST', '/api/telegram', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable || e.total <= 0) return;
      const ratio = Math.max(0, Math.min(1, e.loaded / e.total));
      const pct = Math.round(36 + ratio * 24); // 36% -> 60%
      const sentKb = Math.min(totalKb, Math.max(1, Math.round(totalKb * ratio)));
      emit(pct, 'server_upload', `កំពុងបញ្ជូនឡើង Server (${sentKb}/${totalKb} KB)...`, {
        loadedKb: sentKb
      });
    };

    xhr.upload.onload = () => {
      emit(60, 'connecting', 'កំពុងភ្ជាប់ Telegram Bot...');
    };

    xhr.onprogress = () => {
      const ct = (xhr.getResponseHeader('content-type') || '').toLowerCase();
      if (ct.includes('ndjson')) {
        consumeIncomingLines(false);
      }
    };

    xhr.onload = () => {
      const ct = (xhr.getResponseHeader('content-type') || '').toLowerCase();
      if (xhr.status === 404 || (xhr.status === 200 && ct.includes('text/html'))) {
        resolve({ proxyAvailable: false });
        return;
      }
      if (xhr.status === 413) {
        resolve({
          proxyAvailable: true,
          status: 413,
          json: {
            ok: false,
            code: 'PAYLOAD_TOO_LARGE',
            error: 'ឯកសារមានទំហំធំពេក (> 4MB) — សូមសាកផ្ញើជា Word ឬ Excel ជំនួសវិញ'
          }
        });
        return;
      }
      if (ct.includes('ndjson')) {
        consumeIncomingLines(true);
        if (finalDoneObj) {
          resolve({
            proxyAvailable: true,
            status: finalDoneObj.status || xhr.status,
            json: finalDoneObj
          });
          return;
        }
      }
      if (!ct.includes('application/json')) {
        const txt = String(xhr.responseText || '').trim();
        resolve({
          proxyAvailable: true,
          status: xhr.status,
          json: {
            ok: false,
            code: 'SERVER_ERROR',
            error: `Server ឆ្លើយតបកំហុស HTTP ${xhr.status}${txt ? `: ${txt.slice(0, 120)}` : ''}`
          }
        });
        return;
      }
      try {
        const json = JSON.parse(xhr.responseText || '{}');
        resolve({ proxyAvailable: true, status: xhr.status, json });
      } catch {
        resolve({
          proxyAvailable: true,
          status: xhr.status,
          json: { ok: false, error: 'មិនអាចអានទិន្នន័យឆ្លើយតបពី Server បានទេ' }
        });
      }
    };

    xhr.onerror = () => {
      resolve({ proxyAvailable: false });
    };

    xhr.send(JSON.stringify(body));
  });
}

function sendDirectTelegramFormDataWithProgress(url, formData, totalKb, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable || e.total <= 0 || typeof onProgress !== 'function') return;
      const ratio = Math.max(0, Math.min(1, e.loaded / e.total));
      const pct = Math.round(36 + ratio * 58); // 36% -> 94%
      const sentKb = Math.min(totalKb, Math.max(1, Math.round(totalKb * ratio)));
      onProgress({
        pct,
        stage: 'telegram_upload',
        label: `កំពុងផ្ញើចូល Telegram (${sentKb}/${totalKb} KB)...`,
        loadedKb: sentKb,
        totalKb
      });
    };
    xhr.onload = () => {
      try {
        resolve(JSON.parse(xhr.responseText || '{}'));
      } catch {
        reject(new Error(`Telegram HTTP ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error('មានបញ្ហាបណ្ដាញពេលផ្ញើទៅ Telegram'));
    xhr.send(formData);
  });
}

/**
 * Send any generated Blob (PDF / DOCX / XLSX) strictly to the CURRENTLY LOGGED-IN user's private Telegram DM.
 * Supports real-time `onProgress({ pct, stage, label, loadedKb, totalKb })` from 36% -> 100%.
 */
export async function sendDocumentBlobToTelegram({
  blob,
  filename = 'ឯកសាររដ្ឋបាល-A4.pdf',
  mimeType = 'application/pdf',
  caption = '',
  onProgress = null
}) {
  if (!blob) {
    throw new Error('មិនអាចបង្កើតឯកសារសម្រាប់ផ្ញើបានទេ');
  }

  const session = getSavedTelegramUserSession();
  if (!session || !session.user?.chatId) {
    const err = new Error('សូមចូលគណនី Telegram របស់អ្នកជាមុនសិន ដើម្បីផ្ញើឯកសារចូល Telegram ផ្ទាល់ខ្លួន');
    err.code = 'LOGIN_REQUIRED';
    throw err;
  }

  const normalizedFilename = String(filename || 'ឯកសាររដ្ឋបាល-A4.pdf').normalize('NFC');
  const totalKb = Math.max(1, Math.round(blob.size / 1024));

  // Production Vercel Serverless Proxy & Local Vite Dev Middleware path (enables MTProto full Khmer ជើងតម្រួត filenames!)
  if (typeof onProgress === 'function') {
    onProgress({ pct: 36, stage: 'server_upload', label: `កំពុងត្រៀមបញ្ជូន (${totalKb} KB)...`, totalKb });
  }
  const fileBase64 = await blobToBase64(blob);
  const proxyPayload = {
    action: 'sendDocument',
    streamProgress: true,
    sessionToken: session.sessionToken || '',
    fileBase64,
    filename: normalizedFilename,
    mimeType,
    caption
  };
  if (!session.sessionToken && session.mode === 'local_dev') {
    proxyPayload.localDevUser = session.user;
  }

  const proxy = await postTelegramProxyWithProgress(proxyPayload, blob.size, onProgress);
  if (proxy.proxyAvailable && proxy.json) {
    if (proxy.json.ok) {
      if (typeof onProgress === 'function') {
        onProgress({ pct: 100, stage: 'done', label: 'ផ្ញើចូល Telegram ជោគជ័យ ១០០%!', totalKb });
      }
      return {
        ok: true,
        via: proxy.json.via || 'vercel_proxy',
        durationMs: proxy.json.durationMs || null,
        khmerFilenamePreserved: Boolean(proxy.json.khmerFilenamePreserved),
        messageId: proxy.json.messageId,
        recipientName: proxy.json.recipientName || session.user.name || ''
      };
    }
    if (proxy.json.code === 'LOGIN_REQUIRED') {
      logoutTelegramUser();
    }
    const err = new Error(proxy.json.error || 'មិនអាចផ្ញើឯកសារទៅ Telegram បានទេ');
    err.code = proxy.json.code || 'TELEGRAM_ERROR';
    throw err;
  }

  // Fallback direct browser path ONLY when /api/telegram is unavailable
  const localToken = getLocalDevBotToken();
  if (!localToken) {
    logoutTelegramUser();
    const err = new Error('សូមចូលគណនី Telegram របស់អ្នកឡើងវិញ');
    err.code = 'LOGIN_REQUIRED';
    throw err;
  }

  const formData = new FormData();
  formData.append('chat_id', session.user.chatId);
  const fullCaption = `${caption}${session.user.name ? `\n👤 ស្នើដោយ៖ ${session.user.name}` : ''}`
    .trim()
    .slice(0, 1000);
  if (fullCaption) {
    formData.append('caption', fullCaption);
  }
  formData.append('document', blob, normalizedFilename);

  const tgJson = await sendDirectTelegramFormDataWithProgress(
    `https://api.telegram.org/bot${encodeURIComponent(localToken)}/sendDocument`,
    formData,
    totalKb,
    onProgress
  );
  if (!tgJson?.ok) {
    const err = new Error(
      tgJson?.description || 'Telegram បដិសេធការផ្ញើ (សូមប្រាកដថាអ្នកមិនបាន Block Bot ទេ)'
    );
    err.code = 'TELEGRAM_API_REJECTED';
    throw err;
  }

  if (typeof onProgress === 'function') {
    onProgress({ pct: 100, stage: 'done', label: 'ផ្ញើចូល Telegram ជោគជ័យ ១០០%!', totalKb });
  }

  return {
    ok: true,
    via: 'local_dev',
    messageId: tgJson?.result?.message_id || null,
    recipientName: session.user.name || session.user.username || ''
  };
}
