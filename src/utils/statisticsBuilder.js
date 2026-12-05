import {
  buildAnnualRowsFromMonths,
  getEnabledBuiltinCeremonyIds,
  sortMonthKeysChronologically
} from './yearDataManager.js';
import { splitDescriptionAndPerson } from './smartEntryParser.js';
import { toKhmerDigits } from './khmerUtils.js';

export const EXPENSE_CATEGORY_RULES = [
  {
    id: 'electric',
    label: 'ថ្លៃភ្លើងប្រចាំខែ',
    shortLabel: 'ថ្លៃភ្លើង',
    icon: '⚡',
    color: '#d97706',
    pattern: /(?:បង់(?:ថ្លៃ)?(?:ទឹក)?(?:ថ្លៃ)?ភ្លើង|ភ្លើងប្រចាំខែ)/
  },
  {
    id: 'funeral',
    label: 'ចូលបុណ្យសព',
    shortLabel: 'បុណ្យសព',
    icon: '🙏',
    color: '#7c3aed',
    pattern: /(?:បុណ្យសព|ចូលសព|^សព)/
  },
  {
    id: 'construction',
    label: 'កសាង និងសម្ភារៈទឹក-ភ្លើង',
    shortLabel: 'កសាង-សម្ភារៈ',
    icon: '🏗️',
    color: '#1d4ed8',
    pattern:
      /(?:សម្ភារៈ|ខ្សាច់|ឈើ|ស៊ីម៉ង់ត៍|តភ្លើង|តទឹក|ខ្សែភ្លើង|ក្តារ|ក្ដារ|ពិដាន|ត្រាំឈើ|ផ្សារដែក|ដែក|លួស|អគ្គិសនី|ម៉ូទ័រ|តង់)/
  },
  {
    id: 'maintenance',
    label: 'ជួសជុល និងថែទាំវត្ត',
    shortLabel: 'ជួសជុល-ថែទាំ',
    icon: '🔧',
    color: '#0f766e',
    pattern:
      /(?:ជួសជុល|កាត់ស្មៅ|ថ្នាំ|រម៉ក|រ៉ឺម៉ក|កាត់ដើមឈើ|សោ|អនាម័យ|បង្គន់|មេក្រូ|បាស|មិចសើ|ដុយ|អុស|កំណល់|អាសនៈ|LED)/i
  }
];

export const OTHER_EXPENSE_CATEGORY = {
  id: 'other',
  label: 'ចំណាយផ្សេងៗ',
  shortLabel: 'ផ្សេងៗ',
  icon: '📦',
  color: '#64748b'
};

export const ALL_EXPENSE_CATEGORIES = [...EXPENSE_CATEGORY_RULES, OTHER_EXPENSE_CATEGORY];

export const ADMIN_LETTER_TYPES = [
  {
    id: 'transfer_authority',
    label: 'លិខិតផ្ទេរសិទ្ធិ',
    shortLabel: 'ផ្ទេរសិទ្ធិ',
    icon: '🤝',
    color: '#4338ca'
  },
  {
    id: 'general_request',
    label: 'លិខិតស្នើសុំធ្វើចេតិយ',
    shortLabel: 'ស្នើសុំធ្វើចេតិយ',
    icon: '📩',
    color: '#0f766e'
  },
  {
    id: 'monk_disrobe',
    label: 'លិខិតលាចាកសិក្ខាបទ',
    shortLabel: 'លាចាកសិក្ខាបទ',
    icon: '🙏',
    color: '#b45309'
  }
];

const OFFICE_TO_OTHER_PATTERN =
  /(?:ក្រដាស|ទឹកថ្នាំ|ព្រីន|កូពី|កូល័រ|រូបថត|អ៊ុត|ផ្តិតរូប|សំបុត្រ|កាមេរ៉ា|ការិយាល័យ)/;

export function classifyExpenseCategory(description = '') {
  const clean = String(description || '').trim();
  // Office / printing / stationery items cleanly belong to ផ្សេងៗ (never mis-caught by សម្ភារៈ or ថ្នាំ)
  if (OFFICE_TO_OTHER_PATTERN.test(clean)) {
    return OTHER_EXPENSE_CATEGORY;
  }
  // Tree trimming cleanly belongs to ជួសជុល-ថែទាំ (never mis-caught by ឈើ in កសាង-សម្ភារៈ)
  if (/កាត់ដើមឈើ/.test(clean)) {
    return EXPENSE_CATEGORY_RULES.find((r) => r.id === 'maintenance') || OTHER_EXPENSE_CATEGORY;
  }
  for (const rule of EXPENSE_CATEGORY_RULES) {
    if (rule.pattern.test(clean)) {
      return rule;
    }
  }
  return OTHER_EXPENSE_CATEGORY;
}

export function shortKhmerMonth(monthKey = '') {
  return String(monthKey || '').split(' ')[0] || monthKey;
}

export function classifySemester(monthKey = '') {
  const s = String(monthKey || '');
  if (/(?:មករា|កុម្ភៈ|មីនា|មេសា|ឧសភា|មិថុនា)/.test(s)) {
    return 'semester1';
  }
  return 'semester2';
}

/**
 * Download any tabular rows as a UTF-8 BOM CSV file that opens cleanly in Microsoft Excel
 * with 100% Khmer Unicode preservation.
 */
export function exportTableToExcelCsv(filename, headers = [], rows = []) {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(','))
  ];
  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Ann Klee-style Comprehensive Detailed Summary Engine (100% Real Data)
 * Supports:
 * - Period modes: 'year' | 'semester1' | 'semester2' | 'month'
 * - 3 Deep Sections:
 *   1. Finance (Monthly Breakdown + Every Itemized Income/Expense Entry)
 *   2. Ceremonies (All 4 Ceremonies Summary + Full Flattened Donor/Item Records)
 *   3. Responsible Persons & Expense Categories (Expandable Person History + Category Filters)
 */
