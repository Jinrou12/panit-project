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
      }
      // Temporary user-requested demo data strictly for Year 2027 Ceremonies (removable on demand)
      if (yr === '2027' && !bundle.ceremonies._demo2027CeremoniesSeededV1) {
        seedDemo2027Ceremonies(bundle.ceremonies);
        bundle.ceremonies._demo2027CeremoniesSeededV1 = true;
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
 * Accounting Rule (2027+):
 * Starting from January 2027 onwards (year >= 2027), every new year starts fresh at 0 Riel / $0.00
 * (never carrying over prior year's remaining balance), while preserving 2025 & 2026 authentic history.
 * Months within the same year (Feb..Dec) still roll forward from that year's January (starting at 0).
 */
export function enforceZeroOpeningFrom2027(yearsArchive) {
  if (!yearsArchive || typeof yearsArchive !== 'object') return;
  Object.entries(yearsArchive).forEach(([yr, bundle]) => {
    if (Number(yr) < 2027 || !bundle?.incomeExpense) return;
    const ie = bundle.incomeExpense;
    if (ie._zeroBaseApplied) return;

    ie.annualOpeningRiel = 0;
    ie.annualOpeningUsd = 0;

    const monthsData = ie.monthsData || {};
    const orderedKeys = Object.keys(monthsData).sort((a, b) => {
      const idxA = Number(monthsData[a]?.monthIndex) || getMonthIndexFromKey(a) || 99;
      const idxB = Number(monthsData[b]?.monthIndex) || getMonthIndexFromKey(b) || 99;
      return idxA - idxB;
    });

    let runR = 0;
    let runU = 0;
    orderedKeys.forEach((k) => {
      const m = monthsData[k];
      if (!m) return;
      m.openingRiel = runR;
      m.openingUsd = Number(runU.toFixed(2));
      const entries = m.entries || [];
      const incR = entries.reduce((s, e) => s + (Number(e.incomeRiel) || 0), 0);
      const incU = entries.reduce((s, e) => s + (Number(e.incomeUsd) || 0), 0);
      const expR = entries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
      const expU = entries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0);
      runR = runR + incR - expR;
      runU = Number((runU + incU - expU).toFixed(2));
    });

    ie.annualRows = buildAnnualRowsFromMonths(monthsData, yr);
    ie._zeroBaseApplied = true;
  });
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
    const keys = sortYearsAsc(Object.keys(rawState.yearsArchive));
    if (keys.length > 0) {
      const normalized = deepClone(rawState);
      normalized.yearsOrder = keys;
      if (!normalized.activeYear || !normalized.yearsArchive[normalized.activeYear]) {
        normalized.activeYear = keys[keys.length - 1];
      }
      enrichExcel2026Parity(normalized.yearsArchive);
      enforceZeroOpeningFrom2027(normalized.yearsArchive);
      reconcileUnsyncedRecurringEom(normalized.yearsArchive);
      ensureAdminLettersRecords(normalized.yearsArchive);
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
  enforceZeroOpeningFrom2027(yearsArchive);
  reconcileUnsyncedRecurringEom(yearsArchive);
  ensureAdminLettersRecords(yearsArchive);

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
 * Create a clean new year bundle (12 months + fresh year-labeled letters & ceremony templates).
 * Starting from year 2027 onwards, opening balance always begins fresh at 0 Riel / $0.00
 * (never carrying forward leftover balance from previous year).
 */
export function createYearBundle(newYearStr, templateBundle) {
  const yr = String(newYearStr).trim();
  const khYear = toKhmerDigits(yr);
  const template = deepClone(templateBundle || {});
  const isFreshZeroYear = Number(yr) >= 2027;
  const prevStats = computeYearCardStats(templateBundle);
  const startOpeningRiel = isFreshZeroYear ? 0 : prevStats.closingRiel;
  const startOpeningUsd = isFreshZeroYear ? 0 : prevStats.closingUsd;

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

  // Brand-new years (2027+) start clean with ONLY "+ បន្ថែមបុណ្យ" (templates remain ready inside ceremonies)
  if (isFreshZeroYear) {
    ceremonies.enabledBuiltins = [];
    ceremonies.customList = [];
    ceremonies.ceremonyOrder = [];
  } else if (Array.isArray(ceremonies.customList)) {
    ceremonies.customList = ceremonies.customList.map((c) => ({
      ...c,
      dateRange: `ឆ្នាំ${khYear}`,
      solarDate: `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${khYear}`,
      items: []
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
      _zeroBaseApplied: isFreshZeroYear
    },
    budgetRequest,
    adminLetters,
    ceremonies
  };
}

export const BUILTIN_CEREMONY_IDS = ['pchum_ben', 'cheng_meng', 'khmer_new_year', 'kathin'];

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
    if (!preserveUserDonors || !cm.solarDate || /២០២[៤៥៦]|202[456]/.test(cm.solarDate)) {
      cm.solarDate = blankSigDate;
    }
    if (!preserveUserDonors || /២០២[៤៥៦]|202[456]/.test(String(cm.lunarDate || ''))) {
      cm.lunarDate = '';
    }
    if (!preserveUserDonors) {
      cm.items = [];
    }
  }

  // 3. Khmer New Year
  if (ceremonies.khmer_new_year) {
    const kny = ceremonies.khmer_new_year;
    kny.dateRange = `ឆ្នាំ${khYear}`;
    kny.docMode = 'bela_all';
    if (!preserveUserDonors || !kny.solarDate || /២០២[៤៥៦]|202[456]/.test(kny.solarDate)) {
      kny.solarDate = blankSigDate;
    }
    if (!preserveUserDonors || /២០២[៤៥៦]|202[456]/.test(String(kny.lunarDate || ''))) {
      kny.lunarDate = '';
    }
    kny.comparisonRows = [];
    if (!preserveUserDonors) {
      kny.items = [];
    }
  }

  // 4. Kathin — 3 clean groups strictly for `khYear` (ZERO 2025 or 2026 legacy groups/labels/totals!)
  if (ceremonies.kathin) {
    const kt = ceremonies.kathin;
    const oldGroups = kt.groupsData || {};
    const g1Key = `កន្លែងទទួលបច្ច័យ ថ្ងៃទី១ (${khYear})`;
    const g2Key = `កន្លែងទទួលបច្ច័យ ថ្ងៃទី២ (${khYear})`;
    const g3Key = `តាមរយៈលោកគ្រូធំ (${khYear})`;

    // Migrate any user-entered donors from old group keys into the clean year groups if preserving
    let g1Donors = [];
    let g2Donors = [];
    let g3Donors = [];
    if (preserveUserDonors) {
      Object.entries(oldGroups).forEach(([k, grp]) => {
        const list = Array.isArray(grp?.donors) ? grp.donors : [];
        if (list.length === 0) return;
        if (/លោកគ្រូធំ/.test(k)) {
          g3Donors = [...g3Donors, ...list];
        } else if (/ថ្ងៃទី១៥|ថ្ងៃទី២/.test(k)) {
          g2Donors = [...g2Donors, ...list];
        } else {
          g1Donors = [...g1Donors, ...list];
        }
      });
    }

    kt.dateRange = `ឆ្នាំ${khYear}`;
    kt.docMode = kt.docMode === 'donor_list' || kt.docMode === 'monk_requisites' ? kt.docMode : 'summary_all';
    kt.activeGroupKey = g1Key;
    if (!preserveUserDonors || !kt.signatureDate || /២០២[៤៥៦]|202[456]/.test(kt.signatureDate)) {
      kt.signatureDate = blankSigDate;
    }
    kt.groupsData = {
      [g1Key]: {
        label: g1Key,
        title: `នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ថ្ងៃទី១ ឆ្នាំ${khYear}`,
        hasQr: true,
        donors: g1Donors
      },
      [g2Key]: {
        label: g2Key,
        title: `នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ថ្ងៃទី២ ឆ្នាំ${khYear}`,
        hasQr: true,
        donors: g2Donors
      },
      [g3Key]: {
        label: g3Key,
        title: `នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ឆ្នាំ${khYear} (តាមរយៈលោកគ្រូធំ)`,
        hasQr: true,
        donors: g3Donors
      }
    };

    const oldSummary = Array.isArray(kt.summary2026) ? kt.summary2026 : [];
    const cleanSummaryTitles = [
      `បច្ច័យកន្លែងទទួល (ថ្ងៃទី១ និង ថ្ងៃទី២ ឆ្នាំ${khYear})`,
      `បច្ច័យតាមរយៈលោកគ្រូធំ (ឆ្នាំ${khYear})`,
      'បច្ច័យប្រគេនព្រះសង្ឃ'
    ];
    kt.summary2026 = cleanSummaryTitles.map((title, idx) => {
      const prevRow = preserveUserDonors ? oldSummary[idx] : null;
      return {
        id: prevRow?.id || `kts-${yr}-${idx + 1}`,
        title,
        cashRiel: Number(prevRow?.cashRiel) || 0,
        cashUsd: Number(prevRow?.cashUsd) || 0,
        qrRiel: Number(prevRow?.qrRiel) || 0,
        qrUsd: Number(prevRow?.qrUsd) || 0,
        totalRiel: Number(prevRow?.totalRiel) || 0,
        totalUsd: Number(prevRow?.totalUsd) || 0
      };
    });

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

/**
 * TEMPORARY DEMO DATA SEEDER (Strictly Year 2027 Ceremonies ONLY — zero changes to Budget/Admin/2025/2026)
 * Tagged with `isDemo2027: true` so it can be wiped cleanly back to empty 2027 when requested by user.
 */
function seedDemo2027Ceremonies(ceremonies) {
  if (!ceremonies || typeof ceremonies !== 'object') return;

  // Enable all 4 built-in ceremonies + 1 sample custom ceremony ("មាឃបូជា") with newest on top
  const demoCustomId = 'custom_demo2027_meak_bochea';
  ceremonies.enabledBuiltins = ['kathin', 'pchum_ben', 'khmer_new_year', 'cheng_meng'];
  ceremonies.ceremonyOrder = [demoCustomId, 'kathin', 'pchum_ben', 'khmer_new_year', 'cheng_meng'];

  // 1. Pchum Ben 2027 Demo
  if (ceremonies.pchum_ben) {
    const pb = ceremonies.pchum_ben;
    pb.signatureDate = 'វត្តខេមវ័ន, ថ្ងៃទី២៩ ខែកញ្ញា ឆ្នាំ២០២៧';
    pb.leaderNote = 'ទិន្នន័យគំរូសាកល្បងសម្រាប់បុណ្យភ្ជុំបិណ្ឌ ឆ្នាំ២០២៧ (អាចលុបចោលវិញបាន)';
    const shiftKeys = Object.keys(pb.shiftsData || {});
    if (shiftKeys[0]) {
      pb.activeShiftKey = shiftKeys[0];
      pb.shiftsData[shiftKeys[0]].donors = [
        { id: 'demo27-pb-1', isDemo2027: true, name: 'លោក សុខ សម្បត្តិ និងលោកស្រី លឹម ស្រីមុំ ព្រមទាំងកូនចៅ', amountRiel: 400000, amountUsd: 50, note: 'ម្ចាស់វេនទី១' },
        { id: 'demo27-pb-2', isDemo2027: true, name: 'ឧបាសិកា កែវ ចន្ទ្រា និងកូនចៅ', amountRiel: 200000, amountUsd: 0, note: 'បច្ច័យកសាង' },
        { id: 'demo27-pb-3', isDemo2027: true, name: 'លោក ហេង វិសាល និងភរិយា', amountRiel: 150000, amountUsd: 20, note: '' },
        { id: 'demo27-pb-4', isDemo2027: true, name: 'ឧបាសក ម៉ៅ សុផល ព្រមទាំងគ្រួសារ', amountRiel: 100000, amountUsd: 0, note: 'បង្សុកូល' },
        { id: 'demo27-pb-5', isDemo2027: true, name: 'លោកស្រី នួន សុខា និងកូនចៅ', amountRiel: 80000, amountUsd: 10, note: '' }
      ];
    }
    if (shiftKeys[1]) {
      pb.shiftsData[shiftKeys[1]].donors = [
        { id: 'demo27-pb-6', isDemo2027: true, name: 'លោក ជៀម រតនា និងលោកស្រី ផាន់ សុភា', amountRiel: 500000, amountUsd: 100, note: 'ម្ចាស់វេនទី២' },
        { id: 'demo27-pb-7', isDemo2027: true, name: 'ឧបាសិកា យ៉ែម សាម៉ុន និងកូនចៅ', amountRiel: 120000, amountUsd: 0, note: '' },
        { id: 'demo27-pb-8', isDemo2027: true, name: 'កញ្ញា ស្រី ពេជ្រ និងក្រុមគ្រួសារ', amountRiel: 100000, amountUsd: 15, note: 'បច្ច័យកសាង' }
      ];
    }
    if (Array.isArray(pb.belaRows)) {
      const sampleBela = [
        { kasangRiel: 2150000, kasangUsd: 120, bangsukolRiel: 1840000, bangsukolUsd: 20, phnomKhsachRiel: 920000, phnomKhsachUsd: 10, radioRiel: 145000, bayBattaboRiel: 210000 },
        { kasangRiel: 1980000, kasangUsd: 85, bangsukolRiel: 1420000, bangsukolUsd: 10, phnomKhsachRiel: 780000, phnomKhsachUsd: 0, radioRiel: 110000, bayBattaboRiel: 180000 },
        { kasangRiel: 2650000, kasangUsd: 200, bangsukolRiel: 1650000, bangsukolUsd: 0, phnomKhsachRiel: 840000, phnomKhsachUsd: 15, radioRiel: 130000, bayBattaboRiel: 195000 },
        { kasangRiel: 1750000, kasangUsd: 50, bangsukolRiel: 1290000, bangsukolUsd: 0, phnomKhsachRiel: 690000, phnomKhsachUsd: 0, radioRiel: 95000, bayBattaboRiel: 150000 },
        { kasangRiel: 3100000, kasangUsd: 250, bangsukolRiel: 2100000, bangsukolUsd: 30, phnomKhsachRiel: 1050000, phnomKhsachUsd: 20, radioRiel: 160000, bayBattaboRiel: 240000 }
      ];
      pb.belaRows = pb.belaRows.map((r, idx) =>
        idx < sampleBela.length ? { ...r, ...sampleBela[idx] } : r
      );
    }
  }

  // 2. Kathin 2027 Demo
  if (ceremonies.kathin) {
    const kt = ceremonies.kathin;
    kt.signatureDate = 'វត្តខេមវ័ន, ថ្ងៃទី០៨ ខែវិច្ឆិកា ឆ្នាំ២០២៧';
    kt.leaderNote = 'ទិន្នន័យគំរូសាកល្បងសម្រាប់បុណ្យកឋិនទានសាមគ្គី ឆ្នាំ២០២៧';
    const g1Key = 'កន្លែងទទួលបច្ច័យ ថ្ងៃទី១ (២០២៧)';
    const g3Key = 'តាមរយៈលោកគ្រូធំ (២០២៧)';
    if (kt.groupsData?.[g1Key]) {
      kt.groupsData[g1Key].donors = [
        { id: 'demo27-kt-1', isDemo2027: true, name: 'លោក ស៊ុន សែ និងលោកស្រី ស្រី ជួរ កូនចៅ', cashRiel: 0, cashUsd: 100, qrRiel: 0, qrUsd: 0, note: '1 ត្រៃធំ, អោយរួច' },
        { id: 'demo27-kt-2', isDemo2027: true, name: 'ឧ.ស កាន់ ចាន់ថៃ និងកូនចៅ', cashRiel: 160000, cashUsd: 0, qrRiel: 0, qrUsd: 0, note: '1 លៀង, អោយរួច' },
        { id: 'demo27-kt-3', isDemo2027: true, name: 'លោក ប៉ុ ជឿន + លោកស្រី ជិន ផល្លា កូនចៅ', cashRiel: 400000, cashUsd: 0, qrRiel: 0, qrUsd: 0, note: '1 ត្រៃធំ, រួច' },
        { id: 'demo27-kt-4', isDemo2027: true, name: 'ឧបាសិកា យ៉ែម ចំរើន កូនចៅ', cashRiel: 0, cashUsd: 0, qrRiel: 160000, qrUsd: 0, note: '1 លៀង (ABA QR)' },
        { id: 'demo27-kt-5', isDemo2027: true, name: 'លោក ហ៊ុន ចាន់ថា និងលោកស្រី លឹម សុខអេង', cashRiel: 310000, cashUsd: 0, qrRiel: 0, qrUsd: 20, note: '2 ត្រៃ' },
        { id: 'demo27-kt-6', isDemo2027: true, name: 'លោក លី ប៉ូលីន + លោកស្រី តាង សុខេង កូនចៅ', cashRiel: 0, cashUsd: 100, qrRiel: 0, qrUsd: 0, note: '1 ត្រៃធំ' }
      ];
    }
    if (kt.groupsData?.[g3Key]) {
      kt.groupsData[g3Key].donors = [
        { id: 'demo27-kt-7', isDemo2027: true, name: 'ឯកឧត្តម សុខ វិបុល និងលោកជំទាវ', cashRiel: 4000000, cashUsd: 500, qrRiel: 0, qrUsd: 0, note: 'តាមរយៈលោកគ្រូធំ' },
        { id: 'demo27-kt-8', isDemo2027: true, name: 'លោកឧកញ៉ា ជា សំណាង ព្រមទាំងក្រុមគ្រួសារ', cashRiel: 2000000, cashUsd: 200, qrRiel: 0, qrUsd: 0, note: 'បច្ច័យកសាង' },
        { id: 'demo27-kt-9', isDemo2027: true, name: 'ក្រុមពុទ្ធបរិស័ទភ្នំពេញ (QR)', cashRiel: 0, cashUsd: 0, qrRiel: 1200000, qrUsd: 50, note: 'ABA QR' }
      ];
    }
    kt.summary2026 = [
      { id: 'kts-2027-1', title: 'បច្ច័យកន្លែងទទួល (ថ្ងៃទី១ និង ថ្ងៃទី២ ឆ្នាំ២០២៧)', cashRiel: 870000, cashUsd: 200, qrRiel: 160000, qrUsd: 20, totalRiel: 1030000, totalUsd: 220 },
      { id: 'kts-2027-2', title: 'បច្ច័យតាមរយៈលោកគ្រូធំ (ឆ្នាំ២០២៧)', cashRiel: 6000000, cashUsd: 700, qrRiel: 1200000, qrUsd: 50, totalRiel: 7200000, totalUsd: 750 },
      { id: 'kts-2027-3', title: 'បច្ច័យប្រគេនព្រះសង្ឃ', cashRiel: 3500000, cashUsd: 100, qrRiel: 0, qrUsd: 0, totalRiel: 3500000, totalUsd: 100 }
    ];
    kt.summary2025Sections = [
      { section: 'ផ្នែកកសាង ឬសង្កត់ត្រៃ (ថ្ងៃទី១ + ថ្ងៃទី២)', day1Riel: 5200000, day1Usd: 450, day2Riel: 3030000, day2Usd: 520, totalRiel: 8230000, totalUsd: 970 },
      { section: 'ផ្នែកប្រគេនព្រះសង្ឃ (ថ្ងៃទី១ + ថ្ងៃទី២)', day1Riel: 2400000, day1Usd: 80, day2Riel: 1100000, day2Usd: 20, totalRiel: 3500000, totalUsd: 100 },
      { section: 'ផ្នែកចង្ហាន់ (ថ្ងៃទី១ + ថ្ងៃទី២)', day1Riel: 650000, day1Usd: 0, day2Riel: 350000, day2Usd: 0, totalRiel: 1000000, totalUsd: 0 }
    ];
    kt.requisites = [
      { id: 'req-2027-1', name: 'ត្រៃ', qty: 48 },
      { id: 'req-2027-2', name: 'លៀង', qty: 86 },
      { id: 'req-2027-3', name: 'ស្បង់', qty: 15 },
      { id: 'req-2027-4', name: 'បាត្រ', qty: 22 }
    ];
  }

  // 3. Khmer New Year 2027 Demo
  if (ceremonies.khmer_new_year) {
    const kny = ceremonies.khmer_new_year;
    kny.lunarDate = 'ថ្ងៃសុក្រ ៨កើត ខែចេត្រ ឆ្នាំមមែ នព្វស័ក ព.ស. ២៥៧០';
    kny.solarDate = 'ត្រូវនឹងថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៧';
    kny.items = [
      { id: 'demo27-kny-1', isDemo2027: true, date: '14/04/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'បច្ច័យកសាង ថ្ងៃមហាសង្ក្រាន្ត (ថ្ងៃទី១)', type: 'income', amountRiel: 4250000, amountUsd: 180 },
      { id: 'demo27-kny-2', isDemo2027: true, date: '15/04/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'បច្ច័យពូនភ្នំខ្សាច់ និងរាប់បាត្រ (ថ្ងៃទី២)', type: 'income', amountRiel: 3680000, amountUsd: 110 },
      { id: 'demo27-kny-3', isDemo2027: true, date: '16/04/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'បច្ច័យបង្សុកូល ថ្ងៃឡើងស័ក (ថ្ងៃទី៣)', type: 'income', amountRiel: 2940000, amountUsd: 65 },
      { id: 'demo27-kny-4', isDemo2027: true, date: '16/04/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'ពុទ្ធបរិស័ទប្រគេនផ្ទាល់ចូលកសាងសាលាឆាន់', type: 'income', amountRiel: 1500000, amountUsd: 100 },
      { id: 'demo27-kny-5', isDemo2027: true, date: '15/04/2027', category: 'ចំណាយពិធីបុណ្យ', description: 'ចំណាយទិញផ្កាភ្ញី ទៀនធូប និងទឹកសុទ្ធទទួលភ្ញៀវ', type: 'expense', amountRiel: 680000, amountUsd: 0 },
      { id: 'demo27-kny-6', isDemo2027: true, date: '16/04/2027', category: 'ចំណាយពិធីបុណ្យ', description: 'ចំណាយជួលរោង តុ កៅអី និងប្រព័ន្ធសំឡេង', type: 'expense', amountRiel: 1200000, amountUsd: 50 }
    ];
  }

  // 4. Cheng Meng 2027 Demo
  if (ceremonies.cheng_meng) {
    const cm = ceremonies.cheng_meng;
    cm.solarDate = 'វត្តខេមវ័ន, ថ្ងៃទី០៥ ខែមេសា ឆ្នាំ២០២៧';
    cm.items = [
      { id: 'demo27-cm-1', isDemo2027: true, date: '03/04/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'បច្ច័យសប្បុរសជនចូលបុណ្យឆេងម៉េង ថ្ងៃទី១', type: 'income', amountRiel: 1850000, amountUsd: 70 },
      { id: 'demo27-cm-2', isDemo2027: true, date: '04/04/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'បច្ច័យសប្បុរសជនចូលបុណ្យឆេងម៉េង ថ្ងៃទី២', type: 'income', amountRiel: 2420000, amountUsd: 95 },
      { id: 'demo27-cm-3', isDemo2027: true, date: '05/04/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'បច្ច័យបង្សុកូល និងកសាងចេតិយ', type: 'income', amountRiel: 1360000, amountUsd: 40 },
      { id: 'demo27-cm-4', isDemo2027: true, date: '04/04/2027', category: 'ចំណាយពិធីបុណ្យ', description: 'ចំណាយរៀបចំចង្ហាន់ព្រះសង្ឃ និងអនាម័យទីធ្លាវត្ត', type: 'expense', amountRiel: 450000, amountUsd: 0 },
      { id: 'demo27-cm-5', isDemo2027: true, date: '05/04/2027', category: 'ចំណាយពិធីបុណ្យ', description: 'ចំណាយទិញទឹកសុទ្ធ និងភេសជ្ជៈ', type: 'expense', amountRiel: 280000, amountUsd: 0 }
    ];
  }

  // 5. Custom Ceremony 2027 Demo ("មាឃបូជា" — appears at TOP of vertical dropdown!)
  const existingCustoms = Array.isArray(ceremonies.customList) ? ceremonies.customList : [];
  if (!existingCustoms.some((c) => c.id === demoCustomId)) {
    ceremonies.customList = [
      {
        id: demoCustomId,
        isCustom: true,
        isDemo2027: true,
        createdAt: Date.now(),
        shortTitle: 'មាឃបូជា',
        name: 'បុណ្យមាឃបូជា',
        icon: '🪷',
        orientation: 'portrait',
        color: '#0d9488',
        dateRange: 'ឆ្នាំ២០២៧',
        lunarDate: '',
        solarDate: 'វត្តខេមវ័ន, ថ្ងៃទី២១ ខែកុម្ភៈ ឆ្នាំ២០២៧',
        items: [
          { id: 'demo27-mb-1', isDemo2027: true, date: '21/02/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'លោក តាន់ សុខុម និងភរិយា ព្រមទាំងកូនចៅ', type: 'income', amountRiel: 500000, amountUsd: 50 },
          { id: 'demo27-mb-2', isDemo2027: true, date: '21/02/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'ឧបាសិកា សំ សុខា និងក្រុមគ្រួសារ', type: 'income', amountRiel: 300000, amountUsd: 20 },
          { id: 'demo27-mb-3', isDemo2027: true, date: '21/02/2027', category: 'បញ្ជីបេឡា (កសាង)', description: 'បច្ច័យពុទ្ធបរិស័ទរាប់បាត្រព្រឹកមាឃបូជា', type: 'income', amountRiel: 1450000, amountUsd: 35 },
          { id: 'demo27-mb-4', isDemo2027: true, date: '21/02/2027', category: 'ចំណាយពិធីបុណ្យ', description: 'ចំណាយទិញផ្កាឈូក ទៀនធូប និងទឹកសុទ្ធ', type: 'expense', amountRiel: 320000, amountUsd: 0 }
        ]
      },
      ...existingCustoms
    ];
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
  return Array.isArray(c.items) && c.items.length > 0;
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
    lunarDate: '',
    solarDate: `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${khYear}`,
    items: []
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
      existing.description = description;
      existing.type = resolvedType;
      existing.incomeRiel = incR;
      existing.incomeUsd = incU;
      existing.expenseRiel = expR;
      existing.expenseUsd = expU;
      existing.isRecurringDefault = false;
      propagateOpeningBalancesForward(incomeExpense);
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

  propagateOpeningBalancesForward(incomeExpense);
  return {
    action: 'inserted',
    monthKey: ensuredMonthKey,
    shortMonthName: target.shortMonthName,
    voucherNo: nextVoucherNo
  };
}
