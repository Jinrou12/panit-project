import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarRange,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileSpreadsheet,
  FileText,
  Plus,
  Printer,
  RefreshCw,
  Scale,
  Search,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  X
} from 'lucide-react';
import {
  ADMIN_LETTER_TYPES,
  ALL_EXPENSE_CATEGORIES,
  buildDetailedSummary
} from '../utils/statisticsBuilder';
import { exportStatisticsToExcelXlsx, printStatisticsPage } from '../utils/pdfExporter';
import {
  formatRiel,
  formatUsd,
  formatVoucherNo,
  toKhmerDigits
} from '../utils/khmerUtils';
import { getTodayDDMMYYYY } from '../utils/khmerCalendar';
import {
  buildAllCeremoniesComparisonCatalog,
  buildAllCeremoniesComparisonData,
  buildAnnualBudgetComparisonCatalog,
  buildAnnualBudgetComparisonData,
  CEREMONY_ALL_TRANSFER_ID,
  findCeremonyLedgerTransfers,
  getAdminDocFingerprint,
  getAutoTransferTargetMonth,
  getDefaultComparisonYearPair,
  upsertCeremonyBalanceToMonthlyLedger
} from '../utils/yearDataManager';
import RoyalPopoverSelect from './RoyalPopoverSelect';
import YearComparisonBar from './YearComparisonBar';
import StatsA4Paper from './StatsA4Paper';
import '../styles/statisticsDetailed.css';

/**
 * Compact Riel Formatter for Graph Axis & Bar Labels (e.g. 29.4M, 3.7M, 560K)
 */
function formatCompactRiel(value = 0) {
  const n = Number(value) || 0;
  if (n <= 0) return '0';
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `${m >= 10 ? m.toFixed(1).replace(/\.0$/, '') : m.toFixed(2).replace(/\.?0+$/, '')}M`;
  }
  if (n >= 1_000) {
    return `${Math.round(n / 1_000)}K`;
  }
  return String(Math.round(n));
}

/**
 * Compute clean human-friendly Y-axis ticks (e.g. 0, 1M, 2M, 3M, 4M)
 */
function computeNiceScale(maxValue = 0) {
  if (!maxValue || maxValue <= 0) return { niceMax: 1, ticks: [0, 1] };
  const rawStep = maxValue / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const mult = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = mult * mag;
  const count = Math.max(2, Math.ceil(maxValue / step));
  const niceMax = step * count;
  const ticks = [];
  for (let i = 0; i <= count; i += 1) {
    ticks.push(Math.round(step * i));
  }
  return { niceMax, ticks };
}

/**
 * Fritsch-Carlson Monotone Cubic Spline SVG Path (silky-smooth, zero overshoot below 0)
 */
