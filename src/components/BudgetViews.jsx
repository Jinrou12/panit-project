import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  FileSpreadsheet,
  FileText,
  Landmark,
  Pencil,
  PlusCircle,
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';
import QuickCaptureModal from './QuickCaptureModal';
import RoyalPopoverSelect from './RoyalPopoverSelect';
import KhmerRichTextarea from './KhmerRichTextarea';
import YearComparisonBar from './YearComparisonBar';
import MobileBottomSheetEditor, {
  MobileSheetMoneyInput,
  MobileSheetSegment,
  MobileSheetTextInput
} from './MobileBottomSheetEditor';
import InlinePaperCell, {
  formatLiveCurrencyTextCommas,
  InlineCommaInput,
  InlinePaperRichBlock,
  parseLiveCommaNumber
} from './InlinePaperCell';
import {
  formatBudgetRequestAmount,
  formatKhmerMonthTitle,
  formatRiel,
  formatRielWord,
  formatUsd,
  formatUsdExcel,
  formatVoucherNo,
  parseAmountTextToValues,
  parseKhmerWordsToAmounts,
  toKhmerDigits
} from '../utils/khmerUtils';
import {
  addMonthToYearIncomeExpense,
  buildAnnualBudgetComparisonCatalog,
  buildAnnualBudgetComparisonData,
  buildAnnualRowsFromMonths,
  computeMonthlyCumulativeTotals,
  getDefaultComparisonYearPair,
  getMissingMonthsForYear,
  orderMonthlyEntriesIncomeFirst,
  sortMonthKeysChronologically
} from '../utils/yearDataManager';
import {
  getEndOfMonthKhmerDates,
  getMonthIndexFromKey,
  getTodayDDMMYYYY
} from '../utils/khmerCalendar';
import { registerInlineEditFlusher } from '../utils/inlineEditGuard';

/**
 * Smart fixed-amount rules for occasional recurring pagoda entries:
 * Typing any matching keyword auto-fills the standard Riel amount when empty/0.
 */
const AUTO_FIXED_AMOUNT_RULES = [
  { keyword: 'បុណ្យសព', amountRiel: 100000 }
];

function findAutoFixedAmountRiel(desc = '') {
  const text = String(desc || '');
  const match = AUTO_FIXED_AMOUNT_RULES.find((r) => text.includes(r.keyword));
  return match ? match.amountRiel : 0;
}

/** Small focused text input used inside Full-Row Inline Editing */
function InlineTextInput({
  value,
  onChange,
  align = 'left',
  placeholder = '',
  autoFocus = false,
  onKeyDown,
  style = {}
}) {
  const ref = useRef(null);
  useEffect(() => {
    if (autoFocus && ref.current) {
      ref.current.focus();
      ref.current.select();
    }
  }, [autoFocus]);

  return (
    <input
      ref={ref}
      type="text"
      className="oa-inline-paper-input oa-no-print"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      style={{ textAlign: align, ...style }}
    />
  );
}

/**
 * Wat Khemavan (Boeng Snay) Budget Section
 * Sub-Tab 1: [ 📒 ចំណូល-ចំណាយ ] — Paper-First Full-Row Inline Editing (Excel/Word Style)
 *   - 'monthly_ledger' -> A4 Landscape (1123x794) matching Excel 'ខែមករា..ខែតុលា'
 *   - 'eom_bank'       -> A4 Portrait (794x1123) matching Excel 'ថវិកាដំណាច់ខែ...'
 *   - 'annual_2026'    -> A4 Landscape (1123x794) matching Excel 'ប្រចាំឆ្នាំ២០២៦'
 * Sub-Tab 2: [ 📝 ស្នើសុំថវិកា ]
 *   - A4 Portrait (794x1123) matching លិខិតស្នើសុំថវិកាដំណាច់ខែ_ធ្នូ.docx (3-step stepped signatures)
 */
function formatSignedRielCompact(val) {
  const n = Math.round(Number(val) || 0);
  if (n === 0) return '0\u00A0៛';
  return `${n > 0 ? '+' : '-'}${Math.abs(n).toLocaleString('en-US')}\u00A0៛`;
}

