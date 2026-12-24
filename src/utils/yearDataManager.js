import { formatBudgetRequestAmount, toKhmerDigits } from './khmerUtils.js';
import {
  KHMER_SOLAR_MONTHS,
  getDaysInGregorianMonth,
  getEndOfMonthKhmerDates,
  getMonthIndexFromKey,
  getTodayDDMMYYYY,
  makeMonthKey
} from './khmerCalendar.js';

const KHMER_MONTHS = KHMER_SOLAR_MONTHS;

/**
 * Exact Lunar Date, Solar Date & Opening Date extracted directly from
 * ផែនការថវិកាប្រចាំឆ្នាំ_2026.xlsx XML drawings for all 10 months of 2026.
 */
export const MONTH_2026_EXCEL_META = {
  'មករា ២០២៦': {
    openingDate: '01/01/2026',
    lunarDate: 'ថ្ងៃសៅរ៍ ១៣កើត ខែមាឃ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែមករា ឆ្នាំ២០២៦'
  },
  'កុម្ភៈ ២០២៦': {
    openingDate: '01/02/2026',
    lunarDate: 'ថ្ងៃសៅរ៍ ១២កើត ខែផល្គុន ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី២៨ ខែកុម្ភៈ ឆ្នាំ២០២៦'
  },
  'មីនា ២០២៦': {
    openingDate: '01/03/2026',
    lunarDate: 'ថ្ងៃអង្គារ ១៣កើត ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែមីនា ឆ្នាំ២០២៦'
  },
  'មេសា ២០២៦': {
    openingDate: '01/04/2026',
    lunarDate: 'ថ្ងៃព្រហស្បតិ៍ ១៤កើត ខែពិសាខ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៦៩',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣០ ខែមេសា ឆ្នាំ២០២៦'
  },
  'ឧសភា ២០២៦': {
    openingDate: '01/05/2026',
    lunarDate: 'ថ្ងៃអាទិត្យ ១៥កើត ខែជេស្ឋ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែឧសភា ឆ្នាំ២០២៦'
  },
  'មិថុនា ២០២៦': {
    openingDate: '01/06/2026',
    lunarDate: 'ថ្ងៃអង្គារ ១រោច ខែបឋមាសាឍ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣០ ខែមិថុនា ឆ្នាំ២០២៦'
  },
  'កក្កដា ២០២៦': {
    openingDate: '01/07/2026',
    lunarDate: 'ថ្ងៃសុក្រ ២រោច ខែទុតិយាសាឍ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែកក្កដា ឆ្នាំ២០២៦'
  },
  'សីហា ២០២៦': {
    openingDate: '01/08/2026',
    lunarDate: 'ថ្ងៃចន្ទ ៣រោច ខែស្រាពណ៍ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែសីហា ឆ្នាំ២០២៦'
  },
  'កញ្ញា ២០២៦': {
    openingDate: '01/09/2026',
    lunarDate: 'ថ្ងៃពុធ ៤រោច ខែភទ្របទ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣០ ខែកញ្ញា ឆ្នាំ២០២៦'
  },
  'តុលា ២០២៦': {
    openingDate: '01/10/2026',
    lunarDate: 'ថ្ងៃសៅរ៍ ៥រោច ខែអស្សុជ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០',
    solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែតុលា ឆ្នាំ២០២៦'
  }
};

/**
 * Non-destructively hydrate 2026 Excel metadata & April/October EOM parity fixes onto both
 * fresh state and existing localStorage caches without erasing any user edits.
 */
function enrichExcel2026Parity(yearsArchive) {
  if (!yearsArchive || typeof yearsArchive !== 'object') return;

  // Auto-hydrate authentic end-of-month Chhankitek lunar & solar dates across ALL years
  Object.entries(yearsArchive).forEach(([yr, bundle]) => {
    const md = bundle?.incomeExpense?.monthsData;
    if (!md) return;
    Object.entries(md).forEach(([mKey, m], idx) => {
      if (!m) return;
      const excelMeta = yr === '2026' ? MONTH_2026_EXCEL_META[mKey] : null;
      const mIdx = Number(m.monthIndex) || getMonthIndexFromKey(mKey) || ((idx % 12) + 1);
      const autoMeta = excelMeta || getEndOfMonthKhmerDates(Number(yr) || 2026, mIdx);
      if (!m.monthIndex && mIdx >= 1 && mIdx <= 12) m.monthIndex = mIdx;
      if (!m.openingDate) m.openingDate = autoMeta.openingDate;
      if (!m.lunarDate) m.lunarDate = autoMeta.lunarDate;
      if (!m.solarDate) m.solarDate = autoMeta.solarDate;
    });
  });

  // One-time repair for historical 2025 Excel-autofill date typos & Kathin docMode on cached localStorage
  const y2025 = yearsArchive?.['2025'];
  if (y2025?.ceremonies?.kathin?.docMode === 'summary_2025') {
    y2025.ceremonies.kathin.docMode = 'summary_all';
  }
  const md2025 = y2025?.incomeExpense?.monthsData;
  if (md2025) {
    Object.values(md2025).forEach((m) => {
      (m?.entries || []).forEach((e) => {
        if (e && typeof e.date === 'string') {
          if (/^30\/9\/20(2[6-9]|30)$/.test(e.date)) {
            e.date = '30/09/2025';
          } else if (e.date === '31/05/2026' && String(m.key || '').includes('ឧសភា')) {
            e.date = '31/05/2025';
          } else if (e.date === '31/08/2026' && String(m.key || '').includes('សីហា')) {
            e.date = '31/08/2025';
          }
        }
      });
    });
  }

  const y2026 = yearsArchive?.['2026'];
  if (y2026?.incomeExpense?.monthsData) {
    const md = y2026.incomeExpense.monthsData;

    // One-time non-destructive EOM Excel parity hydration for cached localStorage
    if (!y2026.incomeExpense._excel2026EomSynced) {
      const apr = md['មេសា ២០២៦'];
      if (apr && Array.isArray(apr.withdrawItems)) {
        const item7 = apr.withdrawItems.find((w) => w.id === 'eom-15');
        if (item7 && item7.alreadyPaid === true) {
          item7.alreadyPaid = false;
        }
      }
      const oct = md['តុលា ២០២៦'];
      if (oct && Array.isArray(oct.withdrawItems)) {
        const item3 = oct.withdrawItems.find((w) => w.id === 'eom-11');
        if (item3 && item3.remainingRiel === undefined) {
          item3.remainingRiel = 580000;
        }
      }
      y2026.incomeExpense._excel2026EomSynced = true;
    }
  }

  // Auto-create remaining calendar months up through today's real month (for current year)
  // AND seed recurring 0-amount template rows into any completely empty newly created months.
  const now = new Date();
  const currentCalYear = String(now.getFullYear());
  const currentCalMonth = now.getMonth() + 1; // 1..12

  Object.entries(yearsArchive).forEach(([yr, bundle]) => {
    const ie = bundle?.incomeExpense;
    if (!ie?.monthsData) return;

    if (yr === currentCalYear) {
      for (let mIdx = 1; mIdx <= currentCalMonth; mIdx += 1) {
        const key = makeMonthKey(mIdx, yr);
        if (!ie.monthsData[key]) {
          addMonthToYearIncomeExpense(ie, yr, mIdx, { switchActive: false });
        }
      }
    }

    // Seed recurring 0-amount rows ONCE into any completely empty month (never overwrites user edits)
    Object.entries(ie.monthsData).forEach(([mKey, m], idx) => {
      if (!m || m._recurringSeeded) return;
      const hasEntries = Array.isArray(m.entries) && m.entries.length > 0;
      const hasWithdraw = Array.isArray(m.withdrawItems) && m.withdrawItems.length > 0;
      if (!hasEntries && !hasWithdraw) {
        const mIdx = Number(m.monthIndex) || getMonthIndexFromKey(mKey) || ((idx % 12) + 1);
        const autoDates = getEndOfMonthKhmerDates(Number(yr) || 2026, mIdx);
        const seeded = buildRecurringMonthTemplates(
          ie.monthsData,
          yr,
          mIdx,
          autoDates.closingDate
        );
        m.entries = seeded.entries;
        m.withdrawItems = seeded.withdrawItems;
      }
      m._recurringSeeded = true;
    });

    // Repair legacy newly-created years whose Months 2..12 had 0 opening balance despite non-zero Month 1
    const mKeys = sortMonthKeysChronologically(ie.monthsData);
    for (let i = 1; i < mKeys.length; i += 1) {
      const prevM = ie.monthsData[mKeys[i - 1]];
      const curM = ie.monthsData[mKeys[i]];
      if (!prevM || !curM) continue;
      const curHasActivity = (curM.entries || []).some(
        (e) =>
          (Number(e.incomeRiel) || 0) !== 0 ||
          (Number(e.incomeUsd) || 0) !== 0 ||
          (Number(e.expenseRiel) || 0) !== 0 ||
          (Number(e.expenseUsd) || 0) !== 0
      );
      if (
        !curHasActivity &&
        (Number(curM.openingRiel) || 0) === 0 &&
        (Number(curM.openingUsd) || 0) === 0
      ) {
        const prevClose = computeMonthClosingBalance(prevM);
        if (prevClose.riel !== 0 || prevClose.usd !== 0) {
          curM.openingRiel = prevClose.riel;
          curM.openingUsd = prevClose.usd;
        }
      }
    }

    // Ensure dedicated Pchum-Ben-style donor lists exist on simple ceremonies across all years
    // and upgrade Khmer New Year to its tailored 3-day / 3-section Pchum-Ben-modeled structure
    if (bundle.ceremonies) {
      const migrateDonorsFirst = !bundle.ceremonies._simpleCeremonyDonorsFirstV1;
      if (bundle.ceremonies.cheng_meng) {
        if (!Array.isArray(bundle.ceremonies.cheng_meng.donors)) {
          bundle.ceremonies.cheng_meng.donors = [];
        }
        if (migrateDonorsFirst) {
          bundle.ceremonies.cheng_meng.docMode = 'donors';
        }
      }
      if (bundle.ceremonies.khmer_new_year) {
        if (!Array.isArray(bundle.ceremonies.khmer_new_year.donors)) {
          bundle.ceremonies.khmer_new_year.donors = [];
        }
        if (!bundle.ceremonies._knyPchumBenModelV1) {
          upgradeKnyToPchumBenModel(bundle.ceremonies.khmer_new_year, yr);
        }
      }
      if (Array.isArray(bundle.ceremonies.customList)) {
        bundle.ceremonies.customList.forEach((c) => {
          if (!c) return;
          if (!Array.isArray(c.donors)) c.donors = [];
          if (migrateDonorsFirst) {
            c.docMode = 'donors';
          }
        });
      }
      if (migrateDonorsFirst) {
        bundle.ceremonies._simpleCeremonyDonorsFirstV1 = true;
      }
      if (bundle.ceremonies.khmer_new_year && !bundle.ceremonies._knyPchumBenModelV1) {
        bundle.ceremonies._knyPchumBenModelV1 = true;
      }
    }

    // For brand-new years (2027+) created before enabledBuiltins or year-isolation existed:
    // keep only ceremonies with data AND cleanly re-label any leaked 2025/2026 ceremony groups/titles to `yr`
    if (Number(yr) >= 2027 && bundle.ceremonies) {
      if (bundle.ceremonies.enabledBuiltins === undefined) {
        bundle.ceremonies.enabledBuiltins = BUILTIN_CEREMONY_IDS.filter((cid) =>
          hasBuiltinCeremonyData(bundle.ceremonies, cid)
        );
      }
      if (!bundle.ceremonies._ceremonyYearIsolatedV2) {
        sanitizeNewYearCeremonies(bundle.ceremonies, yr, { preserveUserDonors: true });
        bundle.ceremonies._ceremonyYearIsolatedV2 = true;
        bundle.ceremonies._kathinBlankGroupsV1 = true;
      } else if (!bundle.ceremonies._kathinBlankGroupsV1 && bundle.ceremonies.kathin) {
        cleanEmptyDefaultKathinGroups(bundle.ceremonies.kathin);
        bundle.ceremonies._kathinBlankGroupsV1 = true;
      }
    }
  });
}

/**
 * Check whether an entry is an untouched 0-amount recurring template placeholder.
 */
export function isUntouchedZeroPlaceholder(entry) {
  if (!entry) return true;
  const hasAmount =
    (Number(entry.incomeRiel) || 0) !== 0 ||
    (Number(entry.incomeUsd) || 0) !== 0 ||
    (Number(entry.expenseRiel) || 0) !== 0 ||
    (Number(entry.expenseUsd) || 0) !== 0;
  return !hasAmount && Boolean(entry.isRecurringDefault);
}

/**
 * Compute closing balance (Riel & USD) for a single month object.
 */
export function computeMonthClosingBalance(monthObj) {
  const m = monthObj || {};
  const entries = m.entries || [];
  let riel = Number(m.openingRiel) || 0;
  let usd = Number(m.openingUsd) || 0;
  entries.forEach((e) => {
    riel += (Number(e.incomeRiel) || 0) - (Number(e.expenseRiel) || 0);
    usd = Number((usd + (Number(e.incomeUsd) || 0) - (Number(e.expenseUsd) || 0)).toFixed(2));
  });
  return { riel, usd };
}

/**
 * Delta-preserving forward opening balance cascade:
 * When month `editedMonthKey` changes its closing balance by (deltaRiel, deltaUsd),
 * shift openingRiel/openingUsd of every subsequent month by the exact same delta,
 * keeping downstream months & annual/statistics views in sync while preserving historical
 * mid-year currency exchange adjustments (e.g. 2025 USD -> Riel conversions).
 */
export function cascadeMonthOpeningDelta(incomeExpense, editedMonthKey, prevClosing, nextClosing) {
  if (!incomeExpense?.monthsData) return;
  const keys = sortMonthKeysChronologically(incomeExpense.monthsData);
  const editedIdx = keys.indexOf(editedMonthKey);
  if (editedIdx === -1) return;

  if (editedIdx === 0) {
    const firstMonth = incomeExpense.monthsData[keys[0]];
    if (firstMonth) {
      incomeExpense.annualOpeningRiel = Number(firstMonth.openingRiel) || 0;
      incomeExpense.annualOpeningUsd = Number(firstMonth.openingUsd) || 0;
    }
  }

  const deltaRiel = (Number(nextClosing?.riel) || 0) - (Number(prevClosing?.riel) || 0);
  const deltaUsd = Number(
    ((Number(nextClosing?.usd) || 0) - (Number(prevClosing?.usd) || 0)).toFixed(2)
  );
  if (deltaRiel === 0 && deltaUsd === 0) return;

  for (let i = editedIdx + 1; i < keys.length; i += 1) {
    const m = incomeExpense.monthsData[keys[i]];
    if (!m) continue;
    m.openingRiel = (Number(m.openingRiel) || 0) + deltaRiel;
    m.openingUsd = Number(((Number(m.openingUsd) || 0) + deltaUsd).toFixed(2));
  }
}

/**
 * Capture every month's opening, closing, and inter-month gap before a state mutation
 * so any ledger edit automatically cascades forward to subsequent months while preserving
 * authentic manual currency-exchange gaps (e.g. 2025 USD -> Riel conversions).
 */
export function snapshotMonthsBalances(monthsData = {}) {
  const keys = sortMonthKeysChronologically(monthsData);
  const byKey = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    const m = monthsData[k];
    const openR = Number(m?.openingRiel) || 0;
    const openU = Number(m?.openingUsd) || 0;
    const close = computeMonthClosingBalance(m);
    let gapR = 0;
    let gapU = 0;
    if (i > 0) {
      const prevClose = byKey[keys[i - 1]].close;
      gapR = openR - prevClose.riel;
      gapU = Number((openU - prevClose.usd).toFixed(2));
    }
    byKey[k] = { openR, openU, close, gapR, gapU };
  }
  return { keys, byKey };
}

/**
 * Reconcile downstream opening balances & annual rows after any active-year mutation.
 * - If Month i's entries change, Months i+1..end shift by the exact closing-balance delta.
 * - If Month i's openingRiel/openingUsd is explicitly edited by the user, that edit is kept
 *   and its delta cascades forward to Months i+1..end (and annualOpening if i === 0).
 * - Preserves pre-existing inter-month currency-exchange gaps (such as 2025 Excel data).
 */
export function reconcileMonthCascadeAfterMutation(prevSnap, nextIncomeExpense, yearStr = '2026') {
  if (!prevSnap || !nextIncomeExpense?.monthsData) return false;
  const nextKeys = sortMonthKeysChronologically(nextIncomeExpense.monthsData);
  if (nextKeys.length === 0) return false;

  let anyBalanceChanged = false;
  let runningClose = null;

  for (let i = 0; i < nextKeys.length; i += 1) {
    const k = nextKeys[i];
    const m = nextIncomeExpense.monthsData[k];
    if (!m) continue;

    const prevInfo = prevSnap.byKey[k];
    const curOpenR = Number(m.openingRiel) || 0;
    const curOpenU = Number(m.openingUsd) || 0;

    if (i === 0) {
      if (prevInfo && (curOpenR !== prevInfo.openR || curOpenU !== prevInfo.openU)) {
        nextIncomeExpense.annualOpeningRiel = curOpenR;
        nextIncomeExpense.annualOpeningUsd = curOpenU;
        anyBalanceChanged = true;
      }
      runningClose = computeMonthClosingBalance(m);
      if (
        !prevInfo ||
        runningClose.riel !== prevInfo.close.riel ||
        runningClose.usd !== prevInfo.close.usd
      ) {
        anyBalanceChanged = true;
      }
      continue;
    }

    if (!prevInfo) {
      runningClose = computeMonthClosingBalance(m);
      anyBalanceChanged = true;
      continue;
    }

    const openingExplicitlyChanged = curOpenR !== prevInfo.openR || curOpenU !== prevInfo.openU;
    if (openingExplicitlyChanged) {
      anyBalanceChanged = true;
    } else if (runningClose) {
      const expectedOpenR = runningClose.riel + prevInfo.gapR;
      const expectedOpenU = Number((runningClose.usd + prevInfo.gapU).toFixed(2));
      if (expectedOpenR !== curOpenR || expectedOpenU !== curOpenU) {
        m.openingRiel = expectedOpenR;
        m.openingUsd = expectedOpenU;
        anyBalanceChanged = true;
      }
    }

    runningClose = computeMonthClosingBalance(m);
    if (runningClose.riel !== prevInfo.close.riel || runningClose.usd !== prevInfo.close.usd) {
      anyBalanceChanged = true;
    }
  }

  if (anyBalanceChanged && String(yearStr || '') !== '2025') {
    nextIncomeExpense.annualRows = buildAnnualRowsFromMonths(
      nextIncomeExpense.monthsData,
      String(yearStr || '2026')
    );
  }

  return anyBalanceChanged;
}

/**
 * Return month keys strictly ordered chronologically 1..12 (មករា -> ធ្នូ).
 * Protects against Postgres JSONB key re-ordering (which sorts by UTF-8 key length).
 */
export function sortMonthKeysChronologically(monthsData = {}) {
  if (!monthsData || typeof monthsData !== 'object') return [];
  return Object.keys(monthsData).sort((a, b) => {
    const idxA = Number(monthsData[a]?.monthIndex) || getMonthIndexFromKey(a) || 99;
    const idxB = Number(monthsData[b]?.monthIndex) || getMonthIndexFromKey(b) || 99;
    if (idxA !== idxB) return idxA - idxB;
    return String(a).localeCompare(String(b));
  });
}

/**
 * Classify a monthly ledger voucher row as 'income' (black voucher no.),
 * 'expense' (red voucher no.), or 'blank' (untouched new placeholder row).
 */
