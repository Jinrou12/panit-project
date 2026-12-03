import crypto from 'crypto';
import bigInt from 'big-integer';
import { Api, TelegramClient } from 'telegram';
import { StringSession } from 'telegram/sessions/index.js';
import { CustomFile } from 'telegram/client/uploads.js';
import { Logger, LogLevel } from 'telegram/extensions/Logger.js';
import { metric } from '@vercel/functions';

/**
 * Vercel Serverless Function: /api/telegram
 * Per-User Private Telegram Login & Document Delivery:
 *  - Every user authenticates with their OWN Telegram account via 1-click Deep Link:
 *      https://t.me/<BotUsername>?start=<ONE_TIME_CODE>
 *  - Server verifies `/start <CODE>` from that exact user's private chat, then issues an
 *    HMAC-SHA256 signed `sessionToken` bound strictly to that user's `chatId`.
 *  - `sendDocument` REQUIRES a valid `sessionToken` and delivers ONLY to that requester's
 *    private Telegram DM (never falls back to any shared/admin Chat ID, zero cross-user leakage).
 *  - When `TELEGRAM_API_ID` & `TELEGRAM_API_HASH` are configured, uploads via Telegram MTProto
 *    (`DocumentAttributeFilename`) so Khmer filenames preserve 100% of vowels & subscripts (ជើងតម្រួត),
 *    bypassing Telegram Bot HTTP API's `clean_filename()` mark-stripping sanitizer.
 */

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4.4mb'
    }
  }
};

const SESSION_TTL_MS = 180 * 24 * 60 * 60 * 1000; // 180 days
const LOGIN_TICKET_TTL_MS = 10 * 60 * 1000; // 10 minutes
let cachedBotInfo = null; // { username, firstName, ts }
let cachedMtprotoClient = null;
let cachedMtprotoSession = '';
let cachedMtprotoKey = '';
const cachedPeers = new Map(); // key: `${chatId}:${username}` -> Api.InputPeerUser

function getServerBotToken() {
  return String(
    process.env.TELEGRAM_BOT_TOKEN || process.env.VITE_TELEGRAM_BOT_TOKEN || ''
  ).trim();
}

function getMtprotoCredentials() {
  const rawId = String(
    process.env.TELEGRAM_API_ID || process.env.VITE_TELEGRAM_API_ID || ''
  ).trim();
  const apiId = Number.parseInt(rawId, 10);
  const apiHash = String(
    process.env.TELEGRAM_API_HASH || process.env.VITE_TELEGRAM_API_HASH || ''
  ).trim();
  if (!Number.isFinite(apiId) || apiId <= 0 || !apiHash) return null;
  return { apiId, apiHash };
}

async function resetMtprotoClient({ clearSession = false } = {}) {
  const prev = cachedMtprotoClient;
  cachedMtprotoClient = null;
  if (clearSession) {
    cachedMtprotoSession = '';
    cachedPeers.clear();
  }
  if (prev) {
    try {
      await prev.disconnect();
    } catch {
      // ignore disconnect errors
    }
  }
}

async function getMtprotoBotClient(botToken, creds, { forceFreshAuth = false } = {}) {
  const key = `${creds.apiId}:${creds.apiHash}:${botToken}`;
  if (!forceFreshAuth && cachedMtprotoClient && cachedMtprotoKey === key && cachedMtprotoClient.connected) {
    return cachedMtprotoClient;
  }

  if (forceFreshAuth || cachedMtprotoKey !== key) {
    await resetMtprotoClient({ clearSession: forceFreshAuth });
    if (!forceFreshAuth) {
      cachedMtprotoSession = String(process.env.TELEGRAM_MTPROTO_SESSION || '').trim();
    }
    cachedMtprotoKey = key;
  }

  const client = new TelegramClient(
    new StringSession(cachedMtprotoSession),
    creds.apiId,
    creds.apiHash,
    {
      connectionRetries: 3,
      retryDelay: 350,
      autoReconnect: false,
      useWSS: false,
      baseLogger: new Logger(LogLevel.NONE)
    }
  );

  // Fast Path: pre-warmed StringSession skips 5s DH key exchange & botAuthToken login (~180ms!)
  if (cachedMtprotoSession) {
    await client.connect();
  } else {
    await client.start({ botAuthToken: botToken });
    cachedMtprotoSession = client.session.save();
  }

  cachedMtprotoClient = client;
  return client;
}