function formatSignedUsdCompact(val) {
  const n = Number((Number(val) || 0).toFixed(2));
  if (n === 0) return '$0';
  const abs = Math.abs(n);
  const absStr = Number.isInteger(abs)
    ? abs.toLocaleString('en-US')
    : abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n > 0 ? '+' : '-'}$${absStr}`;
}

export default function BudgetViews({
  activeSubTab,
  appState,
  yearsArchive = null,
  mutateAppState,
  isMobile = false,
  showQuickCapture = false,
  onCloseQuickCapture,
  mobileCenterActionRef = null
}) {
  const { incomeExpense, budgetRequest, isHistoricalLocked } = appState;
  const activeYear = String(appState.activeYear || '2026');
  const activeYearKh = toKhmerDigits(activeYear);
  const monthsData = incomeExpense.monthsData || {};
  const monthKeys = sortMonthKeysChronologically(monthsData);
  const activeMonthKey = monthsData[incomeExpense.activeMonthKey]
    ? incomeExpense.activeMonthKey
    : monthKeys[0];
  const currentMonth = monthsData[activeMonthKey] || {
    openingRiel: 0,
    openingUsd: 0,
    entries: [],
    withdrawItems: []
  };

  const annualRows =
    activeYear === '2025' &&
      Array.isArray(incomeExpense.annualRows) &&
      incomeExpense.annualRows.length > 0
      ? incomeExpense.annualRows
      : buildAnnualRowsFromMonths(monthsData, activeYear);

  const missingMonths = getMissingMonthsForYear(monthsData, activeYear);

  /**
   * Full-Row Inline Edit State:
   * null OR { kind: 'opening' | 'voucher' | 'eom_deposit' | 'withdraw', id: string, focusField: string, draft: object }
   */
  const [editingRow, setEditingRowState] = useState(null);
  const editingRowRef = useRef(null);
  const commitEditingRowRef = useRef(null);
  // Mobile (/m): Structured non-paper Form Editor for ស្នើសុំថវិកា & ដំណាច់ឆ្នាំ (opened from Writing Hand FAB)
  const [mobileLetterForm, setMobileLetterForm] = useState(null);
  const openBudgetReqFormRef = useRef(null);

  const setEditingRow = (nextOrUpdater) => {
    if (typeof nextOrUpdater === 'function') {
      const nextVal = nextOrUpdater(editingRowRef.current);
      editingRowRef.current = nextVal;
      setEditingRowState(nextVal);
    } else {
      editingRowRef.current = nextOrUpdater;
      setEditingRowState(nextOrUpdater);
    }
  };

  useEffect(() => {
    const unregister = registerInlineEditFlusher(() => {
      if (!editingRowRef.current || !commitEditingRowRef.current) return false;
      return Boolean(commitEditingRowRef.current(editingRowRef.current));
    });
    return () => {
      unregister();
      if (editingRowRef.current && commitEditingRowRef.current) {
        commitEditingRowRef.current(editingRowRef.current);
      }
    };
  }, []);

  /**
   * Live 2-way real-time preview while typing Budget Request amountNumbers <-> amountWords
   * (zero Undo stack pollution until commit on Enter / Blur).
   */
  const [liveAmountPreview, setLiveAmountPreview] = useState(null);

  const annualOpeningRiel =
    incomeExpense.annualOpeningRiel !== undefined
      ? Number(incomeExpense.annualOpeningRiel) || 0
      : Number((monthsData[monthKeys[0]] || {}).openingRiel) || 0;
  const annualOpeningUsd =
    incomeExpense.annualOpeningUsd !== undefined
      ? Number(incomeExpense.annualOpeningUsd) || 0
      : Number((monthsData[monthKeys[0]] || {}).openingUsd) || 0;

  const [annualComparePair, setAnnualComparePair] = useState(null);
  const [annualCompareLayout, setAnnualCompareLayout] = useState('summary');

  useEffect(() => {
    setAnnualComparePair(null);
  }, [activeYear]);

  const rawSubMode = incomeExpense.viewSubMode || 'monthly_ledger';
  const viewSubMode =
    rawSubMode === 'monthly_ledger' ||
    rawSubMode === 'eom_bank' ||
    rawSubMode === 'annual_2026' ||
    rawSubMode === 'annual_comparison' ||
    rawSubMode === 'budget_request'
      ? rawSubMode
      : 'monthly_ledger';
  const isAnnualScope = viewSubMode === 'annual_2026' || viewSubMode === 'annual_comparison';

  useEffect(() => {
    setLiveAmountPreview(null);
  }, [activeMonthKey, activeYear, viewSubMode]);

  // Compute running balance & monthly totals
  let runningRiel = Number(currentMonth.openingRiel) || 0;
  let runningUsd = Number(currentMonth.openingUsd) || 0;

  const entriesWithRunning = (currentMonth.entries || []).map((item) => {
    const incR = Number(item.incomeRiel) || 0;
    const incU = Number(item.incomeUsd) || 0;
    const expR = Number(item.expenseRiel) || 0;
    const expU = Number(item.expenseUsd) || 0;
    runningRiel = runningRiel + incR - expR;
    runningUsd = Number((runningUsd + incU - expU).toFixed(2));
    return { ...item, runningRiel, runningUsd };
  });

  const monthTotals = (currentMonth.entries || []).reduce(
    (acc, item) => {
      acc.incomeRiel += Number(item.incomeRiel) || 0;
      acc.incomeUsd += Number(item.incomeUsd) || 0;
      acc.expenseRiel += Number(item.expenseRiel) || 0;
      acc.expenseUsd += Number(item.expenseUsd) || 0;
      return acc;
    },
    { incomeRiel: 0, incomeUsd: 0, expenseRiel: 0, expenseUsd: 0 }
  );

  const monthNetRiel = monthTotals.incomeRiel - monthTotals.expenseRiel;
  const monthNetUsd = Number((monthTotals.incomeUsd - monthTotals.expenseUsd).toFixed(2));
  const ytdStats = computeMonthlyCumulativeTotals(monthsData, activeMonthKey);
  const monthFullTitle = formatKhmerMonthTitle(activeMonthKey, activeYearKh);

  const activeMonthIdx =
    Number(currentMonth.monthIndex) || getMonthIndexFromKey(activeMonthKey) || 1;
  const autoMonthDates = getEndOfMonthKhmerDates(Number(activeYear) || 2026, activeMonthIdx);
  const activeOpeningDate = currentMonth.openingDate || autoMonthDates.openingDate;
  const activeLunarDate = currentMonth.lunarDate || autoMonthDates.lunarDate;
  const activeSolarDate = currentMonth.solarDate || autoMonthDates.solarDate;

  // Annual sheet auto end-of-month/year dates (uses latest month in active year)
  const resolvedAnnualMonthIdx =
    monthKeys.length > 0
      ? monthKeys.reduce((maxIdx, k) => {
          const idx = Number(monthsData[k]?.monthIndex) || getMonthIndexFromKey(k) || 0;
          return idx > maxIdx ? idx : maxIdx;
        }, 1)
      : 12;
  const autoAnnualDates = getEndOfMonthKhmerDates(
    Number(activeYear) || 2026,
    resolvedAnnualMonthIdx
  );
  const annualLunarDate = incomeExpense.annualLunarDate || autoAnnualDates.lunarDate;
  const annualSolarDate = incomeExpense.annualSolarDate || autoAnnualDates.solarDate;

  const reporterFullName = incomeExpense.preparedBy || 'ភិក្ខុ យូ ផានិត';
  const reporterShortName = reporterFullName.replace(/^ភិក្ខុ\s+/, '');

  const hasCustomBankDeposit = Boolean(currentMonth.customBankDeposit);
  const eomDepositRiel = hasCustomBankDeposit
    ? Number(currentMonth.bankDepositRiel) || 0
    : monthTotals.incomeRiel;
  const eomDepositUsd = hasCustomBankDeposit
    ? Number(currentMonth.bankDepositUsd) || 0
    : monthTotals.incomeUsd;
  const showReporterSignature = currentMonth.showReporterSignature !== false;

  const withdrawList = currentMonth.withdrawItems || [];
  const totalBankWithdrawRiel = withdrawList.reduce((s, x) => s + (Number(x.amountRiel) || 0), 0);
  const totalBankWithdrawUsd = Number(
    withdrawList.reduce((s, x) => s + (Number(x.amountUsd) || 0), 0).toFixed(2)
  );
  const committeeReceiveRiel = withdrawList.reduce((s, x) => {
    if (!x.alreadyPaid) return s + (Number(x.amountRiel) || 0);
    return s + (Number(x.remainingRiel) || 0);
  }, 0);
  const committeeReceiveUsd = Number(
    withdrawList
      .reduce((s, x) => {
        if (!x.alreadyPaid) return s + (Number(x.amountUsd) || 0);
        return s + (Number(x.remainingUsd) || 0);
      }, 0)
      .toFixed(2)
  );

  // ==========================================================================
  // 3-Paper Bidirectional Sync Helpers (បញ្ជីខែ <-> ដំណាច់ខែ -> លិខិតស្នើសុំថវិកា)
  // ==========================================================================
  const getNextVoucherNo = (entries, type) => {
    let maxNo = 0;
    (entries || []).forEach((item) => {
      if (!String(item.voucherNo || '').trim()) return;
      const itemIsExp =
        item.type === 'expense' ||
        (!Number(item.incomeRiel) &&
          !Number(item.incomeUsd) &&
          (Number(item.expenseRiel) > 0 || Number(item.expenseUsd) > 0));
      if ((type === 'expense' && itemIsExp) || (type === 'income' && !itemIsExp)) {
        const parsed = parseInt(String(item.voucherNo || '').replace(/\D/g, ''), 10);
        if (Number.isFinite(parsed) && parsed > maxNo) maxNo = parsed;
      }
    });
    return maxNo > 0 ? String(maxNo + 1) : '1';
  };

  const syncMonthBudgetRequestFromEntries = (monthObj) => {
    if (!monthObj) return;
    const entries = monthObj.entries || [];
    const totExpR = entries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
    const totExpU = Number(
      entries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0).toFixed(2)
    );
    const formatted = formatBudgetRequestAmount(totExpR, totExpU);
    if (!monthObj.budgetRequest) monthObj.budgetRequest = {};
    monthObj.budgetRequest.customAmount = false;
    monthObj.budgetRequest.amountNumbers = formatted.amountNumbers;
    monthObj.budgetRequest.amountWords = formatted.amountWords;
  };

  const syncVoucherExpenseToWithdrawItems = (monthObj, item, prevSnapshot = null) => {
    if (!monthObj || !item) return;
    if (!Array.isArray(monthObj.withdrawItems)) monthObj.withdrawItems = [];

    const expR = Number(item.expenseRiel) || 0;
    const expU = Number(item.expenseUsd) || 0;
    const hasExp = expR > 0 || expU > 0;
    const nextDesc = String(item.description || '').trim();
    const prevDesc = String(prevSnapshot?.description || '').trim();
    const prevExpR = Number(prevSnapshot?.expenseRiel) || 0;
    const prevExpU = Number(prevSnapshot?.expenseUsd) || 0;

    // Locate linked or matching withdraw row (never duplicates recurring defaults)
    let matchIdx = monthObj.withdrawItems.findIndex((w) => w.linkedVoucherId === item.id);
    if (matchIdx === -1 && prevDesc) {
      matchIdx = monthObj.withdrawItems.findIndex(
        (w) =>
          !w.linkedVoucherId &&
          String(w.description || '').trim() === prevDesc &&
          Number(w.amountRiel || 0) === prevExpR &&
          Number(w.amountUsd || 0) === prevExpU
      );
    }
    if (matchIdx === -1 && (nextDesc || prevDesc)) {
      const targetDesc = nextDesc || prevDesc;
      matchIdx = monthObj.withdrawItems.findIndex(
        (w) =>
          !w.linkedVoucherId &&
          String(w.description || '').trim() === targetDesc &&
          (w.isRecurringDefault || (!Number(w.amountRiel) && !Number(w.amountUsd)))
      );
    }

    if (hasExp) {
      if (matchIdx !== -1) {
        const w = monthObj.withdrawItems[matchIdx];
        w.linkedVoucherId = item.id;
        w.description = nextDesc;
        w.amountRiel = expR;
        w.amountUsd = expU;
        w.isRecurringDefault = false;
      } else {
        monthObj.withdrawItems.push({
          id: `eom-sync-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          linkedVoucherId: item.id,
          description: nextDesc,
          amountRiel: expR,
          amountUsd: expU,
          note: '',
          alreadyPaid: false,
          remainingRiel: 0
        });
      }
    } else if (matchIdx !== -1) {
      const w = monthObj.withdrawItems[matchIdx];
      if (String(w.id || '').startsWith('rec-eom-')) {
        w.amountRiel = 0;
        w.amountUsd = 0;
        w.isRecurringDefault = true;
      } else if (w.linkedVoucherId === item.id || (prevExpR > 0 || prevExpU > 0)) {
        monthObj.withdrawItems.splice(matchIdx, 1);
      }
    }
  };

  const syncWithdrawItemToVoucherEntries = (monthObj, wItem, prevSnapshot = null) => {
    if (!monthObj || !wItem) return;
    if (!Array.isArray(monthObj.entries)) monthObj.entries = [];

    const amtR = Number(wItem.amountRiel) || 0;
    const amtU = Number(wItem.amountUsd) || 0;
    const hasAmt = amtR > 0 || amtU > 0;
    const nextDesc = String(wItem.description || '').trim();
    const prevDesc = String(prevSnapshot?.description || '').trim();
    const prevAmtR = Number(prevSnapshot?.amountRiel) || 0;
    const prevAmtU = Number(prevSnapshot?.amountUsd) || 0;

    // 1. Find linked voucher entry
    let matchIdx = wItem.linkedVoucherId
      ? monthObj.entries.findIndex((e) => e.id === wItem.linkedVoucherId)
      : -1;
    // 2. Fallback: exact match by previous description + previous expense amount
    if (matchIdx === -1 && prevDesc) {
      matchIdx = monthObj.entries.findIndex(
        (e) =>
          e.type === 'expense' &&
          String(e.description || '').trim() === prevDesc &&
          Number(e.expenseRiel || 0) === prevAmtR &&
          Number(e.expenseUsd || 0) === prevAmtU
      );
    }
    // 3. Fallback: untouched recurring / 0-amount expense entry with same description
    if (matchIdx === -1 && (nextDesc || prevDesc)) {
      const targetDesc = nextDesc || prevDesc;
      matchIdx = monthObj.entries.findIndex(
        (e) =>
          e.type === 'expense' &&
          String(e.description || '').trim() === targetDesc &&
          (e.isRecurringDefault || (!Number(e.expenseRiel) && !Number(e.expenseUsd)))
      );
    }

    if (hasAmt) {
      if (matchIdx !== -1) {
        const e = monthObj.entries[matchIdx];
        e.description = nextDesc;
        e.type = 'expense';
        e.incomeRiel = 0;
        e.incomeUsd = 0;
        e.expenseRiel = amtR;
        e.expenseUsd = amtU;
        e.isRecurringDefault = false;
        wItem.linkedVoucherId = e.id;
      } else {
        const newEntryId = `v-eom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        monthObj.entries.push({
          id: newEntryId,
          voucherNo: getNextVoucherNo(monthObj.entries, 'expense'),
          date: autoMonthDates.closingDate || getTodayDDMMYYYY(),
          description: nextDesc,
          type: 'expense',
          incomeRiel: 0,
          incomeUsd: 0,
          expenseRiel: amtR,
          expenseUsd: amtU
        });
        wItem.linkedVoucherId = newEntryId;
      }
    } else if (matchIdx !== -1) {
      const e = monthObj.entries[matchIdx];
      if (String(e.id || '').startsWith('rec-exp-')) {
        e.expenseRiel = 0;
        e.expenseUsd = 0;
        e.isRecurringDefault = true;
      } else if (wItem.linkedVoucherId === e.id || (prevAmtR > 0 || prevAmtU > 0)) {
        monthObj.entries.splice(matchIdx, 1);
      }
    }
    monthObj.entries = orderMonthlyEntriesIncomeFirst(monthObj.entries);
  };

  // ==========================================================================
  // Full-Row Edit Helpers (Rule 7: Single State Mutator via mutateAppState)
  // ==========================================================================
  const commitEditingRow = (rowState = editingRowRef.current) => {
    const target = rowState || editingRowRef.current;
    if (!target || editingRowRef.current !== target) {
      if (!editingRowRef.current) setEditingRowState(null);
      return false;
    }
    editingRowRef.current = null;
    if (isHistoricalLocked) {
      setEditingRowState(null);
      return false;
    }

    const { kind, id, draft } = target;

    if (kind === 'opening') {
      const openR = parseLiveCommaNumber(draft.openingRiel, false);
      const openU = parseLiveCommaNumber(draft.openingUsd, true);
      mutateAppState((d) => {
        const m = d.incomeExpense.monthsData[activeMonthKey];
        if (!m) return;
        m.openingDate = draft.openingDate.trim() || autoMonthDates.openingDate;
        m.openingRiel = openR;
        m.openingUsd = openU;
      });
    } else if (kind === 'voucher') {
      const incR = parseLiveCommaNumber(draft.incomeRiel, false);
      const incU = parseLiveCommaNumber(draft.incomeUsd, true);
      const expR = parseLiveCommaNumber(draft.expenseRiel, false);
      const expU = parseLiveCommaNumber(draft.expenseUsd, true);
      const resolvedType =
        incR > 0 || incU > 0
          ? 'income'
          : expR > 0 || expU > 0
            ? 'expense'
            : draft.type || '';
      const cleanDesc = draft.description.trim();

      if (target.isNew && !cleanDesc && !incR && !incU && !expR && !expU) {
        setEditingRowState(null);
        return false;
      }

      mutateAppState((d) => {
        const m = d.incomeExpense.monthsData[activeMonthKey];
        if (!m) return;
        if (!Array.isArray(m.entries)) m.entries = [];
        let item = m.entries.find((x) => x.id === id);
        if (!item && target.isNew) {
          item = {
            id,
            voucherNo: '',
            date: draft.date.trim() || getTodayDDMMYYYY(),
            description: '',
            type: '',
            incomeRiel: 0,
            incomeUsd: 0,
            expenseRiel: 0,
            expenseUsd: 0
          };
          m.entries.push(item);
        }
        if (!item) return;
        const prevSnapshot = target.isNew
          ? null
          : {
              description: item.description,
              expenseRiel: item.expenseRiel,
              expenseUsd: item.expenseUsd
            };
        let finalVoucherNo = draft.voucherNo.trim();
        if (!finalVoucherNo && (incR > 0 || incU > 0 || expR > 0 || expU > 0)) {
          const otherEntries = m.entries.filter((x) => x.id !== id);
          finalVoucherNo = getNextVoucherNo(otherEntries, resolvedType || 'expense');
        }
        item.voucherNo = finalVoucherNo;
        item.date = draft.date.trim() || getTodayDDMMYYYY();
        item.description = cleanDesc;
        item.type = resolvedType;
        item.incomeRiel = incR;
        item.incomeUsd = incU;
        item.expenseRiel = expR;
        item.expenseUsd = expU;
        if (incR > 0 || incU > 0 || expR > 0 || expU > 0) {
          item.isRecurringDefault = false;
        }

        // Keep all income rows (black voucher numbers) grouped together at the top before red expenses
        m.entries = orderMonthlyEntriesIncomeFirst(m.entries);

        // Auto-sync monthly ledger expense to BOTH ដំណាច់ខែ and លិខិតស្នើសុំថវិកា
        syncVoucherExpenseToWithdrawItems(m, item, prevSnapshot);
        syncMonthBudgetRequestFromEntries(m);
      });
    } else if (kind === 'eom_deposit') {
      const depR = parseLiveCommaNumber(draft.bankDepositRiel, false);
      const depU = parseLiveCommaNumber(draft.bankDepositUsd, true);
      mutateAppState((d) => {
        const m = d.incomeExpense.monthsData[activeMonthKey];
        if (!m) return;
        m.customBankDeposit = true;
        m.bankDepositRiel = depR;
        m.bankDepositUsd = depU;
      });
    } else if (kind === 'withdraw') {
      const amtR = parseLiveCommaNumber(draft.amountRiel, false);
      const amtU = parseLiveCommaNumber(draft.amountUsd, true);
      const remR = draft.statusMode === 'partial' ? parseLiveCommaNumber(draft.remainingRiel, false) : 0;
      const isPaid = draft.statusMode === 'paid' || draft.statusMode === 'partial';
      const cleanDesc = draft.description.trim();

      if (target.isNew && !cleanDesc && !amtR && !amtU) {
        setEditingRowState(null);
        return false;
      }

      mutateAppState((d) => {
        const m = d.incomeExpense.monthsData[activeMonthKey];
        if (!m) return;
        if (!Array.isArray(m.withdrawItems)) m.withdrawItems = [];
        let item = m.withdrawItems.find((x) => x.id === id);
        if (!item && target.isNew) {
          item = {
            id,
            description: '',
            amountRiel: 0,
            amountUsd: 0,
            note: '',
            alreadyPaid: false,
            remainingRiel: 0
          };
          m.withdrawItems.push(item);
        }
        if (!item) return;
        const prevSnapshot = target.isNew
          ? null
          : {
              description: item.description,
              amountRiel: item.amountRiel,
              amountUsd: item.amountUsd
            };
        item.description = cleanDesc;
        item.amountRiel = amtR;
        item.amountUsd = amtU;
        item.alreadyPaid = isPaid;
        item.remainingRiel = remR;
        item.note = draft.note.trim();
        if (amtR > 0 || amtU > 0) {
          item.isRecurringDefault = false;
        }

        // Reverse auto-sync: ដំណាច់ខែ -> បញ្ជីខែ + លិខិតស្នើសុំថវិកា
        syncWithdrawItemToVoucherEntries(m, item, prevSnapshot);
        syncMonthBudgetRequestFromEntries(m);
      });
    }

    setEditingRowState(null);
    return true;
  };
  commitEditingRowRef.current = commitEditingRow;

  const cancelEditingRow = () => {
    setEditingRow(null);
  };

  const updateRowDraft = (patch) => {
    setEditingRow((prev) => (prev ? { ...prev, draft: { ...prev.draft, ...patch } } : prev));
  };

  /**
   * Update a voucher inline-edit row and auto-assign the next sequential Income (black)
   * or Expense (red) voucher number whenever the user enters an amount (unless manually overridden).
   */
  const updateVoucherDraftSmart = (patch) => {
    setEditingRow((prev) => {
      if (!prev || prev.kind !== 'voucher') return prev;
      const nextDraft = { ...prev.draft, ...patch };
      if (!nextDraft.voucherNoManual) {
        const incR = parseLiveCommaNumber(nextDraft.incomeRiel, false);
        const incU = parseLiveCommaNumber(nextDraft.incomeUsd, true);
        const expR = parseLiveCommaNumber(nextDraft.expenseRiel, false);
        const expU = parseLiveCommaNumber(nextDraft.expenseUsd, true);
        const inferredType =
          incR > 0 || incU > 0 ? 'income' : expR > 0 || expU > 0 ? 'expense' : '';
        nextDraft.type = inferredType || patch.type || (isMobile ? prev.draft.type : '') || '';
        if (inferredType) {
          const otherEntries = (currentMonth.entries || []).filter((e) => e.id !== prev.id);
          nextDraft.voucherNo = getNextVoucherNo(otherEntries, inferredType);
        } else {
          nextDraft.voucherNo = '';
        }
      }
      return { ...prev, draft: nextDraft };
    });
  };

  const handleRowKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitEditingRow();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditingRow();
    }
  };

  const startOpeningRowEdit = (focusField = 'openingRiel') => {
    if (isHistoricalLocked) return;
    if (editingRow) commitEditingRow(editingRow);
    setEditingRow({
      kind: 'opening',
      id: 'opening',
      focusField,
      draft: {
        openingDate: activeOpeningDate,
        openingRiel: currentMonth.openingRiel ? String(currentMonth.openingRiel) : '',
        openingUsd: currentMonth.openingUsd ? String(currentMonth.openingUsd) : ''
      }
    });
  };

  const startVoucherRowEdit = (item, focusField = 'description') => {
    if (isHistoricalLocked) return;
    if (editingRow && editingRow.kind === 'voucher' && editingRow.id === item.id) return;
    if (editingRow) commitEditingRow(editingRow);
    setEditingRow({
      kind: 'voucher',
      id: item.id,
      focusField,
      draft: {
        voucherNo: item.voucherNo || '',
        voucherNoManual: Boolean(String(item.voucherNo || '').trim()),
        date: item.date || getTodayDDMMYYYY(),
        description: item.description || '',
        type: item.type || '',
        incomeRiel: item.incomeRiel ? String(item.incomeRiel) : '',
        incomeUsd: item.incomeUsd ? String(item.incomeUsd) : '',
        expenseRiel: item.expenseRiel ? String(item.expenseRiel) : '',
        expenseUsd: item.expenseUsd ? String(item.expenseUsd) : ''
      }
    });
  };

  const startEomDepositRowEdit = (focusField = 'bankDepositRiel') => {
    if (isHistoricalLocked) return;
    if (editingRow && editingRow.kind === 'eom_deposit') return;
    if (editingRow) commitEditingRow(editingRow);
    setEditingRow({
      kind: 'eom_deposit',
      id: 'eom_deposit',
      focusField,
      draft: {
        bankDepositRiel: eomDepositRiel ? String(eomDepositRiel) : '',
        bankDepositUsd: eomDepositUsd ? String(eomDepositUsd) : ''
      }
    });
  };

  const startWithdrawRowEdit = (w, focusField = 'description') => {
    if (isHistoricalLocked) return;
    if (editingRow && editingRow.kind === 'withdraw' && editingRow.id === w.id) return;
    if (editingRow) commitEditingRow(editingRow);
    const statusMode = !w.alreadyPaid
      ? 'unpaid'
      : Number(w.remainingRiel) > 0
        ? 'partial'
        : 'paid';
    setEditingRow({
      kind: 'withdraw',
      id: w.id,
      focusField,
      draft: {
        description: w.description || '',
        amountRiel: w.amountRiel ? String(w.amountRiel) : '',
        amountUsd: w.amountUsd ? String(w.amountUsd) : '',
        statusMode,
        remainingRiel: w.remainingRiel ? String(w.remainingRiel) : '',
        note: w.note || ''
      }
    });
  };

  const getCellTriggerProps = (openFn) => {
    if (isHistoricalLocked) return {};
    return isMobile
      ? {
          onClick: (e) => {
            e.stopPropagation();
            openFn();
          }
        }
      : {
          onDoubleClick: (e) => {
            e.stopPropagation();
            openFn();
          }
        };
  };

  // ==========================================================================
  // Add / Delete Row & Month Mutators
  // ==========================================================================
  const handleAddNextMonth = () => {
    if (isHistoricalLocked || missingMonths.length === 0) return;
    if (editingRow) commitEditingRow(editingRow);
    const targetIdx = missingMonths[0].monthIndex;
    mutateAppState((d) => {
      addMonthToYearIncomeExpense(d.incomeExpense, activeYear, targetIdx);
    });
  };

  const handleQuickAddVoucher = () => {
    if (isHistoricalLocked) return;
    if (editingRow) commitEditingRow(editingRow);
    const newId = `v-${Date.now()}`;
    const todayStr = getTodayDDMMYYYY();

    // Mobile (/m): Open clean Bottom Sheet without pushing an empty ghost row until Save
    if (isMobile) {
      setEditingRow({
        kind: 'voucher',
        id: newId,
        isNew: true,
        focusField: 'description',
        draft: {
          voucherNo: '',
          voucherNoManual: false,
          date: todayStr,
          description: '',
          type: 'expense',
          incomeRiel: '',
          incomeUsd: '',
          expenseRiel: '',
          expenseUsd: ''
        }
      });
      return;
    }

    const newEntry = {
      id: newId,
      voucherNo: '',
      date: todayStr,
      description: '',
      type: '',
      incomeRiel: 0,
      incomeUsd: 0,
      expenseRiel: 0,
      expenseUsd: 0
    };
    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      if (!m.entries) m.entries = [];
      m.entries.push(newEntry);
    });
    // Immediately open the new blank row for editing focused on description
    setEditingRow({
      kind: 'voucher',
      id: newId,
      focusField: 'description',
      draft: {
        voucherNo: '',
        voucherNoManual: false,
        date: todayStr,
        description: '',
        type: '',
        incomeRiel: '',
        incomeUsd: '',
        expenseRiel: '',
        expenseUsd: ''
      }
    });
  };

  const handleDeleteVoucher = (id) => {
    if (isHistoricalLocked) return;
    if (editingRow?.kind === 'voucher' && editingRow.id === id) setEditingRow(null);
    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      if (!m) return;
      const deleted = (m.entries || []).find((x) => x.id === id);
      m.entries = (m.entries || []).filter((x) => x.id !== id);

      if (deleted && ((Number(deleted.expenseRiel) || 0) > 0 || (Number(deleted.expenseUsd) || 0) > 0)) {
        const delDesc = String(deleted.description || '').trim();
        const delR = Number(deleted.expenseRiel) || 0;
        const delU = Number(deleted.expenseUsd) || 0;
        let wIdx = (m.withdrawItems || []).findIndex((w) => w.linkedVoucherId === id);
        if (wIdx === -1) {
          wIdx = (m.withdrawItems || []).findIndex(
            (w) =>
              String(w.description || '').trim() === delDesc &&
              Number(w.amountRiel || 0) === delR &&
              Number(w.amountUsd || 0) === delU
          );
        }
        if (wIdx !== -1) {
          const w = m.withdrawItems[wIdx];
          if (String(w.id || '').startsWith('rec-eom-')) {
            w.amountRiel = 0;
            w.amountUsd = 0;
            w.isRecurringDefault = true;
          } else {
            m.withdrawItems.splice(wIdx, 1);
          }
        }
      }

      syncMonthBudgetRequestFromEntries(m);
    });
  };

  const handleQuickAddWithdraw = () => {
    if (isHistoricalLocked) return;
    if (editingRow) commitEditingRow(editingRow);
    const newId = `eom-${Date.now()}`;

    // Mobile (/m): Open clean Bottom Sheet without pushing an empty ghost row until Save
    if (isMobile) {
      setEditingRow({
        kind: 'withdraw',
        id: newId,
        isNew: true,
        focusField: 'description',
        draft: {
          description: '',
          amountRiel: '',
          amountUsd: '',
          statusMode: 'unpaid',
          remainingRiel: '',
          note: ''
        }
      });
      return;
    }

    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      if (!m.withdrawItems) m.withdrawItems = [];
      m.withdrawItems.push({
        id: newId,
        description: '',
        amountRiel: 0,
        amountUsd: 0,
        note: '',
        alreadyPaid: false,
        remainingRiel: 0
      });
    });
    // Immediately open the entire new withdraw row for editing
    setEditingRow({
      kind: 'withdraw',
      id: newId,
      focusField: 'description',
      draft: {
        description: '',
        amountRiel: '',
        amountUsd: '',
        statusMode: 'unpaid',
        remainingRiel: '',
        note: ''
      }
    });
  };

  const handleDeleteWithdrawItem = (id) => {
    if (isHistoricalLocked) return;
    if (editingRow?.kind === 'withdraw' && editingRow.id === id) setEditingRow(null);
    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      if (!m) return;
      const deleted = (m.withdrawItems || []).find((x) => x.id === id);
      m.withdrawItems = (m.withdrawItems || []).filter((x) => x.id !== id);

      if (deleted && ((Number(deleted.amountRiel) || 0) > 0 || (Number(deleted.amountUsd) || 0) > 0)) {
        const delDesc = String(deleted.description || '').trim();
        const delR = Number(deleted.amountRiel) || 0;
        const delU = Number(deleted.amountUsd) || 0;
        let eIdx = deleted.linkedVoucherId
          ? (m.entries || []).findIndex((e) => e.id === deleted.linkedVoucherId)
          : -1;
        if (eIdx === -1) {
          eIdx = (m.entries || []).findIndex(
            (e) =>
              e.type === 'expense' &&
              String(e.description || '').trim() === delDesc &&
              Number(e.expenseRiel || 0) === delR &&
              Number(e.expenseUsd || 0) === delU
          );
        }
        if (eIdx !== -1) {
          const e = m.entries[eIdx];
          if (String(e.id || '').startsWith('rec-exp-')) {
            e.expenseRiel = 0;
            e.expenseUsd = 0;
            e.isRecurringDefault = true;
          } else {
            m.entries.splice(eIdx, 1);
          }
        }
      }

      syncMonthBudgetRequestFromEntries(m);
    });
  };

  const handleCommitQuickCaptureBatch = (items, { syncToEom = true } = {}) => {
    if (isHistoricalLocked || !Array.isArray(items) || items.length === 0) return;
    if (editingRow) commitEditingRow(editingRow);

    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      if (!m) return;
      if (!Array.isArray(m.entries)) m.entries = [];
      if (!Array.isArray(m.withdrawItems)) m.withdrawItems = [];

      items.forEach((it, idx) => {
        const isInc = it.type === 'income';
        const riel = Number(it.riel) || 0;
        const usd = Number(it.usd) || 0;
        const dateStr = it.date || getTodayDDMMYYYY();

        // Smart merge: if an untouched 0-amount recurring row with same description exists, fill it in-place
        const emptyRecurringEntry = m.entries.find(
          (e) =>
            e.isRecurringDefault &&
            e.type === it.type &&
            e.description === it.description &&
            !Number(e.incomeRiel) &&
            !Number(e.incomeUsd) &&
            !Number(e.expenseRiel) &&
            !Number(e.expenseUsd)
        );

        let syncedVoucherId = '';
        if (emptyRecurringEntry) {
          emptyRecurringEntry.date = dateStr;
          emptyRecurringEntry.incomeRiel = isInc ? riel : 0;
          emptyRecurringEntry.incomeUsd = isInc ? usd : 0;
          emptyRecurringEntry.expenseRiel = isInc ? 0 : riel;
          emptyRecurringEntry.expenseUsd = isInc ? 0 : usd;
          emptyRecurringEntry.isRecurringDefault = false;
          syncedVoucherId = emptyRecurringEntry.id;
        } else {
          const nextNo = getNextVoucherNo(m.entries, it.type);
          syncedVoucherId = `v-${Date.now()}-${idx}`;
          m.entries.push({
            id: syncedVoucherId,
            voucherNo: nextNo,
            date: dateStr,
            description: it.description,
            type: it.type,
            incomeRiel: isInc ? riel : 0,
            incomeUsd: isInc ? usd : 0,
            expenseRiel: isInc ? 0 : riel,
            expenseUsd: isInc ? 0 : usd
          });
        }

        // Auto-sync expense into ដំណាច់ខែ (EOM Bank) when enabled
        if (syncToEom && !isInc) {
          const emptyRecurringWithdraw = m.withdrawItems.find(
            (w) =>
              w.isRecurringDefault &&
              w.description === it.description &&
              !Number(w.amountRiel) &&
              !Number(w.amountUsd)
          );
          if (emptyRecurringWithdraw) {
            emptyRecurringWithdraw.linkedVoucherId = syncedVoucherId;
            emptyRecurringWithdraw.amountRiel = riel;
            emptyRecurringWithdraw.amountUsd = usd;
            if (it.note) emptyRecurringWithdraw.note = it.note;
            emptyRecurringWithdraw.alreadyPaid = Boolean(it.alreadyPaid || emptyRecurringWithdraw.alreadyPaid);
            emptyRecurringWithdraw.isRecurringDefault = false;
          } else {
            m.withdrawItems.push({
              id: `eom-${Date.now()}-${idx}`,
              linkedVoucherId: syncedVoucherId,
              description: it.description,
              amountRiel: riel,
              amountUsd: usd,
              note: it.note || (it.alreadyPaid ? '(បានទូទាត់)' : ''),
              alreadyPaid: Boolean(it.alreadyPaid),
              remainingRiel: 0
            });
          }
        }
      });

      m.entries = orderMonthlyEntriesIncomeFirst(m.entries);
      syncMonthBudgetRequestFromEntries(m);
    });
  };

  const ANNUAL_SELECT_VALUE = '__ANNUAL__';

  const switchBudgetViewMode = (targetMode) => {
    if (editingRow) commitEditingRow(editingRow);
    mutateAppState((d) => {
      d.incomeExpense.viewSubMode = targetMode;
    });
  };

  const countActiveMonthEntries = (mObj) =>
    (mObj?.entries || []).filter(
      (en) =>
        (Number(en?.incomeRiel) || 0) > 0 ||
        (Number(en?.incomeUsd) || 0) > 0 ||
        (Number(en?.expenseRiel) || 0) > 0 ||
        (Number(en?.expenseUsd) || 0) > 0
    ).length;

  const totalYearActiveEntries = monthKeys.reduce(
    (sum, k) => sum + countActiveMonthEntries(monthsData[k]),
    0
  );

  const monthDropdownOptions = monthKeys.map((k) => {
    const cnt = countActiveMonthEntries(monthsData[k]);
    const stripped = String(k || '')
      .replace(/\s+[០-៩0-9]{4}$/, '')
      .trim();
    const shortLabel = stripped.includes('ខែ') ? stripped : `ខែ${stripped}`;
    return {
      value: k,
      label: shortLabel,
      hasData: cnt > 0,
      badge: cnt > 0 ? toKhmerDigits(cnt) : ''
    };
  });

  const periodComboControl = (
    <RoyalPopoverSelect
      variant="toolbar"
      tone="royal"
      columns={2}
      menuWidth={336}
      value={isAnnualScope ? ANNUAL_SELECT_VALUE : activeMonthKey}
      triggerIcon={isAnnualScope ? '📊' : '📅'}
      triggerLabel={
        isAnnualScope ? `ប្រចាំឆ្នាំ ${activeYearKh}` : activeMonthKey
      }
      triggerTitle="ប្តូរខែ ឬមើលរបាយការណ៍ប្រចាំឆ្នាំ"
      featuredOption={
        isMobile
          ? null
          : {
              value: ANNUAL_SELECT_VALUE,
              icon: '✨',
              label: `ប្រចាំឆ្នាំ ${activeYearKh}`,
              badge:
                totalYearActiveEntries > 0
                  ? `${toKhmerDigits(totalYearActiveEntries)} លើក`
                  : ''
            }
      }
      sectionLabel={`ជ្រើសតាមខែនីមួយៗ (ឆ្នាំ ${activeYearKh})`}
      options={monthDropdownOptions}
      footerAction={
        missingMonths.length > 0 && !isHistoricalLocked
          ? {
              icon: '+',
              label: `បន្ថែមខែថ្មី (${missingMonths[0].label})`,
              onClick: handleAddNextMonth
            }
          : null
      }
      trailingAddon={
        missingMonths.length > 0 && !isHistoricalLocked ? (
          <button
            type="button"
            className="oa-month-combo-plus"
            onClick={(e) => {
              e.stopPropagation();
              handleAddNextMonth();
            }}
            title={`បន្ថែមខែថ្មី (${missingMonths[0].label})`}
          >
            +
          </button>
        ) : null
      }
      onChange={(nextVal) => {
        if (editingRow) commitEditingRow(editingRow);
        mutateAppState((d) => {
          if (nextVal === ANNUAL_SELECT_VALUE) {
            d.incomeExpense.viewSubMode = 'annual_2026';
          } else {
            d.incomeExpense.activeMonthKey = nextVal;
            if (
              d.incomeExpense.viewSubMode === 'annual_2026' ||
              d.incomeExpense.viewSubMode === 'annual_comparison'
            ) {
              d.incomeExpense.viewSubMode = 'monthly_ledger';
            }
          }
        });
      }}
    />
  );

  const paperRightEdgeTabs = isAnnualScope ? (
    <div className="oa-paper-edge-stack">
      {viewSubMode === 'annual_comparison' ? (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-back"
          onClick={(e) => {
            e.stopPropagation();
            switchBudgetViewMode('annual_2026');
          }}
          title={`ត្រឡប់ទៅតារាងប្រចាំឆ្នាំ${activeYearKh}`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
          <span className="oa-edge-btn-label">ត្រឡប់</span>
        </button>
      ) : (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-eom"
          onClick={(e) => {
            e.stopPropagation();
            switchBudgetViewMode('annual_comparison');
          }}
          title="មើលរបាយការណ៍ប្រៀបធៀបកើន/ថយប្រចាំឆ្នាំ"
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">📈</span>
          <span className="oa-edge-btn-label">កើន/ថយ</span>
        </button>
      )}
    </div>
  ) : (
    <div className="oa-paper-edge-stack">
      {viewSubMode === 'eom_bank' ? (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-back"
          onClick={(e) => {
            e.stopPropagation();
            switchBudgetViewMode('monthly_ledger');
          }}
          title={`ត្រឡប់ទៅបញ្ជីចំណូល-ចំណាយ${monthFullTitle}`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
          <span className="oa-edge-btn-label">ត្រឡប់</span>
        </button>
      ) : (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-eom"
          onClick={(e) => {
            e.stopPropagation();
            switchBudgetViewMode('eom_bank');
          }}
          title={`បើកតារាងថវិកាដំណាច់ខែ${monthFullTitle}`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">🏦</span>
          <span className="oa-edge-btn-label">ដំណាច់ខែ</span>
        </button>
      )}

      {viewSubMode === 'budget_request' ? (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-back"
          onClick={(e) => {
            e.stopPropagation();
            switchBudgetViewMode('monthly_ledger');
          }}
          title={`ត្រឡប់ទៅបញ្ជីចំណូល-ចំណាយ${monthFullTitle}`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
          <span className="oa-edge-btn-label">ត្រឡប់</span>
        </button>
      ) : (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-request"
          onClick={(e) => {
            e.stopPropagation();
            switchBudgetViewMode('budget_request');
          }}
          title={`បើកលិខិតស្នើសុំថវិកាប្រចាំ${monthFullTitle}`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">📝</span>
          <span className="oa-edge-btn-label">ស្នើសុំថវិកា</span>
        </button>
      )}
    </div>
  );

  // Mobile-Only Royal Balance Hero Card Summary (Zero impact on PC)
  const isAnnualMode = isAnnualScope;
  const annualTotalIncR = annualRows.reduce((s, r) => s + (Number(r.incomeRiel) || 0), 0);
  const annualTotalIncU = Number(
    annualRows.reduce((s, r) => s + (Number(r.incomeUsd) || 0), 0).toFixed(2)
  );
  const annualTotalExpR = annualRows.reduce((s, r) => s + (Number(r.expenseRiel) || 0), 0);
  const annualTotalExpU = Number(
    annualRows.reduce((s, r) => s + (Number(r.expenseUsd) || 0), 0).toFixed(2)
  );
  const annualClosingRiel =
    annualRows.length > 0
      ? Number(annualRows[annualRows.length - 1].balanceRiel) || 0
      : annualOpeningRiel;
  const annualClosingUsd =
    annualRows.length > 0
      ? Number(annualRows[annualRows.length - 1].balanceUsd) || 0
      : annualOpeningUsd;

  const formatCompactBalancePreview = (rielVal, usdVal) => {
    const r = Number(rielVal) || 0;
    const u = Number(usdVal) || 0;
    const absR = Math.abs(r);
    const signR = r < 0 ? '-' : '';
    const rText =
      absR >= 1_000_000
        ? `${signR}${(absR / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M ៛`
        : absR >= 1_000
          ? `${signR}${Math.round(absR / 1_000)}K ៛`
          : `${Math.round(r)} ៛`;
    if (!u) return rText;
    const uAbs = Math.abs(u);
    const uSign = u < 0 ? '-' : '';
    const uText =
      uAbs >= 100
        ? `${uSign}$${Math.round(uAbs).toLocaleString('en-US')}`
        : `${uSign}$${uAbs.toFixed(2).replace(/\.?0+$/, '')}`;
    return `${rText} • ${uText}`;
  };

  const activeMonthCount = countActiveMonthEntries(currentMonth);
  const mobileHeroSummary = isMobile
    ? isAnnualMode
      ? {
          balanceLabel: `សមតុល្យចុងឆ្នាំ ${activeYearKh}`,
          balanceRielText: formatRiel(annualClosingRiel),
          balanceUsdText: formatUsd(annualClosingUsd),
          compactBalanceText: formatCompactBalancePreview(annualClosingRiel, annualClosingUsd),
          incomeLabel: 'ចំណូលសរុបឆ្នាំ',
          incomeRielText: formatRiel(annualTotalIncR),
          incomeUsdText: annualTotalIncU > 0 ? `+${formatUsd(annualTotalIncU)}` : '',
          expenseLabel: 'ចំណាយសរុបឆ្នាំ',
          expenseRielText: formatRiel(annualTotalExpR),
          expenseUsdText: annualTotalExpU > 0 ? `-${formatUsd(annualTotalExpU)}` : '',
          entryCountText:
            totalYearActiveEntries > 0
              ? `${toKhmerDigits(totalYearActiveEntries)} ប្រតិបត្តិការ`
              : ''
        }
      : {
          balanceLabel: 'សមតុល្យនៅសល់បច្ចុប្បន្ន',
          balanceRielText: formatRiel(runningRiel),
          balanceUsdText: formatUsd(runningUsd),
          compactBalanceText: formatCompactBalancePreview(runningRiel, runningUsd),
          incomeLabel: 'ចំណូលខែនេះ',
          incomeRielText: formatRiel(monthTotals.incomeRiel),
          incomeUsdText:
            monthTotals.incomeUsd > 0 ? `+${formatUsd(monthTotals.incomeUsd)}` : '',
          expenseLabel: 'ចំណាយខែនេះ',
          expenseRielText: formatRiel(monthTotals.expenseRiel),
          expenseUsdText:
            monthTotals.expenseUsd > 0 ? `-${formatUsd(monthTotals.expenseUsd)}` : '',
          entryCountText:
            activeMonthCount > 0 ? `${toKhmerDigits(activeMonthCount)} សក្ខីបត្រ` : ''
        }
    : null;

  // Mobile-Only Smart Center Hero Button handler: opens clean Bottom Sheet (table rows OR non-paper letter form)
  const budgetMobileActionRef = useRef(null);
  budgetMobileActionRef.current = () => {
    if (isHistoricalLocked) return;
    if (viewSubMode === 'eom_bank') {
      handleQuickAddWithdraw();
    } else if (viewSubMode === 'monthly_ledger') {
      handleQuickAddVoucher();
    } else if (viewSubMode === 'annual_2026') {
      setMobileLetterForm({
        kind: 'annual_meta',
        draft: {
          annualLunarDate,
          annualSolarDate,
          committeeChairman: incomeExpense.committeeChairman || 'ជួន សាវ៉ាន',
          preparedBy: reporterShortName
        }
      });
    } else if (viewSubMode === 'budget_request' && typeof openBudgetReqFormRef.current === 'function') {
      openBudgetReqFormRef.current();
    }
  };

  useEffect(() => {
    setMobileLetterForm(null);
  }, [activeMonthKey, viewSubMode, activeYear]);

  useEffect(() => {
    if (!mobileCenterActionRef || !isMobile) return undefined;
    mobileCenterActionRef.current = () => {
      if (typeof budgetMobileActionRef.current === 'function') {
        budgetMobileActionRef.current();
      }
    };
    return () => {
      if (mobileCenterActionRef.current) mobileCenterActionRef.current = null;
    };
  }, [mobileCenterActionRef, isMobile]);

  const buildMobileSubModeBar = (extraActionNode = null) => {
    if (!isMobile) return null;

    return (
      <div className="oa-m-budget-substrip">
        <div
          className="oa-m-seg-control oa-m-seg-4"
          role="tablist"
          aria-label="ប្ដូរទម្រង់ឯកសារថវិកា"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewSubMode === 'monthly_ledger'}
            className={`oa-m-seg-btn ${viewSubMode === 'monthly_ledger' ? 'oa-is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              switchBudgetViewMode('monthly_ledger');
            }}
          >
            <FileSpreadsheet size={13} strokeWidth={2.2} />
            <span>បញ្ជីខែ</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewSubMode === 'eom_bank'}
            className={`oa-m-seg-btn ${viewSubMode === 'eom_bank' ? 'oa-is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              switchBudgetViewMode('eom_bank');
            }}
          >
            <Landmark size={13} strokeWidth={2.2} />
            <span>ដំណាច់ខែ</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewSubMode === 'budget_request'}
            className={`oa-m-seg-btn ${viewSubMode === 'budget_request' ? 'oa-is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              switchBudgetViewMode('budget_request');
            }}
          >
            <FileText size={13} strokeWidth={2.2} />
            <span>ស្នើសុំថវិកា</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAnnualScope}
            className={`oa-m-seg-btn ${isAnnualScope ? 'oa-is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              switchBudgetViewMode('annual_2026');
            }}
          >
            <BarChart3 size={13} strokeWidth={2.2} />
            <span>ដំណាច់ឆ្នាំ</span>
          </button>
        </div>

        {isAnnualScope && (
          <div className="oa-m-seg-control oa-m-seg-2 oa-m-annual-subtoggle" role="tablist" aria-label="ប្ដូរទម្រង់ប្រចាំឆ្នាំ">
            <button
              type="button"
              role="tab"
              aria-selected={viewSubMode === 'annual_2026'}
              className={`oa-m-seg-btn ${viewSubMode === 'annual_2026' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchBudgetViewMode('annual_2026');
              }}
            >
              <BarChart3 size={13} strokeWidth={2.2} />
              <span>តារាងប្រចាំឆ្នាំ</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewSubMode === 'annual_comparison'}
              className={`oa-m-seg-btn ${viewSubMode === 'annual_comparison' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchBudgetViewMode('annual_comparison');
              }}
            >
              <TrendingUp size={13} strokeWidth={2.2} />
              <span>កើន/ថយ</span>
            </button>
          </div>
        )}

        {extraActionNode && (
          <div className="oa-m-paper-action-row">{extraActionNode}</div>
        )}
      </div>
    );
  };

  // ==========================================================================
  // VIEW 1: [ 📒 ចំណូល-ចំណាយ ] — Pure Paper-First Full-Row Inline Editing
  // ==========================================================================
  if (activeSubTab === 'income_expense' && viewSubMode !== 'budget_request') {
    const currentOrientation =
      viewSubMode === 'monthly_ledger' || isAnnualScope
        ? 'landscape'
        : 'portrait';

    const annualCompCatalog = buildAnnualBudgetComparisonCatalog(
      yearsArchive,
      incomeExpense,
      activeYear
    );
    const [annualCompYearA, annualCompYearB] =
      Array.isArray(annualComparePair) &&
      annualComparePair.length === 2 &&
      annualComparePair[0] !== annualComparePair[1] &&
      annualCompCatalog.years.includes(annualComparePair[0]) &&
      annualCompCatalog.years.includes(annualComparePair[1])
        ? annualComparePair
        : getDefaultComparisonYearPair(annualCompCatalog.years, activeYear);
    const annualCompYearAKh = toKhmerDigits(annualCompYearA);
    const annualCompYearBKh = toKhmerDigits(annualCompYearB);
    const annualCompData = buildAnnualBudgetComparisonData(
      annualCompCatalog.byYear[annualCompYearA],
      annualCompCatalog.byYear[annualCompYearB],
      annualCompYearA,
      annualCompYearB
    );
    const annualComparisonBar = (
      <YearComparisonBar
        availableYears={annualCompCatalog.years}
        yearA={annualCompYearA}
        yearB={annualCompYearB}
        activeYear={activeYear}
        onSelectPair={(a, b) => setAnnualComparePair([String(a), String(b)])}
        modeToggle={{
          value: annualCompareLayout,
          options: [
            { value: 'summary', label: 'សង្ខេបឆ្នាំ' },
            { value: 'monthly', label: 'លម្អិត ១២ ខែ' }
          ],
          onChange: setAnnualCompareLayout
        }}
      />
    );

    const modeSelectorControls = (
      <div className="oa-paper-toolbar-controls">
        {periodComboControl}
      </div>
    );

    const paperLeftEdgeTabs =
      isHistoricalLocked || isAnnualScope ? null : (
        <div className="oa-paper-edge-stack">
          <button
            type="button"
            className="oa-paper-edge-toggle-btn oa-edge-mode-add-row"
            onClick={(e) => {
              e.stopPropagation();
              if (viewSubMode === 'eom_bank') {
                handleQuickAddWithdraw();
              } else {
                handleQuickAddVoucher();
              }
            }}
            title={
              viewSubMode === 'eom_bank'
                ? 'បន្ថែមក្រឡោងថ្មីក្នុងតារាងដំណាច់ខែ'
                : 'បន្ថែមក្រឡោងថ្មី (វាយចំណូល ឬ ចំណាយបានដូចគ្នា)'
            }
          >
            <span className="oa-edge-btn-plus" aria-hidden="true">+</span>
            <span className="oa-edge-btn-label">បន្ថែមក្រឡោង</span>
          </button>
        </div>
      );

    const isOpeningEditing = !isMobile && editingRow?.kind === 'opening';
    const isOpeningMobileSelected = isMobile && editingRow?.kind === 'opening';
    const isEomDepositEditing = !isMobile && editingRow?.kind === 'eom_deposit';
    const isEomDepositMobileSelected = isMobile && editingRow?.kind === 'eom_deposit';
    const budgetExportTitle =
      viewSubMode === 'eom_bank'
        ? `ថវិកាសម្រាប់ដំណាច់${monthFullTitle}`
        : viewSubMode === 'annual_2026'
          ? `តារាងតាមដានថវិកា ចំណូល-ចំណាយ ប្រចាំឆ្នាំ${activeYearKh}`
          : viewSubMode === 'annual_comparison'
            ? `របាយការណ៍ប្រៀបធៀបថវិកាចំណូល-ចំណាយប្រចាំឆ្នាំ (${annualCompYearAKh}-${annualCompYearBKh})`
            : `បញ្ជីចំណូល-ចំណាយសម្រាប់${monthFullTitle}`;

    const renderBudgetMobileSheet = () => {
      if (!isMobile || !editingRow) return null;
      const { kind, id, isNew, draft } = editingRow;

      if (kind === 'voucher') {
        const hasInc =
          parseLiveCommaNumber(draft.incomeRiel, false) > 0 ||
          parseLiveCommaNumber(draft.incomeUsd, true) > 0;
        const hasExp =
          parseLiveCommaNumber(draft.expenseRiel, false) > 0 ||
          parseLiveCommaNumber(draft.expenseUsd, true) > 0;
        const activeType = hasInc ? 'income' : hasExp ? 'expense' : draft.type === 'income' ? 'income' : 'expense';
        const activeRielVal = activeType === 'income' ? draft.incomeRiel : draft.expenseRiel;
        const activeUsdVal = activeType === 'income' ? draft.incomeUsd : draft.expenseUsd;

        const switchType = (nextType) => {
          if (nextType === activeType) return;
          if (nextType === 'income') {
            updateVoucherDraftSmart({
              type: 'income',
              incomeRiel: activeRielVal,
              incomeUsd: activeUsdVal,
              expenseRiel: '',
              expenseUsd: ''
            });
          } else {
            updateVoucherDraftSmart({
              type: 'expense',
              expenseRiel: activeRielVal,
              expenseUsd: activeUsdVal,
              incomeRiel: '',
              incomeUsd: ''
            });
          }
        };

        const voucherIdx = entriesWithRunning.findIndex((it) => it.id === id);
        const prevVoucher = !isNew && voucherIdx > 0 ? entriesWithRunning[voucherIdx - 1] : null;
        const nextVoucher =
          !isNew && voucherIdx >= 0 && voucherIdx < entriesWithRunning.length - 1
            ? entriesWithRunning[voucherIdx + 1]
            : null;
        const voucherBadge = isNew
          ? 'ជួរថ្មី'
          : voucherIdx >= 0
            ? `ល.រ ${toKhmerDigits(voucherIdx + 2)}${
                draft.voucherNo ? ` • សក្ខី. ${toKhmerDigits(draft.voucherNo)}` : ''
              }`
            : '';

        return (
          <MobileBottomSheetEditor
            isOpen
            activeKey={id}
            title={isNew ? 'បន្ថែមចំណូល-ចំណាយ' : 'កែចំណូល-ចំណាយ'}
            rowBadge={voucherBadge}
            subtitle={isNew ? monthFullTitle : ''}
            icon={isNew ? <PlusCircle size={16} strokeWidth={2.2} /> : <Pencil size={15} strokeWidth={2.2} />}
            onClose={cancelEditingRow}
            onSave={() => commitEditingRow()}
            onPrev={
              !isNew
                ? () =>
                    prevVoucher &&
                    startVoucherRowEdit(prevVoucher, editingRow.focusField || 'description')
                : null
            }
            onNext={
              !isNew
                ? () =>
                    nextVoucher &&
                    startVoucherRowEdit(nextVoucher, editingRow.focusField || 'description')
                : null
            }
            hasPrev={Boolean(prevVoucher)}
            hasNext={Boolean(nextVoucher)}
            onSaveAndContinue={
              isNew
                ? () => {
                    commitEditingRow();
                    setTimeout(() => handleQuickAddVoucher(), 0);
                  }
                : null
            }
            onDelete={!isNew ? () => handleDeleteVoucher(id) : null}
          >
            <MobileSheetSegment
              value={activeType}
              onChange={switchType}
              options={[
                {
                  value: 'income',
                  label: 'ចំណូល',
                  tone: 'income',
                  icon: <ArrowDownLeft size={14} strokeWidth={2.5} />
                },
                {
                  value: 'expense',
                  label: 'ចំណាយ',
                  tone: 'expense',
                  icon: <ArrowUpRight size={14} strokeWidth={2.5} />
                }
              ]}
            />

            <MobileSheetTextInput
              label="បរិយាយ"
              value={draft.description}
              placeholder="ឧ. ទិញសម្ភារៈសំណង់ ឬ ចំណូលបុណ្យ..."
              autoFocus={isNew || editingRow.focusField === 'description'}
              onEnter={() => commitEditingRow()}
              onChange={(val) => {
                const nextPatch = { description: val };
                const autoAmt = findAutoFixedAmountRiel(val);
                if (
                  autoAmt > 0 &&
                  !parseLiveCommaNumber(draft.expenseRiel, false) &&
                  !parseLiveCommaNumber(draft.incomeRiel, false)
                ) {
                  nextPatch.expenseRiel = String(autoAmt);
                  nextPatch.incomeRiel = '';
                  nextPatch.type = 'expense';
                  updateVoucherDraftSmart(nextPatch);
                } else {
                  updateRowDraft(nextPatch);
                }
              }}
            />

            <div className="oa-mbs-grid-2">
              <MobileSheetMoneyInput
                label="ទឹកប្រាក់ (រៀល)"
                value={activeRielVal}
                currency="៛"
                autoFocus={!isNew && (editingRow.focusField === 'incomeRiel' || editingRow.focusField === 'expenseRiel')}
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) =>
                  updateVoucherDraftSmart(
                    activeType === 'income'
                      ? { type: 'income', incomeRiel: raw, expenseRiel: '' }
                      : { type: 'expense', expenseRiel: raw, incomeRiel: '' }
                  )
                }
              />
              <MobileSheetMoneyInput
                label="ទឹកប្រាក់ (ដុល្លារ)"
                allowDecimal
                value={activeUsdVal}
                currency="$"
                autoFocus={!isNew && (editingRow.focusField === 'incomeUsd' || editingRow.focusField === 'expenseUsd')}
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) =>
                  updateVoucherDraftSmart(
                    activeType === 'income'
                      ? { type: 'income', incomeUsd: raw, expenseUsd: '' }
                      : { type: 'expense', expenseUsd: raw, incomeUsd: '' }
                  )
                }
              />
            </div>

            <div className="oa-mbs-grid-2">
              <MobileSheetTextInput
                label="លេខសក្ខីបត្រ"
                value={draft.voucherNo}
                placeholder="ស្វ័យប្រវត្តិ"
                inputMode="numeric"
                autoFocus={!isNew && editingRow.focusField === 'voucherNo'}
                onEnter={() => commitEditingRow()}
                onChange={(val) =>
                  updateRowDraft({
                    voucherNo: val,
                    voucherNoManual: val.trim() !== ''
                  })
                }
              />
              <MobileSheetTextInput
                label="ថ្ងៃ.ខែ.ឆ្នាំ"
                value={draft.date}
                placeholder={getTodayDDMMYYYY()}
                autoFocus={!isNew && editingRow.focusField === 'date'}
                onEnter={() => commitEditingRow()}
                onChange={(val) => updateRowDraft({ date: val })}
              />
            </div>
          </MobileBottomSheetEditor>
        );
      }

      if (kind === 'opening') {
        const firstEntry = entriesWithRunning[0] || null;
        return (
          <MobileBottomSheetEditor
            isOpen
            activeKey="opening"
            title="កែសមតុល្យដើមគ្រា"
            rowBadge="ល.រ ១"
            icon={<Pencil size={15} strokeWidth={2.2} />}
            onClose={cancelEditingRow}
            onSave={() => commitEditingRow()}
            onPrev={null}
            onNext={firstEntry ? () => startVoucherRowEdit(firstEntry, 'description') : null}
            hasPrev={false}
            hasNext={Boolean(firstEntry)}
          >
            <MobileSheetTextInput
              label="ថ្ងៃ.ខែ.ឆ្នាំ ដើមគ្រា"
              value={draft.openingDate}
              placeholder={autoMonthDates.openingDate}
              autoFocus={editingRow.focusField === 'openingDate'}
              onEnter={() => commitEditingRow()}
              onChange={(val) => updateRowDraft({ openingDate: val })}
            />
            <div className="oa-mbs-grid-2">
              <MobileSheetMoneyInput
                label="សមតុល្យ (រៀល)"
                value={draft.openingRiel}
                currency="៛"
                autoFocus={editingRow.focusField === 'openingRiel'}
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) => updateRowDraft({ openingRiel: raw })}
              />
              <MobileSheetMoneyInput
                label="សមតុល្យ (ដុល្លារ)"
                allowDecimal
                value={draft.openingUsd}
                currency="$"
                autoFocus={editingRow.focusField === 'openingUsd'}
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) => updateRowDraft({ openingUsd: raw })}
              />
            </div>
          </MobileBottomSheetEditor>
        );
      }

      if (kind === 'eom_deposit') {
        const firstWithdraw = withdrawList[0] || null;
        return (
          <MobileBottomSheetEditor
            isOpen
            activeKey="eom_deposit"
            title="កែសាច់ប្រាក់ផ្ញើធនាគារ"
            rowBadge="ល.រ ១"
            icon={<Pencil size={15} strokeWidth={2.2} />}
            onClose={cancelEditingRow}
            onSave={() => commitEditingRow()}
            onPrev={null}
            onNext={firstWithdraw ? () => startWithdrawRowEdit(firstWithdraw, 'description') : null}
            hasPrev={false}
            hasNext={Boolean(firstWithdraw)}
          >
            <div className="oa-mbs-grid-2">
              <MobileSheetMoneyInput
                label="ប្រាក់រៀល (៛)"
                value={draft.bankDepositRiel}
                currency="៛"
                autoFocus={editingRow.focusField === 'bankDepositRiel'}
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) => updateRowDraft({ bankDepositRiel: raw })}
              />
              <MobileSheetMoneyInput
                label="ប្រាក់ដុល្លារ ($)"
                allowDecimal
                value={draft.bankDepositUsd}
                currency="$"
                autoFocus={editingRow.focusField === 'bankDepositUsd'}
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) => updateRowDraft({ bankDepositUsd: raw })}
              />
            </div>
          </MobileBottomSheetEditor>
        );
      }

      if (kind === 'withdraw') {
        const withdrawIdx = withdrawList.findIndex((it) => it.id === id);
        const prevWithdraw = !isNew && withdrawIdx > 0 ? withdrawList[withdrawIdx - 1] : null;
        const nextWithdraw =
          !isNew && withdrawIdx >= 0 && withdrawIdx < withdrawList.length - 1
            ? withdrawList[withdrawIdx + 1]
            : null;
        const withdrawBadge = isNew
          ? 'ជួរថ្មី'
          : withdrawIdx >= 0
            ? `ល.រ ${toKhmerDigits(withdrawIdx + 1)}`
            : '';

        return (
          <MobileBottomSheetEditor
            isOpen
            activeKey={id}
            title={isNew ? 'បន្ថែមចំណាយដំណាច់ខែ' : 'កែចំណាយដំណាច់ខែ'}
            rowBadge={withdrawBadge}
            icon={isNew ? <PlusCircle size={16} strokeWidth={2.2} /> : <Pencil size={15} strokeWidth={2.2} />}
            onClose={cancelEditingRow}
            onSave={() => commitEditingRow()}
            onPrev={
              !isNew
                ? () =>
                    prevWithdraw &&
                    startWithdrawRowEdit(prevWithdraw, editingRow.focusField || 'description')
                : null
            }
            onNext={
              !isNew
                ? () =>
                    nextWithdraw &&
                    startWithdrawRowEdit(nextWithdraw, editingRow.focusField || 'description')
                : null
            }
            hasPrev={Boolean(prevWithdraw)}
            hasNext={Boolean(nextWithdraw)}
            onSaveAndContinue={
              isNew
                ? () => {
                    commitEditingRow();
                    setTimeout(() => handleQuickAddWithdraw(), 0);
                  }
                : null
            }
            onDelete={!isNew ? () => handleDeleteWithdrawItem(id) : null}
          >
            <MobileSheetTextInput
              label="បរិយាយចំណាយ"
              value={draft.description}
              placeholder="វាយបរិយាយចំណាយ..."
              autoFocus={isNew || editingRow.focusField === 'description'}
              onEnter={() => commitEditingRow()}
              onChange={(val) => {
                const nextPatch = { description: val };
                const autoAmt = findAutoFixedAmountRiel(val);
                if (autoAmt > 0 && !parseLiveCommaNumber(draft.amountRiel, false)) {
                  nextPatch.amountRiel = String(autoAmt);
                }
                updateRowDraft(nextPatch);
              }}
            />

            <div className="oa-mbs-grid-2">
              <MobileSheetMoneyInput
                label="ទឹកប្រាក់ (រៀល)"
                value={draft.amountRiel}
                currency="៛"
                autoFocus={!isNew && editingRow.focusField === 'amountRiel'}
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) => updateRowDraft({ amountRiel: raw })}
              />
              <MobileSheetMoneyInput
                label="ទឹកប្រាក់ (ដុល្លារ)"
                allowDecimal
                value={draft.amountUsd}
                currency="$"
                autoFocus={!isNew && editingRow.focusField === 'amountUsd'}
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) => updateRowDraft({ amountUsd: raw })}
              />
            </div>

            <MobileSheetSegment
              value={draft.statusMode}
              onChange={(mode) => {
                if (mode === 'unpaid') {
                  updateRowDraft({
                    statusMode: 'unpaid',
                    remainingRiel: '',
                    note:
                      draft.note === '(បានទូទាត់)' ||
                      draft.note === '(បានទូទាត់ និងខ្វះ)' ||
                      draft.note.startsWith('(ទូទាត់ខ្លះ')
                        ? ''
                        : draft.note
                  });
                } else if (mode === 'paid') {
                  updateRowDraft({
                    statusMode: 'paid',
                    remainingRiel: '',
                    note:
                      !draft.note ||
                      draft.note === '(បានទូទាត់ និងខ្វះ)' ||
                      draft.note.startsWith('(ទូទាត់ខ្លះ')
                        ? '(បានទូទាត់)'
                        : draft.note
                  });
                } else {
                  updateRowDraft({
                    statusMode: 'partial',
                    note:
                      !draft.note || draft.note === '(បានទូទាត់)' ? '(ទូទាត់ខ្លះ)' : draft.note
                  });
                }
              }}
              options={[
                { value: 'unpaid', label: 'គណៈកម្មការទទួល' },
                { value: 'partial', label: 'ទូទាត់ខ្លះ' },
                { value: 'paid', label: 'បានទូទាត់', tone: 'income' }
              ]}
            />

            {draft.statusMode === 'partial' && (
              <MobileSheetMoneyInput
                label="នៅសល់ត្រូវដកបន្ថែម (រៀល)"
                value={draft.remainingRiel}
                currency="៛"
                onEnter={() => commitEditingRow()}
                onChangeRaw={(raw) => updateRowDraft({ remainingRiel: raw })}
              />
            )}

            <MobileSheetTextInput
              label="ផ្សេងៗ (សម្គាល់)"
              value={draft.note}
              placeholder="ផ្សេងៗ..."
              autoFocus={!isNew && editingRow.focusField === 'note'}
              onEnter={() => commitEditingRow()}
              onChange={(val) => updateRowDraft({ note: val })}
            />
          </MobileBottomSheetEditor>
        );
      }

      return null;
    };

    return (
      <div
        className="oa-split-layout oa-paper-only"
        onClick={() => {
          if (!isMobile && editingRow) commitEditingRow(editingRow);
        }}
      >
        <A4SheetScaler
          title={budgetExportTitle}
          pdfFileName={`${budgetExportTitle}.pdf`}
          orientation={currentOrientation}
          headerControls={modeSelectorControls}
          paperTopBar={viewSubMode === 'annual_comparison' ? annualComparisonBar : null}
          paperLeftControl={paperLeftEdgeTabs}
          paperLeftVariant="tabs"
          paperSideControl={paperRightEdgeTabs}
          mobileHeroSummary={mobileHeroSummary}
          mobileSubModeBar={buildMobileSubModeBar()}
          sheetClassName="oa-excel-budget-sheet"
        >
          {viewSubMode === 'eom_bank' ? (
            <WatKhemavanHeader
              leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
              leftCentered={true}
              leftIsMoulFirst={true}
              showLeftTacteing={true}
            />
          ) : (
            <WatKhemavanHeader
              leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
              leftCentered={true}
              leftIsMoulFirst={true}
              showLeftTacteing={true}
            />
          )}

          {viewSubMode === 'monthly_ledger' && (
            <>
              <h1 className="oa-a4-doc-title">
                បញ្ជីចំណូល-ចំណាយសម្រាប់{monthFullTitle}
              </h1>

              <table className="oa-excel-table oa-excel-ledger-table">
                <colgroup>
                  <col style={{ width: '3.8%' }} />
                  <col style={{ width: '4.6%' }} />
                  <col style={{ width: '8.0%' }} />
                  <col style={{ width: '22.6%' }} />
                  <col style={{ width: '12.6%' }} />
                  <col style={{ width: '7.6%' }} />
                  <col style={{ width: '12.4%' }} />
                  <col style={{ width: '7.2%' }} />
                  <col style={{ width: '13.0%' }} />
                  <col style={{ width: '8.2%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th rowSpan={3}>ល.រ</th>
                    <th colSpan={2}>សក្ខីបត្រ</th>
                    <th rowSpan={3}>បរិយាយ</th>
                    <th colSpan={6}>ចំនួនទឹកប្រាក់</th>
                  </tr>
                  <tr>
                    <th rowSpan={2}>លេខ</th>
                    <th rowSpan={2}>ថ្ងៃ.ខែ.ឆ្នាំ</th>
                    <th colSpan={2} className="oa-col-inc-head">ចំណូល</th>
                    <th colSpan={2} className="oa-col-exp-head">ចំណាយ</th>
                    <th colSpan={2} className="oa-col-bal-head">នៅសល់</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លា</th>
                    <th className="oa-col-exp-head">រៀល</th>
                    <th className="oa-col-exp-head">ដុល្លា</th>
                    <th className="oa-col-bal-head">រៀល</th>
                    <th className="oa-col-bal-head">ដុល្លា</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Row 1: សមតុល្យដើមគ្រា (Full-Row Inline Edit) */}
                  <tr
                    className={
                      isOpeningEditing
                        ? 'oa-editing-active-row'
                        : `${!isHistoricalLocked ? 'oa-editable-data-row' : ''} ${
                            isOpeningMobileSelected ? 'oa-m-row-selected' : ''
                          }`.trim()
                    }
                    onClick={isOpeningEditing ? (e) => e.stopPropagation() : undefined}
                  >
                    <td style={{ textAlign: 'center' }}>១</td>
                    <td style={{ textAlign: 'center' }} />
                    <td
                      className={!isOpeningEditing && !isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                      style={{ textAlign: 'center', whiteSpace: 'nowrap' }}
                      {...(!isOpeningEditing
                        ? getCellTriggerProps(() => startOpeningRowEdit('openingDate'))
                        : {})}
                    >
                      {isOpeningEditing ? (
                        <InlineTextInput
                          value={editingRow.draft.openingDate}
                          align="center"
                          autoFocus={editingRow.focusField === 'openingDate'}
                          onChange={(val) => updateRowDraft({ openingDate: val })}
                          onKeyDown={handleRowKeyDown}
                        />
                      ) : (
                        activeOpeningDate
                      )}
                    </td>
                    <td>សមតុល្យដើមគ្រា</td>
                    <td className="oa-col-inc" />
                    <td className="oa-col-inc" />
                    <td className="oa-col-exp" />
                    <td className="oa-col-exp" />
                    <td
                      className={`oa-excel-num oa-col-bal ${!isOpeningEditing && !isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...(!isOpeningEditing
                        ? getCellTriggerProps(() => startOpeningRowEdit('openingRiel'))
                        : {})}
                    >
                      {isOpeningEditing ? (
                        <InlineCommaInput
                          value={editingRow.draft.openingRiel}
                          autoFocus={editingRow.focusField === 'openingRiel'}
                          onChangeRaw={(raw) => updateRowDraft({ openingRiel: raw })}
                          onKeyDown={handleRowKeyDown}
                        />
                      ) : (
                        formatRielWord(currentMonth.openingRiel)
                      )}
                    </td>
                    <td
                      className={`oa-excel-num oa-col-bal oa-row-action-cell ${!isOpeningEditing && !isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...(!isOpeningEditing
                        ? getCellTriggerProps(() => startOpeningRowEdit('openingUsd'))
                        : {})}
                    >
                      {isOpeningEditing ? (
                        <>
                          <InlineCommaInput
                            allowDecimal
                            value={editingRow.draft.openingUsd}
                            autoFocus={editingRow.focusField === 'openingUsd'}
                            onChangeRaw={(raw) => updateRowDraft({ openingUsd: raw })}
                            onKeyDown={handleRowKeyDown}
                          />
                          <div className="oa-row-edit-actions oa-no-print">
                            <button
                              type="button"
                              className="oa-row-save-btn"
                              title="រក្សាទុក (Enter)"
                              onClick={(e) => {
                                e.stopPropagation();
                                commitEditingRow();
                              }}
                            >
                              ✓
                            </button>
                            <button
                              type="button"
                              className="oa-row-cancel-btn"
                              title="បោះបង់ (Esc)"
                              onClick={(e) => {
                                e.stopPropagation();
                                cancelEditingRow();
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        </>
                      ) : (
                        formatUsdExcel(currentMonth.openingUsd, true)
                      )}
                    </td>
                  </tr>

                  {/* Data Rows: Full-Row Inline Edit (PC) / Bottom Sheet Editor (Mobile) */}
                  {entriesWithRunning.map((item, idx) => {
                    const isRowEditing =
                      !isMobile && editingRow?.kind === 'voucher' && editingRow.id === item.id;
                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'voucher' && editingRow.id === item.id;
                    const isExpenseVoucher =
                      item.type === 'expense' ||
                      (!Number(item.incomeRiel) &&
                        !Number(item.incomeUsd) &&
                        (Number(item.expenseRiel) > 0 || Number(item.expenseUsd) > 0));

                    if (isRowEditing) {
                      return (
                        <tr
                          key={item.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 2)}</td>
                          <td style={{ textAlign: 'center' }}>
                            <InlineTextInput
                              value={editingRow.draft.voucherNo}
                              align="center"
                              placeholder="លេខ"
                              autoFocus={editingRow.focusField === 'voucherNo'}
                              onChange={(val) =>
                                updateRowDraft({
                                  voucherNo: val,
                                  voucherNoManual: val.trim() !== ''
                                })
                              }
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <InlineTextInput
                              value={editingRow.draft.date}
                              align="center"
                              placeholder={getTodayDDMMYYYY()}
                              autoFocus={editingRow.focusField === 'date'}
                              onChange={(val) => updateRowDraft({ date: val })}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td>
                            <InlineTextInput
                              value={editingRow.draft.description}
                              placeholder="វាយបរិយាយ..."
                              autoFocus={editingRow.focusField === 'description'}
                              onChange={(val) => {
                                const nextPatch = { description: val };
                                const autoAmt = findAutoFixedAmountRiel(val);
                                if (
                                  autoAmt > 0 &&
                                  !parseLiveCommaNumber(editingRow.draft.expenseRiel, false) &&
                                  !parseLiveCommaNumber(editingRow.draft.incomeRiel, false)
                                ) {
                                  nextPatch.expenseRiel = String(autoAmt);
                                  nextPatch.type = 'expense';
                                  updateVoucherDraftSmart(nextPatch);
                                } else {
                                  updateRowDraft(nextPatch);
                                }
                              }}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td className="oa-excel-num">
                            <InlineCommaInput
                              value={editingRow.draft.incomeRiel}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'incomeRiel'}
                              onChangeRaw={(raw) => updateVoucherDraftSmart({ incomeRiel: raw })}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td className="oa-excel-num">
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.incomeUsd}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'incomeUsd'}
                              onChangeRaw={(raw) => updateVoucherDraftSmart({ incomeUsd: raw })}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td className="oa-excel-num">
                            <InlineCommaInput
                              value={editingRow.draft.expenseRiel}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'expenseRiel'}
                              onChangeRaw={(raw) => updateVoucherDraftSmart({ expenseRiel: raw })}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td className="oa-excel-num">
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.expenseUsd}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'expenseUsd'}
                              onChangeRaw={(raw) => updateVoucherDraftSmart({ expenseUsd: raw })}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td className="oa-excel-num" style={{ textAlign: 'right', color: '#6b7280' }}>
                            {formatRielWord(item.runningRiel)}
                          </td>
                          <td
                            className="oa-excel-num oa-row-action-cell"
                            style={{ textAlign: 'right', color: '#6b7280' }}
                          >
                            <span>{formatUsdExcel(item.runningUsd, true)}</span>
                            <div className="oa-row-edit-actions oa-no-print">
                              <button
                                type="button"
                                className="oa-row-save-btn"
                                title="រក្សាទុកជួរនេះ (Enter)"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  commitEditingRow();
                                }}
                              >
                                ✓
                              </button>
                              <button
                                type="button"
                                className="oa-row-cancel-btn"
                                title="បោះបង់ (Esc)"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cancelEditingRow();
                                }}
                              >
                                ✕
                              </button>
                              {isMobile && !isHistoricalLocked && (
                                <button
                                  type="button"
                                  className="oa-row-trash-btn"
                                  title="លុបជួរនេះ"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteVoucher(item.id);
                                  }}
                                >
                                  🗑️
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr
                        key={item.id}
                        className={`oa-editable-data-row ${isMobileSelected ? 'oa-m-row-selected' : ''}`}
                      >
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 2)}</td>
                        <td
                          className={`${isExpenseVoucher ? 'oa-voucher-expense' : ''} ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'center' }}
                          {...getCellTriggerProps(() => startVoucherRowEdit(item, 'voucherNo'))}
                        >
                          {formatVoucherNo(item.voucherNo)}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'center', whiteSpace: 'nowrap' }}
                          {...getCellTriggerProps(() => startVoucherRowEdit(item, 'date'))}
                        >
                          {item.date}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          {...getCellTriggerProps(() => startVoucherRowEdit(item, 'description'))}
                        >
                          {item.description || (
                            <span className="oa-inline-empty-placeholder oa-no-print">
                              វាយបរិយាយ...
                            </span>
                          )}
                        </td>
                        <td
                          className={`oa-excel-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startVoucherRowEdit(item, 'incomeRiel'))}
                        >
                          {item.incomeRiel
                            ? formatRielWord(item.incomeRiel)
                            : item.isRecurringDefault && item.type === 'income' && !item.incomeUsd
                              ? formatRielWord(0)
                              : ''}
                        </td>
                        <td
                          className={`oa-excel-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startVoucherRowEdit(item, 'incomeUsd'))}
                        >
                          {item.incomeUsd ? formatUsdExcel(item.incomeUsd, false) : ''}
                        </td>
                        <td
                          className={`oa-excel-num oa-col-exp ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startVoucherRowEdit(item, 'expenseRiel'))}
                        >
                          {item.expenseRiel
                            ? formatRielWord(item.expenseRiel)
                            : item.isRecurringDefault && item.type === 'expense' && !item.expenseUsd
                              ? formatRielWord(0)
                              : ''}
                        </td>
                        <td
                          className={`oa-excel-num oa-col-exp ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startVoucherRowEdit(item, 'expenseUsd'))}
                        >
                          {item.expenseUsd ? formatUsdExcel(item.expenseUsd, false) : ''}
                        </td>
                        <td className="oa-excel-num oa-col-bal" style={{ textAlign: 'right' }}>
                          {formatRielWord(item.runningRiel)}
                        </td>
                        <td
                          className="oa-excel-num oa-col-bal oa-row-action-cell"
                          style={{ textAlign: 'right' }}
                        >
                          <span>{formatUsdExcel(item.runningUsd, true)}</span>
                          {!isHistoricalLocked && (
                            <button
                              type="button"
                              className="oa-row-delete-btn oa-no-print"
                              title="លុបជួរនេះ"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteVoucher(item.id);
                              }}
                            >
                              ×
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  <tr>
                    <td style={{ textAlign: 'center' }}>
                      {toKhmerDigits(entriesWithRunning.length + 2)}
                    </td>
                    <td colSpan={3} style={{ textAlign: 'center' }}>
                      សមតុល្យសាច់ប្រាក់បណ្តាខែនេះ
                    </td>
                    <td className="oa-excel-num oa-col-inc-total" style={{ textAlign: 'right' }}>
                      {formatRielWord(monthTotals.incomeRiel)}
                    </td>
                    <td className="oa-excel-num oa-col-inc-total" style={{ textAlign: 'right' }}>
                      {formatUsdExcel(monthTotals.incomeUsd, false, true)}
                    </td>
                    <td className="oa-excel-num oa-col-exp-total" style={{ textAlign: 'right' }}>
                      {formatRielWord(monthTotals.expenseRiel)}
                    </td>
                    <td className="oa-excel-num oa-col-exp-total" style={{ textAlign: 'right' }}>
                      {formatUsdExcel(monthTotals.expenseUsd, false, true)}
                    </td>
                    <td className="oa-excel-num oa-col-bal-total" style={{ textAlign: 'right' }}>
                      {formatRielWord(monthNetRiel)}
                    </td>
                    <td className="oa-excel-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatUsdExcel(monthNetUsd, true)}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>
                      {toKhmerDigits(entriesWithRunning.length + 3)}
                    </td>
                    <td colSpan={3} style={{ textAlign: 'center' }}>
                      {ytdStats.prevRowLabel}
                    </td>
                    <td className="oa-excel-num oa-col-inc-total" style={{ textAlign: 'right' }}>
                      {formatRielWord(ytdStats.prevIncR)}
                    </td>
                    <td className="oa-excel-num oa-col-inc-total" style={{ textAlign: 'right' }}>
                      {formatUsdExcel(ytdStats.prevIncU, true)}
                    </td>
                    <td className="oa-excel-num oa-col-exp-total" style={{ textAlign: 'right' }}>
                      {formatRielWord(ytdStats.prevExpR)}
                    </td>
                    <td className="oa-excel-num oa-col-exp-total" style={{ textAlign: 'right' }}>
                      {formatUsdExcel(ytdStats.prevExpU, false, true)}
                    </td>
                    <td className="oa-excel-num oa-col-bal-total" style={{ textAlign: 'right' }}>
                      {formatRielWord(ytdStats.prevBalR)}
                    </td>
                    <td className="oa-excel-num oa-col-bal-total" style={{ textAlign: 'right' }}>
                      {formatUsdExcel(ytdStats.prevBalU, true)}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>
                      {toKhmerDigits(entriesWithRunning.length + 4)}
                    </td>
                    <td colSpan={3} style={{ textAlign: 'center' }}>
                      បូកយោងពីដើមឆ្នាំដល់ចុងខែនេះ
                    </td>
                    <td className="oa-excel-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRielWord(ytdStats.ytdIncR)}
                    </td>
                    <td className="oa-excel-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatUsdExcel(ytdStats.ytdIncU, true)}
                    </td>
                    <td className="oa-excel-num oa-col-exp-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRielWord(ytdStats.ytdExpR)}
                    </td>
                    <td className="oa-excel-num oa-col-exp-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatUsdExcel(ytdStats.ytdExpU, false, true)}
                    </td>
                    <td className="oa-excel-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRielWord(ytdStats.ytdBalR)}
                    </td>
                    <td className="oa-excel-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatUsdExcel(ytdStats.ytdBalU, true)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Exact 3-Column Stepped Signatures (Auto dates — Double-Click to customize if needed) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1.18fr',
                  gap: '12px',
                  marginTop: '10px',
                  textAlign: 'center',
                  fontSize: '13.5px',
                  lineHeight: 1.52
                }}
              >
                <div style={{ paddingTop: '22px' }}>
                  <div>បានឃើញ និង.......................</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    ព្រះគ្រូចៅអធិការ
                  </div>
                </div>
                <div style={{ paddingTop: '22px' }}>
                  <div>បានឃើញ និង.......................</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    ប្រធានគណៈកម្មការវត្ត
                  </div>
                  <div className="oa-moul-heading oa-sig-name-shift-right" style={{ marginTop: '38px', fontSize: '13px' }}>
                    <InlinePaperCell
                      value={incomeExpense.committeeChairman}
                      display={incomeExpense.committeeChairman}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.committeeChairman = val || 'ជួន សាវ៉ាន';
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <div>
                    <InlinePaperCell
                      value={activeLunarDate}
                      display={activeLunarDate}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.monthsData[activeMonthKey].lunarDate = val;
                        })
                      }
                    />
                  </div>
                  <div>
                    <InlinePaperCell
                      value={activeSolarDate}
                      display={activeSolarDate}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.monthsData[activeMonthKey].solarDate = val;
                        })
                      }
                    />
                  </div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    អ្នកធ្វើរបាយការណ៍
                  </div>
                  <div className="oa-moul-heading oa-sig-name-shift-right" style={{ marginTop: '38px', fontSize: '13px' }}>
                    <InlinePaperCell
                      value={reporterShortName}
                      display={reporterShortName}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.preparedBy = val
                            ? val.startsWith('ភិក្ខុ')
                              ? val
                              : `ភិក្ខុ ${val}`
                            : 'ភិក្ខុ យូ ផានិត';
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {viewSubMode === 'eom_bank' && (
            <>
              <h1 className="oa-a4-doc-title">
                ថវិកាសម្រាប់ដំណាច់{monthFullTitle}
              </h1>

              {/* Exact Unified Single-Box Table matching Excel 2026 Portrait A2:E25 */}
              <table className="oa-excel-table oa-excel-eom-table">
                <colgroup>
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '43%' }} />
                  <col style={{ width: '18%' }} />
                  <col style={{ width: '13%' }} />
                  <col style={{ width: '20%' }} />
                </colgroup>
                <tbody>
                  <tr>
                    <td colSpan={5} className="oa-moul-heading oa-excel-eom-section-row oa-col-inc-head">
                      ❖ អំពីចំណូល
                    </td>
                  </tr>
                  <tr>
                    <th rowSpan={2}>ល.រ</th>
                    <th rowSpan={2}>បរិយាយ</th>
                    <th colSpan={2} className="oa-col-inc-head">ចំនួនទឹកប្រាក់</th>
                    <th rowSpan={2}>ផ្សេងៗ</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លា</th>
                  </tr>
                  <tr
                    className={
                      isEomDepositEditing
                        ? 'oa-editing-active-row'
                        : `${!isHistoricalLocked ? 'oa-editable-data-row' : ''} ${
                            isEomDepositMobileSelected ? 'oa-m-row-selected' : ''
                          }`.trim()
                    }
                    onClick={isEomDepositEditing ? (e) => e.stopPropagation() : undefined}
                  >
                    <td style={{ textAlign: 'center' }}>១</td>
                    <td>ប្រាក់ដែលត្រូវដាក់ចូលក្នុងធនាគារ</td>
                    <td
                      className={`oa-excel-num oa-col-inc ${!isEomDepositEditing && !isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...(!isEomDepositEditing
                        ? getCellTriggerProps(() => startEomDepositRowEdit('bankDepositRiel'))
                        : {})}
                    >
                      {isEomDepositEditing ? (
                        <InlineCommaInput
                          value={editingRow.draft.bankDepositRiel}
                          autoFocus={editingRow.focusField === 'bankDepositRiel'}
                          onChangeRaw={(raw) => updateRowDraft({ bankDepositRiel: raw })}
                          onKeyDown={handleRowKeyDown}
                        />
                      ) : (
                        formatRielWord(eomDepositRiel)
                      )}
                    </td>
                    <td
                      className={`oa-excel-num oa-col-inc ${!isEomDepositEditing && !isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...(!isEomDepositEditing
                        ? getCellTriggerProps(() => startEomDepositRowEdit('bankDepositUsd'))
                        : {})}
                    >
                      {isEomDepositEditing ? (
                        <InlineCommaInput
                          allowDecimal
                          value={editingRow.draft.bankDepositUsd}
                          autoFocus={editingRow.focusField === 'bankDepositUsd'}
                          onChangeRaw={(raw) => updateRowDraft({ bankDepositUsd: raw })}
                          onKeyDown={handleRowKeyDown}
                        />
                      ) : (
                        formatUsdExcel(eomDepositUsd, false, true)
                      )}
                    </td>
                    <td className="oa-row-action-cell" style={{ textAlign: 'center' }}>
                      {isEomDepositEditing ? (
                        <div className="oa-row-edit-actions oa-no-print">
                          <button
                            type="button"
                            className="oa-row-save-btn"
                            title="រក្សាទុក (Enter)"
                            onClick={(e) => {
                              e.stopPropagation();
                              commitEditingRow();
                            }}
                          >
                            ✓
                          </button>
                          <button
                            type="button"
                            className="oa-row-cancel-btn"
                            title="បោះបង់ (Esc)"
                            onClick={(e) => {
                              e.stopPropagation();
                              cancelEditingRow();
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        hasCustomBankDeposit &&
                        !isHistoricalLocked && (
                          <button
                            type="button"
                            className="oa-paper-reset-chip oa-no-print"
                            title="ទាញប្រាក់ដាក់ធនាគារពីបញ្ជីខែវិញ"
                            onClick={(e) => {
                              e.stopPropagation();
                              mutateAppState((d) => {
                                d.incomeExpense.monthsData[activeMonthKey].customBankDeposit = false;
                              });
                            }}
                          >
                            ↺ Auto ពីបញ្ជីខែ
                          </button>
                        )
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={5} className="oa-moul-heading oa-excel-eom-section-row oa-col-exp-head">
                      ❖ អំពីចំណាយ ដែលត្រូវដកចេញពីធនាគារ
                    </td>
                  </tr>
                  <tr>
                    <th rowSpan={2}>ល.រ</th>
                    <th rowSpan={2}>បរិយាយ</th>
                    <th colSpan={2} className="oa-col-exp-head">ចំនួនទឹកប្រាក់</th>
                    <th rowSpan={2}>ផ្សេងៗ</th>
                  </tr>
                  <tr>
                    <th className="oa-col-exp-head">រៀល</th>
                    <th className="oa-col-exp-head">ដុល្លា</th>
                  </tr>

                  {withdrawList.map((w, idx) => {
                    const isRowEditing =
                      !isMobile && editingRow?.kind === 'withdraw' && editingRow.id === w.id;
                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'withdraw' && editingRow.id === w.id;

                    if (isRowEditing) {
                      return (
                        <tr
                          key={w.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                          <td>
                            <InlineTextInput
                              value={editingRow.draft.description}
                              placeholder="វាយបរិយាយចំណាយ..."
                              autoFocus={editingRow.focusField === 'description'}
                              onChange={(val) => {
                                const nextPatch = { description: val };
                                const autoAmt = findAutoFixedAmountRiel(val);
                                if (
                                  autoAmt > 0 &&
                                  !parseLiveCommaNumber(editingRow.draft.amountRiel, false)
                                ) {
                                  nextPatch.amountRiel = String(autoAmt);
                                }
                                updateRowDraft(nextPatch);
                              }}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td className="oa-excel-num">
                            <InlineCommaInput
                              value={editingRow.draft.amountRiel}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'amountRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ amountRiel: raw })}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td className="oa-excel-num">
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.amountUsd}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'amountUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ amountUsd: raw })}
                              onKeyDown={handleRowKeyDown}
                            />
                          </td>
                          <td className="oa-row-action-cell" style={{ verticalAlign: 'middle' }}>
                            <div className="oa-eom-row-note-stack oa-no-print">
                              <RoyalPopoverSelect
                                variant="paper"
                                tone={
                                  editingRow.draft.statusMode === 'paid'
                                    ? 'emerald'
                                    : editingRow.draft.statusMode === 'partial'
                                      ? 'rose'
                                      : 'amber'
                                }
                                columns={1}
                                menuWidth={222}
                                value={editingRow.draft.statusMode}
                                triggerIcon={
                                  editingRow.draft.statusMode === 'paid'
                                    ? '✓'
                                    : editingRow.draft.statusMode === 'partial'
                                      ? '◐'
                                      : '⏳'
                                }
                                triggerLabel={
                                  editingRow.draft.statusMode === 'paid'
                                    ? 'បានទូទាត់'
                                    : editingRow.draft.statusMode === 'partial'
                                      ? 'ទូទាត់ខ្លះ (ខ្វះ)'
                                      : 'គណៈកម្មការទទួល'
                                }
                                triggerTitle="ជ្រើសស្ថានភាពទូទាត់"
                                sectionLabel="ស្ថានភាពទូទាត់"
                                options={[
                                  {
                                    value: 'unpaid',
                                    icon: '⏳',
                                    label: 'គណៈកម្មការទទួល',
                                    tone: 'amber'
                                  },
                                  {
                                    value: 'paid',
                                    icon: '✓',
                                    label: 'បានទូទាត់',
                                    tone: 'emerald'
                                  },
                                  {
                                    value: 'partial',
                                    icon: '◐',
                                    label: 'ទូទាត់ខ្លះ (ខ្វះ)',
                                    tone: 'rose'
                                  }
                                ]}
                                onChange={(mode) => {
                                  if (mode === 'unpaid') {
                                    updateRowDraft({
                                      statusMode: 'unpaid',
                                      remainingRiel: '',
                                      note:
                                        editingRow.draft.note === '(បានទូទាត់)' ||
                                        editingRow.draft.note === '(បានទូទាត់ និងខ្វះ)' ||
                                        editingRow.draft.note.startsWith('(ទូទាត់ខ្លះ')
                                          ? ''
                                          : editingRow.draft.note
                                    });
                                  } else if (mode === 'paid') {
                                    updateRowDraft({
                                      statusMode: 'paid',
                                      remainingRiel: '',
                                      note: '(បានទូទាត់)'
                                    });
                                  } else {
                                    updateRowDraft({
                                      statusMode: 'partial',
                                      note: '(បានទូទាត់ និងខ្វះ)'
                                    });
                                  }
                                }}
                              />
                              {editingRow.draft.statusMode === 'partial' && (
                                <InlineCommaInput
                                  value={editingRow.draft.remainingRiel}
                                  placeholder="ប្រាក់ខ្វះ (៛)"
                                  onChangeRaw={(raw) => updateRowDraft({ remainingRiel: raw })}
                                  onKeyDown={handleRowKeyDown}
                                />
                              )}
                              <InlineTextInput
                                value={editingRow.draft.note}
                                align="center"
                                placeholder="ផ្សេងៗ..."
                                autoFocus={editingRow.focusField === 'note'}
                                onChange={(val) => updateRowDraft({ note: val })}
                                onKeyDown={handleRowKeyDown}
                              />
                            </div>
                            <div className="oa-row-edit-actions oa-no-print">
                              <button
                                type="button"
                                className="oa-row-save-btn"
                                title="រក្សាទុកជួរនេះ (Enter)"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  commitEditingRow();
                                }}
                              >
                                ✓
                              </button>
                              <button
                                type="button"
                                className="oa-row-cancel-btn"
                                title="បោះបង់ (Esc)"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cancelEditingRow();
                                }}
                              >
                                ✕
                              </button>
                              {isMobile && !isHistoricalLocked && (
                                <button
                                  type="button"
                                  className="oa-row-trash-btn"
                                  title="លុបជួរនេះ"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteWithdrawItem(w.id);
                                  }}
                                >
                                  🗑️
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr
                        key={w.id}
                        className={`oa-editable-data-row ${isMobileSelected ? 'oa-m-row-selected' : ''}`}
                      >
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          {...getCellTriggerProps(() => startWithdrawRowEdit(w, 'description'))}
                        >
                          {w.description || (
                            <span className="oa-inline-empty-placeholder oa-no-print">
                              វាយបរិយាយចំណាយ...
                            </span>
                          )}
                        </td>
                        <td
                          className={`oa-excel-num oa-col-exp ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startWithdrawRowEdit(w, 'amountRiel'))}
                        >
                          {w.amountRiel
                            ? formatRielWord(w.amountRiel)
                            : w.isRecurringDefault && !w.amountUsd
                              ? formatRielWord(0)
                              : ''}
                        </td>
                        <td
                          className={`oa-excel-num oa-col-exp ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startWithdrawRowEdit(w, 'amountUsd'))}
                        >
                          {w.amountUsd ? formatUsdExcel(w.amountUsd, false) : ''}
                        </td>
                        <td
                          className={`oa-row-action-cell ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{
                            textAlign: 'center',
                            fontSize: '11.5px',
                            whiteSpace: 'nowrap'
                          }}
                          {...getCellTriggerProps(() => startWithdrawRowEdit(w, 'note'))}
                        >
                          <span>{w.note}</span>
                          {!isHistoricalLocked && (
                            <button
                              type="button"
                              className="oa-row-delete-btn oa-no-print"
                              title="លុបជួរនេះ"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteWithdrawItem(w.id);
                              }}
                            >
                              ×
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', fontWeight: 700 }}>
                      សរុបប្រាក់ដែលត្រូវបើកពីធនាគារ
                    </td>
                    <td className="oa-excel-num oa-col-exp-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRielWord(totalBankWithdrawRiel)}
                    </td>
                    <td className="oa-excel-num oa-col-exp-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatUsdExcel(totalBankWithdrawUsd, false, true)}
                    </td>
                    <td />
                  </tr>
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', fontWeight: 700 }}>
                      ប្រាក់ដែលគណៈកម្មការវត្តត្រូវទទួលបាន
                    </td>
                    {committeeReceiveRiel === 0 && committeeReceiveUsd === 0 ? (
                      <>
                        <td className="oa-col-bal-total" style={{ textAlign: 'center', fontWeight: 700 }}>មិនមានទេ</td>
                        <td className="oa-col-bal-total" />
                      </>
                    ) : (
                      <>
                        <td className="oa-excel-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {committeeReceiveRiel ? formatRielWord(committeeReceiveRiel) : ''}
                        </td>
                        <td className="oa-excel-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {committeeReceiveUsd ? formatUsdExcel(committeeReceiveUsd, false) : ''}
                        </td>
                      </>
                    )}
                    <td />
                  </tr>
                </tbody>
              </table>

              {/* Exact 3-Step Stepped Triangle Signatures matching Excel 2026 EOM Portrait (10pt) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '14px',
                  marginTop: '14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  lineHeight: 1.55
                }}
              >
                <div style={{ paddingTop: '24px' }}>
                  <div>បានឃើញ និង.......................</div>
                  <div>{activeLunarDate}</div>
                  <div>{activeSolarDate}</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '3px' }}>
                    ប្រធានគណៈកម្មការវត្ត
                  </div>
                  <div className="oa-moul-heading oa-sig-name-shift-right" style={{ marginTop: '48px', fontSize: '13px' }}>
                    <InlinePaperCell
                      value={incomeExpense.committeeChairman}
                      display={incomeExpense.committeeChairman}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.committeeChairman = val || 'ជួន សាវ៉ាន';
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <div>
                    <InlinePaperCell
                      value={activeLunarDate}
                      display={activeLunarDate}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.monthsData[activeMonthKey].lunarDate = val;
                        })
                      }
                    />
                  </div>
                  <div>
                    <InlinePaperCell
                      value={activeSolarDate}
                      display={activeSolarDate}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.monthsData[activeMonthKey].solarDate = val;
                        })
                      }
                    />
                  </div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '3px' }}>
                    អ្នកធ្វើរបាយការណ៍
                  </div>
                  <div className="oa-eom-signature-slot">
                    {showReporterSignature && (
                      <img
                        src="/images/signature-reporter.png"
                        alt="ហត្ថលេខាអ្នកធ្វើរបាយការណ៍"
                        className="oa-eom-signature-img"
                      />
                    )}
                  </div>
                  <div className="oa-moul-heading oa-sig-name-shift-right" style={{ fontSize: '13px' }}>
                    <InlinePaperCell
                      value={reporterFullName}
                      display={reporterFullName}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.preparedBy = val || 'ភិក្ខុ យូ ផានិត';
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div
                style={{
                  textAlign: 'center',
                  marginTop: '12px',
                  fontSize: '13px',
                  lineHeight: 1.55
                }}
              >
                <div>បានឃើញ និង.......................</div>
                <div>{activeLunarDate}</div>
                <div>{activeSolarDate}</div>
                <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '3px' }}>
                  ព្រះគ្រូចៅអធិការ
                </div>
              </div>
            </>
          )}

          {viewSubMode === 'annual_2026' && (
            <>
              <h1 className="oa-a4-doc-title">
                តារាងតាមដានថវិកា ចំណូល-ចំណាយ ប្រចាំឆ្នាំ{activeYearKh}
              </h1>

              <table className="oa-excel-table oa-excel-annual-table">
                <colgroup>
                  <col style={{ width: '4.5%' }} />
                  <col style={{ width: '5.0%' }} />
                  <col style={{ width: '9.0%' }} />
                  <col style={{ width: '18.5%' }} />
                  <col style={{ width: '12.0%' }} />
                  <col style={{ width: '8.5%' }} />
                  <col style={{ width: '12.0%' }} />
                  <col style={{ width: '8.5%' }} />
                  <col style={{ width: '13.0%' }} />
                  <col style={{ width: '9.0%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th rowSpan={3}>ល.រ</th>
                    <th colSpan={2}>សក្ខីបត្រ</th>
                    <th rowSpan={3}>បរិយាយ</th>
                    <th colSpan={6}>ចំនួនទឹកប្រាក់</th>
                  </tr>
                  <tr>
                    <th rowSpan={2}>លេខ</th>
                    <th rowSpan={2}>ថ្ងៃ.ខែ.ឆ្នាំ</th>
                    <th colSpan={2} className="oa-col-inc-head">ចំណូល</th>
                    <th colSpan={2} className="oa-col-exp-head">ចំណាយ</th>
                    <th colSpan={2} className="oa-col-bal-head">នៅសល់</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លា</th>
                    <th className="oa-col-exp-head">រៀល</th>
                    <th className="oa-col-exp-head">ដុល្លា</th>
                    <th className="oa-col-bal-head">រៀល</th>
                    <th className="oa-col-bal-head">ដុល្លា</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ textAlign: 'center' }} />
                    <td style={{ textAlign: 'center' }} />
                    <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>01/01/{activeYear}</td>
                    <td>សមតុល្យដើមគ្រា</td>
                    <td className="oa-col-inc" />
                    <td className="oa-col-inc" />
                    <td className="oa-col-exp" />
                    <td className="oa-col-exp" />
                    <td className="oa-excel-num oa-col-bal" style={{ textAlign: 'right' }}>
                      {formatRielWord(annualOpeningRiel)}
                    </td>
                    <td className="oa-excel-num oa-col-bal" style={{ textAlign: 'right' }}>
                      {formatUsdExcel(annualOpeningUsd, true)}
                    </td>
                  </tr>
                  {annualRows.map((row, idx) => (
                    <tr key={idx}>
                      <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                      <td style={{ textAlign: 'center' }} />
                      <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>{row.date}</td>
                      <td>{row.month}</td>
                      <td className="oa-excel-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatRielWord(row.incomeRiel)}
                      </td>
                      <td className="oa-excel-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(row.incomeUsd, false, true)}
                      </td>
                      <td className="oa-excel-num oa-col-exp" style={{ textAlign: 'right' }}>
                        {formatRielWord(row.expenseRiel)}
                      </td>
                      <td className="oa-excel-num oa-col-exp" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(row.expenseUsd, false, true)}
                      </td>
                      <td className="oa-excel-num oa-col-bal" style={{ textAlign: 'right' }}>
                        {formatRielWord(row.balanceRiel)}
                      </td>
                      <td className="oa-excel-num oa-col-bal" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(row.balanceUsd, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* 3-Column Stepped Signatures matching បញ្ជីខែ with Auto End-of-Month/Year Dates */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1.18fr',
                  gap: '12px',
                  marginTop: '12px',
                  textAlign: 'center',
                  fontSize: '13.5px',
                  lineHeight: 1.52
                }}
              >
                <div style={{ paddingTop: '22px' }}>
                  <div>បានឃើញ និង.......................</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    ព្រះគ្រូចៅអធិការ
                  </div>
                </div>
                <div style={{ paddingTop: '22px' }}>
                  <div>បានឃើញ និង.......................</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    ប្រធានគណៈកម្មការវត្ត
                  </div>
                  <div className="oa-moul-heading oa-sig-name-shift-right" style={{ marginTop: '38px', fontSize: '13px' }}>
                    <InlinePaperCell
                      value={incomeExpense.committeeChairman}
                      display={incomeExpense.committeeChairman}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.committeeChairman = val || 'ជួន សាវ៉ាន';
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <div>
                    <InlinePaperCell
                      value={annualLunarDate}
                      display={annualLunarDate}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.annualLunarDate = val;
                        })
                      }
                    />
                  </div>
                  <div>
                    <InlinePaperCell
                      value={annualSolarDate}
                      display={annualSolarDate}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.annualSolarDate = val;
                        })
                      }
                    />
                  </div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    អ្នកធ្វើរបាយការណ៍
                  </div>
                  <div className="oa-moul-heading oa-sig-name-shift-right" style={{ marginTop: '38px', fontSize: '13px' }}>
                    <InlinePaperCell
                      value={reporterShortName}
                      display={reporterShortName}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.incomeExpense.preparedBy = val
                            ? val.startsWith('ភិក្ខុ')
                              ? val
                              : `ភិក្ខុ ${val}`
                            : 'ភិក្ខុ យូ ផានិត';
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {viewSubMode === 'annual_comparison' && (
            <>
              <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                {annualCompareLayout === 'monthly'
                  ? `របាយការណ៍ប្រៀបធៀប ស្ដីពី ថវិកាចំណូល-ចំណាយប្រចាំឆ្នាំ តាមខែ (${annualCompYearAKh}–${annualCompYearBKh})`
                  : `របាយការណ៍ប្រៀបធៀប ស្ដីពី ថវិកាចំណូល-ចំណាយប្រចាំឆ្នាំ (${annualCompYearAKh}–${annualCompYearBKh})`}
              </h1>

              {annualCompareLayout === 'summary' ? (
                <table className="oa-cer-table oa-cer-dense">
                  <thead>
                    <tr>
                      <th rowSpan={2}>ឆ្នាំ</th>
                      <th colSpan={2} className="oa-col-bal-head">សមតុល្យដើមគ្រា</th>
                      <th colSpan={2} className="oa-col-inc-head">ចំណូលសរុបប្រចាំឆ្នាំ</th>
                      <th colSpan={2} className="oa-col-exp-head">ចំណាយសរុបប្រចាំឆ្នាំ</th>
                      <th colSpan={2} className="oa-col-bal-head">នៅសល់ចុងឆ្នាំ</th>
                    </tr>
                    <tr>
                      <th className="oa-col-bal-head">រៀល</th>
                      <th className="oa-col-bal-head">ដុល្លារ</th>
                      <th className="oa-col-inc-head">រៀល</th>
                      <th className="oa-col-inc-head">ដុល្លារ</th>
                      <th className="oa-col-exp-head">រៀល</th>
                      <th className="oa-col-exp-head">ដុល្លារ</th>
                      <th className="oa-col-bal-head">រៀល</th>
                      <th className="oa-col-bal-head">ដុល្លារ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {annualCompData.summaryRows.map((r, i) => (
                      <tr key={`${r.year}-${i}`}>
                        <td className="oa-cer-date" style={{ textAlign: 'center', fontWeight: 700 }}>
                          {r.year}
                        </td>
                        <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right' }}>
                          {formatRiel(r.openingRiel)}
                        </td>
                        <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right' }}>
                          {formatUsd(r.openingUsd)}
                        </td>
                        <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                          {formatRiel(r.totalIncomeRiel)}
                        </td>
                        <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                          {formatUsd(r.totalIncomeUsd)}
                        </td>
                        <td className="oa-cer-num oa-col-exp" style={{ textAlign: 'right' }}>
                          {formatRiel(r.totalExpenseRiel)}
                        </td>
                        <td className="oa-cer-num oa-col-exp" style={{ textAlign: 'right' }}>
                          {formatUsd(r.totalExpenseUsd)}
                        </td>
                        <td
                          className="oa-cer-num oa-col-bal-total"
                          style={{ textAlign: 'right', fontWeight: 700 }}
                        >
                          {formatRiel(r.closingRiel)}
                        </td>
                        <td
                          className="oa-cer-num oa-col-bal-total"
                          style={{ textAlign: 'right', fontWeight: 700 }}
                        >
                          {formatUsd(r.closingUsd)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="oa-cer-table oa-cer-dense">
                  <thead>
                    <tr>
                      <th rowSpan={2} style={{ width: '4.5%' }}>ល.រ</th>
                      <th rowSpan={2} style={{ width: '11.5%' }}>ខែ</th>
                      <th colSpan={3} className="oa-col-inc-head">ប្រៀបធៀបចំណូល (៛ / $)</th>
                      <th colSpan={3} className="oa-col-exp-head">ប្រៀបធៀបចំណាយ (៛ / $)</th>
                    </tr>
                    <tr>
                      <th className="oa-col-inc-head">ឆ្នាំ {annualCompYearAKh}</th>
                      <th className="oa-col-inc-head">ឆ្នាំ {annualCompYearBKh}</th>
                      <th className="oa-col-bal-head">កើន/ថយ</th>
                      <th className="oa-col-exp-head">ឆ្នាំ {annualCompYearAKh}</th>
                      <th className="oa-col-exp-head">ឆ្នាំ {annualCompYearBKh}</th>
                      <th className="oa-col-bal-head">កើន/ថយ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {annualCompData.monthlyRows.map((m) => (
                      <tr key={m.monthIndex}>
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(m.monthIndex)}</td>
                        <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{m.monthLabel}</td>
                        <td className="oa-col-inc" style={{ textAlign: 'right' }}>
                          <span className="oa-nowrap-chunk">{formatRiel(m.incARiel)}</span>
                          {m.incAUsd ? <>{' / '}<span className="oa-nowrap-chunk">{formatUsd(m.incAUsd)}</span></> : null}
                        </td>
                        <td className="oa-col-inc" style={{ textAlign: 'right' }}>
                          <span className="oa-nowrap-chunk">{formatRiel(m.incBRiel)}</span>
                          {m.incBUsd ? <>{' / '}<span className="oa-nowrap-chunk">{formatUsd(m.incBUsd)}</span></> : null}
                        </td>
                        <td
                          className={m.incDiffRiel < 0 ? 'oa-col-exp-total' : 'oa-col-inc-total'}
                          style={{ textAlign: 'right', fontWeight: 700 }}
                        >
                          <span className="oa-nowrap-chunk">{formatSignedRielCompact(m.incDiffRiel)}</span>
                          {m.incDiffUsd !== 0 ? (
                            <>{' / '}<span className="oa-nowrap-chunk">{formatSignedUsdCompact(m.incDiffUsd)}</span></>
                          ) : null}
                        </td>
                        <td className="oa-col-exp" style={{ textAlign: 'right' }}>
                          <span className="oa-nowrap-chunk">{formatRiel(m.expARiel)}</span>
                          {m.expAUsd ? <>{' / '}<span className="oa-nowrap-chunk">{formatUsd(m.expAUsd)}</span></> : null}
                        </td>
                        <td className="oa-col-exp" style={{ textAlign: 'right' }}>
                          <span className="oa-nowrap-chunk">{formatRiel(m.expBRiel)}</span>
                          {m.expBUsd ? <>{' / '}<span className="oa-nowrap-chunk">{formatUsd(m.expBUsd)}</span></> : null}
                        </td>
                        <td
                          className={m.expDiffRiel > 0 ? 'oa-col-exp-total' : 'oa-col-inc-total'}
                          style={{ textAlign: 'right', fontWeight: 700 }}
                        >
                          <span className="oa-nowrap-chunk">{formatSignedRielCompact(m.expDiffRiel)}</span>
                          {m.expDiffUsd !== 0 ? (
                            <>{' / '}<span className="oa-nowrap-chunk">{formatSignedUsdCompact(m.expDiffUsd)}</span></>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'center', fontWeight: 700 }}>
                        សរុបប្រចាំឆ្នាំ
                      </td>
                      <td className="oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                        <span className="oa-nowrap-chunk">{formatRiel(annualCompData.monthlyTotals.incARiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(annualCompData.monthlyTotals.incAUsd)}</span>
                      </td>
                      <td className="oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                        <span className="oa-nowrap-chunk">{formatRiel(annualCompData.monthlyTotals.incBRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(annualCompData.monthlyTotals.incBUsd)}</span>
                      </td>
                      <td className="oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                        <span className="oa-nowrap-chunk">{formatSignedRielCompact(annualCompData.monthlyTotals.incDiffRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatSignedUsdCompact(annualCompData.monthlyTotals.incDiffUsd)}</span>
                      </td>
                      <td className="oa-col-exp-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                        <span className="oa-nowrap-chunk">{formatRiel(annualCompData.monthlyTotals.expARiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(annualCompData.monthlyTotals.expAUsd)}</span>
                      </td>
                      <td className="oa-col-exp-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                        <span className="oa-nowrap-chunk">{formatRiel(annualCompData.monthlyTotals.expBRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(annualCompData.monthlyTotals.expBUsd)}</span>
                      </td>
                      <td className="oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                        <span className="oa-nowrap-chunk">{formatSignedRielCompact(annualCompData.monthlyTotals.expDiffRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatSignedUsdCompact(annualCompData.monthlyTotals.expDiffUsd)}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1.18fr',
                  gap: '12px',
                  marginTop: '14px',
                  textAlign: 'center',
                  fontSize: '13.5px',
                  lineHeight: 1.52
                }}
              >
                <div style={{ paddingTop: '22px' }}>
                  <div>បានឃើញ និង.......................</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    ព្រះគ្រូចៅអធិការ
                  </div>
                </div>
                <div style={{ paddingTop: '22px' }}>
                  <div>បានឃើញ និង.......................</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    ប្រធានគណៈកម្មការវត្ត
                  </div>
                  <div className="oa-moul-heading oa-sig-name-shift-right" style={{ marginTop: '38px', fontSize: '13px' }}>
                    {incomeExpense.committeeChairman || 'ជួន សាវ៉ាន'}
                  </div>
                </div>
                <div>
                  <div>{annualLunarDate}</div>
                  <div>{annualSolarDate}</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                    អ្នកធ្វើរបាយការណ៍
                  </div>
                  <div className="oa-moul-heading oa-sig-name-shift-right" style={{ marginTop: '38px', fontSize: '13px' }}>
                    {reporterShortName}
                  </div>
                </div>
              </div>
            </>
          )}
        </A4SheetScaler>

        <QuickCaptureModal
          isOpen={showQuickCapture}
          onClose={() => onCloseQuickCapture && onCloseQuickCapture()}
          activeMonthKey={activeMonthKey}
          monthsData={monthsData}
          existingEntries={currentMonth.entries || []}
          defaultSyncEom={true}
          onCommitBatch={handleCommitQuickCaptureBatch}
        />

        {renderBudgetMobileSheet()}

        {isMobile && mobileLetterForm?.kind === 'annual_meta' && (
          <MobileBottomSheetEditor
            isOpen
            peekPaper={false}
            title="កែកាលបរិច្ឆេទ និងហត្ថលេខាប្រចាំឆ្នាំ"
            subtitle={`តារាងតាមដានថវិកា ប្រចាំឆ្នាំ${activeYearKh}`}
            icon={<Pencil size={16} strokeWidth={2.2} />}
            onClose={() => setMobileLetterForm(null)}
            onSave={() => {
              const fd = mobileLetterForm.draft;
              mutateAppState((d) => {
                d.incomeExpense.annualLunarDate = String(fd.annualLunarDate || '').trim();
                d.incomeExpense.annualSolarDate = String(fd.annualSolarDate || '').trim();
                d.incomeExpense.committeeChairman =
                  String(fd.committeeChairman || '').trim() || 'ជួន សាវ៉ាន';
                const cleanPrep = String(fd.preparedBy || '').trim();
                d.incomeExpense.preparedBy = cleanPrep
                  ? cleanPrep.startsWith('ភិក្ខុ')
                    ? cleanPrep
                    : `ភិក្ខុ ${cleanPrep}`
                  : 'ភិក្ខុ យូ ផានិត';
              });
              setMobileLetterForm(null);
            }}
          >
            <MobileSheetTextInput
              label="ថ្ងៃខែឆ្នាំចន្ទគតិ"
              value={mobileLetterForm.draft.annualLunarDate}
              placeholder="ថ្ងៃ... ខែ... ឆ្នាំ... ព.ស. ..."
              onChange={(val) =>
                setMobileLetterForm((prev) =>
                  prev ? { ...prev, draft: { ...prev.draft, annualLunarDate: val } } : prev
                )
              }
            />
            <MobileSheetTextInput
              label="ថ្ងៃខែឆ្នាំសុរិយគតិ"
              value={mobileLetterForm.draft.annualSolarDate}
              placeholder="វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែធ្នូ ឆ្នាំ..."
              onChange={(val) =>
                setMobileLetterForm((prev) =>
                  prev ? { ...prev, draft: { ...prev.draft, annualSolarDate: val } } : prev
                )
              }
            />
            <div className="oa-mbs-grid-2">
              <MobileSheetTextInput
                label="ប្រធានគណៈកម្មការវត្ត"
                value={mobileLetterForm.draft.committeeChairman}
                placeholder="ជួន សាវ៉ាន"
                onChange={(val) =>
                  setMobileLetterForm((prev) =>
                    prev ? { ...prev, draft: { ...prev.draft, committeeChairman: val } } : prev
                  )
                }
              />
              <MobileSheetTextInput
                label="អ្នកធ្វើរបាយការណ៍"
                value={mobileLetterForm.draft.preparedBy}
                placeholder="យូ ផានិត"
                onChange={(val) =>
                  setMobileLetterForm((prev) =>
                    prev ? { ...prev, draft: { ...prev.draft, preparedBy: val } } : prev
                  )
                }
              />
            </div>
          </MobileBottomSheetEditor>
        )}
      </div>
    );
  }

  // ==========================================================================
  // VIEW 2: [ 📝 ស្នើសុំថវិកា ] — Per-Month Paper-First Direct Inline Editing
  // ==========================================================================
  const isAuthenticDec2025 = activeYear === '2025' && activeMonthIdx === 12;
  const savedMonthReq = currentMonth.budgetRequest || {};
  const liveMonthAmount = formatBudgetRequestAmount(
    monthTotals.expenseRiel,
    monthTotals.expenseUsd
  );

  const savedParsed = savedMonthReq.amountNumbers
    ? parseAmountTextToValues(savedMonthReq.amountNumbers)
    : null;
  const isStaleMismatchedCustom =
    Boolean(savedMonthReq.customAmount) &&
    Boolean(savedParsed) &&
    savedParsed.riel === 0 &&
    savedParsed.usd === 0 &&
    (monthTotals.expenseRiel > 0 || monthTotals.expenseUsd > 0) &&
    Boolean(savedMonthReq.amountWords) &&
    savedMonthReq.amountWords !== savedParsed.formattedWords;
  const hasCustomAmount = Boolean(savedMonthReq.customAmount) && !isStaleMismatchedCustom;
  const defaultAmountNumbers = isAuthenticDec2025
    ? budgetRequest.amountNumbers || '២,៨៥៥,០០០ ៛'
    : liveMonthAmount.amountNumbers;
  const defaultAmountWords = isAuthenticDec2025
    ? budgetRequest.amountWords || 'ពីរលាន ប្រាំបីរយហាសិបប្រាំពាន់រៀលគត់'
    : liveMonthAmount.amountWords;
  const defaultReasonText = isAuthenticDec2025
    ? budgetRequest.reasonText || 'ដើម្បីចំណាយបង់ភ្លើង និងទូទាត់ចំណាយប្រចាំខែ'
    : `ដើម្បីចំណាយបង់ភ្លើង និងទូទាត់ចំណាយប្រចាំ${monthFullTitle}។`;

  const activeMonthBudgetReq = {
    docTitle: savedMonthReq.docTitle ?? budgetRequest.docTitle ?? 'លិខិតស្នើសុំថវិកា',
    requesterName: savedMonthReq.requesterName ?? budgetRequest.requesterName ?? 'ជួន សាវ៉ាន',
    requesterRole:
      savedMonthReq.requesterRole ??
      budgetRequest.requesterRole ??
      'ប្រធានគណៈកម្មការសាងសង់សាលានិច្ចភត្តវត្តខេមវ័ន (បឹងស្នាយ)',
    viaLine: savedMonthReq.viaLine ?? budgetRequest.viaLine ?? 'ប្រធានគណៈកម្មការវត្ត',
    amountNumbers:
      hasCustomAmount && savedMonthReq.amountNumbers !== undefined
        ? savedMonthReq.amountNumbers
        : defaultAmountNumbers,
    amountWords:
      hasCustomAmount && savedMonthReq.amountWords !== undefined
        ? savedMonthReq.amountWords
        : defaultAmountWords,
    reasonText: savedMonthReq.reasonText ?? defaultReasonText,
    closingText:
      savedMonthReq.closingText ??
      budgetRequest.closingText ??
      'អាស្រ័យដូចកម្មវត្ថុខាងលើ និងមូលហេតុនេះ សូមព្រះគ្រូចៅអធិការ មេត្តាសម្រេច និងអនុញ្ញាតដោយក្តីអនុគ្រោះ ។',
    lunarDate:
      savedMonthReq.lunarDate ??
      (isAuthenticDec2025 && budgetRequest.lunarDate ? budgetRequest.lunarDate : activeLunarDate),
    solarDate:
      savedMonthReq.solarDate ??
      (isAuthenticDec2025 && budgetRequest.solarDate
        ? budgetRequest.solarDate
        : autoMonthDates.letterSolarDate),
    reporterName:
      savedMonthReq.reporterName ??
      incomeExpense.preparedBy ??
      budgetRequest.reporterName ??
      'ភិក្ខុ យូ ផានិត',
    chairmanName:
      savedMonthReq.chairmanName ??
      incomeExpense.committeeChairman ??
      budgetRequest.chairmanName ??
      'ជួន សាវ៉ាន',
    abbotTitle: savedMonthReq.abbotTitle ?? budgetRequest.abbotTitle ?? 'ព្រះគ្រូចៅអធិការវត្ត'
  };

  openBudgetReqFormRef.current = () => {
    setMobileLetterForm({
      kind: 'budget_req',
      draft: {
        ...activeMonthBudgetReq,
        customAmountTouched: false,
        resyncedToMonthTotal: false
      }
    });
  };

  const updateReqField = (key, val) => {
    mutateAppState((d) => {
      const m = d.incomeExpense?.monthsData?.[activeMonthKey];
      if (!m) return;
      if (!m.budgetRequest) m.budgetRequest = {};

      if (key === 'amountNumbers') {
        m.budgetRequest.customAmount = true;
        const parsed = parseAmountTextToValues(val);
        m.budgetRequest.amountNumbers = parsed ? parsed.formattedNumbers : val;
        if (parsed) {
          m.budgetRequest.amountWords = parsed.formattedWords;
        }
      } else if (key === 'amountWords') {
        m.budgetRequest.customAmount = true;
        m.budgetRequest.amountWords = val;
        const parsed = parseKhmerWordsToAmounts(val);
        if (parsed) {
          m.budgetRequest.amountNumbers = parsed.formattedNumbers;
        }
      } else {
        m.budgetRequest[key] = val;
      }

      if (isAuthenticDec2025 && d.budgetRequest) {
        if (key === 'amountNumbers' || key === 'amountWords') {
          if (m.budgetRequest.amountNumbers !== undefined) {
            d.budgetRequest.amountNumbers = m.budgetRequest.amountNumbers;
          }
          if (m.budgetRequest.amountWords !== undefined) {
            d.budgetRequest.amountWords = m.budgetRequest.amountWords;
          }
        } else {
          d.budgetRequest[key] = val;
        }
      }
    });
  };

  const handleLiveAmountNumbersChange = (raw) => {
    const parsed = parseAmountTextToValues(raw);
    if (parsed) {
      setLiveAmountPreview({ source: 'numbers', amountWords: parsed.formattedWords });
    }
  };

  const handleLiveAmountWordsChange = (raw) => {
    const parsed = parseKhmerWordsToAmounts(raw);
    if (parsed) {
      setLiveAmountPreview({ source: 'words', amountNumbers: parsed.formattedNumbers });
    }
  };

  const handleSyncReqFromMonthTotal = () => {
    mutateAppState((d) => {
      const m = d.incomeExpense?.monthsData?.[activeMonthKey];
      if (!m) return;
      if (!m.budgetRequest) m.budgetRequest = {};
      m.budgetRequest.amountNumbers = liveMonthAmount.amountNumbers;
      m.budgetRequest.amountWords = liveMonthAmount.amountWords;
      m.budgetRequest.customAmount = isAuthenticDec2025 ? true : false;
      if (isAuthenticDec2025 && d.budgetRequest) {
        d.budgetRequest.amountNumbers = liveMonthAmount.amountNumbers;
        d.budgetRequest.amountWords = liveMonthAmount.amountWords;
      }
    });
  };

  const canResyncAmount =
    !isHistoricalLocked &&
    (hasCustomAmount ||
      (isAuthenticDec2025 && activeMonthBudgetReq.amountNumbers !== liveMonthAmount.amountNumbers));

  const budgetReqToolbarControls = (
    <div className="oa-paper-toolbar-controls">
      {periodComboControl}

      {!isMobile && canResyncAmount && (
        <button
          type="button"
          className="oa-desk-zoom-btn oa-paper-action-btn"
          onClick={handleSyncReqFromMonthTotal}
          title={`ទាញសរុបចំណាយប្រចាំ${monthFullTitle} (${liveMonthAmount.amountNumbers})`}
        >
          ↻ ទាញសរុបខែនេះ
        </button>
      )}
    </div>
  );

  const mobileResyncAction =
    isMobile && canResyncAmount ? (
      <button
        type="button"
        className="oa-m-add-row-btn oa-m-resync-btn"
        onClick={(e) => {
          e.stopPropagation();
          handleSyncReqFromMonthTotal();
        }}
        title={`ទាញសរុបចំណាយប្រចាំ${monthFullTitle} (${liveMonthAmount.amountNumbers})`}
      >
        <RefreshCw size={14} strokeWidth={2.3} />
        <span>ទាញសរុបខែនេះ</span>
      </button>
    ) : null;

  const budgetReqExportTitle = `លិខិតស្នើសុំថវិកាប្រចាំ${monthFullTitle}`;

  return (
    <div className="oa-split-layout oa-paper-only">
      <A4SheetScaler
        title={budgetReqExportTitle}
        pdfFileName={`${budgetReqExportTitle}.pdf`}
        orientation="portrait"
        headerControls={budgetReqToolbarControls}
        paperSideControl={paperRightEdgeTabs}
        mobileHeroSummary={mobileHeroSummary}
        mobileSubModeBar={buildMobileSubModeBar(mobileResyncAction)}
        sheetClassName="oa-budget-request-sheet"
      >
        {/* Exact XML match: Left centered Moul block + Center Kingdom Motto */}
        <WatKhemavanHeader
          leftLines={['គណៈកម្មការវត្តខេមវ័ន (បឹងស្នាយ)', 'ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
          leftCentered={true}
          leftIsMoulFirst={true}
        />

        <h1 className="oa-a4-doc-title" style={{ marginTop: '4px', marginBottom: '12px' }}>
          <InlinePaperCell
            value={activeMonthBudgetReq.docTitle}
            display={activeMonthBudgetReq.docTitle}
            align="center"
            disabled={isHistoricalLocked}
            isMobile={isMobile}
            onCommit={(val) => updateReqField('docTitle', val)}
          />
        </h1>

        <div style={{ textIndent: '42px', lineHeight: 1.9, marginBottom: '6px' }}>
          ខ្ញុំព្រះករុណាព្រះនាម{' '}
          <strong>
            <InlinePaperCell
              value={activeMonthBudgetReq.requesterName}
              display={activeMonthBudgetReq.requesterName}
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateReqField('requesterName', val)}
            />
          </strong>{' '}
          ជា
          <InlinePaperCell
            value={activeMonthBudgetReq.requesterRole}
            display={activeMonthBudgetReq.requesterRole}
            disabled={isHistoricalLocked}
            isMobile={isMobile}
            onCommit={(val) => updateReqField('requesterRole', val)}
          />
          ។
        </div>

        <div style={{ textAlign: 'center', margin: '10px 0 12px' }}>
          <div className="oa-moul-heading" style={{ fontSize: '14px' }}>
            សូមក្រាបថ្វាយបង្គំ
          </div>
          <div className="oa-moul-heading" style={{ fontSize: '14px', marginTop: '2px' }}>
            ព្រះគ្រូចៅអធិការជាទីគោរពសក្ការៈ
          </div>
        </div>

        <div style={{ marginBottom: '4px' }}>
          <div className="oa-budget-req-meta-row">
            <span className="oa-moul-heading oa-budget-req-meta-label">
              តាមរយៈ
            </span>
            <span className="oa-budget-req-meta-colon">៖</span>
            <div className="oa-budget-req-meta-value">
              <InlinePaperCell
                value={activeMonthBudgetReq.viaLine}
                display={activeMonthBudgetReq.viaLine}
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateReqField('viaLine', val)}
              />
            </div>
          </div>
          <div className="oa-budget-req-meta-row">
            <span className="oa-moul-heading oa-budget-req-meta-label">
              កម្មវត្ថុ
            </span>
            <span className="oa-budget-req-meta-colon">៖</span>
            <div className="oa-budget-req-meta-value">
              សំណើសុំបច្ច័យចំនួន{' '}
              <strong>
                <InlinePaperCell
                  value={activeMonthBudgetReq.amountNumbers}
                  display={
                    liveAmountPreview?.source === 'words'
                      ? liveAmountPreview.amountNumbers
                      : activeMonthBudgetReq.amountNumbers
                  }
                  autoCommaText
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onLiveChange={handleLiveAmountNumbersChange}
                  onCancel={() => setLiveAmountPreview(null)}
                  onEditEnd={() => setLiveAmountPreview(null)}
                  onCommit={(val) => {
                    setLiveAmountPreview(null);
                    updateReqField('amountNumbers', val);
                  }}
                />
              </strong>{' '}
              ជាអក្សរ (
              <strong>
                <InlinePaperCell
                  value={activeMonthBudgetReq.amountWords}
                  display={
                    liveAmountPreview?.source === 'numbers'
                      ? liveAmountPreview.amountWords
                      : activeMonthBudgetReq.amountWords
                  }
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onLiveChange={handleLiveAmountWordsChange}
                  onCancel={() => setLiveAmountPreview(null)}
                  onEditEnd={() => setLiveAmountPreview(null)}
                  onCommit={(val) => {
                    setLiveAmountPreview(null);
                    updateReqField('amountWords', val);
                  }}
                />
              </strong>
              )
            </div>
          </div>
          <div className="oa-budget-req-meta-row">
            <span className="oa-moul-heading oa-budget-req-meta-label">
              មូលហេតុ
            </span>
            <span className="oa-budget-req-meta-colon">៖</span>
            <div className="oa-budget-req-meta-value">
              <InlinePaperRichBlock
                label="មូលហេតុនៃការស្នើសុំថវិកា"
                text={activeMonthBudgetReq.reasonText}
                noIndent
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateReqField('reasonText', val)}
              />
            </div>
          </div>
        </div>

        {/* Dotted line matching P12 in លិខិតស្នើសុំថវិកាដំណាច់ខែ_ធ្នូ.docx */}
        <div
          style={{
            borderBottom: '1px dotted #000000',
            height: '22px',
            marginBottom: '14px'
          }}
        />

        <InlinePaperRichBlock
          label="សេចក្ដីបញ្ចប់"
          text={activeMonthBudgetReq.closingText}
          disabled={isHistoricalLocked}
          isMobile={isMobile}
          onCommit={(val) => updateReqField('closingText', val)}
        />

        {/* Exact 3-Step Stepped Signatures matching XML (y=17.2mm, y=34.2mm, y=83.4mm) */}
        <div style={{ marginTop: '14px', fontSize: '13px', lineHeight: 1.7 }}>
          {/* Step 1: Top Right — អ្នកធ្វើរបាយការណ៍ */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ width: '54%', textAlign: 'center' }}>
              <div>
                <InlinePaperCell
                  value={activeMonthBudgetReq.lunarDate}
                  display={activeMonthBudgetReq.lunarDate}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateReqField('lunarDate', val)}
                />
              </div>
              <div>
                <InlinePaperCell
                  value={activeMonthBudgetReq.solarDate}
                  display={activeMonthBudgetReq.solarDate}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateReqField('solarDate', val)}
                />
              </div>
              <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                អ្នកធ្វើរបាយការណ៍
              </div>
              <div className="oa-moul-heading oa-sig-name-shift-right" style={{ fontSize: '13px', marginTop: '44px' }}>
                <InlinePaperCell
                  value={activeMonthBudgetReq.reporterName}
                  display={activeMonthBudgetReq.reporterName}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateReqField('reporterName', val)}
                />
              </div>
            </div>
          </div>

          {/* Step 2: Mid Left — ប្រធានគណៈកម្មការ */}
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '-6px' }}>
            <div style={{ width: '52%', textAlign: 'center' }}>
              <div>បានឃើញ និង……………………………</div>
              <div>{activeMonthBudgetReq.lunarDate}</div>
              <div>{activeMonthBudgetReq.solarDate}</div>
              <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                ប្រធានគណៈកម្មការ
              </div>
              <div className="oa-moul-heading oa-sig-name-shift-right" style={{ fontSize: '13px', marginTop: '44px' }}>
                <InlinePaperCell
                  value={activeMonthBudgetReq.chairmanName}
                  display={activeMonthBudgetReq.chairmanName}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateReqField('chairmanName', val)}
                />
              </div>
            </div>
          </div>

          {/* Step 3: Bottom Right — ព្រះគ្រូចៅអធិការវត្ត */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
            <div style={{ width: '52%', textAlign: 'center' }}>
              <div>បានឃើញ និង…………………….</div>
              <div>{activeMonthBudgetReq.lunarDate}</div>
              <div>{activeMonthBudgetReq.solarDate}</div>
              <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '2px' }}>
                <InlinePaperCell
                  value={activeMonthBudgetReq.abbotTitle}
                  display={activeMonthBudgetReq.abbotTitle}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateReqField('abbotTitle', val)}
                />
              </div>
            </div>
          </div>
        </div>
      </A4SheetScaler>

      <QuickCaptureModal
        isOpen={showQuickCapture}
        onClose={() => onCloseQuickCapture && onCloseQuickCapture()}
        activeMonthKey={activeMonthKey}
        monthsData={monthsData}
        existingEntries={currentMonth.entries || []}
        defaultSyncEom={true}
        onCommitBatch={handleCommitQuickCaptureBatch}
      />

      {isMobile && mobileLetterForm?.kind === 'budget_req' && (
        <MobileBottomSheetEditor
          isOpen
          peekPaper={false}
          title="កែលិខិតស្នើសុំថវិកា"
          subtitle={monthFullTitle}
          icon={<Pencil size={16} strokeWidth={2.2} />}
          onClose={() => setMobileLetterForm(null)}
          onSave={() => {
            const fd = mobileLetterForm.draft;
            mutateAppState((d) => {
              const m = d.incomeExpense?.monthsData?.[activeMonthKey];
              if (!m) return;
              if (!m.budgetRequest) m.budgetRequest = {};

              const fields = [
                'docTitle',
                'requesterName',
                'requesterRole',
                'viaLine',
                'reasonText',
                'closingText',
                'lunarDate',
                'solarDate',
                'reporterName',
                'chairmanName',
                'abbotTitle'
              ];
              fields.forEach((k) => {
                m.budgetRequest[k] = String(fd[k] ?? '').trim();
              });

              if (fd.resyncedToMonthTotal) {
                m.budgetRequest.amountNumbers = liveMonthAmount.amountNumbers;
                m.budgetRequest.amountWords = liveMonthAmount.amountWords;
                m.budgetRequest.customAmount = isAuthenticDec2025 ? true : false;
              } else if (fd.customAmountTouched) {
                m.budgetRequest.customAmount = true;
                const parsedNum = parseAmountTextToValues(fd.amountNumbers);
                m.budgetRequest.amountNumbers = parsedNum
                  ? parsedNum.formattedNumbers
                  : String(fd.amountNumbers || '').trim();
                m.budgetRequest.amountWords = String(fd.amountWords || '').trim();
              }

              if (isAuthenticDec2025 && d.budgetRequest) {
                fields.forEach((k) => {
                  d.budgetRequest[k] = m.budgetRequest[k];
                });
                if (m.budgetRequest.amountNumbers !== undefined) {
                  d.budgetRequest.amountNumbers = m.budgetRequest.amountNumbers;
                }
                if (m.budgetRequest.amountWords !== undefined) {
                  d.budgetRequest.amountWords = m.budgetRequest.amountWords;
                }
              }
            });
            setMobileLetterForm(null);
          }}
        >
          <div className="oa-mbs-form-section-head">
            <span>ទឹកប្រាក់ស្នើសុំ</span>
            {!isHistoricalLocked && (
              <button
                type="button"
                className="oa-mbs-sync-pill"
                onClick={() =>
                  setMobileLetterForm((prev) =>
                    prev
                      ? {
                          ...prev,
                          draft: {
                            ...prev.draft,
                            amountNumbers: liveMonthAmount.amountNumbers,
                            amountWords: liveMonthAmount.amountWords,
                            customAmountTouched: false,
                            resyncedToMonthTotal: true
                          }
                        }
                      : prev
                  )
                }
              >
                <RefreshCw size={12} strokeWidth={2.4} />
                <span>ទាញសរុបខែនេះ</span>
              </button>
            )}
          </div>

          <MobileSheetTextInput
            label="ចំនួនទឹកប្រាក់ (ជាលេខ)"
            value={mobileLetterForm.draft.amountNumbers}
            placeholder="ឧ. ២,៨៥៥,០០០ ៛"
            onChange={(val) => {
              const formatted = formatLiveCurrencyTextCommas(val);
              const parsed = parseAmountTextToValues(formatted);
              setMobileLetterForm((prev) =>
                prev
                  ? {
                      ...prev,
                      draft: {
                        ...prev.draft,
                        amountNumbers: formatted,
                        amountWords: parsed ? parsed.formattedWords : prev.draft.amountWords,
                        customAmountTouched: true,
                        resyncedToMonthTotal: false
                      }
                    }
                  : prev
              );
            }}
          />

          <MobileSheetTextInput
            label="ចំនួនទឹកប្រាក់ (ជាអក្សរ)"
            value={mobileLetterForm.draft.amountWords}
            placeholder="វាយចំនួនទឹកប្រាក់ជាអក្សរខ្មែរ..."
            onChange={(val) => {
              const parsed = parseKhmerWordsToAmounts(val);
              setMobileLetterForm((prev) =>
                prev
                  ? {
                      ...prev,
                      draft: {
                        ...prev.draft,
                        amountWords: val,
                        amountNumbers: parsed ? parsed.formattedNumbers : prev.draft.amountNumbers,
                        customAmountTouched: true,
                        resyncedToMonthTotal: false
                      }
                    }
                  : prev
              );
            }}
          />

          <div className="oa-mbs-field">
            <span className="oa-mbs-label">មូលហេតុ</span>
            <KhmerRichTextarea
              label=""
              value={mobileLetterForm.draft.reasonText}
              onChange={(val) =>
                setMobileLetterForm((prev) =>
                  prev ? { ...prev, draft: { ...prev.draft, reasonText: val } } : prev
                )
              }
            />
          </div>

          <div className="oa-mbs-field">
            <span className="oa-mbs-label">សេចក្ដីបញ្ចប់</span>
            <KhmerRichTextarea
              label=""
              value={mobileLetterForm.draft.closingText}
              onChange={(val) =>
                setMobileLetterForm((prev) =>
                  prev ? { ...prev, draft: { ...prev.draft, closingText: val } } : prev
                )
              }
            />
          </div>

          <div className="oa-mbs-form-section-head">
            <span>ព័ត៌មានលិខិត និងអ្នកស្នើសុំ</span>
          </div>

          <MobileSheetTextInput
            label="ចំណងជើងលិខិត"
            value={mobileLetterForm.draft.docTitle}
            placeholder="លិខិតស្នើសុំថវិកា"
            onChange={(val) =>
              setMobileLetterForm((prev) =>
                prev ? { ...prev, draft: { ...prev.draft, docTitle: val } } : prev
              )
            }
          />

          <div className="oa-mbs-grid-2">
            <MobileSheetTextInput
              label="ព្រះនាម/ឈ្មោះអ្នកស្នើសុំ"
              value={mobileLetterForm.draft.requesterName}
              onChange={(val) =>
                setMobileLetterForm((prev) =>
                  prev ? { ...prev, draft: { ...prev.draft, requesterName: val } } : prev
                )
              }
            />
            <MobileSheetTextInput
              label="តាមរយៈ"
              value={mobileLetterForm.draft.viaLine}
              onChange={(val) =>
                setMobileLetterForm((prev) =>
                  prev ? { ...prev, draft: { ...prev.draft, viaLine: val } } : prev
                )
              }
            />
          </div>

          <MobileSheetTextInput
            label="តួនាទីអ្នកស្នើសុំ"
            value={mobileLetterForm.draft.requesterRole}
            onChange={(val) =>
              setMobileLetterForm((prev) =>
                prev ? { ...prev, draft: { ...prev.draft, requesterRole: val } } : prev
              )
            }
          />

          <div className="oa-mbs-form-section-head">
            <span>កាលបរិច្ឆេទ និងហត្ថលេខា</span>
          </div>

          <MobileSheetTextInput
            label="ថ្ងៃខែឆ្នាំចន្ទគតិ"
            value={mobileLetterForm.draft.lunarDate}
            onChange={(val) =>
              setMobileLetterForm((prev) =>
                prev ? { ...prev, draft: { ...prev.draft, lunarDate: val } } : prev
              )
            }
          />

          <MobileSheetTextInput
            label="ថ្ងៃខែឆ្នាំសុរិយគតិ"
            value={mobileLetterForm.draft.solarDate}
            onChange={(val) =>
              setMobileLetterForm((prev) =>
                prev ? { ...prev, draft: { ...prev.draft, solarDate: val } } : prev
              )
            }
          />

          <div className="oa-mbs-grid-2">
            <MobileSheetTextInput
              label="អ្នកធ្វើរបាយការណ៍"
              value={mobileLetterForm.draft.reporterName}
              onChange={(val) =>
                setMobileLetterForm((prev) =>
                  prev ? { ...prev, draft: { ...prev.draft, reporterName: val } } : prev
                )
              }
            />
            <MobileSheetTextInput
              label="ប្រធានគណៈកម្មការ"
              value={mobileLetterForm.draft.chairmanName}
              onChange={(val) =>
                setMobileLetterForm((prev) =>
                  prev ? { ...prev, draft: { ...prev.draft, chairmanName: val } } : prev
                )
              }
            />
          </div>
        </MobileBottomSheetEditor>
      )}
    </div>
  );
}