export function classifyMonthlyLedgerEntry(entry) {
  if (!entry || typeof entry !== 'object') return 'blank';
  const incR = Number(entry.incomeRiel) || 0;
  const incU = Number(entry.incomeUsd) || 0;
  const expR = Number(entry.expenseRiel) || 0;
  const expU = Number(entry.expenseUsd) || 0;

  if (incR > 0 || incU > 0) return 'income';
  if (expR > 0 || expU > 0) return 'expense';
  if (entry.type === 'income') return 'income';
  if (entry.type === 'expense') return 'expense';
  return 'blank';
}

/**
 * Keep all monthly ledger income rows (black voucher numbers) grouped together
 * at the top (right below Row 1 សមតុល្យដើមគ្រា), followed by expense rows (red),
 * while preserving exact relative insertion order within each group (stable partition).
 */
export function orderMonthlyEntriesIncomeFirst(entries = []) {
  if (!Array.isArray(entries) || entries.length <= 1) {
    return Array.isArray(entries) ? entries : [];
  }
  const incomes = [];
  const expenses = [];
  const blanks = [];
  entries.forEach((item) => {
    const kind = classifyMonthlyLedgerEntry(item);
    if (kind === 'income') incomes.push(item);
    else if (kind === 'expense') expenses.push(item);
    else blanks.push(item);
  });
  const next = [...incomes, ...expenses, ...blanks];
  const changed = next.some((item, i) => item !== entries[i]);
  return changed ? next : entries;
}

function normalizeMonthsDataOrder(yearsArchive) {
  if (!yearsArchive || typeof yearsArchive !== 'object') return;
  Object.values(yearsArchive).forEach((bundle) => {
    const ie = bundle?.incomeExpense;
    if (!ie || !ie.monthsData || typeof ie.monthsData !== 'object') return;
    const orderedKeys = sortMonthKeysChronologically(ie.monthsData);
    const rebuilt = {};
    orderedKeys.forEach((k) => {
      const m = ie.monthsData[k];
      if (!m) return;
      const resolvedIdx = Number(m.monthIndex) || getMonthIndexFromKey(k);
      if (resolvedIdx >= 1 && resolvedIdx <= 12 && !m.monthIndex) {
        m.monthIndex = resolvedIdx;
      }
      if (Array.isArray(m.entries)) {
        m.entries = orderMonthlyEntriesIncomeFirst(m.entries);
      }
      rebuilt[k] = m;
    });
    ie.monthsData = rebuilt;
  });
}

/**
 * Resolve the current real-world calendar month key (e.g. មេសា ២០២៦ / ធ្នូ ២០២៦) inside `monthsData`.
 * - For the current calendar year: jumps directly to today's month (new Date().getMonth() + 1).
 *   If that month hasn't been created yet, falls back to the closest preceding existing month.
 * - For past/future years: keeps valid fallbackKey or defaults to the last available month.
 */
export function resolveCurrentCalendarMonthKey(monthsData = {}, targetYear = '', fallbackKey = '') {
  const orderedKeys = sortMonthKeysChronologically(monthsData);
  if (orderedKeys.length === 0) return fallbackKey || '';

  const now = new Date();
  const curYear = String(now.getFullYear());
  const curMonthIdx = now.getMonth() + 1;

  if (!targetYear || String(targetYear) === curYear) {
    const exactMatch = orderedKeys.find(
      (k) => (Number(monthsData[k]?.monthIndex) || getMonthIndexFromKey(k)) === curMonthIdx
    );
    if (exactMatch) return exactMatch;

    const preceding = orderedKeys.filter((k) => {
      const idx = Number(monthsData[k]?.monthIndex) || getMonthIndexFromKey(k) || 99;
      return idx <= curMonthIdx;
    });
    if (preceding.length > 0) return preceding[preceding.length - 1];
  }

  if (fallbackKey && monthsData[fallbackKey]) return fallbackKey;
  return orderedKeys[orderedKeys.length - 1];
}

/**
 * On initial app entry, land cleanly on the current calendar year (if present) and current calendar month.
 */
export function applyCurrentCalendarMonthOnEntry(multiYearState) {
  if (!multiYearState || !multiYearState.yearsArchive) return multiYearState;
  const nowYear = String(new Date().getFullYear());
  const targetYear = multiYearState.yearsArchive[nowYear]
    ? nowYear
    : multiYearState.activeYear ||
      (multiYearState.yearsOrder && multiYearState.yearsOrder[multiYearState.yearsOrder.length - 1]) ||
      '2026';
  const bundle = multiYearState.yearsArchive[targetYear];
  if (!bundle?.incomeExpense?.monthsData) return multiYearState;

  const targetMonthKey = resolveCurrentCalendarMonthKey(
    bundle.incomeExpense.monthsData,
    targetYear,
    bundle.incomeExpense.activeMonthKey
  );

  const latestYear =
    multiYearState.yearsOrder && multiYearState.yearsOrder.length > 0
      ? multiYearState.yearsOrder[multiYearState.yearsOrder.length - 1]
      : targetYear;

  return {
    ...multiYearState,
    activeYear: targetYear,
    isHistoricalLocked: targetYear !== latestYear ? true : Boolean(multiYearState.isHistoricalLocked),
    yearsArchive: {
      ...multiYearState.yearsArchive,
      [targetYear]: {
        ...bundle,
        incomeExpense: {
          ...bundle.incomeExpense,
          activeMonthKey: targetMonthKey || bundle.incomeExpense.activeMonthKey,
          viewSubMode: 'monthly_ledger'
        }
      }
    }
  };
}

/**
 * Compute exact 6-column YTD cumulative totals matching Excel 2026's 3 bottom summary rows:
 *  - Row A: សមតុល្យសាច់ប្រាក់បណ្តាខែនេះ (current month income, expense, net)
 *  - Row B: សមតុល្យដើមគ្រា (Month 1) / សរុបបណ្តាខែមុន (Month 2..12)
 *  - Row C: បូកយោងពីដើមឆ្នាំដល់ចុងខែនេះ (YTD cumulative income, expense, closing balance)
 */
export function computeMonthlyCumulativeTotals(monthsData = {}, activeMonthKey = '') {
  const keys = sortMonthKeysChronologically(monthsData);
  const targetIdx = keys.indexOf(activeMonthKey);
  const effectiveIdx = targetIdx === -1 ? 0 : targetIdx;
  const isFirstMonth = effectiveIdx === 0;

  const firstMonth = monthsData[keys[0]] || {};
  let prevIncR = Number(firstMonth.openingRiel) || 0;
  let prevIncU = Number(firstMonth.openingUsd) || 0;
  let prevExpR = 0;
  let prevExpU = 0;

  for (let i = 0; i < effectiveIdx; i += 1) {
    const m = monthsData[keys[i]] || {};
    const entries = m.entries || [];
    entries.forEach((e) => {
      prevIncR += Number(e.incomeRiel) || 0;
      prevIncU = Number((prevIncU + (Number(e.incomeUsd) || 0)).toFixed(2));
      prevExpR += Number(e.expenseRiel) || 0;
      prevExpU = Number((prevExpU + (Number(e.expenseUsd) || 0)).toFixed(2));
    });
  }

  const curMonth = monthsData[keys[effectiveIdx]] || {};
  const curEntries = curMonth.entries || [];
  let curIncR = 0;
  let curIncU = 0;
  let curExpR = 0;
  let curExpU = 0;
  curEntries.forEach((e) => {
    curIncR += Number(e.incomeRiel) || 0;
    curIncU = Number((curIncU + (Number(e.incomeUsd) || 0)).toFixed(2));
    curExpR += Number(e.expenseRiel) || 0;
    curExpU = Number((curExpU + (Number(e.expenseUsd) || 0)).toFixed(2));
  });

  // Guard: if a month's explicit openingRiel/openingUsd differs from chained previous balance
  // (e.g. an adjusted month in 2025 or manual opening balance edit), reconcile prevInc so
  // prevBal matches currentMonth.openingRiel/Usd cleanly.
  const chainedPrevBalR = prevIncR - prevExpR;
  const chainedPrevBalU = Number((prevIncU - prevExpU).toFixed(2));
  const explicitOpenR = Number(curMonth.openingRiel) || 0;
  const explicitOpenU = Number(curMonth.openingUsd) || 0;

  if (!isFirstMonth && chainedPrevBalR !== explicitOpenR) {
    prevIncR = explicitOpenR + prevExpR;
  }
  if (!isFirstMonth && chainedPrevBalU !== explicitOpenU) {
    prevIncU = Number((explicitOpenU + prevExpU).toFixed(2));
  }
  if (isFirstMonth) {
    prevIncR = explicitOpenR;
    prevIncU = explicitOpenU;
    prevExpR = 0;
    prevExpU = 0;
  }

  const prevBalR = prevIncR - prevExpR;
  const prevBalU = Number((prevIncU - prevExpU).toFixed(2));

  const ytdIncR = prevIncR + curIncR;
  const ytdIncU = Number((prevIncU + curIncU).toFixed(2));
  const ytdExpR = prevExpR + curExpR;
  const ytdExpU = Number((prevExpU + curExpU).toFixed(2));
  const ytdBalR = ytdIncR - ytdExpR;
  const ytdBalU = Number((ytdIncU - ytdExpU).toFixed(2));

  return {
    isFirstMonth,
    prevRowLabel: isFirstMonth ? 'សមតុល្យដើមគ្រា' : 'សរុបបណ្តាខែមុន',
    prevIncR,
    prevIncU,
    prevExpR,
    prevExpU,
    prevBalR,
    prevBalU,
    ytdIncR,
    ytdIncU,
    ytdExpR,
    ytdExpU,
    ytdBalR,
    ytdBalU
  };
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function sortYearsAsc(years) {
  return [...new Set(years.map(String))].sort((a, b) => Number(a) - Number(b));
}

/**
 * Compute dynamic annual rows from a year's monthsData (used for newly created years or fallback)
 */
export function buildAnnualRowsFromMonths(monthsData = {}, yearStr = '2026') {
  const keys = sortMonthKeysChronologically(monthsData);
  const rows = [];
  let runningRiel = null;
  let runningUsd = null;

  keys.forEach((k, idx) => {
    const m = monthsData[k] || {};
    const entries = m.entries || [];
    const incR = entries.reduce((s, e) => s + (Number(e.incomeRiel) || 0), 0);
    const incU = Number(entries.reduce((s, e) => s + (Number(e.incomeUsd) || 0), 0).toFixed(2));
    const expR = entries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
    const expU = Number(entries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0).toFixed(2));

    const hasRealActivity = entries.some(
      (e) =>
        (Number(e.incomeRiel) || 0) !== 0 ||
        (Number(e.incomeUsd) || 0) !== 0 ||
        (Number(e.expenseRiel) || 0) !== 0 ||
        (Number(e.expenseUsd) || 0) !== 0
    );

    if (runningRiel === null) {
      runningRiel = Number(m.openingRiel) || 0;
      runningUsd = Number(m.openingUsd) || 0;
    } else if (
      m.openingRiel !== undefined &&
      (hasRealActivity || Number(m.openingRiel) !== 0 || Number(m.openingUsd) !== 0)
    ) {
      runningRiel = Number(m.openingRiel) || 0;
      runningUsd = Number(m.openingUsd) || 0;
    }

    const balR = runningRiel + incR - expR;
    const balU = Number((runningUsd + incU - expU).toFixed(2));
    runningRiel = balR;
    runningUsd = balU;

    const mIdx = Number(m.monthIndex) || getMonthIndexFromKey(k) || ((idx % 12) + 1);
    const mm = String(mIdx).padStart(2, '0');
    const dd = String(getDaysInGregorianMonth(Number(yearStr) || 2026, mIdx)).padStart(2, '0');
    const shortName = k.replace(/\s+\S+$/, '');

    rows.push({
      month: shortName.startsWith('ខែ') ? shortName : `ខែ${shortName}`,
      date: `${dd}/${mm}/${yearStr}`,
      incomeRiel: incR,
      incomeUsd: incU,
      expenseRiel: expR,
      expenseUsd: expU,
      balanceRiel: balR,
      balanceUsd: balU
    });
  });

  return rows;
}

/**
 * Return list of Gregorian months (1..12) not yet present in the active year's monthsData
 */
export function getMissingMonthsForYear(monthsData = {}, yearStr = '2026') {
  const existingIndices = new Set();
  Object.entries(monthsData).forEach(([k, m]) => {
    const idx = Number(m?.monthIndex) || getMonthIndexFromKey(k);
    if (idx >= 1 && idx <= 12) existingIndices.add(idx);
  });

  const missing = [];
  for (let mIdx = 1; mIdx <= 12; mIdx += 1) {
    if (!existingIndices.has(mIdx)) {
      const key = makeMonthKey(mIdx, yearStr);
      missing.push({ monthIndex: mIdx, key, label: key });
    }
  }
  return missing;
}

/**
 * Build standard recurring monthly rows (amount = 0) for any newly created month:
 *  - Monthly Ledger: ចំណូលកសាងទូទៅ, ចំណូលទឹក+ភ្លើង, ចំណាយបង់ភ្លើងប្រចាំខែ
 *  - EOM Bank: ចំណាយបង់ភ្លើងប្រចាំខែ ((បានទូទាត់))
 * Automatically continues sequential income & expense voucher numbers from preceding months.
 */
export function buildRecurringMonthTemplates(monthsData = {}, yearStr = '2026', monthIndex = 1, closingDate = '') {
  let maxIncNo = 0;
  let maxExpNo = 0;

  Object.entries(monthsData).forEach(([k, m], idx) => {
    const idxVal = Number(m?.monthIndex) || getMonthIndexFromKey(k) || idx + 1;
    if (idxVal >= Number(monthIndex)) return;
    (m?.entries || []).forEach((item) => {
      const parsed = parseInt(String(item.voucherNo || '').replace(/\D/g, ''), 10);
      if (!Number.isFinite(parsed)) return;
      const isExp =
        item.type === 'expense' ||
        (!Number(item.incomeRiel) &&
          !Number(item.incomeUsd) &&
          (Number(item.expenseRiel) > 0 || Number(item.expenseUsd) > 0));
      if (isExp) {
        if (parsed > maxExpNo) maxExpNo = parsed;
      } else if (parsed > maxIncNo) {
        maxIncNo = parsed;
      }
    });
  });

  const dateStr =
    closingDate || getEndOfMonthKhmerDates(Number(yearStr) || 2026, Number(monthIndex) || 1).closingDate;
  const tag = `${yearStr}-${String(monthIndex).padStart(2, '0')}`;

  return {
    entries: [
      {
        id: `rec-inc-1-${tag}`,
        voucherNo: String(maxIncNo + 1),
        date: dateStr,
        description: 'ចំណូលកសាងទូទៅ',
        type: 'income',
        incomeRiel: 0,
        incomeUsd: 0,
        expenseRiel: 0,
        expenseUsd: 0,
        isRecurringDefault: true
      },
      {
        id: `rec-inc-2-${tag}`,
        voucherNo: String(maxIncNo + 2),
        date: dateStr,
        description: 'ចំណូលទឹក+ភ្លើង',
        type: 'income',
        incomeRiel: 0,
        incomeUsd: 0,
        expenseRiel: 0,
        expenseUsd: 0,
        isRecurringDefault: true
      },
      {
        id: `rec-exp-1-${tag}`,
        voucherNo: String(maxExpNo + 1),
        date: dateStr,
        description: 'ចំណាយបង់ភ្លើងប្រចាំខែ',
        type: 'expense',
        incomeRiel: 0,
        incomeUsd: 0,
        expenseRiel: 0,
        expenseUsd: 0,
        isRecurringDefault: true
      }
    ],
    withdrawItems: [
      {
        id: `rec-eom-1-${tag}`,
        description: 'ចំណាយបង់ភ្លើងប្រចាំខែ',
        amountRiel: 0,
        amountUsd: 0,
        note: '(បានទូទាត់)',
        alreadyPaid: true,
        remainingRiel: 0,
        isRecurringDefault: true
      }
    ]
  };
}

/**
 * Add a missing month (e.g. វិច្ឆិកា ២០២៦, ធ្នូ ២០២៦) into incomeExpense.monthsData:
 * - Carries forward closing balance from the nearest preceding month
 * - Auto-populates end-of-month Chhankitek Lunar + Solar dates
 * - Pre-fills recurring monthly items with amount 0
 * - Keeps monthsData ordered chronologically 1..12
 */
export function addMonthToYearIncomeExpense(
  incomeExpense,
  yearStr,
  monthIndex,
  { switchActive = true } = {}
) {
  if (!incomeExpense) return '';
  const yr = String(yearStr || '2026');
  const mIdx = Number(monthIndex);
  if (mIdx < 1 || mIdx > 12) return '';

  const monthsData = incomeExpense.monthsData || {};
  const newKey = makeMonthKey(mIdx, yr);
  if (monthsData[newKey]) {
    if (switchActive) incomeExpense.activeMonthKey = newKey;
    return newKey;
  }

  // Find nearest preceding month to carry forward closing balance
  const orderedExisting = Object.entries(monthsData)
    .map(([k, m], idx) => ({
      key: k,
      month: m,
      idx: Number(m?.monthIndex) || getMonthIndexFromKey(k) || idx + 1
    }))
    .sort((a, b) => a.idx - b.idx);

  let carryRiel = Number(incomeExpense.annualOpeningRiel) || 0;
  let carryUsd = Number(incomeExpense.annualOpeningUsd) || 0;

  const prevCandidates = orderedExisting.filter((item) => item.idx < mIdx);
  if (prevCandidates.length > 0) {
    const prev = prevCandidates[prevCandidates.length - 1].month;
    const prevEntries = prev?.entries || [];
    const incR = prevEntries.reduce((s, e) => s + (Number(e.incomeRiel) || 0), 0);
    const incU = prevEntries.reduce((s, e) => s + (Number(e.incomeUsd) || 0), 0);
    const expR = prevEntries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
    const expU = prevEntries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0);
    carryRiel = (Number(prev?.openingRiel) || 0) + incR - expR;
    carryUsd = Number(((Number(prev?.openingUsd) || 0) + incU - expU).toFixed(2));
  }

  const autoDates = getEndOfMonthKhmerDates(Number(yr) || 2026, mIdx);
  const templates = buildRecurringMonthTemplates(monthsData, yr, mIdx, autoDates.closingDate);
  const newMonthObj = {
    key: newKey,
    year: yr,
    label: newKey,
    monthIndex: mIdx,
    openingDate: autoDates.openingDate,
    lunarDate: autoDates.lunarDate,
    solarDate: autoDates.solarDate,
    openingRiel: carryRiel,
    openingUsd: carryUsd,
    entries: templates.entries,
    withdrawItems: templates.withdrawItems,
    _recurringSeeded: true
  };

  // Insert in chronological order (1..12)
  const rebuilt = {};
  let inserted = false;
  orderedExisting.forEach((item) => {
    if (!inserted && item.idx > mIdx) {
      rebuilt[newKey] = newMonthObj;
      inserted = true;
    }
    rebuilt[item.key] = item.month;
  });
  if (!inserted) {
    rebuilt[newKey] = newMonthObj;
  }

  incomeExpense.monthsData = rebuilt;
  if (switchActive) {
    incomeExpense.activeMonthKey = newKey;
  }
  return newKey;
}

/**
 * Compute opening balance for annual summary table cleanly
 */
function inferAnnualOpening(annualRows, monthsData) {
  if (annualRows && annualRows.length > 0) {
    const r0 = annualRows[0];
    return {
      openingRiel:
        (Number(r0.balanceRiel) || 0) - (Number(r0.incomeRiel) || 0) + (Number(r0.expenseRiel) || 0),
      openingUsd: Number(
        (
          (Number(r0.balanceUsd) || 0) -
          (Number(r0.incomeUsd) || 0) +
          (Number(r0.expenseUsd) || 0)
        ).toFixed(2)
      )
    };
  }
  const firstKey = sortMonthKeysChronologically(monthsData || {})[0];
  const firstMonth = firstKey ? monthsData[firstKey] : null;
  return {
    openingRiel: Number(firstMonth?.openingRiel) || 0,
    openingUsd: Number(firstMonth?.openingUsd) || 0
  };
}

