import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  buildA4SheetExcelBlob,
  buildA4SheetPdfBlob,
  buildA4SheetWordBlob
} from '../utils/pdfExporter';
import { flushInlineEditsAndWaitFrame } from '../utils/inlineEditGuard';
import {
  checkTelegramStatus,
  clearSavedTelegramConfig,
  detectTelegramChats,
  getSavedTelegramConfig,
  saveTelegramConfig,
  sendDocumentBlobToTelegram
} from '../utils/telegramService';

/**
 * ✈️ Telegram Bot Document Sender Button for EVERY A4 Sheet (PC & Mobile)
 * - Clicking opens a clean popover menu to choose PDF / Word (.docx) / Excel (.xlsx) or Bot Setup
 * - Supports BOTH Vercel Server Env (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID) AND In-App Bot Setup Modal
 * - Includes 1-click Auto-Detect Chat ID so the user never has to find numeric Chat IDs manually
 */
export default function TelegramSendButton({
  sheetRef,
  pdfFileName = 'ឯកសាររដ្ឋបាល-A4.pdf',
  docTitle = '',
  orientation = 'portrait'
}) {
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [sendingFormat, setSendingFormat] = useState(null); // 'pdf' | 'word' | 'excel' | null
  const [statusInfo, setStatusInfo] = useState(null);
  const [toast, setToast] = useState(null); // { kind: 'success' | 'error', text: string }

  // Bot Configuration Modal State
  const [configOpen, setConfigOpen] = useState(false);
  const [pendingFormat, setPendingFormat] = useState(null);
  const [botTokenInput, setBotTokenInput] = useState('');
  const [chatIdInput, setChatIdInput] = useState('');
  const [chatLabelInput, setChatLabelInput] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [isDetectingChats, setIsDetectingChats] = useState(false);
  const [detectedChats, setDetectedChats] = useState([]);
  const [configFeedback, setConfigFeedback] = useState(null); // { kind: 'ok' | 'err' | 'info', text }

  const showToast = (kind, text) => {
    setToast({ kind, text, ts: Date.now() });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Refresh Telegram connection status when menu opens
  useEffect(() => {
    if (!menuOpen) return;
    let cancelled = false;
    checkTelegramStatus().then((res) => {
      if (!cancelled) setStatusInfo(res);
    });
    return () => {
      cancelled = true;
    };
  }, [menuOpen]);

  // Close popover on outside click / Esc / scroll resize
  useEffect(() => {
    if (!menuOpen) return undefined;

    const onPointerDown = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onScrollOrResize = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const menuW = 248;
      const left = Math.max(10, Math.min(window.innerWidth - menuW - 10, rect.right - menuW));
      const top = Math.min(window.innerHeight - 230, rect.bottom + 6);
      setMenuPos({ top: Math.max(10, top), left });
    };

    onScrollOrResize();
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [menuOpen]);

  const openConfigModal = async (queuedFormat = null) => {
    setMenuOpen(false);
    setPendingFormat(queuedFormat);
    const saved = getSavedTelegramConfig();
    setBotTokenInput(saved.botToken);
    setChatIdInput(saved.chatId);
    setChatLabelInput(saved.chatLabel);
    setDetectedChats([]);
    setConfigFeedback(null);
    setConfigOpen(true);

    const st = await checkTelegramStatus();
    setStatusInfo(st);
  };

  const executeSendFormat = async (format) => {
    if (sendingFormat) return;
    setMenuOpen(false);
    setSendingFormat(format);

    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef?.current) {
        throw new Error('រកមិនឃើញក្រដាសឯកសារសម្រាប់ផ្ញើទេ');
      }

      // Check config quickly before expensive PDF render if neither local nor server env is set
      const saved = getSavedTelegramConfig();
      if (!saved.botToken || !saved.chatId) {
        const st = await checkTelegramStatus();
        setStatusInfo(st);
        if (!st.ready) {
          setSendingFormat(null);
          await openConfigModal(format);
          setConfigFeedback({
            kind: 'info',
            text: 'សូមភ្ជាប់ Telegram Bot Token និង Chat ID ១ ដងសិន ដើម្បីផ្ញើឯកសារដោយស្វ័យប្រវត្តិ។'
          });
          return;
        }
      }

      let built = null;
      if (format === 'pdf') {
        built = await buildA4SheetPdfBlob(sheetRef.current, pdfFileName, orientation);
      } else if (format === 'word') {
        built = await buildA4SheetWordBlob(sheetRef.current, pdfFileName, orientation);
      } else if (format === 'excel') {
        built = await buildA4SheetExcelBlob(sheetRef.current, pdfFileName, orientation);
      }

      if (!built || !built.blob) {
        throw new Error('មិនអាចបង្កើតឯកសារបានទេ');
      }

      const formatLabel = format === 'pdf' ? 'PDF' : format === 'word' ? 'Word (.docx)' : 'Excel (.xlsx)';
      const cleanCaption = docTitle
        ? `📄 ${docTitle} (${formatLabel})\n🏛️ វត្តខេមវ័ន (បឹងស្នាយ)`
        : `📄 ${built.filename}\n🏛️ វត្តខេមវ័ន (បឹងស្នាយ)`;

      const res = await sendDocumentBlobToTelegram({
        blob: built.blob,
        filename: built.filename,
        mimeType: built.mimeType,
        caption: cleanCaption
      });

      const targetDesc = res.chatTitle ? ` → ${res.chatTitle}` : '';
      showToast('success', `✅ បានផ្ញើ ${built.filename} ទៅ Telegram${targetDesc} រួចរាល់!`);
    } catch (err) {
      if (
        err?.code === 'MISSING_CONFIG' ||
        err?.code === 'MISSING_TOKEN' ||
        err?.code === 'MISSING_CHAT_ID'
      ) {
        setSendingFormat(null);
        await openConfigModal(format);
        setConfigFeedback({
          kind: 'err',
          text: err.message
        });
        return;
      }
      showToast('error', `❌ ${err?.message || 'មិនអាចផ្ញើទៅ Telegram បានទេ'}`);
    } finally {
      setSendingFormat(null);
    }
  };

  const handleAutoDetectChats = async () => {
    const cleanToken = botTokenInput.trim();
    if (!cleanToken && !statusInfo?.hasServerToken) {
      setConfigFeedback({
        kind: 'err',
        text: 'សូមបញ្ចូល Bot Token (ពី @BotFather) ជាមុនសិន'
      });
      return;
    }

    setIsDetectingChats(true);
    setConfigFeedback(null);
    try {
      const chats = await detectTelegramChats(cleanToken);
      setDetectedChats(chats);
      if (chats.length === 0) {
        setConfigFeedback({
          kind: 'info',
          text: 'រកមិនទាន់ឃើញសារទេ — សូមចូល Telegram ផ្ញើពាក្យ /start ទៅ Bot ឬបន្ថែម Bot ចូល Group រួចចុច «🔍 ទាញ Chat ID» ម្តងទៀត!'
        });
      } else {
        // Auto-select if only 1 chat found and input is empty
        if (chats.length === 1 && !chatIdInput.trim()) {
          setChatIdInput(chats[0].id);
          setChatLabelInput(chats[0].label);
        }
        setConfigFeedback({
          kind: 'ok',
          text: `រកឃើញ ${chats.length} គណនី/Group — សូមចុចជ្រើសរើសខាងក្រោម!`
        });
      }
    } catch (err) {
      setConfigFeedback({
        kind: 'err',
        text: err?.message || 'មិនអាចទាញ Chat ID បានទេ'
      });
    } finally {
      setIsDetectingChats(false);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    const cleanToken = botTokenInput.trim();
    const cleanChatId = chatIdInput.trim();

    if (!cleanToken && !statusInfo?.serverConfigured) {
      setConfigFeedback({ kind: 'err', text: 'សូមបញ្ចូល Telegram Bot Token' });
      return;
    }
    if (!cleanChatId && !statusInfo?.serverConfigured) {
      setConfigFeedback({ kind: 'err', text: 'សូមបញ្ចូល Chat ID ឬចុច «🔍 ទាញ Chat ID»' });
      return;
    }

    // Verify token is valid before saving when token is entered
    if (cleanToken) {
      const verify = await checkTelegramStatus(cleanToken);
      if (!verify.ok) {
        setConfigFeedback({
          kind: 'err',
          text: verify.error || 'Bot Token មិនត្រឹមត្រូវទេ — សូមពិនិត្យឡើងវិញ'
        });
        return;
      }
      setStatusInfo({ ...verify, ready: Boolean(cleanChatId || verify.serverConfigured) });
    }

    saveTelegramConfig({
      botToken: cleanToken,
      chatId: cleanChatId,
      chatLabel: chatLabelInput.trim()
    });

    const formatToSend = pendingFormat;
    setPendingFormat(null);
    setConfigOpen(false);
    showToast('success', '✅ បានរក្សាទុកការភ្ជាប់ Telegram Bot រួចរាល់!');

    if (formatToSend) {
      window.setTimeout(() => {
        executeSendFormat(formatToSend);
      }, 120);
    }
  };

  const handleClearConfig = () => {
    clearSavedTelegramConfig();
    setBotTokenInput('');
    setChatIdInput('');
    setChatLabelInput('');
    setDetectedChats([]);
    setConfigFeedback({ kind: 'info', text: 'បានលុបការកំណត់ Telegram Bot ក្នុងឧបករណ៍នេះរួចរាល់។' });
    checkTelegramStatus().then(setStatusInfo);
  };

  const portalHost =
    (typeof document !== 'undefined' && document.getElementById('ocean-admin-app')) ||
    (typeof document !== 'undefined' ? document.body : null);

  const isBusy = Boolean(sendingFormat);
  const busyText =
    sendingFormat === 'pdf'
      ? '⏳ PDF...'
      : sendingFormat === 'word'
        ? '⏳ Word...'
        : sendingFormat === 'excel'
          ? '⏳ Excel...'
          : '✈️ Telegram';

  const savedCfg = getSavedTelegramConfig();
  const isConnected = Boolean(
    statusInfo?.ready || (savedCfg.botToken && savedCfg.chatId)
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`oa-btn-matte oa-btn-matte-telegram ${menuOpen ? 'oa-is-open' : ''}`}
        onClick={() => {
          if (isBusy) return;
          setMenuOpen((v) => !v);
        }}
        disabled={isBusy}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        title="ផ្ញើឯកសារនេះទៅ Telegram Bot (PDF / Word / Excel)"
      >
        {busyText}
        {!isBusy && <span className="oa-tg-caret" aria-hidden="true">▾</span>}
      </button>

      {/* Popover Menu to Choose File Format (PDF / Word / Excel) + Bot Settings */}
      {menuOpen &&
        portalHost &&
        createPortal(
          <div
            ref={menuRef}
            className="oa-tg-popover oa-no-print"
            role="menu"
            style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
          >
            <div className="oa-tg-popover-head">
              <span>✈️ ផ្ញើទៅ Telegram Bot</span>
              <span className={`oa-tg-status-pill ${isConnected ? 'oa-tg-ok' : 'oa-tg-warn'}`}>
                {isConnected ? '● ភ្ជាប់ហើយ' : '○ មិនទាន់ភ្ជាប់'}
              </span>
            </div>

            <button
              type="button"
              role="menuitem"
              className="oa-tg-menu-item"
              onClick={() => executeSendFormat('pdf')}
            >
              <span className="oa-tg-item-icon">📥</span>
              <span className="oa-tg-item-text">
                <strong>ផ្ញើជា PDF (.pdf)</strong>
                <small>ទម្រង់ដូចក្នុង App ១០០%</small>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="oa-tg-menu-item"
              onClick={() => executeSendFormat('word')}
            >
              <span className="oa-tg-item-icon">📝</span>
              <span className="oa-tg-item-text">
                <strong>ផ្ញើជា Word (.docx)</strong>
                <small>បើកកែអក្សរក្នុង Word</small>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="oa-tg-menu-item"
              onClick={() => executeSendFormat('excel')}
            >
              <span className="oa-tg-item-icon">📊</span>
              <span className="oa-tg-item-text">
                <strong>ផ្ញើជា Excel (.xlsx)</strong>
                <small>បើកគណនាក្នុង Excel</small>
              </span>
            </button>

            <div className="oa-tg-menu-divider" />

            <button
              type="button"
              role="menuitem"
              className="oa-tg-menu-item oa-tg-menu-settings"
              onClick={() => openConfigModal(null)}
            >
              <span className="oa-tg-item-icon">⚙️</span>
              <span className="oa-tg-item-text">
                <strong>កំណត់ Telegram Bot</strong>
                <small>
                  {statusInfo?.source === 'vercel_env'
                    ? `Vercel Server (${statusInfo.maskedChatId || 'Active'})`
                    : savedCfg.chatLabel || savedCfg.chatId || 'បញ្ចូល Token & Chat ID'}
                </small>
              </span>
            </button>
          </div>,
          portalHost
        )}

      {/* Telegram Bot Setup Modal (Token + Auto-Detect Chat ID + Vercel Env indicator) */}
      {configOpen &&
        portalHost &&
        createPortal(
          <div
            className="oa-tg-modal-backdrop oa-no-print"
            role="dialog"
            aria-modal="true"
            aria-label="កំណត់ Telegram Bot"
            onClick={() => {
              setConfigOpen(false);
              setPendingFormat(null);
            }}
          >
            <div
              className="oa-tg-modal-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="oa-tg-modal-header">
                <div>
                  <h3>✈️ កំណត់ Telegram Bot</h3>
                  <p>ភ្ជាប់តែ ១ ដង អាចផ្ញើ PDF / Word / Excel ពីគ្រប់ក្រដាសបានភ្លាមៗ</p>
                </div>
                <button
                  type="button"
                  className="oa-tg-modal-close"
                  onClick={() => {
                    setConfigOpen(false);
                    setPendingFormat(null);
                  }}
                  aria-label="បិទ"
                >
                  ✕
                </button>
              </div>

              {statusInfo?.serverConfigured && (
                <div className="oa-tg-banner-ok">
                  🟢 Server (Vercel) បានភ្ជាប់ Bot រួចហើយ
                  {statusInfo.botUsername ? ` (@${statusInfo.botUsername})` : ''}{' '}
                  {statusInfo.maskedChatId ? `• Chat: ${statusInfo.maskedChatId}` : ''}
                </div>
              )}

              <form onSubmit={handleSaveConfig} className="oa-tg-form">
                <label className="oa-tg-field">
                  <span>១. Telegram Bot Token (បានពី @BotFather)</span>
                  <div className="oa-tg-input-row">
                    <input
                      type={showToken ? 'text' : 'password'}
                      value={botTokenInput}
                      onChange={(e) => setBotTokenInput(e.target.value)}
                      placeholder={
                        statusInfo?.serverConfigured
                          ? 'ទុកទំនេរដើម្បីប្រើ Token លើ Vercel ឬវាយថ្មី...'
                          : 'ឧ. 1234567890:AAHxxxx...'
                      }
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      className="oa-tg-mini-btn"
                      onClick={() => setShowToken((v) => !v)}
                      title={showToken ? 'លាក់ Token' : 'បង្ហាញ Token'}
                    >
                      {showToken ? '🙈' : '👁️'}
                    </button>
                  </div>
                </label>

                <label className="oa-tg-field">
                  <span>២. Chat ID (គណនីបង ឬ Group វត្ត)</span>
                  <div className="oa-tg-input-row">
                    <input
                      type="text"
                      value={chatIdInput}
                      onChange={(e) => {
                        setChatIdInput(e.target.value);
                        setChatLabelInput('');
                      }}
                      placeholder="ឧ. 123456789 ឬ -1001234567890"
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      className="oa-tg-detect-btn"
                      onClick={handleAutoDetectChats}
                      disabled={isDetectingChats}
                    >
                      {isDetectingChats ? '⏳ កំពុងរក...' : '🔍 ទាញ Chat ID'}
                    </button>
                  </div>
                  <small className="oa-tg-help">
                    គន្លឹះ៖ ចូល Telegram ផ្ញើ <code>/start</code> ទៅ Bot (ឬបញ្ចូល Bot ក្នុង Group) រួចចុច «🔍 ទាញ Chat ID»។
                  </small>
                </label>

                {detectedChats.length > 0 && (
                  <div className="oa-tg-detected-list">
                    <div className="oa-tg-detected-title">ជ្រើសរើសគណនី ឬ Group ខាងក្រោម៖</div>
                    {detectedChats.map((c) => {
                      const active = chatIdInput.trim() === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={`oa-tg-chat-chip ${active ? 'oa-is-active' : ''}`}
                          onClick={() => {
                            setChatIdInput(c.id);
                            setChatLabelInput(c.label);
                          }}
                        >
                          <span>{c.type === 'private' ? '👤' : '👥'} {c.label}</span>
                          <code>{c.id}</code>
                        </button>
                      );
                    })}
                  </div>
                )}

                {configFeedback && (
                  <div className={`oa-tg-feedback oa-tg-fb-${configFeedback.kind}`}>
                    {configFeedback.text}
                  </div>
                )}

                <div className="oa-tg-modal-actions">
                  {(savedCfg.botToken || savedCfg.chatId) && (
                    <button
                      type="button"
                      className="oa-tg-clear-btn"
                      onClick={handleClearConfig}
                    >
                      🗑️ លុបចាស់
                    </button>
                  )}
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="oa-tg-cancel-btn"
                      onClick={() => {
                        setConfigOpen(false);
                        setPendingFormat(null);
                      }}
                    >
                      បិទ
                    </button>
                    <button type="submit" className="oa-tg-save-btn">
                      {pendingFormat ? '✓ រក្សាទុក & ផ្ញើភ្លាម' : '✓ រក្សាទុក'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>,
          portalHost
        )}

      {/* Floating Send Toast Notification */}
      {toast &&
        portalHost &&
        createPortal(
          <div className={`oa-tg-toast oa-tg-toast-${toast.kind} oa-no-print`} role="status">
            {toast.text}
          </div>,
          portalHost
        )}
    </>
  );
}
