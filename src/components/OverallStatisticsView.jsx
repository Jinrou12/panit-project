import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarRange,
  Check,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  Printer,
  Scale,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet
} from 'lucide-react';
import {
  ALL_EXPENSE_CATEGORIES,
  buildDetailedSummary,
  exportTableToExcelCsv
} from '../utils/statisticsBuilder';
import {
  formatRiel,
  formatUsd,
  formatVoucherNo,
  toKhmerDigits
} from '../utils/khmerUtils';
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

export default function OverallStatisticsView({
  multiYearState,
  isHistoricalLocked,
  onOpenYearPortal,
  onJumpToMonth,
  onSelectSubTab,
  onResetRealData
}) {
  // 0. Top-Level 3 Simple Sections
  const [sectionMode, setSectionMode] = useState('finance'); // 'finance' | 'ceremonies' | 'persons'

  // 1. Clean Summary vs Details Sub-View Toggles (Prevents long 2-table vertical clutter)
  const [financeSubView, setFinanceSubView] = useState('summary'); // 'summary' | 'details'
  const [ceremonySubView, setCeremonySubView] = useState('summary'); // 'summary' | 'details'
  const [personsSubView, setPersonsSubView] = useState('categories'); // 'categories' | 'persons'

  // 2. Unified Period State ('year' | 'semester1' | 'semester2' | 'month')
  const [periodMode, setPeriodMode] = useState('year');
  const [selectedMonthKey, setSelectedMonthKey] = useState('');

  // 3. Finance Filters (only used inside Detailed List)
  const [financeTypeFilter, setFinanceTypeFilter] = useState('all'); // 'all' | 'income' | 'expense'
  const [financeCatFilter, setFinanceCatFilter] = useState('all');
  const [financeSearch, setFinanceSearch] = useState('');

  // 4. Ceremonies Filters
  const [ceremonyFilter, setCeremonyFilter] = useState('all');
  const [ceremonySearch, setCeremonySearch] = useState('');
  const [ceremonyVisibleLimit, setCeremonyVisibleLimit] = useState(80);

  // 5. Responsible Persons & Categories Filters + Mountain/Graph Stage Mode
  const [expenseStageMode, setExpenseStageMode] = useState('mountain'); // 'mountain' | 'graph'
  const [graphChartStyle, setGraphChartStyle] = useState('area'); // 'area' | 'bar'
  const [activeGraphIdx, setActiveGraphIdx] = useState(null);
  const [personCatFilter, setPersonCatFilter] = useState('all');
  const [personSearch, setPersonSearch] = useState('');
  const [expandedPerson, setExpandedPerson] = useState(null);

  // 6. Safe 2-step reset confirm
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

  // Reset ceremony pagination when search/filter changes
  useEffect(() => {
    setCeremonyVisibleLimit(80);
  }, [ceremonyFilter, ceremonySearch, summary.activeYear]);

  const { finance, ceremonies, personsAndCategories } = summary;
  const isMultiMonth = periodMode !== 'month';

  // Effective Finance sub-view: single month always shows its detailed list directly
  const activeFinanceView = isMultiMonth ? financeSubView : 'details';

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

  // ---- Filtered Ceremony Records ----
  const displayedCeremonyRecords = useMemo(() => {
    let list = ceremonies.allRecords || [];
    if (ceremonyFilter !== 'all') {
      list = list.filter((r) => r.ceremonyId === ceremonyFilter);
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
  }, [ceremonies.allRecords, ceremonyFilter, ceremonySearch]);

  const filteredCeremonyTotals = useMemo(() => {
    let riel = 0;
    let usd = 0;
    displayedCeremonyRecords.forEach((r) => {
      if (r.entryType !== 'expense') {
        riel += r.riel;
        usd += r.usd;
      }
    });
    return { riel, usd: Number(usd.toFixed(2)) };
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

  // ---- Export Excel (UTF-8 BOM CSV for Active Section & Active Filter) ----
  const handleExportExcel = () => {
    const slug = `${summary.activeYear}_${sectionMode}_${periodMode}`;
    if (sectionMode === 'finance') {
      const headers = [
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
      ];
      const rows = displayedFinanceEntries.map((e, idx) => [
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
      ]);
      exportTableToExcelCsv(`ស្ថិតិចំណូលចំណាយ_${slug}.csv`, headers, rows);
    } else if (sectionMode === 'ceremonies') {
      const headers = [
        'ល.រ',
        'ពិធីបុណ្យ',
        'វេន / ក្រុម',
        'ឈ្មោះសប្បុរសជន ឬ បរិយាយ',
        'បច្ច័យ (រៀល)',
        'បច្ច័យ ($)',
        'កំណត់សម្គាល់'
      ];
      const rows = displayedCeremonyRecords.map((r, idx) => [
        idx + 1,
        r.ceremonyLabel,
        r.groupLabel,
        r.name,
        r.riel,
        r.usd,
        r.note
      ]);
      exportTableToExcelCsv(`ស្ថិតិពិធីបុណ្យ_${slug}.csv`, headers, rows);
    } else if (personsSubView === 'categories') {
      const headers = [
        'ល.រ',
        'ប្រភេទចំណាយ',
        'ខែ-ឆ្នាំ',
        'លេខបុង',
        'កាលបរិច្ឆេទ',
        'បរិយាយលម្អិត',
        'អ្នកទទួលបន្ទុក',
        'ចំណាយ (រៀល)',
        'ចំណាយ ($)'
      ];
      const rows = displayedCategoryExpenseItems.map((e, idx) => [
        idx + 1,
        e.categoryShort,
        e.monthKey,
        e.voucherNo ? formatVoucherNo(e.voucherNo) : '',
        e.date,
        e.cleanDesc,
        e.person,
        e.expenseRiel,
        e.expenseUsd
      ]);
      exportTableToExcelCsv(`ស្ថិតិប្រភេទចំណាយ_${slug}.csv`, headers, rows);
    } else {
      const headers = [
        'ល.រ',
        'អ្នកទទួលបន្ទុក',
        'ចំនួនលើក',
        'ចំណាយសរុប (រៀល)',
        'ចំណាយសរុប ($)',
        'មុខចំណាយសំខាន់ៗ'
      ];
      const rows = displayedPersons.map((p, idx) => [
        idx + 1,
        p.person,
        p.filteredCount,
        p.filteredRiel,
        p.filteredUsd,
        p.topCategoriesSummary
      ]);
      exportTableToExcelCsv(`ស្ថិតិអ្នកទទួលបន្ទុក_${slug}.csv`, headers, rows);
    }
  };

  const accentClass =
    sectionMode === 'finance'
      ? 'oa-ak-accent-teal'
      : sectionMode === 'ceremonies'
        ? 'oa-ak-accent-blue'
        : 'oa-ak-accent-amber';

  return (
    <section className="oa-ak-page" aria-label="ស្ថិតិរួមសង្ខេប">
      {/* ================================================================== */}
      {/* STEP 1: CLEAN TOP CONTROL CARD (3 SIMPLE TABS + PERIOD + EXPORT)   */}
      {/* ================================================================== */}
      <div className="oa-ak-control-card">
        {/* Row 1: 3 Clear Everyday-Khmer Section Tabs (No Redundant Badges) */}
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
            <span className="oa-ak-sec-label">ពិធីបុណ្យទាំង ៤</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sectionMode === 'persons'}
            className={`oa-ak-sec-btn oa-ak-sec-persons ${sectionMode === 'persons' ? 'oa-is-active' : ''}`}
            onClick={() => setSectionMode('persons')}
          >
            <Users size={17} />
            <span className="oa-ak-sec-label">ប្រភេទចំណាយ & អ្នកទទួលបន្ទុក</span>
          </button>
        </div>

        {/* Row 2: Clean Period Picker + Year Button + Export Actions */}
        <div className="oa-ak-toolbar-row">
          <div className="oa-ak-period-group">
            {sectionMode !== 'ceremonies' ? (
              <>
                <span className="oa-ak-period-label">
                  <Calendar size={15} />
                  <span>កាលបរិច្ឆេទ៖</span>
                </span>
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
                      setFinanceSubView('summary');
                    }}
                  >
                    <ArrowLeft size={13} />
                    <span>មើលពេញឆ្នាំវិញ</span>
                  </button>
                )}
              </>
            ) : (
              <span className="oa-ak-ceremony-period-note">
                🪷 បូកសរុបពិធីបុណ្យទាំង ៤ ក្នុងឆ្នាំ {summary.activeYearKh}
              </span>
            )}

            <button
              type="button"
              className="oa-ak-year-btn"
              onClick={onOpenYearPortal}
              title="ប្ដូរទៅមើលទិន្នន័យឆ្នាំផ្សេង"
            >
              📅 ឆ្នាំ {summary.activeYearKh} ▾
            </button>
          </div>

          <div className="oa-ak-export-group">
            <button
              type="button"
              className="oa-ak-export-btn oa-ak-export-excel"
              onClick={handleExportExcel}
              title="ទាញយកទិន្នន័យជាឯកសារ Excel"
            >
              <FileSpreadsheet size={15} />
              <span>Export Excel</span>
            </button>

            <button
              type="button"
              className="oa-ak-export-btn oa-ak-export-print"
              onClick={() => window.print()}
              title="បោះពុម្ព ឬ រក្សាទុកជា PDF"
            >
              <Printer size={15} />
              <span>បោះពុម្ព</span>
            </button>
          </div>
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
                  ប្រាក់ចូលសរុប • {toKhmerDigits(finance.incomeEntryCount)} លើក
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
                  <span className="oa-ak-kpi-period">{periodShortTag}</span>
                </div>
                <div className="oa-ak-kpi-val">{formatRiel(finance.totalExpenseRiel)}</div>
                <div className="oa-ak-kpi-usd">{formatUsd(finance.totalExpenseUsd)}</div>
                <div className="oa-ak-kpi-sub">
                  ប្រាក់ចេញសរុប • {toKhmerDigits(finance.expenseEntryCount)} លើក
                </div>
              </div>
              <div className="oa-ak-kpi-icon">
                <TrendingDown size={22} />
              </div>
            </div>

            {/* CARD 3: ប្រាក់នៅសល់សរុប (With clear carried-over explanation) */}
            <div
              className={`oa-ak-kpi-card oa-ak-kpi-display ${
                finance.isDeficit ? 'oa-ak-kpi-red' : 'oa-ak-kpi-blue'
              }`}
            >
              <div className="oa-ak-kpi-content">
                <div className="oa-ak-kpi-head">
                  <span>⚖️ ប្រាក់នៅសល់សរុប</span>
                </div>
                <div className="oa-ak-kpi-val">{formatRiel(finance.endingBalanceRiel)}</div>
                <div className="oa-ak-kpi-usd">{formatUsd(finance.endingBalanceUsd)}</div>
                <div className="oa-ak-kpi-sub">{openingText}</div>
              </div>
              <div className="oa-ak-kpi-icon">
                <Scale size={22} />
              </div>
            </div>
          </div>

          {/* UNIFIED CLEAN TABLE CARD (Toggle between Summary vs Detailed Ledger) */}
          <div className="oa-ak-table-card">
            <div className="oa-ak-table-card-head">
              <div className="oa-ak-table-title-wrap">
                <strong>
                  {activeFinanceView === 'summary'
                    ? `📊 សង្ខេបចំណូល-ចំណាយតាមខែ (${summary.periodLabel})`
                    : `📋 បញ្ជីចំណូល-ចំណាយលម្អិត (${summary.periodLabel})`}
                </strong>
                <span className="oa-ak-table-hint">
                  {activeFinanceView === 'summary'
                    ? 'ចុចលើជួរខែណាមួយ ដើម្បីមើលបញ្ជីបុងលម្អិតខែនោះ'
                    : 'អាចស្វែងរកតាមបរិយាយ លេខបុង ឬឈ្មោះអ្នកទទួលបន្ទុក'}
                </span>
              </div>

              {isMultiMonth && (
                <div className="oa-ak-view-switch oa-no-print" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={financeSubView === 'summary'}
                    className={`oa-ak-view-btn ${financeSubView === 'summary' ? 'oa-is-active' : ''}`}
                    onClick={() => setFinanceSubView('summary')}
                  >
                    📊 សង្ខេបតាមខែ
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={financeSubView === 'details'}
                    className={`oa-ak-view-btn ${financeSubView === 'details' ? 'oa-is-active' : ''}`}
                    onClick={() => setFinanceSubView('details')}
                  >
                    📋 បញ្ជីលម្អិត ({toKhmerDigits(finance.detailedEntries.length)})
                  </button>
                </div>
              )}
            </div>

            {/* VIEW A: CLEAN 6-COLUMN MONTHLY SUMMARY */}
            {activeFinanceView === 'summary' && (
              <div className="oa-ak-table-scroll">
                {finance.monthlyBreakdown.length === 0 ? (
                  <div className="oa-ak-empty-td">មិនទាន់មានទិន្នន័យចំណូល-ចំណាយក្នុងកំឡុងពេលនេះទេ។</div>
                ) : (
                  <table className="oa-ak-table">
                    <thead>
                      <tr>
                        <th style={{ width: 52, textAlign: 'center' }}>ល.រ</th>
                        <th>ខែ</th>
                        <th style={{ textAlign: 'right' }}>ចំណូល</th>
                        <th style={{ textAlign: 'right' }}>ចំណាយ</th>
                        <th style={{ textAlign: 'right' }}>ប្រាក់នៅសល់</th>
                        <th style={{ width: 96, textAlign: 'center' }} className="oa-no-print">
                          បញ្ជី A4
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
                            >
                              📒 បើក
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
              </div>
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

                <div className="oa-ak-table-scroll">
                  <table className="oa-ak-table">
                    <thead>
                      <tr>
                        <th style={{ width: 50, textAlign: 'center' }}>ល.រ</th>
                        <th style={{ width: 88, textAlign: 'center' }}>ប្រភេទ</th>
                        {isMultiMonth && <th style={{ width: 96, textAlign: 'center' }}>ខែ</th>}
                        <th style={{ width: 118, textAlign: 'center' }}>ថ្ងៃខែ / បុង</th>
                        <th>បរិយាយ</th>
                        <th style={{ width: 130 }}>អ្នកទទួលបន្ទុក</th>
                        <th style={{ width: 140, textAlign: 'right' }}>ចំណូល</th>
                        <th style={{ width: 140, textAlign: 'right' }}>ចំណាយ</th>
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
                            <td className="oa-td-center">
                              <span
                                className={`oa-ak-type-badge ${
                                  item.kind === 'income' ? 'oa-badge-inc' : 'oa-badge-exp'
                                }`}
                              >
                                {item.kind === 'income' ? 'ចំណូល' : 'ចំណាយ'}
                              </span>
                            </td>
                            {isMultiMonth && (
                              <td className="oa-td-center oa-td-muted">ខែ{item.shortMonth}</td>
                            )}
                            <td className="oa-td-center">
                              <div className="oa-td-muted">{item.date || '—'}</div>
                              {item.voucherNo && (
                                <div className="oa-td-voucher oa-td-mini-sub">
                                  បុង #{formatVoucherNo(item.voucherNo)}
                                </div>
                              )}
                            </td>
                            <td className="oa-td-desc">
                              <div>{item.cleanDesc || '—'}</div>
                              {item.kind !== 'income' && (
                                <span className="oa-ak-cat-inline">
                                  {item.categoryIcon} {item.categoryShort}
                                </span>
                              )}
                            </td>
                            <td>
                              {item.person ? (
                                <button
                                  type="button"
                                  className="oa-ak-person-chip"
                                  onClick={() => {
                                    setSectionMode('persons');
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
                            <td className="oa-td-right oa-td-inc">
                              <MoneyStack riel={item.incomeRiel} usd={item.incomeUsd} />
                            </td>
                            <td className="oa-td-right oa-td-exp">
                              <MoneyStack riel={item.expenseRiel} usd={item.expenseUsd} />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    {displayedFinanceEntries.length > 0 && (
                      <tfoot>
                        <tr className="oa-ak-tfoot-row">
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
                      </tfoot>
                    )}
                  </table>
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* ================================================================== */}
      {/* BRANCH 2: ពិធីបុណ្យទាំង ៤ (Clean 2 KPI Cards + Toggle Summary/List) */}
      {/* ================================================================== */}
      {sectionMode === 'ceremonies' && (
        <>
          <div className="oa-ak-kpi-grid oa-ak-kpi-2">
            {/* CARD 1: Total Ceremony Revenue */}
            <div className="oa-ak-kpi-card oa-ak-kpi-green oa-ak-kpi-display">
              <div className="oa-ak-kpi-content">
                <div className="oa-ak-kpi-head">
                  <span>💰 បច្ច័យពិធីបុណ្យសរុប</span>
                  <span className="oa-ak-kpi-period">ឆ្នាំ {summary.activeYearKh}</span>
                </div>
                <div className="oa-ak-kpi-val">{formatRiel(ceremonies.grandRiel)}</div>
                <div className="oa-ak-kpi-usd">{formatUsd(ceremonies.grandUsd)}</div>
                <div className="oa-ak-kpi-sub">
                  បូកសរុបពីពិធីបុណ្យធំៗទាំង ៤
                </div>
              </div>
              <div className="oa-ak-kpi-icon">
                <TrendingUp size={22} />
              </div>
            </div>

            {/* CARD 2: Total Donors / Records */}
            <div className="oa-ak-kpi-card oa-ak-kpi-blue oa-ak-kpi-display">
              <div className="oa-ak-kpi-content">
                <div className="oa-ak-kpi-head">
                  <span>🪷 អ្នកចូលរួម និងខ្ទង់កត់ត្រាសរុប</span>
                </div>
                <div className="oa-ak-kpi-val">
                  {toKhmerDigits(ceremonies.totalRecordsCount)}{' '}
                  <span className="oa-ak-kpi-unit">នាក់ / ខ្ទង់</span>
                </div>
                <div className="oa-ak-kpi-sub">
                  ភ្ជុំបិណ្ឌ • កឋិនទាន • ចូលឆ្នាំខ្មែរ • ឆេងម៉េង
                </div>
              </div>
              <div className="oa-ak-kpi-icon">🪷</div>
            </div>
          </div>

          <div className="oa-ak-table-card">
            <div className="oa-ak-table-card-head">
              <div className="oa-ak-table-title-wrap">
                <strong>
                  {ceremonySubView === 'summary'
                    ? `📊 សង្ខេបបច្ច័យពិធីបុណ្យទាំង ៤ (ឆ្នាំ ${summary.activeYearKh})`
                    : `📋 បញ្ជីឈ្មោះសប្បុរសជន និងខ្ទង់បុណ្យ (ឆ្នាំ ${summary.activeYearKh})`}
                </strong>
                <span className="oa-ak-table-hint">
                  {ceremonySubView === 'summary'
                    ? 'ចុចលើជួរពិធីបុណ្យណាមួយ ដើម្បីមើលឈ្មោះសប្បុរសជន ឬចុច «បើកឯកសារ»'
                    : 'អាចស្វែងរកឈ្មោះសប្បុរសជន វេន ឬក្រុមបានភ្លាមៗ'}
                </span>
              </div>

              <div className="oa-ak-view-switch oa-no-print" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={ceremonySubView === 'summary'}
                  className={`oa-ak-view-btn ${ceremonySubView === 'summary' ? 'oa-is-active' : ''}`}
                  onClick={() => setCeremonySubView('summary')}
                >
                  📊 សង្ខេប ៤ ពិធី
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={ceremonySubView === 'details'}
                  className={`oa-ak-view-btn ${ceremonySubView === 'details' ? 'oa-is-active' : ''}`}
                  onClick={() => setCeremonySubView('details')}
                >
                  📋 រាយនាម ({toKhmerDigits(ceremonies.totalRecordsCount)})
                </button>
              </div>
            </div>

            {/* VIEW A: CLEAN 5-COLUMN SUMMARY OF 4 CEREMONIES */}
            {ceremonySubView === 'summary' && (
              <div className="oa-ak-table-scroll">
                <table className="oa-ak-table">
                  <thead>
                    <tr>
                      <th style={{ width: 52, textAlign: 'center' }}>ល.រ</th>
                      <th>ឈ្មោះពិធីបុណ្យ</th>
                      <th style={{ textAlign: 'center' }}>អ្នកចូលរួម / ខ្ទង់</th>
                      <th style={{ textAlign: 'right' }}>បច្ច័យសរុប</th>
                      <th style={{ width: 120, textAlign: 'center' }} className="oa-no-print">
                        ឯកសារ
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
                          setCeremonySubView('details');
                        }}
                      >
                        <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                        <td className="oa-td-bold">
                          <span style={{ marginRight: 6 }}>{c.icon}</span>
                          {c.label}
                        </td>
                        <td className="oa-td-center">
                          <span className="oa-ak-count-chip">{c.metaText}</span>
                        </td>
                        <td className="oa-td-right oa-td-inc">
                          <MoneyStack riel={c.totalRiel} usd={c.totalUsd} />
                        </td>
                        <td
                          className="oa-td-center oa-no-print"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="oa-ak-row-link-btn"
                            onClick={() => onSelectSubTab('ceremonies', c.id)}
                          >
                            បើកឯកសារ →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="oa-ak-tfoot-row">
                      <td colSpan={2} className="oa-td-bold">សរុបរួមទាំង ៤ ពិធីបុណ្យ</td>
                      <td className="oa-td-center oa-td-bold">
                        {toKhmerDigits(ceremonies.totalRecordsCount)} នាក់/ខ្ទង់
                      </td>
                      <td className="oa-td-right oa-td-inc">
                        <MoneyStack riel={ceremonies.grandRiel} usd={ceremonies.grandUsd} />
                      </td>
                      <td className="oa-no-print" />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            {/* VIEW B: SEARCHABLE DONOR LIST (Single Filter Strip, Zero Duplicates) */}
            {ceremonySubView === 'details' && (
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
                      className={`oa-ak-filter-pill oa-ak-pill-blue ${ceremonyFilter === 'all' ? 'oa-is-active' : ''}`}
                      onClick={() => setCeremonyFilter('all')}
                    >
                      ទាំងអស់ ({toKhmerDigits(ceremonies.totalRecordsCount)})
                    </button>
                    {ceremonies.summaryRows.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className={`oa-ak-filter-pill oa-ak-pill-blue ${ceremonyFilter === c.id ? 'oa-is-active' : ''}`}
                        onClick={() => setCeremonyFilter(c.id)}
                      >
                        {c.icon} {c.shortLabel} ({toKhmerDigits(c.recordCount)})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="oa-ak-table-scroll">
                  <table className="oa-ak-table">
                    <thead>
                      <tr>
                        <th style={{ width: 52, textAlign: 'center' }}>ល.រ</th>
                        <th style={{ width: 145 }}>ពិធីបុណ្យ</th>
                        <th style={{ width: 175 }}>វេន / ក្រុម</th>
                        <th>ឈ្មោះសប្បុរសជន ឬ បរិយាយ</th>
                        <th style={{ width: 150, textAlign: 'right' }}>បច្ច័យ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedCeremonyRecords.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="oa-ak-empty-td">
                            មិនមានឈ្មោះសប្បុរសជន ឬទិន្នន័យត្រូវនឹងការស្វែងរកនេះទេ។
                          </td>
                        </tr>
                      ) : (
                        displayedCeremonyRecords
                          .slice(0, ceremonyVisibleLimit)
                          .map((r, idx) => (
                            <tr key={r.id || idx}>
                              <td className="oa-td-center oa-td-muted">{toKhmerDigits(idx + 1)}</td>
                              <td>
                                <span className="oa-ak-cer-pill">
                                  {r.ceremonyIcon} {r.ceremonyLabel}
                                </span>
                              </td>
                              <td className="oa-td-muted">{r.groupLabel}</td>
                              <td className="oa-td-bold">
                                <div>{r.name}</div>
                                {r.note && r.note !== r.name && (
                                  <div className="oa-td-sub-note">{r.note}</div>
                                )}
                              </td>
                              <td
                                className={`oa-td-right ${
                                  r.entryType === 'expense' ? 'oa-td-exp' : 'oa-td-inc'
                                }`}
                              >
                                <MoneyStack riel={r.riel} usd={r.usd} />
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                    {displayedCeremonyRecords.length > 0 && (
                      <tfoot>
                        <tr className="oa-ak-tfoot-row">
                          <td colSpan={4} className="oa-td-bold">
                            សរុបបច្ច័យ ({toKhmerDigits(displayedCeremonyRecords.length)} នាក់/ខ្ទង់)
                          </td>
                          <td className="oa-td-right oa-td-inc">
                            <MoneyStack
                              riel={filteredCeremonyTotals.riel}
                              usd={filteredCeremonyTotals.usd}
                            />
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>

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
      {/* BRANCH 3: 5-BOX MOUNTAIN EXPENSE CATEGORIES & RESPONSIBLE PERSONS  */}
      {/* ================================================================== */}
      {sectionMode === 'persons' && (
        <>
          {/* 5-BOX MOUNTAIN / GRAPH DUAL-MODE STAGE */}
          <div className="oa-mtn-stage">
            <div className="oa-mtn-stage-head">
              <div>
                <strong>
                  {expenseStageMode === 'mountain'
                    ? `🏔️ រចនាសម្ព័ន្ធចំណាយទាំង ៥ ប្រភេទ (${summary.periodLabel})`
                    : `📈 ក្រាហ្វវិភាគចំណាយទាំង ៥ ប្រភេទ (${summary.periodLabel})`}
                </strong>
                <span className="oa-ak-table-hint">
                  {expenseStageMode === 'mountain'
                    ? 'ចំណាយសរុបបំបែកជា ៥ ប្រភេទ — ចុចលើប្រអប់ណាមួយដើម្បីមើលតារាង ឬចុច «ចំណាយសរុប» ដើម្បីមើលទាំងអស់'
                    : 'ចុចលើប្រអប់ណាមួយក្នុងចំណោម ៦ ខាងឆ្វេង ដើម្បីប្ដូរក្រាហ្វ និងតារាងលម្អិតភ្លាមៗ'}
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
          </div>

          {/* TABLE CARD SYNCED TO THE SELECTED MOUNTAIN BOX */}
          <div className="oa-ak-table-card">
            <div className="oa-ak-table-card-head">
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

            {/* VIEW A: ITEMIZED EXPENSE TABLE FOR SELECTED MOUNTAIN BOX */}
            {personsSubView === 'categories' && (
              <div className="oa-ak-table-scroll">
                <table className="oa-ak-table">
                  <thead>
                    <tr>
                      <th style={{ width: 50, textAlign: 'center' }}>ល.រ</th>
                      {isMultiMonth && <th style={{ width: 92, textAlign: 'center' }}>ខែ</th>}
                      <th style={{ width: 118, textAlign: 'center' }}>ថ្ងៃខែ / បុង</th>
                      <th>បរិយាយចំណាយ</th>
                      <th style={{ width: 135 }}>អ្នកទទួលបន្ទុក</th>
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
                            <td className="oa-td-center oa-td-muted">ខែ{item.shortMonth}</td>
                          )}
                          <td className="oa-td-center">
                            <div className="oa-td-muted">{item.date || '—'}</div>
                            {item.voucherNo && (
                              <div className="oa-td-voucher oa-td-mini-sub">
                                បុង #{formatVoucherNo(item.voucherNo)}
                              </div>
                            )}
                          </td>
                          <td className="oa-td-desc">
                            <div>{item.cleanDesc || '—'}</div>
                            {personCatFilter === 'all' && (
                              <span className="oa-ak-cat-inline">
                                {item.categoryIcon} {item.categoryShort}
                              </span>
                            )}
                          </td>
                          <td>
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
                      <tr className="oa-ak-tfoot-row">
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
                    </tfoot>
                  )}
                </table>
              </div>
            )}

            {/* VIEW B: EXPANDABLE RESPONSIBLE PERSONS LIST */}
            {personsSubView === 'persons' && (
              <div className="oa-ak-table-scroll">
                <table className="oa-ak-table">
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
              </div>
            )}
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

        <div>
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
      </div>
    </section>
  );
}
