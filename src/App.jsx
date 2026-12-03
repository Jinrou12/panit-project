import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Download,
  FilePlus2,
  FileText,
  Lock,
  LockOpen,
  Moon,
  Plus,
  Redo2,
  ScanLine,
  Sun,
  Undo2,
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
  createCustomCeremonyRecord,
  createYearBundle,
  ensureMultiYearState,
  getActiveYearAppState,
  getSeasonalCeremonyId,
  getVisibleCeremonyIds
} from './utils/yearDataManager';
import { flushAllInlineEdits } from './utils/inlineEditGuard';

const OLD_DEMO_STORAGE_KEY = 'phanit_ocean_admin_budget_v1';
const OLD_CLEAN_STORAGE_KEY = 'phanit_ocean_admin_budget_clean_v2';
const STORAGE_KEY = 'phanit_wat_khemavan_real_v3';
const THEME_STORAGE_KEY = 'phanit_ocean_theme_mode_v1';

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
  const mobileCenterActionRef = useRef(null);

  const [appState, setAppState] = useState(() => {
    try {
      localStorage.removeItem(OLD_DEMO_STORAGE_KEY);
      localStorage.removeItem(OLD_CLEAN_STORAGE_KEY);
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.organization && (parsed.yearsArchive || parsed.incomeExpense?.monthsData)) {
          return ensureMultiYearState(parsed);
        }
      }
    } catch {
      // fallback
    }
    return ensureMultiYearState(INITIAL_APP_STATE);
  });

  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const appStateRef = useRef(appState);
  appStateRef.current = appState;

  useEffect(() => {
    isHydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current || isRemoteUpdateRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // ignore
    }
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
  const mutateAppState = (recipeFn) => {
    const prevState = appStateRef.current;
    const nextState = JSON.parse(JSON.stringify(prevState));
    recipeFn(nextState);
    nextState.updatedAt = new Date().toISOString();
    appStateRef.current = nextState;
    if (isHydratedRef.current && !isRemoteUpdateRef.current) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // ignore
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
      draft.isHistoricalLocked = yearDraft.isHistoricalLocked;
      bundle.incomeExpense = yearDraft.incomeExpense;
      bundle.budgetRequest = yearDraft.budgetRequest;
      bundle.adminLetters = yearDraft.adminLetters;
      bundle.ceremonies = yearDraft.ceremonies;
    });
  };

  const activeYearState = useMemo(() => getActiveYearAppState(appState), [appState]);
  const activeYear = activeYearState.activeYear || '2026';

  const handleSelectYear = (yearStr, targetSection, targetSubTab) => {
    flushAllInlineEdits();
    const targetBundle = appStateRef.current.yearsArchive?.[yearStr];
    mutateAppState((draft) => {
      if (!draft.yearsArchive[yearStr]) return;
      draft.activeYear = yearStr;
      const latestYr = draft.yearsOrder[draft.yearsOrder.length - 1];
      // Rule 17: Auto-lock archived past years; auto-unlock latest active year
      draft.isHistoricalLocked = yearStr !== latestYr;
    });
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
    flushAllInlineEdits();
    mutateAppState((draft) => {
      if (draft.yearsArchive[newYearStr]) return;
      const latestYr = draft.yearsOrder[draft.yearsOrder.length - 1];
      const templateBundle = draft.yearsArchive[latestYr];
      draft.yearsArchive[newYearStr] = createYearBundle(newYearStr, templateBundle);
      draft.yearsOrder = [...new Set([...draft.yearsOrder, newYearStr])].sort(
        (a, b) => Number(a) - Number(b)
      );
      draft.activeYear = newYearStr;
      const newestYr = draft.yearsOrder[draft.yearsOrder.length - 1];
      draft.isHistoricalLocked = newYearStr !== newestYr;
    });
    setActiveMainSection('budget_home');
    setActiveSubTab('income_expense');
    setShowYearPortal(false);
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
    flushAllInlineEdits();
    mutateAppState((draft) => {
      draft.isHistoricalLocked = !draft.isHistoricalLocked;
    });
  };

  const handleResetRealData = () => {
    mutateAppState((draft) => {
      const fresh = ensureMultiYearState(INITIAL_APP_STATE);
      Object.keys(draft).forEach((k) => delete draft[k]);
      Object.assign(draft, fresh);
    });
  };

  const handleSelectMainSection = (sectionId) => {
    flushAllInlineEdits();
    if (sectionId === 'quick_scan') {
      if (appStateRef.current.isHistoricalLocked) return;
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
    if (appState.isHistoricalLocked || !builtinId) return;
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
    if (appState.isHistoricalLocked) return;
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
    if (appState.isHistoricalLocked || !ceremonyId) return;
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

  // Mobile-Only Smart Context-Aware Center Button Config (Zero impact on PC)
  const mobileSmartCenter = useMemo(() => {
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
  }, [showYearPortal, activeMainSection, activeSubTab, activeYearState]);

  const handleMobileSmartCenterClick = () => {
    if (appStateRef.current.isHistoricalLocked) return;
    if (mobileSmartCenter.kind === 'scan_budget') {
      handleSelectMainSection('quick_scan');
      return;
    }
    if (mobileSmartCenter.kind === 'add_ceremony') {
      flushAllInlineEdits();
      setCeremonyModalState({ mode: 'create' });
      return;
    }
    if (typeof mobileCenterActionRef.current === 'function') {
      mobileCenterActionRef.current();
    }
  };

  return (
    <div
      id="ocean-admin-app"
      className={themeMode === 'eyecare' ? 'oa-theme-eyecare' : 'oa-theme-light'}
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
              {CLEAN_NAV_SECTIONS.map((sec) => {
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
              {!showYearPortal && undoStack.length > 0 && (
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
              {!showYearPortal && redoStack.length > 0 && (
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
              {!showYearPortal &&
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

              <button
                type="button"
                className={`oa-util-btn ${appState.isHistoricalLocked ? 'oa-lock-active' : ''}`}
                onClick={toggleHistoricalLock}
                title="ចាក់សោ ឬ បើកសិទ្ធិកែទិន្នន័យ"
              >
                {appState.isHistoricalLocked ? '🔓 បើកសិទ្ធិកែ' : '🔒 ចាក់សោ'}
              </button>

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

            {!isMobile && (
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

      {/* MAIN WORKSPACE */}
      <main className="oa-workspace-wrap">
        {showYearPortal ? (
          <YearPortalView
            multiYearState={appState}
            onSelectYear={handleSelectYear}
            onCreateYear={handleCreateYear}
            onClosePortal={() => setShowYearPortal(false)}
          />
        ) : (
          <>
            {activeMainSection === 'budget_home' && (
              <BudgetViews
                activeSubTab={activeSubTab}
                appState={activeYearState}
                yearsArchive={appState.yearsArchive}
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
                showQuickCapture={showQuickCapture}
                onCloseQuickCapture={() => setShowQuickCapture(false)}
                mobileCenterActionRef={mobileCenterActionRef}
              />
            )}

            {activeMainSection === 'admin_letters' && (
              <AdminLetterViews
                activeSubTab={activeSubTab}
                appState={activeYearState}
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
                mobileCenterActionRef={mobileCenterActionRef}
              />
            )}

            {activeMainSection === 'ceremonies' && (
              <CeremonyViews
                activeSubTab={activeSubTab}
                appState={activeYearState}
                yearsArchive={appState.yearsArchive}
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
                mobileCenterActionRef={mobileCenterActionRef}
                onSelectCeremony={handleSelectCeremonyFromMenu}
                onRequestAddCeremony={() => setCeremonyModalState({ mode: 'create' })}
                onRequestEditCeremony={(cerObj) =>
                  setCeremonyModalState({ mode: 'edit', ceremony: cerObj })
                }
                onDeleteCeremony={handleDeleteCeremony}
              />
            )}

            {activeMainSection === 'statistics' && (
              <OverallStatisticsView
                multiYearState={appState}
                isHistoricalLocked={appState.isHistoricalLocked}
                mutateActiveYearState={mutateActiveYearState}
                onSelectYear={(yr) => handleSelectYear(yr)}
                onOpenYearPortal={() => setShowYearPortal(true)}
                onJumpToMonth={handleJumpToMonth}
                onSelectSubTab={handleSelectSubTab}
                onResetRealData={handleResetRealData}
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
            const isDisabled = isSmartHero && appState.isHistoricalLocked;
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
        isOpen={Boolean(ceremonyModalState)}
        initialCeremony={ceremonyModalState?.mode === 'edit' ? ceremonyModalState.ceremony : null}
        ceremonies={activeYearState.ceremonies}
        activeYear={activeYear}
        onClose={() => setCeremonyModalState(null)}
        onEnableBuiltinCeremony={handleEnableBuiltinCeremony}
        onSave={handleSaveCeremonyModal}
      />
    </div>
  );
}