async function resolveBotRecipientPeer(client, chatId, username = '') {
  const cleanUser = String(username || '').replace(/^@/, '').trim();
  const cacheKey = `${chatId}:${cleanUser.toLowerCase()}`;
  if (cachedPeers.has(cacheKey)) {
    return cachedPeers.get(cacheKey);
  }

  if (cleanUser) {
    try {
      const resolved = await client.invoke(
        new Api.contacts.ResolveUsername({ username: cleanUser })
      );
      const matchedUser = (resolved?.users || []).find(
        (u) => String(u?.id?.toString?.() ?? u?.id ?? '') === String(chatId)
      );
      if (matchedUser && matchedUser.accessHash !== undefined) {
        const peer = new Api.InputPeerUser({
          userId: bigInt(String(chatId)),
          accessHash: bigInt(matchedUser.accessHash.toString())
        });
        cachedPeers.set(cacheKey, peer);
        return peer;
      }
    } catch {
      // Fall through to bot zero-access-hash peer
    }
  }
  const fallbackPeer = new Api.InputPeerUser({
    userId: bigInt(String(chatId)),
    accessHash: bigInt(0)
  });
  cachedPeers.set(cacheKey, fallbackPeer);
  return fallbackPeer;
}

async function sendDocumentViaMtproto({
  botToken,
  creds,
  chatId,
  username,
  fileBuffer,
  filename,
  mimeType,
  caption,
  onProgress = null
}) {
  const normalizedName = String(filename || 'document.pdf').normalize('NFC');
  const emit = (stage, pct, extra = {}) => {
    if (typeof onProgress === 'function') {
      onProgress({ stage, pct, ...extra });
    }
  };

  const runOnce = async (forceFreshAuth) => {
    emit('connecting', 62);
    const client = await getMtprotoBotClient(botToken, creds, { forceFreshAuth });
    const peer = await resolveBotRecipientPeer(client, chatId, username);

    const customFile = new CustomFile(
      normalizedName,
      fileBuffer.length,
      '',
      fileBuffer
    );

    let lastEmittedPct = 63;
    emit('uploading', 64, { ratio: 0 });
    const uploadedFile = await client.uploadFile({
      file: customFile,
      workers: 4,
      onProgress: (ratio) => {
        if (!Number.isFinite(ratio)) return;
        const clamped = Math.max(0, Math.min(1, ratio));
        const pct = Math.round(64 + clamped * 30); // 64% -> 94%
        if (pct >= lastEmittedPct + 2 || clamped >= 1) {
          lastEmittedPct = pct;
          emit('uploading', pct, { ratio: Number(clamped.toFixed(3)) });
        }
      }
    });

    emit('delivering', 96);
    const randomId = bigInt(crypto.randomBytes(8).readBigInt64BE().toString());
    const updates = await client.invoke(
      new Api.messages.SendMedia({
        peer,
        media: new Api.InputMediaUploadedDocument({
          file: uploadedFile,
          mimeType: mimeType || 'application/octet-stream',
          attributes: [
            new Api.DocumentAttributeFilename({
              fileName: normalizedName
            })
          ],
          forceFile: true
        }),
        message: caption || '',
        randomId
      })
    );

    let messageId = null;
    if (updates && typeof updates === 'object') {
      if (updates.id) {
        messageId = Number(updates.id);
      } else if (Array.isArray(updates.updates)) {
        const msgUpdate = updates.updates.find(
          (u) => u?.id || u?.message?.id
        );
        messageId = Number(msgUpdate?.id || msgUpdate?.message?.id || 0) || null;
      }
    }
    return { messageId };
  };

  try {
    return await runOnce(false);
  } catch (err) {
    const code = String(err?.errorMessage || err?.message || '').toUpperCase();
    // Self-heal once if pre-warmed session ever expired/revoked
    if (
      cachedMtprotoSession &&
      (code.includes('AUTH_KEY') || code.includes('SESSION_REVOKED') || code.includes('USER_DEACTIVATED'))
    ) {
      return await runOnce(true);
    }
    throw err;
  }
}

function getSigningSecret(botToken) {
  return crypto
    .createHash('sha256')
    .update(`${botToken}::wat-khemavan-telegram-session-v1`)
    .digest();
}

