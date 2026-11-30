import React, { useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_APP_STATE } from './data/initialData';
import BudgetViews from './components/BudgetViews';
import AdminLetterViews from './components/AdminLetterViews';
import CeremonyViews from './components/CeremonyViews';
import OverallStatisticsView from './components/OverallStatisticsView';
import YearPortalView from './components/YearPortalView';
import LotusIcon from './components/LotusIcon';
import { toKhmerDigits } from './utils/khmerUtils';
import {
  createYearBundle,
  ensureMultiYearState,
  getActiveYearAppState
} from './utils/yearDataManager';

const OLD_DEMO_STORAGE_KEY = 'phanit_ocean_admin_budget_v1';
const OLD_CLEAN_STORAGE_KEY = 'phanit_ocean_admin_budget_clean_v2';
const STORAGE_KEY = 'phanit_wat_khemavan_real_v3';
const THEME_STORAGE_KEY = 'phanit_ocean_theme_mode_v1';

// Clean, concise navigation labels for uncluttered UI
const CLEAN_NAV_SECTIONS = [
  {
    id: 'budget_home',
    label: 'ថវិកា',
    icon: '💰',
    subTabs: [
      { id: 'income_expense', label: 'ចំណូល-ចំណាយ', icon: '📒' },
      { id: 'budget_request', label: 'ស្នើសុំថវិកា', icon: '📝' }
    ]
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
    id: 'ceremonies',
    label: 'ពិធីបុណ្យ',
    icon: <LotusIcon size={16} />,
    subTabs: [
      { id: 'pchum_ben', label: 'ភ្ជុំបិណ្ឌ', icon: '🌾' },
      { id: 'cheng_meng', label: 'ឆេងម៉េង', icon: '🕯️' },
      { id: 'khmer_new_year', label: 'ចូលឆ្នាំខ្មែរ', icon: '🌴' },
      { id: 'kathin', label: 'កឋិនទាន', icon: '☸️' }
    ]
  },
  {
    id: 'statistics',
    label: 'ស្ថិតិរួម',
    icon: '📊',
    subTabs: []
  }
];

