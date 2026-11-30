import { toKhmerDigits } from './khmerUtils.js';
import {
  KHMER_SOLAR_MONTHS,
  getDaysInGregorianMonth,
  getEndOfMonthKhmerDates,
  getMonthIndexFromKey,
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
    const mKeys = Object.keys(ie.monthsData);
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
  const keys = Object.keys(incomeExpense.monthsData);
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
 * Compute exact 6-column YTD cumulative totals matching Excel 2026's 3 bottom summary rows:
 *  - Row A: សមតុល្យសាច់ប្រាក់បណ្តាខែនេះ (current month income, expense, net)
 *  - Row B: សមតុល្យដើមគ្រា (Month 1) / សរុបបណ្តាខែមុន (Month 2..12)
 *  - Row C: បូកយោងពីដើមឆ្នាំដល់ចុងខែនេះ (YTD cumulative income, expense, closing balance)
 */
export function computeMonthlyCumulativeTotals(monthsData = {}, activeMonthKey = '') {
  const keys = Object.keys(monthsData);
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
  const keys = Object.keys(monthsData);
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
  const firstKey = Object.keys(monthsData || {})[0];
  const firstMonth = firstKey ? monthsData[firstKey] : null;
  return {
    openingRiel: Number(firstMonth?.openingRiel) || 0,
    openingUsd: Number(firstMonth?.openingUsd) || 0
  };
}

/**
 * Migrate flat legacy appState (or INITIAL_APP_STATE) cleanly into multi-year yearsArchive format
 * without losing any user edits saved in localStorage.
 */
export function ensureMultiYearState(rawState) {
  if (!rawState || typeof rawState !== 'object') return rawState;

  // Already migrated multi-year state
  if (rawState.yearsArchive && typeof rawState.yearsArchive === 'object') {
    const keys = sortYearsAsc(Object.keys(rawState.yearsArchive));
    if (keys.length > 0) {
      const normalized = deepClone(rawState);
      normalized.yearsOrder = keys;
      if (!normalized.activeYear || !normalized.yearsArchive[normalized.activeYear]) {
        normalized.activeYear = keys[keys.length - 1];
      }
      enrichExcel2026Parity(normalized.yearsArchive);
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

  const latestYear = yearsOrder[yearsOrder.length - 1];
  const initialActiveYear =
    allMonths[legacyActiveMonth]?.year && yearsArchive[String(allMonths[legacyActiveMonth].year)]
      ? String(allMonths[legacyActiveMonth].year)
      : latestYear;

  return {
    updatedAt: source.updatedAt || new Date().toISOString(),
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
 * Create a clean new year bundle (12 months carrying forward prior year's closing balance,
 * plus fresh year-labeled letters & ceremony templates without touching old years).
 */
export function createYearBundle(newYearStr, templateBundle) {
  const yr = String(newYearStr).trim();
  const khYear = toKhmerDigits(yr);
  const template = deepClone(templateBundle || {});
  const prevStats = computeYearCardStats(templateBundle);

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
      openingRiel: prevStats.closingRiel,
      openingUsd: prevStats.closingUsd,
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

  // Clean adminLetters templates for new year
  const adminLetters = deepClone(template.adminLetters || {});
  if (adminLetters.general_request) {
    adminLetters.general_request.solarDate = `វត្តខេមវ័ន, ថ្ងៃទី.................ខែ................គ.ស. ${khYear}`;
  }

  // Clean ceremonies templates for new year (keep structure & shift keys, clear old donors/items)
  const ceremonies = deepClone(template.ceremonies || {});
  if (ceremonies.pchum_ben) {
    ceremonies.pchum_ben.dateRange = `ឆ្នាំ${khYear}`;
    if (ceremonies.pchum_ben.shiftsData) {
      Object.keys(ceremonies.pchum_ben.shiftsData).forEach((sk) => {
        ceremonies.pchum_ben.shiftsData[sk].donors = [];
      });
    }
    if (Array.isArray(ceremonies.pchum_ben.belaRows)) {
      ceremonies.pchum_ben.belaRows = ceremonies.pchum_ben.belaRows.map((r) => ({
        ...r,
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
  if (ceremonies.cheng_meng) {
    ceremonies.cheng_meng.dateRange = `ឆ្នាំ${khYear}`;
    ceremonies.cheng_meng.items = [];
  }
  if (ceremonies.khmer_new_year) {
    ceremonies.khmer_new_year.dateRange = `ឆ្នាំ${khYear}`;
    ceremonies.khmer_new_year.items = [];
  }
  if (ceremonies.kathin) {
    ceremonies.kathin.dateRange = `ឆ្នាំ${khYear}`;
    ceremonies.kathin.docMode = 'summary_all';
    if (ceremonies.kathin.groupsData) {
      Object.keys(ceremonies.kathin.groupsData).forEach((gk) => {
        ceremonies.kathin.groupsData[gk].donors = [];
      });
    }
    if (Array.isArray(ceremonies.kathin.summary2026)) {
      ceremonies.kathin.summary2026 = ceremonies.kathin.summary2026.map((row) => ({
        ...row,
        cashRiel: 0,
        cashUsd: 0,
        qrRiel: 0,
        qrUsd: 0,
        totalRiel: 0,
        totalUsd: 0
      }));
    }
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
      annualOpeningRiel: prevStats.closingRiel,
      annualOpeningUsd: prevStats.closingUsd
    },
    budgetRequest,
    adminLetters,
    ceremonies
  };
}