function signPayload(payloadObj, botToken) {
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret(botToken))
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyPayload(tokenStr, botToken) {
  const parts = String(tokenStr || '').split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret(botToken))
    .update(encoded)
    .digest('base64url');

  const bufA = Buffer.from(providedSig, 'utf8');
  const bufB = Buffer.from(expectedSig, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (parsed?.exp && Date.now() > Number(parsed.exp)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function getBotInfo(token) {
  if (cachedBotInfo && Date.now() - cachedBotInfo.ts < 10 * 60 * 1000) {
    return cachedBotInfo;
  }
  const tgRes = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/getMe`);
  const tgJson = await tgRes.json();
  if (!tgJson?.ok || !tgJson?.result?.username) {
    throw new Error(tgJson?.description || 'Bot Token លើ Server មិនត្រឹមត្រូវ');
  }
  cachedBotInfo = {
    username: tgJson.result.username,
    firstName: tgJson.result.first_name || '',
    ts: Date.now()
  };
  return cachedBotInfo;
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

  const serverToken = getServerBotToken();

  if (req.method === 'GET') {
    const mtprotoReady = Boolean(getMtprotoCredentials());
    if (!serverToken) {
      return res.status(200).json({
        ok: true,
        botReady: false,
        mtprotoReady,
        mode: 'per_user_login',
        botUsername: ''
      });
    }
    try {
      const bot = await getBotInfo(serverToken);
      return res.status(200).json({
        ok: true,
        botReady: true,
        mtprotoReady,
        mode: 'per_user_login',
        botUsername: bot.username,
        botFirstName: bot.firstName
      });
    } catch (err) {
      return res.status(200).json({
        ok: false,
        botReady: false,
        mtprotoReady,
        mode: 'per_user_login',
        error: err?.message || 'Bot Error'
      });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  if (!serverToken) {
    return res.status(500).json({
      ok: false,
      code: 'SERVER_BOT_NOT_CONFIGURED',
      error: 'Server មិនទាន់បានកំណត់ TELEGRAM_BOT_TOKEN ទេ'
    });
  }

  let payload;
  try {
    payload = await parseRequestJson(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body' });
  }

  const action = String(payload?.action || '').trim();

  // 1. Start 1-Click Telegram Deep-Link Login -> returns unique code + signed loginTicket + https://t.me/... URL
  if (action === 'startLogin') {
    try {
      const bot = await getBotInfo(serverToken);
      const code = `KHM${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
      const loginTicket = signPayload(
        {
          kind: 'login_ticket',
          code,
          iat: Date.now(),
          exp: Date.now() + LOGIN_TICKET_TTL_MS
        },
        serverToken
      );
      return res.status(200).json({
        ok: true,
        code,
        loginTicket,
        botUsername: bot.username,
        botFirstName: bot.firstName,
        deepLink: `https://t.me/${bot.username}?start=${code}`
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        error: err?.message || 'មិនអាចបង្កើតតំណភ្ជាប់ Telegram Login បានទេ'
      });
    }
  }

  // 2. Poll whether the user clicked Start in Telegram with their unique login code
  if (action === 'pollLogin') {
    const ticket = verifyPayload(payload?.loginTicket, serverToken);
    if (!ticket || ticket.kind !== 'login_ticket' || !ticket.code) {
      return res.status(400).json({
        ok: false,
        code: 'TICKET_EXPIRED',
        error: 'កូដភ្ជាប់ផុតកំណត់ហើយ — សូមបង្កើតតំណភ្ជាប់ថ្មី'
      });
    }

    try {
      // Negative offset (-60) guarantees Telegram ALWAYS returns the newest 60 updates even after 60+ messages in 24h
      const tgRes = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(serverToken)}/getUpdates?offset=-60&limit=60&allowed_updates=${encodeURIComponent('["message"]')}`
      );
      const tgJson = await tgRes.json();
      if (!tgJson?.ok) {
        return res.status(502).json({
          ok: false,
          error: tgJson?.description || 'មិនអាចពិនិត្យសារពី Telegram បានទេ'
        });
      }

      const updates = Array.isArray(tgJson.result) ? tgJson.result : [];
      const codeRe = new RegExp(`^\\/start(?:@\\S+)?\\s+${ticket.code}\\b`, 'i');

      // Scan newest first for private DM matching this exact login code
      let matchedMsg = null;
      for (let i = updates.length - 1; i >= 0; i -= 1) {
        const msg = updates[i]?.message;
        if (!msg || !msg.chat || msg.chat.type !== 'private') continue;
        const text = String(msg.text || '').trim();
        if (codeRe.test(text)) {
          matchedMsg = msg;
          break;
        }
      }

      if (!matchedMsg) {
        return res.status(200).json({
          ok: true,
          authenticated: false
        });
      }

      const chatId = String(matchedMsg.chat.id);
      const from = matchedMsg.from || matchedMsg.chat;
      const name =
        [from.first_name, from.last_name].filter(Boolean).join(' ').trim() ||
        (from.username ? `@${from.username}` : `User ${chatId.slice(-4)}`);
      const username = String(from.username || '').trim();

      const sessionToken = signPayload(
        {
          kind: 'user_session',
          chatId,
          name,
          username,
          iat: Date.now(),
          exp: Date.now() + SESSION_TTL_MS
        },
        serverToken
      );

      // Send a polite private welcome confirmation directly to THIS user only
      fetch(`https://api.telegram.org/bot${encodeURIComponent(serverToken)}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: `✅ ភ្ជាប់គណនីជោគជ័យ (${name})!\n\nរាល់ឯកសារ PDF / Word / Excel ដែលអ្នកស្នើពីប្រព័ន្ធវត្តខេមវ័ន នឹងផ្ញើចូលគណនី Telegram ផ្ទាល់ខ្លួនរបស់អ្នកនៅទីនេះតែម្នាក់ឯង។`
        })
      }).catch(() => {});

      return res.status(200).json({
        ok: true,
        authenticated: true,
        sessionToken,
        user: {
          chatId,
          name,
          username
        }
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        error: err?.message || 'មានបញ្ហាបណ្ដាញពេលផ្ទៀងផ្ទាត់ Telegram Login'
      });
    }
  }

  // 3. Verify existing signed user session
  if (action === 'verifySession') {
    const session = verifyPayload(payload?.sessionToken, serverToken);
    if (!session || session.kind !== 'user_session' || !session.chatId) {
      return res.status(200).json({ ok: true, valid: false });
    }
    return res.status(200).json({
      ok: true,
      valid: true,
      user: {
        chatId: session.chatId,
        name: session.name || '',
        username: session.username || ''
      }
    });
  }

  // 4. Send Document strictly to the logged-in requester's OWN private Telegram chat
  if (action === 'sendDocument') {
    const startedAt = performance.now();
    let session = verifyPayload(payload?.sessionToken, serverToken);

    // Localhost Vite dev convenience ONLY (never enabled on Vercel Production)
    if (
      (!session || session.kind !== 'user_session' || !session.chatId) &&
      process.env.OA_VITE_DEV_LOCAL === '1' &&
      payload?.localDevUser?.chatId
    ) {
      session = {
        kind: 'user_session',
        chatId: String(payload.localDevUser.chatId),
        name: String(payload.localDevUser.name || ''),
        username: String(payload.localDevUser.username || '')
      };
    }

    if (!session || session.kind !== 'user_session' || !session.chatId) {
      return res.status(401).json({
        ok: false,
        code: 'LOGIN_REQUIRED',
        error: 'សូមចូលគណនី Telegram របស់អ្នកជាមុនសិន ដើម្បីផ្ញើឯកសារចូល Telegram ផ្ទាល់ខ្លួន'
      });
    }

    const fileBase64 = String(payload?.fileBase64 || '').trim();
    const filename = String(payload?.filename || 'document.pdf').trim().normalize('NFC');
    const mimeType = String(payload?.mimeType || 'application/octet-stream').trim();
    const rawCaption = String(payload?.caption || '').trim();
    const requesterTag = session.name ? `\n👤 ស្នើដោយ៖ ${session.name}` : '';
    const caption = `${rawCaption}${requesterTag}`.trim().slice(0, 1000);

    if (!fileBase64) {
      return res.status(400).json({ ok: false, error: 'គ្មានទិន្នន័យឯកសារសម្រាប់ផ្ញើ' });
    }

    const fileBuffer = Buffer.from(fileBase64, 'base64');
    const mtprotoCreds = getMtprotoCredentials();
    const wantsStream = Boolean(payload?.streamProgress && typeof res.write === 'function');
    let streamStarted = false;

    const ensureStream = () => {
      if (!wantsStream || streamStarted) return;
      streamStarted = true;
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-store, no-transform');
      res.setHeader('X-Accel-Buffering', 'no');
      if (typeof res.flushHeaders === 'function') res.flushHeaders();
    };

    const emitStream = (obj) => {
      if (!wantsStream) return;
      ensureStream();
      try {
        res.write(`${JSON.stringify(obj)}\n`);
      } catch {
        // ignore client abort
      }
    };

    const finishResponse = (statusCode, bodyObj) => {
      if (wantsStream && streamStarted) {
        emitStream({ type: 'done', status: statusCode, ...bodyObj });
        try {
          res.end();
        } catch {
          // ignore
        }
        return;
      }
      return res.status(statusCode).json(bodyObj);
    };

    let mtprotoError = '';

    // Primary Path (Method 1): MTProto direct upload with exact UTF-8 Khmer DocumentAttributeFilename
    // Preserves 100% of Khmer vowels & subscripts (ជើងតម្រួត) without Bot HTTP API clean_filename stripping!
    if (mtprotoCreds) {
      try {
        ensureStream();
        const sent = await sendDocumentViaMtproto({
          botToken: serverToken,
          creds: mtprotoCreds,
          chatId: session.chatId,
          username: session.username,
          fileBuffer,
          filename,
          mimeType,
          caption,
          onProgress: (ev) => {
            emitStream({ type: 'progress', ...ev });
          }
        });
        const durationMs = Math.round(performance.now() - startedAt);
        metric('telegram.document_sent', 1, { outcome: 'success', transport: 'mtproto' });
        metric('telegram.document_duration_ms', durationMs, { transport: 'mtproto' });
        return finishResponse(200, {
          ok: true,
          via: 'mtproto',
          durationMs,
          khmerFilenamePreserved: true,
          messageId: sent.messageId || null,
          recipientName: session.name || session.username || 'Telegram របស់អ្នក'
        });
      } catch (err) {
        mtprotoError = err?.errorMessage || err?.message || 'MTProto error';
        await resetMtprotoClient();
        emitStream({ type: 'progress', stage: 'fallback', pct: 72 });
        // Gracefully fall back to Bot HTTP API below so delivery never fails
      }
    }

    // Fallback Path: Standard Bot HTTP API (used when TELEGRAM_API_ID/API_HASH are not yet configured)
    const fallbackTransport = mtprotoCreds ? 'bot_api_fallback' : 'bot_api';
    try {
      ensureStream();
      emitStream({ type: 'progress', stage: 'uploading', pct: 76 });
      const formData = new FormData();
      // Strictly send ONLY to the verified session owner's chatId!
      formData.append('chat_id', session.chatId);
      if (caption) {
        formData.append('caption', caption);
      }
      const fileBlob = new Blob([fileBuffer], { type: mimeType });
      formData.append('document', fileBlob, filename);

      const tgRes = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(serverToken)}/sendDocument`,
        {
          method: 'POST',
          body: formData
        }
      );
      const tgJson = await tgRes.json();
      if (!tgJson?.ok) {
        metric('telegram.document_sent', 1, { outcome: 'error', transport: fallbackTransport });
        return finishResponse(400, {
          ok: false,
          error:
            tgJson?.description ||
            'Telegram បដិសេធការផ្ញើ (សូមប្រាកដថាអ្នកមិនបាន Block Bot ទេ)'
        });
      }

      const durationMs = Math.round(performance.now() - startedAt);
      metric('telegram.document_sent', 1, { outcome: 'success', transport: fallbackTransport });
      metric('telegram.document_duration_ms', durationMs, { transport: fallbackTransport });
      return finishResponse(200, {
        ok: true,
        via: fallbackTransport,
        durationMs,
        khmerFilenamePreserved: false,
        mtprotoConfigured: Boolean(mtprotoCreds),
        mtprotoFallbackReason: mtprotoError || undefined,
        messageId: tgJson?.result?.message_id || null,
        recipientName: session.name || session.username || 'Telegram របស់អ្នក'
      });
    } catch (err) {
      metric('telegram.document_sent', 1, { outcome: 'error', transport: fallbackTransport });
      return finishResponse(502, {
        ok: false,
        error: err?.message || 'មានបញ្ហាបណ្ដាញពេលផ្ញើឯកសារទៅ Telegram'
      });
    }
  }

  return res.status(400).json({ ok: false, error: `Unsupported action: ${action}` });
}