export default function App() {
  const [activeMainSection, setActiveMainSection] = useState('budget_home');
  const [activeSubTab, setActiveSubTab] = useState('income_expense');

  // Clean UX toggles:
  // - showYearPortal opens chronological Year Archive cards when clicking the top-left Logo
  const [showYearPortal, setShowYearPortal] = useState(false);
  const [showQuickCapture, setShowQuickCapture] = useState(false);

  // Reactive viewport breakpoint (PC: Double-Click inline edit | Mobile: Tap inline edit)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 1080 : false
  );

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
  }, [themeMode]);

  /**
   * Rule 7: Single Central State Mutator Function (Global & Year-Scoped)
   */
  const mutateAppState = (recipeFn) => {
    setAppState((prevState) => {
      const nextState = JSON.parse(JSON.stringify(prevState));
      recipeFn(nextState);
      nextState.updatedAt = new Date().toISOString();
      setUndoStack((prevUndo) => [...prevUndo.slice(-20), prevState]);
      setRedoStack([]);
      return nextState;
    });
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
    }
    setShowYearPortal(false);
  };

  const handleCreateYear = (newYearStr) => {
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
    setRedoStack((prev) => [...prev, appState]);
    setAppState(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, appState]);
    setAppState(next);
  };

  const toggleHistoricalLock = () => {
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
    setShowYearPortal(false);
    setActiveMainSection(sectionId);
    const sec = CLEAN_NAV_SECTIONS.find((s) => s.id === sectionId);
    if (sec && sec.subTabs.length > 0) {
      setActiveSubTab(sec.subTabs[0].id);
    }
  };

  const handleSelectSubTab = (sectionId, subTabId) => {
    setShowYearPortal(false);
    setActiveMainSection(sectionId);
    setActiveSubTab(subTabId);
  };

  const handleJumpToMonth = (monthKey) => {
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

  return (
    <div
      id="ocean-admin-app"
      className={themeMode === 'eyecare' ? 'oa-theme-eyecare' : 'oa-theme-light'}
    >
      {/* TIER 1: Clean Compact Top Bar */}
      <header className="oa-top-banner">
        <div className="oa-top-banner-inner">
          <button
            type="button"
            className={`oa-brand-trigger ${showYearPortal ? 'oa-brand-is-open' : ''}`}
            onClick={() => setShowYearPortal((v) => !v)}
            title="ចុចលើឡូហ្គូ ដើម្បីមើល និងប្ដូរទិន្នន័យតាមឆ្នាំ"
          >
            <div className="oa-brand-logo" aria-hidden="true">
              <LotusIcon size={22} color="#08054d" />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                <h1 className="oa-brand-title">វត្តខេមវ័ន (បឹងស្នាយ)</h1>
                <span className="oa-brand-year-pill">
                  ឆ្នាំ {toKhmerDigits(activeYear)} {showYearPortal ? '▴' : '▾'}
                </span>
              </div>
              <p className="oa-brand-subtitle">ប្រព័ន្ធរដ្ឋបាល និងថវិកា • ចុចឡូហ្គូប្ដូរឆ្នាំ</p>
            </div>
          </button>

          <nav className="oa-main-nav" aria-label="ម៉ឺនុយមេ">
            {CLEAN_NAV_SECTIONS.map((sec) => {
              const isActive = !showYearPortal && sec.id === activeMainSection;
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`oa-main-tab-btn ${isActive ? 'oa-is-active' : ''}`}
                  onClick={() => handleSelectMainSection(sec.id)}
                >
                  <span>{sec.icon}</span>
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="oa-header-utilities">
            <button
              type="button"
              className={`oa-util-btn ${appState.isHistoricalLocked ? 'oa-lock-active' : ''}`}
              onClick={toggleHistoricalLock}
              title="ចាក់សោ ឬ បើកសិទ្ធិកែទិន្នន័យ"
            >
              {appState.isHistoricalLocked ? '🔓 បើកសិទ្ធិកែ' : '🔒 ចាក់សោ'}
            </button>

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
        </div>
      </header>

      {/* TIER 2: Clean White/Lavender Sub-Navigation Bar (Hidden on Year Portal & single-page Statistics) */}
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

              {currentSection.id === 'budget_home' && !appState.isHistoricalLocked && (
                <button
                  type="button"
                  className={`oa-sub-pill-btn oa-sub-scan-pill ${showQuickCapture ? 'oa-is-active' : ''}`}
                  onClick={() => setShowQuickCapture(true)}
                  title="ស្កេនបុង, និយាយខ្មែរ, វាយកាត់ៗ ឬ Paste ពី Telegram"
                >
                  <span>📇</span>
                  <span>ស្កេន</span>
                </button>
              )}
            </div>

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
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
                showQuickCapture={showQuickCapture}
                onCloseQuickCapture={() => setShowQuickCapture(false)}
              />
            )}

            {activeMainSection === 'admin_letters' && (
              <AdminLetterViews
                activeSubTab={activeSubTab}
                appState={activeYearState}
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
              />
            )}

            {activeMainSection === 'ceremonies' && (
              <CeremonyViews
                activeSubTab={activeSubTab}
                appState={activeYearState}
                mutateAppState={mutateActiveYearState}
                isMobile={isMobile}
              />
            )}

            {activeMainSection === 'statistics' && (
              <OverallStatisticsView
                multiYearState={appState}
                isHistoricalLocked={appState.isHistoricalLocked}
                onOpenYearPortal={() => setShowYearPortal(true)}
                onJumpToMonth={handleJumpToMonth}
                onSelectSubTab={handleSelectSubTab}
                onResetRealData={handleResetRealData}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