export function buildDetailedSummary(
  multiYearState,
  { periodMode = 'year', selectedMonthKey = '' } = {}
) {
  const yearsOrder = multiYearState?.yearsOrder || [];
  const yearsArchive = multiYearState?.yearsArchive || {};
  const activeYear = String(
    multiYearState?.activeYear || yearsOrder[yearsOrder.length - 1] || '2026'
  );
  const activeYearKh = toKhmerDigits(activeYear);
  const activeBundle = yearsArchive[activeYear] || {};
  const ie = activeBundle.incomeExpense || {};
  const monthsData = ie.monthsData || {};
  const monthKeys = sortMonthKeysChronologically(monthsData);

  // 1. Build complete per-month metadata for PeriodDropdown & Monthly Breakdown
  const availableMonths = monthKeys.map((mKey) => {
    const mObj = monthsData[mKey] || {};
    const entries = mObj.entries || [];
    const activeEntries = entries.filter(
      (e) =>
        (Number(e.incomeRiel) || 0) !== 0 ||
        (Number(e.incomeUsd) || 0) !== 0 ||
        (Number(e.expenseRiel) || 0) !== 0 ||
        (Number(e.expenseUsd) || 0) !== 0
    );
    const openingRiel = Number(mObj.openingRiel) || 0;
    const openingUsd = Number(mObj.openingUsd) || 0;
    const incomeRiel = activeEntries.reduce((s, e) => s + (Number(e.incomeRiel) || 0), 0);
    const incomeUsd = Number(
      activeEntries.reduce((s, e) => s + (Number(e.incomeUsd) || 0), 0).toFixed(2)
    );
    const expenseRiel = activeEntries.reduce((s, e) => s + (Number(e.expenseRiel) || 0), 0);
    const expenseUsd = Number(
      activeEntries.reduce((s, e) => s + (Number(e.expenseUsd) || 0), 0).toFixed(2)
    );
    const endingRiel = openingRiel + incomeRiel - expenseRiel;
    const endingUsd = Number((openingUsd + incomeUsd - expenseUsd).toFixed(2));

    return {
      monthKey: mKey,
      shortLabel: shortKhmerMonth(mKey),
      semester: classifySemester(mKey),
      entryCount: activeEntries.length,
      hasData: activeEntries.length > 0,
      openingRiel,
      openingUsd,
      incomeRiel,
      incomeUsd,
      expenseRiel,
      expenseUsd,
      endingRiel,
      endingUsd
    };
  });

  const semester1Months = availableMonths.filter((m) => m.semester === 'semester1');
  const semester2Months = availableMonths.filter((m) => m.semester === 'semester2');
  const semester1Count = semester1Months.reduce((s, m) => s + m.entryCount, 0);
  const semester2Count = semester2Months.reduce((s, m) => s + m.entryCount, 0);

  // Resolve effective selectedMonthKey when in 'month' mode
  const effectiveMonthKey =
    selectedMonthKey && monthsData[selectedMonthKey]
      ? selectedMonthKey
      : ie.activeMonthKey && monthsData[ie.activeMonthKey]
        ? ie.activeMonthKey
        : monthKeys[monthKeys.length - 1] || '';

  // Determine target months for the active period
  let targetMonths = availableMonths;
  let periodLabel = `ពេញមួយឆ្នាំ ${activeYearKh}`;
  if (periodMode === 'semester1') {
    targetMonths = semester1Months;
    periodLabel = `ឆមាសទី ១ (មករា–មិថុនា ${activeYearKh})`;
  } else if (periodMode === 'semester2') {
    targetMonths = semester2Months;
    periodLabel = `ឆមាសទី ២ (កក្កដា–ធ្នូ ${activeYearKh})`;
  } else if (periodMode === 'month') {
    targetMonths = availableMonths.filter((m) => m.monthKey === effectiveMonthKey);
    periodLabel = effectiveMonthKey ? `ខែ${effectiveMonthKey}` : `ឆ្នាំ ${activeYearKh}`;
  }

  // 2. Finance Aggregation + Detailed Itemized Entries
  // Note: Strictly isolated from ceremonies (ceremonies NEVER auto-inject into finance stats).
  // Accounting Rule: Year >= 2027 starts fresh at 0 (no carry-over from prior year).
  let openingRiel = 0;
  let openingUsd = 0;
  if (periodMode === 'year') {
    if (Number(activeYear) >= 2027) {
      openingRiel = 0;
      openingUsd = 0;
    } else {
      openingRiel =
        ie.annualOpeningRiel !== undefined
          ? Number(ie.annualOpeningRiel) || 0
          : targetMonths[0]?.openingRiel || 0;
      openingUsd =
        ie.annualOpeningUsd !== undefined
          ? Number(ie.annualOpeningUsd) || 0
          : targetMonths[0]?.openingUsd || 0;
    }
  } else if (targetMonths.length > 0) {
    openingRiel = targetMonths[0].openingRiel;
    openingUsd = targetMonths[0].openingUsd;
  }

  let totalIncomeRiel = 0;
  let totalIncomeUsd = 0;
  let totalExpenseRiel = 0;
  let totalExpenseUsd = 0;

  if (periodMode === 'year' && activeYear === '2025' && Array.isArray(ie.annualRows) && ie.annualRows.length > 0) {
    ie.annualRows.forEach((r) => {
      totalIncomeRiel += Number(r.incomeRiel) || 0;
      totalIncomeUsd += Number(r.incomeUsd) || 0;
      totalExpenseRiel += Number(r.expenseRiel) || 0;
      totalExpenseUsd += Number(r.expenseUsd) || 0;
    });
  } else {
    targetMonths.forEach((m) => {
      totalIncomeRiel += m.incomeRiel;
      totalIncomeUsd += m.incomeUsd;
      totalExpenseRiel += m.expenseRiel;
      totalExpenseUsd += m.expenseUsd;
    });
  }

  totalIncomeUsd = Number(totalIncomeUsd.toFixed(2));
  totalExpenseUsd = Number(totalExpenseUsd.toFixed(2));
  const netPeriodRiel = totalIncomeRiel - totalExpenseRiel;
  const netPeriodUsd = Number((totalIncomeUsd - totalExpenseUsd).toFixed(2));
  const endingBalanceRiel = openingRiel + netPeriodRiel;
  const endingBalanceUsd = Number((openingUsd + netPeriodUsd).toFixed(2));
  const isDeficit = endingBalanceRiel < 0 || (endingBalanceRiel === 0 && endingBalanceUsd < 0);

  // Build detailed ledger entries + 5 expense categories (always initialized) + expandable responsible person history
  const detailedEntries = [];
  const catMap = new Map();
  ALL_EXPENSE_CATEGORIES.forEach((c) => {
    catMap.set(c.id, { ...c, riel: 0, usd: 0, count: 0, records: [] });
  });
  const personMap = new Map();
  let incomeEntryCount = 0;
  let expenseEntryCount = 0;

  targetMonths.forEach((mMeta) => {
    const mObj = monthsData[mMeta.monthKey] || {};
    (mObj.entries || []).forEach((e, idx) => {
      const incR = Number(e.incomeRiel) || 0;
      const incU = Number(e.incomeUsd) || 0;
      const expR = Number(e.expenseRiel) || 0;
      const expU = Number(e.expenseUsd) || 0;
      const hasInc = incR > 0 || incU > 0;
      const hasExp = expR > 0 || expU > 0;
      if (!hasInc && !hasExp) return;
      const kind = hasInc && hasExp ? 'both' : hasInc ? 'income' : 'expense';

      if (hasInc) incomeEntryCount += 1;
      if (hasExp) expenseEntryCount += 1;

      const rawDesc = String(e.description || '').trim();
      const { cleanDesc, person } = splitDescriptionAndPerson(rawDesc);
      const cat = hasExp ? classifyExpenseCategory(rawDesc) : null;

      const itemObj = {
        id: `${activeYear}::${mMeta.monthKey}::${idx}::${e.id || ''}`,
        monthKey: mMeta.monthKey,
        shortMonth: mMeta.shortLabel,
        voucherNo: String(e.voucherNo || '').trim(),
        date: String(e.date || '').trim(),
        description: rawDesc,
        cleanDesc: cleanDesc || rawDesc,
        person: person || '',
        categoryId: cat ? cat.id : 'income',
        categoryLabel: cat ? cat.label : 'ចំណូល',
        categoryShort: cat ? cat.shortLabel : 'ចំណូល',
        categoryIcon: cat ? cat.icon : '💰',
        categoryColor: cat ? cat.color : '#15803d',
        kind,
        incomeRiel: incR,
        incomeUsd: incU,
        expenseRiel: expR,
        expenseUsd: expU
      };
      detailedEntries.push(itemObj);

      if (hasExp && cat) {
        if (!catMap.has(cat.id)) {
          catMap.set(cat.id, { ...cat, riel: 0, usd: 0, count: 0, records: [] });
        }
        const bucket = catMap.get(cat.id);
        bucket.riel += expR;
        bucket.usd = Number((bucket.usd + expU).toFixed(2));
        bucket.count += 1;
        bucket.records.push(itemObj);

        if (person) {
          if (!personMap.has(person)) {
            personMap.set(person, {
              person,
              count: 0,
              riel: 0,
              usd: 0,
              categoryCounts: {},
              records: []
            });
          }
          const pRow = personMap.get(person);
          pRow.count += 1;
          pRow.riel += expR;
          pRow.usd = Number((pRow.usd + expU).toFixed(2));
          pRow.categoryCounts[cat.shortLabel] = (pRow.categoryCounts[cat.shortLabel] || 0) + 1;
          pRow.records.push(itemObj);
        }
      }
    });
  });

  const totalCategorizedRiel = Array.from(catMap.values()).reduce((s, c) => s + c.riel, 0);
  const expenseCategories = Array.from(catMap.values())
    .sort((a, b) => b.riel - a.riel || b.usd - a.usd || b.count - a.count)
    .map((c) => ({
      ...c,
      pct: totalCategorizedRiel > 0 ? Math.round((c.riel / totalCategorizedRiel) * 100) : 0
    }));

  const persons = Array.from(personMap.values())
    .map((p) => {
      const topCats = Object.entries(p.categoryCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([label, cnt]) => `${label} (${toKhmerDigits(cnt)})`)
        .join(' • ');
      return {
        ...p,
        topCategoriesSummary: topCats || 'ចំណាយផ្សេងៗ'
      };
    })
    .sort((a, b) => b.count - a.count || b.riel - a.riel);

  const totalPersonEntries = persons.reduce((s, p) => s + p.count, 0);
  const totalPersonRiel = persons.reduce((s, p) => s + p.riel, 0);
  const totalPersonUsd = Number(persons.reduce((s, p) => s + p.usd, 0).toFixed(2));

  // 3. All Ceremonies Summary (Income, Expense, Balance) + Flattened Records
  // Strictly isolated from monthly ledger & finance statistics unless user manually enters rows in ledger.
  const cer = activeBundle.ceremonies || {};
  const allCeremonyRecords = [];

  // 3a. Pchum Ben
  const pbBela = cer.pchum_ben?.belaRows || [];
  const pbBelaIncomeRiel = pbBela.reduce(
    (s, r) =>
      s +
      (Number(r.kasangRiel) || 0) +
      (Number(r.bangsukolRiel) || 0) +
      (Number(r.phnomKhsachRiel) || 0) +
      (Number(r.radioRiel) || 0) +
      (Number(r.bayBattaboRiel) || 0),
    0
  );
  const pbBelaIncomeUsd = Number(
    pbBela
      .reduce(
        (s, r) =>
          s +
          (Number(r.kasangUsd) || 0) +
          (Number(r.bangsukolUsd) || 0) +
          (Number(r.phnomKhsachUsd) || 0) +
          (Number(r.radioUsd) || 0) +
          (Number(r.bayBattaboUsd) || 0),
        0
      )
      .toFixed(2)
  );
  const pbShifts = cer.pchum_ben?.shiftsData || {};
  let pbDonorCount = 0;
  let pbShiftIncomeRiel = 0;
  let pbShiftIncomeUsd = 0;
  let pbExpenseRiel = 0;
  let pbExpenseUsd = 0;
  let pbExpenseCount = 0;
  Object.entries(pbShifts).forEach(([shiftKey, sh]) => {
    const label = sh?.label || shiftKey;
    (sh?.donors || []).forEach((d, idx) => {
      const incR = Number(d.amountRiel) || 0;
      const incU = Number(d.amountUsd) || 0;
      const expR = Number(d.expenseRiel) || 0;
      const expU = Number(d.expenseUsd) || 0;
      pbDonorCount += 1;
      pbShiftIncomeRiel += incR;
      pbShiftIncomeUsd = Number((pbShiftIncomeUsd + incU).toFixed(2));
      if (expR > 0 || expU > 0) {
        pbExpenseRiel += expR;
        pbExpenseUsd = Number((pbExpenseUsd + expU).toFixed(2));
        pbExpenseCount += 1;
      }
      const isExpOnly = (expR > 0 || expU > 0) && incR === 0 && incU === 0;
      allCeremonyRecords.push({
        id: `${activeYear}::pb::${shiftKey}::${idx}::${d.id || ''}`,
        ceremonyId: 'pchum_ben',
        ceremonyLabel: 'បុណ្យភ្ជុំបិណ្ឌ',
        ceremonyIcon: '🌾',
        ceremonyColor: '#5b52d6',
        groupLabel: label,
        name: String(d.name || '').trim() || '—',
        note: String(d.note || '').trim(),
        date: '',
        riel: isExpOnly ? expR : incR,
        usd: isExpOnly ? expU : incU,
        incomeRiel: incR,
        incomeUsd: incU,
        expenseRiel: expR,
        expenseUsd: expU,
        entryType: isExpOnly ? 'expense' : 'income'
      });
    });
  });
  (cer.pchum_ben?.expenses || []).forEach((ex, idx) => {
    const expR = Number(ex.amountRiel ?? ex.expenseRiel) || 0;
    const expU = Number(ex.amountUsd ?? ex.expenseUsd) || 0;
    pbExpenseRiel += expR;
    pbExpenseUsd = Number((pbExpenseUsd + expU).toFixed(2));
    pbExpenseCount += 1;
    allCeremonyRecords.push({
      id: `${activeYear}::pb-exp::${idx}::${ex.id || ''}`,
      ceremonyId: 'pchum_ben',
      ceremonyLabel: 'បុណ្យភ្ជុំបិណ្ឌ',
      ceremonyIcon: '🌾',
      ceremonyColor: '#5b52d6',
      groupLabel: String(ex.category || 'ចំណាយភ្ជុំបិណ្ឌ'),
      name: String(ex.description || ex.name || '').trim() || '—',
      note: String(ex.note || 'ចំណាយ').trim(),
      date: String(ex.date || '').trim(),
      riel: expR,
      usd: expU,
      incomeRiel: 0,
      incomeUsd: 0,
      expenseRiel: expR,
      expenseUsd: expU,
      entryType: 'expense'
    });
  });
  const pbIncomeRiel = pbBelaIncomeRiel > 0 || pbBelaIncomeUsd > 0 ? pbBelaIncomeRiel : pbShiftIncomeRiel;
  const pbIncomeUsd = pbBelaIncomeRiel > 0 || pbBelaIncomeUsd > 0 ? pbBelaIncomeUsd : pbShiftIncomeUsd;
  const pbBalanceRiel = pbIncomeRiel - pbExpenseRiel;
  const pbBalanceUsd = Number((pbIncomeUsd - pbExpenseUsd).toFixed(2));

  // 3b. Kathin
  const ktSummary = cer.kathin?.summary2026 || [];
  const ktSummaryIncomeRiel = ktSummary.reduce((s, r) => s + (Number(r.totalRiel) || 0), 0);
  const ktSummaryIncomeUsd = Number(
    ktSummary.reduce((s, r) => s + (Number(r.totalUsd) || 0), 0).toFixed(2)
  );
  const ktGroups = cer.kathin?.groupsData || {};
  let ktDonorCount = 0;
  let ktGroupIncomeRiel = 0;
  let ktGroupIncomeUsd = 0;
  let ktExpenseRiel = 0;
  let ktExpenseUsd = 0;
  let ktExpenseCount = 0;
  Object.entries(ktGroups).forEach(([gKey, gr]) => {
    const label = gr?.label || gKey;
    (gr?.donors || []).forEach((d, idx) => {
      ktDonorCount += 1;
      const incR = (Number(d.cashRiel) || 0) + (Number(d.qrRiel) || 0);
      const incU = Number(((Number(d.cashUsd) || 0) + (Number(d.qrUsd) || 0)).toFixed(2));
      const expR = Number(d.expenseRiel) || 0;
      const expU = Number(d.expenseUsd) || 0;
      ktGroupIncomeRiel += incR;
      ktGroupIncomeUsd = Number((ktGroupIncomeUsd + incU).toFixed(2));
      if (expR > 0 || expU > 0) {
        ktExpenseRiel += expR;
        ktExpenseUsd = Number((ktExpenseUsd + expU).toFixed(2));
        ktExpenseCount += 1;
      }
      const isExpOnly = (expR > 0 || expU > 0) && incR === 0 && incU === 0;
      allCeremonyRecords.push({
        id: `${activeYear}::kt::${gKey}::${idx}::${d.id || ''}`,
        ceremonyId: 'kathin',
        ceremonyLabel: 'បុណ្យកឋិនទាន',
        ceremonyIcon: '☸️',
        ceremonyColor: '#0f766e',
        groupLabel: label,
        name: String(d.name || '').trim() || '—',
        note: String(d.note || '').trim(),
        date: '',
        riel: isExpOnly ? expR : incR,
        usd: isExpOnly ? expU : incU,
        incomeRiel: incR,
        incomeUsd: incU,
        expenseRiel: expR,
        expenseUsd: expU,
        entryType: isExpOnly ? 'expense' : 'income'
      });
    });
  });
  (cer.kathin?.expenses || []).forEach((ex, idx) => {
    const expR = Number(ex.amountRiel ?? ex.expenseRiel) || 0;
    const expU = Number(ex.amountUsd ?? ex.expenseUsd) || 0;
    ktExpenseRiel += expR;
    ktExpenseUsd = Number((ktExpenseUsd + expU).toFixed(2));
    ktExpenseCount += 1;
    allCeremonyRecords.push({
      id: `${activeYear}::kt-exp::${idx}::${ex.id || ''}`,
      ceremonyId: 'kathin',
      ceremonyLabel: 'បុណ្យកឋិនទាន',
      ceremonyIcon: '☸️',
      ceremonyColor: '#0f766e',
      groupLabel: String(ex.category || 'ចំណាយកឋិនទាន'),
      name: String(ex.description || ex.name || '').trim() || '—',
      note: String(ex.note || 'ចំណាយ').trim(),
      date: String(ex.date || '').trim(),
      riel: expR,
      usd: expU,
      incomeRiel: 0,
      incomeUsd: 0,
      expenseRiel: expR,
      expenseUsd: expU,
      entryType: 'expense'
    });
  });
  const ktIncomeRiel =
    ktSummaryIncomeRiel > 0 || ktSummaryIncomeUsd > 0 ? ktSummaryIncomeRiel : ktGroupIncomeRiel;
  const ktIncomeUsd =
    ktSummaryIncomeRiel > 0 || ktSummaryIncomeUsd > 0 ? ktSummaryIncomeUsd : ktGroupIncomeUsd;
  const ktBalanceRiel = ktIncomeRiel - ktExpenseRiel;
  const ktBalanceUsd = Number((ktIncomeUsd - ktExpenseUsd).toFixed(2));

  // 3c. Khmer New Year (3-day / 3-section Pchum-Ben-modeled structure with legacy items fallback)
  const knyObj = cer.khmer_new_year || {};
  const knyBela = Array.isArray(knyObj.belaRows) ? knyObj.belaRows : null;
  const knyDays = knyObj.daysData || {};
  const knyItems = knyObj.items || [];
  let knyIncomeRiel = 0;
  let knyIncomeUsd = 0;
  let knyIncomeCount = 0;
  let knyExpenseRiel = 0;
  let knyExpenseUsd = 0;
  let knyExpenseCount = 0;
  let knyDonorCount = 0;
  let knyRecordCount = 0;
  let knyGroupCount = 1;

  if (knyBela) {
    const knyBelaIncR = knyBela.reduce(
      (s, r) =>
        s +
        (Number(r.kasangRiel) || 0) +
        (Number(r.bangsukolRiel) || 0) +
        (Number(r.phnomKhsachRiel) || 0),
      0
    );
    const knyBelaIncU = Number(
      knyBela
        .reduce(
          (s, r) =>
            s +
            (Number(r.kasangUsd) || 0) +
            (Number(r.bangsukolUsd) || 0) +
            (Number(r.phnomKhsachUsd) || 0),
          0
        )
        .toFixed(2)
    );
    let knyDayIncR = 0;
    let knyDayIncU = 0;
    Object.entries(knyDays).forEach(([dayKey, dayObj]) => {
      const label = dayObj?.label || dayKey;
      (dayObj?.donors || []).forEach((d, idx) => {
        const incR = Number(d.amountRiel) || 0;
        const incU = Number(d.amountUsd) || 0;
        knyDayIncR += incR;
        knyDayIncU = Number((knyDayIncU + incU).toFixed(2));
        knyDonorCount += 1;
        allCeremonyRecords.push({
          id: `${activeYear}::kny-donor::${dayKey}::${idx}::${d.id || ''}`,
          ceremonyId: 'khmer_new_year',
          ceremonyLabel: 'បុណ្យចូលឆ្នាំខ្មែរ',
          ceremonyIcon: '🌴',
          ceremonyColor: '#d97706',
          groupLabel: label,
          name: String(d.name || '').trim() || '—',
          note: String(d.note || '').trim(),
          date: '',
          riel: incR,
          usd: incU,
          incomeRiel: incR,
          incomeUsd: incU,
          expenseRiel: 0,
          expenseUsd: 0,
          entryType: 'income'
        });
      });
    });

    if (knyDonorCount === 0) {
      knyBela.forEach((r, idx) => {
        const rowR =
          (Number(r.kasangRiel) || 0) +
          (Number(r.bangsukolRiel) || 0) +
          (Number(r.phnomKhsachRiel) || 0);
        const rowU = Number(
          (
            (Number(r.kasangUsd) || 0) +
            (Number(r.bangsukolUsd) || 0) +
            (Number(r.phnomKhsachUsd) || 0)
          ).toFixed(2)
        );
        if (rowR > 0 || rowU > 0) {
          knyIncomeCount += 1;
          allCeremonyRecords.push({
            id: `${activeYear}::kny-bela::${idx}::${r.id || ''}`,
            ceremonyId: 'khmer_new_year',
            ceremonyLabel: 'បុណ្យចូលឆ្នាំខ្មែរ',
            ceremonyIcon: '🌴',
            ceremonyColor: '#d97706',
            groupLabel: String(r.dayLabel || `ថ្ងៃទី ${idx + 1}`),
            name: `${r.dayLabel || ''}${r.date ? ` (${r.date})` : ''}`.trim() || 'បញ្ជីចូលឆ្នាំ',
            note: 'ចំណូល ៣ ផ្នែក',
            date: String(r.date || '').trim(),
            riel: rowR,
            usd: rowU,
            incomeRiel: rowR,
            incomeUsd: rowU,
            expenseRiel: 0,
            expenseUsd: 0,
            entryType: 'income'
          });
        }
      });
    } else {
      knyIncomeCount = knyDonorCount;
    }

    knyIncomeRiel = knyBelaIncR > 0 || knyBelaIncU > 0 ? knyBelaIncR : knyDayIncR;
    knyIncomeUsd = knyBelaIncR > 0 || knyBelaIncU > 0 ? knyBelaIncU : knyDayIncU;
    knyExpenseRiel = Number(knyObj.expenseRiel) || 0;
    knyExpenseUsd = Number((Number(knyObj.expenseUsd) || 0).toFixed(2));
    if (knyExpenseRiel > 0 || knyExpenseUsd > 0) {
      knyExpenseCount = 1;
      allCeremonyRecords.push({
        id: `${activeYear}::kny-exp::0`,
        ceremonyId: 'khmer_new_year',
        ceremonyLabel: 'បុណ្យចូលឆ្នាំខ្មែរ',
        ceremonyIcon: '🌴',
        ceremonyColor: '#d97706',
        groupLabel: 'ចំណាយចូលឆ្នាំ',
        name: String(knyObj.expenseNote || 'ចំណាយបុណ្យចូលឆ្នាំខ្មែរ').trim(),
        note: 'ចំណាយ',
        date: '',
        riel: knyExpenseRiel,
        usd: knyExpenseUsd,
        incomeRiel: 0,
        incomeUsd: 0,
        expenseRiel: knyExpenseRiel,
        expenseUsd: knyExpenseUsd,
        entryType: 'expense'
      });
    }
    knyGroupCount = Math.max(Object.keys(knyDays).length, 3);
    knyRecordCount = knyDonorCount > 0 ? knyDonorCount + knyExpenseCount : knyIncomeCount + knyExpenseCount;
  } else {
    knyItems.forEach((it, idx) => {
      const isExp = it.type === 'expense';
      const amtR = Number(it.amountRiel) || 0;
      const amtU = Number(it.amountUsd) || 0;
      if (isExp) {
        knyExpenseRiel += amtR;
        knyExpenseUsd = Number((knyExpenseUsd + amtU).toFixed(2));
        knyExpenseCount += 1;
      } else {
        knyIncomeRiel += amtR;
        knyIncomeUsd = Number((knyIncomeUsd + amtU).toFixed(2));
        knyIncomeCount += 1;
      }
      allCeremonyRecords.push({
        id: `${activeYear}::kny::${idx}::${it.id || ''}`,
        ceremonyId: 'khmer_new_year',
        ceremonyLabel: 'បុណ្យចូលឆ្នាំខ្មែរ',
        ceremonyIcon: '🌴',
        ceremonyColor: '#d97706',
        groupLabel: String(it.category || 'បុណ្យចូលឆ្នាំ'),
        name: String(it.description || '').trim() || '—',
        note: isExp ? 'ចំណាយ' : 'ចំណូល',
        date: String(it.date || '').trim(),
        riel: amtR,
        usd: amtU,
        incomeRiel: isExp ? 0 : amtR,
        incomeUsd: isExp ? 0 : amtU,
        expenseRiel: isExp ? amtR : 0,
        expenseUsd: isExp ? amtU : 0,
        entryType: isExp ? 'expense' : 'income'
      });
    });
    knyRecordCount = knyItems.length;
  }
  const knyBalanceRiel = knyIncomeRiel - knyExpenseRiel;
  const knyBalanceUsd = Number((knyIncomeUsd - knyExpenseUsd).toFixed(2));

  // 3d. Cheng Meng
  const cmItems = cer.cheng_meng?.items || [];
  let cmIncomeRiel = 0;
  let cmIncomeUsd = 0;
  let cmIncomeCount = 0;
  let cmExpenseRiel = 0;
  let cmExpenseUsd = 0;
  let cmExpenseCount = 0;
  cmItems.forEach((it, idx) => {
    const isExp = it.type === 'expense';
    const amtR = Number(it.amountRiel) || 0;
    const amtU = Number(it.amountUsd) || 0;
    if (isExp) {
      cmExpenseRiel += amtR;
      cmExpenseUsd = Number((cmExpenseUsd + amtU).toFixed(2));
      cmExpenseCount += 1;
    } else {
      cmIncomeRiel += amtR;
      cmIncomeUsd = Number((cmIncomeUsd + amtU).toFixed(2));
      cmIncomeCount += 1;
    }
    allCeremonyRecords.push({
      id: `${activeYear}::cm::${idx}::${it.id || ''}`,
      ceremonyId: 'cheng_meng',
      ceremonyLabel: 'បុណ្យឆេងម៉េង',
      ceremonyIcon: '🕯️',
      ceremonyColor: '#be123c',
      groupLabel: String(it.date || 'រដូវឆេងម៉េង'),
      name: String(it.description || it.donorOrPayee || '').trim() || '—',
      note: String(it.donorOrPayee || '').trim(),
      date: String(it.date || '').trim(),
      riel: amtR,
      usd: amtU,
      incomeRiel: isExp ? 0 : amtR,
      incomeUsd: isExp ? 0 : amtU,
      expenseRiel: isExp ? amtR : 0,
      expenseUsd: isExp ? amtU : 0,
      entryType: isExp ? 'expense' : 'income'
    });
  });
  const cmBalanceRiel = cmIncomeRiel - cmExpenseRiel;
  const cmBalanceUsd = Number((cmIncomeUsd - cmExpenseUsd).toFixed(2));

  const enabledBuiltinIds = new Set(getEnabledBuiltinCeremonyIds(cer));
  const builtinSummaryRows = [
    {
      id: 'pchum_ben',
      label: 'បុណ្យភ្ជុំបិណ្ឌ (១៥ វេន)',
      shortLabel: 'ភ្ជុំបិណ្ឌ',
      icon: '🌾',
      color: '#5b52d6',
      incomeRiel: pbIncomeRiel,
      incomeUsd: pbIncomeUsd,
      incomeCount: pbDonorCount,
      expenseRiel: pbExpenseRiel,
      expenseUsd: pbExpenseUsd,
      expenseCount: pbExpenseCount,
      balanceRiel: pbBalanceRiel,
      balanceUsd: pbBalanceUsd,
      isDeficit: pbBalanceRiel < 0 || (pbBalanceRiel === 0 && pbBalanceUsd < 0),
      totalRiel: pbIncomeRiel,
      totalUsd: pbIncomeUsd,
      recordCount: pbDonorCount + (cer.pchum_ben?.expenses?.length || 0),
      groupCount: Object.keys(pbShifts).length,
      metaText: `${toKhmerDigits(pbDonorCount)} សប្បុរសជន`
    },
    {
      id: 'kathin',
      label: 'បុណ្យកឋិនទាន',
      shortLabel: 'កឋិនទាន',
      icon: '☸️',
      color: '#0f766e',
      incomeRiel: ktIncomeRiel,
      incomeUsd: ktIncomeUsd,
      incomeCount: ktDonorCount,
      expenseRiel: ktExpenseRiel,
      expenseUsd: ktExpenseUsd,
      expenseCount: ktExpenseCount,
      balanceRiel: ktBalanceRiel,
      balanceUsd: ktBalanceUsd,
      isDeficit: ktBalanceRiel < 0 || (ktBalanceRiel === 0 && ktBalanceUsd < 0),
      totalRiel: ktIncomeRiel,
      totalUsd: ktIncomeUsd,
      recordCount: ktDonorCount + (cer.kathin?.expenses?.length || 0),
      groupCount: Object.keys(ktGroups).length,
      metaText: `${toKhmerDigits(ktDonorCount)} សប្បុរសជន`
    },
    {
      id: 'khmer_new_year',
      label: 'បុណ្យចូលឆ្នាំខ្មែរ',
      shortLabel: 'ចូលឆ្នាំខ្មែរ',
      icon: '🌴',
      color: '#d97706',
      incomeRiel: knyIncomeRiel,
      incomeUsd: knyIncomeUsd,
      incomeCount: knyIncomeCount,
      expenseRiel: knyExpenseRiel,
      expenseUsd: knyExpenseUsd,
      expenseCount: knyExpenseCount,
      balanceRiel: knyBalanceRiel,
      balanceUsd: knyBalanceUsd,
      isDeficit: knyBalanceRiel < 0 || (knyBalanceRiel === 0 && knyBalanceUsd < 0),
      totalRiel: knyIncomeRiel,
      totalUsd: knyIncomeUsd,
      recordCount: knyRecordCount,
      groupCount: knyGroupCount,
      metaText:
        knyDonorCount > 0
          ? `${toKhmerDigits(knyDonorCount)} សប្បុរសជន`
          : `${toKhmerDigits(knyGroupCount)} ថ្ងៃ`
    },
    {
      id: 'cheng_meng',
      label: 'បុណ្យឆេងម៉េង',
      shortLabel: 'ឆេងម៉េង',
      icon: '🕯️',
      color: '#be123c',
      incomeRiel: cmIncomeRiel,
      incomeUsd: cmIncomeUsd,
      incomeCount: cmIncomeCount,
      expenseRiel: cmExpenseRiel,
      expenseUsd: cmExpenseUsd,
      expenseCount: cmExpenseCount,
      balanceRiel: cmBalanceRiel,
      balanceUsd: cmBalanceUsd,
      isDeficit: cmBalanceRiel < 0 || (cmBalanceRiel === 0 && cmBalanceUsd < 0),
      totalRiel: cmIncomeRiel,
      totalUsd: cmIncomeUsd,
      recordCount: cmItems.length,
      groupCount: 1,
      metaText: `${toKhmerDigits(cmItems.length)} ខ្ទង់`
    }
  ];

  const summaryRows = builtinSummaryRows.filter(
    (row) =>
      enabledBuiltinIds.has(row.id) ||
      row.recordCount > 0 ||
      row.incomeRiel > 0 ||
      row.incomeUsd > 0 ||
      row.expenseRiel > 0 ||
      row.expenseUsd > 0
  );

  // 3e. Custom user-added ceremonies (បុណ្យបន្ថែមថ្មីៗ)
  const customCeremonies = Array.isArray(cer.customList) ? cer.customList : [];
  customCeremonies.forEach((cc, cIdx) => {
    if (!cc || !cc.id) return;
    const ccItems = Array.isArray(cc.items) ? cc.items : [];
    let ccIncomeRiel = 0;
    let ccIncomeUsd = 0;
    let ccIncomeCount = 0;
    let ccExpenseRiel = 0;
    let ccExpenseUsd = 0;
    let ccExpenseCount = 0;
    const ccLabel = cc.name || cc.shortTitle || `ពិធីបុណ្យ ${toKhmerDigits(cIdx + 1)}`;
    const ccShort = cc.shortTitle || ccLabel;
    const ccIcon = cc.icon || '🪷';
    const ccColor = cc.color || '#0d9488';

    ccItems.forEach((it, idx) => {
      const isExp = it.type === 'expense';
      const amtR = Number(it.amountRiel) || 0;
      const amtU = Number(it.amountUsd) || 0;
      if (isExp) {
        ccExpenseRiel += amtR;
        ccExpenseUsd = Number((ccExpenseUsd + amtU).toFixed(2));
        ccExpenseCount += 1;
      } else {
        ccIncomeRiel += amtR;
        ccIncomeUsd = Number((ccIncomeUsd + amtU).toFixed(2));
        ccIncomeCount += 1;
      }
      allCeremonyRecords.push({
        id: `${activeYear}::${cc.id}::${idx}::${it.id || ''}`,
        ceremonyId: cc.id,
        ceremonyLabel: ccLabel,
        ceremonyIcon: ccIcon,
        ceremonyColor: ccColor,
        groupLabel: String(it.date || ccShort),
        name: String(it.description || it.donorOrPayee || '').trim() || '—',
        note: String(it.donorOrPayee || '').trim(),
        date: String(it.date || '').trim(),
        riel: amtR,
        usd: amtU,
        incomeRiel: isExp ? 0 : amtR,
        incomeUsd: isExp ? 0 : amtU,
        expenseRiel: isExp ? amtR : 0,
        expenseUsd: isExp ? amtU : 0,
        entryType: isExp ? 'expense' : 'income'
      });
    });

    const ccBalanceRiel = ccIncomeRiel - ccExpenseRiel;
    const ccBalanceUsd = Number((ccIncomeUsd - ccExpenseUsd).toFixed(2));

    summaryRows.push({
      id: cc.id,
      label: ccLabel,
      shortLabel: ccShort,
      icon: ccIcon,
      color: ccColor,
      incomeRiel: ccIncomeRiel,
      incomeUsd: ccIncomeUsd,
      incomeCount: ccIncomeCount,
      expenseRiel: ccExpenseRiel,
      expenseUsd: ccExpenseUsd,
      expenseCount: ccExpenseCount,
      balanceRiel: ccBalanceRiel,
      balanceUsd: ccBalanceUsd,
      isDeficit: ccBalanceRiel < 0 || (ccBalanceRiel === 0 && ccBalanceUsd < 0),
      totalRiel: ccIncomeRiel,
      totalUsd: ccIncomeUsd,
      recordCount: ccItems.length,
      groupCount: 1,
      metaText: `${toKhmerDigits(ccItems.length)} ខ្ទង់`
    });
  });

  const ceremoniesGrandIncomeRiel = summaryRows.reduce((s, c) => s + c.incomeRiel, 0);
  const ceremoniesGrandIncomeUsd = Number(
    summaryRows.reduce((s, c) => s + c.incomeUsd, 0).toFixed(2)
  );
  const ceremoniesGrandIncomeCount = summaryRows.reduce((s, c) => s + c.incomeCount, 0);
  const ceremoniesGrandExpenseRiel = summaryRows.reduce((s, c) => s + c.expenseRiel, 0);
  const ceremoniesGrandExpenseUsd = Number(
    summaryRows.reduce((s, c) => s + c.expenseUsd, 0).toFixed(2)
  );
  const ceremoniesGrandExpenseCount = summaryRows.reduce((s, c) => s + c.expenseCount, 0);
  const ceremoniesGrandBalanceRiel = ceremoniesGrandIncomeRiel - ceremoniesGrandExpenseRiel;
  const ceremoniesGrandBalanceUsd = Number(
    (ceremoniesGrandIncomeUsd - ceremoniesGrandExpenseUsd).toFixed(2)
  );
  const ceremoniesGrandIsDeficit =
    ceremoniesGrandBalanceRiel < 0 ||
    (ceremoniesGrandBalanceRiel === 0 && ceremoniesGrandBalanceUsd < 0);

  // =========================================================================
  // 4. ADMINISTRATIVE LETTERS REGISTRY (លិខិតរដ្ឋបាល — strictly isolated)
  // =========================================================================
  const rawAdmin = activeBundle.adminLetters || {};
  const rawAdminRecords = Array.isArray(rawAdmin.records) ? rawAdmin.records : [];
  const adminRecords = rawAdminRecords.map((rec, idx) => {
    const meta =
      ADMIN_LETTER_TYPES.find((t) => t.id === rec.letterType) || ADMIN_LETTER_TYPES[0];
    return {
      id: rec.id || `adm-${activeYear}-${idx}`,
      letterType: meta.id,
      typeLabel: meta.label,
      typeShortLabel: meta.shortLabel,
      typeIcon: meta.icon,
      typeColor: meta.color,
      docNo: String(rec.docNo || '').trim(),
      date: String(rec.date || '').trim(),
      personName: String(rec.personName || '').trim() || '—',
      subject: String(rec.subject || '').trim() || meta.label,
      note: String(rec.note || '').trim(),
      snapshot: rec.snapshot || null,
      createdAt: rec.createdAt || ''
    };
  });

  const adminByType = ADMIN_LETTER_TYPES.map((meta) => {
    const matches = adminRecords.filter((r) => r.letterType === meta.id);
    return {
      ...meta,
      count: matches.length,
      latestDate: matches[0]?.date || '',
      latestPerson: matches[0]?.personName || ''
    };
  });

  return {
    activeYear,
    activeYearKh,
    yearsCount: yearsOrder.length,
    periodMode,
    effectiveMonthKey,
    periodLabel,
    availableMonths,
    semester1Months,
    semester2Months,
    semester1Count,
    semester2Count,
    targetMonthCount: targetMonths.length,
    finance: {
      openingRiel,
      openingUsd: Number(openingUsd.toFixed(2)),
      totalIncomeRiel,
      totalIncomeUsd,
      incomeEntryCount,
      totalExpenseRiel,
      totalExpenseUsd,
      expenseEntryCount,
      netPeriodRiel,
      netPeriodUsd,
      endingBalanceRiel,
      endingBalanceUsd,
      isDeficit,
      monthlyBreakdown: targetMonths,
      detailedEntries
    },
    ceremonies: {
      summaryRows,
      grandIncomeRiel: ceremoniesGrandIncomeRiel,
      grandIncomeUsd: ceremoniesGrandIncomeUsd,
      grandIncomeCount: ceremoniesGrandIncomeCount,
      grandExpenseRiel: ceremoniesGrandExpenseRiel,
      grandExpenseUsd: ceremoniesGrandExpenseUsd,
      grandExpenseCount: ceremoniesGrandExpenseCount,
      grandBalanceRiel: ceremoniesGrandBalanceRiel,
      grandBalanceUsd: ceremoniesGrandBalanceUsd,
      grandIsDeficit: ceremoniesGrandIsDeficit,
      grandRiel: ceremoniesGrandIncomeRiel,
      grandUsd: ceremoniesGrandIncomeUsd,
      totalRecordsCount: allCeremonyRecords.length,
      allRecords: allCeremonyRecords
    },
    adminLetters: {
      totalCount: adminRecords.length,
      byType: adminByType,
      records: adminRecords
    },
    personsAndCategories: {
      expenseCategories,
      persons,
      totalPersonCount: persons.length,
      totalPersonEntries,
      totalPersonRiel,
      totalPersonUsd
    }
  };
}

export { buildAnnualRowsFromMonths };
