/**
 * Telegram Bot Document Sender Service (PC + Mobile + Localhost + Vercel)
 *
 * Security & Reliability Architecture:
 *  - Priority 1 (Production Vercel): Calls `/api/telegram` serverless proxy so server-side
 *    TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID stay 100% hidden (never exposed in browser bundle).
 *  - Priority 2 (Localhost Vite dev OR large files > 3.2MB with local saved Bot Token):
 *    Falls back seamlessly to direct Telegram Bot API (`https://api.telegram.org/bot<TOKEN>/...`)
 *    when `/api/telegram` is unavailable (404 on Vite dev server) or payload exceeds Vercel's 4.5MB body cap.
 */

const STORAGE_KEY = 'oa_wat_khemavan_telegram_cfg_v1';
const VERCEL_SAFE_BINARY_BYTES = 3.0 * 1024 * 1024; // ~3.0MB raw -> ~4.0MB base64 (safely under 4.5MB cap)

export function getSavedTelegramConfig() {
  const envToken = String(import.meta.env?.VITE_TELEGRAM_BOT_TOKEN || '').trim();
  const envChatId = String(import.meta.env?.VITE_TELEGRAM_CHAT_ID || '').trim();

  if (typeof window === 'undefined') {
    return { botToken: envToken, chatId: envChatId, chatLabel: '' };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { botToken: envToken, chatId: envChatId, chatLabel: '' };
    const parsed = JSON.parse(raw);
    return {
      botToken: String(parsed?.botToken || envToken || '').trim(),
      chatId: String(parsed?.chatId || envChatId || '').trim(),
      chatLabel: String(parsed?.chatLabel || '').trim()
    };
  } catch {
    return { botToken: envToken, chatId: envChatId, chatLabel: '' };
  }
}

