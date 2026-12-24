import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Download,
  FilePlus2,
  FileText,
  KeyRound,
  Lock,
  LockOpen,
  Moon,
  Plus,
  Redo2,
  ScanLine,
  Shield,
  Sun,
  Undo2,
  UserCheck,
  Wallet,
  X
} from 'lucide-react';
import { INITIAL_APP_STATE } from './data/initialData';
import BudgetViews from './components/BudgetViews';
import AdminLetterViews from './components/AdminLetterViews';
import CeremonyViews from './components/CeremonyViews';
import { CeremonyEditorModal } from './components/CeremonyMenuDropdown';
import OverallStatisticsView from './components/OverallStatisticsView';
import YearPortalView from './components/YearPortalView';
import LotusIcon from './components/LotusIcon';
import { AccountTeamModal, LoginModal } from './components/AuthTeamModals';
import { AuthRoleContext } from './utils/AuthRoleContext';
import {
  clearAuthSession,
  fetchCloudState,
  getRoleCapabilities,
  getSavedAuthSession,
  pushCloudState,
  sendVisitorBeacon,
  verifyAuthSession
} from './utils/authSyncService';

/** Crisp hand-writing pen icon for Mobile letter form editor (រូបដៃកំពុងសរសេរ) */
function WritingHandIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12.5 20.5h8" />
      <path d="M16.8 3.6a2.1 2.1 0 0 1 3 3l-8.9 8.9-4.1 1.1 1.1-4.1 8.9-8.9Z" />
      <path d="M14.7 5.7 17.7 8.7" />
      <path d="M4.2 19.6c1.2-.9 2.4-1.3 3.7-1.1 1.1.2 1.8.8 2.8.8" />
    </svg>
  );
}
import { toKhmerDigits } from './utils/khmerUtils';
import {
  applyCurrentCalendarMonthOnEntry,
  cascadeCrossYearOpeningBalances,
  createCustomCeremonyRecord,
  createYearBundle,
  ensureMultiYearState,
  getActiveYearAppState,
  getSeasonalCeremonyId,
  getVisibleCeremonyIds,
  reconcileMonthCascadeAfterMutation,
  resolveCurrentCalendarMonthKey,
  snapshotMonthsBalances
} from './utils/yearDataManager';
import { flushAllInlineEdits } from './utils/inlineEditGuard';

const OLD_DEMO_STORAGE_KEY = 'phanit_ocean_admin_budget_v1';
const OLD_CLEAN_STORAGE_KEY = 'phanit_ocean_admin_budget_clean_v2';
const STORAGE_KEY = 'phanit_wat_khemavan_real_v3';
const SYNC_CURSOR_KEY = 'phanit_wat_khemavan_sync_cursor_v1';
const THEME_STORAGE_KEY = 'phanit_ocean_theme_mode_v1';

function readSavedSyncCursor() {
  try {
    if (!localStorage.getItem(STORAGE_KEY)) return '';
    return String(localStorage.getItem(SYNC_CURSOR_KEY) || '').trim();
  } catch {
    return '';
  }
}

function saveSyncCursor(isoTs) {
  try {
    const clean = String(isoTs || '').trim();
    if (clean) {
      localStorage.setItem(SYNC_CURSOR_KEY, clean);
    } else {
      localStorage.removeItem(SYNC_CURSOR_KEY);
    }
  } catch {
    // ignore storage restriction
  }
}

// Clean, concise 5-tab top navigation bar (ចំណូល-ចំណាយ | ពិធីបុណ្យ | ស្កេន | លិខិតរដ្ឋបាល | ស្ថិតិរួម)
const CLEAN_NAV_SECTIONS = [
  {
    id: 'budget_home',
    label: 'ចំណូល-ចំណាយ',
    icon: '💰',
    subTabs: []
  },
  {
    id: 'ceremonies',
    label: 'ពិធីបុណ្យ',
    icon: <LotusIcon size={16} />,
    subTabs: []
  },
  {
    id: 'quick_scan',
    label: 'ស្កេន',
    icon: '📇',
    isAction: true,
    subTabs: []
  },
  {
    id: 'admin_letters',
    label: 'លិខិតរដ្ឋបាល',
    icon: '📜',
    subTabs: [
      { id: 'transfer_authority', label: 'ផ្ទេរសិទ្ធិ', icon: '🤝' },
      { id: 'general_request', label: 'ស្នើសុំធ្វើចេតិយ', icon: '📩' },
      { id: 'monk_disrobe', label: 'លាចាកសិក្ខាបទ', icon: '🙏' }
    ]
  },
  {
    id: 'statistics',
    label: 'ស្ថិតិរួម',
    icon: '📊',
    subTabs: []
  }
];

// Mobile Bottom Navigation Bar (5 clean icon tabs, center slot is Smart Context-Aware — Mobile /m only)
const MOBILE_BOTTOM_TABS = [
  { id: 'budget_home', label: 'ថវិកា', icon: <Wallet size={20} strokeWidth={2.1} /> },
  { id: 'ceremonies', label: 'ពិធីបុណ្យ', icon: <LotusIcon size={21} /> },
  {
    id: 'smart_center',
    label: 'ស្កេន',
    isHero: true,
    icon: <ScanLine size={22} strokeWidth={2.3} />
  },
  { id: 'admin_letters', label: 'លិខិត', icon: <FileText size={20} strokeWidth={2.1} /> },
  { id: 'statistics', label: 'ស្ថិតិ', icon: <BarChart3 size={20} strokeWidth={2.1} /> }
];