/**
 * Compute final closing balance (Riel & USD) of the last chronological month in a year bundle.
 */
export function computeYearClosingBalance(yearBundle) {
  const md = yearBundle?.incomeExpense?.monthsData;
  if (!md || typeof md !== 'object') {
    return {
      riel: Number(yearBundle?.incomeExpense?.annualOpeningRiel) || 0,
      usd: Number(yearBundle?.incomeExpense?.annualOpeningUsd) || 0
    };
  }
  const keys = sortMonthKeysChronologically(md);
  if (keys.length === 0) {
    return {
      riel: Number(yearBundle?.incomeExpense?.annualOpeningRiel) || 0,
      usd: Number(yearBundle?.incomeExpense?.annualOpeningUsd) || 0
    };
  }
  return computeMonthClosingBalance(md[keys[keys.length - 1]]);
}

/**
 * Cross-year balance carry-over & cascade for 2026+ (e.g. 2026 -> 2027 -> 2028...):
 * Keeps Month 1 opening of each subsequent year (>= 2027) synced to the exact closing balance
 * of the preceding year, shifting downstream months inside that year by the exact delta so
 * mid-year manual adjustments are preserved. Never alters historical 2025 -> 2026 boundary.
 */
export function cascadeCrossYearOpeningBalances(yearsArchive, startFromYear = '2026') {
  if (!yearsArchive || typeof yearsArchive !== 'object') return false;
  const minYear = Math.max(2026, Number(startFromYear) || 2026);
  const orderedYears = sortYearsAsc(Object.keys(yearsArchive)).filter((y) => Number(y) >= minYear);
  if (orderedYears.length < 2) return false;

  let anyChanged = false;

  for (let i = 1; i < orderedYears.length; i += 1) {
    const prevYr = orderedYears[i - 1];
    const nextYr = orderedYears[i];
    const prevBundle = yearsArchive[prevYr];
    const nextBundle = yearsArchive[nextYr];
    const nextIe = nextBundle?.incomeExpense;
    if (!prevBundle || !nextIe?.monthsData) continue;

    const prevClosing = computeYearClosingBalance(prevBundle);
    const nextKeys = sortMonthKeysChronologically(nextIe.monthsData);
    if (nextKeys.length === 0) {
      if (
        Number(nextIe.annualOpeningRiel) !== prevClosing.riel ||
        Number(nextIe.annualOpeningUsd) !== prevClosing.usd
      ) {
        nextIe.annualOpeningRiel = prevClosing.riel;
        nextIe.annualOpeningUsd = prevClosing.usd;
        anyChanged = true;
      }
      continue;
    }

    const firstMonth = nextIe.monthsData[nextKeys[0]];
    const curOpenR = Number(firstMonth?.openingRiel) || 0;
    const curOpenU = Number(firstMonth?.openingUsd) || 0;
    const deltaR = prevClosing.riel - curOpenR;
    const deltaU = Number((prevClosing.usd - curOpenU).toFixed(2));

    if (
      deltaR !== 0 ||
      deltaU !== 0 ||
      Number(nextIe.annualOpeningRiel) !== prevClosing.riel ||
      Number(nextIe.annualOpeningUsd) !== prevClosing.usd
    ) {
      nextIe.annualOpeningRiel = prevClosing.riel;
      nextIe.annualOpeningUsd = prevClosing.usd;
      nextKeys.forEach((k) => {
        const m = nextIe.monthsData[k];
        if (!m) return;
        m.openingRiel = (Number(m.openingRiel) || 0) + deltaR;
        m.openingUsd = Number(((Number(m.openingUsd) || 0) + deltaU).toFixed(2));
      });
      nextIe.annualRows = buildAnnualRowsFromMonths(nextIe.monthsData, nextYr);
      anyChanged = true;
    }
  }

  return anyChanged;
}

/**
 * Legacy export kept as a safe no-op for backward compatibility.
 * Cross-year balance carry-over from 2026 -> 2027+ is now handled by `cascadeCrossYearOpeningBalances`.
 */
export function enforceZeroOpeningFrom2027() {
  // No-op: 2027+ now carries over closing balance from the preceding year (2026 -> 2027 -> ...)
}

/**
 * Bidirectionally reconcile any newly added month where a recurring ledger expense
 * (e.g. rec-exp-1 "ចំណាយបង់ភ្លើងប្រចាំខែ") and its paired recurring EOM withdraw row
 * (rec-eom-1) were edited on one sheet while the other remained at 0.
 * Never alters authentic historical Excel months.
 */
export function reconcileUnsyncedRecurringEom(yearsArchive) {
  if (!yearsArchive || typeof yearsArchive !== 'object') return;
  Object.values(yearsArchive).forEach((bundle) => {
    const monthsData = bundle?.incomeExpense?.monthsData || {};
    Object.values(monthsData).forEach((m) => {
      if (!m || !Array.isArray(m.entries) || !Array.isArray(m.withdrawItems)) return;
      let ledgerUpdated = false;

      // Direction A: Ledger has expense > 0, recurring EOM row still 0
      m.withdrawItems.forEach((w) => {
        if (
          !w ||
          (!w.isRecurringDefault && !String(w.id || '').startsWith('rec-eom-')) ||
          Number(w.amountRiel) !== 0 ||
          Number(w.amountUsd) !== 0
        ) {
          return;
        }
        const wDesc = String(w.description || '').trim();
        if (!wDesc) return;
        const matchedEntry = m.entries.find(
          (e) =>
            String(e.description || '').trim() === wDesc &&
            ((Number(e.expenseRiel) || 0) > 0 || (Number(e.expenseUsd) || 0) > 0)
        );
        if (matchedEntry) {
          w.linkedVoucherId = matchedEntry.id;
          w.amountRiel = Number(matchedEntry.expenseRiel) || 0;
          w.amountUsd = Number(matchedEntry.expenseUsd) || 0;
          w.isRecurringDefault = false;
        }
      });

      // Direction B: EOM withdraw row has amount > 0, recurring Ledger expense row still 0
      m.entries.forEach((e) => {
        if (
          !e ||
          (!e.isRecurringDefault && !String(e.id || '').startsWith('rec-exp-')) ||
          e.type !== 'expense' ||
          Number(e.expenseRiel) !== 0 ||
          Number(e.expenseUsd) !== 0
        ) {
          return;
        }
        const eDesc = String(e.description || '').trim();
        if (!eDesc) return;
        const matchedWithdraw = m.withdrawItems.find(
          (w) =>
            String(w.description || '').trim() === eDesc &&
            ((Number(w.amountRiel) || 0) > 0 || (Number(w.amountUsd) || 0) > 0)
        );
        if (matchedWithdraw) {
          e.expenseRiel = Number(matchedWithdraw.amountRiel) || 0;
          e.expenseUsd = Number(matchedWithdraw.amountUsd) || 0;
          e.isRecurringDefault = false;
          matchedWithdraw.linkedVoucherId = e.id;
          ledgerUpdated = true;
        }
      });

      if (ledgerUpdated) {
        const totExpR = m.entries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
        const totExpU = Number(
          m.entries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0).toFixed(2)
        );
        const formatted = formatBudgetRequestAmount(totExpR, totExpU);
        if (!m.budgetRequest) m.budgetRequest = {};
        m.budgetRequest.customAmount = false;
        m.budgetRequest.amountNumbers = formatted.amountNumbers;
        m.budgetRequest.amountWords = formatted.amountWords;
      }
    });
  });
}

/**
 * One-time repair for 2026+ years whose later months (e.g. វិច្ឆិកា/ធ្នូ ២០២៦) held stale
 * pre-edit opening balances after an earlier month (e.g. តុលា ២០២៦) was edited before live
 * month-to-month cascading was wired up. Never touches 2025 historical currency-exchange gaps.
 */
export function rechainOpeningBalances2026Plus(yearsArchive) {
  if (!yearsArchive || typeof yearsArchive !== 'object') return;
  Object.entries(yearsArchive).forEach(([yr, bundle]) => {
    if (Number(yr) < 2026 || !bundle?.incomeExpense?.monthsData) return;
    const ie = bundle.incomeExpense;
    if (ie._rechainedOpening2026V1) return;

    const orderedKeys = sortMonthKeysChronologically(ie.monthsData);
    if (orderedKeys.length === 0) {
      ie._rechainedOpening2026V1 = true;
      return;
    }

    let prevClose = null;
    orderedKeys.forEach((k, idx) => {
      const m = ie.monthsData[k];
      if (!m) return;
      if (idx === 0) {
        ie.annualOpeningRiel = Number(m.openingRiel) || 0;
        ie.annualOpeningUsd = Number(m.openingUsd) || 0;
      } else if (prevClose) {
        m.openingRiel = prevClose.riel;
        m.openingUsd = prevClose.usd;
      }
      prevClose = computeMonthClosingBalance(m);
    });

    ie.annualRows = buildAnnualRowsFromMonths(ie.monthsData, String(yr));
    ie._rechainedOpening2026V1 = true;
  });
}

/**
 * Clean placeholder dots from Khmer document numbers (e.g. "លេខ ....... វ.ខ.វ" -> "")
 */
function cleanAdminDocNo(raw = '') {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/\.{4,}|…{2,}/.test(s)) return '';
  return s;
}

/**
 * Build a standardized annual administrative registry record from any of the 3 A4 letter templates.
 */
export function buildAdminRecordFromDoc(letterType, doc = {}, options = {}) {
  const safeDoc = doc || {};
  const todayStr = options.date || getTodayDDMMYYYY();
  const id =
    options.id ||
    `adm-${letterType}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (letterType === 'transfer_authority') {
    const grantor = String(safeDoc.grantorName || '').trim();
    const grantee = String(safeDoc.granteeName || '').trim();
    const personName =
      grantor && grantee ? `${grantor} → ${grantee}` : grantor || grantee || '—';
    const dims = [safeDoc.stupaLength, safeDoc.stupaWidth].filter(Boolean).join(' × ');
    return {
      id,
      letterType: 'transfer_authority',
      docNo: cleanAdminDocNo(safeDoc.docNo),
      date: todayStr,
      personName,
      subject: dims ? `ផ្ទេរសិទ្ធិចេតិយ (${dims})` : 'លិខិតផ្ទេរសិទ្ធិចេតិយ',
      note: String(safeDoc.grantorAddress || '').trim(),
      snapshot: deepClone(safeDoc),
      createdAt: options.createdAt || new Date().toISOString()
    };
  }

  if (letterType === 'general_request') {
    const dims = [safeDoc.landWidth, safeDoc.landLength].filter(Boolean).join(' × ');
    const buildLabel = String(safeDoc.buildType || 'ចេតិយ').trim();
    const addrParts = [
      safeDoc.village ? `ភូមិ${safeDoc.village}` : '',
      safeDoc.commune ? `សង្កាត់/ឃុំ${safeDoc.commune}` : '',
      safeDoc.district ? `ក្រុង/ស្រុក${safeDoc.district}` : ''
    ].filter(Boolean);
    return {
      id,
      letterType: 'general_request',
      docNo: cleanAdminDocNo(safeDoc.docNo),
      date: todayStr,
      personName: String(safeDoc.requesterName || '').trim() || '—',
      subject: dims
        ? `ស្នើសុំសាងសង់${buildLabel} (${dims})`
        : `ស្នើសុំសាងសង់${buildLabel}`,
      note: addrParts.join(' '),
      snapshot: deepClone(safeDoc),
      createdAt: options.createdAt || new Date().toISOString()
    };
  }

  // monk_disrobe
  return {
    id,
    letterType: 'monk_disrobe',
    docNo: cleanAdminDocNo(safeDoc.docNo),
    date: todayStr,
    personName: String(safeDoc.monkName || '').trim() || '—',
    subject: String(safeDoc.subjectText || 'សុំលាចាកសិក្ខាបទ').trim(),
    note: String(safeDoc.currentAddress || '').trim(),
    snapshot: deepClone(safeDoc),
    createdAt: options.createdAt || new Date().toISOString()
  };
}

/**
 * Create a clean blank sheet for a new administrative letter while preserving
 * official pagoda headers, titles, mottos, witness titles, and the active year.
 */
export function createBlankAdminLetter(letterType, currentDoc = {}, activeYear = '2026') {
  const base = deepClone(currentDoc || {});
  const khYear = toKhmerDigits(String(activeYear || '2026'));
  const sheetId = `sheet-${letterType}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (letterType === 'transfer_authority') {
    return {
      ...base,
      _sheetId: sheetId,
      docNo: '',
      grantorName: '',
      grantorGender: '',
      grantorAge: '',
      grantorAddress: '',
      stupaLength: '',
      stupaWidth: '',
      stupaBody: '',
      granteeName: '',
      granteeGender: '',
      granteeAge: '',
      granteeRelation: '',
      granteeAddress: '',
      subjectParagraph:
        'សំណើសុំផ្ទេរចេតិយមួយកន្លែងដែលមានបណ្តោយប្រវែង **............** និងទទឹង **............** និងតួចេតិយ **............** ឲ្យទៅឈ្មោះ **........................** ភេទ........ អាយុ ........ឆ្នាំ ត្រូវជា........ មានទីលំនៅ....................................................................។',
      lunarDateLine:
        'ធ្វើនៅថ្ងៃ......................ខែ..................ឆ្នាំ............ ព.ស. ២៥៦៩',
      dateLine: `ត្រូវនឹងថ្ងៃទី.........ខែ..........គ.ស. ${khYear}`
    };
  }

  if (letterType === 'general_request') {
    return {
      ...base,
      _sheetId: sheetId,
      docNo: 'លេខ ....................... វ.ខ.វ',
      requesterName: '',
      requesterGender: '',
      village: '',
      commune: '',
      district: '',
      province: '',
      buildType: 'ចេតិយ',
      landWidth: '',
      landLength: '',
      donationAmount: '',
      lunarDate: 'ថ្ងៃ.............................ខែ...............ឆ្នាំ......................ព.ស. ២៥៦៩',
      solarDate: `វត្តខេមវ័ន, ថ្ងៃទី.................ខែ................គ.ស. ${khYear}`
    };
  }

  // monk_disrobe
  return {
    ...base,
    _sheetId: sheetId,
    docNo: '',
    monkName: '',
    nationality: 'ខ្មែរ',
    ethnicity: 'ខ្មែរ',
    birthDate: '',
    birthPlace: '',
    currentAddress: '',
    subjectText: 'សុំលាចាកសិក្ខាបទ',
    dateLine: `វត្តខេមវ័ន បឹងស្នាយ, ថ្ងៃទី………ខែ………ឆ្នាំ ${khYear}`,
    villageDateLine: `ថ្ងៃទី……..ខែ……….ឆ្នាំ ${khYear}`
  };
}

/**
 * Returns true if the current A4 admin letter has case-specific person content filled in
 * (prevents showing "Save to Statistics" on a completely empty blank paper).
 */
export function hasAdminLetterContent(letterType, doc = {}) {
  const d = doc || {};
  if (letterType === 'transfer_authority') {
    return Boolean(
      String(d.grantorName || '').trim() || String(d.granteeName || '').trim()
    );
  }
  if (letterType === 'general_request') {
    return Boolean(String(d.requesterName || '').trim());
  }
  return Boolean(String(d.monkName || '').trim());
}

export function getAdminDocFingerprint(letterType, doc = {}) {
  const d = doc || {};
  const norm = (v) => String(v || '').trim();
  if (letterType === 'transfer_authority') {
    return [
      norm(d.docNo),
      norm(d.grantorName),
      norm(d.grantorGender),
      norm(d.grantorAge),
      norm(d.grantorAddress),
      norm(d.granteeName),
      norm(d.stupaLength),
      norm(d.stupaWidth),
      norm(d.subjectParagraph),
      norm(d.dateLine)
    ].join('|');
  }
  if (letterType === 'general_request') {
    return [
      cleanAdminDocNo(d.docNo),
      norm(d.requesterName),
      norm(d.requesterGender),
      norm(d.village),
      norm(d.commune),
      norm(d.district),
      norm(d.province),
      norm(d.buildType),
      norm(d.landWidth),
      norm(d.landLength),
      norm(d.donationAmount),
      norm(d.solarDate)
    ].join('|');
  }
  return [
    norm(d.docNo),
    norm(d.monkName),
    norm(d.birthDate),
    norm(d.birthPlace),
    norm(d.currentAddress),
    norm(d.subjectText),
    norm(d.dateLine)
  ].join('|');
}

/**
 * Returns true if this exact A4 letter has already been logged in `adminLetters.records`
 * so the "💾 កត់ចូលស្ថិតិ" button automatically hides once logged and prevents duplicates.
 */
export function isAdminDocAlreadyLogged(letterType, doc = {}, records = []) {
  if (!Array.isArray(records) || records.length === 0) return false;
  const currentFp = getAdminDocFingerprint(letterType, doc);
  return records.some(
    (rec) =>
      rec &&
      rec.letterType === letterType &&
      rec.snapshot &&
      getAdminDocFingerprint(letterType, rec.snapshot) === currentFp
  );
}

/**
 * Safely retrieve the vertically stacked A4 sheets list for a given administrative letter type.
 * Index 0 is always the topmost (newest) paper; older sheets sit below it.
 */
export function getAdminLetterSheets(adminLetters = {}, letterType) {
  const list = adminLetters?.sheets?.[letterType];
  if (Array.isArray(list) && list.length > 0) {
    return list;
  }
  const single = adminLetters?.[letterType] || {};
  return [{ ...single, _sheetId: single._sheetId || `sheet-default-${letterType}` }];
}

/**
 * Concise Khmer label written right onto each left-edge Bookmark Ribbon tag.
 */
export function getAdminSheetDisplayTitle(letterType, doc = {}) {
  const d = doc || {};
  if (letterType === 'transfer_authority') {
    const g1 = String(d.grantorName || '').trim();
    const g2 = String(d.granteeName || '').trim();
    if (g1 && g2) return `${g1} > ${g2}`;
    return g1 || g2 || 'ក្រដាសថ្មី';
  }
  if (letterType === 'general_request') {
    return String(d.requesterName || '').trim() || 'ក្រដាសថ្មី';
  }
  return String(d.monkName || '').trim() || 'ក្រដាសថ្មី';
}

/**
 * Ensure every year bundle has BOTH:
 *  - `adminLetters.sheets` (multi-sheet vertical stack per letter type, newest on top)
 *  - `adminLetters.records` (annual issued log; seeds 2026 real templates once, never re-seeds)
 */