export function saveTelegramConfig({ botToken = '', chatId = '', chatLabel = '' } = {}) {
  if (typeof window === 'undefined') return;
  const clean = {
    botToken: String(botToken || '').trim(),
    chatId: String(chatId || '').trim(),
    chatLabel: String(chatLabel || '').trim()
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSavedTelegramConfig() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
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
    // Only treat 404 or Vite dev SPA HTML fallback as proxy unavailable (localhost Vite dev)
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
          error: 'ឯកសារមានទំហំធំពេកសម្រាប់ផ្ញើតាម Server (> 4MB) — សូមសាកផ្ញើជា Word ឬ Excel ជំនួសវិញ'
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

/**
 * Check whether Vercel server env OR local saved Telegram credentials are ready.
 */
export async function checkTelegramStatus(explicitBotToken = '') {
  const saved = getSavedTelegramConfig();
  const tokenToTest = String(explicitBotToken || '').trim() || saved.botToken;

  const proxy = await tryProxyPost({
    action: 'status',
    botToken: explicitBotToken ? tokenToTest : ''
  });

  if (proxy.proxyAvailable && proxy.json) {
    const j = proxy.json;
    // If server has env vars configured AND no local token override, we're ready!
    if (j.serverConfigured && !explicitBotToken) {
      return {
        ok: Boolean(j.ok),
        ready: true,
        source: 'vercel_env',
        serverConfigured: true,
        maskedChatId: j.maskedChatId || '',
        botUsername: j.botUsername || '',
        botFirstName: j.botFirstName || '',
        error: j.error || ''
      };
    }
    if (tokenToTest) {
      // Verify explicit or saved local token via proxy
      const checkLocal = explicitBotToken
        ? proxy
        : await tryProxyPost({ action: 'status', botToken: tokenToTest });
      const cj = checkLocal.json || {};
      return {
        ok: Boolean(cj.ok),
        ready: Boolean(cj.ok && (saved.chatId || j.hasServerChatId)),
        source: 'local',
        serverConfigured: Boolean(j.serverConfigured),
        maskedChatId: j.maskedChatId || '',
        botUsername: cj.botUsername || '',
        botFirstName: cj.botFirstName || '',
        error: cj.error || ''
      };
    }
    return {
      ok: true,
      ready: false,
      source: 'none',
      serverConfigured: false,
      maskedChatId: '',
      botUsername: '',
      botFirstName: '',
      error: ''
    };
  }

  // Direct Telegram API check (localhost Vite dev)
  if (!tokenToTest) {
    return {
      ok: true,
      ready: false,
      source: 'none',
      serverConfigured: false,
      maskedChatId: '',
      botUsername: '',
      botFirstName: '',
      error: ''
    };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(tokenToTest)}/getMe`);
    const tgJson = await res.json();
    return {
      ok: Boolean(tgJson?.ok),
      ready: Boolean(tgJson?.ok && saved.chatId),
      source: 'local',
      serverConfigured: false,
      maskedChatId: '',
      botUsername: tgJson?.result?.username || '',
      botFirstName: tgJson?.result?.first_name || '',
      error: tgJson?.ok ? '' : tgJson?.description || 'Bot Token មិនត្រឹមត្រូវ'
    };
  } catch {
    return {
      ok: false,
      ready: false,
      source: 'local',
      serverConfigured: false,
      maskedChatId: '',
      botUsername: '',
      botFirstName: '',
      error: 'មិនអាចភ្ជាប់ទៅ Telegram API បានទេ (សូមពិនិត្យអ៊ីនធឺណិត)'
    };
  }
}

/**
 * Auto-detect recent private chats & groups that sent a message (/start) to the Bot.
 */
export async function detectTelegramChats(botTokenInput = '') {
  const saved = getSavedTelegramConfig();
  const token = String(botTokenInput || '').trim() || saved.botToken;

  const proxy = await tryProxyPost({
    action: 'getUpdates',
    botToken: token
  });

  if (proxy.proxyAvailable && proxy.json) {
    if (!proxy.json.ok) {
      throw new Error(proxy.json.error || 'មិនអាចទាញ Chat ID បានទេ');
    }
    return proxy.json.chats || [];
  }

  if (!token) {
    throw new Error('សូមបញ្ចូល Telegram Bot Token ជាមុនសិន');
  }

  const res = await fetch(
    `https://api.telegram.org/bot${encodeURIComponent(token)}/getUpdates?limit=30`
  );
  const tgJson = await res.json();
  if (!tgJson?.ok) {
    throw new Error(tgJson?.description || 'Bot Token មិនត្រឹមត្រូវ');
  }

  const chatMap = new Map();
  (tgJson.result || []).forEach((upd) => {
    const msg =
      upd.message ||
      upd.edited_message ||
      upd.channel_post ||
      upd.my_chat_member ||
      upd.callback_query?.message;
    const chat = msg?.chat;
    if (!chat || chat.id === undefined) return;
    const idStr = String(chat.id);
    const label =
      chat.title ||
      [chat.first_name, chat.last_name].filter(Boolean).join(' ') ||
      (chat.username ? `@${chat.username}` : idStr);
    chatMap.set(idStr, {
      id: idStr,
      type: chat.type || 'private',
      label
    });
  });

  return Array.from(chatMap.values());
}

/**
 * Send any generated Blob (PDF / DOCX / XLSX) directly to Telegram Bot chat.
 */
export async function sendDocumentBlobToTelegram({
  blob,
  filename = 'ឯកសាររដ្ឋបាល-A4.pdf',
  mimeType = 'application/pdf',
  caption = ''
}) {
  if (!blob) {
    throw new Error('មិនអាចបង្កើតឯកសារសម្រាប់ផ្ញើបានទេ');
  }

  const saved = getSavedTelegramConfig();
  const useDirectFirst = Boolean(saved.botToken && saved.chatId && blob.size > VERCEL_SAFE_BINARY_BYTES);

  // Path A: Try Vercel Serverless Proxy /api/telegram first (keeps Vercel Env token 100% hidden)
  if (!useDirectFirst) {
    const fileBase64 = await blobToBase64(blob);
    const proxy = await tryProxyPost({
      action: 'sendDocument',
      fileBase64,
      filename,
      mimeType,
      caption,
      botToken: saved.botToken || '',
      chatId: saved.chatId || ''
    });

    if (proxy.proxyAvailable && proxy.json) {
      if (proxy.json.ok) {
        return {
          ok: true,
          via: 'vercel_proxy',
          messageId: proxy.json.messageId,
          chatTitle: proxy.json.chatTitle || saved.chatLabel || ''
        };
      }
      const err = new Error(proxy.json.error || 'មិនអាចផ្ញើឯកសារទៅ Telegram បានទេ');
      err.code = proxy.json.code || 'TELEGRAM_ERROR';
      throw err;
    }
  }

  // Path B: Direct Browser -> Telegram Bot API (for Localhost Vite Dev OR large files > 3MB)
  if (!saved.botToken || !saved.chatId) {
    const err = new Error(
      'មិនទាន់បានភ្ជាប់ Telegram Bot ទេ — សូមបញ្ចូល Bot Token និង Chat ID ជាមុនសិន'
    );
    err.code = 'MISSING_CONFIG';
    throw err;
  }

  const formData = new FormData();
  formData.append('chat_id', saved.chatId);
  if (caption) {
    formData.append('caption', String(caption).slice(0, 1000));
  }
  formData.append('document', blob, filename);

  const tgRes = await fetch(
    `https://api.telegram.org/bot${encodeURIComponent(saved.botToken)}/sendDocument`,
    {
      method: 'POST',
      body: formData
    }
  );
  const tgJson = await tgRes.json();
  if (!tgJson?.ok) {
    const err = new Error(
      tgJson?.description || 'Telegram បដិសេធការផ្ញើ (សូមពិនិត្យ Bot Token ឬ Chat ID)'
    );
    err.code = 'TELEGRAM_API_REJECTED';
    throw err;
  }

  return {
    ok: true,
    via: 'direct',
    messageId: tgJson?.result?.message_id || null,
    chatTitle:
      tgJson?.result?.chat?.title ||
      tgJson?.result?.chat?.first_name ||
      tgJson?.result?.chat?.username ||
      saved.chatLabel ||
      ''
  };
}