function buildMonotoneSplinePath(coords = []) {
  const n = coords.length;
  if (n === 0) return '';
  if (n === 1) return `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  if (n === 2) {
    return `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)} L ${coords[1].x.toFixed(1)} ${coords[1].y.toFixed(1)}`;
  }

  const dx = [];
  const dy = [];
  const slopes = [];
  for (let i = 0; i < n - 1; i += 1) {
    const dxi = coords[i + 1].x - coords[i].x;
    const dyi = coords[i + 1].y - coords[i].y;
    dx.push(dxi);
    dy.push(dyi);
    slopes.push(dxi !== 0 ? dyi / dxi : 0);
  }

  const tangents = new Array(n);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];
  for (let i = 1; i < n - 1; i += 1) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (slopes[i - 1] + slopes[i]) / 2;
    }
  }

  // Clamp tangents to preserve monotonicity
  for (let i = 0; i < n - 1; i += 1) {
    if (slopes[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / slopes[i];
      const b = tangents[i + 1] / slopes[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const t = 3 / h;
        tangents[i] = t * a * slopes[i];
        tangents[i + 1] = t * b * slopes[i];
      }
    }
  }

  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const seg = dx[i] / 3;
    const c1x = p0.x + seg;
    const c1y = p0.y + tangents[i] * seg;
    const c2x = p1.x - seg;
    const c2y = p1.y - tangents[i + 1] * seg;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Clean Stacked Currency Cell (Riel on top, USD below)
 * Eliminates empty "—" columns so non-finance users can scan amounts effortlessly.
 */
function MoneyStack({ riel = 0, usd = 0, showZeroUsd = false }) {
  const hasRiel = Number(riel) !== 0;
  const hasUsd = Number(usd) !== 0 || showZeroUsd;
  if (!hasRiel && !hasUsd) {
    return <span className="oa-td-dash">—</span>;
  }
  return (
    <div className="oa-money-stack">
      {hasRiel && <div className="oa-money-riel">{formatRiel(riel)}</div>}
      {hasUsd && <div className="oa-money-usd">{formatUsd(usd)}</div>}
    </div>
  );
}

/**
 * Period Dropdown (Full Year | Semester 1 | Semester 2 | Individual Months)
 */
function StatsPeriodDropdown({
  periodMode,
  setPeriodMode,
  selectedMonthKey,
  onSelectMonth,
  summary,
  accentClass = 'oa-ak-accent-teal'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside, { passive: true });
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [isOpen]);

  const totalYearEntries = useMemo(
    () => summary.availableMonths.reduce((s, m) => s + m.entryCount, 0),
    [summary.availableMonths]
  );

  const chooseMode = (mode) => {
    setPeriodMode(mode);
    setIsOpen(false);
  };

  const chooseMonth = (mKey) => {
    setPeriodMode('month');
    onSelectMonth(mKey);
    setIsOpen(false);
  };

  return (
    <div ref={wrapRef} className={`oa-ak-period-wrap ${accentClass}`}>
      <button
        type="button"
        className={`oa-ak-period-trigger ${isOpen ? 'oa-is-open' : ''}`}
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
      >
        <CalendarRange size={15} />
        <span className="oa-ak-period-trigger-text">{summary.periodLabel}</span>
        <ChevronDown
          size={15}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.16s ease'
          }}
        />
      </button>

      {isOpen && (
        <div className="oa-ak-period-popover" role="listbox" aria-label="ជ្រើសរើសកាលបរិច្ឆេទ">
          <button
            type="button"
            className={`oa-ak-period-opt oa-ak-period-opt-year ${periodMode === 'year' ? 'oa-is-selected' : ''}`}
            onClick={() => chooseMode('year')}
          >
            <span className="oa-ak-period-opt-left">
              <Sparkles size={14} />
              <span>ពេញមួយឆ្នាំ {summary.activeYearKh}</span>
            </span>
            <span className="oa-ak-period-opt-right">
              <span className="oa-ak-period-count">{toKhmerDigits(totalYearEntries)} លើក</span>
              {periodMode === 'year' && <Check size={14} />}
            </span>
          </button>

          <div className="oa-ak-period-sem-row">
            <button
              type="button"
              className={`oa-ak-period-opt ${periodMode === 'semester1' ? 'oa-is-selected' : ''}`}
              onClick={() => chooseMode('semester1')}
            >
              <span className="oa-ak-period-opt-left">
                <span>ឆមាសទី ១</span>
                <small>(មករា–មិថុនា)</small>
              </span>
              <span className="oa-ak-period-count">
                {toKhmerDigits(summary.semester1Count)}
              </span>
            </button>

            <button
              type="button"
              className={`oa-ak-period-opt ${periodMode === 'semester2' ? 'oa-is-selected' : ''}`}
              onClick={() => chooseMode('semester2')}
            >
              <span className="oa-ak-period-opt-left">
                <span>ឆមាសទី ២</span>
                <small>(កក្កដា–ធ្នូ)</small>
              </span>
              <span className="oa-ak-period-count">
                {toKhmerDigits(summary.semester2Count)}
              </span>
            </button>
          </div>

          <div className="oa-ak-period-divider">ជ្រើសតាមខែនីមួយៗ ({summary.activeYearKh})</div>

          <div className="oa-ak-period-months-grid">
            {summary.availableMonths.map((m) => {
              const isSelected =
                periodMode === 'month' && selectedMonthKey === m.monthKey;
              return (
                <button
                  key={m.monthKey}
                  type="button"
                  className={`oa-ak-period-month-btn ${isSelected ? 'oa-is-selected' : ''} ${m.hasData ? 'oa-has-data' : ''}`}
                  onClick={() => chooseMonth(m.monthKey)}
                >
                  <span className="oa-ak-period-month-left">
                    <span className={`oa-ak-month-dot ${m.hasData ? 'oa-dot-on' : ''}`} />
                    <span>ខែ{m.shortLabel}</span>
                  </span>
                  {isSelected ? (
                    <Check size={13} />
                  ) : m.hasData ? (
                    <span className="oa-ak-period-count">{toKhmerDigits(m.entryCount)}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Clean Inline Year Dropdown List (📅 ឆ្នាំ ២០២៦ ▾ -> vertical list of all years)
 */
function StatsYearDropdown({
  yearsOrder = [],
  activeYear = '2026',
  activeYearKh = '២០២៦',
  onSelectYear,
  onOpenYearPortal
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDocDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const sortedYearsDesc = [...yearsOrder].sort((a, b) => Number(b) - Number(a));
  const latestYear = sortedYearsDesc[0] || activeYear;

  return (
    <div ref={wrapRef} className="oa-ak-year-wrap">
      <button
        type="button"
        className={`oa-ak-year-btn ${open ? 'oa-is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        title="ជ្រើសរើសឆ្នាំ"
      >
        <span className="oa-ak-sec-label-full">📅 ឆ្នាំ {activeYearKh}</span>
        <span className="oa-ak-sec-label-short">{activeYearKh}</span>
        <ChevronDown size={14} className={`oa-ak-chevron ${open ? 'oa-is-open' : ''}`} />
      </button>

      {open && (
        <div className="oa-ak-year-menu" role="listbox" aria-label="បញ្ជីឆ្នាំ">
          <div className="oa-ak-year-menu-head">ជ្រើសរើសឆ្នាំ</div>
          <div className="oa-ak-year-list">
            {sortedYearsDesc.map((yr) => {
              const isSelected = String(yr) === String(activeYear);
              const isLatest = String(yr) === String(latestYear);
              return (
                <button
                  key={yr}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`oa-ak-year-item ${isSelected ? 'oa-is-selected' : ''}`}
                  onClick={() => {
                    if (onSelectYear) onSelectYear(String(yr));
                    setOpen(false);
                  }}
                >
                  <span className="oa-ak-year-item-left">
                    <span>ឆ្នាំ {toKhmerDigits(yr)}</span>
                    {isLatest && <span className="oa-ak-year-latest-tag">បច្ចុប្បន្ន</span>}
                  </span>
                  {isSelected && <Check size={14} />}
                </button>
              );
            })}
          </div>
          {onOpenYearPortal && (
            <button
              type="button"
              className="oa-ak-year-manage-btn"
              onClick={() => {
                setOpen(false);
                onOpenYearPortal();
              }}
            >
              + បង្កើត / គ្រប់គ្រងឆ្នាំថ្មី...
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function formatSignedStatRiel(val) {
  const n = Math.round(Number(val) || 0);
  if (n === 0) return '0 ៛';
  return `${n > 0 ? '+' : '-'}${Math.abs(n).toLocaleString('en-US')} ៛`;
}

function formatSignedStatUsd(val) {
  const n = Number((Number(val) || 0).toFixed(2));
  if (n === 0) return '$0';
  const abs = Math.abs(n);
  const absStr = Number.isInteger(abs)
    ? abs.toLocaleString('en-US')
    : abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n > 0 ? '+' : '-'}$${absStr}`;
}

function formatStatPctBadge(pct) {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return '—';
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct}%`;
}

function SignedMoneyStack({ riel = 0, usd = 0, invertTone = false }) {
  const r = Math.round(Number(riel) || 0);
  const u = Number((Number(usd) || 0).toFixed(2));
  const primary = r !== 0 ? r : u;
  const isUp = primary > 0;
  const isDown = primary < 0;
  const toneClass =
    primary === 0
      ? 'oa-yoy-flat'
      : invertTone
        ? isUp
          ? 'oa-yoy-down'
          : 'oa-yoy-up'
        : isUp
          ? 'oa-yoy-up'
          : 'oa-yoy-down';
  return (
    <div className={`oa-ak-money-stack oa-yoy-diff-stack ${toneClass}`}>
      <span className="oa-ak-m-riel">
        {isUp ? '▲ ' : isDown ? '▼ ' : ''}
        {formatSignedStatRiel(r)}
      </span>
      {u !== 0 && <span className="oa-ak-m-usd">{formatSignedStatUsd(u)}</span>}
    </div>
  );
}

export default function OverallStatisticsView({
  multiYearState,
  isHistoricalLocked,
  mutateActiveYearState,
  onSelectYear,
  onOpenYearPortal,
  onJumpToMonth,
  onSelectSubTab,
  onResetRealData,
  onExportBackup,
  onImportBackup,
  canExportDocuments = true,
  canEditFullDocs = true
}) {
  // 0. Top-Level 3 Simple Sections ('finance' | 'ceremonies' | 'admin')
  const [sectionMode, setSectionMode] = useState('finance');

  // 1. Clean Sub-View Toggles inside each Section
  // Finance: 'summary' (តាមខែ) | 'details' (បញ្ជីលម្អិត) | 'comparison' (កើន/ថយ) | 'expenses' (ប្រភេទចំណាយ & អ្នកទទួលបន្ទុក)
  const [financeSubView, setFinanceSubView] = useState('summary');
  const [ceremonySubView, setCeremonySubView] = useState('summary'); // 'summary' | 'details' | 'comparison'
  const [personsSubView, setPersonsSubView] = useState('categories'); // 'categories' | 'persons'
  const [financeComparePair, setFinanceComparePair] = useState(null);
  const [financeCompareMetric, setFinanceCompareMetric] = useState('both'); // 'both' | 'income' | 'expense'
  const [ceremonyComparePair, setCeremonyComparePair] = useState(null);
  const [ceremonyCompareMetric, setCeremonyCompareMetric] = useState('both'); // 'both' | 'income' | 'expense' | 'balance'

  // 2. Unified Period State ('year' | 'semester1' | 'semester2' | 'month')
  const [periodMode, setPeriodMode] = useState('year');
  const [selectedMonthKey, setSelectedMonthKey] = useState('');

  // 3. Finance Filters (only used inside Detailed List)
  const [financeTypeFilter, setFinanceTypeFilter] = useState('all'); // 'all' | 'income' | 'expense'
  const [financeCatFilter, setFinanceCatFilter] = useState('all');
  const [financeSearch, setFinanceSearch] = useState('');

  // 4. Ceremonies Filters & Auto-Transfer Feedback Toast
  const [ceremonyFilter, setCeremonyFilter] = useState('all');
  const [ceremonyTypeFilter, setCeremonyTypeFilter] = useState('all'); // 'all' | 'income' | 'expense'
  const [ceremonySearch, setCeremonySearch] = useState('');
  const [ceremonyVisibleLimit, setCeremonyVisibleLimit] = useState(80);
  const [ceremonyTransferToast, setCeremonyTransferToast] = useState(null);
  const transferToastTimerRef = useRef(null);
  const cerCardsGridRef = useRef(null);
  const statsRestoreInputRef = useRef(null);

  const scrollCeremonyCards = (dir) => {
    const el = cerCardsGridRef.current;
    if (!el) return;
    const firstCard = el.querySelector('.oa-cer-box');
    const gap = parseFloat(window.getComputedStyle(el).gap) || 12;
    const step = firstCard ? firstCard.getBoundingClientRect().width + gap : Math.max(180, el.clientWidth / 4);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  useEffect(() => {
    return () => {
      if (transferToastTimerRef.current) clearTimeout(transferToastTimerRef.current);
    };
  }, []);

  const showCeremonyTransferToast = (toastObj) => {
    if (transferToastTimerRef.current) clearTimeout(transferToastTimerRef.current);
    setCeremonyTransferToast(toastObj);
    transferToastTimerRef.current = setTimeout(() => {
      setCeremonyTransferToast(null);
    }, 8000);
  };

  // 5. Responsible Persons & Categories Filters + Mountain/Graph/Comparison Stage Mode
  const [expenseStageMode, setExpenseStageMode] = useState('mountain'); // 'mountain' | 'graph' | 'comparison'
  const [expenseComparePair, setExpenseComparePair] = useState(null);
  const [graphChartStyle, setGraphChartStyle] = useState('area'); // 'area' | 'bar'
  const [activeGraphIdx, setActiveGraphIdx] = useState(null);
  const [personCatFilter, setPersonCatFilter] = useState('all');
  const [personSearch, setPersonSearch] = useState('');
  const [expandedPerson, setExpandedPerson] = useState(null);

  // 6. Administrative Letters Filters & Inline Add Form
  const [adminTypeFilter, setAdminTypeFilter] = useState('all');
  const [adminSearch, setAdminSearch] = useState('');
  const [showAddAdminForm, setShowAddAdminForm] = useState(false);
  const [adminDraft, setAdminDraft] = useState(() => ({
    letterType: 'transfer_authority',
    date: getTodayDDMMYYYY(),
    docNo: '',
    personName: '',
    subject: '',
    note: ''
  }));

  // 7. Safe 2-step reset confirm
  const [confirmReset, setConfirmReset] = useState(false);

  // Core Real-Data Aggregation
  const summary = useMemo(
    () => buildDetailedSummary(multiYearState, { periodMode, selectedMonthKey }),
    [multiYearState, periodMode, selectedMonthKey]
  );

  // Keep selectedMonthKey valid when switching years
  useEffect(() => {
    if (summary.effectiveMonthKey && !selectedMonthKey) {
      setSelectedMonthKey(summary.effectiveMonthKey);
    } else if (
      selectedMonthKey &&
      !summary.availableMonths.some((m) => m.monthKey === selectedMonthKey)
    ) {
      setSelectedMonthKey(summary.effectiveMonthKey || '');
    }
  }, [summary.effectiveMonthKey, summary.availableMonths, selectedMonthKey]);

  // Reset ceremony pagination & comparison overrides when active year changes
  useEffect(() => {
    setCeremonyVisibleLimit(80);
  }, [ceremonyFilter, ceremonyTypeFilter, ceremonySearch, summary.activeYear]);

  useEffect(() => {
    setFinanceComparePair(null);
    setCeremonyComparePair(null);
    setExpenseComparePair(null);
  }, [summary.activeYear]);

  // Cross-year Finance Comparison (Income, Expense, Closing Balance — 2 selected years, default last 2 years)
  const financeCompCatalog = useMemo(
    () =>
      buildAnnualBudgetComparisonCatalog(
        multiYearState?.yearsArchive,
        multiYearState?.yearsArchive?.[summary.activeYear]?.incomeExpense,
        summary.activeYear
      ),
    [multiYearState?.yearsArchive, summary.activeYear]
  );

  const [finCompYearA, finCompYearB] = useMemo(() => {
    if (
      Array.isArray(financeComparePair) &&
      financeComparePair.length === 2 &&
      financeComparePair[0] !== financeComparePair[1] &&
      financeCompCatalog.years.includes(financeComparePair[0]) &&
      financeCompCatalog.years.includes(financeComparePair[1])
    ) {
      return financeComparePair;
    }
    return getDefaultComparisonYearPair(financeCompCatalog.years, summary.activeYear);
  }, [financeComparePair, financeCompCatalog.years, summary.activeYear]);

  const finCompYearAKh = toKhmerDigits(finCompYearA);
  const finCompYearBKh = toKhmerDigits(finCompYearB);
  const finCompData = useMemo(
    () =>
      buildAnnualBudgetComparisonData(
        financeCompCatalog.byYear[finCompYearA],
        financeCompCatalog.byYear[finCompYearB],
        finCompYearA,
        finCompYearB
      ),
    [financeCompCatalog, finCompYearA, finCompYearB]
  );

  const finCompKpis = useMemo(() => {
    const a = financeCompCatalog.byYear[finCompYearA] || {};
    const b = financeCompCatalog.byYear[finCompYearB] || {};
    const pct = (va, vb) =>
      Number(va) ? Number((((Number(vb || 0) - Number(va)) / Math.abs(Number(va))) * 100).toFixed(1)) : null;
    return {
      incARiel: Number(a.totalIncomeRiel) || 0,
      incAUsd: Number(a.totalIncomeUsd) || 0,
      incBRiel: Number(b.totalIncomeRiel) || 0,
      incBUsd: Number(b.totalIncomeUsd) || 0,
      incDiffRiel: Math.round((Number(b.totalIncomeRiel) || 0) - (Number(a.totalIncomeRiel) || 0)),
      incDiffUsd: Number(((Number(b.totalIncomeUsd) || 0) - (Number(a.totalIncomeUsd) || 0)).toFixed(2)),
      incPct: pct(a.totalIncomeRiel, b.totalIncomeRiel),
      expARiel: Number(a.totalExpenseRiel) || 0,
      expAUsd: Number(a.totalExpenseUsd) || 0,
      expBRiel: Number(b.totalExpenseRiel) || 0,
      expBUsd: Number(b.totalExpenseUsd) || 0,
      expDiffRiel: Math.round((Number(b.totalExpenseRiel) || 0) - (Number(a.totalExpenseRiel) || 0)),
      expDiffUsd: Number(((Number(b.totalExpenseUsd) || 0) - (Number(a.totalExpenseUsd) || 0)).toFixed(2)),
      expPct: pct(a.totalExpenseRiel, b.totalExpenseRiel),
      closeARiel: Number(a.closingRiel) || 0,
      closeAUsd: Number(a.closingUsd) || 0,
      closeBRiel: Number(b.closingRiel) || 0,
      closeBUsd: Number(b.closingUsd) || 0,
      closeDiffRiel: Math.round((Number(b.closingRiel) || 0) - (Number(a.closingRiel) || 0)),
      closeDiffUsd: Number(((Number(b.closingUsd) || 0) - (Number(a.closingUsd) || 0)).toFixed(2)),
      closePct: pct(a.closingRiel, b.closingRiel)
    };
  }, [financeCompCatalog, finCompYearA, finCompYearB]);

  // Cross-year All-Ceremonies Comparison (Income, Expense, Net Balance across 2024, 2025, 2026, 2027+)
  const ceremonyCompCatalog = useMemo(
    () => buildAllCeremoniesComparisonCatalog(multiYearState?.yearsArchive, summary.activeYear),
    [multiYearState?.yearsArchive, summary.activeYear]
  );

  const [cerCompYearA, cerCompYearB] = useMemo(() => {
    if (
      Array.isArray(ceremonyComparePair) &&
      ceremonyComparePair.length === 2 &&
      ceremonyComparePair[0] !== ceremonyComparePair[1] &&
      ceremonyCompCatalog.years.includes(ceremonyComparePair[0]) &&
      ceremonyCompCatalog.years.includes(ceremonyComparePair[1])
    ) {
      return ceremonyComparePair;
    }
    return getDefaultComparisonYearPair(ceremonyCompCatalog.years, summary.activeYear);
  }, [ceremonyComparePair, ceremonyCompCatalog.years, summary.activeYear]);

  const cerCompYearAKh = toKhmerDigits(cerCompYearA);
  const cerCompYearBKh = toKhmerDigits(cerCompYearB);
  const cerCompData = useMemo(
    () => buildAllCeremoniesComparisonData(ceremonyCompCatalog, cerCompYearA, cerCompYearB),
    [ceremonyCompCatalog, cerCompYearA, cerCompYearB]
  );

  // Cross-year Expense Categories (5 Categories) Comparison — respects periodMode (Full Year / S1 / S2 / Same Month)
  const [expCompYearA, expCompYearB] = useMemo(() => {
    if (
      Array.isArray(expenseComparePair) &&
      expenseComparePair.length === 2 &&
      expenseComparePair[0] !== expenseComparePair[1] &&
      financeCompCatalog.years.includes(expenseComparePair[0]) &&
      financeCompCatalog.years.includes(expenseComparePair[1])
    ) {
      return expenseComparePair;
    }
    return getDefaultComparisonYearPair(financeCompCatalog.years, summary.activeYear);
  }, [expenseComparePair, financeCompCatalog.years, summary.activeYear]);

  const expCompYearAKh = toKhmerDigits(expCompYearA);
  const expCompYearBKh = toKhmerDigits(expCompYearB);
  const hasComparableExpenseYears =
    financeCompCatalog.years.length >= 2 && expCompYearA !== expCompYearB;

  const expenseCatCompData = useMemo(() => {
    const emptyRes = {
      rows: [],
      byId: {},
      totals: {
        countA: 0,
        rielA: 0,
        usdA: 0,
        countB: 0,
        rielB: 0,
        usdB: 0,
        diffCount: 0,
        diffRiel: 0,
        diffUsd: 0,
        pct: null
      }
    };
    if (!multiYearState?.yearsArchive || !expCompYearA || !expCompYearB) return emptyRes;

    const getSummaryForYear = (yr) => {
      const yrBundle = multiYearState.yearsArchive?.[yr];
      const yrMonths = yrBundle?.incomeExpense?.monthsData || {};
      const yrMonthKeys = Object.keys(yrMonths);

      if (periodMode === 'month' && selectedMonthKey) {
        const monthPrefix = String(selectedMonthKey).split(' ')[0] || '';
        const matchedKey = yrMonthKeys.find((k) => String(k).split(' ')[0] === monthPrefix);
        if (!matchedKey) {
          return {
            finance: { totalExpenseRiel: 0, totalExpenseUsd: 0, expenseEntryCount: 0 },
            personsAndCategories: { expenseCategories: [] }
          };
        }
        return buildDetailedSummary(
          { ...multiYearState, activeYear: yr },
          { periodMode: 'month', selectedMonthKey: matchedKey }
        );
      }

      return buildDetailedSummary(
        { ...multiYearState, activeYear: yr },
        { periodMode, selectedMonthKey: '' }
      );
    };

    const sumA = getSummaryForYear(expCompYearA);
    const sumB = getSummaryForYear(expCompYearB);
    const mapA = new Map((sumA?.personsAndCategories?.expenseCategories || []).map((c) => [c.id, c]));
    const mapB = new Map((sumB?.personsAndCategories?.expenseCategories || []).map((c) => [c.id, c]));

    const pct = (a, b) =>
      Number(a) > 0 ? Number((((Number(b || 0) - Number(a)) / Math.abs(Number(a))) * 100).toFixed(1)) : null;

    let countA = 0;
    let rielA = 0;
    let usdA = 0;
    let countB = 0;
    let rielB = 0;
    let usdB = 0;

    const byId = {};
    const rows = ALL_EXPENSE_CATEGORIES.map((cat) => {
      const ca = mapA.get(cat.id) || { count: 0, riel: 0, usd: 0 };
      const cb = mapB.get(cat.id) || { count: 0, riel: 0, usd: 0 };
      const cA = Number(ca.count) || 0;
      const rA = Number(ca.riel) || 0;
      const uA = Number((Number(ca.usd) || 0).toFixed(2));
      const cB = Number(cb.count) || 0;
      const rB = Number(cb.riel) || 0;
      const uB = Number((Number(cb.usd) || 0).toFixed(2));

      countA += cA;
      rielA += rA;
      usdA = Number((usdA + uA).toFixed(2));
      countB += cB;
      rielB += rB;
      usdB = Number((usdB + uB).toFixed(2));

      const rowObj = {
        id: cat.id,
        icon: cat.icon,
        label: cat.label,
        shortLabel: cat.shortLabel,
        color: cat.color,
        countA: cA,
        rielA: rA,
        usdA: uA,
        countB: cB,
        rielB: rB,
        usdB: uB,
        diffCount: cB - cA,
        diffRiel: Math.round(rB - rA),
        diffUsd: Number((uB - uA).toFixed(2)),
        pct: pct(rA, rB)
      };
      byId[cat.id] = rowObj;
      return rowObj;
    }).sort((x, y) => y.rielB - x.rielB || y.rielA - x.rielA);

    return {
      rows,
      byId,
      totals: {
        countA,
        rielA,
        usdA,
        countB,
        rielB,
        usdB,
        diffCount: countB - countA,
        diffRiel: Math.round(rielB - rielA),
        diffUsd: Number((usdB - usdA).toFixed(2)),
        pct: pct(rielA, rielB)
      }
    };
  }, [multiYearState, expCompYearA, expCompYearB, periodMode, selectedMonthKey]);

  const expensePeriodShortLabel =
    periodMode === 'year'
      ? 'ពេញមួយឆ្នាំ'
      : periodMode === 'semester1'
        ? 'ឆមាសទី ១'
        : periodMode === 'semester2'
          ? 'ឆមាសទី ២'
          : selectedMonthKey
            ? `ខែ${String(selectedMonthKey).split(' ')[0]}`
            : 'ប្រចាំខែ';

  const { finance, ceremonies, adminLetters, personsAndCategories } = summary;
  const safeAdminLetters = adminLetters || { totalCount: 0, byType: [], records: [] };

  const selectedAdminTypeObj = useMemo(
    () => (safeAdminLetters.byType || []).find((t) => t.id === adminTypeFilter) || null,
    [safeAdminLetters.byType, adminTypeFilter]
  );

  const displayedAdminRecords = useMemo(() => {
    let list = safeAdminLetters.records || [];
    if (adminTypeFilter !== 'all') {
      list = list.filter((r) => r.letterType === adminTypeFilter);
    }
    const q = adminSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          r.personName.toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q) ||
          r.docNo.toLowerCase().includes(q) ||
          r.date.toLowerCase().includes(q) ||
          r.note.toLowerCase().includes(q) ||
          r.typeLabel.toLowerCase().includes(q)
      );
    }
    return list;
  }, [safeAdminLetters.records, adminTypeFilter, adminSearch]);

  const handleAddAdminRecord = (e) => {
    e.preventDefault();
    if (isHistoricalLocked || !mutateActiveYearState) return;
    const personTrim = String(adminDraft.personName || '').trim();
    const subjectTrim = String(adminDraft.subject || '').trim();
    if (!personTrim && !subjectTrim) return;
    const meta =
      ADMIN_LETTER_TYPES.find((t) => t.id === adminDraft.letterType) || ADMIN_LETTER_TYPES[0];
    const newRec = {
      id: `adm-manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      letterType: meta.id,
      docNo: String(adminDraft.docNo || '').trim(),
      date: String(adminDraft.date || '').trim() || getTodayDDMMYYYY(),
      personName: personTrim || '—',
      subject: subjectTrim || meta.label,
      note: String(adminDraft.note || '').trim(),
      snapshot: null,
      createdAt: new Date().toISOString()
    };
    mutateActiveYearState((d) => {
      if (!d.adminLetters) d.adminLetters = {};
      if (!Array.isArray(d.adminLetters.records)) d.adminLetters.records = [];
      d.adminLetters.records.unshift(newRec);
    });
    setAdminDraft({
      letterType: meta.id,
      date: getTodayDDMMYYYY(),
      docNo: '',
      personName: '',
      subject: '',
      note: ''
    });
    setShowAddAdminForm(false);
  };

  const handleDeleteAdminRecord = (recId) => {
    if (isHistoricalLocked || !mutateActiveYearState) return;
    mutateActiveYearState((d) => {
      if (!d.adminLetters || !Array.isArray(d.adminLetters.records)) return;
      d.adminLetters.records = d.adminLetters.records.filter((r) => r.id !== recId);
    });
  };

  const handleOpenAdminRecordA4 = (rec) => {
    if (rec?.snapshot && !isHistoricalLocked && mutateActiveYearState) {
      mutateActiveYearState((d) => {
        if (!d.adminLetters) d.adminLetters = {};
        if (!d.adminLetters.sheets) d.adminLetters.sheets = {};
        if (!d.adminLetters.activeSheetIds) d.adminLetters.activeSheetIds = {};
        if (!Array.isArray(d.adminLetters.sheets[rec.letterType])) {
          const existing = JSON.parse(JSON.stringify(d.adminLetters[rec.letterType] || {}));
          existing._sheetId = existing._sheetId || `sheet-${rec.letterType}-1`;
          d.adminLetters.sheets[rec.letterType] = [existing];
        }
        const list = d.adminLetters.sheets[rec.letterType];
        const targetFp = getAdminDocFingerprint(rec.letterType, rec.snapshot);
        const existingIdx = list.findIndex(
          (sh) => getAdminDocFingerprint(rec.letterType, sh) === targetFp
        );
        let activeSheetObj;
        if (existingIdx >= 0) {
          activeSheetObj = list[existingIdx];
        } else {
          const restored = JSON.parse(JSON.stringify(rec.snapshot));
          restored._sheetId = `sheet-${rec.letterType}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          list.unshift(restored);
          activeSheetObj = restored;
        }
        d.adminLetters.activeSheetIds[rec.letterType] = activeSheetObj._sheetId;
        d.adminLetters[rec.letterType] = JSON.parse(JSON.stringify(activeSheetObj));
      });
    }
    onSelectSubTab('admin_letters', rec.letterType);
  };
  const isMultiMonth = periodMode !== 'month';

  // Effective Finance sub-view: single month supports 'details', 'comparison', and 'expenses'
  const activeFinanceView = isMultiMonth
    ? financeSubView
    : financeSubView === 'expenses' || financeSubView === 'comparison'
      ? financeSubView
      : 'details';

  // Period short label for natural Khmer readability
  const periodShortTag =
    periodMode === 'year'
      ? `ឆ្នាំ ${summary.activeYearKh}`
      : periodMode === 'semester1'
        ? 'ឆមាសទី ១'
        : periodMode === 'semester2'
          ? 'ឆមាសទី ២'
          : summary.periodLabel;

  // Plain-Khmer explanation of carried-over balance
  const openingText = useMemo(() => {
    const parts = [];
    if (finance.openingRiel !== 0) parts.push(formatRiel(finance.openingRiel));
    if (finance.openingUsd !== 0) parts.push(formatUsd(finance.openingUsd));
    if (parts.length === 0) return 'មិនមានប្រាក់សល់ពីមុន';
    return `រួមទាំងប្រាក់សល់ពីមុន៖ ${parts.join(' / ')}`;
  }, [finance.openingRiel, finance.openingUsd]);

  // ---- Filtered Finance Detailed Entries ----
  const displayedFinanceEntries = useMemo(() => {
    let list = finance.detailedEntries || [];
    if (financeTypeFilter === 'income') {
      list = list.filter((e) => e.incomeRiel > 0 || e.incomeUsd > 0);
    } else if (financeTypeFilter === 'expense') {
      list = list.filter((e) => e.expenseRiel > 0 || e.expenseUsd > 0);
    }

    if (financeCatFilter !== 'all' && financeTypeFilter === 'expense') {
      list = list.filter((e) => e.categoryId === financeCatFilter);
    }

    const q = financeSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.person.toLowerCase().includes(q) ||
          e.voucherNo.toLowerCase().includes(q) ||
          e.date.toLowerCase().includes(q) ||
          e.monthKey.toLowerCase().includes(q) ||
          e.categoryLabel.toLowerCase().includes(q)
      );
    }
    return list;
  }, [finance.detailedEntries, financeTypeFilter, financeCatFilter, financeSearch]);

  const filteredFinanceTotals = useMemo(() => {
    let incR = 0;
    let incU = 0;
    let expR = 0;
    let expU = 0;
    displayedFinanceEntries.forEach((e) => {
      incR += e.incomeRiel;
      incU += e.incomeUsd;
      expR += e.expenseRiel;
      expU += e.expenseUsd;
    });
    return {
      incR,
      incU: Number(incU.toFixed(2)),
      expR,
      expU: Number(expU.toFixed(2))
    };
  }, [displayedFinanceEntries]);

  // ---- Filtered Ceremony Records & Active Ceremony KPI Summary ----
  const selectedCeremonyObj = useMemo(
    () => (ceremonies.summaryRows || []).find((c) => c.id === ceremonyFilter) || null,
    [ceremonies.summaryRows, ceremonyFilter]
  );

  const activeYearIncomeExpense =
    multiYearState?.yearsArchive?.[summary.activeYear]?.incomeExpense || null;

  const ceremonyTransfers = useMemo(
    () => findCeremonyLedgerTransfers(activeYearIncomeExpense),
    [activeYearIncomeExpense]
  );

  const autoTargetMonth = useMemo(
    () => getAutoTransferTargetMonth(summary.activeYear),
    [summary.activeYear]
  );

  const buildCeremonyLedgerDescription = (cerLabel) => {
    const clean = String(cerLabel || '').trim();
    const withPrefix = /^(?:ពិធី)?បុណ្យ/.test(clean) ? clean : `បុណ្យ${clean}`;
    return `សមតុល្យ${withPrefix} ឆ្នាំ${summary.activeYearKh}`;
  };

  const handleTransferSingleCeremony = (ceremonyObj) => {
    if (isHistoricalLocked || !ceremonyObj || !mutateActiveYearState) return;
    const balR = Math.round(Number(ceremonyObj.balanceRiel) || 0);
    const balU = Number((Number(ceremonyObj.balanceUsd) || 0).toFixed(2));
    if (balR === 0 && balU === 0) return;

    // Prevent accidental double-counting if grand total was already transferred as a single combined row
    if (ceremonyTransfers.allCeremonies && !ceremonyTransfers.byCeremonyId[ceremonyObj.id]) {
      const allInfo = ceremonyTransfers.allCeremonies;
      showCeremonyTransferToast({
        tone: 'info',
        message: `«${ceremonyObj.shortLabel}» ត្រូវបានបញ្ចូលរួចហើយក្នុងសមតុល្យបុណ្យសរុប នៅខែ${allInfo.shortMonth} (ការពារកុំឱ្យស្ទួន ២ ដង)។`,
        monthKey: allInfo.monthKey,
        shortMonth: allInfo.shortMonth
      });
      return;
    }

    const existingInfo = ceremonyTransfers.byCeremonyId[ceremonyObj.id];
    const isAlreadySyncedExact =
      existingInfo &&
      Math.round(existingInfo.balanceRiel) === balR &&
      Number(existingInfo.balanceUsd.toFixed(2)) === balU;

    if (isAlreadySyncedExact) {
      if (onJumpToMonth) onJumpToMonth(existingInfo.monthKey);
      return;
    }

    let result = null;
    mutateActiveYearState((draft) => {
      if (!draft.incomeExpense) draft.incomeExpense = { monthsData: {} };
      result = upsertCeremonyBalanceToMonthlyLedger(draft.incomeExpense, summary.activeYear, {
        sourceId: ceremonyObj.id,
        description: buildCeremonyLedgerDescription(ceremonyObj.shortLabel || ceremonyObj.label),
        balanceRiel: balR,
        balanceUsd: balU
      });
    });

    if (result) {
      showCeremonyTransferToast({
        tone: 'success',
        message:
          result.action === 'updated'
            ? `បានធ្វើបច្ចុប្បន្នភាព «${ceremonyObj.shortLabel}» ក្នុងបញ្ជី ខែ${result.shortMonthName} ឆ្នាំ${summary.activeYearKh} រួចរាល់!`
            : `បានបញ្ចូលសមតុល្យ «${ceremonyObj.shortLabel}» ចូលក្នុងបញ្ជី ខែ${result.shortMonthName} ឆ្នាំ${summary.activeYearKh} ដោយស្វ័យប្រវត្តិ!`,
        monthKey: result.monthKey,
        shortMonth: result.shortMonthName
      });
    }
  };

  const handleTransferBalanceCard = () => {
    if (isHistoricalLocked || !mutateActiveYearState) return;
    if (selectedCeremonyObj) {
      handleTransferSingleCeremony(selectedCeremonyObj);
      return;
    }

    const nonZeroRows = (ceremonies.summaryRows || []).filter(
      (c) => (Number(c.balanceRiel) || 0) !== 0 || (Number(c.balanceUsd) || 0) !== 0
    );
    const grandR = Math.round(Number(ceremonies.grandBalanceRiel) || 0);
    const grandU = Number((Number(ceremonies.grandBalanceUsd) || 0).toFixed(2));
    if (nonZeroRows.length === 0 && grandR === 0 && grandU === 0) return;

    const transferredIndividualRows = nonZeroRows.filter((c) =>
      Boolean(ceremonyTransfers.byCeremonyId[c.id])
    );

    // Case A: No individual ceremonies transferred yet -> insert/update 1 clean combined balance row
    if (transferredIndividualRows.length === 0) {
      const existingAll = ceremonyTransfers.allCeremonies;
      const isExactAll =
        existingAll &&
        Math.round(existingAll.balanceRiel) === grandR &&
        Number(existingAll.balanceUsd.toFixed(2)) === grandU;
      if (isExactAll) {
        if (onJumpToMonth) onJumpToMonth(existingAll.monthKey);
        return;
      }

      let result = null;
      mutateActiveYearState((draft) => {
        if (!draft.incomeExpense) draft.incomeExpense = { monthsData: {} };
        result = upsertCeremonyBalanceToMonthlyLedger(draft.incomeExpense, summary.activeYear, {
          sourceId: CEREMONY_ALL_TRANSFER_ID,
          description: `សមតុល្យកម្មវិធីបុណ្យសរុប ឆ្នាំ${summary.activeYearKh}`,
          balanceRiel: grandR,
          balanceUsd: grandU
        });
      });

      if (result) {
        showCeremonyTransferToast({
          tone: 'success',
          message:
            result.action === 'updated'
              ? `បានធ្វើបច្ចុប្បន្នភាព «សមតុល្យកម្មវិធីបុណ្យសរុប» ក្នុងបញ្ជី ខែ${result.shortMonthName} ឆ្នាំ${summary.activeYearKh} រួចរាល់!`
              : `បានបញ្ចូល «សមតុល្យកម្មវិធីបុណ្យសរុប» ចូលក្នុងបញ្ជី ខែ${result.shortMonthName} ឆ្នាំ${summary.activeYearKh} ដោយស្វ័យប្រវត្តិ!`,
          monthKey: result.monthKey,
          shortMonth: result.shortMonthName
        });
      }
      return;
    }

    // Case B: Some or all individual ceremonies were already transferred -> sync remaining/outdated ones without double-counting!
    const allSyncedExact = nonZeroRows.every((c) => {
      const tr = ceremonyTransfers.byCeremonyId[c.id];
      return (
        tr &&
        Math.round(tr.balanceRiel) === Math.round(Number(c.balanceRiel) || 0) &&
        Number(tr.balanceUsd.toFixed(2)) === Number((Number(c.balanceUsd) || 0).toFixed(2))
      );
    });

    if (allSyncedExact) {
      const firstTr = ceremonyTransfers.byCeremonyId[nonZeroRows[0].id];
      if (firstTr && onJumpToMonth) onJumpToMonth(firstTr.monthKey);
      return;
    }

    let insertedCount = 0;
    let updatedCount = 0;
    let lastResult = null;
    mutateActiveYearState((draft) => {
      if (!draft.incomeExpense) draft.incomeExpense = { monthsData: {} };
      nonZeroRows.forEach((c) => {
        const res = upsertCeremonyBalanceToMonthlyLedger(draft.incomeExpense, summary.activeYear, {
          sourceId: c.id,
          description: buildCeremonyLedgerDescription(c.shortLabel || c.label),
          balanceRiel: Math.round(Number(c.balanceRiel) || 0),
          balanceUsd: Number((Number(c.balanceUsd) || 0).toFixed(2))
        });
        if (res) {
          lastResult = res;
          if (res.action === 'inserted') insertedCount += 1;
          else if (res.action === 'updated') updatedCount += 1;
        }
      });
    });

    if (lastResult) {
      const summaryMsg =
        insertedCount > 0
          ? `បានបញ្ចូលបុណ្យនៅសល់ ${toKhmerDigits(insertedCount)} កម្មវិធី ចូលបញ្ជី ខែ${lastResult.shortMonthName} ឆ្នាំ${summary.activeYearKh} រួចរាល់ (មិនស្ទួនជាមួយបុណ្យដែលបានបញ្ចូលរួច)!`
          : `បានធ្វើបច្ចុប្បន្នភាពសមតុល្យបុណ្យទាំង ${toKhmerDigits(updatedCount)} កម្មវិធី ក្នុងបញ្ជីប្រចាំខែរួចរាល់!`;
      showCeremonyTransferToast({
        tone: 'success',
        message: summaryMsg,
        monthKey: lastResult.monthKey,
        shortMonth: lastResult.shortMonthName
      });
    }
  };

  const activeCeremonyKpis = selectedCeremonyObj
    ? {
        scopeLabel: selectedCeremonyObj.label,
        shortLabel: selectedCeremonyObj.shortLabel,
        incomeRiel: selectedCeremonyObj.incomeRiel,
        incomeUsd: selectedCeremonyObj.incomeUsd,
        incomeCount: selectedCeremonyObj.incomeCount,
        expenseRiel: selectedCeremonyObj.expenseRiel,
        expenseUsd: selectedCeremonyObj.expenseUsd,
        expenseCount: selectedCeremonyObj.expenseCount,
        balanceRiel: selectedCeremonyObj.balanceRiel,
        balanceUsd: selectedCeremonyObj.balanceUsd,
        isDeficit: selectedCeremonyObj.isDeficit,
        recordCount: selectedCeremonyObj.recordCount
      }
    : {
        scopeLabel: 'កម្មវិធីបុណ្យទាំងអស់',
        shortLabel: 'បុណ្យទាំងអស់',
        incomeRiel: ceremonies.grandIncomeRiel,
        incomeUsd: ceremonies.grandIncomeUsd,
        incomeCount: ceremonies.grandIncomeCount,
        expenseRiel: ceremonies.grandExpenseRiel,
        expenseUsd: ceremonies.grandExpenseUsd,
        expenseCount: ceremonies.grandExpenseCount,
        balanceRiel: ceremonies.grandBalanceRiel,
        balanceUsd: ceremonies.grandBalanceUsd,
        isDeficit: ceremonies.grandIsDeficit,
        recordCount: ceremonies.totalRecordsCount
      };

  const displayedCeremonyRecords = useMemo(() => {
    let list = ceremonies.allRecords || [];
    if (ceremonyFilter !== 'all') {
      list = list.filter((r) => r.ceremonyId === ceremonyFilter);
    }
    if (ceremonyTypeFilter === 'income') {
      list = list.filter((r) => (r.incomeRiel || 0) > 0 || (r.incomeUsd || 0) > 0 || r.entryType !== 'expense');
    } else if (ceremonyTypeFilter === 'expense') {
      list = list.filter((r) => (r.expenseRiel || 0) > 0 || (r.expenseUsd || 0) > 0 || r.entryType === 'expense');
    }
    const q = ceremonySearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.groupLabel.toLowerCase().includes(q) ||
          r.ceremonyLabel.toLowerCase().includes(q) ||
          r.note.toLowerCase().includes(q)
      );
    }
    return list;
  }, [ceremonies.allRecords, ceremonyFilter, ceremonyTypeFilter, ceremonySearch]);

  const filteredCeremonyTotals = useMemo(() => {
    let incR = 0;
    let incU = 0;
    let expR = 0;
    let expU = 0;
    displayedCeremonyRecords.forEach((r) => {
      incR += Number(r.incomeRiel) || 0;
      incU += Number(r.incomeUsd) || 0;
      expR += Number(r.expenseRiel) || 0;
      expU += Number(r.expenseUsd) || 0;
    });
    incU = Number(incU.toFixed(2));
    expU = Number(expU.toFixed(2));
    return {
      incR,
      incU,
      expR,
      expU,
      balR: incR - expR,
      balU: Number((incU - expU).toFixed(2))
    };
  }, [displayedCeremonyRecords]);

  // ---- 5-Box Expense Mountain (Sorted by Riel Desc -> Arranged [#4, #3, #1, #2, #5]) ----
  const mountainCategories = useMemo(() => {
    const ranked = (personsAndCategories.expenseCategories || []).map((cat, idx) => ({
      ...cat,
      rank: idx + 1
    }));
    if (ranked.length === 5) {
      return [ranked[3], ranked[2], ranked[0], ranked[1], ranked[4]];
    }
    return ranked;
  }, [personsAndCategories.expenseCategories]);

  const selectedCategoryObj = useMemo(
    () =>
      (personsAndCategories.expenseCategories || []).find((c) => c.id === personCatFilter) ||
      null,
    [personsAndCategories.expenseCategories, personCatFilter]
  );

  // ---- Filtered Expense Items for the Selected Mountain Box (or All 5) ----
  const displayedCategoryExpenseItems = useMemo(() => {
    let list = (finance.detailedEntries || []).filter(
      (e) => e.expenseRiel > 0 || e.expenseUsd > 0
    );
    if (personCatFilter !== 'all') {
      list = list.filter((e) => e.categoryId === personCatFilter);
    }
    const q = personSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.person.toLowerCase().includes(q) ||
          e.voucherNo.toLowerCase().includes(q) ||
          e.date.toLowerCase().includes(q) ||
          e.monthKey.toLowerCase().includes(q) ||
          e.categoryShort.toLowerCase().includes(q)
      );
    }
    return list;
  }, [finance.detailedEntries, personCatFilter, personSearch]);

  const displayedCategoryTotals = useMemo(() => {
    const riel = displayedCategoryExpenseItems.reduce((s, e) => s + e.expenseRiel, 0);
    const usd = Number(
      displayedCategoryExpenseItems.reduce((s, e) => s + e.expenseUsd, 0).toFixed(2)
    );
    return { riel, usd };
  }, [displayedCategoryExpenseItems]);

  // ---- Interactive Graph Data for the 6 Left Switch Boxes (Total + 5 Categories) ----
  const graphData = useMemo(() => {
    const isAll = personCatFilter === 'all';
    const accent = isAll ? '#dc2626' : selectedCategoryObj?.color || '#d97706';
    const title = isAll
      ? '💸 ចំណាយសរុប'
      : `${selectedCategoryObj?.icon || ''} ${selectedCategoryObj?.shortLabel || ''}`.trim();
    const totalRiel = isAll ? finance.totalExpenseRiel : selectedCategoryObj?.riel || 0;
    const totalUsd = isAll ? finance.totalExpenseUsd : selectedCategoryObj?.usd || 0;
    const totalCount = isAll ? finance.expenseEntryCount : selectedCategoryObj?.count || 0;

    const allExpenses = (finance.detailedEntries || []).filter(
      (e) => e.expenseRiel > 0 || e.expenseUsd > 0
    );

    let points = [];
    let subtitle = '';
    let clickableCategoryBars = false;

    if (isMultiMonth) {
      // Multi-month mode: monthly trend across all months in active period
      subtitle = `និន្នាការតាមខែនីមួយៗ (${summary.periodLabel})`;
      const byMonth = new Map();
      (finance.monthlyBreakdown || []).forEach((m) => {
        byMonth.set(m.monthKey, {
          key: m.monthKey,
          shortLabel: m.shortLabel,
          fullLabel: `ខែ${m.monthKey}`,
          riel: 0,
          usd: 0,
          count: 0,
          color: accent
        });
      });

      allExpenses.forEach((e) => {
        if (!isAll && e.categoryId !== personCatFilter) return;
        const slot = byMonth.get(e.monthKey);
        if (slot) {
          slot.riel += e.expenseRiel;
          slot.usd = Number((slot.usd + e.expenseUsd).toFixed(2));
          slot.count += 1;
        }
      });
      points = Array.from(byMonth.values());
    } else if (isAll) {
      // Single-month + Total selected: compare the 5 categories in this month
      subtitle = `ប្រៀបធៀបទាំង ៥ ប្រភេទ (${summary.periodLabel})`;
      clickableCategoryBars = true;
      points = (personsAndCategories.expenseCategories || []).map((c) => ({
        key: c.id,
        categoryId: c.id,
        shortLabel: c.shortLabel,
        fullLabel: `${c.icon} ${c.shortLabel}`,
        riel: c.riel,
        usd: c.usd,
        count: c.count,
        color: c.color
      }));
    } else {
      // Single-month + specific category selected: compare individual vouchers
      subtitle = `ប្រៀបធៀបបុងចំណាយក្នុង${summary.periodLabel}`;
      const catRecs = allExpenses.filter((e) => e.categoryId === personCatFilter);
      points = catRecs.slice(0, 12).map((e, idx) => ({
        key: e.id,
        shortLabel: e.voucherNo ? `#${formatVoucherNo(e.voucherNo)}` : `#${toKhmerDigits(idx + 1)}`,
        fullLabel: e.cleanDesc || `បុង #${idx + 1}`,
        riel: e.expenseRiel,
        usd: e.expenseUsd,
        count: 1,
        color: accent
      }));
    }

    const maxRiel = points.reduce((m, p) => Math.max(m, p.riel), 0);
    const nonZeroPoints = points.filter((p) => p.riel > 0);
    const peakPoint =
      nonZeroPoints.length > 0
        ? nonZeroPoints.reduce((best, p) => (p.riel > best.riel ? p : best), nonZeroPoints[0])
        : null;
    const avgRiel =
      nonZeroPoints.length > 0
        ? Math.round(nonZeroPoints.reduce((s, p) => s + p.riel, 0) / nonZeroPoints.length)
        : 0;

    return {
      isAll,
      accent,
      title,
      subtitle,
      totalRiel,
      totalUsd,
      totalCount,
      points,
      maxRiel,
      peakPoint,
      avgRiel,
      clickableCategoryBars
    };
  }, [
    personCatFilter,
    selectedCategoryObj,
    finance.totalExpenseRiel,
    finance.totalExpenseUsd,
    finance.expenseEntryCount,
    finance.detailedEntries,
    finance.monthlyBreakdown,
    isMultiMonth,
    summary.periodLabel,
    personsAndCategories.expenseCategories
  ]);

  // Reset active graph highlight when switching category or period
  useEffect(() => {
    setActiveGraphIdx(null);
  }, [personCatFilter, periodMode, selectedMonthKey, expenseStageMode]);

  // ---- Filtered Responsible Persons ----
  const displayedPersons = useMemo(() => {
    const q = personSearch.trim().toLowerCase();
    return (personsAndCategories.persons || [])
      .map((p) => {
        let recs = p.records || [];
        if (personCatFilter !== 'all') {
          recs = recs.filter((r) => r.categoryId === personCatFilter);
        }
        if (q) {
          const nameMatches = p.person.toLowerCase().includes(q);
          if (!nameMatches) {
            recs = recs.filter(
              (r) =>
                r.description.toLowerCase().includes(q) ||
                r.monthKey.toLowerCase().includes(q) ||
                r.voucherNo.toLowerCase().includes(q)
            );
          }
        }
        const riel = recs.reduce((s, r) => s + r.expenseRiel, 0);
        const usd = Number(recs.reduce((s, r) => s + r.expenseUsd, 0).toFixed(2));
        return {
          ...p,
          filteredRecords: recs,
          filteredCount: recs.length,
          filteredRiel: riel,
          filteredUsd: usd
        };
      })
      .filter((p) => p.filteredCount > 0)
      .sort((a, b) => b.filteredCount - a.filteredCount || b.filteredRiel - a.filteredRiel);
  }, [personsAndCategories.persons, personCatFilter, personSearch]);

  const filteredPersonsTotals = useMemo(() => {
    const count = displayedPersons.reduce((s, p) => s + p.filteredCount, 0);
    const riel = displayedPersons.reduce((s, p) => s + p.filteredRiel, 0);
    const usd = Number(displayedPersons.reduce((s, p) => s + p.filteredUsd, 0).toFixed(2));
    return { count, riel, usd };
  }, [displayedPersons]);

  const [statsExcelProgress, setStatsExcelProgress] = useState(null);

  useEffect(() => {
    if (!statsExcelProgress) return undefined;
    const iv = window.setInterval(() => {
      setStatsExcelProgress((prev) =>
        prev
          ? {
              ...prev,
              elapsedSec: Number(((Date.now() - prev.startedAt) / 1000).toFixed(1))
            }
          : prev
      );
    }, 200);
    return () => window.clearInterval(iv);
  }, [statsExcelProgress?.startedAt]);

  // ---- Export Styled Excel (.xlsx) matching the EXACT Active View & Active Filters on Screen ----
  const handleExportExcel = async () => {
    if (statsExcelProgress) return;
    const startedAt = Date.now();
    setStatsExcelProgress({
      pct: 3,
      label: 'កំពុងត្រៀមបង្កើតតារាង Excel...',
      startedAt,
      elapsedSec: 0
    });
    const pushExcelProgress = ({ pct, label }) => {
      setStatsExcelProgress((prev) => {
        if (!prev) return prev;
        const safePct = Math.max(prev.pct, Math.min(100, Math.round(Number(pct) || prev.pct)));
        return {
          ...prev,
          pct: safePct,
          label: label || prev.label,
          elapsedSec: Number(((Date.now() - prev.startedAt) / 1000).toFixed(1))
        };
      });
    };
    const exportWithProgress = (opts) =>
      exportStatisticsToExcelXlsx({ ...opts, onProgress: pushExcelProgress });

    try {
    const periodTitleKh = summary.periodLabel || `ឆ្នាំ${summary.activeYearKh}`;
    const RIEL_FMT = '#,##0" ៛"';
    const USD_FMT = '"$"#,##0.00';

    // 1A-ExpYoY. Finance -> Expense Categories Cross-Year Comparison
    if (
      sectionMode === 'finance' &&
      activeFinanceView === 'expenses' &&
      expenseStageMode === 'comparison'
    ) {
      await exportWithProgress({
        filename: `ស្ថិតិប្រៀបធៀបប្រភេទចំណាយទាំង៥ (${expCompYearAKh}-${expCompYearBKh}).xlsx`,
        sheetName: `ប្រភេទចំណាយ ${expCompYearA}-${expCompYearB}`,
        title: `ស្ថិតិប្រៀបធៀបប្រភេទចំណាយទាំង ៥ (${expCompYearAKh}–${expCompYearBKh})`,
        subtitle: `វត្តខេមវ័ន (បឹងស្នាយ) • ${expensePeriodShortLabel}`,
        accentHex: 'B45309',
        kpis: [
          {
            label: `ចំណាយសរុប ឆ្នាំ ${expCompYearAKh}`,
            value: `${formatRiel(expenseCatCompData.totals.rielA)} / ${formatUsd(expenseCatCompData.totals.usdA)}`
          },
          {
            label: `ចំណាយសរុប ឆ្នាំ ${expCompYearBKh}`,
            value: `${formatRiel(expenseCatCompData.totals.rielB)} / ${formatUsd(expenseCatCompData.totals.usdB)}`
          },
          {
            label: `កើន/ថយ ចំណាយ (${expCompYearAKh}→${expCompYearBKh})`,
            value: `${formatSignedStatRiel(expenseCatCompData.totals.diffRiel)} / ${formatSignedStatUsd(expenseCatCompData.totals.diffUsd)} (${formatStatPctBadge(expenseCatCompData.totals.pct)})`
          }
        ],
        headers: [
          'ល.រ',
          'ប្រភេទចំណាយ',
          `លើក (${expCompYearAKh})`,
          `ឆ្នាំ ${expCompYearAKh} (៛)`,
          `ឆ្នាំ ${expCompYearAKh} ($)`,
          `លើក (${expCompYearBKh})`,
          `ឆ្នាំ ${expCompYearBKh} (៛)`,
          `ឆ្នាំ ${expCompYearBKh} ($)`,
          'កើន/ថយ (៛)',
          'កើន/ថយ ($)',
          'ភាគរយ'
        ],
        rows: expenseCatCompData.rows.map((r, idx) => [
          idx + 1,
          r.shortLabel,
          r.countA,
          r.rielA,
          r.usdA,
          r.countB,
          r.rielB,
          r.usdB,
          r.diffRiel,
          r.diffUsd,
          formatStatPctBadge(r.pct)
        ]),
        totalsRow: [
          '',
          'សរុបចំណាយទាំង ៥ ប្រភេទ',
          expenseCatCompData.totals.countA,
          expenseCatCompData.totals.rielA,
          expenseCatCompData.totals.usdA,
          expenseCatCompData.totals.countB,
          expenseCatCompData.totals.rielB,
          expenseCatCompData.totals.usdB,
          expenseCatCompData.totals.diffRiel,
          expenseCatCompData.totals.diffUsd,
          formatStatPctBadge(expenseCatCompData.totals.pct)
        ],
        alignments: ['center', 'left', 'center', 'right', 'right', 'center', 'right', 'right', 'right', 'right', 'center'],
        numFmts: ['', '', '#,##0', RIEL_FMT, USD_FMT, '#,##0', RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT, '']
      });
      return;
    }

    // 1A-YoY. Finance -> Cross-Year Comparison (Income & Expense by Month)
    if (sectionMode === 'finance' && activeFinanceView === 'comparison') {
      await exportWithProgress({
        filename: `ស្ថិតិប្រៀបធៀបចំណូល-ចំណាយប្រចាំឆ្នាំ (${finCompYearAKh}-${finCompYearBKh}).xlsx`,
        sheetName: `ប្រៀបធៀប ${finCompYearA}-${finCompYearB}`,
        title: `ស្ថិតិប្រៀបធៀបចំណូល-ចំណាយប្រចាំឆ្នាំ (${finCompYearAKh}–${finCompYearBKh}) — វត្តខេមវ័ន`,
        subtitle: `ប្រៀបធៀប ឆ្នាំ ${finCompYearAKh} និង ឆ្នាំ ${finCompYearBKh}`,
        accentHex: '0D0A6E',
        kpis: [
          {
            label: `កើន/ថយ ចំណូល (${finCompYearAKh}→${finCompYearBKh})`,
            value: `${formatSignedStatRiel(finCompKpis.incDiffRiel)} / ${formatSignedStatUsd(finCompKpis.incDiffUsd)}`
          },
          {
            label: `កើន/ថយ ចំណាយ (${finCompYearAKh}→${finCompYearBKh})`,
            value: `${formatSignedStatRiel(finCompKpis.expDiffRiel)} / ${formatSignedStatUsd(finCompKpis.expDiffUsd)}`
          },
          {
            label: `កើន/ថយ សមតុល្យចុងឆ្នាំ`,
            value: `${formatSignedStatRiel(finCompKpis.closeDiffRiel)} / ${formatSignedStatUsd(finCompKpis.closeDiffUsd)}`
          }
        ],
        headers: [
          'ល.រ',
          'ខែ',
          `ចំណូល ${finCompYearAKh} (៛)`,
          `ចំណូល ${finCompYearAKh} ($)`,
          `ចំណូល ${finCompYearBKh} (៛)`,
          `ចំណូល ${finCompYearBKh} ($)`,
          'កើន/ថយ ចំណូល (៛)',
          `ចំណាយ ${finCompYearAKh} (៛)`,
          `ចំណាយ ${finCompYearAKh} ($)`,
          `ចំណាយ ${finCompYearBKh} (៛)`,
          `ចំណាយ ${finCompYearBKh} ($)`,
          'កើន/ថយ ចំណាយ (៛)'
        ],
        rows: finCompData.monthlyRows.map((m) => [
          m.monthIndex,
          m.monthLabel,
          m.incARiel,
          m.incAUsd,
          m.incBRiel,
          m.incBUsd,
          m.incDiffRiel,
          m.expARiel,
          m.expAUsd,
          m.expBRiel,
          m.expBUsd,
          m.expDiffRiel
        ]),
        totalsRow: [
          '',
          'សរុបប្រចាំឆ្នាំ',
          finCompData.monthlyTotals.incARiel,
          finCompData.monthlyTotals.incAUsd,
          finCompData.monthlyTotals.incBRiel,
          finCompData.monthlyTotals.incBUsd,
          finCompData.monthlyTotals.incDiffRiel,
          finCompData.monthlyTotals.expARiel,
          finCompData.monthlyTotals.expAUsd,
          finCompData.monthlyTotals.expBRiel,
          finCompData.monthlyTotals.expBUsd,
          finCompData.monthlyTotals.expDiffRiel
        ],
        alignments: ['center', 'left', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right'],
        numFmts: ['', '', RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT, RIEL_FMT, RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT, RIEL_FMT]
      });
      return;
    }

    // 1A. Finance -> Monthly Summary (matches the 6-col Monthly Summary table shown on screen)
    if (sectionMode === 'finance' && activeFinanceView === 'summary') {
      const mRows = finance.monthlyBreakdown || [];
      await exportWithProgress({
        filename: `ស្ថិតិសង្ខេបចំណូល-ចំណាយតាមខែ ${periodTitleKh}.xlsx`,
        sheetName: 'សង្ខេបតាមខែ',
        title: `ស្ថិតិសង្ខេបចំណូល-ចំណាយតាមខែ — វត្តខេមវ័ន (បឹងស្នាយ)`,
        subtitle: `${summary.periodLabel} • ${openingText}`,
        accentHex: '0F766E',
        kpis: [
          {
            label: 'ចំណូលសរុប',
            value: `${formatRiel(finance.totalIncomeRiel)} / ${formatUsd(finance.totalIncomeUsd)}`
          },
          {
            label: 'ចំណាយសរុប',
            value: `${formatRiel(finance.totalExpenseRiel)} / ${formatUsd(finance.totalExpenseUsd)}`
          },
          {
            label: 'ប្រាក់នៅសល់',
            value: `${formatRiel(finance.endingBalanceRiel)} / ${formatUsd(finance.endingBalanceUsd)}`
          }
        ],
        headers: [
          'ល.រ',
          'ខែ-ឆ្នាំ',
          'ចំនួនលើក',
          'ចំណូល (រៀល)',
          'ចំណូល ($)',
          'ចំណាយ (រៀល)',
          'ចំណាយ ($)',
          'ប្រាក់នៅសល់ (រៀល)',
          'ប្រាក់នៅសល់ ($)'
        ],
        rows: mRows.map((m, idx) => [
          idx + 1,
          `ខែ${m.monthKey}`,
          m.entryCount,
          m.incomeRiel,
          m.incomeUsd,
          m.expenseRiel,
          m.expenseUsd,
          m.endingRiel,
          m.endingUsd
        ]),
        totalsRow: [
          '',
          `សរុបរួម (${toKhmerDigits(mRows.length)} ខែ)`,
          mRows.reduce((s, m) => s + (Number(m.entryCount) || 0), 0),
          finance.totalIncomeRiel,
          finance.totalIncomeUsd,
          finance.totalExpenseRiel,
          finance.totalExpenseUsd,
          finance.endingBalanceRiel,
          finance.endingBalanceUsd
        ],
        alignments: ['center', 'left', 'center', 'right', 'right', 'right', 'right', 'right', 'right'],
        numFmts: ['', '', '#,##0', RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT]
      });
      return;
    }

    // 1B. Finance -> Detailed Ledger Entries
    if (sectionMode === 'finance' && activeFinanceView === 'details') {
      const totIncR = displayedFinanceEntries.reduce((s, e) => s + (Number(e.incomeRiel) || 0), 0);
      const totIncU = Number(
        displayedFinanceEntries.reduce((s, e) => s + (Number(e.incomeUsd) || 0), 0).toFixed(2)
      );
      const totExpR = displayedFinanceEntries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
      const totExpU = Number(
        displayedFinanceEntries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0).toFixed(2)
      );
      await exportWithProgress({
        filename: `ស្ថិតិបញ្ជីចំណូល-ចំណាយលម្អិត ${periodTitleKh}.xlsx`,
        sheetName: 'បញ្ជីលម្អិត',
        title: `បញ្ជីចំណូល-ចំណាយលម្អិត — វត្តខេមវ័ន (បឹងស្នាយ)`,
        subtitle: `${summary.periodLabel} • សរុប ${toKhmerDigits(displayedFinanceEntries.length)} ខ្ទង់`,
        accentHex: '0F766E',
        kpis: [
          { label: 'ចំណូលតាមតារាង', value: `${formatRiel(totIncR)} / ${formatUsd(totIncU)}` },
          { label: 'ចំណាយតាមតារាង', value: `${formatRiel(totExpR)} / ${formatUsd(totExpU)}` },
          {
            label: 'សមតុល្យសរុប',
            value: `${formatRiel(finance.endingBalanceRiel)} / ${formatUsd(finance.endingBalanceUsd)}`
          }
        ],
        headers: [
          'ល.រ',
          'ប្រភេទ',
          'ខែ-ឆ្នាំ',
          'លេខបុង',
          'កាលបរិច្ឆេទ',
          'បរិយាយលម្អិត',
          'អ្នកទទួលបន្ទុក',
          'ប្រភេទចំណាយ',
          'ចំណូល (រៀល)',
          'ចំណូល ($)',
          'ចំណាយ (រៀល)',
          'ចំណាយ ($)'
        ],
        rows: displayedFinanceEntries.map((e, idx) => [
          idx + 1,
          e.kind === 'income' ? 'ចំណូល' : e.kind === 'expense' ? 'ចំណាយ' : 'ចំណូល-ចំណាយ',
          e.monthKey,
          e.voucherNo ? formatVoucherNo(e.voucherNo) : '',
          e.date,
          e.cleanDesc,
          e.person,
          e.categoryLabel,
          e.incomeRiel,
          e.incomeUsd,
          e.expenseRiel,
          e.expenseUsd
        ]),
        totalsRow: [
          '',
          'សរុបរួម',
          '',
          '',
          '',
          `${toKhmerDigits(displayedFinanceEntries.length)} ខ្ទង់`,
          '',
          '',
          totIncR,
          totIncU,
          totExpR,
          totExpU
        ],
        alignments: [
          'center',
          'center',
          'center',
          'center',
          'center',
          'left',
          'left',
          'left',
          'right',
          'right',
          'right',
          'right'
        ],
        numFmts: ['', '', '', '', '', '', '', '', RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT]
      });
      return;
    }

    // 2A-YoY. Ceremonies -> Cross-Year Comparison (Income, Expense, Balance across all ceremonies)
    if (sectionMode === 'ceremonies' && ceremonySubView === 'comparison') {
      await exportWithProgress({
        filename: `ស្ថិតិប្រៀបធៀបកម្មវិធីបុណ្យ (${cerCompYearAKh}-${cerCompYearBKh}).xlsx`,
        sheetName: `ប្រៀបធៀបបុណ្យ ${cerCompYearA}-${cerCompYearB}`,
        title: `ស្ថិតិប្រៀបធៀបចំណូល-ចំណាយកម្មវិធីបុណ្យ (${cerCompYearAKh}–${cerCompYearBKh})`,
        subtitle: `វត្តខេមវ័ន (បឹងស្នាយ) • ${toKhmerDigits(cerCompData.rows.length)} កម្មវិធីបុណ្យ`,
        accentHex: '1D4ED8',
        kpis: [
          {
            label: `កើន/ថយ ចំណូលបុណ្យ`,
            value: `${formatSignedStatRiel(cerCompData.totals.incomeDiffRiel)} / ${formatSignedStatUsd(cerCompData.totals.incomeDiffUsd)}`
          },
          {
            label: `កើន/ថយ ចំណាយបុណ្យ`,
            value: `${formatSignedStatRiel(cerCompData.totals.expenseDiffRiel)} / ${formatSignedStatUsd(cerCompData.totals.expenseDiffUsd)}`
          },
          {
            label: `កើន/ថយ សមតុល្យបុណ្យ`,
            value: `${formatSignedStatRiel(cerCompData.totals.balanceDiffRiel)} / ${formatSignedStatUsd(cerCompData.totals.balanceDiffUsd)}`
          }
        ],
        headers: [
          'ល.រ',
          'កម្មវិធីបុណ្យ',
          `ចំណូល ${cerCompYearAKh} (៛)`,
          `ចំណូល ${cerCompYearAKh} ($)`,
          `ចំណូល ${cerCompYearBKh} (៛)`,
          `ចំណូល ${cerCompYearBKh} ($)`,
          'កើន/ថយ ចំណូល (៛)',
          `ចំណាយ ${cerCompYearAKh} (៛)`,
          `ចំណាយ ${cerCompYearBKh} (៛)`,
          'កើន/ថយ ចំណាយ (៛)',
          `សមតុល្យ ${cerCompYearAKh} (៛)`,
          `សមតុល្យ ${cerCompYearBKh} (៛)`
        ],
        rows: cerCompData.rows.map((r, idx) => [
          idx + 1,
          r.label,
          r.incomeARiel,
          r.incomeAUsd,
          r.incomeBRiel,
          r.incomeBUsd,
          r.incomeDiffRiel,
          r.expenseARiel,
          r.expenseBRiel,
          r.expenseDiffRiel,
          r.balanceARiel,
          r.balanceBRiel
        ]),
        totalsRow: [
          '',
          'សរុបកម្មវិធីបុណ្យទាំងអស់',
          cerCompData.totals.incomeARiel,
          cerCompData.totals.incomeAUsd,
          cerCompData.totals.incomeBRiel,
          cerCompData.totals.incomeBUsd,
          cerCompData.totals.incomeDiffRiel,
          cerCompData.totals.expenseARiel,
          cerCompData.totals.expenseBRiel,
          cerCompData.totals.expenseDiffRiel,
          cerCompData.totals.balanceARiel,
          cerCompData.totals.balanceBRiel
        ],
        alignments: ['center', 'left', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right'],
        numFmts: ['', '', RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT, RIEL_FMT, RIEL_FMT, RIEL_FMT, RIEL_FMT, RIEL_FMT, RIEL_FMT]
      });
      return;
    }

    // 2A. Ceremonies -> Summary of All Ceremonies (matches screen when viewing Summary)
    if (sectionMode === 'ceremonies' && ceremonyFilter === 'all' && ceremonySubView === 'summary') {
      const cRows = ceremonies.summaryRows || [];
      await exportWithProgress({
        filename: `ស្ថិតិសង្ខេបកម្មវិធីបុណ្យទាំងអស់ ឆ្នាំ${summary.activeYearKh}.xlsx`,
        sheetName: 'សង្ខេបបុណ្យ',
        title: `ស្ថិតិសង្ខេបកម្មវិធីបុណ្យទាំងអស់ ឆ្នាំ ${summary.activeYearKh}`,
        subtitle: `វត្តខេមវ័ន (បឹងស្នាយ) • ${toKhmerDigits(cRows.length)} កម្មវិធីបុណ្យ`,
        accentHex: '1D4ED8',
        kpis: [
          {
            label: 'ចំណូលបុណ្យសរុប',
            value: `${formatRiel(ceremonies.grandIncomeRiel)} / ${formatUsd(ceremonies.grandIncomeUsd)}`
          },
          {
            label: 'ចំណាយបុណ្យសរុប',
            value: `${formatRiel(ceremonies.grandExpenseRiel)} / ${formatUsd(ceremonies.grandExpenseUsd)}`
          },
          {
            label: 'សមតុល្យបុណ្យសរុប',
            value: `${formatRiel(ceremonies.grandBalanceRiel)} / ${formatUsd(ceremonies.grandBalanceUsd)}`
          }
        ],
        headers: [
          'ល.រ',
          'ឈ្មោះកម្មវិធីបុណ្យ',
          'ចំនួន',
          'ចំណូល (រៀល)',
          'ចំណូល ($)',
          'ចំណាយ (រៀល)',
          'ចំណាយ ($)',
          'សមតុល្យ (រៀល)',
          'សមតុល្យ ($)'
        ],
        rows: cRows.map((c, idx) => [
          idx + 1,
          c.label,
          c.metaText,
          c.incomeRiel,
          c.incomeUsd,
          c.expenseRiel,
          c.expenseUsd,
          c.balanceRiel,
          c.balanceUsd
        ]),
        totalsRow: [
          '',
          'សរុបកម្មវិធីបុណ្យទាំងអស់',
          `${toKhmerDigits(ceremonies.totalRecordsCount)} នាក់/ខ្ទង់`,
          ceremonies.grandIncomeRiel,
          ceremonies.grandIncomeUsd,
          ceremonies.grandExpenseRiel,
          ceremonies.grandExpenseUsd,
          ceremonies.grandBalanceRiel,
          ceremonies.grandBalanceUsd
        ],
        alignments: ['center', 'left', 'center', 'right', 'right', 'right', 'right', 'right', 'right'],
        numFmts: ['', '', '', RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT]
      });
      return;
    }

    // 2B. Ceremonies -> Detailed Donor & Expense Records
    if (sectionMode === 'ceremonies') {
      const totIncR = displayedCeremonyRecords.reduce((s, r) => s + (Number(r.incomeRiel) || 0), 0);
      const totIncU = Number(
        displayedCeremonyRecords.reduce((s, r) => s + (Number(r.incomeUsd) || 0), 0).toFixed(2)
      );
      const totExpR = displayedCeremonyRecords.reduce((s, r) => s + (Number(r.expenseRiel) || 0), 0);
      const totExpU = Number(
        displayedCeremonyRecords.reduce((s, r) => s + (Number(r.expenseUsd) || 0), 0).toFixed(2)
      );
      await exportWithProgress({
        filename: selectedCeremonyObj
          ? `ស្ថិតិលម្អិត ${selectedCeremonyObj.label} ឆ្នាំ${summary.activeYearKh}.xlsx`
          : `ស្ថិតិកម្មវិធីបុណ្យលម្អិត ឆ្នាំ${summary.activeYearKh}.xlsx`,
        sheetName: 'បញ្ជីបុណ្យលម្អិត',
        title: selectedCeremonyObj
          ? `បញ្ជីលម្អិត ${selectedCeremonyObj.label} — ឆ្នាំ ${summary.activeYearKh}`
          : `បញ្ជីលម្អិតកម្មវិធីបុណ្យទាំងអស់ — ឆ្នាំ ${summary.activeYearKh}`,
        subtitle: `សរុប ${toKhmerDigits(displayedCeremonyRecords.length)} កំណត់ត្រា`,
        accentHex: '1D4ED8',
        kpis: [
          { label: 'ចំណូល', value: `${formatRiel(totIncR)} / ${formatUsd(totIncU)}` },
          { label: 'ចំណាយ', value: `${formatRiel(totExpR)} / ${formatUsd(totExpU)}` }
        ],
        headers: [
          'ល.រ',
          'កម្មវិធីបុណ្យ',
          'ប្រភេទ',
          'វេន / ក្រុម',
          'ឈ្មោះសប្បុរសជន ឬ បរិយាយ',
          'ចំណូល (រៀល)',
          'ចំណូល ($)',
          'ចំណាយ (រៀល)',
          'ចំណាយ ($)',
          'កំណត់សម្គាល់'
        ],
        rows: displayedCeremonyRecords.map((r, idx) => [
          idx + 1,
          r.ceremonyLabel,
          r.entryType === 'expense' ? 'ចំណាយ' : 'ចំណូល',
          r.groupLabel,
          r.name,
          r.incomeRiel || 0,
          r.incomeUsd || 0,
          r.expenseRiel || 0,
          r.expenseUsd || 0,
          r.note
        ]),
        totalsRow: [
          '',
          'សរុបរួម',
          '',
          '',
          `${toKhmerDigits(displayedCeremonyRecords.length)} កំណត់ត្រា`,
          totIncR,
          totIncU,
          totExpR,
          totExpU,
          ''
        ],
        alignments: [
          'center',
          'left',
          'center',
          'left',
          'left',
          'right',
          'right',
          'right',
          'right',
          'left'
        ],
        numFmts: ['', '', '', '', '', RIEL_FMT, USD_FMT, RIEL_FMT, USD_FMT, '']
      });
      return;
    }

    // 3. Admin Letters Registry
    if (sectionMode === 'admin') {
      await exportWithProgress({
        filename: `ស្ថិតិលិខិតរដ្ឋបាល ឆ្នាំ${summary.activeYearKh}.xlsx`,
        sheetName: 'ស្ថិតិរដ្ឋបាល',
        title: `បញ្ជីតាមដានលិខិតរដ្ឋបាល — ឆ្នាំ ${summary.activeYearKh}`,
        subtitle: `វត្តខេមវ័ន (បឹងស្នាយ) • សរុប ${toKhmerDigits(displayedAdminRecords.length)} លិខិត`,
        accentHex: '4338CA',
        headers: [
          'ល.រ',
          'កាលបរិច្ឆេទ',
          'លេខលិខិត',
          'ប្រភេទលិខិត',
          'ឈ្មោះសាមីខ្លួន / ភាគីពាក់ព័ន្ធ',
          'កម្មវត្ថុ / ខ្លឹមសារសង្ខេប',
          'អាសយដ្ឋាន / កំណត់សម្គាល់'
        ],
        rows: displayedAdminRecords.map((r, idx) => [
          idx + 1,
          r.date,
          r.docNo,
          r.typeLabel,
          r.personName,
          r.subject,
          r.note
        ]),
        totalsRow: [
          '',
          'សរុបរួម',
          '',
          `${toKhmerDigits(displayedAdminRecords.length)} លិខិត`,
          '',
          '',
          ''
        ],
        alignments: ['center', 'center', 'center', 'left', 'left', 'left', 'left'],
        numFmts: ['', '', '', '', '', '', '']
      });
      return;
    }

    // 4A. Finance Expenses -> Categories Breakdown
    if (personsSubView === 'categories') {
      const totExpR = displayedCategoryExpenseItems.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
      const totExpU = Number(
        displayedCategoryExpenseItems.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0).toFixed(2)
      );
      await exportWithProgress({
        filename: `ស្ថិតិវិភាគចំណាយតាមប្រភេទ ${periodTitleKh}.xlsx`,
        sheetName: 'ប្រភេទចំណាយ',
        title: `វិភាគចំណាយតាមប្រភេទ — វត្តខេមវ័ន (បឹងស្នាយ)`,
        subtitle: `${summary.periodLabel} • សរុប ${toKhmerDigits(displayedCategoryExpenseItems.length)} ខ្ទង់`,
        accentHex: 'B45309',
        kpis: [
          { label: 'ចំណាយសរុបតាមប្រភេទ', value: `${formatRiel(totExpR)} / ${formatUsd(totExpU)}` }
        ],
        headers: [
          'ល.រ',
          'ប្រភេទចំណាយ',
          'ខែ-ឆ្នាំ',
          'លេខបុង',
          'កាលបរិច្ឆេទ',
          'បរិយាយលម្អិត',
          'អ្នកទទួលបន្ទុក',
          'ចំណាយ (រៀល)',
          'ចំណាយ ($)'
        ],
        rows: displayedCategoryExpenseItems.map((e, idx) => [
          idx + 1,
          e.categoryShort,
          e.monthKey,
          e.voucherNo ? formatVoucherNo(e.voucherNo) : '',
          e.date,
          e.cleanDesc,
          e.person,
          e.expenseRiel,
          e.expenseUsd
        ]),
        totalsRow: [
          '',
          'សរុបរួម',
          '',
          '',
          '',
          `${toKhmerDigits(displayedCategoryExpenseItems.length)} ខ្ទង់`,
          '',
          totExpR,
          totExpU
        ],
        alignments: ['center', 'left', 'center', 'center', 'center', 'left', 'left', 'right', 'right'],
        numFmts: ['', '', '', '', '', '', '', RIEL_FMT, USD_FMT]
      });
      return;
    }

    // 4B. Finance Expenses -> Responsible Persons Breakdown
    await exportWithProgress({
      filename: `ស្ថិតិចំណាយតាមអ្នកទទួលបន្ទុក ${periodTitleKh}.xlsx`,
      sheetName: 'អ្នកទទួលបន្ទុក',
      title: `ស្ថិតិចំណាយតាមអ្នកទទួលបន្ទុក — វត្តខេមវ័ន (បឹងស្នាយ)`,
      subtitle: `${summary.periodLabel} • សរុប ${toKhmerDigits(displayedPersons.length)} នាក់`,
      accentHex: 'B45309',
      kpis: [
        {
          label: 'សរុបរួម',
          value: `${toKhmerDigits(filteredPersonsTotals.count)} លើក • ${formatRiel(filteredPersonsTotals.riel)} / ${formatUsd(filteredPersonsTotals.usd)}`
        }
      ],
      headers: [
        'ល.រ',
        'អ្នកទទួលបន្ទុក',
        'ចំនួនលើក',
        'ចំណាយសរុប (រៀល)',
        'ចំណាយសរុប ($)',
        'មុខចំណាយសំខាន់ៗ'
      ],
      rows: displayedPersons.map((p, idx) => [
        idx + 1,
        p.person,
        p.filteredCount,
        p.filteredRiel,
        p.filteredUsd,
        p.topCategoriesSummary
      ]),
      totalsRow: [
        '',
        `សរុបរួម (${toKhmerDigits(displayedPersons.length)} នាក់)`,
        filteredPersonsTotals.count,
        filteredPersonsTotals.riel,
        filteredPersonsTotals.usd,
        ''
      ],
      alignments: ['center', 'left', 'center', 'right', 'right', 'left'],
      numFmts: ['', '', '#,##0', RIEL_FMT, USD_FMT, '']
    });
    } finally {
      setStatsExcelProgress(null);
    }
  };

  const accentClass =
    sectionMode === 'ceremonies'
      ? 'oa-ak-accent-blue'
      : sectionMode === 'admin'
        ? 'oa-ak-accent-indigo'
        : activeFinanceView === 'expenses'
          ? 'oa-ak-accent-amber'
          : 'oa-ak-accent-teal';

  return (
    <section className="oa-ak-page" aria-label="ស្ថិតិរួមសង្ខេប">
      {/* ================================================================== */}
      {/* STEP 1: CLEAN TOP CONTROL CARD (3 MAIN TABS + PERIOD + EXPORT)     */}
      {/* ================================================================== */}
      <div className="oa-ak-control-card">
        {/* Row 1: 3 Clear Everyday-Khmer Main Section Tabs */}
        <div className="oa-ak-section-grid" role="tablist" aria-label="ជ្រើសផ្នែកមើលស្ថិតិ">
          <button
            type="button"
            role="tab"
            aria-selected={sectionMode === 'finance'}
            className={`oa-ak-sec-btn oa-ak-sec-finance ${sectionMode === 'finance' ? 'oa-is-active' : ''} ${finance.isDeficit ? 'oa-is-deficit' : ''}`}
            onClick={() => setSectionMode('finance')}
          >
            <Wallet size={17} />
            <span className="oa-ak-sec-label">ចំណូល-ចំណាយ</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sectionMode === 'ceremonies'}
            className={`oa-ak-sec-btn oa-ak-sec-ceremonies ${sectionMode === 'ceremonies' ? 'oa-is-active' : ''}`}
            onClick={() => setSectionMode('ceremonies')}
          >
            <span className="oa-ak-sec-emoji" aria-hidden="true">🪷</span>
            <span className="oa-ak-sec-label oa-ak-sec-label-full">កម្មវិធីបុណ្យទាំងអស់</span>
            <span className="oa-ak-sec-label oa-ak-sec-label-short">ពិធីបុណ្យ</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sectionMode === 'admin'}
            className={`oa-ak-sec-btn oa-ak-sec-admin ${sectionMode === 'admin' ? 'oa-is-active' : ''}`}
            onClick={() => setSectionMode('admin')}
          >
            <FileText size={17} />
            <span className="oa-ak-sec-label">រដ្ឋបាល</span>
          </button>
        </div>

        {/* Row 2: Clean Period Picker + Year List Dropdown + Export Actions */}
        <div className="oa-ak-toolbar-row">
          <div className="oa-ak-period-group">
            {sectionMode === 'finance' ? (
              <>
                <StatsPeriodDropdown
                  periodMode={periodMode}
                  setPeriodMode={setPeriodMode}
                  selectedMonthKey={selectedMonthKey}
                  onSelectMonth={setSelectedMonthKey}
                  summary={summary}
                  accentClass={accentClass}
                />
                {!isMultiMonth && (
                  <button
                    type="button"
                    className="oa-ak-back-pill"
                    onClick={() => {
                      setPeriodMode('year');
                      if (financeSubView !== 'expenses') {
                        setFinanceSubView('summary');
                      }
                    }}
                  >
                    <ArrowLeft size={13} />
                    <span>មើលពេញឆ្នាំវិញ</span>
                  </button>
                )}
              </>
            ) : sectionMode === 'ceremonies' ? (
              <>
                <span className="oa-ak-ceremony-period-note">
                  🪷{' '}
                  {selectedCeremonyObj
                    ? `${selectedCeremonyObj.label} — ឆ្នាំ ${summary.activeYearKh}`
                    : `កម្មវិធីបុណ្យទាំងអស់ ឆ្នាំ ${summary.activeYearKh}`}
                </span>
                {selectedCeremonyObj && (
                  <button
                    type="button"
                    className="oa-ak-back-pill"
                    onClick={() => {
                      setCeremonyFilter('all');
                      setCeremonyTypeFilter('all');
                      setCeremonySubView('summary');
                    }}
                  >
                    <ArrowLeft size={13} />
                    <span>មើលបុណ្យទាំងអស់វិញ</span>
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="oa-ak-ceremony-period-note">
                  📜{' '}
                  {selectedAdminTypeObj
                    ? `${selectedAdminTypeObj.label} — ឆ្នាំ ${summary.activeYearKh}`
                    : `លិខិតរដ្ឋបាលទាំង ៣ ប្រភេទ ឆ្នាំ ${summary.activeYearKh}`}
                </span>
                {selectedAdminTypeObj && (
                  <button
                    type="button"
                    className="oa-ak-back-pill"
                    onClick={() => setAdminTypeFilter('all')}
                  >
                    <ArrowLeft size={13} />
                    <span>មើលទាំង ៣ ប្រភេទវិញ</span>
                  </button>
                )}
              </>
            )}

            <StatsYearDropdown
              yearsOrder={multiYearState.yearsOrder || [summary.activeYear]}
              activeYear={summary.activeYear}
              activeYearKh={summary.activeYearKh}
              onSelectYear={onSelectYear}
              onOpenYearPortal={onOpenYearPortal}
            />
          </div>

          {canExportDocuments && (
            <div className="oa-ak-export-group">
              <button
                type="button"
                className="oa-ak-export-btn oa-ak-export-excel"
                onClick={handleExportExcel}
                disabled={Boolean(statsExcelProgress)}
                title="ទាញយកទិន្នន័យជាឯកសារ Microsoft Excel (.xlsx)"
              >
                <FileSpreadsheet size={15} />
                <span className="oa-ak-sec-label-full">
                  {statsExcelProgress ? `⏳ ${statsExcelProgress.pct}%` : 'Export Excel'}
                </span>
                <span className="oa-ak-sec-label-short">
                  {statsExcelProgress ? `${statsExcelProgress.pct}%` : 'Excel'}
                </span>
              </button>

              <button
                type="button"
                className="oa-ak-export-btn oa-ak-export-print"
                onClick={printStatisticsPage}
                title="បោះពុម្ព ឬ រក្សាទុកជា PDF"
              >
                <Printer size={15} />
                <span>បោះពុម្ព</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================== */}
      {/* BRANCH 1: ចំណូល-ចំណាយ (Clean Non-Finance Summary + Toggle Details) */}
      {/* ================================================================== */}
      {sectionMode === 'finance' && (
        <>
          {/* 3 CLEAR READ-ONLY SUMMARY CARDS (Plain Khmer, Transparent Math) */}
          <div className="oa-ak-kpi-grid oa-ak-kpi-3">
            {/* CARD 1: ចំណូលសរុប */}
            <div className="oa-ak-kpi-card oa-ak-kpi-green oa-ak-kpi-display">
              <div className="oa-ak-kpi-content">
                <div className="oa-ak-kpi-head">
                  <span>💰 ចំណូលសរុប</span>
                  <span className="oa-ak-kpi-period">{periodShortTag}</span>
                </div>
                <div className="oa-ak-kpi-val">{formatRiel(finance.totalIncomeRiel)}</div>
                <div className="oa-ak-kpi-usd">{formatUsd(finance.totalIncomeUsd)}</div>
                <div className="oa-ak-kpi-sub">
                  <span className="oa-ak-sec-label-full">
                    ប្រាក់ចូលសរុប • {toKhmerDigits(finance.incomeEntryCount)} លើក
                  </span>
                  <span className="oa-ak-sec-label-short">
                    {toKhmerDigits(finance.incomeEntryCount)} លើក
                  </span>
                </div>
              </div>
              <div className="oa-ak-kpi-icon">
                <TrendingUp size={22} />
              </div>
            </div>

            {/* CARD 2: ចំណាយសរុប (Clickable shortcut to ប្រភេទចំណាយ & អ្នកទទួលបន្ទុក) */}
            <button
              type="button"
              className={`oa-ak-kpi-card oa-ak-kpi-red oa-ak-kpi-clickable ${
                activeFinanceView === 'expenses' ? 'oa-is-kpi-active' : ''
              }`}
              onClick={() =>
                setFinanceSubView((prev) =>
                  prev === 'expenses' ? (isMultiMonth ? 'summary' : 'details') : 'expenses'
                )
              }
              title={
                activeFinanceView === 'expenses'
                  ? 'ចុចដើម្បីត្រឡប់ទៅតារាងចំណូល-ចំណាយវិញ'
                  : 'ចុចដើម្បីវិភាគប្រភេទចំណាយ និងអ្នកទទួលបន្ទុក'
              }
            >
              <div className="oa-ak-kpi-content">
                <div className="oa-ak-kpi-head">
                  <span>💸 ចំណាយសរុប</span>
                  <span className="oa-ak-kpi-period">{periodShortTag}</span>
                </div>
                <div className="oa-ak-kpi-val">{formatRiel(finance.totalExpenseRiel)}</div>
                <div className="oa-ak-kpi-usd">{formatUsd(finance.totalExpenseUsd)}</div>
                <div className="oa-ak-kpi-sub">
                  <span className="oa-ak-sec-label-full">
                    ប្រាក់ចេញសរុប • {toKhmerDigits(finance.expenseEntryCount)} លើក •{' '}
                    <span className="oa-ak-kpi-link-hint">
                      {activeFinanceView === 'expenses' ? 'កំពុងវិភាគចំណាយ ✓' : 'ចុចវិភាគចំណាយ →'}
                    </span>
                  </span>
                  <span className="oa-ak-sec-label-short">
                    {toKhmerDigits(finance.expenseEntryCount)} លើក •{' '}
                    <span className="oa-ak-kpi-link-hint">
                      {activeFinanceView === 'expenses' ? 'កំពុងមើល ✓' : 'វិភាគ →'}
                    </span>
                  </span>
                </div>
              </div>
              <div className="oa-ak-kpi-icon">
                <TrendingDown size={22} />
              </div>
            </button>

            {/* CARD 3: ប្រាក់នៅសល់សរុប (With clear carried-over explanation) */}
            <div
              className={`oa-ak-kpi-card oa-ak-kpi-display oa-ak-kpi-balance ${
                finance.isDeficit ? 'oa-ak-kpi-red' : 'oa-ak-kpi-blue'
              }`}
            >
              <div className="oa-ak-kpi-content">
                <div className="oa-ak-kpi-head">
                  <span>⚖️ ប្រាក់នៅសល់សរុប</span>
                </div>
                <div className="oa-ak-kpi-val">{formatRiel(finance.endingBalanceRiel)}</div>
                <div className="oa-ak-kpi-usd">{formatUsd(finance.endingBalanceUsd)}</div>
                <div className="oa-ak-kpi-sub">
                  <span className="oa-ak-sec-label-full">{openingText}</span>
                  <span className="oa-ak-sec-label-short">
                    {finance.openingRiel !== 0
                      ? `សល់មុន៖ ${formatRiel(finance.openingRiel)}`
                      : 'សមតុល្យសរុប'}
                  </span>
                </div>
              </div>
              <div className="oa-ak-kpi-icon">
                <Scale size={22} />
              </div>
            </div>
          </div>

          {/* UNIFIED FINANCE SUB-VIEW BAR (សង្ខេបតាមខែ | បញ្ជីលម្អិត | កើន/ថយ | ប្រភេទចំណាយ & អ្នកទទួលបន្ទុក) */}
          <div
            className={`oa-ak-finance-subbar oa-no-print ${!isMultiMonth ? 'oa-subbar-3-items' : 'oa-subbar-4-items'}`}
            role="tablist"
            aria-label="ប្ដូរទម្រង់មើលចំណូល-ចំណាយ"
          >
            {isMultiMonth && (
              <button
                type="button"
                role="tab"
                aria-selected={activeFinanceView === 'summary'}
                className={`oa-ak-subbar-btn ${activeFinanceView === 'summary' ? 'oa-is-active' : ''}`}
                onClick={() => setFinanceSubView('summary')}
              >
                <span>📊</span>
                <span>សង្ខេបតាមខែ</span>
              </button>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={activeFinanceView === 'details'}
              className={`oa-ak-subbar-btn ${activeFinanceView === 'details' ? 'oa-is-active' : ''}`}
              onClick={() => setFinanceSubView('details')}
            >
              <span>📋</span>
              <span>បញ្ជីលម្អិត ({toKhmerDigits(finance.detailedEntries.length)})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeFinanceView === 'comparison'}
              className={`oa-ak-subbar-btn ${activeFinanceView === 'comparison' ? 'oa-is-active' : ''}`}
              onClick={() => setFinanceSubView('comparison')}
            >
              <TrendingUp size={15} />
              <span>កើន/ថយ</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeFinanceView === 'expenses'}
              className={`oa-ak-subbar-btn oa-ak-subbar-expenses ${activeFinanceView === 'expenses' ? 'oa-is-active' : ''}`}
              onClick={() => setFinanceSubView('expenses')}
            >
              <Users size={15} />
              <span className="oa-ak-sec-label-full">ប្រភេទចំណាយ & អ្នកទទួលបន្ទុក</span>
              <span className="oa-ak-sec-label-short">ប្រភេទចំណាយ</span>
            </button>
          </div>

          {/* UNIFIED CLEAN TABLE CARD (Monthly Summary, Detailed Ledger, or Cross-Year YoY Comparison) */}
          {activeFinanceView !== 'expenses' && (
          <div className="oa-ak-table-card oa-ak-a4-card-host">
            <div className="oa-ak-table-card-head oa-no-print">
              <div className="oa-ak-table-title-wrap">
                <strong>
                  {activeFinanceView === 'summary'
                    ? `📊 សង្ខេបចំណូល-ចំណាយតាមខែ (${summary.periodLabel})`
                    : activeFinanceView === 'comparison'
                      ? '📈 ប្រៀបធៀបកើន/ថយ ចំណូល-ចំណាយប្រចាំឆ្នាំ'
                      : `📋 បញ្ជីចំណូល-ចំណាយលម្អិត (${summary.periodLabel})`}
                </strong>
                <span className="oa-ak-table-hint">
                  {activeFinanceView === 'summary'
                    ? 'ចុចលើជួរខែណាមួយ ដើម្បីមើលបញ្ជីបុងលម្អិតខែនោះ'
                    : activeFinanceView === 'comparison'
                      ? 'ធៀបចំណូល ចំណាយ និងសមតុល្យចុងឆ្នាំឆ្លងឆ្នាំស្វ័យប្រវត្តិ (លំនាំដើម ២ ឆ្នាំចុងក្រោយ)'
                      : 'អាចស្វែងរកតាមបរិយាយ លេខបុង ឬឈ្មោះអ្នកទទួលបន្ទុក'}
                </span>
              </div>
            </div>

            {/* VIEW A: CLEAN 6-COLUMN MONTHLY SUMMARY ON OFFICIAL A4 PAPER */}
            {activeFinanceView === 'summary' && (
              <StatsA4Paper
                docTitle={`របាយការណ៍សង្ខេប ចំណូល-ចំណាយតាមខែ (${summary.periodLabel})`}
                docSubtitle={`ចំណូលសរុប៖ ${formatRiel(finance.totalIncomeRiel)}${finance.totalIncomeUsd ? ` / ${formatUsd(finance.totalIncomeUsd)}` : ''}  •  ចំណាយសរុប៖ ${formatRiel(finance.totalExpenseRiel)}${finance.totalExpenseUsd ? ` / ${formatUsd(finance.totalExpenseUsd)}` : ''}  •  ប្រាក់នៅសល់៖ ${formatRiel(finance.endingBalanceRiel)}${finance.endingBalanceUsd ? ` / ${formatUsd(finance.endingBalanceUsd)}` : ''}`}
                pdfFileName={`សង្ខេបចំណូលចំណាយតាមខែ-${summary.activeYear}.pdf`}
                orientation="portrait"
                activeYearKh={summary.activeYearKh}
              >
                {finance.monthlyBreakdown.length === 0 ? (
                  <div className="oa-ak-empty-td">មិនទាន់មានទិន្នន័យចំណូល-ចំណាយក្នុងកំឡុងពេលនេះទេ។</div>
                ) : (
                  <table className="oa-ak-table oa-ak-monthly-table">
                    <thead>
                      <tr>
                        <th style={{ width: 52, textAlign: 'center' }}>ល.រ</th>
                        <th>ខែ</th>
                        <th style={{ textAlign: 'right' }}>ចំណូល</th>
                        <th style={{ textAlign: 'right' }}>ចំណាយ</th>
                        <th style={{ textAlign: 'right' }}>ប្រាក់នៅសល់</th>
                        <th style={{ width: 96, textAlign: 'center' }} className="oa-no-print">
                          <span className="oa-ak-sec-label-full">បញ្ជី A4</span>
                          <span className="oa-ak-sec-label-short">A4</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {finance.monthlyBreakdown.map((m, idx) => (
                        <tr
                          key={m.monthKey}
                          className="oa-ak-clickable-row"
                          onClick={() => {
                            setPeriodMode('month');
                            setSelectedMonthKey(m.monthKey);
                            setFinanceSubView('details');
                          }}
                        >
                          <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                          <td>
                            <div className="oa-td-bold">ខែ{m.monthKey}</div>
                            <div className="oa-td-mini-sub">{toKhmerDigits(m.entryCount)} លើក</div>
                          </td>
                          <td className="oa-td-right oa-td-inc">
                            <MoneyStack riel={m.incomeRiel} usd={m.incomeUsd} />
                          </td>
                          <td className="oa-td-right oa-td-exp">
                            <MoneyStack riel={m.expenseRiel} usd={m.expenseUsd} />
                          </td>
                          <td className="oa-td-right oa-td-bal">
                            <MoneyStack riel={m.endingRiel} usd={m.endingUsd} />
                          </td>
                          <td
                            className="oa-td-center oa-no-print"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className="oa-ak-row-link-btn"
                              onClick={() => onJumpToMonth(m.monthKey)}
                              title={`បើកបញ្ជី A4 ខែ${m.monthKey}`}
                            >
                              <span className="oa-ak-sec-label-full">📒 បើក</span>
                              <span className="oa-ak-sec-label-short">📒</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="oa-ak-tfoot-row">
                        <td colSpan={2} className="oa-td-bold">
                          សរុបរួម ({toKhmerDigits(finance.monthlyBreakdown.length)} ខែ)
                        </td>
                        <td className="oa-td-right oa-td-inc">
                          <MoneyStack
                            riel={finance.totalIncomeRiel}
                            usd={finance.totalIncomeUsd}
                          />
                        </td>
                        <td className="oa-td-right oa-td-exp">
                          <MoneyStack
                            riel={finance.totalExpenseRiel}
                            usd={finance.totalExpenseUsd}
                          />
                        </td>
                        <td className="oa-td-right oa-td-bal">
                          <MoneyStack
                            riel={finance.endingBalanceRiel}
                            usd={finance.endingBalanceUsd}
                          />
                        </td>
                        <td className="oa-no-print" />
                      </tr>
                    </tfoot>
                  </table>
                )}
              </StatsA4Paper>
            )}

            {/* VIEW B: SEARCHABLE DETAILED LEDGER (Only shown when user switches to Details or picks 1 month) */}
            {activeFinanceView === 'details' && (
              <>
                <div className="oa-ak-filter-toolbar">
                  <div className="oa-ak-search-box">
                    <Search size={15} className="oa-ak-search-icon" />
                    <input
                      type="text"
                      placeholder="ស្វែងរកបរិយាយ, លេខបុង, ថ្ងៃខែ ឬអ្នកទទួលបន្ទុក..."
                      value={financeSearch}
                      onChange={(e) => setFinanceSearch(e.target.value)}
                    />
                    {financeSearch && (
                      <button
                        type="button"
                        className="oa-ak-search-clear"
                        onClick={() => setFinanceSearch('')}
                        aria-label="សម្អាតពាក្យស្វែងរក"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="oa-ak-pills-group">
                    {[
                      { id: 'all', label: `ទាំងអស់ (${toKhmerDigits(finance.detailedEntries.length)})` },
                      { id: 'income', label: `💰 ចំណូល (${toKhmerDigits(finance.incomeEntryCount)})` },
                      { id: 'expense', label: `💸 ចំណាយ (${toKhmerDigits(finance.expenseEntryCount)})` }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        className={`oa-ak-filter-pill oa-ak-pill-teal ${financeTypeFilter === tab.id ? 'oa-is-active' : ''}`}
                        onClick={() => {
                          setFinanceTypeFilter(tab.id);
                          if (tab.id !== 'expense') setFinanceCatFilter('all');
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Show expense category sub-filter ONLY when filtering Expenses */}
                {financeTypeFilter === 'expense' && (
                  <div className="oa-ak-subfilter-strip">
                    <span className="oa-ak-subfilter-label">ប្រភេទ៖</span>
                    <button
                      type="button"
                      className={`oa-ak-mini-pill ${financeCatFilter === 'all' ? 'oa-is-active' : ''}`}
                      onClick={() => setFinanceCatFilter('all')}
                    >
                      គ្រប់ប្រភេទ
                    </button>
                    {ALL_EXPENSE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`oa-ak-mini-pill ${financeCatFilter === cat.id ? 'oa-is-active' : ''}`}
                        onClick={() => setFinanceCatFilter(cat.id)}
                      >
                        <span>{cat.icon}</span>
                        <span>{cat.shortLabel}</span>
                      </button>
                    ))}
                  </div>
                )}

                <StatsA4Paper
                  docTitle={`បញ្ជីចំណូល-ចំណាយលម្អិត (${summary.periodLabel})`}
                  docSubtitle={`សរុបបង្ហាញ៖ ${toKhmerDigits(displayedFinanceEntries.length)} លើក  •  ចំណូល៖ ${formatRiel(filteredFinanceTotals.incR)}${filteredFinanceTotals.incU ? ` / ${formatUsd(filteredFinanceTotals.incU)}` : ''}  •  ចំណាយ៖ ${formatRiel(filteredFinanceTotals.expR)}${filteredFinanceTotals.expU ? ` / ${formatUsd(filteredFinanceTotals.expU)}` : ''}`}
                  pdfFileName={`បញ្ជីចំណូលចំណាយលម្អិត-${summary.activeYear}.pdf`}
                  orientation="landscape"
                  activeYearKh={summary.activeYearKh}
                >
                  <table className="oa-ak-table oa-ak-detail-table oa-ak-compact-3col-m">
                    <thead>
                      <tr>
                        <th style={{ width: 50, textAlign: 'center' }}>ល.រ</th>
                        <th style={{ width: 88, textAlign: 'center' }} className="oa-ak-col-hide-m">ប្រភេទ</th>
                        {isMultiMonth && <th style={{ width: 96, textAlign: 'center' }} className="oa-ak-col-hide-m">ខែ</th>}
                        <th style={{ width: 118, textAlign: 'center' }} className="oa-ak-col-hide-m">ថ្ងៃខែ / បុង</th>
                        <th>បរិយាយ</th>
                        <th style={{ width: 130 }} className="oa-ak-col-hide-m">អ្នកទទួលបន្ទុក</th>
                        <th style={{ width: 140, textAlign: 'right' }} className="oa-ak-col-hide-m">ចំណូល</th>
                        <th style={{ width: 140, textAlign: 'right' }} className="oa-ak-col-hide-m">ចំណាយ</th>
                        <th style={{ textAlign: 'right' }} className="oa-ak-col-only-m">ទឹកប្រាក់</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedFinanceEntries.length === 0 ? (
                        <tr>
                          <td colSpan={isMultiMonth ? 8 : 7} className="oa-ak-empty-td">
                            មិនមានទិន្នន័យត្រូវនឹងការស្វែងរកនេះទេ។
                          </td>
                        </tr>
                      ) : (
                        displayedFinanceEntries.map((item, idx) => (
                          <tr key={item.id || idx}>
                            <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                            <td className="oa-td-center oa-ak-col-hide-m">
                              <span
                                className={`oa-ak-type-badge ${
                                  item.kind === 'income' ? 'oa-badge-inc' : 'oa-badge-exp'
                                }`}
                              >
                                {item.kind === 'income' ? 'ចំណូល' : 'ចំណាយ'}
                              </span>
                            </td>
                            {isMultiMonth && (
                              <td className="oa-td-center oa-td-muted oa-ak-col-hide-m">ខែ{item.shortMonth}</td>
                            )}
                            <td className="oa-td-center oa-ak-col-hide-m">
                              <div className="oa-td-muted">{item.date || '—'}</div>
                              {item.voucherNo && (
                                <div className="oa-td-voucher oa-td-mini-sub">
                                  បុង #{formatVoucherNo(item.voucherNo)}
                                </div>
                              )}
                            </td>
                            <td className="oa-td-desc">
                              <div className="oa-m-desc-title">{item.cleanDesc || '—'}</div>
                              {item.kind !== 'income' && (
                                <span className="oa-ak-cat-inline oa-ak-col-hide-m">
                                  {item.categoryIcon} {item.categoryShort}
                                </span>
                              )}
                              <div className="oa-m-row-meta">
                                <span
                                  className={`oa-ak-type-badge ${
                                    item.kind === 'income' ? 'oa-badge-inc' : 'oa-badge-exp'
                                  }`}
                                >
                                  {item.kind === 'income' ? 'ចំណូល' : 'ចំណាយ'}
                                </span>
                                {item.date && <span className="oa-m-meta-txt">{item.date}</span>}
                                {item.voucherNo && (
                                  <span className="oa-m-meta-voucher">#{formatVoucherNo(item.voucherNo)}</span>
                                )}
                                {item.kind !== 'income' && (
                                  <span className="oa-m-meta-cat">
                                    {item.categoryIcon} {item.categoryShort}
                                  </span>
                                )}
                                {item.person && (
                                  <button
                                    type="button"
                                    className="oa-ak-person-chip"
                                    onClick={() => {
                                      setFinanceSubView('expenses');
                                      setPersonsSubView('persons');
                                      setPersonSearch(item.person);
                                      setExpandedPerson(item.person);
                                    }}
                                  >
                                    {item.person}
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="oa-ak-col-hide-m">
                              {item.person ? (
                                <button
                                  type="button"
                                  className="oa-ak-person-chip"
                                  onClick={() => {
                                    setFinanceSubView('expenses');
                                    setPersonsSubView('persons');
                                    setPersonSearch(item.person);
                                    setExpandedPerson(item.person);
                                  }}
                                  title="ចុចមើលប្រវត្តិលម្អិតរបស់អ្នកទទួលបន្ទុកនេះ"
                                >
                                  {item.person}
                                </button>
                              ) : (
                                <span className="oa-td-dash">—</span>
                              )}
                            </td>
                            <td className="oa-td-right oa-td-inc oa-ak-col-hide-m">
                              <MoneyStack riel={item.incomeRiel} usd={item.incomeUsd} />
                            </td>
                            <td className="oa-td-right oa-td-exp oa-ak-col-hide-m">
                              <MoneyStack riel={item.expenseRiel} usd={item.expenseUsd} />
                            </td>
                            <td
                              className={`oa-td-right oa-ak-col-only-m ${
                                item.kind === 'income' ? 'oa-td-inc' : 'oa-td-exp'
                              }`}
                            >
                              {item.kind === 'income' ? (
                                <MoneyStack riel={item.incomeRiel} usd={item.incomeUsd} />
                              ) : (
                                <MoneyStack riel={item.expenseRiel} usd={item.expenseUsd} />
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    {displayedFinanceEntries.length > 0 && (
                      <tfoot>
                        <tr className="oa-ak-tfoot-row oa-ak-tfoot-desktop">
                          <td colSpan={isMultiMonth ? 6 : 5} className="oa-td-bold">
                            សរុប ({toKhmerDigits(displayedFinanceEntries.length)} លើក)
                          </td>
                          <td className="oa-td-right oa-td-inc">
                            <MoneyStack
                              riel={filteredFinanceTotals.incR}
                              usd={filteredFinanceTotals.incU}
                            />
                          </td>
                          <td className="oa-td-right oa-td-exp">
                            <MoneyStack
                              riel={filteredFinanceTotals.expR}
                              usd={filteredFinanceTotals.expU}
                            />
                          </td>
                        </tr>
                        <tr className="oa-ak-tfoot-row oa-ak-tfoot-mobile">
                          <td colSpan={2} className="oa-td-bold">
                            សរុប ({toKhmerDigits(displayedFinanceEntries.length)} លើក)
                          </td>
                          <td className="oa-td-right">
                            <div className="oa-td-inc">
                              <MoneyStack riel={filteredFinanceTotals.incR} usd={filteredFinanceTotals.incU} />
                            </div>
                            <div className="oa-td-exp" style={{ marginTop: 3 }}>
                              <MoneyStack riel={filteredFinanceTotals.expR} usd={filteredFinanceTotals.expU} />
                            </div>
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </StatsA4Paper>
              </>
            )}

            {/* VIEW C: CROSS-YEAR FINANCE COMPARISON (ចំណូល & ចំណាយ + សមតុល្យ) */}
            {activeFinanceView === 'comparison' && (
              <div className="oa-ak-yoy-panel">
                <div className="oa-ak-yoy-toolbar oa-no-print">
                  <YearComparisonBar
                    availableYears={financeCompCatalog.years}
                    yearA={finCompYearA}
                    yearB={finCompYearB}
                    activeYear={summary.activeYear}
                    onSelectPair={(a, b) => setFinanceComparePair([String(a), String(b)])}
                    modeToggle={{
                      value: financeCompareMetric,
                      options: [
                        { value: 'both', label: 'ចំណូល & ចំណាយ' },
                        { value: 'income', label: 'ចំណូល' },
                        { value: 'expense', label: 'ចំណាយ' }
                      ],
                      onChange: setFinanceCompareMetric
                    }}
                  />
                </div>

                <div className="oa-ak-yoy-kpi-grid">
                  <div className="oa-ak-yoy-kpi-card oa-yoy-card-inc">
                    <div className="oa-yoy-kpi-top">
                      <span className="oa-yoy-kpi-label">
                        <span className="oa-ak-sec-label-full">💰 ចំណូលសរុប ({finCompYearAKh}→{finCompYearBKh})</span>
                        <span className="oa-ak-sec-label-short">💰 ចំណូល</span>
                      </span>
                      <span className={`oa-yoy-pct-pill ${finCompKpis.incDiffRiel < 0 ? 'oa-is-neg' : 'oa-is-pos'}`}>
                        {formatStatPctBadge(finCompKpis.incPct)}
                      </span>
                    </div>
                    <div className="oa-yoy-kpi-pair">
                      <div>
                        <small>ឆ្នាំ {finCompYearAKh}</small>
                        <MoneyStack riel={finCompKpis.incARiel} usd={finCompKpis.incAUsd} />
                      </div>
                      <div>
                        <small>ឆ្នាំ {finCompYearBKh}</small>
                        <MoneyStack riel={finCompKpis.incBRiel} usd={finCompKpis.incBUsd} />
                      </div>
                    </div>
                    <div className="oa-yoy-kpi-diff-row">
                      <span>កើន/ថយ៖</span>
                      <SignedMoneyStack riel={finCompKpis.incDiffRiel} usd={finCompKpis.incDiffUsd} />
                    </div>
                  </div>

                  <div className="oa-ak-yoy-kpi-card oa-yoy-card-exp">
                    <div className="oa-yoy-kpi-top">
                      <span className="oa-yoy-kpi-label">
                        <span className="oa-ak-sec-label-full">💸 ចំណាយសរុប ({finCompYearAKh}→{finCompYearBKh})</span>
                        <span className="oa-ak-sec-label-short">💸 ចំណាយ</span>
                      </span>
                      <span className={`oa-yoy-pct-pill ${finCompKpis.expDiffRiel > 0 ? 'oa-is-neg' : 'oa-is-pos'}`}>
                        {formatStatPctBadge(finCompKpis.expPct)}
                      </span>
                    </div>
                    <div className="oa-yoy-kpi-pair">
                      <div>
                        <small>ឆ្នាំ {finCompYearAKh}</small>
                        <MoneyStack riel={finCompKpis.expARiel} usd={finCompKpis.expAUsd} />
                      </div>
                      <div>
                        <small>ឆ្នាំ {finCompYearBKh}</small>
                        <MoneyStack riel={finCompKpis.expBRiel} usd={finCompKpis.expBUsd} />
                      </div>
                    </div>
                    <div className="oa-yoy-kpi-diff-row">
                      <span>កើន/ថយ៖</span>
                      <SignedMoneyStack riel={finCompKpis.expDiffRiel} usd={finCompKpis.expDiffUsd} invertTone />
                    </div>
                  </div>

                  <div className="oa-ak-yoy-kpi-card oa-yoy-card-bal">
                    <div className="oa-yoy-kpi-top">
                      <span className="oa-yoy-kpi-label">
                        <span className="oa-ak-sec-label-full">⚖️ សមតុល្យចុងឆ្នាំ ({finCompYearAKh}→{finCompYearBKh})</span>
                        <span className="oa-ak-sec-label-short">⚖️ សមតុល្យ</span>
                      </span>
                      <span className={`oa-yoy-pct-pill ${finCompKpis.closeDiffRiel < 0 ? 'oa-is-neg' : 'oa-is-pos'}`}>
                        {formatStatPctBadge(finCompKpis.closePct)}
                      </span>
                    </div>
                    <div className="oa-yoy-kpi-pair">
                      <div>
                        <small>ឆ្នាំ {finCompYearAKh}</small>
                        <MoneyStack riel={finCompKpis.closeARiel} usd={finCompKpis.closeAUsd} />
                      </div>
                      <div>
                        <small>ឆ្នាំ {finCompYearBKh}</small>
                        <MoneyStack riel={finCompKpis.closeBRiel} usd={finCompKpis.closeBUsd} />
                      </div>
                    </div>
                    <div className="oa-yoy-kpi-diff-row">
                      <span>កើន/ថយ៖</span>
                      <SignedMoneyStack riel={finCompKpis.closeDiffRiel} usd={finCompKpis.closeDiffUsd} />
                    </div>
                  </div>
                </div>

                <StatsA4Paper
                  docTitle={`របាយការណ៍ប្រៀបធៀបកើន/ថយ ចំណូល-ចំណាយប្រចាំឆ្នាំ (${finCompYearAKh}–${finCompYearBKh})`}
                  docSubtitle={
                    financeCompareMetric === 'both'
                      ? `ប្រៀបធៀប ចំណូល និង ចំណាយ ទាំង ១២ ខែ រវាងឆ្នាំ ${finCompYearAKh} និង ឆ្នាំ ${finCompYearBKh}`
                      : financeCompareMetric === 'income'
                        ? `ប្រៀបធៀប ចំណូល ទាំង ១២ ខែ រវាងឆ្នាំ ${finCompYearAKh} និង ឆ្នាំ ${finCompYearBKh}`
                        : `ប្រៀបធៀប ចំណាយ ទាំង ១២ ខែ រវាងឆ្នាំ ${finCompYearAKh} និង ឆ្នាំ ${finCompYearBKh}`
                  }
                  pdfFileName={`ប្រៀបធៀបចំណូលចំណាយ-${finCompYearA}-${finCompYearB}.pdf`}
                  orientation={financeCompareMetric === 'both' ? 'landscape' : 'portrait'}
                  activeYearKh={summary.activeYearKh}
                >
                  <table
                    className={`oa-ak-table ${
                      financeCompareMetric === 'both'
                        ? 'oa-ak-yoy-table-wide'
                        : 'oa-ak-yoy-table-compact'
                    }`}
                  >
                    <thead>
                      {financeCompareMetric === 'both' ? (
                        <tr>
                          <th style={{ width: 46, textAlign: 'center' }}>ល.រ</th>
                          <th>ខែ</th>
                          <th style={{ textAlign: 'right' }}>ចំណូល {finCompYearAKh}</th>
                          <th style={{ textAlign: 'right' }}>ចំណូល {finCompYearBKh}</th>
                          <th style={{ textAlign: 'right' }}>កើន/ថយ ចំណូល</th>
                          <th style={{ textAlign: 'right' }}>ចំណាយ {finCompYearAKh}</th>
                          <th style={{ textAlign: 'right' }}>ចំណាយ {finCompYearBKh}</th>
                          <th style={{ textAlign: 'right' }}>កើន/ថយ ចំណាយ</th>
                        </tr>
                      ) : (
                        <tr>
                          <th style={{ width: 46, textAlign: 'center' }}>ល.រ</th>
                          <th>ខែ</th>
                          <th style={{ textAlign: 'right' }}>
                            {financeCompareMetric === 'income' ? `ចំណូល ${finCompYearAKh}` : `ចំណាយ ${finCompYearAKh}`}
                          </th>
                          <th style={{ textAlign: 'right' }}>
                            {financeCompareMetric === 'income' ? `ចំណូល ${finCompYearBKh}` : `ចំណាយ ${finCompYearBKh}`}
                          </th>
                          <th style={{ textAlign: 'right' }}>កើន/ថយ</th>
                          <th style={{ width: 92, textAlign: 'center' }}>ភាគរយ</th>
                        </tr>
                      )}
                    </thead>
                    <tbody>
                      {finCompData.monthlyRows.map((m) => {
                        if (financeCompareMetric === 'both') {
                          return (
                            <tr key={m.monthIndex}>
                              <td className="oa-td-center oa-td-muted">{toKhmerDigits(m.monthIndex)}</td>
                              <td className="oa-td-bold">{m.monthLabel}</td>
                              <td className="oa-td-right oa-td-inc">
                                <MoneyStack riel={m.incARiel} usd={m.incAUsd} />
                              </td>
                              <td className="oa-td-right oa-td-inc">
                                <MoneyStack riel={m.incBRiel} usd={m.incBUsd} />
                              </td>
                              <td className="oa-td-right">
                                <SignedMoneyStack riel={m.incDiffRiel} usd={m.incDiffUsd} />
                              </td>
                              <td className="oa-td-right oa-td-exp">
                                <MoneyStack riel={m.expARiel} usd={m.expAUsd} />
                              </td>
                              <td className="oa-td-right oa-td-exp">
                                <MoneyStack riel={m.expBRiel} usd={m.expBUsd} />
                              </td>
                              <td className="oa-td-right">
                                <SignedMoneyStack riel={m.expDiffRiel} usd={m.expDiffUsd} invertTone />
                              </td>
                            </tr>
                          );
                        }
                        const isInc = financeCompareMetric === 'income';
                        const aR = isInc ? m.incARiel : m.expARiel;
                        const aU = isInc ? m.incAUsd : m.expAUsd;
                        const bR = isInc ? m.incBRiel : m.expBRiel;
                        const bU = isInc ? m.incBUsd : m.expBUsd;
                        const dR = isInc ? m.incDiffRiel : m.expDiffRiel;
                        const dU = isInc ? m.incDiffUsd : m.expDiffUsd;
                        const pctVal = aR > 0 ? Number((((bR - aR) / Math.abs(aR)) * 100).toFixed(1)) : null;
                        return (
                          <tr key={m.monthIndex}>
                            <td className="oa-td-center oa-td-muted">{toKhmerDigits(m.monthIndex)}</td>
                            <td className="oa-td-bold">{m.monthLabel}</td>
                            <td className={`oa-td-right ${isInc ? 'oa-td-inc' : 'oa-td-exp'}`}>
                              <MoneyStack riel={aR} usd={aU} />
                            </td>
                            <td className={`oa-td-right ${isInc ? 'oa-td-inc' : 'oa-td-exp'}`}>
                              <MoneyStack riel={bR} usd={bU} />
                            </td>
                            <td className="oa-td-right">
                              <SignedMoneyStack riel={dR} usd={dU} invertTone={!isInc} />
                            </td>
                            <td className="oa-td-center">
                              <span
                                className={`oa-yoy-pct-pill ${
                                  pctVal === null
                                    ? 'oa-is-flat'
                                    : (isInc ? dR < 0 : dR > 0)
                                      ? 'oa-is-neg'
                                      : 'oa-is-pos'
                                }`}
                              >
                                {formatStatPctBadge(pctVal)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      {financeCompareMetric === 'both' ? (
                        <tr className="oa-ak-tfoot-row">
                          <td colSpan={2} className="oa-td-bold">សរុបប្រចាំឆ្នាំ</td>
                          <td className="oa-td-right oa-td-inc">
                            <MoneyStack riel={finCompData.monthlyTotals.incARiel} usd={finCompData.monthlyTotals.incAUsd} />
                          </td>
                          <td className="oa-td-right oa-td-inc">
                            <MoneyStack riel={finCompData.monthlyTotals.incBRiel} usd={finCompData.monthlyTotals.incBUsd} />
                          </td>
                          <td className="oa-td-right">
                            <SignedMoneyStack riel={finCompData.monthlyTotals.incDiffRiel} usd={finCompData.monthlyTotals.incDiffUsd} />
                          </td>
                          <td className="oa-td-right oa-td-exp">
                            <MoneyStack riel={finCompData.monthlyTotals.expARiel} usd={finCompData.monthlyTotals.expAUsd} />
                          </td>
                          <td className="oa-td-right oa-td-exp">
                            <MoneyStack riel={finCompData.monthlyTotals.expBRiel} usd={finCompData.monthlyTotals.expBUsd} />
                          </td>
                          <td className="oa-td-right">
                            <SignedMoneyStack riel={finCompData.monthlyTotals.expDiffRiel} usd={finCompData.monthlyTotals.expDiffUsd} invertTone />
                          </td>
                        </tr>
                      ) : (
                        <tr className="oa-ak-tfoot-row">
                          <td colSpan={2} className="oa-td-bold">សរុបប្រចាំឆ្នាំ</td>
                          <td className={`oa-td-right ${financeCompareMetric === 'income' ? 'oa-td-inc' : 'oa-td-exp'}`}>
                            <MoneyStack
                              riel={financeCompareMetric === 'income' ? finCompKpis.incARiel : finCompKpis.expARiel}
                              usd={financeCompareMetric === 'income' ? finCompKpis.incAUsd : finCompKpis.expAUsd}
                            />
                          </td>
                          <td className={`oa-td-right ${financeCompareMetric === 'income' ? 'oa-td-inc' : 'oa-td-exp'}`}>
                            <MoneyStack
                              riel={financeCompareMetric === 'income' ? finCompKpis.incBRiel : finCompKpis.expBRiel}
                              usd={financeCompareMetric === 'income' ? finCompKpis.incBUsd : finCompKpis.expBUsd}
                            />
                          </td>
                          <td className="oa-td-right">
                            <SignedMoneyStack
                              riel={financeCompareMetric === 'income' ? finCompKpis.incDiffRiel : finCompKpis.expDiffRiel}
                              usd={financeCompareMetric === 'income' ? finCompKpis.incDiffUsd : finCompKpis.expDiffUsd}
                              invertTone={financeCompareMetric === 'expense'}
                            />
                          </td>
                          <td className="oa-td-center">
                            <span
                              className={`oa-yoy-pct-pill ${
                                financeCompareMetric === 'income'
                                  ? finCompKpis.incDiffRiel < 0
                                    ? 'oa-is-neg'
                                    : 'oa-is-pos'
                                  : finCompKpis.expDiffRiel > 0
                                    ? 'oa-is-neg'
                                    : 'oa-is-pos'
                              }`}
                            >
                              {formatStatPctBadge(
                                financeCompareMetric === 'income' ? finCompKpis.incPct : finCompKpis.expPct
                              )}
                            </span>
                          </td>
                        </tr>
                      )}
                    </tfoot>
                  </table>
                </StatsA4Paper>
              </div>
            )}
          </div>
          )}
        </>
      )}

      {/* ================================================================== */}
      {/* BRANCH 2: កម្មវិធីបុណ្យទាំងអស់ (3 KPIs + Per-Ceremony Cards + List) */}
      {/* ================================================================== */}
      {sectionMode === 'ceremonies' && (
        <>
          {/* 3 SUMMARY KPI CARDS: ចំណូល | ចំណាយ | សមតុល្យ (All Ceremonies OR Selected Ceremony) */}
          <div className="oa-ak-kpi-grid oa-ak-kpi-3">
            {/* CARD 1: ចំណូលសរុប */}
            <div className="oa-ak-kpi-card oa-ak-kpi-green oa-ak-kpi-display">
              <div className="oa-ak-kpi-content">
                <div className="oa-ak-kpi-head">
                  <span>💰 ចំណូលសរុប</span>
                  <span className="oa-ak-kpi-period">{activeCeremonyKpis.shortLabel}</span>
                </div>
                <div className="oa-ak-kpi-val">{formatRiel(activeCeremonyKpis.incomeRiel)}</div>
                <div className="oa-ak-kpi-usd">{formatUsd(activeCeremonyKpis.incomeUsd)}</div>
                <div className="oa-ak-kpi-sub">
                  បច្ច័យចំណូល • {toKhmerDigits(activeCeremonyKpis.incomeCount)} នាក់/ខ្ទង់
                </div>
              </div>
              <div className="oa-ak-kpi-icon">
                <TrendingUp size={22} />
              </div>
            </div>

            {/* CARD 2: ចំណាយសរុប */}
            <div className="oa-ak-kpi-card oa-ak-kpi-red oa-ak-kpi-display">
              <div className="oa-ak-kpi-content">
                <div className="oa-ak-kpi-head">
                  <span>💸 ចំណាយសរុប</span>
                  <span className="oa-ak-kpi-period">{activeCeremonyKpis.shortLabel}</span>
                </div>
                <div className="oa-ak-kpi-val">{formatRiel(activeCeremonyKpis.expenseRiel)}</div>
                <div className="oa-ak-kpi-usd">{formatUsd(activeCeremonyKpis.expenseUsd)}</div>
                <div className="oa-ak-kpi-sub">
                  ចំណាយក្នុងបុណ្យ • {toKhmerDigits(activeCeremonyKpis.expenseCount)} ខ្ទង់
                </div>
              </div>
              <div className="oa-ak-kpi-icon">
                <TrendingDown size={22} />
              </div>
            </div>

            {/* CARD 3: សមតុល្យសរុប (ចំណូល − ចំណាយ) */}
            {(() => {
              const balR = Math.round(Number(activeCeremonyKpis.balanceRiel) || 0);
              const balU = Number((Number(activeCeremonyKpis.balanceUsd) || 0).toFixed(2));
              const hasBalance = balR !== 0 || balU !== 0;

              let balState = 'ready'; // 'ready' | 'synced' | 'outdated' | 'in_all'
              let balMonthShort = autoTargetMonth.shortMonthName;

              if (selectedCeremonyObj) {
                const tr = ceremonyTransfers.byCeremonyId[selectedCeremonyObj.id];
                if (tr) {
                  balMonthShort = tr.shortMonth;
                  balState =
                    Math.round(tr.balanceRiel) === balR && Number(tr.balanceUsd.toFixed(2)) === balU
                      ? 'synced'
                      : 'outdated';
                } else if (ceremonyTransfers.allCeremonies) {
                  balMonthShort = ceremonyTransfers.allCeremonies.shortMonth;
                  balState = 'in_all';
                }
              } else {
                const nonZeroRows = (ceremonies.summaryRows || []).filter(
                  (c) => (Number(c.balanceRiel) || 0) !== 0 || (Number(c.balanceUsd) || 0) !== 0
                );
                const transferredIndiv = nonZeroRows.filter((c) =>
                  Boolean(ceremonyTransfers.byCeremonyId[c.id])
                );
                if (transferredIndiv.length > 0) {
                  const allIndivSynced =
                    transferredIndiv.length === nonZeroRows.length &&
                    nonZeroRows.every((c) => {
                      const tr = ceremonyTransfers.byCeremonyId[c.id];
                      return (
                        tr &&
                        Math.round(tr.balanceRiel) === Math.round(Number(c.balanceRiel) || 0) &&
                        Number(tr.balanceUsd.toFixed(2)) ===
                          Number((Number(c.balanceUsd) || 0).toFixed(2))
                      );
                    });
                  balMonthShort =
                    ceremonyTransfers.byCeremonyId[transferredIndiv[0].id]?.shortMonth ||
                    autoTargetMonth.shortMonthName;
                  balState = allIndivSynced ? 'synced' : 'outdated';
                } else if (ceremonyTransfers.allCeremonies) {
                  const allTr = ceremonyTransfers.allCeremonies;
                  balMonthShort = allTr.shortMonth;
                  balState =
                    Math.round(allTr.balanceRiel) === balR &&
                    Number(allTr.balanceUsd.toFixed(2)) === balU
                      ? 'synced'
                      : 'outdated';
                }
              }

              return (
                <div
                  className={`oa-ak-kpi-card oa-ak-kpi-display oa-ak-kpi-balance ${
                    activeCeremonyKpis.isDeficit ? 'oa-ak-kpi-red' : 'oa-ak-kpi-blue'
                  }`}
                >
                  <div className="oa-ak-kpi-content">
                    <div className="oa-ak-kpi-head">
                      <span>⚖️ សមតុល្យសរុប</span>
                      <span className="oa-ak-kpi-period">ឆ្នាំ {summary.activeYearKh}</span>
                    </div>
                    <div className="oa-ak-kpi-val">{formatRiel(activeCeremonyKpis.balanceRiel)}</div>
                    <div className="oa-ak-kpi-usd">{formatUsd(activeCeremonyKpis.balanceUsd)}</div>
                    <div className="oa-ak-kpi-sub">
                      ចំណូល − ចំណាយ • {activeCeremonyKpis.scopeLabel}
                    </div>
                    <div className="oa-cer-kpi-transfer-wrap oa-no-print">
                      <button
                        type="button"
                        className={`oa-cer-transfer-btn oa-cer-transfer-kpi ${
                          balState === 'synced' || balState === 'in_all'
                            ? 'oa-is-synced'
                            : balState === 'outdated'
                              ? 'oa-is-outdated'
                              : ''
                        }`}
                        disabled={isHistoricalLocked || !hasBalance}
                        onClick={handleTransferBalanceCard}
                        title={
                          isHistoricalLocked
                            ? 'ឆ្នាំចាស់ត្រូវបានចាក់សោ — ចុច 🔓 បើកសិទ្ធិកែ ជាមុនសិន'
                            : !hasBalance
                              ? 'មិនមានសមតុល្យសម្រាប់បញ្ចូលទេ'
                              : balState === 'synced'
                                ? `បានបញ្ចូលក្នុងបញ្ជីខែ${balMonthShort} រួចរាល់ — ចុចដើម្បីទៅមើលបញ្ជីខែ${balMonthShort}`
                                : `បញ្ចូលសមតុល្យចូលបញ្ជីចំណូល-ចំណាយ ខែ${autoTargetMonth.shortMonthName} ដោយស្វ័យប្រវត្តិ`
                        }
                      >
                        {balState === 'synced' ? (
                          <>
                            <Check size={13} />
                            <span>បានបញ្ចូលខែ{balMonthShort}</span>
                          </>
                        ) : balState === 'in_all' ? (
                          <>
                            <Check size={13} />
                            <span>ក្នុងសរុប (ខែ{balMonthShort})</span>
                          </>
                        ) : balState === 'outdated' ? (
                          <>
                            <RefreshCw size={12} />
                            <span>បញ្ចូល/កែ (ខែ{autoTargetMonth.shortMonthName})</span>
                          </>
                        ) : (
                          <span>📥 បញ្ចូលចូលខែ{autoTargetMonth.shortMonthName}</span>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="oa-ak-kpi-icon">
                    <Scale size={22} />
                  </div>
                </div>
              );
            })()}
          </div>

          {ceremonyTransferToast && (
            <div
              className={`oa-cer-transfer-toast ${
                ceremonyTransferToast.tone === 'info' ? 'oa-is-info' : 'oa-is-success'
              } oa-no-print`}
              role="status"
            >
              <span className="oa-cer-transfer-toast-msg">
                {ceremonyTransferToast.tone === 'info' ? 'ℹ️' : '✅'} {ceremonyTransferToast.message}
              </span>
              <div className="oa-cer-transfer-toast-actions">
                {ceremonyTransferToast.monthKey && onJumpToMonth && (
                  <button
                    type="button"
                    className="oa-cer-transfer-jump-btn"
                    onClick={() => {
                      const targetMk = ceremonyTransferToast.monthKey;
                      setCeremonyTransferToast(null);
                      onJumpToMonth(targetMk);
                    }}
                  >
                    <span>មើលបញ្ជីខែ{ceremonyTransferToast.shortMonth}</span>
                    <ArrowRight size={13} />
                  </button>
                )}
                <button
                  type="button"
                  className="oa-cer-transfer-toast-close"
                  onClick={() => setCeremonyTransferToast(null)}
                  aria-label="បិទសារ"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {/* PER-CEREMONY INTERACTIVE BOXES (Click any box -> shows its Income / Expense / Balance & Details) */}
          <div className="oa-cer-stage">
            <div className="oa-cer-stage-head">
              <div>
                <strong>
                  🪷 កម្មវិធីបុណ្យនីមួយៗ (ឆ្នាំ {summary.activeYearKh})
                </strong>
                <span className="oa-ak-table-hint">
                  ចុចលើប្រអប់បុណ្យណាមួយ ដើម្បីមើល ចំណូល ចំណាយ សមតុល្យ និងបញ្ជីលម្អិតនៃបុណ្យនោះ
                </span>
              </div>
              <div className="oa-cer-stage-head-actions oa-no-print">
                {ceremonies.summaryRows.length > 4 && (
                  <div className="oa-cer-carousel-nav" role="group" aria-label="អូសមើលកម្មវិធីបុណ្យ">
                    <span className="oa-cer-carousel-count">
                      អូសឆ្វេង-ស្ដាំ • {toKhmerDigits(ceremonies.summaryRows.length)} បុណ្យ
                    </span>
                    <button
                      type="button"
                      className="oa-cer-carousel-btn"
                      aria-label="មើលបុណ្យខាងឆ្វេង"
                      onClick={() => scrollCeremonyCards(-1)}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      className="oa-cer-carousel-btn"
                      aria-label="មើលបុណ្យខាងស្ដាំ"
                      onClick={() => scrollCeremonyCards(1)}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
                {selectedCeremonyObj && (
                  <button
                    type="button"
                    className="oa-ak-back-pill oa-no-print"
                    onClick={() => {
                      setCeremonyFilter('all');
                      setCeremonyTypeFilter('all');
                      setCeremonySubView('summary');
                    }}
                  >
                    <ArrowLeft size={13} />
                    <span>បង្ហាញបុណ្យទាំងអស់</span>
                  </button>
                )}
              </div>
            </div>

            <div
              ref={cerCardsGridRef}
              className="oa-cer-cards-grid"
              role="group"
              aria-label="ជ្រើសកម្មវិធីបុណ្យ"
            >
              {ceremonies.summaryRows.map((c) => {
                const isSelected = ceremonyFilter === c.id;
                return (
                  <div
                    key={c.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    className={`oa-cer-box ${isSelected ? 'oa-is-selected' : ''} ${
                      ceremonyFilter !== 'all' && !isSelected ? 'oa-is-dimmed' : ''
                    }`}
                    style={{ '--cer-accent': c.color }}
                    onClick={() => {
                      if (isSelected) {
                        setCeremonyFilter('all');
                        setCeremonyTypeFilter('all');
                        setCeremonySubView('summary');
                      } else {
                        setCeremonyFilter(c.id);
                        setCeremonyTypeFilter('all');
                        setCeremonySubView('details');
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isSelected) {
                          setCeremonyFilter('all');
                          setCeremonyTypeFilter('all');
                          setCeremonySubView('summary');
                        } else {
                          setCeremonyFilter(c.id);
                          setCeremonyTypeFilter('all');
                          setCeremonySubView('details');
                        }
                      }
                    }}
                  >
                    <div className="oa-cer-box-top">
                      <div className="oa-cer-box-title-wrap">
                        <span className="oa-cer-box-icon" aria-hidden="true">
                          {c.icon}
                        </span>
                        <div>
                          <div className="oa-cer-box-name">{c.shortLabel}</div>
                          <div className="oa-cer-box-meta">{c.metaText}</div>
                        </div>
                      </div>
                      {isSelected && <span className="oa-cer-active-badge">កំពុងមើល ✓</span>}
                    </div>

                    <div className="oa-cer-metrics">
                      <div className="oa-cer-metric-row oa-cer-row-inc">
                        <span className="oa-cer-metric-label">ចំណូល</span>
                        <span className="oa-cer-metric-val">
                          <span>{formatRiel(c.incomeRiel)}</span>
                          {c.incomeUsd > 0 && (
                            <span className="oa-cer-metric-usd">{formatUsd(c.incomeUsd)}</span>
                          )}
                        </span>
                      </div>

                      <div className="oa-cer-metric-row oa-cer-row-exp">
                        <span className="oa-cer-metric-label">ចំណាយ</span>
                        <span className="oa-cer-metric-val">
                          <span>{formatRiel(c.expenseRiel)}</span>
                          {c.expenseUsd > 0 && (
                            <span className="oa-cer-metric-usd">{formatUsd(c.expenseUsd)}</span>
                          )}
                        </span>
                      </div>

                      <div
                        className={`oa-cer-metric-row oa-cer-row-bal ${
                          c.isDeficit ? 'oa-is-deficit' : ''
                        }`}
                      >
                        <span className="oa-cer-metric-label">សមតុល្យ</span>
                        <span className="oa-cer-metric-val">
                          <span>{formatRiel(c.balanceRiel)}</span>
                          {c.balanceUsd !== 0 && (
                            <span className="oa-cer-metric-usd">{formatUsd(c.balanceUsd)}</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="oa-cer-box-foot oa-no-print">
                      {(() => {
                        const cBalR = Math.round(Number(c.balanceRiel) || 0);
                        const cBalU = Number((Number(c.balanceUsd) || 0).toFixed(2));
                        const cHasBal = cBalR !== 0 || cBalU !== 0;
                        const tr = ceremonyTransfers.byCeremonyId[c.id];
                        const allTr = ceremonyTransfers.allCeremonies;
                        let cardState = 'ready';
                        let trMonth = autoTargetMonth.shortMonthName;
                        if (tr) {
                          trMonth = tr.shortMonth;
                          cardState =
                            Math.round(tr.balanceRiel) === cBalR &&
                            Number(tr.balanceUsd.toFixed(2)) === cBalU
                              ? 'synced'
                              : 'outdated';
                        } else if (allTr) {
                          trMonth = allTr.shortMonth;
                          cardState = 'in_all';
                        }
                        return (
                          <button
                            type="button"
                            className={`oa-cer-transfer-btn ${
                              cardState === 'synced' || cardState === 'in_all'
                                ? 'oa-is-synced'
                                : cardState === 'outdated'
                                  ? 'oa-is-outdated'
                                  : ''
                            }`}
                            disabled={isHistoricalLocked || !cHasBal}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTransferSingleCeremony(c);
                            }}
                            title={
                              isHistoricalLocked
                                ? 'ឆ្នាំចាស់ត្រូវបានចាក់សោ'
                                : !cHasBal
                                  ? 'មិនមានសមតុល្យសម្រាប់បញ្ចូលទេ'
                                  : cardState === 'synced'
                                    ? `បានបញ្ចូលក្នុងបញ្ជីខែ${trMonth} រួចរាល់ — ចុចដើម្បីមើលបញ្ជីខែ${trMonth}`
                                    : cardState === 'in_all'
                                      ? `បានបញ្ចូលរួចក្នុងសមតុល្យសរុប (ខែ${trMonth})`
                                      : cardState === 'outdated'
                                        ? `ទិន្នន័យបុណ្យមានការផ្លាស់ប្ដូរ — ចុចដើម្បី Update ក្នុងខែ${trMonth}`
                                        : `បញ្ចូលសមតុល្យបុណ្យនេះចូលបញ្ជីខែ${autoTargetMonth.shortMonthName} ដោយស្វ័យប្រវត្តិ`
                            }
                          >
                            {cardState === 'synced' ? (
                              <>
                                <Check size={12} />
                                <span>ចូលខែ{trMonth}</span>
                              </>
                            ) : cardState === 'in_all' ? (
                              <>
                                <Check size={12} />
                                <span>ក្នុងសរុប ({trMonth})</span>
                              </>
                            ) : cardState === 'outdated' ? (
                              <>
                                <RefreshCw size={11} />
                                <span>Update ({trMonth})</span>
                              </>
                            ) : (
                              <span>📥 បញ្ចូលខែ{autoTargetMonth.shortMonthName}</span>
                            )}
                          </button>
                        );
                      })()}
                      <button
                        type="button"
                        className="oa-cer-doc-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSubTab('ceremonies', c.id);
                        }}
                      >
                        បើកឯកសារ →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CEREMONY SUMMARY / DETAILED / COMPARISON TABLE CARD */}
          <div className="oa-ak-table-card oa-ak-a4-card-host">
            <div className="oa-ak-table-card-head oa-no-print">
              <div className="oa-ak-table-title-wrap">
                <strong>
                  {ceremonySubView === 'comparison'
                    ? `📈 ប្រៀបធៀបកើន/ថយ ចំណូល-ចំណាយកម្មវិធីបុណ្យ (${cerCompYearAKh}–${cerCompYearBKh})`
                    : ceremonyFilter === 'all' && ceremonySubView === 'summary'
                      ? `📊 តារាងសង្ខេប ចំណូល-ចំណាយ និងសមតុល្យ កម្មវិធីបុណ្យទាំងអស់ (ឆ្នាំ ${summary.activeYearKh})`
                      : selectedCeremonyObj
                        ? `📋 លម្អិត ចំណូល-ចំណាយ និងរាយនាម៖ ${selectedCeremonyObj.icon} ${selectedCeremonyObj.label}`
                        : `📋 បញ្ជីចំណូល-ចំណាយ និងសប្បុរសជនកម្មវិធីបុណ្យទាំងអស់ (ឆ្នាំ ${summary.activeYearKh})`}
                </strong>
                <span className="oa-ak-table-hint">
                  {ceremonySubView === 'comparison'
                    ? 'ធៀបចំណូល ចំណាយ និងសមតុល្យគ្រប់កម្មវិធីបុណ្យឆ្លងឆ្នាំស្វ័យប្រវត្តិ (លំនាំដើម ២ ឆ្នាំចុងក្រោយ)'
                    : ceremonyFilter === 'all' && ceremonySubView === 'summary'
                      ? 'ទិន្នន័យកម្មវិធីបុណ្យផ្ដាច់ដាច់ដោយឡែកពីបញ្ជីចំណូល-ចំណាយប្រចាំខែវត្ត ១០០%'
                      : 'អាចច្រោះមើល ចំណូល ឬ ចំណាយ និងស្វែងរកឈ្មោះសប្បុរសជន ឬបរិយាយបានភ្លាមៗ'}
                </span>
              </div>

              <div className="oa-ak-view-switch oa-no-print" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={ceremonyFilter === 'all' && ceremonySubView === 'summary'}
                  className={`oa-ak-view-btn ${
                    ceremonyFilter === 'all' && ceremonySubView === 'summary' ? 'oa-is-active' : ''
                  }`}
                  onClick={() => {
                    setCeremonyFilter('all');
                    setCeremonyTypeFilter('all');
                    setCeremonySubView('summary');
                  }}
                >
                  <span className="oa-ak-sec-label-full">📊 សង្ខេបបុណ្យទាំងអស់</span>
                  <span className="oa-ak-sec-label-short">📊 សង្ខេប</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={ceremonySubView !== 'comparison' && (ceremonyFilter !== 'all' || ceremonySubView === 'details')}
                  className={`oa-ak-view-btn ${
                    ceremonySubView !== 'comparison' && (ceremonyFilter !== 'all' || ceremonySubView === 'details')
                      ? 'oa-is-active'
                      : ''
                  }`}
                  onClick={() => setCeremonySubView('details')}
                >
                  📋 លម្អិត ({toKhmerDigits(displayedCeremonyRecords.length)})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={ceremonySubView === 'comparison'}
                  className={`oa-ak-view-btn ${ceremonySubView === 'comparison' ? 'oa-is-active' : ''}`}
                  onClick={() => {
                    setCeremonyFilter('all');
                    setCeremonyTypeFilter('all');
                    setCeremonySubView('comparison');
                  }}
                >
                  📈 កើន/ថយ
                </button>
              </div>
            </div>

            {/* VIEW A: COMPLETE SUMMARY TABLE (ចំណូល | ចំណាយ | សមតុល្យ) ON A4 PAPER */}
            {ceremonyFilter === 'all' && ceremonySubView === 'summary' && (
              <StatsA4Paper
                docTitle={`របាយការណ៍សង្ខេប ចំណូល-ចំណាយ និងសមតុល្យ កម្មវិធីបុណ្យទាំងអស់ (ឆ្នាំ ${summary.activeYearKh})`}
                docSubtitle={`ចំណូលបុណ្យសរុប៖ ${formatRiel(ceremonies.grandIncomeRiel)}${ceremonies.grandIncomeUsd ? ` / ${formatUsd(ceremonies.grandIncomeUsd)}` : ''}  •  ចំណាយ៖ ${formatRiel(ceremonies.grandExpenseRiel)}${ceremonies.grandExpenseUsd ? ` / ${formatUsd(ceremonies.grandExpenseUsd)}` : ''}  •  សមតុល្យ៖ ${formatRiel(ceremonies.grandBalanceRiel)}${ceremonies.grandBalanceUsd ? ` / ${formatUsd(ceremonies.grandBalanceUsd)}` : ''}`}
                pdfFileName={`សង្ខេបកម្មវិធីបុណ្យទាំងអស់-${summary.activeYear}.pdf`}
                orientation="landscape"
                activeYearKh={summary.activeYearKh}
              >
                <table className="oa-ak-table oa-ak-cer-summary-table">
                  <thead>
                    <tr>
                      <th style={{ width: 52, textAlign: 'center' }}>ល.រ</th>
                      <th>ឈ្មោះកម្មវិធីបុណ្យ</th>
                      <th style={{ textAlign: 'center' }} className="oa-ak-col-meta-hide-m">ចំនួន</th>
                      <th style={{ textAlign: 'right' }}>ចំណូល</th>
                      <th style={{ textAlign: 'right' }}>ចំណាយ</th>
                      <th style={{ textAlign: 'right' }}>សមតុល្យ</th>
                      <th style={{ width: 118, textAlign: 'center' }} className="oa-no-print">
                        <span className="oa-ak-sec-label-full">ឯកសារ</span>
                        <span className="oa-ak-sec-label-short">A4</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ceremonies.summaryRows.map((c, idx) => (
                      <tr
                        key={c.id}
                        className="oa-ak-clickable-row"
                        onClick={() => {
                          setCeremonyFilter(c.id);
                          setCeremonyTypeFilter('all');
                          setCeremonySubView('details');
                        }}
                      >
                        <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                        <td className="oa-td-bold">
                          <div className="oa-ak-cer-name-cell">
                            <span style={{ marginRight: 4 }}>{c.icon}</span>
                            <span className="oa-ak-sec-label-full">{c.label}</span>
                            <span className="oa-ak-sec-label-short">{c.shortLabel || c.label}</span>
                          </div>
                          <div className="oa-td-mini-sub oa-ak-sec-label-short">{c.metaText}</div>
                        </td>
                        <td className="oa-td-center oa-ak-col-meta-hide-m">
                          <span className="oa-ak-count-chip">{c.metaText}</span>
                        </td>
                        <td className="oa-td-right oa-td-inc">
                          <MoneyStack riel={c.incomeRiel} usd={c.incomeUsd} />
                        </td>
                        <td className="oa-td-right oa-td-exp">
                          {c.expenseRiel > 0 || c.expenseUsd > 0 ? (
                            <MoneyStack riel={c.expenseRiel} usd={c.expenseUsd} />
                          ) : (
                            <span className="oa-td-dash">០ ៛</span>
                          )}
                        </td>
                        <td
                          className={`oa-td-right oa-td-bold ${
                            c.isDeficit ? 'oa-td-exp' : 'oa-td-bal'
                          }`}
                        >
                          <MoneyStack riel={c.balanceRiel} usd={c.balanceUsd} />
                        </td>
                        <td
                          className="oa-td-center oa-no-print"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="oa-ak-row-link-btn"
                            onClick={() => onSelectSubTab('ceremonies', c.id)}
                            title={`បើកឯកសារ ${c.label}`}
                          >
                            <span className="oa-ak-sec-label-full">បើកឯកសារ →</span>
                            <span className="oa-ak-sec-label-short">📄</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="oa-ak-tfoot-row">
                      <td colSpan={2} className="oa-td-bold">
                        <span className="oa-ak-sec-label-full">សរុបកម្មវិធីបុណ្យទាំងអស់</span>
                        <span className="oa-ak-sec-label-short">សរុបរួម</span>
                      </td>
                      <td className="oa-td-center oa-td-bold oa-ak-col-meta-hide-m">
                        {toKhmerDigits(ceremonies.totalRecordsCount)} នាក់/ខ្ទង់
                      </td>
                      <td className="oa-td-right oa-td-inc">
                        <MoneyStack
                          riel={ceremonies.grandIncomeRiel}
                          usd={ceremonies.grandIncomeUsd}
                        />
                      </td>
                      <td className="oa-td-right oa-td-exp">
                        <MoneyStack
                          riel={ceremonies.grandExpenseRiel}
                          usd={ceremonies.grandExpenseUsd}
                        />
                      </td>
                      <td
                        className={`oa-td-right oa-td-bold ${
                          ceremonies.grandIsDeficit ? 'oa-td-exp' : 'oa-td-bal'
                        }`}
                      >
                        <MoneyStack
                          riel={ceremonies.grandBalanceRiel}
                          usd={ceremonies.grandBalanceUsd}
                        />
                      </td>
                      <td className="oa-no-print" />
                    </tr>
                  </tfoot>
                </table>
              </StatsA4Paper>
            )}

            {/* VIEW C: CROSS-YEAR ALL-CEREMONIES COMPARISON (ចំណូល | ចំណាយ | សមតុល្យ) */}
            {ceremonySubView === 'comparison' && (
              <div className="oa-ak-yoy-panel">
                <div className="oa-ak-yoy-toolbar oa-no-print">
                  <YearComparisonBar
                    availableYears={ceremonyCompCatalog.years}
                    yearA={cerCompYearA}
                    yearB={cerCompYearB}
                    activeYear={summary.activeYear}
                    onSelectPair={(a, b) => setCeremonyComparePair([String(a), String(b)])}
                    modeToggle={{
                      value: ceremonyCompareMetric,
                      options: [
                        { value: 'both', label: 'ចំណូល & ចំណាយ' },
                        { value: 'income', label: 'ចំណូល' },
                        { value: 'expense', label: 'ចំណាយ' },
                        { value: 'balance', label: 'សមតុល្យ' }
                      ],
                      onChange: setCeremonyCompareMetric
                    }}
                  />
                </div>

                <div className="oa-ak-yoy-kpi-grid">
                  <div className="oa-ak-yoy-kpi-card oa-yoy-card-inc">
                    <div className="oa-yoy-kpi-top">
                      <span className="oa-yoy-kpi-label">
                        <span className="oa-ak-sec-label-full">💰 ចំណូលបុណ្យសរុប ({cerCompYearAKh}→{cerCompYearBKh})</span>
                        <span className="oa-ak-sec-label-short">💰 ចំណូល</span>
                      </span>
                      <span className={`oa-yoy-pct-pill ${cerCompData.totals.incomeDiffRiel < 0 ? 'oa-is-neg' : 'oa-is-pos'}`}>
                        {formatStatPctBadge(cerCompData.totals.incomePct)}
                      </span>
                    </div>
                    <div className="oa-yoy-kpi-pair">
                      <div>
                        <small>ឆ្នាំ {cerCompYearAKh}</small>
                        <MoneyStack riel={cerCompData.totals.incomeARiel} usd={cerCompData.totals.incomeAUsd} />
                      </div>
                      <div>
                        <small>ឆ្នាំ {cerCompYearBKh}</small>
                        <MoneyStack riel={cerCompData.totals.incomeBRiel} usd={cerCompData.totals.incomeBUsd} />
                      </div>
                    </div>
                    <div className="oa-yoy-kpi-diff-row">
                      <span>កើន/ថយ៖</span>
                      <SignedMoneyStack riel={cerCompData.totals.incomeDiffRiel} usd={cerCompData.totals.incomeDiffUsd} />
                    </div>
                  </div>

                  <div className="oa-ak-yoy-kpi-card oa-yoy-card-exp">
                    <div className="oa-yoy-kpi-top">
                      <span className="oa-yoy-kpi-label">
                        <span className="oa-ak-sec-label-full">💸 ចំណាយបុណ្យសរុប ({cerCompYearAKh}→{cerCompYearBKh})</span>
                        <span className="oa-ak-sec-label-short">💸 ចំណាយ</span>
                      </span>
                      <span className={`oa-yoy-pct-pill ${cerCompData.totals.expenseDiffRiel > 0 ? 'oa-is-neg' : 'oa-is-pos'}`}>
                        {formatStatPctBadge(cerCompData.totals.expensePct)}
                      </span>
                    </div>
                    <div className="oa-yoy-kpi-pair">
                      <div>
                        <small>ឆ្នាំ {cerCompYearAKh}</small>
                        <MoneyStack riel={cerCompData.totals.expenseARiel} usd={cerCompData.totals.expenseAUsd} />
                      </div>
                      <div>
                        <small>ឆ្នាំ {cerCompYearBKh}</small>
                        <MoneyStack riel={cerCompData.totals.expenseBRiel} usd={cerCompData.totals.expenseBUsd} />
                      </div>
                    </div>
                    <div className="oa-yoy-kpi-diff-row">
                      <span>កើន/ថយ៖</span>
                      <SignedMoneyStack riel={cerCompData.totals.expenseDiffRiel} usd={cerCompData.totals.expenseDiffUsd} invertTone />
                    </div>
                  </div>

                  <div className="oa-ak-yoy-kpi-card oa-yoy-card-bal">
                    <div className="oa-yoy-kpi-top">
                      <span className="oa-yoy-kpi-label">
                        <span className="oa-ak-sec-label-full">⚖️ សមតុល្យបុណ្យសរុប ({cerCompYearAKh}→{cerCompYearBKh})</span>
                        <span className="oa-ak-sec-label-short">⚖️ សមតុល្យ</span>
                      </span>
                      <span className={`oa-yoy-pct-pill ${cerCompData.totals.balanceDiffRiel < 0 ? 'oa-is-neg' : 'oa-is-pos'}`}>
                        {formatStatPctBadge(cerCompData.totals.balancePct)}
                      </span>
                    </div>
                    <div className="oa-yoy-kpi-pair">
                      <div>
                        <small>ឆ្នាំ {cerCompYearAKh}</small>
                        <MoneyStack riel={cerCompData.totals.balanceARiel} usd={cerCompData.totals.balanceAUsd} />
                      </div>
                      <div>
                        <small>ឆ្នាំ {cerCompYearBKh}</small>
                        <MoneyStack riel={cerCompData.totals.balanceBRiel} usd={cerCompData.totals.balanceBUsd} />
                      </div>
                    </div>
                    <div className="oa-yoy-kpi-diff-row">
                      <span>កើន/ថយ៖</span>
                      <SignedMoneyStack riel={cerCompData.totals.balanceDiffRiel} usd={cerCompData.totals.balanceDiffUsd} />
                    </div>
                  </div>
                </div>

                <StatsA4Paper
                  docTitle={`របាយការណ៍ប្រៀបធៀបកើន/ថយ កម្មវិធីបុណ្យទាំងអស់ (${cerCompYearAKh}–${cerCompYearBKh})`}
                  docSubtitle={`ប្រៀបធៀប ចំណូល ចំណាយ និងសមតុល្យកម្មវិធីបុណ្យ រវាងឆ្នាំ ${cerCompYearAKh} និង ឆ្នាំ ${cerCompYearBKh}`}
                  pdfFileName={`ប្រៀបធៀបកម្មវិធីបុណ្យ-${cerCompYearA}-${cerCompYearB}.pdf`}
                  orientation={ceremonyCompareMetric === 'both' ? 'landscape' : 'portrait'}
                  activeYearKh={summary.activeYearKh}
                >
                  <table
                    className={`oa-ak-table ${
                      ceremonyCompareMetric === 'both'
                        ? 'oa-ak-yoy-table-wide'
                        : 'oa-ak-cer-yoy-compact'
                    }`}
                  >
                    <thead>
                      {ceremonyCompareMetric === 'both' ? (
                        <tr>
                          <th style={{ width: 46, textAlign: 'center' }}>ល.រ</th>
                          <th>កម្មវិធីបុណ្យ</th>
                          <th style={{ textAlign: 'right' }}>ចំណូល {cerCompYearAKh}</th>
                          <th style={{ textAlign: 'right' }}>ចំណូល {cerCompYearBKh}</th>
                          <th style={{ textAlign: 'right' }}>កើន/ថយ ចំណូល</th>
                          <th style={{ textAlign: 'right' }}>ចំណាយ {cerCompYearAKh}</th>
                          <th style={{ textAlign: 'right' }}>ចំណាយ {cerCompYearBKh}</th>
                          <th style={{ textAlign: 'right' }}>កើន/ថយ ចំណាយ</th>
                          <th style={{ width: 108, textAlign: 'center' }} className="oa-no-print">
                            <span className="oa-ak-sec-label-full">ឯកសារ</span>
                            <span className="oa-ak-sec-label-short">A4</span>
                          </th>
                        </tr>
                      ) : (
                        <tr>
                          <th style={{ width: 46, textAlign: 'center' }}>ល.រ</th>
                          <th>កម្មវិធីបុណ្យ</th>
                          <th style={{ textAlign: 'right' }}>
                            {ceremonyCompareMetric === 'income'
                              ? `ចំណូល ${cerCompYearAKh}`
                              : ceremonyCompareMetric === 'expense'
                                ? `ចំណាយ ${cerCompYearAKh}`
                                : `សមតុល្យ ${cerCompYearAKh}`}
                          </th>
                          <th style={{ textAlign: 'right' }}>
                            {ceremonyCompareMetric === 'income'
                              ? `ចំណូល ${cerCompYearBKh}`
                              : ceremonyCompareMetric === 'expense'
                                ? `ចំណាយ ${cerCompYearBKh}`
                                : `សមតុល្យ ${cerCompYearBKh}`}
                          </th>
                          <th style={{ textAlign: 'right' }}>កើន/ថយ</th>
                          <th style={{ width: 92, textAlign: 'center' }}>ភាគរយ</th>
                          <th style={{ width: 108, textAlign: 'center' }} className="oa-no-print">
                            <span className="oa-ak-sec-label-full">ឯកសារ</span>
                            <span className="oa-ak-sec-label-short">A4</span>
                          </th>
                        </tr>
                      )}
                    </thead>
                    <tbody>
                      {cerCompData.rows.map((r, idx) => {
                        if (ceremonyCompareMetric === 'both') {
                          return (
                            <tr key={r.id}>
                              <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                              <td className="oa-td-bold">
                                <span style={{ marginRight: 4 }}>{r.icon}</span>
                                <span className="oa-ak-sec-label-full">{r.label}</span>
                                <span className="oa-ak-sec-label-short">{r.shortLabel || r.label}</span>
                              </td>
                              <td className="oa-td-right oa-td-inc">
                                <MoneyStack riel={r.incomeARiel} usd={r.incomeAUsd} />
                              </td>
                              <td className="oa-td-right oa-td-inc">
                                <MoneyStack riel={r.incomeBRiel} usd={r.incomeBUsd} />
                              </td>
                              <td className="oa-td-right">
                                <SignedMoneyStack riel={r.incomeDiffRiel} usd={r.incomeDiffUsd} />
                              </td>
                              <td className="oa-td-right oa-td-exp">
                                <MoneyStack riel={r.expenseARiel} usd={r.expenseAUsd} />
                              </td>
                              <td className="oa-td-right oa-td-exp">
                                <MoneyStack riel={r.expenseBRiel} usd={r.expenseBUsd} />
                              </td>
                              <td className="oa-td-right">
                                <SignedMoneyStack riel={r.expenseDiffRiel} usd={r.expenseDiffUsd} invertTone />
                              </td>
                              <td className="oa-td-center oa-no-print">
                                <button
                                  type="button"
                                  className="oa-ak-row-link-btn"
                                  onClick={() => onSelectSubTab('ceremonies', r.id)}
                                  title={`បើកឯកសារ ${r.label}`}
                                >
                                  <span className="oa-ak-sec-label-full">បើកឯកសារ →</span>
                                  <span className="oa-ak-sec-label-short">📄</span>
                                </button>
                              </td>
                            </tr>
                          );
                        }
                        const mKey = ceremonyCompareMetric;
                        const aR = mKey === 'income' ? r.incomeARiel : mKey === 'expense' ? r.expenseARiel : r.balanceARiel;
                        const aU = mKey === 'income' ? r.incomeAUsd : mKey === 'expense' ? r.expenseAUsd : r.balanceAUsd;
                        const bR = mKey === 'income' ? r.incomeBRiel : mKey === 'expense' ? r.expenseBRiel : r.balanceBRiel;
                        const bU = mKey === 'income' ? r.incomeBUsd : mKey === 'expense' ? r.expenseBUsd : r.balanceBUsd;
                        const dR = mKey === 'income' ? r.incomeDiffRiel : mKey === 'expense' ? r.expenseDiffRiel : r.balanceDiffRiel;
                        const dU = mKey === 'income' ? r.incomeDiffUsd : mKey === 'expense' ? r.expenseDiffUsd : r.balanceDiffUsd;
                        const pctVal = mKey === 'income' ? r.incomePct : mKey === 'expense' ? r.expensePct : r.balancePct;
                        const colTone = mKey === 'income' ? 'oa-td-inc' : mKey === 'expense' ? 'oa-td-exp' : 'oa-td-bal';
                        return (
                          <tr key={r.id}>
                            <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                            <td className="oa-td-bold">
                              <span style={{ marginRight: 4 }}>{r.icon}</span>
                              <span className="oa-ak-sec-label-full">{r.label}</span>
                              <span className="oa-ak-sec-label-short">{r.shortLabel || r.label}</span>
                            </td>
                            <td className={`oa-td-right ${colTone}`}>
                              <MoneyStack riel={aR} usd={aU} />
                            </td>
                            <td className={`oa-td-right ${colTone}`}>
                              <MoneyStack riel={bR} usd={bU} />
                            </td>
                            <td className="oa-td-right">
                              <SignedMoneyStack riel={dR} usd={dU} invertTone={mKey === 'expense'} />
                            </td>
                            <td className="oa-td-center">
                              <span
                                className={`oa-yoy-pct-pill ${
                                  pctVal === null
                                    ? 'oa-is-flat'
                                    : (mKey === 'expense' ? dR > 0 : dR < 0)
                                      ? 'oa-is-neg'
                                      : 'oa-is-pos'
                                }`}
                              >
                                {formatStatPctBadge(pctVal)}
                              </span>
                            </td>
                            <td className="oa-td-center oa-no-print">
                              <button
                                type="button"
                                className="oa-ak-row-link-btn"
                                onClick={() => onSelectSubTab('ceremonies', r.id)}
                                title={`បើកឯកសារ ${r.label}`}
                              >
                                <span className="oa-ak-sec-label-full">បើកឯកសារ →</span>
                                <span className="oa-ak-sec-label-short">📄</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      {ceremonyCompareMetric === 'both' ? (
                        <tr className="oa-ak-tfoot-row">
                          <td colSpan={2} className="oa-td-bold">សរុបកម្មវិធីបុណ្យទាំងអស់</td>
                          <td className="oa-td-right oa-td-inc">
                            <MoneyStack riel={cerCompData.totals.incomeARiel} usd={cerCompData.totals.incomeAUsd} />
                          </td>
                          <td className="oa-td-right oa-td-inc">
                            <MoneyStack riel={cerCompData.totals.incomeBRiel} usd={cerCompData.totals.incomeBUsd} />
                          </td>
                          <td className="oa-td-right">
                            <SignedMoneyStack riel={cerCompData.totals.incomeDiffRiel} usd={cerCompData.totals.incomeDiffUsd} />
                          </td>
                          <td className="oa-td-right oa-td-exp">
                            <MoneyStack riel={cerCompData.totals.expenseARiel} usd={cerCompData.totals.expenseAUsd} />
                          </td>
                          <td className="oa-td-right oa-td-exp">
                            <MoneyStack riel={cerCompData.totals.expenseBRiel} usd={cerCompData.totals.expenseBUsd} />
                          </td>
                          <td className="oa-td-right">
                            <SignedMoneyStack riel={cerCompData.totals.expenseDiffRiel} usd={cerCompData.totals.expenseDiffUsd} invertTone />
                          </td>
                          <td className="oa-no-print" />
                        </tr>
                      ) : (
                        <tr className="oa-ak-tfoot-row">
                          <td colSpan={2} className="oa-td-bold">សរុបកម្មវិធីបុណ្យទាំងអស់</td>
                          <td className={`oa-td-right ${ceremonyCompareMetric === 'income' ? 'oa-td-inc' : ceremonyCompareMetric === 'expense' ? 'oa-td-exp' : 'oa-td-bal'}`}>
                            <MoneyStack
                              riel={
                                ceremonyCompareMetric === 'income'
                                  ? cerCompData.totals.incomeARiel
                                  : ceremonyCompareMetric === 'expense'
                                    ? cerCompData.totals.expenseARiel
                                    : cerCompData.totals.balanceARiel
                              }
                              usd={
                                ceremonyCompareMetric === 'income'
                                  ? cerCompData.totals.incomeAUsd
                                  : ceremonyCompareMetric === 'expense'
                                    ? cerCompData.totals.expenseAUsd
                                    : cerCompData.totals.balanceAUsd
                              }
                            />
                          </td>
                          <td className={`oa-td-right ${ceremonyCompareMetric === 'income' ? 'oa-td-inc' : ceremonyCompareMetric === 'expense' ? 'oa-td-exp' : 'oa-td-bal'}`}>
                            <MoneyStack
                              riel={
                                ceremonyCompareMetric === 'income'
                                  ? cerCompData.totals.incomeBRiel
                                  : ceremonyCompareMetric === 'expense'
                                    ? cerCompData.totals.expenseBRiel
                                    : cerCompData.totals.balanceBRiel
                              }
                              usd={
                                ceremonyCompareMetric === 'income'
                                  ? cerCompData.totals.incomeBUsd
                                  : ceremonyCompareMetric === 'expense'
                                    ? cerCompData.totals.expenseBUsd
                                    : cerCompData.totals.balanceBUsd
                              }
                            />
                          </td>
                          <td className="oa-td-right">
                            <SignedMoneyStack
                              riel={
                                ceremonyCompareMetric === 'income'
                                  ? cerCompData.totals.incomeDiffRiel
                                  : ceremonyCompareMetric === 'expense'
                                    ? cerCompData.totals.expenseDiffRiel
                                    : cerCompData.totals.balanceDiffRiel
                              }
                              usd={
                                ceremonyCompareMetric === 'income'
                                  ? cerCompData.totals.incomeDiffUsd
                                  : ceremonyCompareMetric === 'expense'
                                    ? cerCompData.totals.expenseDiffUsd
                                    : cerCompData.totals.balanceDiffUsd
                              }
                              invertTone={ceremonyCompareMetric === 'expense'}
                            />
                          </td>
                          <td className="oa-td-center">
                            <span
                              className={`oa-yoy-pct-pill ${
                                ceremonyCompareMetric === 'expense'
                                  ? cerCompData.totals.expenseDiffRiel > 0
                                    ? 'oa-is-neg'
                                    : 'oa-is-pos'
                                  : (ceremonyCompareMetric === 'income'
                                        ? cerCompData.totals.incomeDiffRiel
                                        : cerCompData.totals.balanceDiffRiel) < 0
                                    ? 'oa-is-neg'
                                    : 'oa-is-pos'
                              }`}
                            >
                              {formatStatPctBadge(
                                ceremonyCompareMetric === 'income'
                                  ? cerCompData.totals.incomePct
                                  : ceremonyCompareMetric === 'expense'
                                    ? cerCompData.totals.expensePct
                                    : cerCompData.totals.balancePct
                              )}
                            </span>
                          </td>
                          <td className="oa-no-print" />
                        </tr>
                      )}
                    </tfoot>
                  </table>
                </StatsA4Paper>
              </div>
            )}

            {/* VIEW B: SEARCHABLE DETAILED INCOME/EXPENSE & DONOR LIST */}
            {ceremonySubView !== 'comparison' && (ceremonyFilter !== 'all' || ceremonySubView === 'details') && (
              <>
                <div className="oa-ak-filter-toolbar">
                  <div className="oa-ak-search-box">
                    <Search size={15} className="oa-ak-search-icon" />
                    <input
                      type="text"
                      placeholder="ស្វែងរកឈ្មោះសប្បុរសជន, វេន, ក្រុម ឬបរិយាយ..."
                      value={ceremonySearch}
                      onChange={(e) => setCeremonySearch(e.target.value)}
                    />
                    {ceremonySearch && (
                      <button
                        type="button"
                        className="oa-ak-search-clear"
                        onClick={() => setCeremonySearch('')}
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="oa-ak-pills-group">
                    <button
                      type="button"
                      className={`oa-ak-filter-pill oa-ak-pill-blue ${
                        ceremonyTypeFilter === 'all' ? 'oa-is-active' : ''
                      }`}
                      onClick={() => setCeremonyTypeFilter('all')}
                    >
                      ទាំងអស់
                    </button>
                    <button
                      type="button"
                      className={`oa-ak-filter-pill oa-ak-pill-green ${
                        ceremonyTypeFilter === 'income' ? 'oa-is-active' : ''
                      }`}
                      onClick={() => setCeremonyTypeFilter('income')}
                    >
                      ចំណូល
                    </button>
                    <button
                      type="button"
                      className={`oa-ak-filter-pill oa-ak-pill-red ${
                        ceremonyTypeFilter === 'expense' ? 'oa-is-active' : ''
                      }`}
                      onClick={() => setCeremonyTypeFilter('expense')}
                    >
                      ចំណាយ
                    </button>
                  </div>
                </div>

                <StatsA4Paper
                  docTitle={
                    selectedCeremonyObj
                      ? `បញ្ជីលម្អិត ចំណូល-ចំណាយ និងរាយនាម៖ ${selectedCeremonyObj.label} (ឆ្នាំ ${summary.activeYearKh})`
                      : `បញ្ជីចំណូល-ចំណាយ និងសប្បុរសជនកម្មវិធីបុណ្យទាំងអស់ (ឆ្នាំ ${summary.activeYearKh})`
                  }
                  docSubtitle={`សរុប៖ ${toKhmerDigits(displayedCeremonyRecords.length)} នាក់/ខ្ទង់  •  ចំណូល៖ ${formatRiel(filteredCeremonyTotals.incR)}${filteredCeremonyTotals.incU ? ` / ${formatUsd(filteredCeremonyTotals.incU)}` : ''}  •  ចំណាយ៖ ${formatRiel(filteredCeremonyTotals.expR)}${filteredCeremonyTotals.expU ? ` / ${formatUsd(filteredCeremonyTotals.expU)}` : ''}`}
                  pdfFileName={`បញ្ជីលម្អិតកម្មវិធីបុណ្យ-${summary.activeYear}.pdf`}
                  orientation="landscape"
                  activeYearKh={summary.activeYearKh}
                >
                  <table className="oa-ak-table oa-ak-detail-table oa-ak-compact-3col-m">
                    <thead>
                      <tr>
                        <th style={{ width: 52, textAlign: 'center' }}>ល.រ</th>
                        <th style={{ width: 145 }} className="oa-ak-col-hide-m">កម្មវិធីបុណ្យ</th>
                        <th style={{ width: 170 }} className="oa-ak-col-hide-m">វេន / ក្រុម</th>
                        <th>ឈ្មោះសប្បុរសជន ឬ បរិយាយ</th>
                        <th style={{ width: 135, textAlign: 'right' }} className="oa-ak-col-hide-m">ចំណូល</th>
                        <th style={{ width: 135, textAlign: 'right' }} className="oa-ak-col-hide-m">ចំណាយ</th>
                        <th style={{ textAlign: 'right' }} className="oa-ak-col-only-m">ទឹកប្រាក់</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedCeremonyRecords.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="oa-ak-empty-td">
                            មិនមានទិន្នន័យត្រូវនឹងជម្រើសនេះទេ។
                          </td>
                        </tr>
                      ) : (
                        displayedCeremonyRecords
                          .slice(0, ceremonyVisibleLimit)
                          .map((r, idx) => {
                            const hasInc = (r.incomeRiel || 0) > 0 || (r.incomeUsd || 0) > 0;
                            const hasExp = (r.expenseRiel || 0) > 0 || (r.expenseUsd || 0) > 0;
                            return (
                            <tr key={r.id || idx}>
                              <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                              <td className="oa-ak-col-hide-m">
                                <span className="oa-ak-cer-pill">
                                  {r.ceremonyIcon} {r.ceremonyLabel}
                                </span>
                              </td>
                              <td className="oa-td-muted oa-ak-col-hide-m">{r.groupLabel}</td>
                              <td className="oa-td-bold">
                                <div className="oa-m-desc-title">{r.name}</div>
                                {r.note && r.note !== r.name && (
                                  <div className="oa-td-sub-note">{r.note}</div>
                                )}
                                <div className="oa-m-row-meta">
                                  <span className="oa-ak-cer-pill">
                                    {r.ceremonyIcon} {r.ceremonyLabel}
                                  </span>
                                  {r.groupLabel && <span className="oa-m-meta-txt">{r.groupLabel}</span>}
                                </div>
                              </td>
                              <td className="oa-td-right oa-td-inc oa-ak-col-hide-m">
                                {hasInc ? (
                                  <MoneyStack riel={r.incomeRiel} usd={r.incomeUsd} />
                                ) : (
                                  <span className="oa-td-dash">—</span>
                                )}
                              </td>
                              <td className="oa-td-right oa-td-exp oa-ak-col-hide-m">
                                {hasExp ? (
                                  <MoneyStack riel={r.expenseRiel} usd={r.expenseUsd} />
                                ) : (
                                  <span className="oa-td-dash">—</span>
                                )}
                              </td>
                              <td className={`oa-td-right oa-ak-col-only-m ${hasExp && !hasInc ? 'oa-td-exp' : 'oa-td-inc'}`}>
                                {hasInc && <MoneyStack riel={r.incomeRiel} usd={r.incomeUsd} />}
                                {hasExp && (
                                  <div className="oa-td-exp">
                                    <MoneyStack riel={r.expenseRiel} usd={r.expenseUsd} />
                                  </div>
                                )}
                                {!hasInc && !hasExp && <span className="oa-td-dash">—</span>}
                              </td>
                            </tr>
                            );
                          })
                      )}
                    </tbody>
                    {displayedCeremonyRecords.length > 0 && (
                      <tfoot>
                        <tr className="oa-ak-tfoot-row oa-ak-tfoot-desktop">
                          <td colSpan={4} className="oa-td-bold">
                            សរុប ({toKhmerDigits(displayedCeremonyRecords.length)} នាក់/ខ្ទង់) •
                            សមតុល្យ៖ {formatRiel(filteredCeremonyTotals.balR)}
                            {filteredCeremonyTotals.balU !== 0
                              ? ` / ${formatUsd(filteredCeremonyTotals.balU)}`
                              : ''}
                          </td>
                          <td className="oa-td-right oa-td-inc">
                            <MoneyStack
                              riel={filteredCeremonyTotals.incR}
                              usd={filteredCeremonyTotals.incU}
                            />
                          </td>
                          <td className="oa-td-right oa-td-exp">
                            <MoneyStack
                              riel={filteredCeremonyTotals.expR}
                              usd={filteredCeremonyTotals.expU}
                            />
                          </td>
                        </tr>
                        <tr className="oa-ak-tfoot-row oa-ak-tfoot-mobile">
                          <td colSpan={2} className="oa-td-bold">
                            សរុប ({toKhmerDigits(displayedCeremonyRecords.length)} ខ្ទង់)
                          </td>
                          <td className="oa-td-right">
                            <div className="oa-td-inc">
                              <MoneyStack riel={filteredCeremonyTotals.incR} usd={filteredCeremonyTotals.incU} />
                            </div>
                            {(filteredCeremonyTotals.expR > 0 || filteredCeremonyTotals.expU > 0) && (
                              <div className="oa-td-exp" style={{ marginTop: 3 }}>
                                <MoneyStack riel={filteredCeremonyTotals.expR} usd={filteredCeremonyTotals.expU} />
                              </div>
                            )}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </StatsA4Paper>

                {displayedCeremonyRecords.length > ceremonyVisibleLimit && (
                  <div className="oa-ak-load-more-bar">
                    <span>
                      កំពុងបង្ហាញ {toKhmerDigits(ceremonyVisibleLimit)} ក្នុងចំណោម{' '}
                      {toKhmerDigits(displayedCeremonyRecords.length)} ជួរ
                    </span>
                    <div className="oa-ak-load-more-actions">
                      <button
                        type="button"
                        className="oa-ak-more-btn"
                        onClick={() => setCeremonyVisibleLimit((n) => n + 100)}
                      >
                        ▼ បង្ហាញបន្ថែម ១០០ ជួរ
                      </button>
                      <button
                        type="button"
                        className="oa-ak-more-btn oa-ak-more-btn-alt"
                        onClick={() => setCeremonyVisibleLimit(displayedCeremonyRecords.length)}
                      >
                        បង្ហាញទាំងអស់
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      {/* ================================================================== */}
      {/* FINANCE SUB-VIEW 3: 5-BOX MOUNTAIN EXPENSE CATEGORIES & PERSONS    */}
      {/* ================================================================== */}
      {sectionMode === 'finance' && activeFinanceView === 'expenses' && (
        <>
          {/* 5-BOX MOUNTAIN / GRAPH / COMPARISON TRI-MODE STAGE */}
          <div className="oa-mtn-stage">
            <div className="oa-mtn-stage-head">
              <div>
                <strong>
                  {expenseStageMode === 'mountain'
                    ? `🏔️ រចនាសម្ព័ន្ធចំណាយទាំង ៥ ប្រភេទ (${summary.periodLabel})`
                    : expenseStageMode === 'graph'
                      ? `📈 ក្រាហ្វវិភាគចំណាយទាំង ៥ ប្រភេទ (${summary.periodLabel})`
                      : `📊 ប្រៀបធៀបកើន/ថយ ប្រភេទចំណាយទាំង ៥ (${expCompYearAKh}–${expCompYearBKh} • ${expensePeriodShortLabel})`}
                </strong>
                <span className="oa-ak-table-hint">
                  {expenseStageMode === 'mountain'
                    ? 'ចំណាយសរុបបំបែកជា ៥ ប្រភេទ — ចុចលើប្រអប់ណាមួយដើម្បីមើលតារាង ឬចុច «ចំណាយសរុប» ដើម្បីមើលទាំងអស់'
                    : expenseStageMode === 'graph'
                      ? 'ចុចលើប្រអប់ណាមួយក្នុងចំណោម ៦ ខាងឆ្វេង ដើម្បីប្ដូរក្រាហ្វ និងតារាងលម្អិតភ្លាមៗ'
                      : 'ធៀបប្រភេទចំណាយទាំង ៥ ឆ្លងឆ្នាំ (លំនាំដើម ២ ឆ្នាំចុងក្រោយ) — ចុចលើជួរប្រភេទណាមួយដើម្បីមើលបុងលម្អិតខាងក្រោម'}
                </span>
              </div>

              <div className="oa-ak-view-switch oa-no-print" role="tablist" aria-label="ប្ដូរទម្រង់បង្ហាញ">
                <button
                  type="button"
                  role="tab"
                  aria-selected={expenseStageMode === 'mountain'}
                  className={`oa-ak-view-btn ${expenseStageMode === 'mountain' ? 'oa-is-active' : ''}`}
                  onClick={() => setExpenseStageMode('mountain')}
                >
                  🏔️ ទម្រង់ភ្នំ
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={expenseStageMode === 'graph'}
                  className={`oa-ak-view-btn ${expenseStageMode === 'graph' ? 'oa-is-active' : ''}`}
                  onClick={() => setExpenseStageMode('graph')}
                >
                  📈 ក្រាហ្វ
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={expenseStageMode === 'comparison'}
                  className={`oa-ak-view-btn ${expenseStageMode === 'comparison' ? 'oa-is-active' : ''}`}
                  onClick={() => setExpenseStageMode('comparison')}
                >
                  📊 កើន/ថយ
                </button>
              </div>
            </div>

            {/* MODE 1: MOUNTAIN + TOTAL HUB + SMOOTH S-CURVES */}
            {expenseStageMode === 'mountain' && (
              <div className="oa-mtn-tree">
                {/* TOP HUB: CRIMSON-RED 2-LINE HERO CARD */}
                <div className="oa-mtn-total-wrap">
                  <button
                    type="button"
                    aria-pressed={personCatFilter === 'all'}
                    className={`oa-mtn-total-box ${personCatFilter === 'all' ? 'oa-is-selected' : ''}`}
                    onClick={() => setPersonCatFilter('all')}
                    title="ចុចដើម្បីមើលតារាងទាំង ៥ ប្រភេទ"
                  >
                    <div className="oa-mtn-total-amounts">
                      <span className="oa-mtn-total-riel">{formatRiel(finance.totalExpenseRiel)}</span>
                      {finance.totalExpenseUsd > 0 && (
                        <span className="oa-mtn-total-usd">{formatUsd(finance.totalExpenseUsd)}</span>
                      )}
                    </div>
                    <div className="oa-mtn-total-label">ចំណាយសរុប</div>
                    {hasComparableExpenseYears && (
                      <div
                        className={`oa-mtn-total-yoy ${
                          expenseCatCompData.totals.diffRiel > 0
                            ? 'oa-is-exp-up'
                            : expenseCatCompData.totals.diffRiel < 0
                              ? 'oa-is-exp-down'
                              : 'oa-is-flat'
                        }`}
                        title={`ធៀបនឹងឆ្នាំ ${expCompYearAKh}: ${formatSignedStatRiel(expenseCatCompData.totals.diffRiel)}${
                          expenseCatCompData.totals.diffUsd !== 0
                            ? ` / ${formatSignedStatUsd(expenseCatCompData.totals.diffUsd)}`
                            : ''
                        }`}
                      >
                        <span>
                          {expenseCatCompData.totals.diffRiel > 0
                            ? '▲'
                            : expenseCatCompData.totals.diffRiel < 0
                              ? '▼'
                              : '•'}{' '}
                          {expenseCatCompData.totals.pct !== null
                            ? formatStatPctBadge(expenseCatCompData.totals.pct)
                            : formatSignedStatRiel(expenseCatCompData.totals.diffRiel)}
                          {expenseCatCompData.totals.diffUsd !== 0
                            ? ` • ${formatSignedStatUsd(expenseCatCompData.totals.diffUsd)}`
                            : ''}
                        </span>
                        <small>ធៀប {expCompYearAKh}</small>
                      </div>
                    )}
                  </button>
                  <div className="oa-mtn-mobile-trunk" aria-hidden="true" />
                </div>

                {/* 5 CONNECTED MOUNTAIN BOXES WITH SMOOTH BEZIER S-CURVE FLOW LINES */}
                <div className="oa-mtn-fan-wrap">
                  {mountainCategories.length === 5 && (
                    <svg
                      className="oa-mtn-curves-svg"
                      viewBox="0 0 1000 106"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      {(() => {
                        // Exact X centers for 5 equal columns (10%, 30%, 50%, 70%, 90%)
                        // Exact Y endpoints matching fixed mountain heights (226, 198, 186, 174, 162) with 36px top offset
                        const slotGeo = [
                          { tx: 100, ty: 88, cy1: 44, cy2: 28 },
                          { tx: 300, ty: 76, cy1: 40, cy2: 30 },
                          { tx: 500, ty: 36, cy1: 18, cy2: 18 },
                          { tx: 700, ty: 64, cy1: 36, cy2: 24 },
                          { tx: 900, ty: 100, cy1: 48, cy2: 32 }
                        ];
                        const curves = mountainCategories.map((cat, idx) => {
                          const g = slotGeo[idx];
                          const isSelected = personCatFilter === cat.id;
                          const d =
                            g.tx === 500
                              ? `M 500 0 L 500 ${g.ty}`
                              : `M 500 0 C 500 ${g.cy1}, ${g.tx} ${g.cy2}, ${g.tx} ${g.ty}`;
                          return { id: cat.id, color: cat.color, d, isSelected };
                        });
                        const ordered = [
                          ...curves.filter((c) => !c.isSelected),
                          ...curves.filter((c) => c.isSelected)
                        ];
                        return ordered.map((c) => (
                          <path
                            key={c.id}
                            d={c.d}
                            fill="none"
                            vectorEffect="non-scaling-stroke"
                            className={`oa-mtn-curve-path ${c.isSelected ? 'oa-is-active' : ''} ${personCatFilter !== 'all' && !c.isSelected ? 'oa-is-faded' : ''}`}
                            style={c.isSelected ? { stroke: c.color } : undefined}
                          />
                        ));
                      })()}
                    </svg>
                  )}

                  <div className="oa-mtn-grid" role="group" aria-label="ជ្រើសប្រភេទចំណាយទាំង ៥">
                    {mountainCategories.map((cat) => {
                      const isSelected = personCatFilter === cat.id;
                      const isPeak = cat.rank === 1;
                      return (
                        <div
                          key={cat.id}
                          className={`oa-mtn-col oa-mtn-col-rank-${cat.rank} ${isSelected ? 'oa-col-selected' : ''}`}
                          style={{ '--mtn-accent': cat.color }}
                        >
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            className={`oa-mtn-box oa-mtn-rank-${cat.rank} ${isSelected ? 'oa-is-selected' : ''} ${personCatFilter !== 'all' && !isSelected ? 'oa-is-dimmed' : ''}`}
                            style={{ '--mtn-accent': cat.color }}
                            onClick={() =>
                              setPersonCatFilter((prev) => (prev === cat.id ? 'all' : cat.id))
                            }
                          >
                            <div className="oa-mtn-top-row">
                              <span className={`oa-mtn-rank-badge ${isPeak ? 'oa-is-peak' : ''}`}>
                                {isPeak ? '👑 ច្រើនជាងគេ' : `#${toKhmerDigits(cat.rank)}`}
                              </span>
                              {isSelected && <span className="oa-mtn-active-dot">កំពុងមើល</span>}
                            </div>

                            <div className="oa-mtn-icon" aria-hidden="true">
                              {cat.icon}
                            </div>

                            <div className="oa-mtn-name">{cat.shortLabel}</div>

                            <div className="oa-mtn-amount-wrap">
                              <div className="oa-mtn-riel">{formatRiel(cat.riel)}</div>
                              {cat.usd > 0 && (
                                <div className="oa-mtn-usd">{formatUsd(cat.usd)}</div>
                              )}
                              {hasComparableExpenseYears &&
                                (() => {
                                  const yoy = expenseCatCompData.byId[cat.id];
                                  if (!yoy) return null;
                                  const tone =
                                    yoy.diffRiel > 0
                                      ? 'oa-is-exp-up'
                                      : yoy.diffRiel < 0
                                        ? 'oa-is-exp-down'
                                        : 'oa-is-flat';
                                  const arrow = yoy.diffRiel > 0 ? '▲' : yoy.diffRiel < 0 ? '▼' : '•';
                                  const text =
                                    yoy.pct !== null
                                      ? formatStatPctBadge(yoy.pct)
                                      : formatSignedStatRiel(yoy.diffRiel);
                                  return (
                                    <div
                                      className={`oa-mtn-yoy-pill ${tone}`}
                                      title={`ធៀបឆ្នាំ ${expCompYearAKh}: ${formatSignedStatRiel(yoy.diffRiel)}${
                                        yoy.diffUsd !== 0 ? ` / ${formatSignedStatUsd(yoy.diffUsd)}` : ''
                                      }`}
                                    >
                                      {arrow} {text} <span className="oa-mtn-yoy-yr">({expCompYearAKh})</span>
                                    </div>
                                  );
                                })()}
                            </div>

                            <div className="oa-mtn-foot">
                              <span>{toKhmerDigits(cat.count)} លើក</span>
                              <span className="oa-mtn-pct">{toKhmerDigits(cat.pct)}%</span>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* MODE 2: GRAPH MODE (6 SWITCH BOXES ON LEFT + INTERACTIVE CHART ON RIGHT) */}
            {expenseStageMode === 'graph' && (
              <div className="oa-graph-layout">
                {/* LEFT COLUMN: 6 SWITCH BOXES (TOTAL + 5 CATEGORIES) */}
                <div className="oa-graph-sidebar" role="tablist" aria-label="ជ្រើសប្រអប់មើលក្រាហ្វ">
                  {/* Box 1: ចំណាយសរុប */}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={personCatFilter === 'all'}
                    className={`oa-graph-sw-btn oa-graph-sw-total ${personCatFilter === 'all' ? 'oa-is-active' : ''}`}
                    style={{ '--sw-accent': '#dc2626' }}
                    onClick={() => setPersonCatFilter('all')}
                  >
                    <div className="oa-graph-sw-left">
                      <span className="oa-graph-sw-icon">💸</span>
                      <div className="oa-graph-sw-info">
                        <span className="oa-graph-sw-name">ចំណាយសរុប</span>
                        <span className="oa-graph-sw-meta">
                          {toKhmerDigits(finance.expenseEntryCount)} លើក • ១០០%
                        </span>
                      </div>
                    </div>
                    <div className="oa-graph-sw-right">
                      <div className="oa-graph-sw-riel">{formatRiel(finance.totalExpenseRiel)}</div>
                      {finance.totalExpenseUsd > 0 && (
                        <div className="oa-graph-sw-usd">{formatUsd(finance.totalExpenseUsd)}</div>
                      )}
                    </div>
                  </button>

                  {/* Boxes 2–6: 5 Expense Categories (Sorted Highest -> Lowest) */}
                  {(personsAndCategories.expenseCategories || []).map((cat) => {
                    const isActive = personCatFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`oa-graph-sw-btn ${isActive ? 'oa-is-active' : ''}`}
                        style={{ '--sw-accent': cat.color }}
                        onClick={() => setPersonCatFilter(cat.id)}
                      >
                        <div className="oa-graph-sw-left">
                          <span className="oa-graph-sw-icon">{cat.icon}</span>
                          <div className="oa-graph-sw-info">
                            <span className="oa-graph-sw-name">{cat.shortLabel}</span>
                            <span className="oa-graph-sw-meta">
                              {toKhmerDigits(cat.count)} លើក • {toKhmerDigits(cat.pct)}%
                            </span>
                          </div>
                        </div>
                        <div className="oa-graph-sw-right">
                          <div className="oa-graph-sw-riel">{formatRiel(cat.riel)}</div>
                          {cat.usd > 0 && (
                            <div className="oa-graph-sw-usd">{formatUsd(cat.usd)}</div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* RIGHT COLUMN: MODERN SMOOTH AREA-LINE / SLIM BAR SVG CHART */}
                <div
                  className="oa-graph-panel"
                  style={{ '--graph-accent': graphData.accent }}
                >
                  <div className="oa-graph-panel-head">
                    <div>
                      <div className="oa-graph-panel-title">{graphData.title}</div>
                      <div className="oa-graph-panel-sub">{graphData.subtitle}</div>
                    </div>

                    <div className="oa-graph-head-right">
                      <div className="oa-graph-panel-stats">
                        {graphData.peakPoint && (
                          <div className="oa-graph-stat-chip oa-graph-stat-peak">
                            <span>ខ្ពស់បំផុត</span>
                            <strong>{graphData.peakPoint.shortLabel}</strong>
                            <small>{formatCompactRiel(graphData.peakPoint.riel)} ៛</small>
                          </div>
                        )}
                        {isMultiMonth && graphData.avgRiel > 0 && (
                          <div className="oa-graph-stat-chip">
                            <span>មធ្យម/ខែ</span>
                            <strong>{formatCompactRiel(graphData.avgRiel)} ៛</strong>
                          </div>
                        )}
                      </div>

                      <div className="oa-graph-style-switch oa-no-print" role="tablist">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={graphChartStyle === 'area'}
                          className={`oa-graph-style-btn ${graphChartStyle === 'area' ? 'oa-is-active' : ''}`}
                          onClick={() => setGraphChartStyle('area')}
                          title="មើលជាក្រាហ្វខ្សែកោង"
                        >
                          📈 ខ្សែកោង
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={graphChartStyle === 'bar'}
                          className={`oa-graph-style-btn ${graphChartStyle === 'bar' ? 'oa-is-active' : ''}`}
                          onClick={() => setGraphChartStyle('bar')}
                          title="មើលជាសសរស្ដើង"
                        >
                          📊 សសរ
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* PRECISION SVG CHART WITH ZERO-SHIFT FLOATING TOOLTIP */}
                  {graphData.points.length === 0 || graphData.maxRiel === 0 ? (
                    <div className="oa-graph-empty">
                      មិនទាន់មានទឹកប្រាក់ចំណាយជារៀលសម្រាប់គូសក្រាហ្វក្នុងជម្រើសនេះទេ
                      {graphData.totalUsd > 0
                        ? ` (មានតែចំណាយជាដុល្លារ៖ ${formatUsd(graphData.totalUsd)})`
                        : '។'}
                    </div>
                  ) : (
                    (() => {
                      const W = 720;
                      const H = 274;
                      const padL = 52;
                      const padR = 22;
                      const padT = 30;
                      const padB = 34;
                      const plotW = W - padL - padR;
                      const plotH = H - padT - padB;
                      const baseY = H - padB;
                      const n = graphData.points.length;
                      const { niceMax, ticks } = computeNiceScale(graphData.maxRiel);
                      const slotW = plotW / Math.max(n, 1);

                      const coords = graphData.points.map((pt, idx) => {
                        const x = padL + slotW * (idx + 0.5);
                        const y = baseY - (pt.riel / niceMax) * plotH;
                        const isPeak =
                          graphData.peakPoint &&
                          pt.key === graphData.peakPoint.key &&
                          pt.riel > 0;
                        return { ...pt, idx, x, y, isPeak };
                      });

                      const linePath = buildMonotoneSplinePath(coords);
                      const areaPath =
                        coords.length >= 2
                          ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`
                          : '';
                      const gradId = `oa-area-grad-${personCatFilter}`;
                      const barW = Math.min(26, Math.max(12, slotW * 0.4));
                      const activePt =
                        activeGraphIdx !== null ? coords[activeGraphIdx] || null : null;
                      const tooltipLeftPct = activePt
                        ? Math.min(82, Math.max(18, (activePt.x / W) * 100))
                        : 50;

                      return (
                        <div className="oa-graph-chart-scroll">
                          <div
                            className="oa-svg-chart-stage"
                            onMouseLeave={() => setActiveGraphIdx(null)}
                          >
                            {/* ZERO-SHIFT FLOATING TOOLTIP */}
                            {activePt && (
                              <div
                                className="oa-svg-tooltip"
                                style={{
                                  left: `${tooltipLeftPct}%`,
                                  borderColor: activePt.color || graphData.accent
                                }}
                              >
                                <div className="oa-svg-tt-title">{activePt.fullLabel}</div>
                                <div className="oa-svg-tt-val">
                                  <span>{formatRiel(activePt.riel)}</span>
                                  {activePt.usd > 0 && (
                                    <span className="oa-svg-tt-usd">
                                      • {formatUsd(activePt.usd)}
                                    </span>
                                  )}
                                </div>
                                <div className="oa-svg-tt-sub">
                                  {toKhmerDigits(activePt.count)} លើក
                                </div>
                              </div>
                            )}

                            <svg
                              className="oa-svg-chart"
                              viewBox={`0 0 ${W} ${H}`}
                              role="img"
                              aria-label={`${graphData.title} — ${graphData.subtitle}`}
                            >
                              <defs>
                                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                                  <stop
                                    offset="0%"
                                    stopColor={graphData.accent}
                                    stopOpacity="0.28"
                                  />
                                  <stop
                                    offset="100%"
                                    stopColor={graphData.accent}
                                    stopOpacity="0.01"
                                  />
                                </linearGradient>
                              </defs>

                              {/* CLEAN ROUNDED Y-AXIS GRIDLINES & LABELS */}
                              {ticks.map((tVal) => {
                                const ty = baseY - (tVal / niceMax) * plotH;
                                const isZero = tVal === 0;
                                return (
                                  <g key={tVal}>
                                    <line
                                      x1={padL}
                                      y1={ty}
                                      x2={W - padR}
                                      y2={ty}
                                      className={
                                        isZero ? 'oa-svg-axis-base' : 'oa-svg-grid-line'
                                      }
                                    />
                                    <text
                                      x={padL - 10}
                                      y={ty + 4}
                                      textAnchor="end"
                                      className="oa-svg-y-lbl"
                                    >
                                      {tVal === 0 ? '0' : formatCompactRiel(tVal)}
                                    </text>
                                  </g>
                                );
                              })}

                              {/* ACTIVE VERTICAL CROSSHAIR */}
                              {activePt && (
                                <line
                                  x1={activePt.x}
                                  y1={padT}
                                  x2={activePt.x}
                                  y2={baseY}
                                  stroke={activePt.color || graphData.accent}
                                  className="oa-svg-crosshair"
                                />
                              )}

                              {/* STYLE A: SMOOTH AREA-LINE SPLINE */}
                              {graphChartStyle === 'area' && (
                                <>
                                  {areaPath && (
                                    <path d={areaPath} fill={`url(#${gradId})`} />
                                  )}
                                  {linePath && (
                                    <path
                                      d={linePath}
                                      fill="none"
                                      stroke={graphData.accent}
                                      className="oa-svg-spline-line"
                                    />
                                  )}
                                  {coords.map((pt) => {
                                    const isFocused = activeGraphIdx === pt.idx;
                                    const nodeColor = pt.color || graphData.accent;
                                    return (
                                      <g key={pt.key}>
                                        {(isFocused || pt.isPeak) && pt.riel > 0 && (
                                          <circle
                                            cx={pt.x}
                                            cy={pt.y}
                                            r={isFocused ? 11 : 9}
                                            fill={nodeColor}
                                            opacity={isFocused ? 0.22 : 0.14}
                                          />
                                        )}
                                        <circle
                                          cx={pt.x}
                                          cy={pt.y}
                                          r={isFocused ? 6 : pt.isPeak ? 5.5 : pt.riel > 0 ? 4.2 : 2.8}
                                          fill={pt.riel > 0 ? '#ffffff' : '#cbd5e1'}
                                          stroke={pt.riel > 0 ? nodeColor : '#94a3b8'}
                                          strokeWidth={isFocused || pt.isPeak ? 3 : 2.3}
                                          className="oa-svg-node"
                                        />
                                        {pt.riel > 0 && (
                                          <text
                                            x={pt.x}
                                            y={pt.y - (pt.isPeak || isFocused ? 12 : 10)}
                                            textAnchor="middle"
                                            className={`oa-svg-val-lbl ${pt.isPeak || isFocused ? 'oa-is-strong' : ''}`}
                                            style={
                                              pt.isPeak || isFocused
                                                ? { fill: nodeColor }
                                                : undefined
                                            }
                                          >
                                            {formatCompactRiel(pt.riel)}
                                          </text>
                                        )}
                                      </g>
                                    );
                                  })}
                                </>
                              )}

                              {/* STYLE B: SLEEK SLIM ROUNDED BARS */}
                              {graphChartStyle === 'bar' &&
                                coords.map((pt) => {
                                  const isFocused = activeGraphIdx === pt.idx;
                                  const barColor = pt.color || graphData.accent;
                                  const barH = Math.max(pt.riel > 0 ? 4 : 0, baseY - pt.y);
                                  const barY = baseY - barH;
                                  return (
                                    <g key={pt.key}>
                                      {isFocused && (
                                        <rect
                                          x={pt.x - slotW * 0.42}
                                          y={padT}
                                          width={slotW * 0.84}
                                          height={plotH}
                                          rx="8"
                                          fill={barColor}
                                          opacity="0.06"
                                        />
                                      )}
                                      {pt.riel > 0 ? (
                                        <rect
                                          x={pt.x - barW / 2}
                                          y={barY}
                                          width={barW}
                                          height={barH}
                                          rx="7"
                                          fill={barColor}
                                          opacity={
                                            activeGraphIdx !== null && !isFocused ? 0.55 : 0.92
                                          }
                                          className="oa-svg-bar-rect"
                                        />
                                      ) : (
                                        <line
                                          x1={pt.x - barW / 3}
                                          y1={baseY - 1}
                                          x2={pt.x + barW / 3}
                                          y2={baseY - 1}
                                          stroke="#cbd5e1"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                        />
                                      )}
                                      {pt.riel > 0 && (
                                        <text
                                          x={pt.x}
                                          y={barY - 8}
                                          textAnchor="middle"
                                          className={`oa-svg-val-lbl ${pt.isPeak || isFocused ? 'oa-is-strong' : ''}`}
                                          style={
                                            pt.isPeak || isFocused
                                              ? { fill: barColor }
                                              : undefined
                                          }
                                        >
                                          {formatCompactRiel(pt.riel)}
                                        </text>
                                      )}
                                    </g>
                                  );
                                })}

                              {/* X-AXIS LABELS + FULL-HEIGHT INTERACTIVE HIT AREAS */}
                              {coords.map((pt) => {
                                const isFocused = activeGraphIdx === pt.idx;
                                return (
                                  <g key={`hit-${pt.key}`}>
                                    <text
                                      x={pt.x}
                                      y={H - 11}
                                      textAnchor="middle"
                                      className={`oa-svg-x-lbl ${pt.isPeak || isFocused ? 'oa-is-strong' : ''}`}
                                    >
                                      {pt.shortLabel}
                                    </text>
                                    <rect
                                      x={pt.x - slotW / 2}
                                      y={padT - 8}
                                      width={slotW}
                                      height={plotH + padB + 8}
                                      fill="transparent"
                                      className="oa-svg-hit-zone"
                                      onMouseEnter={() => setActiveGraphIdx(pt.idx)}
                                      onClick={() => {
                                        if (graphData.clickableCategoryBars && pt.categoryId) {
                                          setPersonCatFilter(pt.categoryId);
                                        } else {
                                          setActiveGraphIdx((cur) =>
                                            cur === pt.idx ? null : pt.idx
                                          );
                                        }
                                      }}
                                    />
                                  </g>
                                );
                              })}
                            </svg>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              </div>
            )}

            {/* MODE 3: 5 EXPENSE CATEGORIES CROSS-YEAR COMPARISON TABLE */}
            {expenseStageMode === 'comparison' && (
              <div className="oa-ak-yoy-panel oa-exp-yoy-stage">
                <div className="oa-ak-yoy-toolbar oa-no-print">
                  <YearComparisonBar
                    availableYears={financeCompCatalog.years}
                    yearA={expCompYearA}
                    yearB={expCompYearB}
                    activeYear={summary.activeYear}
                    onSelectPair={(a, b) => setExpenseComparePair([String(a), String(b)])}
                  />
                </div>

                <StatsA4Paper
                  docTitle={`របាយការណ៍ប្រៀបធៀបកើន/ថយ ប្រភេទចំណាយទាំង ៥ (${expCompYearAKh}–${expCompYearBKh})`}
                  docSubtitle={`រយៈពេល៖ ${expensePeriodShortLabel}  •  ឆ្នាំ ${expCompYearAKh}៖ ${formatRiel(expenseCatCompData.totals.rielA)}  •  ឆ្នាំ ${expCompYearBKh}៖ ${formatRiel(expenseCatCompData.totals.rielB)}`}
                  pdfFileName={`ប្រៀបធៀបប្រភេទចំណាយ-${expCompYearA}-${expCompYearB}.pdf`}
                  orientation="portrait"
                  activeYearKh={summary.activeYearKh}
                >
                  <table className="oa-ak-table oa-ak-exp-yoy-table">
                    <thead>
                      <tr>
                        <th style={{ width: 46, textAlign: 'center' }}>ល.រ</th>
                        <th>ប្រភេទចំណាយ</th>
                        <th style={{ textAlign: 'right' }}>ឆ្នាំ {expCompYearAKh}</th>
                        <th style={{ textAlign: 'right' }}>ឆ្នាំ {expCompYearBKh}</th>
                        <th style={{ textAlign: 'right' }}>កើន/ថយ (៛ / $)</th>
                        <th style={{ width: 96, textAlign: 'center' }}>ភាគរយ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenseCatCompData.rows.map((r, idx) => {
                        const isSelected = personCatFilter === r.id;
                        return (
                          <tr
                            key={r.id}
                            className={`oa-ak-clickable-row ${isSelected ? 'oa-exp-yoy-row-selected' : ''}`}
                            onClick={() =>
                              setPersonCatFilter((prev) => (prev === r.id ? 'all' : r.id))
                            }
                            title="ចុចដើម្បីច្រោះបង្ហាញបុងលម្អិតនៃប្រភេទចំណាយនេះខាងក្រោម"
                          >
                            <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                            <td className="oa-td-bold">
                              <span style={{ marginRight: 7 }}>{r.icon}</span>
                              <span>{r.shortLabel}</span>
                              {isSelected && (
                                <span className="oa-exp-yoy-selected-tag">កំពុងមើល</span>
                              )}
                            </td>
                            <td className="oa-td-right oa-td-exp">
                              <MoneyStack riel={r.rielA} usd={r.usdA} />
                              <span className="oa-td-mini-sub">{toKhmerDigits(r.countA)} លើក</span>
                            </td>
                            <td className="oa-td-right oa-td-exp">
                              <MoneyStack riel={r.rielB} usd={r.usdB} />
                              <span className="oa-td-mini-sub">{toKhmerDigits(r.countB)} លើក</span>
                            </td>
                            <td className="oa-td-right">
                              <SignedMoneyStack riel={r.diffRiel} usd={r.diffUsd} invertTone />
                            </td>
                            <td className="oa-td-center">
                              <span
                                className={`oa-yoy-pct-pill ${
                                  r.pct === null
                                    ? 'oa-is-flat'
                                    : r.diffRiel > 0
                                      ? 'oa-is-neg'
                                      : r.diffRiel < 0
                                        ? 'oa-is-pos'
                                        : 'oa-is-flat'
                                }`}
                              >
                                {formatStatPctBadge(r.pct)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr
                        className="oa-ak-tfoot-row oa-ak-clickable-row"
                        onClick={() => setPersonCatFilter('all')}
                        title="ចុចដើម្បីមើលបុងចំណាយទាំង ៥ ប្រភេទ"
                      >
                        <td colSpan={2} className="oa-td-bold">
                          សរុបចំណាយទាំង ៥ ប្រភេទ
                        </td>
                        <td className="oa-td-right oa-td-exp">
                          <MoneyStack
                            riel={expenseCatCompData.totals.rielA}
                            usd={expenseCatCompData.totals.usdA}
                          />
                          <span className="oa-td-mini-sub">
                            {toKhmerDigits(expenseCatCompData.totals.countA)} លើក
                          </span>
                        </td>
                        <td className="oa-td-right oa-td-exp">
                          <MoneyStack
                            riel={expenseCatCompData.totals.rielB}
                            usd={expenseCatCompData.totals.usdB}
                          />
                          <span className="oa-td-mini-sub">
                            {toKhmerDigits(expenseCatCompData.totals.countB)} លើក
                          </span>
                        </td>
                        <td className="oa-td-right">
                          <SignedMoneyStack
                            riel={expenseCatCompData.totals.diffRiel}
                            usd={expenseCatCompData.totals.diffUsd}
                            invertTone
                          />
                        </td>
                        <td className="oa-td-center">
                          <span
                            className={`oa-yoy-pct-pill ${
                              expenseCatCompData.totals.pct === null
                                ? 'oa-is-flat'
                                : expenseCatCompData.totals.diffRiel > 0
                                  ? 'oa-is-neg'
                                  : expenseCatCompData.totals.diffRiel < 0
                                    ? 'oa-is-pos'
                                    : 'oa-is-flat'
                            }`}
                          >
                            {formatStatPctBadge(expenseCatCompData.totals.pct)}
                          </span>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </StatsA4Paper>
              </div>
            )}
          </div>

          {/* TABLE CARD SYNCED TO THE SELECTED MOUNTAIN BOX */}
          <div className="oa-ak-table-card oa-ak-a4-card-host">
            <div className="oa-ak-table-card-head oa-no-print">
              <div className="oa-ak-table-title-wrap">
                <strong>
                  {personsSubView === 'categories'
                    ? selectedCategoryObj
                      ? `📋 តារាងចំណាយ៖ ${selectedCategoryObj.icon} ${selectedCategoryObj.shortLabel}`
                      : `📋 តារាងចំណាយទាំង ៥ ប្រភេទ (${summary.periodLabel})`
                    : selectedCategoryObj
                      ? `👤 អ្នកទទួលបន្ទុក៖ ${selectedCategoryObj.icon} ${selectedCategoryObj.shortLabel}`
                      : `👤 បញ្ជីអ្នកទទួលបន្ទុកចំណាយ (${summary.periodLabel})`}
                </strong>
                <span className="oa-ak-table-hint">
                  {personsSubView === 'categories'
                    ? 'បង្ហាញគ្រប់បុងចំណាយតាមប្រអប់ដែលបានចុចខាងលើ'
                    : 'ចុចលើឈ្មោះអ្នកទទួលបន្ទុក ដើម្បីបើកមើលប្រវត្តិបុងលម្អិត'}
                </span>
              </div>

              <div className="oa-ak-view-switch oa-no-print" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={personsSubView === 'categories'}
                  className={`oa-ak-view-btn ${personsSubView === 'categories' ? 'oa-is-active' : ''}`}
                  onClick={() => setPersonsSubView('categories')}
                >
                  📋 តារាងចំណាយ ({toKhmerDigits(displayedCategoryExpenseItems.length)})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={personsSubView === 'persons'}
                  className={`oa-ak-view-btn ${personsSubView === 'persons' ? 'oa-is-active' : ''}`}
                  onClick={() => setPersonsSubView('persons')}
                >
                  👤 តាមអ្នកទទួលបន្ទុក ({toKhmerDigits(displayedPersons.length)})
                </button>
              </div>
            </div>

            {/* SINGLE CLEAN SEARCH BAR (Category selection is handled by the 5 Mountain Boxes above!) */}
            <div className="oa-ak-filter-toolbar">
              <div className="oa-ak-search-box">
                <Search size={15} className="oa-ak-search-icon" />
                <input
                  type="text"
                  placeholder={
                    personsSubView === 'categories'
                      ? 'ស្វែងរកបរិយាយ, លេខបុង, ថ្ងៃខែ ឬអ្នកទទួលបន្ទុក...'
                      : 'ស្វែងរកឈ្មោះអ្នកទទួលបន្ទុក ឬបរិយាយចំណាយ...'
                  }
                  value={personSearch}
                  onChange={(e) => setPersonSearch(e.target.value)}
                />
                {personSearch && (
                  <button
                    type="button"
                    className="oa-ak-search-clear"
                    onClick={() => setPersonSearch('')}
                  >
                    ✕
                  </button>
                )}
              </div>

              {selectedCategoryObj && (
                <div className="oa-mtn-active-filter-chip">
                  <span>
                    កំពុងមើល៖ {selectedCategoryObj.icon} {selectedCategoryObj.shortLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPersonCatFilter('all')}
                    aria-label="មើលទាំង ៥ ប្រភេទ"
                  >
                    ✕ ទាំងអស់
                  </button>
                </div>
              )}
            </div>

            {/* VIEW A: ITEMIZED EXPENSE TABLE FOR SELECTED MOUNTAIN BOX ON A4 PAPER */}
            {personsSubView === 'categories' && (
              <StatsA4Paper
                docTitle={
                  selectedCategoryObj
                    ? `តារាងចំណាយប្រភេទ៖ ${selectedCategoryObj.shortLabel} (${summary.periodLabel})`
                    : `តារាងចំណាយទាំង ៥ ប្រភេទ (${summary.periodLabel})`
                }
                docSubtitle={`សរុប៖ ${toKhmerDigits(displayedCategoryExpenseItems.length)} លើក  •  ទឹកប្រាក់ចំណាយសរុប៖ ${formatRiel(displayedCategoryTotals.riel)}${displayedCategoryTotals.usd ? ` / ${formatUsd(displayedCategoryTotals.usd)}` : ''}`}
                pdfFileName={`តារាងចំណាយ-${selectedCategoryObj ? selectedCategoryObj.shortLabel : 'ទាំង៥ប្រភេទ'}-${summary.activeYear}.pdf`}
                orientation="landscape"
                activeYearKh={summary.activeYearKh}
              >
                <table className="oa-ak-table oa-ak-detail-table oa-ak-compact-3col-m">
                  <thead>
                    <tr>
                      <th style={{ width: 50, textAlign: 'center' }}>ល.រ</th>
                      {isMultiMonth && <th style={{ width: 92, textAlign: 'center' }} className="oa-ak-col-hide-m">ខែ</th>}
                      <th style={{ width: 118, textAlign: 'center' }} className="oa-ak-col-hide-m">ថ្ងៃខែ / បុង</th>
                      <th>បរិយាយចំណាយ</th>
                      <th style={{ width: 135 }} className="oa-ak-col-hide-m">អ្នកទទួលបន្ទុក</th>
                      <th style={{ width: 150, textAlign: 'right' }}>ទឹកប្រាក់ចំណាយ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedCategoryExpenseItems.length === 0 ? (
                      <tr>
                        <td colSpan={isMultiMonth ? 6 : 5} className="oa-ak-empty-td">
                          មិនមានទិន្នន័យចំណាយក្នុងប្រភេទនេះទេ។
                        </td>
                      </tr>
                    ) : (
                      displayedCategoryExpenseItems.map((item, idx) => (
                        <tr key={item.id || idx}>
                          <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                          {isMultiMonth && (
                            <td className="oa-td-center oa-td-muted oa-ak-col-hide-m">ខែ{item.shortMonth}</td>
                          )}
                          <td className="oa-td-center oa-ak-col-hide-m">
                            <div className="oa-td-muted">{item.date || '—'}</div>
                            {item.voucherNo && (
                              <div className="oa-td-voucher oa-td-mini-sub">
                                បុង #{formatVoucherNo(item.voucherNo)}
                              </div>
                            )}
                          </td>
                          <td className="oa-td-desc">
                            <div className="oa-m-desc-title">{item.cleanDesc || '—'}</div>
                            {personCatFilter === 'all' && (
                              <span className="oa-ak-cat-inline oa-ak-col-hide-m">
                                {item.categoryIcon} {item.categoryShort}
                              </span>
                            )}
                            <div className="oa-m-row-meta">
                              {item.date && <span className="oa-m-meta-txt">{item.date}</span>}
                              {item.voucherNo && (
                                <span className="oa-m-meta-voucher">#{formatVoucherNo(item.voucherNo)}</span>
                              )}
                              {personCatFilter === 'all' && (
                                <span className="oa-m-meta-cat">
                                  {item.categoryIcon} {item.categoryShort}
                                </span>
                              )}
                              {item.person && (
                                <button
                                  type="button"
                                  className="oa-ak-person-chip"
                                  onClick={() => {
                                    setPersonsSubView('persons');
                                    setPersonSearch(item.person);
                                    setExpandedPerson(item.person);
                                  }}
                                >
                                  {item.person}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="oa-ak-col-hide-m">
                            {item.person ? (
                              <button
                                type="button"
                                className="oa-ak-person-chip"
                                onClick={() => {
                                  setPersonsSubView('persons');
                                  setPersonSearch(item.person);
                                  setExpandedPerson(item.person);
                                }}
                                title="ចុចមើលប្រវត្តិលម្អិតរបស់អ្នកទទួលបន្ទុកនេះ"
                              >
                                {item.person}
                              </button>
                            ) : (
                              <span className="oa-td-dash">—</span>
                            )}
                          </td>
                          <td className="oa-td-right oa-td-exp">
                            <MoneyStack riel={item.expenseRiel} usd={item.expenseUsd} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {displayedCategoryExpenseItems.length > 0 && (
                    <tfoot>
                      <tr className="oa-ak-tfoot-row oa-ak-tfoot-desktop">
                        <td colSpan={isMultiMonth ? 5 : 4} className="oa-td-bold">
                          សរុប ({toKhmerDigits(displayedCategoryExpenseItems.length)} លើក)
                        </td>
                        <td className="oa-td-right oa-td-exp">
                          <MoneyStack
                            riel={displayedCategoryTotals.riel}
                            usd={displayedCategoryTotals.usd}
                          />
                        </td>
                      </tr>
                      <tr className="oa-ak-tfoot-row oa-ak-tfoot-mobile">
                        <td colSpan={2} className="oa-td-bold">
                          សរុប ({toKhmerDigits(displayedCategoryExpenseItems.length)} លើក)
                        </td>
                        <td className="oa-td-right oa-td-exp">
                          <MoneyStack
                            riel={displayedCategoryTotals.riel}
                            usd={displayedCategoryTotals.usd}
                          />
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </StatsA4Paper>
            )}

            {/* VIEW B: EXPANDABLE RESPONSIBLE PERSONS LIST ON A4 PAPER */}
            {personsSubView === 'persons' && (
              <StatsA4Paper
                docTitle={
                  selectedCategoryObj
                    ? `បញ្ជីអ្នកទទួលបន្ទុកចំណាយ (${selectedCategoryObj.shortLabel} — ${summary.periodLabel})`
                    : `បញ្ជីអ្នកទទួលបន្ទុកចំណាយ (${summary.periodLabel})`
                }
                docSubtitle={`សរុប៖ ${toKhmerDigits(displayedPersons.length)} អង្គ/នាក់  •  ${toKhmerDigits(filteredPersonsTotals.count)} លើក  •  ${formatRiel(filteredPersonsTotals.riel)}${filteredPersonsTotals.usd ? ` / ${formatUsd(filteredPersonsTotals.usd)}` : ''}`}
                pdfFileName={`អ្នកទទួលបន្ទុកចំណាយ-${summary.activeYear}.pdf`}
                orientation="landscape"
                activeYearKh={summary.activeYearKh}
              >
                <table className="oa-ak-table oa-ak-detail-table">
                  <thead>
                    <tr>
                      <th style={{ width: 52, textAlign: 'center' }}>ល.រ</th>
                      <th>ឈ្មោះអ្នកទទួលបន្ទុក</th>
                      <th style={{ width: 100, textAlign: 'center' }}>ចំនួនលើក</th>
                      <th style={{ width: 155, textAlign: 'right' }}>ទឹកប្រាក់សរុប</th>
                      <th>មុខចំណាយសំខាន់ៗ</th>
                      <th style={{ width: 108, textAlign: 'center' }}>លម្អិត</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedPersons.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="oa-ak-empty-td">
                          មិនមានទិន្នន័យអ្នកទទួលបន្ទុកក្នុងជម្រើសនេះទេ។
                        </td>
                      </tr>
                    ) : (
                      displayedPersons.map((p, idx) => {
                        const isExpanded = expandedPerson === p.person;
                        return (
                          <React.Fragment key={p.person}>
                            <tr
                              className={`oa-ak-clickable-row ${isExpanded ? 'oa-row-highlight' : ''}`}
                              onClick={() => setExpandedPerson(isExpanded ? null : p.person)}
                            >
                              <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                              <td className="oa-td-bold">{p.person}</td>
                              <td className="oa-td-center">
                                <span className="oa-ak-count-chip oa-chip-amber">
                                  {toKhmerDigits(p.filteredCount)} លើក
                                </span>
                              </td>
                              <td className="oa-td-right oa-td-exp">
                                <MoneyStack riel={p.filteredRiel} usd={p.filteredUsd} />
                              </td>
                              <td className="oa-td-muted">{p.topCategoriesSummary}</td>
                              <td className="oa-td-center">
                                <button
                                  type="button"
                                  className="oa-ak-expand-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedPerson(isExpanded ? null : p.person);
                                  }}
                                >
                                  <span>{isExpanded ? 'បិទ' : 'មើល'}</span>
                                  {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </button>
                              </td>
                            </tr>

                            {isExpanded && (
                              <tr className="oa-ak-expanded-row">
                                <td colSpan={6}>
                                  <div className="oa-ak-nested-box">
                                    <div className="oa-ak-nested-title">
                                      📋 ប្រវត្តិចំណាយរបស់ «{p.person}» ({toKhmerDigits(p.filteredCount)} លើក)
                                    </div>
                                    <table className="oa-ak-nested-table">
                                      <thead>
                                        <tr>
                                          <th style={{ width: 44, textAlign: 'center' }}>ល.រ</th>
                                          <th style={{ width: 92, textAlign: 'center' }}>ខែ</th>
                                          <th style={{ width: 112, textAlign: 'center' }}>ថ្ងៃខែ / បុង</th>
                                          <th>បរិយាយ</th>
                                          <th style={{ width: 135, textAlign: 'right' }}>ទឹកប្រាក់</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {p.filteredRecords.map((rec, rIdx) => (
                                          <tr key={rec.id || rIdx}>
                                            <td className="oa-td-center oa-td-muted">
                                              {toKhmerDigits(rIdx + 1)}
                                            </td>
                                            <td className="oa-td-center">ខែ{rec.shortMonth}</td>
                                            <td className="oa-td-center">
                                              <div className="oa-td-muted">{rec.date || '—'}</div>
                                              {rec.voucherNo && (
                                                <div className="oa-td-voucher oa-td-mini-sub">
                                                  បុង #{formatVoucherNo(rec.voucherNo)}
                                                </div>
                                              )}
                                            </td>
                                            <td>
                                              {rec.cleanDesc}{' '}
                                              <span className="oa-ak-cat-inline">
                                                {rec.categoryIcon} {rec.categoryShort}
                                              </span>
                                            </td>
                                            <td className="oa-td-right oa-td-exp">
                                              <MoneyStack
                                                riel={rec.expenseRiel}
                                                usd={rec.expenseUsd}
                                              />
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                  {displayedPersons.length > 0 && (
                    <tfoot>
                      <tr className="oa-ak-tfoot-row">
                        <td colSpan={2} className="oa-td-bold">
                          សរុប ({toKhmerDigits(displayedPersons.length)} អង្គ/នាក់)
                        </td>
                        <td className="oa-td-center oa-td-bold">
                          {toKhmerDigits(filteredPersonsTotals.count)} លើក
                        </td>
                        <td className="oa-td-right oa-td-exp">
                          <MoneyStack
                            riel={filteredPersonsTotals.riel}
                            usd={filteredPersonsTotals.usd}
                          />
                        </td>
                        <td colSpan={2} />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </StatsA4Paper>
            )}
          </div>
        </>
      )}

      {/* ================================================================== */}
      {/* BRANCH 3: រដ្ឋបាល (Admin Letters Summary + Annual Issued Registry) */}
      {/* ================================================================== */}
      {sectionMode === 'admin' && (
        <>
          {/* 4 CLICKABLE KPI CARDS (Total + 3 Administrative Letter Types) */}
          <div className="oa-ak-admin-kpi-grid">
            <button
              type="button"
              className={`oa-ak-admin-kpi-card oa-ak-admin-kpi-all ${adminTypeFilter === 'all' ? 'oa-is-active' : ''}`}
              onClick={() => setAdminTypeFilter('all')}
            >
              <div className="oa-ak-admin-kpi-top">
                <span className="oa-ak-admin-kpi-title">
                  <span className="oa-ak-sec-label-full">📑 លិខិតរដ្ឋបាលសរុប</span>
                  <span className="oa-ak-sec-label-short">📑 សរុប</span>
                </span>
                <span className="oa-ak-kpi-period">ឆ្នាំ {summary.activeYearKh}</span>
              </div>
              <div className="oa-ak-admin-kpi-num">
                {toKhmerDigits(safeAdminLetters.totalCount)} <small>ច្បាប់</small>
              </div>
              <div className="oa-ak-admin-kpi-sub">ទាំង ៣ ប្រភេទ • ចុចមើលទាំងអស់</div>
            </button>

            {(safeAdminLetters.byType || []).map((t) => {
              const isSelected = adminTypeFilter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`oa-ak-admin-kpi-card ${isSelected ? 'oa-is-active' : ''}`}
                  style={{ '--oa-admin-accent': t.color }}
                  onClick={() => setAdminTypeFilter((prev) => (prev === t.id ? 'all' : t.id))}
                >
                  <div className="oa-ak-admin-kpi-top">
                    <span className="oa-ak-admin-kpi-title">
                      <span className="oa-ak-sec-label-full">{t.icon} {t.label}</span>
                      <span className="oa-ak-sec-label-short">{t.icon} {t.shortLabel || t.label}</span>
                    </span>
                    <span className="oa-ak-admin-kpi-dot" aria-hidden="true" />
                  </div>
                  <div className="oa-ak-admin-kpi-num">
                    {toKhmerDigits(t.count)} <small>ច្បាប់</small>
                  </div>
                  <div className="oa-ak-admin-kpi-sub">
                    {t.latestPerson
                      ? `ចុងក្រោយ៖ ${t.latestPerson}`
                      : 'មិនទាន់មានកំណត់ត្រា'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* QUICK OPEN A4 TEMPLATES STRIP */}
          <div className="oa-ak-admin-quick-strip oa-no-print">
            <span className="oa-ak-admin-quick-label">📄 បើកទម្រង់លិខិត A4 ភ្លាមៗ៖</span>
            <div className="oa-ak-admin-quick-btns">
              {ADMIN_LETTER_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="oa-ak-admin-quick-btn"
                  onClick={() => onSelectSubTab('admin_letters', t.id)}
                >
                  <span>{t.icon}</span>
                  <span>{t.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ANNUAL ADMINISTRATIVE REGISTRY TABLE CARD */}
          <div className="oa-ak-table-card oa-ak-a4-card-host">
            <div className="oa-ak-table-card-head oa-no-print">
              <div className="oa-ak-table-title-wrap">
                <strong>
                  📋{' '}
                  {selectedAdminTypeObj
                    ? `បញ្ជី${selectedAdminTypeObj.label} — ឆ្នាំ ${summary.activeYearKh}`
                    : `បញ្ជីកត់ត្រាលិខិតរដ្ឋបាលប្រចាំឆ្នាំ ${summary.activeYearKh}`}
                </strong>
                <span className="oa-ak-table-hint">
                  ចុច «💾 កត់ចូលស្ថិតិ» លើលិខិត A4 ឬចុច «+ កត់ត្រាលិខិតថ្មី» ដើម្បីរក្សាប្រវត្តិលិខិតចេញ
                </span>
              </div>

              <div className="oa-ak-admin-head-actions oa-no-print">
                <div className="oa-ak-search-wrap">
                  <Search size={14} className="oa-ak-search-icon" />
                  <input
                    type="text"
                    className="oa-ak-search-input"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="ស្វែងរកឈ្មោះ លេខលិខិត កម្មវត្ថុ..."
                  />
                  {adminSearch && (
                    <button
                      type="button"
                      className="oa-ak-search-clear"
                      onClick={() => setAdminSearch('')}
                      title="សម្អាត"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {!isHistoricalLocked && (
                  <button
                    type="button"
                    className="oa-ak-admin-add-btn"
                    onClick={() => setShowAddAdminForm((v) => !v)}
                  >
                    {showAddAdminForm ? <X size={15} /> : <Plus size={15} />}
                    <span>{showAddAdminForm ? 'បិទទម្រង់' : 'កត់ត្រាលិខិតថ្មី'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* INLINE ADD ADMIN RECORD FORM */}
            {showAddAdminForm && !isHistoricalLocked && (
              <form className="oa-ak-admin-add-form oa-no-print" onSubmit={handleAddAdminRecord}>
                <div className="oa-ak-admin-form-grid">
                  <label className="oa-ak-admin-field">
                    <span>ប្រភេទលិខិត</span>
                    <RoyalPopoverSelect
                      variant="modal"
                      tone="royal"
                      columns={1}
                      menuWidth={260}
                      className="oa-ak-admin-type-select"
                      value={adminDraft.letterType}
                      triggerIcon={
                        (
                          ADMIN_LETTER_TYPES.find((t) => t.id === adminDraft.letterType) ||
                          ADMIN_LETTER_TYPES[0]
                        ).icon
                      }
                      triggerLabel={
                        (
                          ADMIN_LETTER_TYPES.find((t) => t.id === adminDraft.letterType) ||
                          ADMIN_LETTER_TYPES[0]
                        ).label
                      }
                      sectionLabel="ជ្រើសប្រភេទលិខិតរដ្ឋបាល"
                      options={ADMIN_LETTER_TYPES.map((t) => ({
                        value: t.id,
                        icon: t.icon,
                        label: t.label,
                        hasData: true
                      }))}
                      onChange={(nextType) =>
                        setAdminDraft((prev) => ({ ...prev, letterType: nextType }))
                      }
                    />
                  </label>

                  <label className="oa-ak-admin-field">
                    <span>ថ្ងៃខែឆ្នាំ</span>
                    <input
                      type="text"
                      value={adminDraft.date}
                      onChange={(e) =>
                        setAdminDraft((prev) => ({ ...prev, date: e.target.value }))
                      }
                      placeholder="30/11/2026"
                    />
                  </label>

                  <label className="oa-ak-admin-field">
                    <span>លេខលិខិត (បើមាន)</span>
                    <input
                      type="text"
                      value={adminDraft.docNo}
                      onChange={(e) =>
                        setAdminDraft((prev) => ({ ...prev, docNo: e.target.value }))
                      }
                      placeholder="ឧ. ០១/២០២៦ វ.ខ.វ"
                    />
                  </label>

                  <label className="oa-ak-admin-field">
                    <span>ឈ្មោះសាមីខ្លួន / ភាគីពាក់ព័ន្ធ *</span>
                    <input
                      type="text"
                      value={adminDraft.personName}
                      onChange={(e) =>
                        setAdminDraft((prev) => ({ ...prev, personName: e.target.value }))
                      }
                      placeholder="ឧ. ឈិត ដានី ឬ ភិក្ខុ ..."
                      required
                    />
                  </label>

                  <label className="oa-ak-admin-field oa-ak-admin-field-wide">
                    <span>កម្មវត្ថុ / ខ្លឹមសារសង្ខេប</span>
                    <input
                      type="text"
                      value={adminDraft.subject}
                      onChange={(e) =>
                        setAdminDraft((prev) => ({ ...prev, subject: e.target.value }))
                      }
                      placeholder="ឧ. ស្នើសុំសាងសង់ចេតិយ (៣.៥ម × ៤.៥ម)"
                    />
                  </label>

                  <label className="oa-ak-admin-field oa-ak-admin-field-wide">
                    <span>អាសយដ្ឋាន / កំណត់សម្គាល់</span>
                    <input
                      type="text"
                      value={adminDraft.note}
                      onChange={(e) =>
                        setAdminDraft((prev) => ({ ...prev, note: e.target.value }))
                      }
                      placeholder="ភូមិ/សង្កាត់ ឬ សម្គាល់ផ្សេងៗ..."
                    />
                  </label>
                </div>

                <div className="oa-ak-admin-form-actions">
                  <button
                    type="button"
                    className="oa-ak-admin-cancel-btn"
                    onClick={() => setShowAddAdminForm(false)}
                  >
                    បោះបង់
                  </button>
                  <button type="submit" className="oa-ak-admin-save-btn">
                    <Check size={15} />
                    <span>រក្សាទុកកំណត់ត្រា</span>
                  </button>
                </div>
              </form>
            )}

            {/* REGISTRY TABLE ON OFFICIAL A4 PAPER */}
            <StatsA4Paper
              docTitle={
                selectedAdminTypeObj
                  ? `បញ្ជី${selectedAdminTypeObj.label} — ឆ្នាំ ${summary.activeYearKh}`
                  : `បញ្ជីកត់ត្រាលិខិតរដ្ឋបាលប្រចាំឆ្នាំ ${summary.activeYearKh}`
              }
              docSubtitle={`សរុបបង្ហាញ៖ ${toKhmerDigits(displayedAdminRecords.length)} ច្បាប់`}
              pdfFileName={`បញ្ជីលិខិតរដ្ឋបាល-${summary.activeYear}.pdf`}
              orientation="landscape"
              activeYearKh={summary.activeYearKh}
            >
              {displayedAdminRecords.length === 0 ? (
                <div className="oa-ak-empty-td">
                  មិនទាន់មានកំណត់ត្រាលិខិតរដ្ឋបាលសម្រាប់លក្ខខណ្ឌនេះក្នុងឆ្នាំ {summary.activeYearKh} ទេ។
                </div>
              ) : (
                <table className="oa-ak-table oa-ak-detail-table oa-ak-admin-table oa-ak-compact-admin-m">
                  <thead>
                    <tr>
                      <th style={{ width: 48, textAlign: 'center' }}>ល.រ</th>
                      <th style={{ width: 102 }} className="oa-ak-col-hide-m">កាលបរិច្ឆេទ</th>
                      <th style={{ width: 168 }} className="oa-ak-col-hide-m">ប្រភេទលិខិត</th>
                      <th style={{ width: 118 }} className="oa-ak-col-hide-m">លេខលិខិត</th>
                      <th>ឈ្មោះសាមីខ្លួន / ភាគី</th>
                      <th className="oa-ak-col-hide-m">កម្មវត្ថុ / កំណត់សម្គាល់</th>
                      <th style={{ width: 126, textAlign: 'center' }} className="oa-no-print">
                        សកម្មភាព
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedAdminRecords.map((rec, idx) => (
                      <tr key={rec.id}>
                        <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                        <td className="oa-td-muted oa-ak-col-hide-m" style={{ whiteSpace: 'nowrap' }}>
                          {rec.date || '—'}
                        </td>
                        <td className="oa-ak-col-hide-m">
                          <span
                            className="oa-ak-admin-type-pill"
                            style={{ '--oa-admin-accent': rec.typeColor }}
                          >
                            <span>{rec.typeIcon}</span>
                            <span>{rec.typeShortLabel}</span>
                          </span>
                        </td>
                        <td className="oa-td-muted oa-ak-col-hide-m">{rec.docNo || '—'}</td>
                        <td className="oa-td-bold">
                          <div className="oa-m-desc-title">{rec.personName}</div>
                          <div className="oa-m-row-meta">
                            <span
                              className="oa-ak-admin-type-pill"
                              style={{ '--oa-admin-accent': rec.typeColor }}
                            >
                              <span>{rec.typeIcon}</span>
                              <span>{rec.typeShortLabel}</span>
                            </span>
                            {rec.date && <span className="oa-m-meta-txt">{rec.date}</span>}
                            {rec.docNo && <span className="oa-m-meta-voucher">{rec.docNo}</span>}
                          </div>
                          {rec.subject && <div className="oa-m-row-subject">{rec.subject}</div>}
                        </td>
                        <td className="oa-ak-col-hide-m">
                          <div>{rec.subject}</div>
                          {rec.note && <div className="oa-td-mini-sub">{rec.note}</div>}
                        </td>
                        <td className="oa-td-center oa-no-print">
                          <div className="oa-ak-admin-row-actions">
                            <button
                              type="button"
                              className="oa-ak-row-link-btn"
                              onClick={() => handleOpenAdminRecordA4(rec)}
                              title={
                                rec.snapshot
                                  ? 'បើកឯកសារលិខិតនេះលើក្រដាស A4'
                                  : 'បើកទម្រង់លិខិត A4 ប្រភេទនេះ'
                              }
                            >
                              <span className="oa-ak-sec-label-full">📄 បើក</span>
                              <span className="oa-ak-sec-label-short">📄</span>
                            </button>
                            {!isHistoricalLocked && (
                              <button
                                type="button"
                                className="oa-ak-admin-del-btn"
                                onClick={() => handleDeleteAdminRecord(rec.id)}
                                title="លុបកំណត់ត្រានេះ"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="oa-ak-tfoot-row oa-ak-tfoot-desktop">
                      <td colSpan={6} className="oa-td-bold">
                        សរុបបង្ហាញ៖ {toKhmerDigits(displayedAdminRecords.length)} ច្បាប់
                        {selectedAdminTypeObj ? ` (${selectedAdminTypeObj.label})` : ''}
                      </td>
                      <td className="oa-no-print" />
                    </tr>
                    <tr className="oa-ak-tfoot-row oa-ak-tfoot-mobile">
                      <td colSpan={3} className="oa-td-bold">
                        សរុបបង្ហាញ៖ {toKhmerDigits(displayedAdminRecords.length)} ច្បាប់
                      </td>
                    </tr>
                  </tfoot>
                </table>
              )}
            </StatsA4Paper>
          </div>
        </>
      )}

      {/* ================================================================== */}
      {/* QUIET FOOTER UTILITY BAR                                           */}
      {/* ================================================================== */}
      <div className="oa-ak-footer-bar oa-no-print">
        <span>
          ✅ តួលេខទាំងអស់បូកសរុបស្វ័យប្រវត្តិពីឯកសារឆ្នាំ {summary.activeYearKh}
        </span>

        {canEditFullDocs && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {onExportBackup && (
              <button
                type="button"
                className="oa-ak-reset-subtle-btn"
                onClick={onExportBackup}
                title="ទាញយកឯកសារ Backup ទិន្នន័យទាំងអស់ (.json)"
              >
                💾 Backup (.json)
              </button>
            )}
            {onImportBackup && (
              <>
                <input
                  ref={statsRestoreInputRef}
                  type="file"
                  accept=".json,application/json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) onImportBackup(file);
                  }}
                />
                <button
                  type="button"
                  className="oa-ak-reset-subtle-btn"
                  onClick={() => statsRestoreInputRef.current?.click()}
                  title="ស្ដារទិន្នន័យពីឯកសារ Backup (.json)"
                >
                  📂 ស្ដារ Backup
                </button>
              </>
            )}
            {!confirmReset ? (
              <button
                type="button"
                className="oa-ak-reset-subtle-btn"
                onClick={() => setConfirmReset(true)}
                disabled={isHistoricalLocked}
                title={
                  isHistoricalLocked
                    ? 'សូមដោះសោទិន្នន័យជាមុនសិន ដើម្បីទាញទិន្នន័យដើមឡើងវិញ'
                    : 'ស្ដារទិន្នន័យដើមឡើងវិញ'
                }
              >
                🔄 ស្ដារទិន្នន័យដើម
              </button>
            ) : (
              <div className="oa-ak-reset-confirm">
                <span>បញ្ជាក់ស្ដារទិន្នន័យដើមឡើងវិញ?</span>
                <button
                  type="button"
                  className="oa-ak-confirm-yes"
                  onClick={() => {
                    onResetRealData();
                    setConfirmReset(false);
                  }}
                >
                  ✓ បញ្ជាក់
                </button>
                <button
                  type="button"
                  className="oa-ak-confirm-no"
                  onClick={() => setConfirmReset(false)}
                >
                  បោះបង់
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {statsExcelProgress &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="oa-tg-progress-card oa-no-print" role="status" aria-live="polite">
            <div className="oa-tg-progress-top">
              <span className="oa-tg-progress-title">
                <FileSpreadsheet size={14} className="oa-tg-progress-icon" />
                <span>កំពុងបង្កើត Excel ស្ថិតិ (.xlsx)</span>
              </span>
              <span className="oa-tg-progress-pct">{statsExcelProgress.pct}%</span>
            </div>
            <div className="oa-tg-progress-track">
              <div
                className="oa-tg-progress-fill"
                style={{ width: `${statsExcelProgress.pct}%` }}
              />
            </div>
            <div className="oa-tg-progress-meta">
              <span className="oa-tg-progress-stage">{statsExcelProgress.label}</span>
              <span className="oa-tg-progress-time">
                {statsExcelProgress.elapsedSec.toFixed(1)}s
              </span>
            </div>
          </div>,
          document.getElementById('ocean-admin-app') || document.body
        )}
    </section>
  );
}