function ensureAdminLettersRecords(yearsArchive) {
  if (!yearsArchive || typeof yearsArchive !== 'object') return;
  const letterTypes = ['transfer_authority', 'general_request', 'monk_disrobe'];

  Object.entries(yearsArchive).forEach(([yr, bundle]) => {
    if (!bundle) return;
    if (!bundle.adminLetters || typeof bundle.adminLetters !== 'object') {
      bundle.adminLetters = {};
    }
    const al = bundle.adminLetters;

    // 1. Ensure stacked sheets array for all 3 letter types
    if (!al.sheets || typeof al.sheets !== 'object') {
      al.sheets = {};
    }
    letterTypes.forEach((lt) => {
      if (!Array.isArray(al.sheets[lt]) || al.sheets[lt].length === 0) {
        const baseDoc = deepClone(al[lt] || {});
        baseDoc._sheetId = baseDoc._sheetId || `sheet-${yr}-${lt}-1`;
        al.sheets[lt] = [baseDoc];
      } else {
        al.sheets[lt].forEach((sh, idx) => {
          if (sh && !sh._sheetId) {
            sh._sheetId = `sheet-${yr}-${lt}-${idx + 1}`;
          }
        });
      }
      // Keep top-level pointer synced to topmost sheet for backward compatibility
      al[lt] = deepClone(al.sheets[lt][0]);
    });

    // 2. Ensure issued records array
    if (!Array.isArray(al.records)) {
      const seeded = [];
      if (Number(yr) <= 2026) {
        const defaultDate = `01/01/${yr}`;
        if (al.transfer_authority && String(al.transfer_authority.grantorName || '').trim()) {
          seeded.push(
            buildAdminRecordFromDoc('transfer_authority', al.transfer_authority, {
              id: `adm-seed-${yr}-transfer`,
              date: defaultDate
            })
          );
        }
        if (al.general_request && String(al.general_request.requesterName || '').trim()) {
          seeded.push(
            buildAdminRecordFromDoc('general_request', al.general_request, {
              id: `adm-seed-${yr}-stupa`,
              date: defaultDate
            })
          );
        }
        if (al.monk_disrobe && String(al.monk_disrobe.monkName || '').trim()) {
          seeded.push(
            buildAdminRecordFromDoc('monk_disrobe', al.monk_disrobe, {
              id: `adm-seed-${yr}-disrobe`,
              date: defaultDate
            })
          );
        }
      }
      al.records = seeded;
    }

    // 3. One-time hydration: restore any previously logged snapshots (e.g. before multi-sheet
    //    upgrade when "New Paper" overwrote the single top sheet) back beneath the top sheet.
    //    Runs only once so manual deletions via 🗑️ are always respected permanently.
    if (!al._sheetsHydratedFromRecords) {
      letterTypes.forEach((lt) => {
        const list = al.sheets[lt];
        const existingFps = new Set(list.map((sh) => getAdminDocFingerprint(lt, sh)));
        (al.records || []).forEach((rec, rIdx) => {
          if (!rec || rec.letterType !== lt || !rec.snapshot) return;
          const recFp = getAdminDocFingerprint(lt, rec.snapshot);
          if (!existingFps.has(recFp)) {
            const restoredSheet = deepClone(rec.snapshot);
            restoredSheet._sheetId = `sheet-restored-${yr}-${lt}-${rec.id || rIdx}`;
            list.push(restoredSheet);
            existingFps.add(recFp);
          }
        });
      });
      al._sheetsHydratedFromRecords = true;
    }
  });
}

/**
 * Migrate flat legacy appState (or INITIAL_APP_STATE) cleanly into multi-year yearsArchive format
 * without losing any user edits saved in localStorage.
 */
export function ensureMultiYearState(rawState) {
  if (!rawState || typeof rawState !== 'object') return rawState;

  // Already migrated multi-year state
  if (rawState.yearsArchive && typeof rawState.yearsArchive === 'object') {
    const initialKeys = sortYearsAsc(Object.keys(rawState.yearsArchive));
    if (initialKeys.length > 0) {
      const normalized = deepClone(rawState);

      // One-time user-requested purge of the temporary 2027 test/demo year archive (V2).
      // Preserves 2025 & 2026 100%, and marks `_purged2027TestArchiveV2 = true` so if the
      // user manually creates a fresh clean 2027 later via "+ បង្កើតឆ្នាំថ្មី", it is kept!
      let didPurge2027 = false;
      if (!normalized._purged2027TestArchiveV1 || !normalized._purged2027TestArchiveV2) {
        if (normalized.yearsArchive['2027'] && Object.keys(normalized.yearsArchive).length > 1) {
          delete normalized.yearsArchive['2027'];
          didPurge2027 = true;
        }
        normalized._purged2027TestArchiveV1 = true;
        normalized._purged2027TestArchiveV2 = true;
      }

      const keys = sortYearsAsc(Object.keys(normalized.yearsArchive));
      const latestYear = keys[keys.length - 1];
      normalized.yearsOrder = keys;
      if (!normalized.activeYear || !normalized.yearsArchive[normalized.activeYear]) {
        normalized.activeYear = latestYear;
      }
      if (didPurge2027) {
        normalized.isHistoricalLocked = normalized.activeYear !== latestYear;
      }
      normalizeMonthsDataOrder(normalized.yearsArchive);
      enrichExcel2026Parity(normalized.yearsArchive);
      reconcileUnsyncedRecurringEom(normalized.yearsArchive);
      rechainOpeningBalances2026Plus(normalized.yearsArchive);
      cascadeCrossYearOpeningBalances(normalized.yearsArchive, '2026');
      ensureAdminLettersRecords(normalized.yearsArchive);
      normalizeMonthsDataOrder(normalized.yearsArchive);
      return normalized;
    }
  }

  // Legacy flat format -> split cleanly by year ('2025', '2026', etc.)
  const source = deepClone(rawState);
  const allMonths = source.incomeExpense?.monthsData || {};
  const groupedMonths = {};

  Object.entries(allMonths).forEach(([monthKey, monthObj]) => {
    const yr = String(monthObj?.year || '2026');
    if (!groupedMonths[yr]) groupedMonths[yr] = {};
    groupedMonths[yr][monthKey] = monthObj;
  });

  const yearsOrder = sortYearsAsc(
    Object.keys(groupedMonths).length > 0 ? Object.keys(groupedMonths) : ['2026']
  );

  const yearsArchive = {};
  const legacyActiveMonth = source.incomeExpense?.activeMonthKey || '';

  yearsOrder.forEach((yr) => {
    const yrMonths = groupedMonths[yr] || {};
    const yrMonthKeys = Object.keys(yrMonths);
    const defaultActiveMonth = yrMonths[legacyActiveMonth]
      ? legacyActiveMonth
      : yrMonthKeys[yrMonthKeys.length - 1] || yrMonthKeys[0] || '';

    const rawAnnual =
      yr === '2025'
        ? source.incomeExpense?.annual2025
        : yr === '2026'
        ? source.incomeExpense?.annual2026
        : null;
    const annualRows =
      Array.isArray(rawAnnual) && rawAnnual.length > 0
        ? deepClone(rawAnnual)
        : buildAnnualRowsFromMonths(yrMonths, yr);
    const { openingRiel, openingUsd } = inferAnnualOpening(annualRows, yrMonths);

    const ceremoniesClone = deepClone(source.ceremonies || {});
    if (yr === '2025' && ceremoniesClone.kathin) {
      ceremoniesClone.kathin.docMode = 'summary_all';
    }

    yearsArchive[yr] = {
      year: yr,
      incomeExpense: {
        activeMonthKey: defaultActiveMonth,
        viewSubMode:
          source.incomeExpense?.viewSubMode &&
          source.incomeExpense.viewSubMode !== 'reserve_fund'
            ? source.incomeExpense.viewSubMode
            : 'monthly_ledger',
        preparedBy: source.incomeExpense?.preparedBy || 'ភិក្ខុ យូ ផានិត',
        committeeChairman: source.incomeExpense?.committeeChairman || 'ជួន សាវ៉ាន',
        approvedBy: source.incomeExpense?.approvedBy || 'ព្រះគ្រូចៅអធិការ',
        monthsData: yrMonths,
        annualRows,
        annualOpeningRiel: openingRiel,
        annualOpeningUsd: openingUsd
      },
      budgetRequest: deepClone(source.budgetRequest || {}),
      adminLetters: deepClone(source.adminLetters || {}),
      ceremonies: ceremoniesClone
    };
  });

  enrichExcel2026Parity(yearsArchive);
  reconcileUnsyncedRecurringEom(yearsArchive);
  rechainOpeningBalances2026Plus(yearsArchive);
  cascadeCrossYearOpeningBalances(yearsArchive, '2026');
  ensureAdminLettersRecords(yearsArchive);
  normalizeMonthsDataOrder(yearsArchive);

  const latestYear = yearsOrder[yearsOrder.length - 1];
  const initialActiveYear =
    allMonths[legacyActiveMonth]?.year && yearsArchive[String(allMonths[legacyActiveMonth].year)]
      ? String(allMonths[legacyActiveMonth].year)
      : latestYear;

  return {
    updatedAt: source.updatedAt || new Date().toISOString(),
    _purged2027TestArchiveV1: true,
    _purged2027TestArchiveV2: true,
    isHistoricalLocked:
      initialActiveYear !== latestYear ? true : Boolean(source.isHistoricalLocked),
    organization: deepClone(source.organization || {}),
    activeYear: initialActiveYear,
    yearsOrder,
    yearsArchive
  };
}

/**
 * Project the active year into the flat appState shape expected by BudgetViews, AdminLetterViews,
 * and CeremonyViews.
 */
export function getActiveYearAppState(multiYearState) {
  const activeYear =
    multiYearState.activeYear ||
    (multiYearState.yearsOrder && multiYearState.yearsOrder[multiYearState.yearsOrder.length - 1]) ||
    '2026';
  const yearBundle = multiYearState.yearsArchive?.[activeYear] || {};

  return {
    activeYear,
    updatedAt: multiYearState.updatedAt,
    isHistoricalLocked: Boolean(multiYearState.isHistoricalLocked),
    organization: multiYearState.organization,
    incomeExpense: yearBundle.incomeExpense || {},
    budgetRequest: yearBundle.budgetRequest || {},
    adminLetters: yearBundle.adminLetters || {},
    ceremonies: yearBundle.ceremonies || {}
  };
}

/**
 * Compute concise live financial & archive stats for a single year card in the Year Portal
 */
export function computeYearCardStats(yearBundle) {
  if (!yearBundle) {
    return {
      monthCount: 0,
      voucherCount: 0,
      totalIncomeRiel: 0,
      totalIncomeUsd: 0,
      totalExpenseRiel: 0,
      totalExpenseUsd: 0,
      closingRiel: 0,
      closingUsd: 0,
      latestMonthLabel: ''
    };
  }

  const ie = yearBundle.incomeExpense || {};
  const monthsData = ie.monthsData || {};
  const keys = Object.keys(monthsData);

  let totalIncomeRiel = 0;
  let totalIncomeUsd = 0;
  let totalExpenseRiel = 0;
  let totalExpenseUsd = 0;
  let voucherCount = 0;

  keys.forEach((k) => {
    const entries = monthsData[k]?.entries || [];
    entries.forEach((e) => {
      if (!isUntouchedZeroPlaceholder(e)) {
        voucherCount += 1;
      }
      totalIncomeRiel += Number(e.incomeRiel) || 0;
      totalIncomeUsd += Number(e.incomeUsd) || 0;
      totalExpenseRiel += Number(e.expenseRiel) || 0;
      totalExpenseUsd += Number(e.expenseUsd) || 0;
    });
  });

  // Closing balance from the latest month in this year
  const latestKey = keys[keys.length - 1];
  const latestMonth = latestKey ? monthsData[latestKey] : null;
  let closingRiel = Number(ie.annualOpeningRiel) || 0;
  let closingUsd = Number(ie.annualOpeningUsd) || 0;

  if (latestMonth) {
    const entries = latestMonth.entries || [];
    const mIncR = entries.reduce((s, e) => s + (Number(e.incomeRiel) || 0), 0);
    const mIncU = entries.reduce((s, e) => s + (Number(e.incomeUsd) || 0), 0);
    const mExpR = entries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
    const mExpU = entries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0);
    closingRiel = (Number(latestMonth.openingRiel) || 0) + mIncR - mExpR;
    closingUsd = Number(((Number(latestMonth.openingUsd) || 0) + mIncU - mExpU).toFixed(2));
  }

  return {
    monthCount: keys.length,
    voucherCount,
    totalIncomeRiel,
    totalIncomeUsd: Number(totalIncomeUsd.toFixed(2)),
    totalExpenseRiel,
    totalExpenseUsd: Number(totalExpenseUsd.toFixed(2)),
    closingRiel,
    closingUsd,
    latestMonthLabel: latestKey || ''
  };
}

/**
 * Create a clean new year bundle (12 months + fresh year-labeled letters & ceremony templates).
 * Carries forward the exact closing balance from the preceding year (2026 -> 2027 -> 2028...)
 * while starting ceremonies clean (blank "+ បន្ថែមបុណ្យ" for 2027+).
 */
export function createYearBundle(newYearStr, templateBundle) {
  const yr = String(newYearStr).trim();
  const khYear = toKhmerDigits(yr);
  const template = deepClone(templateBundle || {});
  const isCleanCeremonyYear = Number(yr) >= 2027;
  const prevClosing = computeYearClosingBalance(templateBundle);
  const startOpeningRiel = prevClosing.riel;
  const startOpeningUsd = prevClosing.usd;

  const monthsData = {};
  KHMER_MONTHS.forEach((mName, idx) => {
    const key = `${mName} ${khYear}`;
    const autoDates = getEndOfMonthKhmerDates(Number(yr) || 2026, idx + 1);
    const templates = buildRecurringMonthTemplates(monthsData, yr, idx + 1, autoDates.closingDate);
    monthsData[key] = {
      key,
      year: yr,
      label: key,
      monthIndex: idx + 1,
      openingDate: autoDates.openingDate,
      lunarDate: autoDates.lunarDate,
      solarDate: autoDates.solarDate,
      openingRiel: startOpeningRiel,
      openingUsd: startOpeningUsd,
      entries: templates.entries,
      withdrawItems: templates.withdrawItems,
      _recurringSeeded: true
    };
  });

  const firstMonthKey = `${KHMER_MONTHS[0]} ${khYear}`;
  const annualRows = buildAnnualRowsFromMonths(monthsData, yr);

  // Clean budgetRequest template for new year
  const budgetRequest = deepClone(template.budgetRequest || {});
  budgetRequest.solarDate = `ត្រូវនឹងថ្ងៃទី ...... ខែ ...... ឆ្នាំ${khYear}`;
  budgetRequest.items = [];

  // Clean adminLetters templates for new year (fresh 1 blank sheet per type, records start at 0)
  const adminLetters = deepClone(template.adminLetters || {});
  const freshTransfer = createBlankAdminLetter('transfer_authority', adminLetters.transfer_authority, yr);
  const freshStupa = createBlankAdminLetter('general_request', adminLetters.general_request, yr);
  const freshDisrobe = createBlankAdminLetter('monk_disrobe', adminLetters.monk_disrobe, yr);
  adminLetters.transfer_authority = freshTransfer;
  adminLetters.general_request = freshStupa;
  adminLetters.monk_disrobe = freshDisrobe;
  adminLetters.sheets = {
    transfer_authority: [deepClone(freshTransfer)],
    general_request: [deepClone(freshStupa)],
    monk_disrobe: [deepClone(freshDisrobe)]
  };
  adminLetters.records = [];
  adminLetters._sheetsHydratedFromRecords = true;

  // Clean ceremonies templates for new year (strictly isolated — zero 2025/2026 labels or amounts)
  const ceremonies = deepClone(template.ceremonies || {});
  sanitizeNewYearCeremonies(ceremonies, yr, { preserveUserDonors: false });
  ceremonies._ceremonyYearIsolatedV2 = true;
  ceremonies._kathinBlankGroupsV1 = true;

  // Brand-new years (2027+) start clean with ONLY "+ បន្ថែមបុណ្យ" (templates remain ready inside ceremonies)
  if (isCleanCeremonyYear) {
    ceremonies.enabledBuiltins = [];
    ceremonies.customList = [];
    ceremonies.ceremonyOrder = [];
  } else if (Array.isArray(ceremonies.customList)) {
    ceremonies.customList = ceremonies.customList.map((c) => ({
      ...c,
      docMode: 'donors',
      dateRange: `ឆ្នាំ${khYear}`,
      solarDate: `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${khYear}`,
      items: [],
      donors: []
    }));
  } else {
    ceremonies.customList = [];
  }

  return {
    year: yr,
    incomeExpense: {
      activeMonthKey: firstMonthKey,
      viewSubMode: 'monthly_ledger',
      preparedBy: template.incomeExpense?.preparedBy || 'ភិក្ខុ យូ ផានិត',
      committeeChairman: template.incomeExpense?.committeeChairman || 'ជួន សាវ៉ាន',
      approvedBy: template.incomeExpense?.approvedBy || 'ព្រះគ្រូចៅអធិការ',
      monthsData,
      annualRows,
      annualOpeningRiel: startOpeningRiel,
      annualOpeningUsd: startOpeningUsd,
      _rechainedOpening2026V1: true
    },
    budgetRequest,
    adminLetters,
    ceremonies
  };
}

export const BUILTIN_CEREMONY_IDS = ['pchum_ben', 'cheng_meng', 'khmer_new_year', 'kathin'];

/**
 * Build a clean 3-day / 3-section Khmer New Year structure modeled after Pchum Ben,
 * strictly tailored to KNY's real sections (កសាង, បង្សុកូល, រាប់បាត្រ+ភ្នំខ្សាច់) + KNY expense row,
 * cleanly separated per year (2025 vs 2026 vs 2027+).
 */
export function buildDefaultKnyYearData(yr, existingKny = null) {
  const yearStr = String(yr || '2026');
  const khYear = toKhmerDigits(yearStr);
  const migratedFlatDonors = Array.isArray(existingKny?.donors)
    ? deepClone(existingKny.donors)
    : [];

  const daysData = {
    'ថ្ងៃទី ១': {
      label: 'ថ្ងៃទី ១',
      subtitle: `ថ្ងៃទី ១ (១៤ មេសា ${khYear})`,
      donors: migratedFlatDonors
    },
    'ថ្ងៃទី ២': {
      label: 'ថ្ងៃទី ២',
      subtitle: `ថ្ងៃទី ២ (១៥ មេសា ${khYear})`,
      donors: []
    },
    'ថ្ងៃទី ៣': {
      label: 'ថ្ងៃទី ៣',
      subtitle: `ថ្ងៃទី ៣ (១៦ មេសា ${khYear})`,
      donors: []
    }
  };

  let belaRows;
  let expenseRiel = 0;
  let expenseUsd = 0;
  let expenseNote = `ដកចំណាយក្នុងរដូវបុណ្យចូលឆ្នាំ ${khYear}`;

  if (yearStr === '2025') {
    belaRows = [
      {
        id: 'kny-2025-d1',
        dayLabel: 'ថ្ងៃទី ១',
        date: '១៤ មេសា ២០២៥',
        kasangRiel: 1402500,
        kasangUsd: 200,
        bangsukolRiel: 1788000,
        bangsukolUsd: 0,
        phnomKhsachRiel: 1370000,
        phnomKhsachUsd: 0
      },
      {
        id: 'kny-2025-d2',
        dayLabel: 'ថ្ងៃទី ២',
        date: '១៥ មេសា ២០២៥',
        kasangRiel: 1970000,
        kasangUsd: 0,
        bangsukolRiel: 2228500,
        bangsukolUsd: 0,
        phnomKhsachRiel: 1700000,
        phnomKhsachUsd: 0
      },
      {
        id: 'kny-2025-d3',
        dayLabel: 'ថ្ងៃទី ៣',
        date: '១៦ មេសា ២០២៥',
        kasangRiel: 803500,
        kasangUsd: 0,
        bangsukolRiel: 1274000,
        bangsukolUsd: 0,
        phnomKhsachRiel: 830000,
        phnomKhsachUsd: 0
      }
    ];
  } else if (yearStr === '2026') {
    belaRows = [
      {
        id: 'kny-2026-d1',
        dayLabel: 'ថ្ងៃទី ១',
        date: '១៤ មេសា ២០២៦',
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0
      },
      {
        id: 'kny-2026-d2',
        dayLabel: 'ថ្ងៃទី ២',
        date: '១៥ មេសា ២០២៦',
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0
      },
      {
        id: 'kny-2026-d3',
        dayLabel: 'ថ្ងៃទី ៣',
        date: '១៦ មេសា ២០២៦',
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0
      },
      {
        id: 'kny-2026-sum',
        dayLabel: 'សរុបកសាង ២០២៦',
        date: '៣០ មេសា ២០២៦',
        kasangRiel: 4467000,
        kasangUsd: 51,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0,
        isCustomRow: true
      }
    ];
    expenseRiel = 669500;
    expenseUsd = 0;
    expenseNote = 'ដកចំណាយក្នុងរដូវបុណ្យចូលឆ្នាំ ២០២៦';
  } else {
    belaRows = [
      {
        id: `kny-${yearStr}-d1`,
        dayLabel: 'ថ្ងៃទី ១',
        date: `១៤ មេសា ${khYear}`,
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0
      },
      {
        id: `kny-${yearStr}-d2`,
        dayLabel: 'ថ្ងៃទី ២',
        date: `១៥ មេសា ${khYear}`,
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0
      },
      {
        id: `kny-${yearStr}-d3`,
        dayLabel: 'ថ្ងៃទី ៣',
        date: `១៦ មេសា ${khYear}`,
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0
      }
    ];
  }

  // Non-destructively preserve any user-added custom items from legacy `items`
  const legacyItems = Array.isArray(existingKny?.items) ? existingKny.items : [];
  const customLegacyItems = legacyItems.filter((it) => it && !/^kny-(1[01]|[1-9])$/.test(String(it.id || '')));
  customLegacyItems.forEach((it, idx) => {
    const r = Number(it.amountRiel) || 0;
    const u = Number(it.amountUsd) || 0;
    if (it.type === 'expense') {
      expenseRiel += r;
      expenseUsd = Number((expenseUsd + u).toFixed(2));
    } else if (r > 0 || u > 0 || String(it.description || '').trim()) {
      belaRows.push({
        id: it.id || `kny-legacy-${idx}`,
        dayLabel: String(it.description || 'ចំណូលបន្ថែម').trim(),
        date: String(it.date || '').trim(),
        kasangRiel: r,
        kasangUsd: u,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0,
        isCustomRow: true
      });
    }
  });

  return {
    activeDayKey: 'ថ្ងៃទី ១',
    docMode: 'day_donors',
    daysData,
    belaRows,
    expenseRiel,
    expenseUsd,
    expenseNote
  };
}

