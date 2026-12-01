/**
 * Vercel Serverless Function: /api/telegram
 * Securely proxies Telegram Bot API calls so TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID
 * stay hidden on the server in production (never committed to Git).
 *
 * Supported POST JSON actions:
 *  - { action: 'status' } -> checks whether server env vars are configured (never returns raw token)
 *  - { action: 'getUpdates', botToken? } -> discovers recent Chat IDs (private chats & groups)
 *  - { action: 'sendDocument', fileBase64, filename, mimeType, caption, botToken?, chatId? } -> sends document
 */

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4.4mb'
    }
  }
};

function getServerBotToken() {
  return String(
    process.env.TELEGRAM_BOT_TOKEN || process.env.VITE_TELEGRAM_BOT_TOKEN || ''
  ).trim();
}

function getServerChatId() {
  return String(
    process.env.TELEGRAM_CHAT_ID || process.env.VITE_TELEGRAM_CHAT_ID || ''
  ).trim();
}

function maskChatId(id = '') {
  const s = String(id || '').trim();
  if (!s) return '';
  if (s.length <= 4) return '••••';
  return `${s.slice(0, 3)}•••${s.slice(-3)}`;
}

async function parseRequestJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const serverToken = getServerBotToken();
    const serverChatId = getServerChatId();
    return res.status(200).json({
      ok: true,
      serverConfigured: Boolean(serverToken && serverChatId),
      hasServerToken: Boolean(serverToken),
      hasServerChatId: Boolean(serverChatId),
      maskedChatId: maskChatId(serverChatId)
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  let payload;
  try {
    payload = await parseRequestJson(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body' });
  }

  const action = String(payload?.action || 'sendDocument').trim();
  const token = String(payload?.botToken || '').trim() || getServerBotToken();
  const chatId = String(payload?.chatId || '').trim() || getServerChatId();

  // 1. Check connection & bot info
  if (action === 'status' || action === 'getMe') {
    const serverToken = getServerBotToken();
    const serverChatId = getServerChatId();
    if (!token) {
      return res.status(200).json({
        ok: true,
        serverConfigured: false,
        hasServerToken: Boolean(serverToken),
        hasServerChatId: Boolean(serverChatId),
        maskedChatId: maskChatId(serverChatId)
      });
    }
    try {
      const tgRes = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/getMe`);
      const tgJson = await tgRes.json();
      return res.status(200).json({
        ok: Boolean(tgJson?.ok),
        serverConfigured: Boolean(serverToken && serverChatId),
        hasServerToken: Boolean(serverToken),
        hasServerChatId: Boolean(serverChatId),
        maskedChatId: maskChatId(serverChatId),
        botUsername: tgJson?.result?.username || '',
        botFirstName: tgJson?.result?.first_name || '',
        error: tgJson?.ok ? '' : tgJson?.description || 'Bot Token មិនត្រឹមត្រូវ'
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        error: err?.message || 'មិនអាចភ្ជាប់ទៅ Telegram API បានទេ'
      });
    }
  }

  // 2. Auto-detect recent Chat IDs from Bot updates
  if (action === 'getUpdates') {
    if (!token) {
      return res.status(400).json({
        ok: false,
        error: 'សូមបញ្ចូល Telegram Bot Token ជាមុនសិន'
      });
    }
    try {
      const tgRes = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(token)}/getUpdates?limit=30`
      );
      const tgJson = await tgRes.json();
      if (!tgJson?.ok) {
        return res.status(400).json({
          ok: false,
          error: tgJson?.description || 'Bot Token មិនត្រឹមត្រូវ'
        });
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
      return res.status(200).json({
        ok: true,
        chats: Array.from(chatMap.values())
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        error: err?.message || 'មិនអាចទាញ Chat ID ពី Telegram បានទេ'
      });
    }
  }

  // 3. Send document file (PDF / DOCX / XLSX) to Telegram Bot chat
  if (action === 'sendDocument') {
    if (!token) {
      return res.status(400).json({
        ok: false,
        code: 'MISSING_TOKEN',
        error: 'មិនទាន់មាន Telegram Bot Token ទេ — សូមកំណត់ Bot ជាមុនសិន'
      });
    }
    if (!chatId) {
      return res.status(400).json({
        ok: false,
        code: 'MISSING_CHAT_ID',
        error: 'មិនទាន់មាន Telegram Chat ID ទេ — សូមកំណត់ Chat ID ជាមុនសិន'
      });
    }

    const fileBase64 = String(payload?.fileBase64 || '').trim();
    const filename = String(payload?.filename || 'document.pdf').trim();
    const mimeType = String(payload?.mimeType || 'application/octet-stream').trim();
    const caption = String(payload?.caption || '').trim().slice(0, 1000);

    if (!fileBase64) {
      return res.status(400).json({ ok: false, error: 'គ្មានទិន្នន័យឯកសារសម្រាប់ផ្ញើ' });
    }

    try {
      const fileBuffer = Buffer.from(fileBase64, 'base64');
      const formData = new FormData();
      formData.append('chat_id', chatId);
      if (caption) {
        formData.append('caption', caption);
      }
      const fileBlob = new Blob([fileBuffer], { type: mimeType });
      formData.append('document', fileBlob, filename);

      const tgRes = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(token)}/sendDocument`,
        {
          method: 'POST',
          body: formData
        }
      );
      const tgJson = await tgRes.json();
      if (!tgJson?.ok) {
        return res.status(400).json({
          ok: false,
          error: tgJson?.description || 'Telegram បដិសេធការផ្ញើឯកសារ (សូមពិនិត្យ Token / Chat ID)'
        });
      }

      return res.status(200).json({
        ok: true,
        messageId: tgJson?.result?.message_id || null,
        chatTitle:
          tgJson?.result?.chat?.title ||
          tgJson?.result?.chat?.first_name ||
          tgJson?.result?.chat?.username ||
          ''
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        error: err?.message || 'មានបញ្ហាបណ្ដាញពេលផ្ញើឯកសារទៅ Telegram'
      });
    }
  }

  return res.status(400).json({ ok: false, error: `Unsupported action: ${action}` });
}