export default function App() {
  const [activeMainSection, setActiveMainSection] = useState('budget_home');
  const [activeSubTab, setActiveSubTab] = useState('income_expense');

  // Clean UX toggles:
  // - showYearPortal opens chronological Year Archive cards when clicking the top-left Logo
  const [showYearPortal, setShowYearPortal] = useState(false);
  const [showQuickCapture, setShowQuickCapture] = useState(false);
  const [ceremonyModalState, setCeremonyModalState] = useState(null); // null | { mode: 'create' } | { mode: 'edit', ceremony }

  // 4-Tier RBAC Authentication State (Stealth Owner | Admin #1/#2 | Assistant | Viewer)
  const [authUser, setAuthUser] = useState(() => getSavedAuthSession()?.user || null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [accountModalState, setAccountModalState] = useState({ open: false, tab: 'account' });
  const [cloudSyncStatus, setCloudSyncStatus] = useState('');
  const authUserRef = useRef(authUser);
  authUserRef.current = authUser;
  const cloudSyncTimerRef = useRef(null);
  const lastRemoteUpdatedAtRef = useRef(readSavedSyncCursor());
  const lastPollCheckAtRef = useRef(0);

  const rememberRemoteSyncCursor = (isoTs) => {
    const clean = String(isoTs || '').trim();
    if (!clean) return;
    lastRemoteUpdatedAtRef.current = clean;
    saveSyncCursor(clean);
  };

  const capabilities = useMemo(() => getRoleCapabilities(authUser), [authUser]);
  const authContextValue = useMemo(
    () => ({ authUser, capabilities }),
    [authUser, capabilities]
  );

  // Reactive viewport breakpoint (PC: Double-Click inline edit | Mobile: Tap inline edit)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 1080 : false
  );

  // PWA 1-Icon Install State (auto-hides once installed & opened as standalone App)
  const [deferredPwaPrompt, setDeferredPwaPrompt] = useState(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(
      window.matchMedia?.('(display-mode: standalone)').matches ||
        window.navigator?.standalone === true
    );
  });
  const [showPwaHint, setShowPwaHint] = useState(false);

  const isIosDevice = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPwaPrompt(e);
    };
    const onAppInstalled = () => {
      setDeferredPwaPrompt(null);
      setIsPwaInstalled(true);
      setShowPwaHint(false);
    };
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayModeChange = (ev) => {
      if (ev.matches) {
        setIsPwaInstalled(true);
        setShowPwaHint(false);
      }
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    mq?.addEventListener?.('change', onDisplayModeChange);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      mq?.removeEventListener?.('change', onDisplayModeChange);
    };
  }, []);

  const handlePwaInstallClick = async () => {
    if (deferredPwaPrompt) {
      try {
        deferredPwaPrompt.prompt();
        const choice = await deferredPwaPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setDeferredPwaPrompt(null);
          setShowPwaHint(false);
        }
      } catch {
        setShowPwaHint((v) => !v);
      }
      return;
    }
    setShowPwaHint((v) => !v);
  };

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 1080);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const [themeMode, setThemeMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    } catch {
      return 'light';
    }
  });

  const isHydratedRef = useRef(false);
  const isRemoteUpdateRef = useRef(false);
  const hasUserChangedViewRef = useRef(false);
  const mobileCenterActionRef = useRef(null);
  const backupToastTimerRef = useRef(null);

  const [storageAlert, setStorageAlert] = useState(null); // null | { level: 'warning' | 'error', sizeKb, message }
  const [storageSizeKb, setStorageSizeKb] = useState(0);
  const [backupToast, setBackupToast] = useState(null); // null | { type: 'success' | 'error', message }

  const showBackupToast = (type, message) => {
    setBackupToast({ type, message });
    if (backupToastTimerRef.current) {
      window.clearTimeout(backupToastTimerRef.current);
    }
    backupToastTimerRef.current = window.setTimeout(() => {
      setBackupToast(null);
      backupToastTimerRef.current = null;
    }, 6500);
  };

  useEffect(() => {
    return () => {
      if (backupToastTimerRef.current) {
        window.clearTimeout(backupToastTimerRef.current);
      }
    };
  }, []);

  const persistAppStateSafely = (stateObj) => {
    try {
      const serialized = JSON.stringify(stateObj);
      const kb = Math.max(1, Math.round(serialized.length / 1024));
      setStorageSizeKb(kb);
      localStorage.setItem(STORAGE_KEY, serialized);
      if (serialized.length >= 3800000) {
        const mbLabel = (serialized.length / (1024 * 1024)).toFixed(2);
        setStorageAlert({
          level: 'warning',
          sizeKb: kb,
          message: `ទំហំទិន្នន័យជិតពេញដែនកំណត់ Browser (${mbLabel} MB / 5 MB) — សូមទាញយកឯកសារ Backup (.json) ទុកជាប្រចាំ!`
        });
      } else {
        setStorageAlert((prev) => (prev ? null : prev));
      }
      return true;
    } catch (err) {
      const isQuota =
        err?.name === 'QuotaExceededError' ||
        err?.code === 22 ||
        err?.code === 1014;
      setStorageAlert({
        level: 'error',
        sizeKb: storageSizeKb,
        message: isQuota
          ? '⚠️ អង្គចងចាំ Browser ពេញហើយ — ការកែប្រែចុងក្រោយមិនអាចរក្សាទុកស្វ័យប្រវត្តិបានទេ! សូមចុច «ទាញយក Backup (.json)» ភ្លាម!'
          : '⚠️ Browser កំពុងបិទការរក្សាទុកទិន្នន័យ (Private Mode ឬ Storage Blocked) — សូមទាញយក Backup (.json) ដើម្បីកុំឱ្យបាត់ទិន្នន័យ!'
      });
      return false;
    }
  };

  const localPurged2027V2Ref = useRef(false);
  const [appState, setAppState] = useState(() => {
    try {
      localStorage.removeItem(OLD_DEMO_STORAGE_KEY);
      localStorage.removeItem(OLD_CLEAN_STORAGE_KEY);
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.organization && (parsed.yearsArchive || parsed.incomeExpense?.monthsData)) {
          if (parsed.yearsArchive?.['2027'] && !parsed._purged2027TestArchiveV2) {
            localPurged2027V2Ref.current = true;
          }
          return applyCurrentCalendarMonthOnEntry(ensureMultiYearState(parsed));
        }
      }
    } catch {
      // fallback
    }
    return applyCurrentCalendarMonthOnEntry(ensureMultiYearState(INITIAL_APP_STATE));
  });

  const preserveLocalViewPosition = (remoteNormalized) => {
    const localCur = appStateRef.current;
    if (!localCur || !remoteNormalized?.yearsArchive) return remoteNormalized;
    const localYear = localCur.activeYear;
    if (!localYear || !remoteNormalized.yearsArchive[localYear]) return remoteNormalized;
    const localIe = localCur.yearsArchive?.[localYear]?.incomeExpense;
    const remoteBundle = remoteNormalized.yearsArchive[localYear];
    const remoteMonths = remoteBundle?.incomeExpense?.monthsData || {};
    const keepMonth =
      localIe?.activeMonthKey && remoteMonths[localIe.activeMonthKey]
        ? localIe.activeMonthKey
        : remoteBundle?.incomeExpense?.activeMonthKey;
    const keepSubMode = localIe?.viewSubMode || remoteBundle?.incomeExpense?.viewSubMode;
    return {
      ...remoteNormalized,
      activeYear: localYear,
      yearsArchive: {
        ...remoteNormalized.yearsArchive,
        [localYear]: {
          ...remoteBundle,
          incomeExpense: {
            ...remoteBundle.incomeExpense,
            activeMonthKey: keepMonth,
            viewSubMode: keepSubMode
          }
        }
      }
    };
  };

  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const appStateRef = useRef(appState);
  appStateRef.current = appState;

  const scheduleCloudPush = (nextState, summaryNote = '') => {
    const activeUser = authUserRef.current;
    if (!activeUser || !['owner', 'admin', 'assistant'].includes(activeUser.role)) return;
    if (cloudSyncTimerRef.current) {
      window.clearTimeout(cloudSyncTimerRef.current);
    }
    cloudSyncTimerRef.current = window.setTimeout(async () => {
      cloudSyncTimerRef.current = null;
      const res = await pushCloudState(nextState, summaryNote);
      if (res?.ok) {
        if (res.updatedAt) rememberRemoteSyncCursor(res.updatedAt);
        setCloudSyncStatus('☁️ Cloud Synced');
        if (res.mergedState && authUserRef.current?.role === 'assistant') {
          isRemoteUpdateRef.current = true;
          const norm = preserveLocalViewPosition(ensureMultiYearState(res.mergedState));
          appStateRef.current = norm;
          setAppState(norm);
          window.setTimeout(() => {
            isRemoteUpdateRef.current = false;
          }, 80);
        }
      }
    }, 900);
  };

  useEffect(() => {
    isHydratedRef.current = true;
    try {
      const len = JSON.stringify(appStateRef.current).length;
      setStorageSizeKb(Math.max(1, Math.round(len / 1024)));
    } catch {
      // ignore
    }

    // 1. Verify live session token & record anonymous visitor beacon
    let cancelled = false;
    (async () => {
      const authRes = await verifyAuthSession();
      if (!cancelled && !authRes.offline && !authRes.unavailable) {
        setAuthUser(authRes.authenticated ? authRes.user : null);
        if (authRes.storageMode === 'supabase') {
          setCloudSyncStatus('☁️ Supabase Cloud');
        } else if (authRes.storageMode === 'local_dev_file') {
          setCloudSyncStatus('💻 Local Test DB');
        }
      }

      // Send visitor beacon once per browser session (skip stealth owner's own browsing if logged in as owner)
      if (!cancelled && authRes?.user?.role !== 'owner') {
        sendVisitorBeacon(window.innerWidth <= 1080);
      }

      // 2. Pull authoritative Cloud state (Rule 17 Anti-Echo & Egress-Saving `?since=` cursor)
      const initialCursor = lastRemoteUpdatedAtRef.current;
      const syncRes = await fetchCloudState(initialCursor);
      if (cancelled || !syncRes?.ok) return;
      const canAutoPersistPurge =
        authRes?.authenticated && ['owner', 'admin'].includes(authRes.user?.role);

      if (syncRes.unchanged) {
        if (syncRes.updatedAt) rememberRemoteSyncCursor(syncRes.updatedAt);
        if (localPurged2027V2Ref.current && canAutoPersistPurge) {
          localPurged2027V2Ref.current = false;
          const cleanPayload = { ...appStateRef.current, updatedAt: new Date().toISOString() };
          appStateRef.current = cleanPayload;
          persistAppStateSafely(cleanPayload);
          const purgePush = await pushCloudState(cleanPayload, 'លុបទិន្នន័យតេស្ដឆ្នាំ ២០២៧');
          if (purgePush?.ok && purgePush.updatedAt) {
            rememberRemoteSyncCursor(purgePush.updatedAt);
          }
        }
      } else if (syncRes.snapshot?.state) {
        const remoteHadStale2027 =
          Boolean(syncRes.snapshot.state.yearsArchive?.['2027']) &&
          !syncRes.snapshot.state._purged2027TestArchiveV2;
        const remoteTs = Date.parse(syncRes.snapshot.updatedAt || syncRes.snapshot.state.updatedAt || '') || 0;
        const localTs = Date.parse(appStateRef.current?.updatedAt || '') || 0;
        rememberRemoteSyncCursor(syncRes.snapshot.updatedAt || '');
        if (remoteTs >= localTs || !appStateRef.current?.updatedAt) {
          isRemoteUpdateRef.current = true;
          const baseNormalized = ensureMultiYearState(syncRes.snapshot.state);
          const normalized = hasUserChangedViewRef.current
            ? preserveLocalViewPosition(baseNormalized)
            : applyCurrentCalendarMonthOnEntry(baseNormalized);
          appStateRef.current = normalized;
          persistAppStateSafely(normalized);
          setAppState(normalized);
          window.setTimeout(() => {
            isRemoteUpdateRef.current = false;
          }, 80);

          if (remoteHadStale2027 && canAutoPersistPurge) {
            const cleanPayload = { ...normalized, updatedAt: new Date().toISOString() };
            appStateRef.current = cleanPayload;
            persistAppStateSafely(cleanPayload);
            const purgePush = await pushCloudState(cleanPayload, 'លុបទិន្នន័យតេស្ដឆ្នាំ ២០២៧');
            if (purgePush?.ok && purgePush.updatedAt) {
              rememberRemoteSyncCursor(purgePush.updatedAt);
            }
          }
        }
      } else if (syncRes.cloudConfigured && canAutoPersistPurge) {
        // First-time Cloud DB initialization by Admin/Owner
        const initPush = await pushCloudState(appStateRef.current, 'ចាប់ផ្ដើមបង្ហោះទិន្នន័យដើមឡើង Cloud');
        if (initPush?.ok && initPush.updatedAt) {
          rememberRemoteSyncCursor(initPush.updatedAt);
        }
      }
    })();

    // 3. Egress-Saving background Cloud Sync check (~90 bytes `?since=` metadata every 60s + on tab focus)
    const runLightweightCloudCheck = async () => {
      if (document.visibilityState !== 'visible') return;
      if (cloudSyncTimerRef.current) return; // local push pending
      const nowMs = Date.now();
      if (nowMs - lastPollCheckAtRef.current < 15000) return;
      lastPollCheckAtRef.current = nowMs;

      const syncRes = await fetchCloudState(lastRemoteUpdatedAtRef.current);
      if (!syncRes?.ok) return;
      if (syncRes.unchanged) {
        if (syncRes.updatedAt) rememberRemoteSyncCursor(syncRes.updatedAt);
        return;
      }
      if (!syncRes.snapshot?.state) return;
      const remoteUpdatedAt = syncRes.snapshot.updatedAt || '';
      if (remoteUpdatedAt && remoteUpdatedAt !== lastRemoteUpdatedAtRef.current) {
        const remoteTs = Date.parse(remoteUpdatedAt) || 0;
        const localTs = Date.parse(appStateRef.current?.updatedAt || '') || 0;
        rememberRemoteSyncCursor(remoteUpdatedAt);
        if (remoteTs > localTs + 1500) {
          isRemoteUpdateRef.current = true;
          const normalized = preserveLocalViewPosition(ensureMultiYearState(syncRes.snapshot.state));
          appStateRef.current = normalized;
          persistAppStateSafely(normalized);
          setAppState(normalized);
          window.setTimeout(() => {
            isRemoteUpdateRef.current = false;
          }, 80);
        }
      }
    };

    const pollTimer = window.setInterval(runLightweightCloudCheck, 60000);
    const onVisibilitySync = () => {
      if (document.visibilityState === 'visible') {
        runLightweightCloudCheck();
      }
    };
    document.addEventListener('visibilitychange', onVisibilitySync);

    return () => {
      cancelled = true;
      window.clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', onVisibilitySync);
      if (cloudSyncTimerRef.current) {
        window.clearTimeout(cloudSyncTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current || isRemoteUpdateRef.current) return;
    persistAppStateSafely(appState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appState]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // ignore
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', themeMode === 'eyecare' ? '#09063d' : '#0d0a6e');
    }
  }, [themeMode]);

  /**
   * Rule 7: Single Central State Mutator Function (Global & Year-Scoped)
   * Updates appStateRef & localStorage synchronously so auto-save flushes before
   * tab/year switch or beforeunload/pagehide never lose in-progress partial edits.
   */
  const mutateAppState = (recipeFn, { skipCloudPush = false, summaryNote = '' } = {}) => {
    const prevState = appStateRef.current;
    const nextState = JSON.parse(JSON.stringify(prevState));
    recipeFn(nextState);
    nextState.updatedAt = new Date().toISOString();
    appStateRef.current = nextState;
    if (isHydratedRef.current && !isRemoteUpdateRef.current) {
      persistAppStateSafely(nextState);
      if (!skipCloudPush) {
        scheduleCloudPush(nextState, summaryNote);
      }
    }
    setUndoStack((prevUndo) => [...prevUndo.slice(-20), prevState]);
    setRedoStack([]);
    setAppState(nextState);
  };

  /**
   * Scoped mutator routed strictly through central mutateAppState so child views edit only
   * the currently active year without overwriting other years.
   */
  const mutateActiveYearState = (recipeFn) => {
    mutateAppState((draft) => {
      const yr = draft.activeYear || draft.yearsOrder[draft.yearsOrder.length - 1];
      const bundle = draft.yearsArchive[yr];
      if (!bundle) return;
      const prevMonthKey = bundle.incomeExpense?.activeMonthKey;
      const prevSubMode = bundle.incomeExpense?.viewSubMode;
      const prevMonthsSnap = snapshotMonthsBalances(bundle.incomeExpense?.monthsData);
      const yearDraft = {
        activeYear: yr,
        isHistoricalLocked: draft.isHistoricalLocked,
        organization: draft.organization,
        incomeExpense: bundle.incomeExpense,
        budgetRequest: bundle.budgetRequest,
        adminLetters: bundle.adminLetters,
        ceremonies: bundle.ceremonies
      };
      recipeFn(yearDraft);
      const didMonthCascade = reconcileMonthCascadeAfterMutation(
        prevMonthsSnap,
        yearDraft.incomeExpense,
        yr
      );
      if (
        yearDraft.incomeExpense?.activeMonthKey !== prevMonthKey ||
        yearDraft.incomeExpense?.viewSubMode !== prevSubMode
      ) {
        hasUserChangedViewRef.current = true;
      }
      draft.isHistoricalLocked = yearDraft.isHistoricalLocked;
      bundle.incomeExpense = yearDraft.incomeExpense;
      bundle.budgetRequest = yearDraft.budgetRequest;
      bundle.adminLetters = yearDraft.adminLetters;
      bundle.ceremonies = yearDraft.ceremonies;
      if (didMonthCascade && Number(yr) >= 2026) {
        cascadeCrossYearOpeningBalances(draft.yearsArchive, yr);
      }
    });
  };

  const activeYearState = useMemo(() => getActiveYearAppState(appState), [appState]);
  const activeYear = activeYearState.activeYear || '2026';

  const handleSelectYear = (yearStr, targetSection, targetSubTab) => {
    flushAllInlineEdits();
    hasUserChangedViewRef.current = true;
    const targetBundle = appStateRef.current.yearsArchive?.[yearStr];
    const realCurrentYear = String(new Date().getFullYear());
    mutateAppState(
      (draft) => {
        if (!draft.yearsArchive[yearStr]) return;
        draft.activeYear = yearStr;
        const latestYr = draft.yearsOrder[draft.yearsOrder.length - 1];
        // Rule 17: Auto-lock archived past years; auto-unlock latest active year
        draft.isHistoricalLocked = yearStr !== latestYr;
        if (yearStr === realCurrentYear && draft.yearsArchive[yearStr]?.incomeExpense?.monthsData) {
          draft.yearsArchive[yearStr].incomeExpense.activeMonthKey = resolveCurrentCalendarMonthKey(
            draft.yearsArchive[yearStr].incomeExpense.monthsData,
            yearStr,
            draft.yearsArchive[yearStr].incomeExpense.activeMonthKey
          );
        }
      },
      { skipCloudPush: true }
    );
    if (targetSection) {
      setActiveMainSection(targetSection);
      if (targetSubTab) {
        setActiveSubTab(targetSubTab);
      }
    } else if (activeMainSection === 'ceremonies') {
      const targetVisible = getVisibleCeremonyIds(targetBundle?.ceremonies);
      if (!targetVisible.includes(activeSubTab)) {
        setActiveSubTab(getSeasonalCeremonyId(targetBundle?.ceremonies) || '');
      }
    }
    setShowYearPortal(false);
  };

  const handleCreateYear = (newYearStr) => {
    if (!capabilities.canEditFullDocs) return;
    flushAllInlineEdits();
    mutateAppState((draft) => {
      if (draft.yearsArchive[newYearStr]) return;
      const precedingYears = (draft.yearsOrder || []).filter(
        (y) => Number(y) < Number(newYearStr)
      );
      const sourceYr =
        precedingYears[precedingYears.length - 1] ||
        draft.yearsOrder[draft.yearsOrder.length - 1];
      const templateBundle = draft.yearsArchive[sourceYr];
      draft.yearsArchive[newYearStr] = createYearBundle(newYearStr, templateBundle);
      draft.yearsOrder = [...new Set([...draft.yearsOrder, newYearStr])].sort(
        (a, b) => Number(a) - Number(b)
      );
      cascadeCrossYearOpeningBalances(draft.yearsArchive, '2026');
      draft.activeYear = newYearStr;
      const newestYr = draft.yearsOrder[draft.yearsOrder.length - 1];
      draft.isHistoricalLocked = newYearStr !== newestYr;
    });
    setActiveMainSection('budget_home');
    setActiveSubTab('income_expense');
    setShowYearPortal(false);
  };

  const handleDeleteYear = (targetYearStr) => {
    if (!capabilities.canEditFullDocs) return;
    const yr = String(targetYearStr || '').trim();
    if (!yr || Number(yr) < 2027) return;
    flushAllInlineEdits();
    mutateAppState(
      (draft) => {
        if (!draft.yearsArchive?.[yr]) return;
        const remaining = Object.keys(draft.yearsArchive).filter((k) => k !== yr);
        if (remaining.length === 0) return;
        delete draft.yearsArchive[yr];
        draft.yearsOrder = remaining.sort((a, b) => Number(a) - Number(b));
        const newestYr = draft.yearsOrder[draft.yearsOrder.length - 1];
        if (!draft.yearsArchive[draft.activeYear]) {
          draft.activeYear = newestYr;
        }
        draft.isHistoricalLocked = draft.activeYear !== newestYr;
        cascadeCrossYearOpeningBalances(draft.yearsArchive, '2026');
      },
      { summaryNote: `លុបទិន្នន័យឆ្នាំ ${toKhmerDigits(yr)}` }
    );
    showBackupToast(
      'success',
      `🗑️ បានលុបទិន្នន័យឆ្នាំ ${toKhmerDigits(yr)} រួចរាល់! (អាចចុច Undo ដើម្បីស្ដារវិញ)`
    );
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, appStateRef.current]);
    appStateRef.current = previous;
    setAppState(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, appStateRef.current]);
    appStateRef.current = next;
    setAppState(next);
  };

  const toggleHistoricalLock = () => {
    if (!capabilities.canEditFullDocs) return;
    flushAllInlineEdits();
    mutateAppState((draft) => {
      draft.isHistoricalLocked = !draft.isHistoricalLocked;
    });
  };

  const handleResetRealData = () => {
    if (!capabilities.canEditFullDocs) return;
    mutateAppState((draft) => {
      const fresh = ensureMultiYearState(INITIAL_APP_STATE);
      Object.keys(draft).forEach((k) => delete draft[k]);
      Object.assign(draft, fresh);
    }, { summaryNote: 'ស្ដារទិន្នន័យដើមឡើងវិញ' });
  };

  /**
   * Export full multi-year pagoda backup (.json) covering all years, ceremonies, budgets, and letters.
   */
  const handleExportBackupJson = () => {
    flushAllInlineEdits();
    try {
      const snap = appStateRef.current;
      const stamp = new Date().toISOString().slice(0, 10);
      const yearsCount = Array.isArray(snap?.yearsOrder) ? snap.yearsOrder.length : 1;
      const envelope = {
        backupFormat: 'wat-khemavan-backup-v1',
        exportedAt: new Date().toISOString(),
        activeYear: snap?.activeYear || '2026',
        yearsOrder: snap?.yearsOrder || [],
        data: snap
      };
      const blob = new Blob([JSON.stringify(envelope, null, 2)], {
        type: 'application/json;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wat-khemavan-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 2500);
      showBackupToast(
        'success',
        `✅ បានទាញយកឯកសារ Backup ពេញលេញ (${toKhmerDigits(yearsCount)} ឆ្នាំ) រួចរាល់!`
      );
    } catch {
      showBackupToast('error', '❌ មិនអាចបង្កើតឯកសារ Backup បានទេ — សូមសាកម្ដងទៀត');
    }
  };

  /**
   * Validate and restore a `.json` backup file cleanly via central mutateAppState (Rule 7 — Undo supported).
   */
  const handleImportBackupJson = async (file) => {
    if (!file) return false;
    flushAllInlineEdits();
    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const candidate =
        parsed && parsed.backupFormat === 'wat-khemavan-backup-v1' && parsed.data
          ? parsed.data
          : parsed;
      if (
        !candidate ||
        typeof candidate !== 'object' ||
        !candidate.organization ||
        (!candidate.yearsArchive && !candidate.incomeExpense?.monthsData)
      ) {
        showBackupToast(
          'error',
          '❌ ឯកសារនេះមិនមែនជា Backup ត្រឹមត្រូវរបស់ប្រព័ន្ធវត្តខេមវ័នទេ'
        );
        return false;
      }
      const normalized = ensureMultiYearState(candidate);
      mutateAppState((draft) => {
        Object.keys(draft).forEach((k) => delete draft[k]);
        Object.assign(draft, normalized);
      });
      const restoredCount = Array.isArray(normalized.yearsOrder)
        ? normalized.yearsOrder.length
        : 1;
      showBackupToast(
        'success',
        `✅ បានស្ដារទិន្នន័យពី Backup ជោគជ័យ (${toKhmerDigits(restoredCount)} ឆ្នាំ) — អាចចុច Undo បើចង់ត្រឡប់ក្រោយ!`
      );
      return true;
    } catch {
      showBackupToast('error', '❌ មិនអាចអានឯកសារ Backup បានទេ (ឯកសារខូច ឬមិនមែន JSON)');
      return false;
    }
  };

  const handleSelectMainSection = (sectionId) => {
    flushAllInlineEdits();
    if (sectionId === 'quick_scan') {
      if (!capabilities.canEditFullDocs || appStateRef.current.isHistoricalLocked) return;
      setShowYearPortal(false);
      setActiveMainSection('budget_home');
      setActiveSubTab('income_expense');
      setShowQuickCapture(true);
      return;
    }
    setShowQuickCapture(false);
    setShowYearPortal(false);
    setActiveMainSection(sectionId);
    if (sectionId === 'budget_home') {
      setActiveSubTab('income_expense');
      return;
    }
    if (sectionId === 'ceremonies') {
      const seasonalId = getSeasonalCeremonyId(activeYearState.ceremonies);
      setActiveSubTab(seasonalId || '');
      return;
    }
    const sec = CLEAN_NAV_SECTIONS.find((s) => s.id === sectionId);
    if (sec && sec.subTabs.length > 0) {
      setActiveSubTab(sec.subTabs[0].id);
    }
  };

  const handleSelectCeremonyFromMenu = (ceremonyId) => {
    flushAllInlineEdits();
    setShowQuickCapture(false);
    setShowYearPortal(false);
    setActiveMainSection('ceremonies');
    setActiveSubTab(ceremonyId || '');
  };

  const handleEnableBuiltinCeremony = (builtinId) => {
    if (!capabilities.canEditFullDocs || appState.isHistoricalLocked || !builtinId) return;
    mutateActiveYearState((draft) => {
      if (!Array.isArray(draft.ceremonies.enabledBuiltins)) {
        draft.ceremonies.enabledBuiltins = ['pchum_ben', 'cheng_meng', 'khmer_new_year', 'kathin'];
      }
      draft.ceremonies.enabledBuiltins = [
        builtinId,
        ...draft.ceremonies.enabledBuiltins.filter((id) => id !== builtinId)
      ];
      const prevOrder = Array.isArray(draft.ceremonies.ceremonyOrder)
        ? draft.ceremonies.ceremonyOrder
        : [];
      draft.ceremonies.ceremonyOrder = [
        builtinId,
        ...prevOrder.filter((id) => id !== builtinId)
      ];
    });
    setCeremonyModalState(null);
    setShowQuickCapture(false);
    setShowYearPortal(false);
    setActiveMainSection('ceremonies');
    setActiveSubTab(builtinId);
  };

  const handleSaveCeremonyModal = ({ id, title, icon, orientation }) => {
    if (!capabilities.canEditFullDocs || appState.isHistoricalLocked) return;
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) return;

    if (id) {
      mutateActiveYearState((draft) => {
        if (!Array.isArray(draft.ceremonies.customList)) return;
        const target = draft.ceremonies.customList.find((c) => c.id === id);
        if (!target) return;
        const hasBounPrefix = /^(?:ពិធី)?បុណ្យ/.test(cleanTitle);
        target.shortTitle = cleanTitle;
        target.name = hasBounPrefix ? cleanTitle : `បុណ្យ${cleanTitle}`;
        target.icon = icon || target.icon || '🪷';
        target.orientation = orientation === 'landscape' ? 'landscape' : 'portrait';
      });
      setCeremonyModalState(null);
      return;
    }

    const existingCount = Array.isArray(activeYearState.ceremonies?.customList)
      ? activeYearState.ceremonies.customList.length
      : 0;
    const newCeremony = createCustomCeremonyRecord({
      title: cleanTitle,
      icon,
      orientation,
      year: activeYear,
      existingCount
    });

    mutateActiveYearState((draft) => {
      if (!Array.isArray(draft.ceremonies.customList)) {
        draft.ceremonies.customList = [];
      }
      draft.ceremonies.customList.unshift(newCeremony);
      const prevOrder = Array.isArray(draft.ceremonies.ceremonyOrder)
        ? draft.ceremonies.ceremonyOrder
        : [];
      draft.ceremonies.ceremonyOrder = [
        newCeremony.id,
        ...prevOrder.filter((id) => id !== newCeremony.id)
      ];
    });

    setCeremonyModalState(null);
    setShowQuickCapture(false);
    setShowYearPortal(false);
    setActiveMainSection('ceremonies');
    setActiveSubTab(newCeremony.id);
  };

  const handleDeleteCeremony = (ceremonyId, isCustom = true) => {
    if (!capabilities.canEditFullDocs || appState.isHistoricalLocked || !ceremonyId) return;
    const remainingIds = getVisibleCeremonyIds(activeYearState.ceremonies).filter(
      (id) => id !== ceremonyId
    );
    mutateActiveYearState((draft) => {
      if (isCustom) {
        if (!Array.isArray(draft.ceremonies.customList)) return;
        draft.ceremonies.customList = draft.ceremonies.customList.filter((c) => c.id !== ceremonyId);
      } else if (Array.isArray(draft.ceremonies.enabledBuiltins)) {
        draft.ceremonies.enabledBuiltins = draft.ceremonies.enabledBuiltins.filter(
          (id) => id !== ceremonyId
        );
      }
      if (Array.isArray(draft.ceremonies.ceremonyOrder)) {
        draft.ceremonies.ceremonyOrder = draft.ceremonies.ceremonyOrder.filter(
          (id) => id !== ceremonyId
        );
      }
    });
    if (activeMainSection === 'ceremonies' && activeSubTab === ceremonyId) {
      setActiveSubTab(remainingIds[0] || '');
    }
  };

  const handleSelectSubTab = (sectionId, subTabId) => {
    flushAllInlineEdits();
    setShowYearPortal(false);
    setActiveMainSection(sectionId);
    setActiveSubTab(subTabId);
    if (
      sectionId === 'budget_home' &&
      subTabId === 'income_expense' &&
      activeYearState.incomeExpense?.viewSubMode &&
      activeYearState.incomeExpense.viewSubMode !== 'monthly_ledger'
    ) {
      mutateActiveYearState((draft) => {
        if (draft.incomeExpense) {
          draft.incomeExpense.viewSubMode = 'monthly_ledger';
        }
      });
    }
  };

  const handleJumpToMonth = (monthKey) => {
    flushAllInlineEdits();
    if (monthKey) {
      mutateActiveYearState((draft) => {
        if (draft.incomeExpense?.monthsData?.[monthKey]) {
          draft.incomeExpense.activeMonthKey = monthKey;
        }
        if (draft.incomeExpense) {
          draft.incomeExpense.viewSubMode = 'monthly_ledger';
        }
      });
    }
    setShowYearPortal(false);
    setActiveMainSection('budget_home');
    setActiveSubTab('income_expense');
  };

  const currentSection =
    CLEAN_NAV_SECTIONS.find((s) => s.id === activeMainSection) || CLEAN_NAV_SECTIONS[0];

  // Mobile-Only Smart Context-Aware Center Button Config (RBAC-Aware: Viewer -> Login; Assistant -> Ceremonies Donor Scan ONLY)
  const mobileSmartCenter = useMemo(() => {
    if (capabilities.isViewer) {
      return {
        kind: 'login',
        tone: 'scan',
        label: 'ចូលគណនី',
        icon: <KeyRound size={21} strokeWidth={2.3} />,
        title: 'ចូលគណនីគ្រប់គ្រង ដើម្បីប្រើមុខងារកែប្រែ'
      };
    }

    if (capabilities.isAssistant) {
      if (activeMainSection === 'ceremonies') {
        const cers = activeYearState.ceremonies || {};
        const visibleIds = getVisibleCeremonyIds(cers);
        const resolvedCerId = visibleIds.includes(activeSubTab) ? activeSubTab : visibleIds[0];
        if (resolvedCerId && !(resolvedCerId === 'kathin' && cers.kathin?.docMode === 'monk_requisites')) {
          return {
            kind: 'scan_donor',
            tone: 'scan',
            label: 'ស្កេន',
            icon: <ScanLine size={22} strokeWidth={2.3} />,
            title: 'បន្ថែម ឬស្កេនបញ្ជីឈ្មោះសប្បុរសជនក្នុងពិធីបុណ្យនេះ'
          };
        }
      }
      return {
        kind: 'assistant_locked',
        tone: 'scan',
        label: 'មើលតែប៉ុណ្ណោះ',
        icon: <Lock size={20} strokeWidth={2.2} />,
        title: 'ជំនួយការអាចបន្ថែម/កែបានតែឈ្មោះសប្បុរសជនក្នុងទំព័រ «ពិធីបុណ្យ» ប៉ុណ្ណោះ',
        disabled: true
      };
    }

    if (showYearPortal || activeMainSection === 'statistics') {
      return {
        kind: 'scan_budget',
        tone: 'scan',
        label: 'ស្កេនបុង',
        icon: <ScanLine size={22} strokeWidth={2.3} />,
        title: 'ស្កេនបុង, និយាយខ្មែរ, វាយកាត់ៗ ឬ Paste ពី Telegram'
      };
    }

    if (activeMainSection === 'budget_home') {
      const subMode = activeYearState.incomeExpense?.viewSubMode || 'monthly_ledger';
      if (subMode === 'monthly_ledger' || subMode === 'eom_bank') {
        return {
          kind: 'add_row',
          tone: 'add',
          label: 'បន្ថែម',
          icon: <Plus size={24} strokeWidth={2.6} />,
          title:
            subMode === 'eom_bank'
              ? 'បន្ថែមក្រឡោងថ្មីក្នុងតារាងដំណាច់ខែនេះ'
              : 'បន្ថែមក្រឡោងថ្មីក្នុងបញ្ជីខែនេះ'
        };
      }
      if (subMode === 'budget_request' || subMode === 'annual_2026') {
        return {
          kind: 'edit_letter_form',
          tone: 'edit',
          label: subMode === 'budget_request' ? 'កែលិខិត' : 'កែហត្ថលេខា',
          icon: <WritingHandIcon size={23} />,
          title:
            subMode === 'budget_request'
              ? 'កែខ្លឹមសារលិខិតស្នើសុំថវិកាជាទម្រង់ Form ងាយស្រួល'
              : 'កែកាលបរិច្ឆេទ និងហត្ថលេខាប្រចាំឆ្នាំ'
        };
      }
      return {
        kind: 'scan_budget',
        tone: 'scan',
        label: 'ស្កេនបុង',
        icon: <ScanLine size={22} strokeWidth={2.3} />,
        title: 'ស្កេនបុង, និយាយខ្មែរ, វាយកាត់ៗ ឬ Paste ពី Telegram'
      };
    }

    if (activeMainSection === 'ceremonies') {
      const cers = activeYearState.ceremonies || {};
      const visibleIds = getVisibleCeremonyIds(cers);
      if (visibleIds.length === 0) {
        return {
          kind: 'add_ceremony',
          tone: 'add',
          label: 'បន្ថែមបុណ្យ',
          icon: <Plus size={24} strokeWidth={2.6} />,
          title: 'បន្ថែមពិធីបុណ្យថ្មី'
        };
      }
      const resolvedCerId = visibleIds.includes(activeSubTab) ? activeSubTab : visibleIds[0];
      if (resolvedCerId === 'kathin' && cers.kathin?.docMode === 'monk_requisites') {
        return {
          kind: 'add_row',
          tone: 'add',
          label: 'បន្ថែម',
          icon: <Plus size={24} strokeWidth={2.6} />,
          title: 'បន្ថែមក្រឡោងបរិក្ខារព្រះសង្ឃថ្មី'
        };
      }
      return {
        kind: 'scan_donor',
        tone: 'scan',
        label: 'ស្កេន',
        icon: <ScanLine size={22} strokeWidth={2.3} />,
        title: 'ស្កេនបញ្ជីឈ្មោះសប្បុរសជនបន្ថែមចូលក្រដាសពិធីបុណ្យនេះផ្ទាល់'
      };
    }

    if (activeMainSection === 'admin_letters') {
      return {
        kind: 'add_paper',
        tone: 'paper',
        label: 'ក្រដាសថ្មី',
        icon: <FilePlus2 size={21} strokeWidth={2.2} />,
        title: 'បង្កើតសន្លឹកលិខិតថ្មីនៃប្រភេទលិខិតដែលកំពុងបើក'
      };
    }

    return {
      kind: 'scan_budget',
      tone: 'scan',
      label: 'ស្កេនបុង',
      icon: <ScanLine size={22} strokeWidth={2.3} />,
      title: 'ស្កេនបុង, និយាយខ្មែរ, វាយកាត់ៗ ឬ Paste ពី Telegram'
    };
  }, [showYearPortal, activeMainSection, activeSubTab, activeYearState, capabilities.isViewer, capabilities.isAssistant]);

  const handleMobileSmartCenterClick = () => {
    if (mobileSmartCenter.kind === 'login') {
      setShowLoginModal(true);
      return;
    }
    if (mobileSmartCenter.disabled || appStateRef.current.isHistoricalLocked) return;
    if (mobileSmartCenter.kind === 'scan_budget') {
      handleSelectMainSection('quick_scan');
      return;
    }
    if (mobileSmartCenter.kind === 'add_ceremony') {
      if (!capabilities.canEditFullDocs) return;
      flushAllInlineEdits();
      setCeremonyModalState({ mode: 'create' });
      return;
    }
    if (typeof mobileCenterActionRef.current === 'function') {
      mobileCenterActionRef.current();
    }
  };

  const handleLoginSuccess = async (userObj) => {
    setAuthUser(userObj);
    showBackupToast('success', `✅ សូមស្វាគមន៍ ${userObj.displayName}!`);
    // Sync latest Cloud DB right after login (uses lightweight `?since=` metadata check)
    const syncRes = await fetchCloudState(lastRemoteUpdatedAtRef.current);
    if (syncRes?.ok && syncRes.unchanged) {
      if (syncRes.updatedAt) rememberRemoteSyncCursor(syncRes.updatedAt);
    } else if (syncRes?.ok && syncRes.snapshot?.state) {
      rememberRemoteSyncCursor(syncRes.snapshot.updatedAt || '');
      const remoteTs = Date.parse(syncRes.snapshot.updatedAt || '') || 0;
      const localTs = Date.parse(appStateRef.current?.updatedAt || '') || 0;
      if (remoteTs > localTs) {
        isRemoteUpdateRef.current = true;
        const normalized = ensureMultiYearState(syncRes.snapshot.state);
        appStateRef.current = normalized;
        persistAppStateSafely(normalized);
        setAppState(normalized);
        window.setTimeout(() => {
          isRemoteUpdateRef.current = false;
        }, 80);
      }
    } else if (syncRes?.ok && syncRes.cloudConfigured && !syncRes.snapshot && ['owner', 'admin'].includes(userObj.role)) {
      const initPush = await pushCloudState(appStateRef.current, 'ចាប់ផ្ដើមទិន្នន័យឡើង Cloud');
      if (initPush?.ok && initPush.updatedAt) {
        rememberRemoteSyncCursor(initPush.updatedAt);
      }
    }
  };

  const handleLogout = () => {
    flushAllInlineEdits();
    clearAuthSession();
    setAuthUser(null);
    setShowQuickCapture(false);
    setCeremonyModalState(null);
    showBackupToast('success', '🚪 បានចាកចេញពីគណនី — ប្ដូរទៅរបៀបមើលធម្មតា (Read-Only)');
  };

  // Strict RBAC Effective States passed into views:
  // - Full-Doc views (Budget, Admin Letters, Statistics) are LOCKED for both Viewers & Assistants!
  // - CeremonyViews is LOCKED for Viewers, Donor-Only for Assistants, Full-Access for Admin/Owner!
  const fullDocsYearState = useMemo(
    () =>
      capabilities.canEditFullDocs
        ? activeYearState
        : { ...activeYearState, isHistoricalLocked: true },
    [activeYearState, capabilities.canEditFullDocs]
  );

  const ceremonyYearState = useMemo(
    () =>
      capabilities.canEditCeremonyDonors
        ? activeYearState
        : { ...activeYearState, isHistoricalLocked: true },
    [activeYearState, capabilities.canEditCeremonyDonors]
  );

  return (
    <AuthRoleContext.Provider value={authContextValue}>
    <div
      id="ocean-admin-app"
      className={`${themeMode === 'eyecare' ? 'oa-theme-eyecare' : 'oa-theme-light'} ${
        capabilities.isViewer ? 'oa-role-viewer' : capabilities.isAssistant ? 'oa-role-assistant' : ''
      }`}
    >
      {/* TIER 1: Clean Compact Top Bar (PC unchanged; Mobile uses sleek 1-row app bar) */}
      <header className={`oa-top-banner ${isMobile ? 'oa-m-top-banner' : ''}`}>
        <div className="oa-top-banner-inner">
          <button
            type="button"
            className={`oa-brand-trigger ${showYearPortal ? 'oa-brand-is-open' : ''}`}
            onClick={() => {
              flushAllInlineEdits();
              setShowYearPortal((v) => !v);
            }}
            title="ចុចលើឡូហ្គូ ដើម្បីមើល និងប្ដូរទិន្នន័យតាមឆ្នាំ"
          >
            <div className="oa-brand-logo" aria-hidden="true">
              <img
                src="/images/wat-khemavan-logo.png"
                alt="ឡូហ្គោវត្តខេមវ័ន (បឹងស្នាយ)"
                className="oa-brand-logo-img"
              />
            </div>
            {isMobile ? (
              <div className="oa-m-brand-text">
                <h1 className="oa-brand-title">វត្តខេមវ័ន</h1>
                <span className="oa-brand-year-pill">
                  {toKhmerDigits(activeYear)} {showYearPortal ? '▴' : '▾'}
                </span>
              </div>
            ) : (
              <div style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                  <h1 className="oa-brand-title">វត្តខេមវ័ន (បឹងស្នាយ)</h1>
                  <span className="oa-brand-year-pill">
                    ឆ្នាំ {toKhmerDigits(activeYear)} {showYearPortal ? '▴' : '▾'}
                  </span>
                </div>
                <p className="oa-brand-subtitle">ប្រព័ន្ធរដ្ឋបាល និងថវិកា • ចុចឡូហ្គូប្ដូរឆ្នាំ</p>
              </div>
            )}
          </button>

          {!isMobile && (
            <nav className="oa-main-nav" aria-label="ម៉ឺនុយមេ">
              {CLEAN_NAV_SECTIONS.filter(
                (sec) => sec.id !== 'quick_scan' || capabilities.canEditFullDocs
              ).map((sec) => {
                const isScanAction = sec.id === 'quick_scan';
                const isActive = !showYearPortal && (
                  isScanAction
                    ? showQuickCapture
                    : sec.id === activeMainSection && !(sec.id === 'budget_home' && showQuickCapture)
                );
                const isDisabled = isScanAction && appState.isHistoricalLocked;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    disabled={isDisabled}
                    className={`oa-main-tab-btn ${isScanAction ? 'oa-main-scan-btn' : ''} ${isActive ? 'oa-is-active' : ''}`}
                    onClick={() => handleSelectMainSection(sec.id)}
                    title={
                      isScanAction
                        ? isDisabled
                          ? 'ឆ្នាំចាស់ត្រូវបានចាក់សោ — ចុច 🔓 បើកសិទ្ធិកែ ដើម្បីស្កេន'
                          : 'ស្កេនបុង, និយាយខ្មែរ, វាយកាត់ៗ ឬ Paste ពី Telegram'
                        : sec.id === 'ceremonies'
                          ? 'ចុច ១ ដង ដើម្បីចូលពិធីបុណ្យតាមរដូវកាលដោយស្វ័យប្រវត្តិ'
                          : undefined
                    }
                  >
                    <span>{sec.icon}</span>
                    <span>{sec.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {isMobile ? (
            <div className="oa-m-header-actions">
              {capabilities.canEditFullDocs && !showYearPortal && undoStack.length > 0 && (
                <button
                  type="button"
                  className="oa-m-icon-btn"
                  onClick={handleUndo}
                  aria-label="ត្រឡប់ក្រោយ"
                  title="ត្រឡប់ក្រោយ (Undo)"
                >
                  <Undo2 size={16} strokeWidth={2.2} />
                </button>
              )}
              {capabilities.canEditFullDocs && !showYearPortal && redoStack.length > 0 && (
                <button
                  type="button"
                  className="oa-m-icon-btn"
                  onClick={handleRedo}
                  aria-label="ទៅមុខវិញ"
                  title="ទៅមុខវិញ (Redo)"
                >
                  <Redo2 size={16} strokeWidth={2.2} />
                </button>
              )}
              {!isPwaInstalled && (
                <button
                  type="button"
                  className={`oa-m-icon-btn oa-pwa-install-btn ${deferredPwaPrompt ? 'oa-pwa-ready' : ''}`}
                  onClick={handlePwaInstallClick}
                  aria-label="ដំឡើងជា App"
                  title="ដំឡើង App វត្តខេមវ័ន លើអេក្រង់ដើម"
                >
                  <Download size={16} strokeWidth={2.3} />
                </button>
              )}
              {capabilities.canEditFullDocs && (
                <button
                  type="button"
                  className={`oa-m-icon-btn ${appState.isHistoricalLocked ? 'oa-m-icon-locked' : ''}`}
                  onClick={toggleHistoricalLock}
                  aria-label={appState.isHistoricalLocked ? 'បើកសិទ្ធិកែទិន្នន័យ' : 'ចាក់សោការពារ'}
                  title={appState.isHistoricalLocked ? 'បើកសិទ្ធិកែទិន្នន័យ' : 'ចាក់សោការពារ'}
                >
                  {appState.isHistoricalLocked ? (
                    <Lock size={16} strokeWidth={2.3} />
                  ) : (
                    <LockOpen size={16} strokeWidth={2.2} />
                  )}
                </button>
              )}
              {/* Stealth Owner Quick Activity Button (ONLY rendered for Owner!) */}
              {capabilities.isOwner && (
                <button
                  type="button"
                  className="oa-m-icon-btn oa-m-owner-btn"
                  onClick={() => setAccountModalState({ open: true, tab: 'owner' })}
                  aria-label="តាមដានសកម្មភាព"
                  title="ផ្ទាំងតាមដាន Owner"
                >
                  <Activity size={16} strokeWidth={2.2} />
                </button>
              )}
              <button
                type="button"
                className={`oa-m-icon-btn ${authUser ? 'oa-m-auth-active' : ''}`}
                onClick={() =>
                  authUser
                    ? setAccountModalState({
                        open: true,
                        tab: capabilities.canManageTeam ? 'team' : 'account'
                      })
                    : setShowLoginModal(true)
                }
                aria-label={authUser ? 'គណនីរបស់អ្នក' : 'ចូលគណនី'}
                title={authUser ? `${authUser.displayName} (@${authUser.username})` : 'ចូលគណនីគ្រប់គ្រង'}
              >
                {authUser ? (
                  capabilities.canManageTeam ? (
                    <Shield size={16} strokeWidth={2.2} />
                  ) : (
                    <UserCheck size={16} strokeWidth={2.2} />
                  )
                ) : (
                  <KeyRound size={16} strokeWidth={2.2} />
                )}
              </button>
              <button
                type="button"
                className="oa-m-icon-btn"
                onClick={() =>
                  setThemeMode((prev) => (prev === 'light' ? 'eyecare' : 'light'))
                }
                aria-label="ប្ដូរពណ៌ភ្លឺ ឬ ការពារភ្នែក"
                title="ប្ដូរពណ៌ភ្លឺ (☀️) / ការពារភ្នែក (🌙)"
              >
                {themeMode === 'light' ? (
                  <Moon size={16} strokeWidth={2.2} />
                ) : (
                  <Sun size={16} strokeWidth={2.2} />
                )}
              </button>
            </div>
          ) : (
            <div className="oa-header-utilities">
              {capabilities.canEditFullDocs &&
                !showYearPortal &&
                (activeMainSection === 'budget_home' || activeMainSection === 'ceremonies') && (
                <>
                  <button
                    type="button"
                    className="oa-util-btn oa-util-icon-btn"
                    onClick={handleUndo}
                    disabled={undoStack.length === 0}
                    title="ត្រឡប់ក្រោយ (Undo)"
                  >
                    ↩️
                  </button>
                  <button
                    type="button"
                    className="oa-util-btn oa-util-icon-btn"
                    onClick={handleRedo}
                    disabled={redoStack.length === 0}
                    title="ទៅមុខវិញ (Redo)"
                  >
                    ↪️
                  </button>
                </>
              )}

              {capabilities.canEditFullDocs && (
                <button
                  type="button"
                  className={`oa-util-btn ${appState.isHistoricalLocked ? 'oa-lock-active' : ''}`}
                  onClick={toggleHistoricalLock}
                  title="ចាក់សោ ឬ បើកសិទ្ធិកែទិន្នន័យ"
                >
                  {appState.isHistoricalLocked ? '🔓 បើកសិទ្ធិកែ' : '🔒 ចាក់សោ'}
                </button>
              )}

              {/* Stealth Owner Quick Activity Button (ONLY rendered for Owner!) */}
              {capabilities.isOwner && (
                <button
                  type="button"
                  className="oa-util-btn oa-util-owner-btn"
                  onClick={() => setAccountModalState({ open: true, tab: 'owner' })}
                  title="តាមដានសកម្មភាព អ្នកចូលមើល និងសមាជិក"
                >
                  👁️ តាមដាន
                </button>
              )}

              {authUser ? (
                <button
                  type="button"
                  className="oa-util-btn oa-util-auth-btn"
                  onClick={() =>
                    setAccountModalState({
                      open: true,
                      tab: capabilities.canManageTeam ? 'team' : 'account'
                    })
                  }
                  title="គណនី និងការគ្រប់គ្រងសមាជិក"
                >
                  {capabilities.isOwner
                    ? '👁️'
                    : capabilities.isPrimaryAdmin
                      ? '👑'
                      : capabilities.isAdmin
                        ? '🛡️'
                        : '📝'}{' '}
                  {authUser.username}
                </button>
              ) : (
                <button
                  type="button"
                  className="oa-util-btn oa-util-login-btn"
                  onClick={() => setShowLoginModal(true)}
                  title="ចូលគណនីគ្រប់គ្រង"
                >
                  🔑 ចូលប្រព័ន្ធ
                </button>
              )}

              {!isPwaInstalled && (
                <button
                  type="button"
                  className={`oa-util-btn oa-util-icon-btn oa-pwa-install-btn ${deferredPwaPrompt ? 'oa-pwa-ready' : ''}`}
                  onClick={handlePwaInstallClick}
                  aria-label="ដំឡើងជា App"
                  title="ដំឡើង App វត្តខេមវ័ន លើកុំព្យូទ័រ"
                >
                  <Download size={15} strokeWidth={2.3} />
                </button>
              )}

              <button
                type="button"
                className="oa-util-btn"
                onClick={() =>
                  setThemeMode((prev) => (prev === 'light' ? 'eyecare' : 'light'))
                }
                title="ប្ដូរពណ៌ភ្លឺ (☀️) / ការពារភ្នែក (🌙)"
              >
                {themeMode === 'light' ? '🌙' : '☀️'}
              </button>
            </div>
          )}
        </div>

        {showPwaHint && !isPwaInstalled && (
          <div className="oa-pwa-hint-popover oa-no-print" role="dialog" aria-label="របៀបដំឡើង App">
            <div className="oa-pwa-hint-text">
              <strong>📲 ដំឡើង App វត្តខេមវ័ន</strong>
              {isIosDevice ? (
                <span>ចុចសញ្ញា Share (⬆️) ខាងក្រោម → ជ្រើស «Add to Home Screen»</span>
              ) : (
                <span>ចុចម៉ឺនុយ Browser (⋮) → ជ្រើស «Install app / Add to Home screen»</span>
              )}
            </div>
            <button
              type="button"
              className="oa-pwa-hint-close"
              onClick={() => setShowPwaHint(false)}
              aria-label="បិទ"
            >
              <X size={15} strokeWidth={2.4} />
            </button>
          </div>
        )}
      </header>

      {/* TIER 2: Clean White/Lavender Sub-Navigation Bar (Shown only for multi-tab sections) */}
      {!showYearPortal && currentSection.subTabs.length > 0 && (
        <div className="oa-sub-nav-bar">
          <div className="oa-sub-nav-inner">
            <div className="oa-sub-pills-group" role="tablist">
              {currentSection.subTabs.map((sub) => {
                const isSubActive = sub.id === activeSubTab;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="tab"
                    aria-selected={isSubActive}
                    className={`oa-sub-pill-btn ${isSubActive ? 'oa-is-active' : ''}`}
                    onClick={() => handleSelectSubTab(currentSection.id, sub.id)}
                  >
                    <span>{sub.icon}</span>
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {!isMobile && capabilities.canEditFullDocs && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  className="oa-btn-ghost"
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  title="ត្រឡប់ក្រោយ (Undo)"
                >
                  ↩️
                </button>
                <button
                  type="button"
                  className="oa-btn-ghost"
                  onClick={handleRedo}
                  disabled={redoStack.length === 0}
                  title="ទៅមុខវិញ (Redo)"
                >
                  ↪️
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GLOBAL STORAGE WARNING & BACKUP STATUS BANNER (Non-printing, only shown when active) */}
      {(storageAlert || backupToast) && (
        <div className="oa-global-alerts-stack oa-no-print" role="status" aria-live="polite">
          {storageAlert && (
            <div
              className={`oa-storage-alert-banner ${
                storageAlert.level === 'error' ? 'oa-alert-error' : 'oa-alert-warning'
              }`}
            >
              <span className="oa-storage-alert-text">{storageAlert.message}</span>
              <div className="oa-storage-alert-actions">
                <button
                  type="button"
                  className="oa-storage-alert-btn"
                  onClick={handleExportBackupJson}
                >
                  💾 ទាញយក Backup (.json)
                </button>
                <button
                  type="button"
                  className="oa-storage-alert-close"
                  onClick={() => setStorageAlert(null)}
                  aria-label="បិទ"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}
          {backupToast && (
            <div
              className={`oa-storage-alert-banner ${
                backupToast.type === 'error' ? 'oa-alert-error' : 'oa-alert-success'
              }`}
            >
              <span className="oa-storage-alert-text">{backupToast.message}</span>
              <button
                type="button"
                className="oa-storage-alert-close"
                onClick={() => setBackupToast(null)}
                aria-label="បិទ"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* MAIN WORKSPACE */}
      <main className="oa-workspace-wrap">
        {showYearPortal ? (
          <YearPortalView
            multiYearState={appState}
            onSelectYear={handleSelectYear}
            onCreateYear={handleCreateYear}
            onDeleteYear={capabilities.canEditFullDocs ? handleDeleteYear : null}
            onClosePortal={() => setShowYearPortal(false)}
            onExportBackup={handleExportBackupJson}
            onImportBackup={handleImportBackupJson}
            storageSizeKb={storageSizeKb}
            canEditFullDocs={capabilities.canEditFullDocs}
          />
        ) : (
          <>
            {activeMainSection === 'budget_home' && (
              <BudgetViews
                activeSubTab={activeSubTab}
                appState={fullDocsYearState}
                yearsArchive={appState.yearsArchive}
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
                showQuickCapture={capabilities.canEditFullDocs && showQuickCapture}
                onCloseQuickCapture={() => setShowQuickCapture(false)}
                mobileCenterActionRef={mobileCenterActionRef}
              />
            )}

            {activeMainSection === 'admin_letters' && (
              <AdminLetterViews
                activeSubTab={activeSubTab}
                appState={fullDocsYearState}
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
                mobileCenterActionRef={mobileCenterActionRef}
              />
            )}

            {activeMainSection === 'ceremonies' && (
              <CeremonyViews
                activeSubTab={activeSubTab}
                appState={ceremonyYearState}
                yearsArchive={appState.yearsArchive}
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
                mobileCenterActionRef={mobileCenterActionRef}
                onSelectCeremony={handleSelectCeremonyFromMenu}
                onRequestAddCeremony={
                  capabilities.canEditFullDocs
                    ? () => setCeremonyModalState({ mode: 'create' })
                    : null
                }
                onRequestEditCeremony={
                  capabilities.canEditFullDocs
                    ? (cerObj) => setCeremonyModalState({ mode: 'edit', ceremony: cerObj })
                    : null
                }
                onDeleteCeremony={capabilities.canEditFullDocs ? handleDeleteCeremony : null}
                isAssistantDonorOnly={capabilities.isAssistant}
              />
            )}

            {activeMainSection === 'statistics' && (
              <OverallStatisticsView
                multiYearState={appState}
                isHistoricalLocked={fullDocsYearState.isHistoricalLocked}
                mutateActiveYearState={mutateActiveYearState}
                onSelectYear={(yr) => handleSelectYear(yr)}
                onOpenYearPortal={() => setShowYearPortal(true)}
                onJumpToMonth={handleJumpToMonth}
                onSelectSubTab={handleSelectSubTab}
                onResetRealData={handleResetRealData}
                onExportBackup={handleExportBackupJson}
                onImportBackup={handleImportBackupJson}
                canExportDocuments={capabilities.canExportDocuments}
                canEditFullDocs={capabilities.canEditFullDocs}
              />
            )}
          </>
        )}
      </main>

      {/* MOBILE ONLY (/m): Floating Native Bottom Navigation Bar with Smart Context-Aware Center Button */}
      {isMobile && (
        <nav className="oa-mobile-bottom-nav oa-no-print" aria-label="ម៉ឺនុយទូរសព្ទ">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const isSmartHero = tab.id === 'smart_center';
            const isActive = !showYearPortal && (
              isSmartHero
                ? showQuickCapture && mobileSmartCenter.kind === 'scan_budget'
                : tab.id === activeMainSection && !(tab.id === 'budget_home' && showQuickCapture)
            );
            const isDisabled =
              isSmartHero &&
              mobileSmartCenter.kind !== 'login' &&
              (Boolean(mobileSmartCenter.disabled) || appState.isHistoricalLocked);
            const resolvedIcon = isSmartHero ? mobileSmartCenter.icon : tab.icon;
            const resolvedLabel = isSmartHero ? mobileSmartCenter.label : tab.label;
            const heroToneClass = isSmartHero ? `oa-mbn-tone-${mobileSmartCenter.tone}` : '';
            return (
              <button
                key={tab.id}
                type="button"
                disabled={isDisabled}
                className={`oa-mbn-item ${tab.isHero ? 'oa-mbn-hero' : ''} ${heroToneClass} ${isActive ? 'oa-is-active' : ''}`}
                onClick={() =>
                  isSmartHero
                    ? handleMobileSmartCenterClick()
                    : handleSelectMainSection(tab.id)
                }
                aria-current={isActive ? 'page' : undefined}
                title={
                  isSmartHero
                    ? isDisabled
                      ? 'ឆ្នាំចាស់ត្រូវបានចាក់សោ — ចុចរូបសោរខាងលើដើម្បីបើកសិទ្ធិកែ'
                      : mobileSmartCenter.title
                    : tab.label
                }
              >
                <span className="oa-mbn-icon-wrap" aria-hidden="true">
                  {resolvedIcon}
                </span>
                <span className="oa-mbn-label">{resolvedLabel}</span>
              </button>
            );
          })}
        </nav>
      )}

      <CeremonyEditorModal
        isOpen={capabilities.canEditFullDocs && Boolean(ceremonyModalState)}
        initialCeremony={ceremonyModalState?.mode === 'edit' ? ceremonyModalState.ceremony : null}
        ceremonies={activeYearState.ceremonies}
        activeYear={activeYear}
        onClose={() => setCeremonyModalState(null)}
        onEnableBuiltinCeremony={handleEnableBuiltinCeremony}
        onSave={handleSaveCeremonyModal}
      />

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      <AccountTeamModal
        isOpen={accountModalState.open}
        initialTab={accountModalState.tab}
        authUser={authUser}
        capabilities={capabilities}
        cloudSyncStatus={cloudSyncStatus}
        onClose={() => setAccountModalState((prev) => ({ ...prev, open: false }))}
        onLogout={handleLogout}
      />
    </div>
    </AuthRoleContext.Provider>
  );
}