/**
 * One-time non-destructive upgrade of `khmer_new_year` onto the 3-day / 3-section model.
 */
export function upgradeKnyToPchumBenModel(kny, yr) {
  if (!kny || typeof kny !== 'object') return;
  if (Array.isArray(kny.belaRows) && kny.belaRows.length > 0 && kny.daysData) return;
  const fresh = buildDefaultKnyYearData(yr, kny);
  kny.activeDayKey = fresh.activeDayKey;
  kny.docMode = fresh.docMode;
  kny.daysData = fresh.daysData;
  kny.belaRows = fresh.belaRows;
  kny.expenseRiel = fresh.expenseRiel;
  kny.expenseUsd = fresh.expenseUsd;
  kny.expenseNote = fresh.expenseNote;
  kny.dateRange = `ថ្ងៃទី១៤-១៥-១៦ ខែមេសា ឆ្នាំ${toKhmerDigits(String(yr || '2026'))}`;
}

/**
 * Non-destructively remove untouched auto-generated Kathin default groups & 0-amount default summary rows
 * on 2027+ new years so the user starts cleanly with only `+ បន្ថែមថ្មី`.
 * Preserves 100% of user-added custom groups, groups with donors, and non-zero summary rows.
 */
function cleanEmptyDefaultKathinGroups(kt) {
  if (!kt || typeof kt !== 'object') return;

  const oldGroups = kt.groupsData || {};
  const keptGroups = {};
  Object.entries(oldGroups).forEach(([k, grp]) => {
    const donors = Array.isArray(grp?.donors) ? grp.donors : [];
    const isAutoDefaultKey = /^(កន្លែងទទួលបច្ច័យ ថ្ងៃទី[១២]|តាមរយៈលោកគ្រូធំ)\s*\(/.test(String(k || '').trim());
    if (!grp?.isCustomGroup && donors.length === 0 && isAutoDefaultKey) {
      return;
    }
    keptGroups[k] = grp;
  });
  kt.groupsData = keptGroups;

  const keptKeys = Object.keys(keptGroups);
  if (!keptGroups[kt.activeGroupKey]) {
    kt.activeGroupKey = keptKeys[0] || '';
  }
  if (keptKeys.length === 0 && kt.docMode === 'donor_list') {
    kt.docMode = 'summary_all';
  }

  if (Array.isArray(kt.summary2026)) {
    kt.summary2026 = kt.summary2026.filter((row) => {
      if (!row) return false;
      if (row.linkedGroupKey && keptGroups[row.linkedGroupKey]) return true;
      const hasAmount =
        (Number(row.cashRiel) || 0) !== 0 ||
        (Number(row.cashUsd) || 0) !== 0 ||
        (Number(row.qrRiel) || 0) !== 0 ||
        (Number(row.qrUsd) || 0) !== 0 ||
        (Number(row.totalRiel) || 0) !== 0 ||
        (Number(row.totalUsd) || 0) !== 0;
      if (hasAmount) return true;
      const isAutoDefaultSummary =
        !row.linkedGroupKey &&
        /^(បច្ច័យកន្លែងទទួល|បច្ច័យតាមរយៈលោកគ្រូធំ|បច្ច័យប្រគេនព្រះសង្ឃ)/.test(String(row.title || '').trim());
      return !isAutoDefaultSummary;
    });
  }
}

/**
 * Strictly isolate a new year's (2027+) ceremonies from historical 2024/2025/2026 labels, groups, and amounts.
 * When `preserveUserDonors: true`, migrates any donors/items already entered by the user into the clean year groups.
 */
export function sanitizeNewYearCeremonies(ceremonies, yr, { preserveUserDonors = false } = {}) {
  if (!ceremonies || typeof ceremonies !== 'object') return;
  const khYear = toKhmerDigits(String(yr || '2027'));
  const blankSigDate = `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${khYear}`;

  // 1. Pchum Ben
  if (ceremonies.pchum_ben) {
    const pb = ceremonies.pchum_ben;
    pb.dateRange = `ឆ្នាំ${khYear}`;
    if (!preserveUserDonors || !pb.signatureDate || /២០២[៤៥៦]|202[456]/.test(pb.signatureDate)) {
      pb.signatureDate = blankSigDate;
    }
    if (!preserveUserDonors || /២០២[៤៥៦]|202[456]/.test(String(pb.leaderNote || ''))) {
      pb.leaderNote = '';
    }
    if (!preserveUserDonors) {
      pb.expenses = [];
    }
    if (pb.shiftsData) {
      Object.keys(pb.shiftsData).forEach((sk) => {
        const sh = pb.shiftsData[sk];
        if (!sh) return;
        if (sh.subtitle && /២០២[៤៥៦]|202[456]/.test(sh.subtitle)) {
          sh.subtitle = `${sk} (ឆ្នាំ${khYear})`;
        }
        if (!preserveUserDonors) {
          sh.donors = [];
        }
      });
    }
    if (!preserveUserDonors && Array.isArray(pb.belaRows)) {
      pb.belaRows = pb.belaRows.map((r) => ({
        ...r,
        date: '',
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0,
        radioRiel: 0,
        radioUsd: 0,
        bayBattaboRiel: 0,
        bayBattaboUsd: 0
      }));
    }
  }

  // 2. Cheng Meng
  if (ceremonies.cheng_meng) {
    const cm = ceremonies.cheng_meng;
    cm.dateRange = `ឆ្នាំ${khYear}`;
    if (!preserveUserDonors) {
      cm.docMode = 'donors';
    }
    if (!preserveUserDonors || !cm.solarDate || /២០២[៤៥៦]|202[456]/.test(cm.solarDate)) {
      cm.solarDate = blankSigDate;
    }
    if (!preserveUserDonors || /២០២[៤៥៦]|202[456]/.test(String(cm.lunarDate || ''))) {
      cm.lunarDate = '';
    }
    if (!preserveUserDonors) {
      cm.items = [];
      cm.donors = [];
    } else if (!Array.isArray(cm.donors)) {
      cm.donors = [];
    }
  }

  // 3. Khmer New Year (3-day / 3-section Pchum-Ben-modeled structure)
  if (ceremonies.khmer_new_year) {
    const kny = ceremonies.khmer_new_year;
    kny.dateRange = `ថ្ងៃទី១៤-១៥-១៦ ខែមេសា ឆ្នាំ${khYear}`;
    if (!preserveUserDonors || !kny.solarDate || /២០២[៤៥៦]|202[456]/.test(kny.solarDate)) {
      kny.solarDate = blankSigDate;
    }
    if (!preserveUserDonors || /២០២[៤៥៦]|202[456]/.test(String(kny.lunarDate || ''))) {
      kny.lunarDate = '';
    }
    kny.comparisonRows = [];
    if (!preserveUserDonors) {
      const cleanKny = buildDefaultKnyYearData(yr, null);
      kny.activeDayKey = cleanKny.activeDayKey;
      kny.docMode = cleanKny.docMode;
      kny.daysData = cleanKny.daysData;
      kny.belaRows = cleanKny.belaRows;
      kny.expenseRiel = 0;
      kny.expenseUsd = 0;
      kny.expenseNote = cleanKny.expenseNote;
      kny.items = [];
      kny.donors = [];
    } else {
      if (!Array.isArray(kny.donors)) kny.donors = [];
      if (!Array.isArray(kny.belaRows) || !kny.daysData) {
        upgradeKnyToPchumBenModel(kny, yr);
      }
    }
  }

  // 4. Kathin — New years (2027+) start clean with ZERO pre-made default groups (user adds via `+ បន្ថែមថ្មី`)
  if (ceremonies.kathin) {
    const kt = ceremonies.kathin;
    const oldGroups = kt.groupsData || {};

    kt.dateRange = `ឆ្នាំ${khYear}`;
    if (!preserveUserDonors || !kt.signatureDate || /២០២[៤៥៦]|202[456]/.test(kt.signatureDate)) {
      kt.signatureDate = blankSigDate;
    }

    if (!preserveUserDonors) {
      kt.groupsData = {};
      kt.activeGroupKey = '';
      kt.docMode = 'summary_all';
      kt.summary2026 = [];
    } else {
      const preservedGroups = {};
      Object.entries(oldGroups).forEach(([k, grp]) => {
        const list = Array.isArray(grp?.donors) ? grp.donors : [];
        if (grp?.isCustomGroup || list.length > 0) {
          preservedGroups[k] = {
            ...grp,
            label: grp?.label || k,
            donors: list
          };
        }
      });
      kt.groupsData = preservedGroups;
      const keptKeys = Object.keys(preservedGroups);
      kt.activeGroupKey = preservedGroups[kt.activeGroupKey] ? kt.activeGroupKey : keptKeys[0] || '';
      if (keptKeys.length === 0 && kt.docMode === 'donor_list') {
        kt.docMode = 'summary_all';
      } else {
        kt.docMode =
          kt.docMode === 'donor_list' || kt.docMode === 'monk_requisites' ? kt.docMode : 'summary_all';
      }

      const oldSummary = Array.isArray(kt.summary2026) ? kt.summary2026 : [];
      kt.summary2026 = oldSummary.filter((row) => {
        if (!row) return false;
        if (row.linkedGroupKey && preservedGroups[row.linkedGroupKey]) return true;
        return (
          (Number(row.cashRiel) || 0) !== 0 ||
          (Number(row.cashUsd) || 0) !== 0 ||
          (Number(row.qrRiel) || 0) !== 0 ||
          (Number(row.qrUsd) || 0) !== 0 ||
          (Number(row.totalRiel) || 0) !== 0 ||
          (Number(row.totalUsd) || 0) !== 0
        );
      });
    }

    kt.summary2025Sections = [
      {
        section: 'ផ្នែកកសាង ឬសង្កត់ត្រៃ (ថ្ងៃទី១ + ថ្ងៃទី២)',
        day1Riel: 0,
        day1Usd: 0,
        day2Riel: 0,
        day2Usd: 0,
        totalRiel: 0,
        totalUsd: 0
      },
      {
        section: 'ផ្នែកប្រគេនព្រះសង្ឃ (ថ្ងៃទី១ + ថ្ងៃទី២)',
        day1Riel: 0,
        day1Usd: 0,
        day2Riel: 0,
        day2Usd: 0,
        totalRiel: 0,
        totalUsd: 0
      },
      {
        section: 'ផ្នែកចង្ហាន់ (ថ្ងៃទី១ + ថ្ងៃទី២)',
        day1Riel: 0,
        day1Usd: 0,
        day2Riel: 0,
        day2Usd: 0,
        totalRiel: 0,
        totalUsd: 0
      }
    ];

    if (!preserveUserDonors || /រដ្ឋមន្ត្រី|២០២[៤៥៦]|10,000,000|១០,០០០,០០០/.test(String(kt.leaderNote || ''))) {
      kt.leaderNote = '';
    }
    if (!preserveUserDonors || (Array.isArray(kt.requisites) && kt.requisites.some((r) => Number(r.qty) === 159))) {
      kt.requisites = [
        { id: `req-${yr}-1`, name: 'ត្រៃ', qty: 0 },
        { id: `req-${yr}-2`, name: 'លៀង', qty: 0 },
        { id: `req-${yr}-3`, name: 'ស្បង់', qty: 0 },
        { id: `req-${yr}-4`, name: 'បាត្រ', qty: 0 }
      ];
    }
    if (!preserveUserDonors) {
      kt.expenses = [];
    }
  }
}

export function hasBuiltinCeremonyData(ceremonies, id) {
  if (!ceremonies || !ceremonies[id]) return false;
  const c = ceremonies[id];
  if (id === 'pchum_ben') {
    const hasShiftDonors = Object.values(c.shiftsData || {}).some(
      (sh) => Array.isArray(sh?.donors) && sh.donors.length > 0
    );
    const hasBelaAmounts = (c.belaRows || []).some(
      (r) =>
        (Number(r.kasangRiel) || 0) > 0 ||
        (Number(r.kasangUsd) || 0) > 0 ||
        (Number(r.bangsukolRiel) || 0) > 0 ||
        (Number(r.bangsukolUsd) || 0) > 0 ||
        (Number(r.phnomKhsachRiel) || 0) > 0 ||
        (Number(r.phnomKhsachUsd) || 0) > 0 ||
        (Number(r.radioRiel) || 0) > 0 ||
        (Number(r.bayBattaboRiel) || 0) > 0
    );
    return hasShiftDonors || hasBelaAmounts || (c.expenses?.length || 0) > 0;
  }
  if (id === 'kathin') {
    const hasGroupDonors = Object.values(c.groupsData || {}).some(
      (g) => Array.isArray(g?.donors) && g.donors.length > 0
    );
    const hasSummaryAmounts = (c.summary2026 || []).some(
      (r) =>
        (Number(r.cashRiel) || 0) > 0 ||
        (Number(r.cashUsd) || 0) > 0 ||
        (Number(r.qrRiel) || 0) > 0 ||
        (Number(r.qrUsd) || 0) > 0
    );
    return hasGroupDonors || hasSummaryAmounts || (c.expenses?.length || 0) > 0;
  }
  if (id === 'khmer_new_year') {
    const hasDayDonors = Object.values(c.daysData || {}).some(
      (day) => Array.isArray(day?.donors) && day.donors.length > 0
    );
    const hasBelaAmounts = (c.belaRows || []).some(
      (r) =>
        (Number(r.kasangRiel) || 0) > 0 ||
        (Number(r.kasangUsd) || 0) > 0 ||
        (Number(r.bangsukolRiel) || 0) > 0 ||
        (Number(r.bangsukolUsd) || 0) > 0 ||
        (Number(r.phnomKhsachRiel) || 0) > 0 ||
        (Number(r.phnomKhsachUsd) || 0) > 0
    );
    const hasExp = (Number(c.expenseRiel) || 0) > 0 || (Number(c.expenseUsd) || 0) > 0;
    return (
      hasDayDonors ||
      hasBelaAmounts ||
      hasExp ||
      (Array.isArray(c.donors) && c.donors.length > 0) ||
      (Array.isArray(c.items) && c.items.length > 0)
    );
  }
  return (
    (Array.isArray(c.items) && c.items.length > 0) ||
    (Array.isArray(c.donors) && c.donors.length > 0)
  );
}

/**
 * Returns the built-in ceremony IDs enabled in the given year's ceremonies object.
 * Historical years (2025, 2026) without enabledBuiltins keep all 4 built-ins visible.
 * Newly created years (2027+) start with enabledBuiltins: [] so only "+ បន្ថែមបុណ្យ" appears.
 */
export function getEnabledBuiltinCeremonyIds(ceremonies) {
  if (!ceremonies) return BUILTIN_CEREMONY_IDS;
  if (Array.isArray(ceremonies.enabledBuiltins)) {
    return BUILTIN_CEREMONY_IDS.filter((id) => ceremonies.enabledBuiltins.includes(id));
  }
  return BUILTIN_CEREMONY_IDS;
}

export function getVisibleCeremonyIds(ceremonies) {
  const builtins = getEnabledBuiltinCeremonyIds(ceremonies);
  const customList = Array.isArray(ceremonies?.customList) ? ceremonies.customList : [];
  const customIds = customList.map((c) => c?.id).filter(Boolean);
  const validSet = new Set([...builtins, ...customIds]);

  const ordered = [];
  const seen = new Set();
  const pushUnique = (id) => {
    if (!id || !validSet.has(id) || seen.has(id)) return;
    seen.add(id);
    ordered.push(id);
  };

  // 1. Explicit newest-first order recorded whenever a ceremony is newly created or added
  if (Array.isArray(ceremonies?.ceremonyOrder)) {
    ceremonies.ceremonyOrder.forEach(pushUnique);
  }

  // 2. Any custom ceremonies not yet in ceremonyOrder (newest on top)
  const remainingCustoms = customList
    .filter((c) => c?.id && !seen.has(c.id))
    .slice()
    .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
  if (remainingCustoms.every((c) => !c.createdAt)) {
    remainingCustoms.reverse().forEach((c) => pushUnique(c.id));
  } else {
    remainingCustoms.forEach((c) => pushUnique(c.id));
  }

  // 3. Remaining enabled built-in ceremonies (in their stored or default order)
  if (Array.isArray(ceremonies?.enabledBuiltins)) {
    ceremonies.enabledBuiltins.forEach(pushUnique);
  }
  builtins.forEach(pushUnique);

  return ordered;
}

/**
 * Smart Cambodian festival season auto-selector for 1-Click "ពិធីបុណ្យ" entry:
 *  - Mar 15 – Apr 10  => cheng_meng (ឆេងម៉េង)
 *  - Apr 11 – Apr 30  => khmer_new_year (ចូលឆ្នាំខ្មែរ)
 *  - Sep 01 – Oct 15  => pchum_ben (ភ្ជុំបិណ្ឌ)
 *  - Oct 16 – Dec 31  => kathin (កឋិនទាន)
 * Falls back to the first available ceremony in the active year (or null if empty new year).
 */
export function getSeasonalCeremonyId(ceremonies, nowDate = new Date()) {
  const visibleIds = getVisibleCeremonyIds(ceremonies);
  if (visibleIds.length === 0) return null;

  const month = nowDate.getMonth() + 1; // 1..12
  const day = nowDate.getDate(); // 1..31
  const md = month * 100 + day;

  let seasonalId = null;
  if (md >= 315 && md <= 410) {
    seasonalId = 'cheng_meng';
  } else if (md >= 411 && md <= 430) {
    seasonalId = 'khmer_new_year';
  } else if (md >= 901 && md <= 1015) {
    seasonalId = 'pchum_ben';
  } else if (md >= 1016 && md <= 1231) {
    seasonalId = 'kathin';
  }

  if (seasonalId && visibleIds.includes(seasonalId)) {
    return seasonalId;
  }
  return visibleIds[0];
}

export const CUSTOM_CEREMONY_COLORS = [
  '#0d9488',
  '#7c3aed',
  '#2563eb',
  '#ea580c',
  '#db2777',
  '#15803d',
  '#b45309',
  '#4f46e5'
];

export const CUSTOM_CEREMONY_ICONS = [
  '🪷',
  '🏮',
  '🌸',
  '🙏',
  '☸️',
  '🕯️',
  '🎊',
  '🌺',
  '🎋',
  '📿'
];

/**
 * Build a clean custom ceremony object matching Wat Khemavan A4 Income/Expense sheet structure.
 */
export function createCustomCeremonyRecord({
  title,
  icon = '🪷',
  orientation = 'portrait',
  year = '2026',
  existingCount = 0
}) {
  const cleanTitle = String(title || '').trim();
  const khYear = toKhmerDigits(String(year || '2026'));
  const hasBounPrefix = /^(?:ពិធី)?បុណ្យ/.test(cleanTitle);
  const fullName = hasBounPrefix ? cleanTitle : `បុណ្យ${cleanTitle}`;
  const color = CUSTOM_CEREMONY_COLORS[existingCount % CUSTOM_CEREMONY_COLORS.length];
  return {
    id: `custom_ceremony_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    isCustom: true,
    createdAt: Date.now(),
    shortTitle: cleanTitle,
    name: fullName,
    icon: icon || '🪷',
    orientation: orientation === 'landscape' ? 'landscape' : 'portrait',
    color,
    dateRange: `ឆ្នាំ${khYear}`,
    docMode: 'donors',
    lunarDate: '',
    solarDate: `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${khYear}`,
    items: [],
    donors: []
  };
}

// ============================================================================
// Ceremony Balance -> Monthly Income/Expense Ledger Auto-Transfer Engine
// ============================================================================

export const CEREMONY_ALL_TRANSFER_ID = '__all_ceremonies__';

/**
 * Automatically detect the real-time calendar month when the user clicks "បញ្ចូលចូលខែ"
 * so any click during e.g. April goes into មេសា, December goes into ធ្នូ, etc.
 */
export function getAutoTransferTargetMonth(yearStr = '2026', nowDate = new Date()) {
  const yr = String(yearStr || nowDate.getFullYear());
  const monthIndex = nowDate.getMonth() + 1; // 1..12
  const monthKey = makeMonthKey(monthIndex, yr);
  const shortMonthName = KHMER_SOLAR_MONTHS[monthIndex - 1] || 'មករា';
  const dd = String(nowDate.getDate()).padStart(2, '0');
  const mm = String(monthIndex).padStart(2, '0');
  return {
    monthIndex,
    monthKey,
    shortMonthName,
    dateStr: `${dd}/${mm}/${yr}`
  };
}

/**
 * Scan all months in the active year's incomeExpense.monthsData to find which ceremonies
 * (or overall ceremony balance) have already been transferred into the monthly ledger.
 */
export function findCeremonyLedgerTransfers(incomeExpense) {
  const byCeremonyId = {};
  let allCeremonies = null;
  const monthsData = incomeExpense?.monthsData || {};

  Object.entries(monthsData).forEach(([mKey, mObj]) => {
    const shortMonth = String(mKey || '').split(' ')[0] || mKey;
    (mObj?.entries || []).forEach((entry) => {
      const srcId = entry?.sourceCeremonyId;
      if (!srcId) return;
      const netRiel = (Number(entry.incomeRiel) || 0) - (Number(entry.expenseRiel) || 0);
      const netUsd = Number(
        ((Number(entry.incomeUsd) || 0) - (Number(entry.expenseUsd) || 0)).toFixed(2)
      );
      const info = {
        sourceCeremonyId: srcId,
        monthKey: mKey,
        shortMonth,
        entryId: entry.id,
        voucherNo: entry.voucherNo || '',
        balanceRiel: netRiel,
        balanceUsd: netUsd
      };
      if (srcId === CEREMONY_ALL_TRANSFER_ID) {
        allCeremonies = info;
      } else {
        byCeremonyId[srcId] = info;
      }
    });
  });

  return { byCeremonyId, allCeremonies };
}

function getNextVoucherNoForMonthEntries(entries = [], targetType = 'income') {
  let maxNo = 0;
  (entries || []).forEach((item) => {
    const isExp =
      item.type === 'expense' ||
      (!Number(item.incomeRiel) &&
        !Number(item.incomeUsd) &&
        (Number(item.expenseRiel) > 0 || Number(item.expenseUsd) > 0));
    const itemType = isExp
      ? 'expense'
      : Number(item.incomeRiel) > 0 || Number(item.incomeUsd) > 0 || item.type === 'income'
        ? 'income'
        : '';
    if (itemType !== targetType) return;
    const parsed = parseInt(String(item.voucherNo || '').replace(/\D/g, ''), 10);
    if (Number.isFinite(parsed) && parsed > maxNo) maxNo = parsed;
  });
  return String(maxNo + 1);
}

/**
 * Keep subsequent months' opening balances in sync after modifying an earlier month.
 */
function propagateOpeningBalancesForward(incomeExpense) {
  const monthsData = incomeExpense?.monthsData;
  if (!monthsData) return;
  const ordered = Object.entries(monthsData)
    .map(([key, m], idx) => ({
      key,
      month: m,
      idx: Number(m?.monthIndex) || getMonthIndexFromKey(key) || idx + 1
    }))
    .sort((a, b) => a.idx - b.idx);

  let prevClosingRiel = null;
  let prevClosingUsd = null;
  ordered.forEach((item, i) => {
    const m = item.month;
    if (!m) return;
    if (i > 0 && prevClosingRiel !== null && prevClosingUsd !== null) {
      m.openingRiel = prevClosingRiel;
      m.openingUsd = prevClosingUsd;
    }
    const entries = m.entries || [];
    const incR = entries.reduce((s, e) => s + (Number(e.incomeRiel) || 0), 0);
    const incU = entries.reduce((s, e) => s + (Number(e.incomeUsd) || 0), 0);
    const expR = entries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
    const expU = entries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0);
    prevClosingRiel = (Number(m.openingRiel) || 0) + incR - expR;
    prevClosingUsd = Number(((Number(m.openingUsd) || 0) + incU - expU).toFixed(2));
  });
}

/**
 * Insert or update a ceremony balance row directly inside the auto-detected month
 * of `incomeExpense.monthsData` (creating that month automatically if it doesn't exist yet).
 */
export function upsertCeremonyBalanceToMonthlyLedger(
  incomeExpense,
  yearStr,
  { sourceId, description, balanceRiel = 0, balanceUsd = 0 },
  nowDate = new Date()
) {
  if (!incomeExpense || !sourceId) return null;
  const yr = String(yearStr || nowDate.getFullYear());
  const balR = Math.round(Number(balanceRiel) || 0);
  const balU = Number((Number(balanceUsd) || 0).toFixed(2));
  if (balR === 0 && balU === 0) return null;

  const incR = balR > 0 ? balR : 0;
  const expR = balR < 0 ? Math.abs(balR) : 0;
  const incU = balU > 0 ? balU : 0;
  const expU = balU < 0 ? Math.abs(balU) : 0;
  const resolvedType = incR > 0 || incU > 0 ? 'income' : 'expense';

  if (!incomeExpense.monthsData) incomeExpense.monthsData = {};

  // 1. Check if already transferred in any month of this year -> update in-place (zero duplicates!)
  for (const [mKey, mObj] of Object.entries(incomeExpense.monthsData)) {
    const existing = (mObj?.entries || []).find((e) => e?.sourceCeremonyId === sourceId);
    if (existing) {
      const prevClose = computeMonthClosingBalance(mObj);
      existing.description = description;
      existing.type = resolvedType;
      existing.incomeRiel = incR;
      existing.incomeUsd = incU;
      existing.expenseRiel = expR;
      existing.expenseUsd = expU;
      existing.isRecurringDefault = false;
      mObj.entries = orderMonthlyEntriesIncomeFirst(mObj.entries);
      cascadeMonthOpeningDelta(incomeExpense, mKey, prevClose, computeMonthClosingBalance(mObj));
      return {
        action: 'updated',
        monthKey: mKey,
        shortMonthName: String(mKey).split(' ')[0] || mKey,
        voucherNo: existing.voucherNo || ''
      };
    }
  }

  // 2. Auto-detect current calendar month & ensure it exists in monthsData
  const target = getAutoTransferTargetMonth(yr, nowDate);
  const ensuredMonthKey = addMonthToYearIncomeExpense(incomeExpense, yr, target.monthIndex, {
    switchActive: false
  });
  const monthObj = incomeExpense.monthsData[ensuredMonthKey];
  if (!monthObj) return null;
  if (!Array.isArray(monthObj.entries)) monthObj.entries = [];

  const prevClose = computeMonthClosingBalance(monthObj);
  const nextVoucherNo = getNextVoucherNoForMonthEntries(monthObj.entries, resolvedType);
  monthObj.entries.push({
    id: `cer-sync-${sourceId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    voucherNo: nextVoucherNo,
    date: target.dateStr,
    description,
    type: resolvedType,
    incomeRiel: incR,
    incomeUsd: incU,
    expenseRiel: expR,
    expenseUsd: expU,
    sourceCeremonyId: sourceId
  });
  monthObj.entries = orderMonthlyEntriesIncomeFirst(monthObj.entries);

  cascadeMonthOpeningDelta(
    incomeExpense,
    ensuredMonthKey,
    prevClose,
    computeMonthClosingBalance(monthObj)
  );
  return {
    action: 'inserted',
    monthKey: ensuredMonthKey,
    shortMonthName: target.shortMonthName,
    voucherNo: nextVoucherNo
  };
}

// ============================================================================
// CROSS-YEAR CEREMONY COMPARISON HELPERS (Khmer New Year & Pchum Ben)
// Supports automatic last-2-year comparison AND custom 2-year pair selection
// ============================================================================

const KNY_HISTORICAL_BY_YEAR = {
  '2024': {
    year: '2024',
    kasangRiel: 4912000,
    kasangUsd: 0,
    phnomKhsachRiel: 2236000,
    phnomKhsachUsd: 0,
    bangsukolRiel: 6637500,
    bangsukolUsd: 0,
    totalRiel: 13785500,
    totalUsd: 0
  },
  '2025': {
    year: '2025',
    kasangRiel: 4176000,
    kasangUsd: 200,
    phnomKhsachRiel: 3900000,
    phnomKhsachUsd: 0,
    bangsukolRiel: 5290500,
    bangsukolUsd: 0,
    totalRiel: 13366500,
    totalUsd: 200
  }
};

const PB_HISTORICAL_BY_YEAR = {
  '2024': {
    year: '2024',
    kasangRiel: 39306000,
    kasangUsd: 2153,
    phnomKhsachRiel: 28243000,
    phnomKhsachUsd: 30,
    bangsukolRiel: 41762000,
    bangsukolUsd: 233,
    radioRiel: 4676500,
    radioUsd: 0,
    bayBattaboRiel: 4527000,
    totalRiel: 118514500,
    totalUsd: 2416
  },
  '2025': {
    year: '2025',
    kasangRiel: 46936900,
    kasangUsd: 245,
    phnomKhsachRiel: 25810000,
    phnomKhsachUsd: 30,
    bangsukolRiel: 38022500,
    bangsukolUsd: 125,
    radioRiel: 4108000,
    radioUsd: 10,
    bayBattaboRiel: 3126000,
    totalRiel: 118003400,
    totalUsd: 400
  },
  '2026': {
    year: '2026',
    kasangRiel: 62442000,
    kasangUsd: 10145,
    phnomKhsachRiel: 26322000,
    phnomKhsachUsd: 35,
    bangsukolRiel: 33967000,
    bangsukolUsd: 40,
    radioRiel: 2865500,
    radioUsd: 0,
    bayBattaboRiel: 3892600,
    totalRiel: 129489100,
    totalUsd: 10220
  }
};

function khmerDigitsToLatinStr(input) {
  const map = { '០': '0', '១': '1', '២': '2', '៣': '3', '៤': '4', '៥': '5', '៦': '6', '៧': '7', '៨': '8', '៩': '9' };
  return String(input || '').replace(/[០-៩]/g, (ch) => map[ch] || ch);
}

function extractFourDigitYear(label) {
  const m = khmerDigitsToLatinStr(label).match(/\b(20\d{2})\b/);
  return m ? m[1] : '';
}

function roundUsd2(val) {
  return Number((Number(val) || 0).toFixed(2));
}

function sumKnyBelaRowsForYear(yr, knyObj) {
  const fallback =
    !knyObj || !Array.isArray(knyObj.belaRows)
      ? buildDefaultKnyYearData(yr, knyObj || null)
      : null;
  const rows = Array.isArray(knyObj?.belaRows) ? knyObj.belaRows : fallback?.belaRows || [];
  const totals = rows.reduce(
    (acc, r) => {
      acc.kasangRiel += Number(r?.kasangRiel) || 0;
      acc.kasangUsd = roundUsd2(acc.kasangUsd + (Number(r?.kasangUsd) || 0));
      acc.phnomKhsachRiel += Number(r?.phnomKhsachRiel) || 0;
      acc.phnomKhsachUsd = roundUsd2(acc.phnomKhsachUsd + (Number(r?.phnomKhsachUsd) || 0));
      acc.bangsukolRiel += Number(r?.bangsukolRiel) || 0;
      acc.bangsukolUsd = roundUsd2(acc.bangsukolUsd + (Number(r?.bangsukolUsd) || 0));
      return acc;
    },
    {
      year: String(yr),
      kasangRiel: 0,
      kasangUsd: 0,
      phnomKhsachRiel: 0,
      phnomKhsachUsd: 0,
      bangsukolRiel: 0,
      bangsukolUsd: 0
    }
  );
  totals.totalRiel = totals.kasangRiel + totals.phnomKhsachRiel + totals.bangsukolRiel;
  totals.totalUsd = roundUsd2(totals.kasangUsd + totals.phnomKhsachUsd + totals.bangsukolUsd);
  return totals;
}

/**
 * Build live + historical yearly totals map for Khmer New Year across 2024, 2025, 2026, 2027+.
 */
export function buildKnyYearlyComparisonCatalog(yearsArchive = {}, currentKny = null, activeYear = '2026') {
  const byYear = {
    '2024': { ...KNY_HISTORICAL_BY_YEAR['2024'] }
  };

  // Preserve any custom historical 2024 row if present in comparisonRows
  const scanCompRows = (rows) => {
    if (!Array.isArray(rows)) return;
    rows.forEach((r) => {
      const y = extractFourDigitYear(r?.year);
      if (y === '2024') {
        const kasangRiel = Number(r.kasangRiel) || 0;
        const kasangUsd = roundUsd2(r.kasangUsd);
        const phnomKhsachRiel = Number(r.phnomKhsachRiel) || 0;
        const phnomKhsachUsd = roundUsd2(r.phnomKhsachUsd);
        const bangsukolRiel = Number(r.bangsukolRiel) || 0;
        const bangsukolUsd = roundUsd2(r.bangsukolUsd);
        byYear['2024'] = {
          year: '2024',
          kasangRiel,
          kasangUsd,
          phnomKhsachRiel,
          phnomKhsachUsd,
          bangsukolRiel,
          bangsukolUsd,
          totalRiel: Number(r.totalRiel) || kasangRiel + phnomKhsachRiel + bangsukolRiel,
          totalUsd:
            r.totalUsd !== undefined
              ? roundUsd2(r.totalUsd)
              : roundUsd2(kasangUsd + phnomKhsachUsd + bangsukolUsd)
        };
      }
    });
  };
  scanCompRows(currentKny?.comparisonRows);

  const archiveKeys = sortYearsAsc(Object.keys(yearsArchive || {}));
  archiveKeys.forEach((yr) => {
    const kny = yearsArchive?.[yr]?.ceremonies?.khmer_new_year;
    scanCompRows(kny?.comparisonRows);
    byYear[yr] = sumKnyBelaRowsForYear(yr, kny);
  });

  if (activeYear && !byYear[String(activeYear)] && currentKny) {
    byYear[String(activeYear)] = sumKnyBelaRowsForYear(String(activeYear), currentKny);
  }
  if (!byYear['2025']) {
    byYear['2025'] = { ...KNY_HISTORICAL_BY_YEAR['2025'] };
  }

  return {
    years: sortYearsAsc(Object.keys(byYear)),
    byYear
  };
}

function sumPbBelaRowsForYear(yr, pbObj) {
  const rows = Array.isArray(pbObj?.belaRows) ? pbObj.belaRows : [];
  const totals = rows.reduce(
    (acc, r) => {
      acc.kasangRiel += Number(r?.kasangRiel) || 0;
      acc.kasangUsd = roundUsd2(acc.kasangUsd + (Number(r?.kasangUsd) || 0));
      acc.phnomKhsachRiel += Number(r?.phnomKhsachRiel) || 0;
      acc.phnomKhsachUsd = roundUsd2(acc.phnomKhsachUsd + (Number(r?.phnomKhsachUsd) || 0));
      acc.bangsukolRiel += Number(r?.bangsukolRiel) || 0;
      acc.bangsukolUsd = roundUsd2(acc.bangsukolUsd + (Number(r?.bangsukolUsd) || 0));
      acc.radioRiel += Number(r?.radioRiel) || 0;
      acc.radioUsd = roundUsd2(acc.radioUsd + (Number(r?.radioUsd) || 0));
      acc.bayBattaboRiel += Number(r?.bayBattaboRiel) || 0;
      return acc;
    },
    {
      year: String(yr),
      kasangRiel: 0,
      kasangUsd: 0,
      phnomKhsachRiel: 0,
      phnomKhsachUsd: 0,
      bangsukolRiel: 0,
      bangsukolUsd: 0,
      radioRiel: 0,
      radioUsd: 0,
      bayBattaboRiel: 0
    }
  );
  totals.totalRiel =
    totals.kasangRiel +
    totals.phnomKhsachRiel +
    totals.bangsukolRiel +
    totals.radioRiel +
    totals.bayBattaboRiel;
  totals.totalUsd = roundUsd2(
    totals.kasangUsd + totals.phnomKhsachUsd + totals.bangsukolUsd + totals.radioUsd
  );
  return totals;
}

/**
 * Build live + historical yearly totals map for Pchum Ben across 2024, 2025, 2026, 2027+.
 * Guards 2025 against the legacy cloned 2026 belaRows baseline so authentic 2025 history is preserved.
 */
export function buildPbYearlyComparisonCatalog(yearsArchive = {}, currentPb = null, activeYear = '2026') {
  const byYear = {
    '2024': { ...PB_HISTORICAL_BY_YEAR['2024'] },
    '2025': { ...PB_HISTORICAL_BY_YEAR['2025'] },
    '2026': { ...PB_HISTORICAL_BY_YEAR['2026'] }
  };

  const scanCompRows = (rows) => {
    if (!Array.isArray(rows)) return;
    rows.forEach((r) => {
      const y = extractFourDigitYear(r?.year);
      if (y === '2024' || y === '2025') {
        const kasangRiel = Number(r.kasangRiel) || 0;
        const kasangUsd = roundUsd2(r.kasangUsd);
        const phnomKhsachRiel = Number(r.phnomKhsachRiel) || 0;
        const phnomKhsachUsd = roundUsd2(r.phnomKhsachUsd);
        const bangsukolRiel = Number(r.bangsukolRiel) || 0;
        const bangsukolUsd = roundUsd2(r.bangsukolUsd);
        const radioRiel = Number(r.radioRiel) || 0;
        const radioUsd = roundUsd2(r.radioUsd);
        const bayBattaboRiel = Number(r.bayBattaboRiel) || 0;
        byYear[y] = {
          year: y,
          kasangRiel,
          kasangUsd,
          phnomKhsachRiel,
          phnomKhsachUsd,
          bangsukolRiel,
          bangsukolUsd,
          radioRiel,
          radioUsd,
          bayBattaboRiel,
          totalRiel:
            Number(r.totalRiel) ||
            kasangRiel + phnomKhsachRiel + bangsukolRiel + radioRiel + bayBattaboRiel,
          totalUsd:
            r.totalUsd !== undefined
              ? roundUsd2(r.totalUsd)
              : roundUsd2(kasangUsd + phnomKhsachUsd + bangsukolUsd + radioUsd)
        };
      }
    });
  };
  scanCompRows(currentPb?.comparisonRows);

  const archiveKeys = sortYearsAsc(Object.keys(yearsArchive || {}));
  archiveKeys.forEach((yr) => {
    const pb = yearsArchive?.[yr]?.ceremonies?.pchum_ben;
    scanCompRows(pb?.comparisonRows);
    if (!pb || !Array.isArray(pb.belaRows) || pb.belaRows.length === 0) {
      if (!byYear[yr]) {
        byYear[yr] = sumPbBelaRowsForYear(yr, { belaRows: [] });
      }
      return;
    }
    const liveTotals = sumPbBelaRowsForYear(yr, pb);
    // For 2025 only: if belaRows are still the untouched cloned 2026 baseline, preserve authentic 2025 totals
    const isUntouched2026Clone =
      yr === '2025' &&
      liveTotals.kasangRiel === PB_HISTORICAL_BY_YEAR['2026'].kasangRiel &&
      liveTotals.bangsukolRiel === PB_HISTORICAL_BY_YEAR['2026'].bangsukolRiel &&
      liveTotals.totalRiel === PB_HISTORICAL_BY_YEAR['2026'].totalRiel;
    if (!isUntouched2026Clone) {
      byYear[yr] = liveTotals;
    }
  });

  if (activeYear && !byYear[String(activeYear)] && currentPb) {
    byYear[String(activeYear)] = sumPbBelaRowsForYear(String(activeYear), currentPb);
  }

  return {
    years: sortYearsAsc(Object.keys(byYear)),
    byYear
  };
}

/**
 * Default 2-year comparison pair: always compares the active year with its immediately preceding year
 * (e.g. 2026 -> ['2025', '2026'], 2025 -> ['2024', '2025'], 2027 -> ['2026', '2027']).
 */
export function getDefaultComparisonYearPair(availableYears = [], activeYear = '2026') {
  const sorted = sortYearsAsc(availableYears);
  if (sorted.length < 2) {
    const only = sorted[0] || String(activeYear || '2026');
    return [only, only];
  }
  const idx = sorted.indexOf(String(activeYear));
  if (idx >= 1) {
    return [sorted[idx - 1], sorted[idx]];
  }
  return [sorted[sorted.length - 2], sorted[sorted.length - 1]];
}

/**
 * Build up to 3 quick-select pairs around the latest / active 3-year window
 * (e.g. ['2024','2025'], ['2025','2026'], ['2024','2026']).
 */
export function getQuickComparisonYearPairs(availableYears = [], activeYear = '2026') {
  const sorted = sortYearsAsc(availableYears);
  if (sorted.length < 2) return [];
  if (sorted.length === 2) return [[sorted[0], sorted[1]]];

  const activeIdx = sorted.indexOf(String(activeYear));
  const endIdx = activeIdx >= 2 ? activeIdx : sorted.length - 1;
  const startIdx = Math.max(0, endIdx - 2);
  const w = sorted.slice(startIdx, startIdx + 3);
  if (w.length < 3) {
    return [[sorted[0], sorted[1]]];
  }
  return [
    [w[0], w[1]],
    [w[1], w[2]],
    [w[0], w[2]]
  ];
}

/**
 * Compute dynamic 4-row Khmer New Year comparison table (Year A, Year B, Decrease, Increase).
 */
export function buildKnyComparisonRows(rowA = {}, rowB = {}, yearA = '2025', yearB = '2026') {
  const shortA = toKhmerDigits(String(yearA).slice(-2));
  const shortB = toKhmerDigits(String(yearB).slice(-2));
  const fields = [
    ['kasangRiel', false],
    ['kasangUsd', true],
    ['phnomKhsachRiel', false],
    ['phnomKhsachUsd', true],
    ['bangsukolRiel', false],
    ['bangsukolUsd', true],
    ['totalRiel', false],
    ['totalUsd', true]
  ];

  const decRow = { kind: 'decrease', year: `ថយចុះ (${shortA}→${shortB})` };
  const incRow = { kind: 'increase', year: `កើនឡើង (${shortA}→${shortB})` };
  fields.forEach(([key, isUsd]) => {
    const a = Number(rowA?.[key]) || 0;
    const b = Number(rowB?.[key]) || 0;
    decRow[key] = a > b ? (isUsd ? roundUsd2(a - b) : Math.round(a - b)) : 0;
    incRow[key] = b > a ? (isUsd ? roundUsd2(b - a) : Math.round(b - a)) : 0;
  });

  return [
    { kind: 'year', ...rowA, year: toKhmerDigits(String(yearA)) },
    { kind: 'year', ...rowB, year: toKhmerDigits(String(yearB)) },
    decRow,
    incRow
  ];
}

/**
 * Compute dynamic Pchum Ben comparison table rows (Year A, Year B, signed diff A→B).
 */
export function buildPbComparisonData(rowA = {}, rowB = {}, yearA = '2025', yearB = '2026') {
  const shortA = toKhmerDigits(String(yearA).slice(-2));
  const shortB = toKhmerDigits(String(yearB).slice(-2));
  const diff = (key, isUsd = false) => {
    const d = (Number(rowB?.[key]) || 0) - (Number(rowA?.[key]) || 0);
    return isUsd ? roundUsd2(d) : Math.round(d);
  };

  return {
    yearRows: [
      { ...rowA, year: toKhmerDigits(String(yearA)) },
      { ...rowB, year: toKhmerDigits(String(yearB)) }
    ],
    diffRow: {
      label: `កើន/ថយ (${shortA}→${shortB})`,
      kasangRiel: diff('kasangRiel'),
      kasangUsd: diff('kasangUsd', true),
      phnomKhsachRiel: diff('phnomKhsachRiel'),
      phnomKhsachUsd: diff('phnomKhsachUsd', true),
      bangsukolRiel: diff('bangsukolRiel'),
      bangsukolUsd: diff('bangsukolUsd', true),
      radioRiel: diff('radioRiel'),
      radioUsd: diff('radioUsd', true),
      bayBattaboRiel: diff('bayBattaboRiel'),
      totalRiel: diff('totalRiel'),
      totalUsd: diff('totalUsd', true)
    }
  };
}

// ============================================================================
// ANNUAL BUDGET, KATHIN, CHENG MENG & CUSTOM CEREMONY COMPARISON HELPERS
// ============================================================================

const KATHIN_2025_FALLBACK = {
  year: '2025',
  kasangRiel: 75890000,
  kasangUsd: 1370,
  monkRiel: 19724500,
  monkUsd: 20,
  otherRiel: 1140000,
  otherUsd: 0,
  totalRiel: 96754500,
  totalUsd: 1390
};

const KATHIN_2026_BASELINE_TOTAL_RIEL = 79792400;
const KATHIN_2026_BASELINE_TOTAL_USD = 2420;

function sumKathinSummary2026(yr, ktObj) {
  const rows = Array.isArray(ktObj?.summary2026) ? ktObj.summary2026 : [];
  let kasangRiel = 0;
  let kasangUsd = 0;
  let monkRiel = 0;
  let monkUsd = 0;
  let otherRiel = 0;
  let otherUsd = 0;

  rows.forEach((row) => {
    const r =
      row?.totalRiel !== undefined
        ? Number(row.totalRiel) || 0
        : (Number(row?.cashRiel) || 0) + (Number(row?.qrRiel) || 0);
    const u =
      row?.totalUsd !== undefined
        ? roundUsd2(row.totalUsd)
        : roundUsd2((Number(row?.cashUsd) || 0) + (Number(row?.qrUsd) || 0));
    const title = String(row?.title || '');
    if (/ព្រះសង្ឃ/.test(title)) {
      monkRiel += r;
      monkUsd = roundUsd2(monkUsd + u);
    } else if (/ចង្ហាន់/.test(title)) {
      otherRiel += r;
      otherUsd = roundUsd2(otherUsd + u);
    } else {
      kasangRiel += r;
      kasangUsd = roundUsd2(kasangUsd + u);
    }
  });

  // Fallback for 2027+ newly created years if summary2026 is all 0 but donors were entered in groupsData
  const sumR = kasangRiel + monkRiel + otherRiel;
  const sumU = roundUsd2(kasangUsd + monkUsd + otherUsd);
  if (Number(yr) >= 2027 && sumR === 0 && sumU === 0 && ktObj?.groupsData) {
    Object.values(ktObj.groupsData).forEach((grp) => {
      (grp?.donors || []).forEach((d) => {
        kasangRiel += (Number(d?.cashRiel) || 0) + (Number(d?.qrRiel) || 0);
        kasangUsd = roundUsd2(kasangUsd + (Number(d?.cashUsd) || 0) + (Number(d?.qrUsd) || 0));
      });
    });
  }

  return {
    year: String(yr),
    kasangRiel,
    kasangUsd,
    monkRiel,
    monkUsd,
    otherRiel,
    otherUsd,
    totalRiel: kasangRiel + monkRiel + otherRiel,
    totalUsd: roundUsd2(kasangUsd + monkUsd + otherUsd)
  };
}

function sumKathin2025Sections(sections = []) {
  if (!Array.isArray(sections) || sections.length === 0) {
    return { ...KATHIN_2025_FALLBACK };
  }
  let kasangRiel = 0;
  let kasangUsd = 0;
  let monkRiel = 0;
  let monkUsd = 0;
  let otherRiel = 0;
  let otherUsd = 0;

  sections.forEach((sec) => {
    const label = String(sec?.section || '');
    const r = Number(sec?.totalRiel) || (Number(sec?.day1Riel) || 0) + (Number(sec?.day2Riel) || 0);
    const u = roundUsd2(
      sec?.totalUsd !== undefined
        ? sec.totalUsd
        : (Number(sec?.day1Usd) || 0) + (Number(sec?.day2Usd) || 0)
    );
    if (/ព្រះសង្ឃ/.test(label)) {
      monkRiel += r;
      monkUsd = roundUsd2(monkUsd + u);
    } else if (/កសាង|សង្កត់ត្រៃ/.test(label)) {
      kasangRiel += r;
      kasangUsd = roundUsd2(kasangUsd + u);
    } else {
      otherRiel += r;
      otherUsd = roundUsd2(otherUsd + u);
    }
  });

  return {
    year: '2025',
    kasangRiel,
    kasangUsd,
    monkRiel,
    monkUsd,
    otherRiel,
    otherUsd,
    totalRiel: kasangRiel + monkRiel + otherRiel,
    totalUsd: roundUsd2(kasangUsd + monkUsd + otherUsd)
  };
}

/**
 * Build live + historical yearly totals catalog for Kathin across 2025, 2026, 2027+.
 * Guards 2025 against untouched cloned 2026 summary2026 so authentic 2025 sections are preserved.
 */
export function buildKathinYearlyComparisonCatalog(yearsArchive = {}, currentKt = null, activeYear = '2026') {
  const byYear = {};
  const archiveKeys = sortYearsAsc(Object.keys(yearsArchive || {}));

  const sections2025Source =
    yearsArchive?.['2025']?.ceremonies?.kathin?.summary2025Sections ||
    yearsArchive?.['2026']?.ceremonies?.kathin?.summary2025Sections ||
    currentKt?.summary2025Sections;

  archiveKeys.forEach((yr) => {
    const kt = yearsArchive?.[yr]?.ceremonies?.kathin;
    if (yr === '2025') {
      const liveSum = sumKathinSummary2026('2025', kt);
      const isUntouched2026Clone =
        liveSum.totalRiel === KATHIN_2026_BASELINE_TOTAL_RIEL &&
        liveSum.totalUsd === KATHIN_2026_BASELINE_TOTAL_USD;
      if (isUntouched2026Clone || (liveSum.totalRiel === 0 && liveSum.totalUsd === 0)) {
        byYear['2025'] = sumKathin2025Sections(sections2025Source);
      } else {
        byYear['2025'] = liveSum;
      }
      return;
    }
    byYear[yr] = sumKathinSummary2026(yr, kt);
  });

  if (!byYear['2025'] && sections2025Source) {
    byYear['2025'] = sumKathin2025Sections(sections2025Source);
  }
  if (activeYear && !byYear[String(activeYear)] && currentKt) {
    byYear[String(activeYear)] = sumKathinSummary2026(String(activeYear), currentKt);
  }

  return {
    years: sortYearsAsc(Object.keys(byYear)),
    byYear
  };
}

/**
 * Compute dynamic 4-row Kathin comparison table (Year A, Year B, Decrease, Increase).
 */
export function buildKathinComparisonRows(rowA = {}, rowB = {}, yearA = '2025', yearB = '2026') {
  const shortA = toKhmerDigits(String(yearA).slice(-2));
  const shortB = toKhmerDigits(String(yearB).slice(-2));
  const fields = [
    ['kasangRiel', false],
    ['kasangUsd', true],
    ['monkRiel', false],
    ['monkUsd', true],
    ['otherRiel', false],
    ['otherUsd', true],
    ['totalRiel', false],
    ['totalUsd', true]
  ];

  const decRow = { kind: 'decrease', year: `ថយចុះ (${shortA}→${shortB})` };
  const incRow = { kind: 'increase', year: `កើនឡើង (${shortA}→${shortB})` };
  fields.forEach(([key, isUsd]) => {
    const a = Number(rowA?.[key]) || 0;
    const b = Number(rowB?.[key]) || 0;
    decRow[key] = a > b ? (isUsd ? roundUsd2(a - b) : Math.round(a - b)) : 0;
    incRow[key] = b > a ? (isUsd ? roundUsd2(b - a) : Math.round(b - a)) : 0;
  });

  return [
    { kind: 'year', ...rowA, year: toKhmerDigits(String(yearA)) },
    { kind: 'year', ...rowB, year: toKhmerDigits(String(yearB)) },
    decRow,
    incRow
  ];
}

function normalizeCeremonyMatchKey(cer) {
  const raw = String(cer?.shortTitle || cer?.name || '')
    .replace(/ឆ្នាំ\s*[០-៩0-9]{4}/g, '')
    .replace(/[០-៩0-9]{4}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return raw;
}

function sumSimpleCeremonyTotals(yr, cerObj, isChengMeng = false) {
  const yearStr = String(yr);
  const rawItems = Array.isArray(cerObj?.items) ? cerObj.items : [];
  const rawDonors = Array.isArray(cerObj?.donors) ? cerObj.donors : [];

  // For legacy Cheng Meng where both cm-2025-* and cm-2026-* were cloned into 2025 & 2026 archives,
  // filter items cleanly by year tag so 2025 shows only 2025 items and 2026 shows only 2026 items.
  const hasMixedLegacyYears =
    isChengMeng &&
    rawItems.some((it) => String(it?.id || '').startsWith('cm-2025-')) &&
    rawItems.some((it) => String(it?.id || '').startsWith('cm-2026-'));

  const filteredItems = hasMixedLegacyYears
    ? rawItems.filter((it) => {
        const idStr = String(it?.id || '');
        const dateYear = extractFourDigitYear(it?.date || it?.description || '');
        if (idStr.startsWith(`cm-${yearStr}-`)) return true;
        if (/^cm-20\d{2}-/.test(idStr)) return false;
        if (dateYear) return dateYear === yearStr;
        return true;
      })
    : rawItems;

  let incomeRiel = 0;
  let incomeUsd = 0;
  let expenseRiel = 0;
  let expenseUsd = 0;

  filteredItems.forEach((it) => {
    const r = Number(it?.amountRiel) || 0;
    const u = roundUsd2(it?.amountUsd);
    if (it?.type === 'expense') {
      expenseRiel += r;
      expenseUsd = roundUsd2(expenseUsd + u);
    } else {
      incomeRiel += r;
      incomeUsd = roundUsd2(incomeUsd + u);
    }
  });

  // Include direct donor list contributions
  rawDonors.forEach((d) => {
    incomeRiel += Number(d?.amountRiel) || 0;
    incomeUsd = roundUsd2(incomeUsd + (Number(d?.amountUsd) || 0));
  });

  return {
    year: yearStr,
    incomeRiel,
    incomeUsd,
    expenseRiel,
    expenseUsd,
    netRiel: incomeRiel - expenseRiel,
    netUsd: roundUsd2(incomeUsd - expenseUsd)
  };
}

/**
 * Build cross-year comparison catalog for Cheng Meng or any Custom Ceremony across all archived years.
 */
export function buildSimpleCeremonyComparisonCatalog(
  yearsArchive = {},
  ceremonyKey = 'cheng_meng',
  currentCeremony = null,
  activeYear = '2026',
  isCustom = false
) {
  const byYear = {};
  const archiveKeys = sortYearsAsc(Object.keys(yearsArchive || {}));
  const matchNameKey = isCustom ? normalizeCeremonyMatchKey(currentCeremony) : '';

  archiveKeys.forEach((yr) => {
    const cers = yearsArchive?.[yr]?.ceremonies;
    let targetCer = null;
    if (isCustom) {
      const list = Array.isArray(cers?.customList) ? cers.customList : [];
      targetCer =
        list.find((c) => c?.id === ceremonyKey) ||
        (matchNameKey ? list.find((c) => normalizeCeremonyMatchKey(c) === matchNameKey) : null) ||
        null;
    } else {
      targetCer = cers?.[ceremonyKey] || null;
    }
    byYear[yr] = sumSimpleCeremonyTotals(yr, targetCer, !isCustom && ceremonyKey === 'cheng_meng');
  });

  if (activeYear && !byYear[String(activeYear)] && currentCeremony) {
    byYear[String(activeYear)] = sumSimpleCeremonyTotals(
      String(activeYear),
      currentCeremony,
      !isCustom && ceremonyKey === 'cheng_meng'
    );
  }

  return {
    years: sortYearsAsc(Object.keys(byYear)),
    byYear
  };
}

/**
 * Compute dynamic 4-row Cheng Meng / Custom Ceremony comparison table (Year A, Year B, Decrease, Increase).
 */
export function buildSimpleCeremonyComparisonRows(rowA = {}, rowB = {}, yearA = '2025', yearB = '2026') {
  const shortA = toKhmerDigits(String(yearA).slice(-2));
  const shortB = toKhmerDigits(String(yearB).slice(-2));
  const fields = [
    ['incomeRiel', false],
    ['incomeUsd', true],
    ['expenseRiel', false],
    ['expenseUsd', true],
    ['netRiel', false],
    ['netUsd', true]
  ];

  const decRow = { kind: 'decrease', year: `ថយចុះ (${shortA}→${shortB})` };
  const incRow = { kind: 'increase', year: `កើនឡើង (${shortA}→${shortB})` };
  fields.forEach(([key, isUsd]) => {
    const a = Number(rowA?.[key]) || 0;
    const b = Number(rowB?.[key]) || 0;
    decRow[key] = a > b ? (isUsd ? roundUsd2(a - b) : Math.round(a - b)) : 0;
    incRow[key] = b > a ? (isUsd ? roundUsd2(b - a) : Math.round(b - a)) : 0;
  });

  return [
    { kind: 'year', ...rowA, year: toKhmerDigits(String(yearA)) },
    { kind: 'year', ...rowB, year: toKhmerDigits(String(yearB)) },
    decRow,
    incRow
  ];
}

function summarizeAnnualBudgetYear(yr, ieObj) {
  const ie = ieObj || {};
  const monthsData = ie.monthsData || {};
  const monthKeys = sortMonthKeysChronologically(monthsData);
  const annualRows =
    String(yr) === '2025' && Array.isArray(ie.annualRows) && ie.annualRows.length > 0
      ? ie.annualRows
      : buildAnnualRowsFromMonths(monthsData, String(yr));

  const openingRiel =
    ie.annualOpeningRiel !== undefined
      ? Number(ie.annualOpeningRiel) || 0
      : Number((monthsData[monthKeys[0]] || {}).openingRiel) || 0;
  const openingUsd =
    ie.annualOpeningUsd !== undefined
      ? roundUsd2(ie.annualOpeningUsd)
      : roundUsd2((monthsData[monthKeys[0]] || {}).openingUsd);

  let totalIncomeRiel = 0;
  let totalIncomeUsd = 0;
  let totalExpenseRiel = 0;
  let totalExpenseUsd = 0;
  const byMonth = {};

  annualRows.forEach((row, idx) => {
    const incR = Number(row?.incomeRiel) || 0;
    const incU = roundUsd2(row?.incomeUsd);
    const expR = Number(row?.expenseRiel) || 0;
    const expU = roundUsd2(row?.expenseUsd);
    totalIncomeRiel += incR;
    totalIncomeUsd = roundUsd2(totalIncomeUsd + incU);
    totalExpenseRiel += expR;
    totalExpenseUsd = roundUsd2(totalExpenseUsd + expU);

    // Resolve month index 1..12 from Khmer month name or DD/MM/YYYY date
    let mIdx = getMonthIndexFromKey(row?.month || '');
    if (!mIdx && row?.date) {
      const dm = String(row.date).match(/^\d{1,2}\/(\d{1,2})\/\d{4}$/);
      if (dm) mIdx = Number(dm[1]);
    }
    if (!mIdx) mIdx = Math.min(12, idx + 1);
    if (!byMonth[mIdx]) {
      byMonth[mIdx] = { incomeRiel: 0, incomeUsd: 0, expenseRiel: 0, expenseUsd: 0 };
    }
    byMonth[mIdx].incomeRiel += incR;
    byMonth[mIdx].incomeUsd = roundUsd2(byMonth[mIdx].incomeUsd + incU);
    byMonth[mIdx].expenseRiel += expR;
    byMonth[mIdx].expenseUsd = roundUsd2(byMonth[mIdx].expenseUsd + expU);
  });

  const closingRiel =
    annualRows.length > 0 ? Number(annualRows[annualRows.length - 1].balanceRiel) || 0 : openingRiel;
  const closingUsd =
    annualRows.length > 0 ? roundUsd2(annualRows[annualRows.length - 1].balanceUsd) : openingUsd;

  return {
    year: String(yr),
    openingRiel,
    openingUsd,
    totalIncomeRiel,
    totalIncomeUsd,
    totalExpenseRiel,
    totalExpenseUsd,
    closingRiel,
    closingUsd,
    byMonth
  };
}

/**
 * Build cross-year Annual Budget comparison catalog across all years in yearsArchive (2025, 2026, 2027+).
 */
export function buildAnnualBudgetComparisonCatalog(
  yearsArchive = {},
  currentIncomeExpense = null,
  activeYear = '2026'
) {
  const byYear = {};
  const archiveKeys = sortYearsAsc(Object.keys(yearsArchive || {}));

  archiveKeys.forEach((yr) => {
    byYear[yr] = summarizeAnnualBudgetYear(yr, yearsArchive?.[yr]?.incomeExpense);
  });

  if (activeYear && !byYear[String(activeYear)] && currentIncomeExpense) {
    byYear[String(activeYear)] = summarizeAnnualBudgetYear(String(activeYear), currentIncomeExpense);
  }

  return {
    years: sortYearsAsc(Object.keys(byYear)),
    byYear
  };
}

/**
 * Compute both 4-row Annual Summary comparison AND 12-month Jan..Dec detailed comparison between yearA and yearB.
 */
export function buildAnnualBudgetComparisonData(dataA = {}, dataB = {}, yearA = '2025', yearB = '2026') {
  const shortA = toKhmerDigits(String(yearA).slice(-2));
  const shortB = toKhmerDigits(String(yearB).slice(-2));
  const summaryFields = [
    ['openingRiel', false],
    ['openingUsd', true],
    ['totalIncomeRiel', false],
    ['totalIncomeUsd', true],
    ['totalExpenseRiel', false],
    ['totalExpenseUsd', true],
    ['closingRiel', false],
    ['closingUsd', true]
  ];

  const decRow = { kind: 'decrease', year: `ថយចុះ (${shortA}→${shortB})` };
  const incRow = { kind: 'increase', year: `កើនឡើង (${shortA}→${shortB})` };
  summaryFields.forEach(([key, isUsd]) => {
    const a = Number(dataA?.[key]) || 0;
    const b = Number(dataB?.[key]) || 0;
    decRow[key] = a > b ? (isUsd ? roundUsd2(a - b) : Math.round(a - b)) : 0;
    incRow[key] = b > a ? (isUsd ? roundUsd2(b - a) : Math.round(b - a)) : 0;
  });

  const summaryRows = [
    { kind: 'year', ...dataA, year: toKhmerDigits(String(yearA)) },
    { kind: 'year', ...dataB, year: toKhmerDigits(String(yearB)) },
    decRow,
    incRow
  ];

  const monthlyRows = [];
  for (let mIdx = 1; mIdx <= 12; mIdx += 1) {
    const mA = dataA?.byMonth?.[mIdx] || { incomeRiel: 0, incomeUsd: 0, expenseRiel: 0, expenseUsd: 0 };
    const mB = dataB?.byMonth?.[mIdx] || { incomeRiel: 0, incomeUsd: 0, expenseRiel: 0, expenseUsd: 0 };
    monthlyRows.push({
      monthIndex: mIdx,
      monthLabel: `ខែ${KHMER_MONTHS[mIdx - 1]}`,
      incARiel: mA.incomeRiel,
      incAUsd: mA.incomeUsd,
      incBRiel: mB.incomeRiel,
      incBUsd: mB.incomeUsd,
      incDiffRiel: Math.round(mB.incomeRiel - mA.incomeRiel),
      incDiffUsd: roundUsd2(mB.incomeUsd - mA.incomeUsd),
      expARiel: mA.expenseRiel,
      expAUsd: mA.expenseUsd,
      expBRiel: mB.expenseRiel,
      expBUsd: mB.expenseUsd,
      expDiffRiel: Math.round(mB.expenseRiel - mA.expenseRiel),
      expDiffUsd: roundUsd2(mB.expenseUsd - mA.expenseUsd)
    });
  }

  return {
    summaryRows,
    monthlyRows,
    monthlyTotals: {
      incARiel: Number(dataA?.totalIncomeRiel) || 0,
      incAUsd: roundUsd2(dataA?.totalIncomeUsd),
      incBRiel: Number(dataB?.totalIncomeRiel) || 0,
      incBUsd: roundUsd2(dataB?.totalIncomeUsd),
      incDiffRiel: Math.round((Number(dataB?.totalIncomeRiel) || 0) - (Number(dataA?.totalIncomeRiel) || 0)),
      incDiffUsd: roundUsd2((Number(dataB?.totalIncomeUsd) || 0) - (Number(dataA?.totalIncomeUsd) || 0)),
      expARiel: Number(dataA?.totalExpenseRiel) || 0,
      expAUsd: roundUsd2(dataA?.totalExpenseUsd),
      expBRiel: Number(dataB?.totalExpenseRiel) || 0,
      expBUsd: roundUsd2(dataB?.totalExpenseUsd),
      expDiffRiel: Math.round((Number(dataB?.totalExpenseRiel) || 0) - (Number(dataA?.totalExpenseRiel) || 0)),
      expDiffUsd: roundUsd2((Number(dataB?.totalExpenseUsd) || 0) - (Number(dataA?.totalExpenseUsd) || 0))
    }
  };
}

function sumCeremonyExplicitExpenses(cerObj, shiftsOrGroupsKey = null) {
  if (!cerObj || typeof cerObj !== 'object') return { riel: 0, usd: 0 };
  let riel = 0;
  let usd = 0;
  (cerObj.expenses || []).forEach((ex) => {
    riel += Number(ex?.amountRiel ?? ex?.expenseRiel) || 0;
    usd = roundUsd2(usd + (Number(ex?.amountUsd ?? ex?.expenseUsd) || 0));
  });
  if (shiftsOrGroupsKey && cerObj[shiftsOrGroupsKey]) {
    Object.values(cerObj[shiftsOrGroupsKey]).forEach((bucket) => {
      (bucket?.donors || []).forEach((d) => {
        riel += Number(d?.expenseRiel) || 0;
        usd = roundUsd2(usd + (Number(d?.expenseUsd) || 0));
      });
    });
  }
  return { riel, usd };
}

function calcPercentChange(baseVal, targetVal) {
  const a = Number(baseVal) || 0;
  const b = Number(targetVal) || 0;
  if (a === 0) return null;
  return Number((((b - a) / Math.abs(a)) * 100).toFixed(1));
}

/**
 * Build unified cross-year comparison catalog for ALL Ceremonies (Income, Expense, Net Balance)
 * across 2024, 2025, 2026, 2027+ for OverallStatisticsView -> ស្ថិតិពិធីបុណ្យ -> កើន/ថយ.
 */
export function buildAllCeremoniesComparisonCatalog(yearsArchive = {}, activeYear = '2026') {
  const archiveKeys = sortYearsAsc(Object.keys(yearsArchive || {}));
  const activeCers = yearsArchive?.[String(activeYear)]?.ceremonies || {};

  const pbCat = buildPbYearlyComparisonCatalog(yearsArchive, activeCers.pchum_ben, activeYear);
  const ktCat = buildKathinYearlyComparisonCatalog(yearsArchive, activeCers.kathin, activeYear);
  const knyCat = buildKnyYearlyComparisonCatalog(yearsArchive, activeCers.khmer_new_year, activeYear);
  const cmCat = buildSimpleCeremonyComparisonCatalog(
    yearsArchive,
    'cheng_meng',
    activeCers.cheng_meng,
    activeYear,
    false
  );

  const allYears = sortYearsAsc([
    ...archiveKeys,
    ...pbCat.years,
    ...ktCat.years,
    ...knyCat.years,
    ...cmCat.years
  ]);

  // Discover all unique custom ceremonies across every archived year
  const customMap = new Map();
  archiveKeys.forEach((yr) => {
    const list = yearsArchive?.[yr]?.ceremonies?.customList || [];
    list.forEach((c) => {
      if (!c) return;
      const normKey = normalizeCeremonyMatchKey(c) || c.id;
      if (!customMap.has(normKey)) {
        customMap.set(normKey, {
          id: c.id,
          icon: c.icon || '🪷',
          label: c.name || c.shortTitle || 'ពិធីបុណ្យថ្មី',
          shortLabel: c.shortTitle || c.name || 'ពិធីបុណ្យថ្មី',
          sample: c
        });
      }
    });
  });

  const ceremonyDefs = [
    {
      id: 'pchum_ben',
      icon: '🌾',
      label: 'បុណ្យកាន់បិណ្ឌ និងភ្ជុំបិណ្ឌ',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      getYearMetrics: (yr) => {
        const row = pbCat.byYear[yr] || {};
        const incR = Number(row.totalRiel) || 0;
        const incU = roundUsd2(row.totalUsd);
        const pbRaw = yearsArchive?.[yr]?.ceremonies?.pchum_ben;
        const exp = yr === '2024' ? { riel: 0, usd: 0 } : sumCeremonyExplicitExpenses(pbRaw, 'shiftsData');
        return {
          incomeRiel: incR,
          incomeUsd: incU,
          expenseRiel: exp.riel,
          expenseUsd: exp.usd,
          balanceRiel: incR - exp.riel,
          balanceUsd: roundUsd2(incU - exp.usd)
        };
      }
    },
    {
      id: 'kathin',
      icon: '☸️',
      label: 'បុណ្យកឋិនទានសាមគ្គី',
      shortLabel: 'កឋិនទាន',
      getYearMetrics: (yr) => {
        const row = ktCat.byYear[yr] || {};
        const incR = Number(row.totalRiel) || 0;
        const incU = roundUsd2(row.totalUsd);
        const ktRaw = yearsArchive?.[yr]?.ceremonies?.kathin;
        const exp = yr === '2024' ? { riel: 0, usd: 0 } : sumCeremonyExplicitExpenses(ktRaw, 'groupsData');
        return {
          incomeRiel: incR,
          incomeUsd: incU,
          expenseRiel: exp.riel,
          expenseUsd: exp.usd,
          balanceRiel: incR - exp.riel,
          balanceUsd: roundUsd2(incU - exp.usd)
        };
      }
    },
    {
      id: 'khmer_new_year',
      icon: '🌴',
      label: 'បុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិខ្មែរ',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      getYearMetrics: (yr) => {
        const row = knyCat.byYear[yr] || {};
        const incR = Number(row.totalRiel) || 0;
        const incU = roundUsd2(row.totalUsd);
        const knyRaw = yearsArchive?.[yr]?.ceremonies?.khmer_new_year;
        let expR = 0;
        let expU = 0;
        if (yr !== '2024' && knyRaw) {
          if (knyRaw.expenseRiel !== undefined || knyRaw.expenseUsd !== undefined) {
            expR = Number(knyRaw.expenseRiel) || 0;
            expU = roundUsd2(knyRaw.expenseUsd);
          } else {
            const fb = buildDefaultKnyYearData(yr, knyRaw);
            expR = Number(fb.expenseRiel) || 0;
            expU = roundUsd2(fb.expenseUsd);
          }
        }
        return {
          incomeRiel: incR,
          incomeUsd: incU,
          expenseRiel: expR,
          expenseUsd: expU,
          balanceRiel: incR - expR,
          balanceUsd: roundUsd2(incU - expU)
        };
      }
    },
    {
      id: 'cheng_meng',
      icon: '🕯️',
      label: 'ពិធីបុណ្យឆេងម៉េង',
      shortLabel: 'ឆេងម៉េង',
      getYearMetrics: (yr) => {
        const row = cmCat.byYear[yr] || {};
        const incR = Number(row.incomeRiel) || 0;
        const incU = roundUsd2(row.incomeUsd);
        const expR = Number(row.expenseRiel) || 0;
        const expU = roundUsd2(row.expenseUsd);
        return {
          incomeRiel: incR,
          incomeUsd: incU,
          expenseRiel: expR,
          expenseUsd: expU,
          balanceRiel: incR - expR,
          balanceUsd: roundUsd2(incU - expU)
        };
      }
    }
  ];

  customMap.forEach((meta) => {
    const customCat = buildSimpleCeremonyComparisonCatalog(
      yearsArchive,
      meta.id,
      meta.sample,
      activeYear,
      true
    );
    ceremonyDefs.push({
      id: meta.id,
      icon: meta.icon,
      label: meta.label,
      shortLabel: meta.shortLabel,
      isCustom: true,
      getYearMetrics: (yr) => {
        const row = customCat.byYear[yr] || {};
        const incR = Number(row.incomeRiel) || 0;
        const incU = roundUsd2(row.incomeUsd);
        const expR = Number(row.expenseRiel) || 0;
        const expU = roundUsd2(row.expenseUsd);
        return {
          incomeRiel: incR,
          incomeUsd: incU,
          expenseRiel: expR,
          expenseUsd: expU,
          balanceRiel: incR - expR,
          balanceUsd: roundUsd2(incU - expU)
        };
      }
    });
  });

  return {
    years: allYears,
    ceremonyDefs
  };
}

/**
 * Compute side-by-side Income, Expense, and Net Balance comparison for ALL Ceremonies between yearA & yearB.
 */
export function buildAllCeremoniesComparisonData(catalog, yearA = '2025', yearB = '2026') {
  const defs = catalog?.ceremonyDefs || [];
  const yA = String(yearA);
  const yB = String(yearB);

  const totals = {
    incomeARiel: 0,
    incomeAUsd: 0,
    expenseARiel: 0,
    expenseAUsd: 0,
    balanceARiel: 0,
    balanceAUsd: 0,
    incomeBRiel: 0,
    incomeBUsd: 0,
    expenseBRiel: 0,
    expenseBUsd: 0,
    balanceBRiel: 0,
    balanceBUsd: 0
  };

  const rows = defs.map((def) => {
    const a = def.getYearMetrics(yA);
    const b = def.getYearMetrics(yB);

    totals.incomeARiel += a.incomeRiel;
    totals.incomeAUsd = roundUsd2(totals.incomeAUsd + a.incomeUsd);
    totals.expenseARiel += a.expenseRiel;
    totals.expenseAUsd = roundUsd2(totals.expenseAUsd + a.expenseUsd);
    totals.balanceARiel += a.balanceRiel;
    totals.balanceAUsd = roundUsd2(totals.balanceAUsd + a.balanceUsd);

    totals.incomeBRiel += b.incomeRiel;
    totals.incomeBUsd = roundUsd2(totals.incomeBUsd + b.incomeUsd);
    totals.expenseBRiel += b.expenseRiel;
    totals.expenseBUsd = roundUsd2(totals.expenseBUsd + b.expenseUsd);
    totals.balanceBRiel += b.balanceRiel;
    totals.balanceBUsd = roundUsd2(totals.balanceBUsd + b.balanceUsd);

    return {
      id: def.id,
      icon: def.icon,
      label: def.label,
      shortLabel: def.shortLabel,
      isCustom: Boolean(def.isCustom),
      incomeARiel: a.incomeRiel,
      incomeAUsd: a.incomeUsd,
      expenseARiel: a.expenseRiel,
      expenseAUsd: a.expenseUsd,
      balanceARiel: a.balanceRiel,
      balanceAUsd: a.balanceUsd,
      incomeBRiel: b.incomeRiel,
      incomeBUsd: b.incomeUsd,
      expenseBRiel: b.expenseRiel,
      expenseBUsd: b.expenseUsd,
      balanceBRiel: b.balanceRiel,
      balanceBUsd: b.balanceUsd,
      incomeDiffRiel: Math.round(b.incomeRiel - a.incomeRiel),
      incomeDiffUsd: roundUsd2(b.incomeUsd - a.incomeUsd),
      incomePct: calcPercentChange(a.incomeRiel, b.incomeRiel),
      expenseDiffRiel: Math.round(b.expenseRiel - a.expenseRiel),
      expenseDiffUsd: roundUsd2(b.expenseUsd - a.expenseUsd),
      expensePct: calcPercentChange(a.expenseRiel, b.expenseRiel),
      balanceDiffRiel: Math.round(b.balanceRiel - a.balanceRiel),
      balanceDiffUsd: roundUsd2(b.balanceUsd - a.balanceUsd),
      balancePct: calcPercentChange(a.balanceRiel, b.balanceRiel)
    };
  });

  return {
    rows,
    totals: {
      ...totals,
      incomeDiffRiel: Math.round(totals.incomeBRiel - totals.incomeARiel),
      incomeDiffUsd: roundUsd2(totals.incomeBUsd - totals.incomeAUsd),
      incomePct: calcPercentChange(totals.incomeARiel, totals.incomeBRiel),
      expenseDiffRiel: Math.round(totals.expenseBRiel - totals.expenseARiel),
      expenseDiffUsd: roundUsd2(totals.expenseBUsd - totals.expenseAUsd),
      expensePct: calcPercentChange(totals.expenseARiel, totals.expenseBRiel),
      balanceDiffRiel: Math.round(totals.balanceBRiel - totals.balanceARiel),
      balanceDiffUsd: roundUsd2(totals.balanceBUsd - totals.balanceAUsd),
      balancePct: calcPercentChange(totals.balanceARiel, totals.balanceBRiel)
    }
  };
}
