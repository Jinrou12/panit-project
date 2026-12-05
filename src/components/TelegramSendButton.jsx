import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Send } from 'lucide-react';
import {
  buildA4SheetExcelBlob,
  buildA4SheetPdfBlob,
  buildA4SheetWordBlob
} from '../utils/pdfExporter';
import { flushInlineEditsAndWaitFrame } from '../utils/inlineEditGuard';
import {
  getSavedTelegramUserSession,
  logoutTelegramUser,
  pollTelegramUserLogin,
  sendDocumentBlobToTelegram,
  startTelegramUserLogin,
  subscribeTelegramUserSession
} from '../utils/telegramService';

/**
 * ✈️ Per-User Private Telegram Bot Document Sender (PC & Mobile)
 * - Every user logs in once with their OWN Telegram account (1-click Deep Link -> tap Start)
 * - Whoever requests a file (PDF / Word / Excel) receives it ONLY in their own private Telegram DM
 * - Supports instant Logout / Switch Account directly from the popover menu
 */
export default function TelegramSendButton({
  sheetRef,
  pdfFileName = 'ឯកសាររដ្ឋបាល-A4.pdf',
  docTitle = '',
  orientation = 'portrait',
  compactIcon = false
}) {
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const [userSession, setUserSession] = useState(() => getSavedTelegramUserSession());
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [sendingFormat, setSendingFormat] = useState(null); // 'pdf' | 'word' | 'excel' | null
  const [sendProgress, setSendProgress] = useState(null); // { pct, label, format, totalKb, startedAt, elapsedSec }
  const [toast, setToast] = useState(null); // { kind: 'success' | 'error', text: string }

  // 1-Click Telegram Login Modal State
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingFormat, setPendingFormat] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginChallenge, setLoginChallenge] = useState(null);
  const [loginError, setLoginError] = useState('');
  const [isCheckingNow, setIsCheckingNow] = useState(false);

  const showToast = (kind, text) => {
    setToast({ kind, text, ts: Date.now() });
  };

  // Keep all mounted A4 sheets synced when user logs in or logs out
  useEffect(() => subscribeTelegramUserSession(setUserSession), []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 4400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Live 0.1s elapsed clock ONLY while actively sending (for clear honest feedback)
  useEffect(() => {
    if (!sendingFormat) return undefined;
    const iv = window.setInterval(() => {
      setSendProgress((prev) =>
        prev
          ? {
              ...prev,
              elapsedSec: Number(((Date.now() - prev.startedAt) / 1000).toFixed(1))
            }
          : prev
      );
    }, 200);
    return () => window.clearInterval(iv);
  }, [sendingFormat]);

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
      const menuW = 262;
      const left = Math.max(10, Math.min(window.innerWidth - menuW - 10, rect.right - menuW));
      const top = Math.min(window.innerHeight - 250, rect.bottom + 6);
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

  const beginLoginChallenge = async () => {
    setLoginLoading(true);
    setLoginError('');
    setLoginChallenge(null);
    try {
      const challenge = await startTelegramUserLogin();
      setLoginChallenge(challenge);
    } catch (err) {
      setLoginError(err?.message || 'មិនអាចបង្កើតតំណភ្ជាប់ Telegram Login បានទេ');
    } finally {
      setLoginLoading(false);
    }
  };

  const openLoginModal = (queuedFormat = null) => {
    setMenuOpen(false);
    setPendingFormat(queuedFormat);
    setLoginOpen(true);
    beginLoginChallenge();
  };

  const executeSendFormat = async (format) => {
    if (sendingFormat) return;
    setMenuOpen(false);

    // Require per-user Telegram Login BEFORE generating & sending file
    const currentSession = getSavedTelegramUserSession();
    if (!currentSession || !currentSession.user?.chatId) {
      openLoginModal(format);
      return;
    }

    setSendingFormat(format);
    const startedAt = Date.now();
    const formatShort = format === 'pdf' ? 'PDF' : format === 'word' ? 'Word' : 'Excel';
    setSendProgress({
      pct: 3,
      label: `កំពុងត្រៀមបង្កើតឯកសារ ${formatShort}...`,
      format,
      totalKb: null,
      startedAt,
      elapsedSec: 0
    });

    const pushProgress = ({ pct, label, totalKb }) => {
      setSendProgress((prev) => {
        if (!prev) return prev;
        const safePct = Math.max(prev.pct, Math.min(100, Math.round(Number(pct) || prev.pct)));
        return {
          ...prev,
          pct: safePct,
          label: label || prev.label,
          totalKb: totalKb ?? prev.totalKb,
          elapsedSec: Number(((Date.now() - prev.startedAt) / 1000).toFixed(1))
        };
      });
    };

    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef?.current) {
        throw new Error('រកមិនឃើញក្រដាសឯកសារសម្រាប់ផ្ញើទេ');
      }

      let built = null;
      if (format === 'pdf') {
        built = await buildA4SheetPdfBlob(sheetRef.current, pdfFileName, orientation, pushProgress);
      } else if (format === 'word') {
        built = await buildA4SheetWordBlob(
          sheetRef.current,
          pdfFileName,
          orientation,
          pushProgress,
          [4, 34]
        );
      } else if (format === 'excel') {
        built = await buildA4SheetExcelBlob(
          sheetRef.current,
          pdfFileName,
          orientation,
          pushProgress,
          [4, 34]
        );
      }

      if (!built || !built.blob) {
        throw new Error('មិនអាចបង្កើតឯកសារបានទេ');
      }

      const fileKb = Math.max(1, Math.round(built.blob.size / 1024));
      pushProgress({
        pct: 35,
        label: `បង្កើត ${formatShort} រួចរាល់ (${fileKb} KB)`,
        totalKb: fileKb
      });

      const formatLabel =
        format === 'pdf' ? 'PDF' : format === 'word' ? 'Word (.docx)' : 'Excel (.xlsx)';
      const cleanCaption = docTitle
        ? `📄 ${docTitle} (${formatLabel})\n🏛️ វត្តខេមវ័ន (បឹងស្នាយ)`
        : `📄 ${built.filename}\n🏛️ វត្តខេមវ័ន (បឹងស្នាយ)`;

      const res = await sendDocumentBlobToTelegram({
        blob: built.blob,
        filename: built.filename,
        mimeType: built.mimeType,
        caption: cleanCaption,
        onProgress: pushProgress
      });

      pushProgress({ pct: 100, label: 'ផ្ញើចូល Telegram ជោគជ័យ ១០០%!' });
      const totalSec = ((Date.now() - startedAt) / 1000).toFixed(1);
      const who = res.recipientName ? ` → ${res.recipientName}` : '';
      showToast('success', `✅ បានផ្ញើ ${built.filename}${who} (${totalSec}s)!`);
    } catch (err) {
      if (err?.code === 'LOGIN_REQUIRED') {
        setSendingFormat(null);
        setSendProgress(null);
        openLoginModal(format);
        return;
      }
      showToast('error', `❌ ${err?.message || 'មិនអាចផ្ញើទៅ Telegram បានទេ'}`);
    } finally {
      setSendingFormat(null);
      setSendProgress(null);
    }
  };

  // Keep a stable ref to executeSendFormat for auto-send right after login completes
  const executeSendRef = useRef(executeSendFormat);
  executeSendRef.current = executeSendFormat;
  const pendingFormatRef = useRef(pendingFormat);
  pendingFormatRef.current = pendingFormat;

  const checkLoginOnce = async (manual = false) => {
    if (!loginChallenge) return false;
    if (manual) setIsCheckingNow(true);
    try {
      const res = await pollTelegramUserLogin(loginChallenge);
      if (res?.authenticated && res.session) {
        const queued = pendingFormatRef.current;
        setLoginOpen(false);
        setLoginChallenge(null);
        setPendingFormat(null);
        setUserSession(res.session);
        showToast(
          'success',
          `✅ បានចូលគណនី Telegram (${res.session.user.name}) ដោយជោគជ័យ!`
        );
        if (queued) {
          window.setTimeout(() => {
            executeSendRef.current(queued);
          }, 180);
        }
        return true;
      }
      if (manual) {
        setLoginError(
          'មិនទាន់ឃើញអ្នកចុច Start ទេ — សូមចុចប៊ូតុង «✈️ បើក Telegram» រួចចុច Start ក្នុង Telegram សិន!'
        );
      }
      return false;
    } catch (err) {
      if (err?.code === 'TICKET_EXPIRED') {
        setLoginError('កូដភ្ជាប់ផុតកំណត់ — សូមចុច «🔄 បង្កើតតំណថ្មី»');
      } else if (manual) {
        setLoginError(err?.message || 'មិនអាចផ្ទៀងផ្ទាត់បានទេ');
      }
      return false;
    } finally {
      if (manual) setIsCheckingNow(false);
    }
  };

  // Automatic 2.2-second polling while Login Modal is open with an active challenge
  useEffect(() => {
    if (!loginOpen || !loginChallenge) return undefined;
    let active = true;
    const poll = async () => {
      if (!active) return;
      const done = await checkLoginOnce(false);
      if (done) active = false;
    };
    const timer = window.setInterval(poll, 2200);
    // Also check immediately when the user switches back from Telegram app to the browser tab!
    const onFocus = () => poll();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loginOpen, loginChallenge]);

  const handleLogout = () => {
    setMenuOpen(false);
    logoutTelegramUser();
    setUserSession(null);
    showToast('success', '🚪 បានចាកចេញពីគណនី Telegram រួចរាល់ — អ្នកអាចភ្ជាប់គណនីផ្សេងបាន។');
  };

  const portalHost =
    (typeof document !== 'undefined' && document.getElementById('ocean-admin-app')) ||
    (typeof document !== 'undefined' ? document.body : null);

  const isBusy = Boolean(sendingFormat);
  const livePct = sendProgress ? sendProgress.pct : 0;
  const busyText = isBusy ? `⏳ ${livePct}%` : '✈️ Telegram';

  const isLoggedIn = Boolean(userSession?.user?.chatId);
  const userDisplayName = userSession?.user?.name || userSession?.user?.username || '';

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
        title={
          isLoggedIn
            ? `ផ្ញើឯកសារចូល Telegram របស់ ${userDisplayName}`
            : 'ចូលគណនី Telegram ដើម្បីផ្ញើឯកសារចូល Telegram អ្នកផ្ទាល់'
        }
      >
        {isBusy ? (
          busyText
        ) : compactIcon ? (
          <>
            <Send size={14} strokeWidth={2.2} className="oa-tg-vec-icon" aria-hidden="true" />
            <span>Telegram</span>
          </>
        ) : (
          busyText
        )}
        {!isBusy && (
          <span className="oa-tg-caret" aria-hidden="true">
            ▾
          </span>
        )}
      </button>

      {/* Popover Menu: Choose PDF / Word / Excel + Per-User Telegram Account Status */}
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
              <span className="oa-tg-user-title" title={userDisplayName}>
                {isLoggedIn ? `👤 ${userDisplayName}` : '🔐 Telegram ឯកជន'}
              </span>
              <span className={`oa-tg-status-pill ${isLoggedIn ? 'oa-tg-ok' : 'oa-tg-warn'}`}>
                {isLoggedIn ? '● បានចូល' : '○ មិនទាន់ Login'}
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
                <small>
                  {isLoggedIn ? 'ផ្ញើចូល Telegram អ្នកផ្ទាល់' : 'ត្រូវ Login មុនផ្ញើ'}
                </small>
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
                <small>
                  {isLoggedIn ? 'ផ្ញើចូល Telegram អ្នកផ្ទាល់' : 'ត្រូវ Login មុនផ្ញើ'}
                </small>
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
                <small>
                  {isLoggedIn ? 'ផ្ញើចូល Telegram អ្នកផ្ទាល់' : 'ត្រូវ Login មុនផ្ញើ'}
                </small>
              </span>
            </button>

            <div className="oa-tg-menu-divider" />

            {isLoggedIn ? (
              <button
                type="button"
                role="menuitem"
                className="oa-tg-menu-item oa-tg-menu-logout"
                onClick={handleLogout}
              >
                <span className="oa-tg-item-icon">🚪</span>
                <span className="oa-tg-item-text">
                  <strong>ចាកចេញ / ប្ដូរគណនី</strong>
                  <small>បិទការភ្ជាប់គណនី {userDisplayName}</small>
                </span>
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                className="oa-tg-menu-item oa-tg-menu-login"
                onClick={() => openLoginModal(null)}
              >
                <span className="oa-tg-item-icon">🔐</span>
                <span className="oa-tg-item-text">
                  <strong>ចូលគណនី Telegram (Login)</strong>
                  <small>ភ្ជាប់ ១ ដង ទទួលឯកសារឯកជន</small>
                </span>
              </button>
            )}
          </div>,
          portalHost
        )}

      {/* 1-Click Private Telegram Login Modal */}
      {loginOpen &&
        portalHost &&
        createPortal(
          <div
            className="oa-tg-modal-backdrop oa-no-print"
            role="dialog"
            aria-modal="true"
            aria-label="ចូលគណនី Telegram"
            onClick={() => {
              setLoginOpen(false);
              setPendingFormat(null);
            }}
          >
            <div className="oa-tg-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="oa-tg-modal-header">
                <div>
                  <h3>🔐 ចូលគណនី Telegram របស់អ្នក</h3>
                  <p>នរណាអ្នកស្នើ ឯកសារនឹងផ្ញើចូលតែ Telegram អ្នកនោះ (ឯកជន ១០០%)</p>
                </div>
                <button
                  type="button"
                  className="oa-tg-modal-close"
                  onClick={() => {
                    setLoginOpen(false);
                    setPendingFormat(null);
                  }}
                  aria-label="បិទ"
                >
                  ✕
                </button>
              </div>

              <div className="oa-tg-login-steps">
                <div className="oa-tg-step-row">
                  <span className="oa-tg-step-num">១</span>
                  <span>
                    ចុចប៊ូតុងពណ៌ខៀវខាងក្រោម ដើម្បីបើក Telegram Bot{' '}
                    <strong>
                      @{loginChallenge?.botUsername || 'Phanitfinance_bot'}
                    </strong>
                  </span>
                </div>
                <div className="oa-tg-step-row">
                  <span className="oa-tg-step-num">២</span>
                  <span>
                    ចុចពាក្យ <strong>Start</strong> ក្នុង Telegram — App នឹងចូលគណនីរបស់អ្នក
                    {pendingFormat ? ' និងផ្ញើឯកសារជូនភ្លាមៗដោយស្វ័យប្រវត្តិ!' : ' ដោយស្វ័យប្រវត្តិ!'}
                  </span>
                </div>
              </div>

              {loginLoading ? (
                <div className="oa-tg-poll-bar">⏳ កំពុងបង្កើតតំណភ្ជាប់ Telegram ឯកជន...</div>
              ) : loginChallenge ? (
                <>
                  <a
                    href={loginChallenge.deepLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="oa-tg-deeplink-btn"
                  >
                    ✈️ បើក Telegram ដើម្បី Login (@{loginChallenge.botUsername})
                  </a>

                  <div className="oa-tg-poll-bar">
                    <span>⏳ កំពុងរង់ចាំអ្នកចុច Start ក្នុង Telegram...</span>
                    <button
                      type="button"
                      className="oa-tg-check-btn"
                      onClick={() => checkLoginOnce(true)}
                      disabled={isCheckingNow}
                    >
                      {isCheckingNow ? '⏳...' : '🔄 ពិនិត្យឥឡូវ'}
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  className="oa-tg-deeplink-btn"
                  onClick={beginLoginChallenge}
                >
                  🔄 បង្កើតតំណភ្ជាប់ Login ម្ដងទៀត
                </button>
              )}

              {loginError && (
                <div className="oa-tg-feedback oa-tg-fb-err" style={{ marginTop: '10px' }}>
                  {loginError}
                </div>
              )}

              <div className="oa-tg-modal-actions" style={{ marginTop: '14px' }}>
                {loginChallenge && (
                  <button
                    type="button"
                    className="oa-tg-cancel-btn"
                    onClick={beginLoginChallenge}
                  >
                    🔄 តំណថ្មី
                  </button>
                )}
                <button
                  type="button"
                  className="oa-tg-cancel-btn"
                  style={{ marginLeft: 'auto' }}
                  onClick={() => {
                    setLoginOpen(false);
                    setPendingFormat(null);
                  }}
                >
                  បិទ
                </button>
              </div>
            </div>
          </div>,
          portalHost
        )}

      {/* Real-Time Telegram Upload Progress Card (0% -> 100%, PC & Mobile /mp) */}
      {sendProgress &&
        portalHost &&
        createPortal(
          <div
            className="oa-tg-progress-card oa-no-print"
            role="status"
            aria-live="polite"
            aria-label={`កំពុងផ្ញើចូល Telegram ${sendProgress.pct}%`}
          >
            <div className="oa-tg-progress-top">
              <span className="oa-tg-progress-title">
                <Send size={14} strokeWidth={2.4} className="oa-tg-progress-icon" aria-hidden="true" />
                <span>
                  កំពុងផ្ញើ{' '}
                  {sendProgress.format === 'pdf'
                    ? 'PDF'
                    : sendProgress.format === 'word'
                      ? 'Word'
                      : 'Excel'}{' '}
                  ចូល Telegram
                </span>
              </span>
              <span className="oa-tg-progress-pct">{sendProgress.pct}%</span>
            </div>

            <div className="oa-tg-progress-track" aria-hidden="true">
              <div
                className="oa-tg-progress-fill"
                style={{ width: `${Math.max(3, Math.min(100, sendProgress.pct))}%` }}
              />
            </div>

            <div className="oa-tg-progress-meta">
              <span className="oa-tg-progress-stage">{sendProgress.label}</span>
              <span className="oa-tg-progress-time">{sendProgress.elapsedSec.toFixed(1)}s</span>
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
