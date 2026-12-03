import { getTodayDDMMYYYY } from './khmerCalendar.js';

/**
 * Offline Smart Khmer Quick-Note Parser
 * Converts messy shorthand notes, spoken Khmer number phrases, or multi-line Telegram messages
 * into structured Pagoda Income/Expense accounting rows in < 1ms (100% offline).
 */

const KHMER_TO_ASCII = {
  '០': '0',
  '១': '1',
  '២': '2',
  '៣': '3',
  '៤': '4',
  '៥': '5',
  '៦': '6',
  '៧': '7',
  '៨': '8',
  '៩': '9'
};

export function toAsciiDigits(str = '') {
  return String(str).replace(/[០-៩]/g, (ch) => KHMER_TO_ASCII[ch] || ch);
}

// Known Wat Khemavan staff / monks (longest alias first for accurate matching)
const KNOWN_PERSONS = [
  { canonical: 'ព្រះអង្គសុខណូវ', aliases: ['ព្រះអង្គសុខណូវ', 'អ៊ីន សុខណូវ', 'អង្គសុខណូវ', 'សុខណូវ'] },
  { canonical: 'លោកគ្រូវ៉ាន', aliases: ['លោកគ្រូវ៉ាន', 'គ្រូវ៉ាន', 'វ៉ាន'] },
  { canonical: 'លោកគ្រូធំ', aliases: ['លោកគ្រូធំ', 'គ្រូធំ'] },
  { canonical: 'ព្រះអង្គឃ្លី', aliases: ['ព្រះអង្គឃ្លី', 'អង្គឃ្លី'] },
  { canonical: 'អង្គកូវ', aliases: ['ព្រះអង្គកូវ', 'អង្គកូវ'] },
  { canonical: 'តាថុន', aliases: ['តាថុន', 'ពូថុន', 'តាខុន'] },
  { canonical: 'ផានិត', aliases: ['ព្រះអង្គ ផានិត', 'ភិក្ខុផានិត', 'អង្គផានិត', 'ផានិត'] },
  { canonical: 'វត្ត', aliases: ['វត្ត'] }
];

export const DEFAULT_RESPONSIBLE_PERSONS = [
  'លោកគ្រូវ៉ាន',
  'តាថុន',
  'ព្រះអង្គសុខណូវ',
  'អង្គកូវ',
  'លោកគ្រូធំ',
  'ផានិត',
  'ព្រះអង្គឃ្លី',
  'វត្ត'
];

// Real Wat Khemavan domain defaults verified from 2025-2026 accounting ledger
const CATEGORY_PERSON_PRIORS = [
  {
    person: 'អង្គកូវ',
    keywords: ['ខ្សែភ្លើង', 'ខ្សែរភ្លើង', 'ដុយ', 'មិចសើ', 'ឆៃយ៉ាំ', 'សំបុត្របុណ្យកឋិន', 'កឋិន']
  },
  {
    person: 'ព្រះអង្គសុខណូវ',
    keywords: ['តភ្លើង', 'សម្ភារៈភ្លើង', 'អគ្គិសនី', 'មេក្រូ', 'បាស', 'ស្មាច់', 'ស្លាច់', 'បង្គន់', 'ផ្តិតរូប', 'កញ្ចក់']
  },
  {
    person: 'លោកគ្រូវ៉ាន',
    keywords: ['បុណ្យសព', 'សោ', 'សោរ', 'អនាម័យ', 'អុស', 'អាសនៈ']
  },
  {
    person: 'តាថុន',
    keywords: ['តទឹក', 'រ៉ឺម៉ក', 'រម៉ក', 'កាត់ស្មៅ', 'ថ្នាំស្មៅ', 'កណ្តៀរ', 'ខ្សាច់', 'ស្មៅ']
  },
  {
    person: 'លោកគ្រូធំ',
    keywords: ['ត្រាំឈើ', 'ផ្សារដែក', 'តង់', 'កាត់ដើមឈើ', 'តោក', 'ក្បាក់']
  },
  {
    person: 'ផានិត',
    keywords: ['ក្រដាស', 'ព្រីន', 'ការិយាល័យ', 'កាមេរ៉ា', 'ទឹកថ្នាំ']
  }
];

const GENERIC_STOP_WORDS = [
  'ចំណាយ',
  'ទិញ',
  'សម្ភារៈ',
  'ជួសជុល',
  'ជួល',
  'ធ្វើ',
  'ប្រាក់',
  'ថ្លៃ',
  'ចូល',
  'បង់'
];

export function canonicalizePersonName(raw = '') {
  const clean = String(raw || '').trim();
  if (!clean) return '';
  for (const p of KNOWN_PERSONS) {
    if (p.canonical === clean || p.aliases.includes(clean)) {
      return p.canonical;
    }
  }
  return clean;
}

export function splitDescriptionAndPerson(rawDesc = '') {
  const clean = String(rawDesc || '').trim();
  const match = clean.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (!match) return { baseDesc: clean, person: '' };
  const baseDesc = match[1].trim();
  const rawPerson = match[2].trim();
  // Avoid mistaking payment status, shop names, quantities, or dimensions like "(1.22MX2.22M)" / "(5ដប)" for a person
  if (
    /(?:ទូទាត់|រួច|រោងពុម្ព|ហាង|ក្រុមហ៊ុន|ផ្សារ|ម៉ាត|ដប|ពណ៌|ឈុត|សន្លឹក|ក្បាល|កេស|ឡាន|គ្រាប់|ម៉ែត្រ|គីឡូ)/.test(
      rawPerson
    ) ||
    /[0-9០-៩a-zA-Z*×xX./\\]/.test(rawPerson)
  ) {
    return { baseDesc: clean, person: '' };
  }
  return { baseDesc, person: canonicalizePersonName(rawPerson) };
}

export function formatDescriptionWithPerson(baseDesc = '', person = '') {
  const cleanDesc = String(baseDesc || '').trim();
  const cleanPerson = String(person || '').trim();
  if (!cleanPerson) return cleanDesc;
  if (!cleanDesc) return `(${cleanPerson})`;
  // Strip any existing trailing (person) to prevent doubling
  const { baseDesc: stripped } = splitDescriptionAndPerson(cleanDesc);
  const core = stripped || cleanDesc;
  return `${core}(${cleanPerson})`;
}

/**
 * Scan all months in active year's ledger to learn real responsible-person frequency & history
 */
export function buildHistoricalPersonIndex(monthsData = {}) {
  const freq = {};
  const entries = [];

  Object.values(monthsData || {}).forEach((monthObj) => {
    (monthObj?.entries || []).forEach((e) => {
      const { baseDesc, person } = splitDescriptionAndPerson(e?.description || '');
      if (!person) return;
      freq[person] = (freq[person] || 0) + 1;
      if (baseDesc) {
        entries.push({ desc: baseDesc.toLowerCase(), person });
      }
    });
  });

  const sortedHistoryPersons = Object.keys(freq).sort((a, b) => freq[b] - freq[a]);
  const allPersons = Array.from(new Set([...sortedHistoryPersons, ...DEFAULT_RESPONSIBLE_PERSONS]));
  return { allPersons, freq, entries };
}

function extractMatchTokens(desc = '') {
  let clean = String(desc || '')
    .toLowerCase()
    .replace(/\u200b/g, '')
    .replace(/[().,:;+\-\d០-៩]/g, ' ');
  GENERIC_STOP_WORDS.forEach((sw) => {
    clean = clean.replace(new RegExp(sw, 'g'), ' ');
  });
  return clean
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

/**
 * Recommend the most frequent responsible person for a given expense category,
 * combining LIVE historical pagoda ledger frequency + verified Wat Khemavan priors.
 */
export function recommendResponsiblePerson({ description = '', type = 'expense', historyIndex = null }) {
  if (type === 'income') {
    return { person: '', isRecommended: false };
  }
  const clean = String(description || '').trim();
  if (!clean || /(?:បង់(?:ថ្លៃ)?(?:ទឹក)?(?:ថ្លៃ)?ភ្លើង|ភ្លើងប្រចាំខែ)/.test(clean)) {
    return { person: '', isRecommended: false };
  }

  const lower = clean.toLowerCase();
  const scores = {};

  // 1. Verified domain priors (specific keywords get strong weight)
  CATEGORY_PERSON_PRIORS.forEach((rule) => {
    rule.keywords.forEach((kw) => {
      if (lower.includes(kw)) {
        // Longer specific keyword (e.g. "ខ្សែភ្លើង" vs "ភ្លើង") scores higher
        scores[rule.person] = (scores[rule.person] || 0) + 6 + kw.length;
      }
    });
  });

  // 2. Live frequency votes from the pagoda's real historical ledger entries
  if (historyIndex && Array.isArray(historyIndex.entries)) {
    const tokens = extractMatchTokens(clean);
    if (tokens.length > 0) {
      historyIndex.entries.forEach((hist) => {
        let hitWeight = 0;
        tokens.forEach((tk) => {
          if (hist.desc.includes(tk)) {
            hitWeight += tk.length >= 4 ? 3 : 1.5;
          }
        });
        if (hitWeight > 0) {
          scores[hist.person] = (scores[hist.person] || 0) + hitWeight;
        }
      });
    }
  }

  let bestPerson = '';
  let bestScore = 0;
  Object.entries(scores).forEach(([person, sc]) => {
    if (sc > bestScore) {
      bestScore = sc;
      bestPerson = person;
    }
  });

  if (bestPerson && bestScore >= 3) {
    return { person: bestPerson, isRecommended: true };
  }
  return { person: '', isRecommended: false };
}

/**
 * Enrich a parsed Quick Capture item with clean description + explicit or auto-recommended person
 */
export function enrichQuickCaptureItem(item, historyIndex = null) {
  const { baseDesc, person: extractedFromDesc } = splitDescriptionAndPerson(item?.description || '');
  const explicitPerson = canonicalizePersonName(item?.person || extractedFromDesc || '');

  if (explicitPerson) {
    return {
      ...item,
      description: baseDesc || item.description,
      person: explicitPerson,
      personAutoRecommended: false
    };
  }

  const rec = recommendResponsiblePerson({
    description: baseDesc || item.description,
    type: item.type,
    historyIndex
  });

  return {
    ...item,
    description: baseDesc || item.description,
    person: rec.person,
    personAutoRecommended: rec.isRecommended
  };
}

/**
 * Check if a candidate preview item duplicates an entry already saved in the active month
 */
export function isDuplicateOfExistingEntry(item, existingEntries = []) {
  const riel = Math.round(Number(item?.riel) || 0);
  const usd = Number((Number(item?.usd) || 0).toFixed(2));
  if (riel === 0 && usd === 0) return false;

  const normalizeKey = (str) =>
    splitDescriptionAndPerson(str || '')
      .baseDesc.toLowerCase()
      .replace(/[\u200b\s().,:;]+/g, '');

  const candKey = normalizeKey(item?.description || '');
  if (!candKey) return false;

  return (existingEntries || []).some((entry) => {
    const entryRiel = Math.round(
      Number(item.type === 'income' ? entry.incomeRiel : entry.expenseRiel) || 0
    );
    const entryUsd = Number(
      (Number(item.type === 'income' ? entry.incomeUsd : entry.expenseUsd) || 0).toFixed(2)
    );
    if (entryRiel !== riel || entryUsd !== usd) return false;
    const existingKey = normalizeKey(entry.description || '');
    return existingKey && (existingKey === candKey || existingKey.includes(candKey) || candKey.includes(existingKey));
  });
}

/**
 * Normalize Khmer donor name for reliable duplicate matching across multi-person scans
 * (strips zero-width spaces, extra spaces, dots, parentheses, dashes, and NBSP).
 */
export function normalizeKhmerDuplicateName(raw = '') {
  return String(raw || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200b\u200c\u200d\u00a0\s().,:;'"\-–—។៕]+/g, '')
    .trim();
}

export function extractDonorMoneyTotals(donor = {}) {
  const riel = Math.round(
    (Number(donor.amountRiel) || 0) +
      (Number(donor.cashRiel) || 0) +
      (Number(donor.qrRiel) || 0) +
      (Number(donor.riel) || 0)
  );
  const usd = Number(
    (
      (Number(donor.amountUsd) || 0) +
      (Number(donor.cashUsd) || 0) +
      (Number(donor.qrUsd) || 0) +
      (Number(donor.usd) || 0)
    ).toFixed(2)
  );
  return { riel, usd };
}

/**
 * Detect whether a scanned/preview donor duplicates:
 *  1) an existing donor already saved in the ceremony (including teammates' Cloud synced entries), OR
 *  2) an earlier donor card inside the same scan batch.
 * Returns null OR { level: 'exact' | 'name_only', source: 'existing' | 'batch', rowNumber, bucketLabel, matchedRiel, matchedUsd }
 */
export function checkDonorDuplicateStatus(candidate = {}, existingDonors = [], batchBefore = []) {
  const candKey = normalizeKhmerDuplicateName(candidate.name || '');
  if (!candKey || candKey.length < 2) return null;
  const candMoney = extractDonorMoneyTotals(candidate);

  let nameOnlyMatch = null;

  // 1. Check against existing saved donors first
  for (let i = 0; i < existingDonors.length; i += 1) {
    const ex = existingDonors[i];
    if (!ex) continue;
    const exKey = normalizeKhmerDuplicateName(ex.name || '');
    if (!exKey || exKey !== candKey) continue;

    const exMoney = extractDonorMoneyTotals(ex);
    const sameMoney = exMoney.riel === candMoney.riel && exMoney.usd === candMoney.usd;
    const rowNumber = Number(ex.rowNumber) || i + 1;
    const bucketLabel = ex.bucketLabel || '';

    if (sameMoney) {
      return {
        level: 'exact',
        source: 'existing',
        rowNumber,
        bucketLabel,
        matchedName: ex.name || '',
        matchedRiel: exMoney.riel,
        matchedUsd: exMoney.usd
      };
    }
    if (!nameOnlyMatch) {
      nameOnlyMatch = {
        level: 'name_only',
        source: 'existing',
        rowNumber,
        bucketLabel,
        matchedName: ex.name || '',
        matchedRiel: exMoney.riel,
        matchedUsd: exMoney.usd
      };
    }
  }

  // 2. Check against earlier items in the same scan batch
  for (let i = 0; i < batchBefore.length; i += 1) {
    const prev = batchBefore[i];
    if (!prev) continue;
    const prevKey = normalizeKhmerDuplicateName(prev.name || '');
    if (!prevKey || prevKey !== candKey) continue;

    const prevMoney = extractDonorMoneyTotals(prev);
    const sameMoney = prevMoney.riel === candMoney.riel && prevMoney.usd === candMoney.usd;
    if (sameMoney) {
      return {
        level: 'exact',
        source: 'batch',
        rowNumber: i + 1,
        bucketLabel: '',
        matchedName: prev.name || '',
        matchedRiel: prevMoney.riel,
        matchedUsd: prevMoney.usd
      };
    }
    if (!nameOnlyMatch) {
      nameOnlyMatch = {
        level: 'name_only',
        source: 'batch',
        rowNumber: i + 1,
        bucketLabel: '',
        matchedName: prev.name || '',
        matchedRiel: prevMoney.riel,
        matchedUsd: prevMoney.usd
      };
    }
  }

  return nameOnlyMatch;
}

/**
 * Find all donor IDs that have an exact duplicate (same normalized name AND same Riel/USD amount)
 * inside a single A4 ceremony donor table so duplicate rows highlight red on screen immediately.
 */
export function findDuplicateDonorIdsInList(donorsList = []) {
  const groups = new Map();
  (donorsList || []).forEach((d) => {
    if (!d || d.id === undefined || d.id === null) return;
    const keyName = normalizeKhmerDuplicateName(d.name || '');
    if (!keyName || keyName.length < 2) return;
    const { riel, usd } = extractDonorMoneyTotals(d);
    const sig = `${keyName}::${riel}::${usd}`;
    if (!groups.has(sig)) groups.set(sig, []);
    groups.get(sig).push(d.id);
  });

  const dupIds = new Set();
  groups.forEach((ids) => {
    if (ids.length >= 2) {
      ids.forEach((id) => dupIds.add(id));
    }
  });
  return dupIds;
}

/**
 * Check if a scanned budget receipt duplicates either an existing entry in the month OR an earlier
 * card inside the current scan batch.
 */
export function checkReceiptDuplicateStatus(item, existingEntries = [], batchBefore = []) {
  if (isDuplicateOfExistingEntry(item, existingEntries)) {
    return { level: 'exact', source: 'existing' };
  }
  const riel = Math.round(Number(item?.riel) || 0);
  const usd = Number((Number(item?.usd) || 0).toFixed(2));
  if (riel === 0 && usd === 0) return null;

  const normalizeKey = (str) =>
    splitDescriptionAndPerson(str || '')
      .baseDesc.toLowerCase()
      .replace(/[\u200b\s().,:;]+/g, '');
  const candKey = normalizeKey(item?.description || '');
  if (!candKey) return null;

  for (let i = 0; i < batchBefore.length; i += 1) {
    const prev = batchBefore[i];
    if (!prev || prev.type !== item.type) continue;
    const pRiel = Math.round(Number(prev.riel) || 0);
    const pUsd = Number((Number(prev.usd) || 0).toFixed(2));
    if (pRiel !== riel || pUsd !== usd) continue;
    const prevKey = normalizeKey(prev.description || '');
    if (prevKey && (prevKey === candKey || prevKey.includes(candKey) || candKey.includes(prevKey))) {
      return { level: 'exact', source: 'batch', rowNumber: i + 1 };
    }
  }
  return null;
}

// Spoken Khmer number words -> multiplier value
const KHMER_UNIT_WORDS = [
  { word: 'លាន', value: 1000000 },
  { word: 'សែន', value: 100000 },
  { word: 'ម៉ឺន', value: 10000 },
  { word: 'ពាន់', value: 1000 },
  { word: 'ពាក់', value: 1000 }, // common Khmer typo/speech variant for ពាន់
  { word: 'រយ', value: 100 }
];

const KHMER_SMALL_WORDS = {
  សូន្យ: 0,
  មួយ: 1,
  ពីរ: 2,
  បី: 3,
  បួន: 4,
  ប្រាំមួយ: 6,
  ប្រាំពីរ: 7,
  ប្រាំបី: 8,
  ប្រាំបួន: 9,
  ប្រាំ: 5,
  ដប់: 10,
  ម្ភៃ: 20,
  សាមសិប: 30,
  សែសិប: 40,
  ហាសិប: 50,
  ហុកសិប: 60,
  ចិតសិប: 70,
  ប៉ែតសិប: 80,
  កៅសិប: 90
};

// Nouns / quantity units that indicate a small number is a QUANTITY, NOT money
const QUANTITY_UNIT_SUFFIXES = [
  'ឡាន',
  'គ្រាប់',
  'កេស',
  'ដង',
  'កន្លែង',
  'ដើម',
  'ឈុត',
  'ដុំ',
  'គីឡូ',
  'ម៉ែត្រ',
  'សន្លឹក',
  'ក្បាល',
  'នាក់',
  'អង្គ',
  'បន្ទប់',
  'ប្រអប់',
  'ដប',
  'លីត្រ',
  'បាវ',
  'បន្ទះ'
];

// Material nouns that imply "ទិញ..." when written without an explicit verb
const IMPLICIT_BUY_PREFIXES = [
  'ខ្សាច់',
  'ខ្បាច់', // common typo for ខ្សាច់
  'សម្ភារៈ',
  'ខ្សែភ្លើង',
  'ខ្សែរភ្លើង',
  'សោរ',
  'ថ្នាំ',
  'ក្រដាស',
  'ទឹកថ្នាំ',
  'កម្រាល',
  'តង់',
  'ឈើ',
  'ស៊ីម៉ង់ត៍',
  'ដែក',
  'អុស',
  'ឥដ្ឋ',
  'គ្រឿង',
  'សំបុត្រ',
  'ម៉ាស៊ីន'
];

const KHMER_SMALL_WORD_PATTERN = Object.keys(KHMER_SMALL_WORDS)
  .sort((a, b) => b.length - a.length)
  .join('|');

const KNOWN_PERSON_ALIASES_PATTERN = KNOWN_PERSONS.flatMap((p) => p.aliases)
  .sort((a, b) => b.length - a.length)
  .map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  .join('|');

const QUANTITY_UNIT_PATTERN = QUANTITY_UNIT_SUFFIXES.join('|');
const LATIN_SPEC_UNIT_RE = /^(?:v|w|ml|mm|cm|kg|g|gb|mb|tb|hz|mah|px|m\b|mx)/i;

/**
 * Parse Khmer spoken multiplier phrases like:
 *  - "៣លាន៣សែន២ពាន់" -> 3302000
 *  - "3លាន 3សែន 2ពាន់" -> 3302000
 *  - "៥សែន" -> 500000
 *  - "២ម៉ឺន៥ពាន់" -> 25000
 *  - "បីលានប្រាំសែន" -> 3500000
 */
function extractSpokenKhmerAmount(text, { stripPricePrefixes = true } = {}) {
  const ascii = toAsciiDigits(text);
  const spokenToken = `(?:\\d+(?:\\.\\d+)?|${KHMER_SMALL_WORD_PATTERN})`;
  const prefixPart = stripPricePrefixes
    ? '(?:(?:អស់|ប្រាក់|ប្រាប់|តម្លៃ|ចំនួន|បច្ច័យ)\\s*)?'
    : '';
  const seqRegex = new RegExp(
    `${prefixPart}(?:${spokenToken}\\s*(?:លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ)\\s*)+(?:\\d{1,3}(?!\\s*(?:${QUANTITY_UNIT_PATTERN}|លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ)))?(?:\\s*(?:រៀល|៛))?`,
    'g'
  );
  const partRegex = new RegExp(
    `(${spokenToken})\\s*(លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ)`,
    'g'
  );

  let bestMatch = null;
  let bestVal = 0;
  let bestStart = -1;
  let bestEnd = -1;

  let m;
  while ((m = seqRegex.exec(ascii)) !== null) {
    const trimmedChunk = m[0].trimEnd();
    partRegex.lastIndex = 0;
    let total = 0;
    let pm;
    while ((pm = partRegex.exec(trimmedChunk)) !== null) {
      const rawToken = pm[1];
      const n = Object.prototype.hasOwnProperty.call(KHMER_SMALL_WORDS, rawToken)
        ? KHMER_SMALL_WORDS[rawToken]
        : Number(rawToken);
      const unitObj = KHMER_UNIT_WORDS.find((u) => u.word === pm[2]);
      if (Number.isFinite(n) && unitObj) {
        total += n * unitObj.value;
      }
    }
    if (total > bestVal) {
      bestVal = Math.round(total);
      bestMatch = trimmedChunk;
      bestStart = m.index;
      bestEnd = m.index + trimmedChunk.length;
    }
  }

  return { amount: bestVal, matchedText: bestMatch, start: bestStart, end: bestEnd };
}

/**
 * Extract USD amounts like "$20", "20$", "$1,500", "20 ដុល្លារ", "២០ដុល្លា"
 */
function extractUsdAmount(text, { stripPricePrefixes = true } = {}) {
  const ascii = toAsciiDigits(text);
  const patterns = stripPricePrefixes
    ? [
        /(?:(?:អស់|តម្លៃ|ប្រាក់|ប្រាប់|ចំនួន|បច្ច័យ)\s*)?\$\s*(\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:\.\d{1,2})?)/i,
        /(?:(?:អស់|តម្លៃ|ប្រាក់|ប្រាប់|ចំនួន|បច្ច័យ)\s*)?(\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:\.\d{1,2})?)\s*(?:\$|usd(?![a-zA-Z])|ដុល្លារ|ដុល្លា)/i
      ]
    : [
        /\$\s*(\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:\.\d{1,2})?)/i,
        /(\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:\.\d{1,2})?)\s*(?:\$|usd(?![a-zA-Z])|ដុល្លារ|ដុល្លា)/i
      ];
  for (const re of patterns) {
    const m = ascii.match(re);
    if (m) {
      const val = Number(m[1].replace(/,/g, ''));
      if (Number.isFinite(val) && val > 0) {
        return {
          usd: Number(val.toFixed(2)),
          matchedText: m[0],
          start: m.index,
          end: m.index + m[0].length
        };
      }
    }
  }
  return { usd: 0, matchedText: null, start: -1, end: -1 };
}

/**
 * Extract numeric Riel amounts like "1008349", "1,008,349", "500k", "100000រៀល", "អស់ 45000"
 * Carefully skips small quantity numbers attached to item units like "2ឡាន", "4គ្រាប់", "1កេស".
 */
function extractNumericRielAmount(text, { stripPricePrefixes = true } = {}) {
  const ascii = toAsciiDigits(text);

  // 1. Shorthand "k" / "K" (e.g., 500k -> 500,000, 1.5m -> 1,500,000)
  const kRe = stripPricePrefixes
    ? /(?:(?:អស់|តម្លៃ|ប្រាក់|ប្រាប់|ចំនួន)\s*)?(\d+(?:\.\d+)?)\s*([kKmM])(?![a-zA-Z])/
    : /(\d+(?:\.\d+)?)\s*([kKmM])(?![a-zA-Z])/;
  const kMatch = ascii.match(kRe);
  if (kMatch) {
    const base = Number(kMatch[1]);
    const mult = kMatch[2].toLowerCase() === 'm' ? 1000000 : 1000;
    if (Number.isFinite(base) && base > 0) {
      return {
        riel: Math.round(base * mult),
        matchedText: kMatch[0],
        start: kMatch.index,
        end: kMatch.index + kMatch[0].length
      };
    }
  }

  // 2. Explicit currency suffix or comma-formatted or >= 3-digit numbers
  const numRegex = stripPricePrefixes
    ? /(?:(?:អស់|តម្លៃ|ប្រាក់|ប្រាប់|ចំនួន)\s*)?(\d{1,3}(?:,\d{3})+(?!\d)|\d{3,}|\d{1,2}(?=\s*(?:រៀល|៛)))(?:\s*(?:រៀល|៛))?/g
    : /(\d{1,3}(?:,\d{3})+(?!\d)|\d{3,}|\d{1,2}(?=\s*(?:រៀល|៛)))(?:\s*(?:រៀល|៛))?/g;
  const qtySuffixRe = new RegExp(`^(?:${QUANTITY_UNIT_PATTERN})`);

  let found = null;
  let m;
  while ((m = numRegex.exec(ascii)) !== null) {
    const rawNum = m[1].replace(/,/g, '');
    const numVal = Number(rawNum);
    if (!Number.isFinite(numVal) || numVal <= 0) continue;

    // Skip numbers glued to Latin measurement/spec units like "220V", "500ml", "1.22MX2.22M"
    const rawAfter = ascii.slice(m.index + m[0].length);
    if (LATIN_SPEC_UNIT_RE.test(rawAfter)) continue;

    // Check what follows right after this number in ascii
    const after = rawAfter.trimStart();
    if (qtySuffixRe.test(after)) continue;

    // Skip 4-digit years like 2025, 2026 if surrounded by ឆ្នាំ, / or -
    const before = ascii.slice(Math.max(0, m.index - 6), m.index);
    if (
      numVal >= 2020 &&
      numVal <= 2035 &&
      (before.includes('ឆ្នាំ') || before.endsWith('/') || before.endsWith('-'))
    ) {
      continue;
    }

    // Prefer the last/largest monetary number on the line (people write "item qty ... amount")
    const hasExplicitCurrency = /(?:រៀល|៛)\s*$/.test(m[0]);
    if (!found || numVal >= 100 || hasExplicitCurrency) {
      found = {
        riel: numVal,
        matchedText: m[0],
        start: m.index,
        end: m.index + m[0].length
      };
    }
  }

  return found || { riel: 0, matchedText: null, start: -1, end: -1 };
}

function removeMatchedFragment(original, matchedAscii) {
  if (!matchedAscii) return original;
  // Build a flexible regex matching either ASCII or Khmer digits for the matched fragment
  const digitMap = {
    '0': '[0០]',
    '1': '[1១]',
    '2': '[2២]',
    '3': '[3៣]',
    '4': '[4៤]',
    '5': '[5៥]',
    '6': '[6៦]',
    '7': '[7៧]',
    '8': '[8៨]',
    '9': '[9៩]'
  };
  let escaped = matchedAscii
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/[0-9]/g, (d) => digitMap[d] || d);
  if (/^[0-9]/.test(matchedAscii)) {
    escaped = `(?<![0-9០-៩])${escaped}`;
  }
  if (/[0-9]$/.test(matchedAscii)) {
    escaped = `${escaped}(?![0-9០-៩])`;
  }
  return original.replace(new RegExp(escaped, 'i'), ' ');
}

function removeMatchedSpan(original, res) {
  if (!res) return original;
  if (
    Number.isInteger(res.start) &&
    Number.isInteger(res.end) &&
    res.start >= 0 &&
    res.end > res.start &&
    res.end <= original.length
  ) {
    return `${original.slice(0, res.start)} ${original.slice(res.end)}`;
  }
  return removeMatchedFragment(original, res.matchedText);
}

function extractPersonTag(text) {
  let cleaned = text;
  for (const person of KNOWN_PERSONS) {
    for (const alias of person.aliases) {
      // Match with or without parentheses
      const re = new RegExp(`\\(\\s*${alias}\\s*\\)|${alias}`, 'g');
      if (re.test(cleaned)) {
        cleaned = cleaned.replace(re, ' ');
        return { person: person.canonical, remaining: cleaned };
      }
    }
  }
  return { person: '', remaining: cleaned };
}

function cleanDescriptionSpacing(text) {
  return text
    .replace(/\u200b/g, '')
    .replace(/[=៖:]+/g, ' ')
    .replace(/(?:^|\s)(?:អស់|ប្រាក់|ប្រាប់|តម្លៃ|ចំនួន|រៀល|ដុល្លារ|ដុល្លា|៛|\$)(?=\s|$)/g, ' ')
    .replace(/\(\s*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse a single messy Khmer note line into a clean structured accounting item
 */
export function parseSingleQuickNoteLine(rawLine, index = 0) {
  const line = String(rawLine || '').trim();
  if (!line) return null;

  // Strip leading bullet symbols (with or without space, e.g. "-លើសដ", "• ទិញខ្សាច់")
  // or numbered list prefixes ("1.", "1)", "១.", "១)") without eating standalone leading amounts like "50000 ទិញខ្សាច់"
  let working = line.replace(/^(?:[-–—•*▪❖⁃]+\s*|[0-9០-៩]{1,3}[.)]\s*)/, '').trim();
  // Common typo fix requested by user: ខ្បាច់ -> ខ្សាច់
  working = working.replace(/ខ្បាច់/g, 'ខ្សាច់');

  // 1. Extract USD first so "$20" isn't confused with Riel
  let usd = 0;
  const usdRes = extractUsdAmount(working);
  if (usdRes.usd > 0) {
    usd = usdRes.usd;
    working = removeMatchedSpan(working, usdRes);
  }

  // 2. Extract spoken Khmer Riel (e.g., ៣លាន៣សែន២ពាន់)
  let riel = 0;
  const spokenRes = extractSpokenKhmerAmount(working);
  if (spokenRes.amount > 0) {
    riel = spokenRes.amount;
    working = removeMatchedSpan(working, spokenRes);
  } else {
    // 3. Extract numeric Riel (e.g., 1008349, 500k)
    const numRes = extractNumericRielAmount(working);
    if (numRes.riel > 0) {
      riel = numRes.riel;
      working = removeMatchedSpan(working, numRes);
    }
  }

  // 4. Extract known pagoda person -> normalize to "(លោកគ្រូវ៉ាន)" etc.
  const personRes = extractPersonTag(working);
  const personTag = personRes.person;
  working = personRes.remaining;

  // 5. Clean leftover currency words & punctuation
  let desc = cleanDescriptionSpacing(working);

  // 6. Detect type & normalize standard Cambodian pagoda accounting descriptions
  let type = 'expense';
  let alreadyPaid = false;
  let note = '';

  const isFuneral = /(?:ចូលបុណ្យសព|បុណ្យសព|^សព(?:\s|$|ឧ|យាយ|តា|លោក|កុមារ))/.test(desc);
  const isElectricBill = /(?:បង់ភ្លើង|ភ្លើងប្រចាំខែ)/.test(desc);
  const isIncomeKeyword =
    /(?:ចំណូល|កសាង|បច្ច័យ|ទឹក\s*\+\s*ភ្លើង|ទឹកភ្លើង|ចាប់ស្លាក|វេន|បុណ្យចូលឆ្នាំ|ឆេងម៉េង|កឋិន|ភ្ជុំ)/.test(
      desc
    ) && !/(?:ចំណាយ|ទិញ|ជួសជុល|សម្ភារៈ|បង់ភ្លើង|បុណ្យសព)/.test(desc);

  if (isFuneral) {
    type = 'expense';
    // Normalize shorthand "សពឧស មុយ" -> "ចូលបុណ្យសព ឧ.ស មុយ"
    desc = desc
      .replace(/^ចំណាយ\s*/, '')
      .replace(/^ចូលបុណ្យសព\s*/, '')
      .replace(/^បុណ្យសព\s*/, '')
      .replace(/^សព\s*/, '')
      .replace(/^ឧស(?=\s|$)/, 'ឧ.ស')
      .replace(/^ឧសិ(?=\s|$)/, 'ឧ.សិ')
      .trim();
    desc = desc ? `ចូលបុណ្យសព ${desc}` : 'ចូលបុណ្យសព';
    if (riel === 0 && usd === 0) {
      riel = 100000;
    }
  } else if (isElectricBill) {
    type = 'expense';
    if (!desc.includes('ទឹក')) {
      desc = 'ចំណាយបង់ភ្លើងប្រចាំខែ';
    } else if (!desc.startsWith('ចំណាយ')) {
      desc = `ចំណាយ${desc}`;
    }
    alreadyPaid = true;
    note = '(បានទូទាត់)';
  } else if (isIncomeKeyword) {
    type = 'income';
    if (/^កសាង(?:ទូទៅ)?$/.test(desc)) {
      desc = 'ចំណូលកសាងទូទៅ';
    } else if (/^(?:ទឹក\s*\+?\s*ភ្លើង)$/.test(desc)) {
      desc = 'ចំណូលទឹក+ភ្លើង';
    } else if (!desc.startsWith('ចំណូល')) {
      desc = `ចំណូល${desc}`;
    }
  } else {
    type = 'expense';
    // Remove leading "ចំណាយ " only if followed by ទិញ, otherwise keep clean
    if (
      desc &&
      !/^(?:ទិញ|ចំណាយ|ជួសជុល|កាត់|ដឹក|ផ្សារ|ធ្វើ|កែ|បង់|ចូល)/.test(desc) &&
      IMPLICIT_BUY_PREFIXES.some((p) => desc.startsWith(p))
    ) {
      desc = `ទិញ${desc}`;
    }
  }

  if (!desc && riel === 0 && usd === 0) return null;

  return {
    id: `qc-${Date.now()}-${index}`,
    type,
    description: desc || (type === 'income' ? 'ចំណូលទូទៅ' : 'ចំណាយទូទៅ'),
    person: personTag || '',
    personAutoRecommended: false,
    riel,
    usd,
    alreadyPaid,
    note,
    date: getTodayDDMMYYYY()
  };
}

const ENTRY_START_KEYWORDS =
  'ចំណូល|ចំណាយ|ទិញ|ជួល|បង់|ជួសជុល|ចូលបុណ្យសព|បុណ្យសព|ផ្សារ|កាត់|ដឹក|ធ្វើ';

function hasMeaningfulDescriptionText(gap = '') {
  const cleaned = String(gap || '')
    .replace(/\u200b/g, '')
    .replace(
      /(?:^|\s)(?:អស់|ប្រាក់|ប្រាប់|តម្លៃ|ចំនួន|បច្ច័យ|និង|ហើយ|រៀល|ដុល្លារ|ដុល្លា|usd|៛|\$)(?=\s|$)/gi,
      ' '
    )
    .replace(/[-–—•*▪❖⁃+=/៖:,.\s()0-9០-៩]+/g, '');
  return cleaned.length > 0;
}

/**
 * Find all non-overlapping monetary spans in a single text chunk (exact 1:1 indices on original text).
 */
function collectMonetarySpans(segment = '') {
  const ascii = toAsciiDigits(segment);
  const spans = [];

  const overlapsExisting = (start, end) =>
    spans.some((s) => start < s.end && end > s.start);

  const pushSpan = (start, end, kind) => {
    if (end > start && !overlapsExisting(start, end)) {
      spans.push({ start, end, kind });
    }
  };

  // 1. USD spans ($20, 20$, 20 ដុល្លារ)
  const usdRegex =
    /(?:(?:អស់|តម្លៃ|ប្រាក់|ប្រាប់|ចំនួន|បច្ច័យ)\s*)?(?:\$\s*(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:\.\d{1,2})?)|(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:\.\d{1,2})?)\s*(?:\$|usd(?![a-zA-Z])|ដុល្លារ|ដុល្លា))/gi;
  let m;
  while ((m = usdRegex.exec(ascii)) !== null) {
    pushSpan(m.index, m.index + m[0].length, 'usd');
  }

  // 2. Spoken Khmer spans (៣លាន៣សែន២ពាន់, ៥សែន, បីម៉ឺន)
  const spokenToken = `(?:\\d+(?:\\.\\d+)?|${KHMER_SMALL_WORD_PATTERN})`;
  const spokenRegex = new RegExp(
    `(?:(?:អស់|ប្រាក់|ប្រាប់|តម្លៃ|ចំនួន|បច្ច័យ)\\s*)?(?:${spokenToken}\\s*(?:លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ)\\s*)+(?:\\d{1,3}(?!\\s*(?:${QUANTITY_UNIT_PATTERN}|លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ)))?(?:\\s*(?:រៀល|៛))?`,
    'g'
  );
  while ((m = spokenRegex.exec(ascii)) !== null) {
    const trimmed = m[0].trimEnd();
    pushSpan(m.index, m.index + trimmed.length, 'spoken');
  }

  // 3. Shorthand k/m spans (50k, 1.5m)
  const kRegex =
    /(?:(?:អស់|តម្លៃ|ប្រាក់|ប្រាប់|ចំនួន)\s*)?\d+(?:\.\d+)?\s*[kKmM](?![a-zA-Z])/g;
  while ((m = kRegex.exec(ascii)) !== null) {
    pushSpan(m.index, m.index + m[0].length, 'shorthand');
  }

  // 4. Numeric Riel spans (1234, 234, 3,600,000, 50៛)
  const numRegex =
    /(?:(?:អស់|តម្លៃ|ប្រាក់|ប្រាប់|ចំនួន)\s*)?(\d{1,3}(?:,\d{3})+(?!\d)|\d{3,}|\d{1,2}(?=\s*(?:រៀល|៛)))(?:\s*(?:រៀល|៛))?/g;
  const qtyOrUnitRe = new RegExp(
    `^(?:${QUANTITY_UNIT_PATTERN}|លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ)`
  );
  while ((m = numRegex.exec(ascii)) !== null) {
    const start = m.index;
    const end = m.index + m[0].length;
    if (overlapsExisting(start, end)) continue;

    const rawNum = m[1].replace(/,/g, '');
    const numVal = Number(rawNum);
    if (!Number.isFinite(numVal) || numVal <= 0) continue;

    const rawAfter = ascii.slice(end);
    if (LATIN_SPEC_UNIT_RE.test(rawAfter)) continue;

    const after = rawAfter.trimStart();
    if (qtyOrUnitRe.test(after)) continue;

    const before = ascii.slice(Math.max(0, start - 6), start);
    if (
      numVal >= 2020 &&
      numVal <= 2035 &&
      (before.includes('ឆ្នាំ') || before.endsWith('/') || before.endsWith('-'))
    ) {
      continue;
    }

    pushSpan(start, end, 'riel');
  }

  spans.sort((a, b) => a.start - b.start);
  return spans;
}

/**
 * Split a chunk containing 2+ monetary amounts separated by whitespace + description text
 * (e.g. "លើសដ១២៣៤ សដលថកល២៣៤" -> ["លើសដ១២៣៤", "សដលថកល២៣៤"],
 *  or "ទិញខ្សាច់ 100000 តាថុន សោ 20000" -> ["ទិញខ្សាច់ 100000 តាថុន", "សោ 20000"]).
 */
function splitChunkByMultiAmounts(chunk = '') {
  const spans = collectMonetarySpans(chunk);
  if (spans.length < 2) return [chunk];

  const trailingTagRe = new RegExp(
    `^\\s*(?:\\([^()]+\\)|(?:${KNOWN_PERSON_ALIASES_PATTERN})(?=\\s|$))`
  );
  const cutPoints = [];

  for (let i = 0; i < spans.length - 1; i += 1) {
    const cur = spans[i];
    const next = spans[i + 1];
    let splitPos = cur.end;

    // Keep optional trailing "(person)" or known person name attached to cur when next still has its own description
    for (let step = 0; step < 2; step += 1) {
      const candidateGap = chunk.slice(splitPos, next.start);
      const tagMatch = candidateGap.match(trailingTagRe);
      if (!tagMatch) break;
      const advancedPos = splitPos + tagMatch[0].length;
      const remainingGap = chunk.slice(advancedPos, next.start);
      if (/^\s+/.test(remainingGap) && hasMeaningfulDescriptionText(remainingGap)) {
        splitPos = advancedPos;
      } else {
        break;
      }
    }

    const between = chunk.slice(splitPos, next.start);
    if (/^\s+/.test(between) && hasMeaningfulDescriptionText(between)) {
      cutPoints.push(splitPos);
    }
  }

  if (cutPoints.length === 0) return [chunk];

  const parts = [];
  let prev = 0;
  cutPoints.forEach((pos) => {
    const piece = chunk.slice(prev, pos).trim();
    if (piece) parts.push(piece);
    prev = pos;
  });
  const tail = chunk.slice(prev).trim();
  if (tail) parts.push(tail);
  return parts;
}

function splitSegmentBySpaceBoundaries(segment) {
  let text = String(segment || '').trim();
  if (!text) return [];

  // 1. Insert split marker after an explicit trailing currency unit (+ optional "(person)") followed by space,
  //    ONLY when description text already appeared before this amount (so "50000រៀល ទិញខ្សាច់" stays 1 item).
  //    Avoid splitting a leading "$ 10" where "$" is followed by digits.
  text = text.replace(
    /((?:រៀល|៛|ដុល្លារ|ដុល្លា|usd(?![a-zA-Z])|\$(?!\s*[0-9០-៩]))(?:\s*\([^()]+\))?)\s+(?=[^\s])/gi,
    (match, p1, offset, fullStr) => {
      const lineStart = fullStr.lastIndexOf('\n', offset) + 1;
      if (!hasMeaningfulDescriptionText(fullStr.slice(lineStart, offset))) {
        return match;
      }
      return `${p1}\n`;
    }
  );

  // 2. Also split after a monetary number (without currency word) when followed by space + explicit entry-starter keyword
  //    or an inline attached bullet (e.g. "លើសដ១២៣៤ -សដលថកល"), ONLY when description text appeared before it.
  text = text.replace(
    new RegExp(
      `((?:[0-9០-៩]{1,3}(?:,[0-9០-៩]{3})+(?![0-9០-៩])|[0-9០-៩]{3,}|[0-9០-៩]+(?:\\.[0-9០-៩]+)?[kKmM])(?:\\s*\\([^()]+\\))?)\\s+(?=(?:${ENTRY_START_KEYWORDS})|[-–—•*▪❖⁃][^\\s0-9០-៩])`,
      'gi'
    ),
    (match, p1, offset, fullStr) => {
      const lineStart = fullStr.lastIndexOf('\n', offset) + 1;
      if (!hasMeaningfulDescriptionText(fullStr.slice(lineStart, offset))) {
        return match;
      }
      return `${p1}\n`;
    }
  );

  // 3. Smart multi-amount space split for free-form shorthand without explicit verbs/currency suffixes
  //    e.g. "លើសដ១២៣៤ សដលថកល២៣៤" or "កាហ្វេ 5000 ទឹកសុទ្ធ 10000"
  return text
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap((chunk) => splitChunkByMultiAmounts(chunk));
}

/**
 * Smartly split a single pasted line into individual accounting entries when separated by:
 * - commas (outside thousands-formatted numbers like "៣,៦០០,០០០"), semicolons, Khmer stops ("។", "៕")
 * - OR spaces right after a currency unit / monetary amount before the next entry
 * Keeps pure secondary currency amounts (e.g. "... $20") or standalone person tags attached to the previous item.
 */
function splitLineIntoSegments(line) {
  // 1. Split on ";", "។", "៕", OR any comma NOT directly surrounded by digits (preserves 3,600,000 & ៣,៦០០,០០០)
  const commaParts = String(line || '')
    .split(/[;។៕]|(?<![0-9០-៩]),|,(?![0-9០-៩])/)
    .map((p) => p.trim())
    .filter(Boolean);

  // 2. Further split space-separated entries within each chunk
  const rawParts = commaParts.flatMap((part) => splitSegmentBySpaceBoundaries(part));

  if (rawParts.length <= 1) return rawParts;

  const merged = [];
  rawParts.forEach((part) => {
    // Check if this fragment is ONLY a secondary currency amount (e.g. "$20", "50 ដុល្លារ")
    const asciiPart = toAsciiDigits(part);
    const isStandaloneAmountOnly =
      /^(?:[\$\s\d.,]+(?:usd|ដុល្លារ|ដុល្លា|រៀល|៛|k|m)?|(?:usd|ដុល្លារ|ដុល្លា)\s*[\d.,]+)$/i.test(
        asciiPart
      );
    // Check if this fragment is ONLY a known person name (e.g. "តាថុន", "(លោកគ្រូវ៉ាន)")
    const personCheck = extractPersonTag(part);
    const isStandalonePersonOnly =
      Boolean(personCheck.person) && cleanDescriptionSpacing(personCheck.remaining) === '';

    if (merged.length > 0 && (isStandaloneAmountOnly || isStandalonePersonOnly)) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${part}`;
    } else {
      merged.push(part);
    }
  });

  return merged;
}

/**
 * Parse single-line (comma/semicolon-separated) OR multi-line Telegram/Quick-Note text into structured items
 */
export function parseQuickNoteText(rawText = '') {
  const segments = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .flatMap((line) => splitLineIntoSegments(line));

  const results = [];
  segments.forEach((seg, idx) => {
    const parsed = parseSingleQuickNoteLine(seg, idx);
    if (parsed) results.push(parsed);
  });
  return results;
}

// ============================================================================
// Ceremony Donor Bulk Quick-Note Parser (Pchum Ben & Kathin)
// - Auto-splits multi-line, comma/semicolon, AND space-separated donor entries
// - Auto-expands short honorifics (ឧ.ស -> ឧបាសក, ឧ.សិ -> ឧបាសិកា, ទ.ក -> ទាយក, etc.)
// - Never strips pagoda staff names like វ៉ាន / ផានិត or injects ទិញ / ចំណូល
// ============================================================================

const LEADING_HONORIFIC_MATCHERS = [
  { id: 'osi', re: /^(?:ឧបាសិកា|ឧ\.?\s*សិ\.?)(?:\s+|(?=[^\s]))/ },
  { id: 'os', re: /^(?:ឧបាសក|ឧ\.?\s*ស\.?)(?:\s+|(?=[^\s]))/ },
  { id: 'tka', re: /^(?:ទាយិកា|ទ\.?\s*កា\.?)(?:\s+|(?=[^\s]))/ },
  { id: 'tk', re: /^(?:ទាយក|ទ\.?\s*ក\.?)(?:\s+|(?=[^\s]))/ },
  { id: 'eu', re: /^(?:ឯកឧត្តម|ឯ\.?\s*ឧ\.?)(?:\s+|(?=[^\s]))/ },
  { id: 'lj', re: /^(?:លោកជំទាវ|ល\.?\s*ជ\.?)(?:\s+|(?=[^\s]))/ },
  { id: 'ls', re: /^(?:លោកស្រី|ល\.?\s*ស\.?)(?:\s+|(?=[^\s]))/ },
  { id: 'ok', re: /^(?:ឧកញ៉ា|ឧ\.?\s*ញ៉ា\.?)(?:\s+|(?=[^\s]))/ },
  { id: 'lk', re: /^លោក(?!(?:ស្រី|ជំទាវ))(?:\s+)/ }
];

const INLINE_HONORIFIC_EXPANSIONS = [
  [/(^|\s|និង)ឧ\.?\s*សិ\.?(?=\s|$|[^\s.])/g, '$1ឧបាសិកា '],
  [/(^|\s|និង)ឧ\.?\s*ស\.?(?!ិ)(?=\s|$|[^\s.])/g, '$1ឧបាសក '],
  [/(^|\s|និង)ទ\.?\s*កា\.?(?=\s|$|[^\s.])/g, '$1ទាយិកា '],
  [/(^|\s|និង)ទ\.?\s*ក\.?(?!ា)(?=\s|$|[^\s.])/g, '$1ទាយក '],
  [/(^|\s|និង)ឯ\.?\s*ឧ\.?(?=\s|$|[^\s.])/g, '$1ឯកឧត្តម '],
  [/(^|\s|និង)ល\.?\s*ជ\.?(?=\s|$|[^\s.])/g, '$1លោកជំទាវ '],
  [/(^|\s|និង)ល\.?\s*ស\.?(?=\s|$|[^\s.])/g, '$1លោកស្រី '],
  [/(^|\s|និង)ឧ\.?\s*ញ៉ា\.?(?=\s|$|[^\s.])/g, '$1ឧកញ៉ា ']
];

const DONOR_START_HONORIFICS =
  'ឧបាសិកា|ឧបាសក|ឧ\\.?\\s*សិ\\.?|ឧ\\.?\\s*ស\\.?|ទាយិកា|ទាយក|ទ\\.?\\s*កា\\.?|ទ\\.?\\s*ក\\.?|ឯកឧត្តម|ឯ\\.?\\s*ឧ\\.?|លោកជំទាវ|ល\\.?\\s*ជ\\.?|លោកស្រី|ល\\.?\\s*ស\\.?|ឧកញ៉ា|ឧ\\.?\\s*ញ៉ា\\.?|លោក(?=\\s)';

function expandInlineDonorHonorifics(text = '') {
  let out = String(text || '');
  for (const [re, rep] of INLINE_HONORIFIC_EXPANSIONS) {
    out = out.replace(re, rep);
  }
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Split a donor name string into { honorificId, baseName } so Verification Cards can display
 * the chosen honorific pill and expand inline secondary honorifics (e.g. "និង ឧ.សិ ..." -> "និង ឧបាសិកា ...").
 */
export function splitDonorHonorificAndName(rawName = '') {
  const clean = String(rawName || '')
    .replace(/\u200b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return { honorificId: '', baseName: '' };

  for (const rule of LEADING_HONORIFIC_MATCHERS) {
    const m = clean.match(rule.re);
    if (m) {
      const rest = expandInlineDonorHonorifics(clean.slice(m[0].length));
      return { honorificId: rule.id, baseName: rest };
    }
  }

  return { honorificId: '', baseName: expandInlineDonorHonorifics(clean) };
}

function splitDonorSegmentBySpaceBoundaries(segment = '') {
  let text = String(segment || '').trim();
  if (!text) return [];

  // 1. Split after explicit currency suffix when description already appeared before it
  text = text.replace(
    /((?:រៀល|៛|ដុល្លារ|ដុល្លា|usd(?![a-zA-Z])|\$(?!\s*[0-9០-៩]))(?:\s*\([^()]+\))?)\s+(?=[^\s])/gi,
    (match, p1, offset, fullStr) => {
      const lineStart = fullStr.lastIndexOf('\n', offset) + 1;
      if (!hasMeaningfulDescriptionText(fullStr.slice(lineStart, offset))) {
        return match;
      }
      return `${p1}\n`;
    }
  );

  // 2. Split after monetary number when followed by space + donor honorific or inline attached bullet
  text = text.replace(
    new RegExp(
      `((?:[0-9០-៩]{1,3}(?:,[0-9០-៩]{3})+(?![0-9០-៩])|[0-9០-៩]{3,}|[0-9០-៩]+(?:\\.[0-9០-៩]+)?[kKmM])(?:\\s*\\([^()]+\\))?)\\s+(?=(?:${DONOR_START_HONORIFICS})|[-–—•*▪❖⁃][^\\s0-9០-៩])`,
      'gi'
    ),
    (match, p1, offset, fullStr) => {
      const lineStart = fullStr.lastIndexOf('\n', offset) + 1;
      if (!hasMeaningfulDescriptionText(fullStr.slice(lineStart, offset))) {
        return match;
      }
      return `${p1}\n`;
    }
  );

  // 3. Smart multi-amount space split (e.g. "សុខ ដារ៉ា ២០០០០ ចាន់ សុភា ១០០០០")
  return text
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap((chunk) => splitChunkByMultiAmounts(chunk));
}

function splitDonorLineIntoSegments(line = '') {
  const commaParts = String(line || '')
    .split(/[;។៕]|(?<![0-9០-៩]),|,(?![0-9០-៩])/)
    .map((p) => p.trim())
    .filter(Boolean);

  const rawParts = commaParts.flatMap((part) => splitDonorSegmentBySpaceBoundaries(part));
  if (rawParts.length <= 1) return rawParts;

  const merged = [];
  rawParts.forEach((part) => {
    const asciiPart = toAsciiDigits(part);
    const isStandaloneAmountOnly =
      /^(?:[\$\s\d.,]+(?:usd|ដុល្លារ|ដុល្លា|រៀល|៛|k|m|qr|aba)?|(?:usd|ដុល្លារ|ដុល្លា|qr|aba)\s*[\d.,]+)$/i.test(
        asciiPart
      );
    if (merged.length > 0 && isStandaloneAmountOnly) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${part}`;
    } else {
      merged.push(part);
    }
  });

  return merged;
}

function cleanDonorNameSpacing(text = '') {
  return String(text || '')
    .replace(/\u200b/g, '')
    .replace(/[=៖:]+/g, ' ')
    .replace(/(?:^|\s)(?:រៀល|ដុល្លារ|ដុល្លា|usd|៛|\$)(?=\s|$)/gi, ' ')
    .replace(/\(\s*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseSingleDonorQuickLine(rawLine, index = 0) {
  const line = String(rawLine || '').trim();
  if (!line) return null;

  let working = line.replace(/^(?:[-–—•*▪❖⁃]+\s*|[0-9០-៩]{1,3}[.)]\s*)/, '').trim();

  // Detect optional QR / ABA payment marker (for Kathin)
  let channel = 'cash';
  if (/(?:^|\s|\()(?:qr|aba|អេប៊ីអេ|ស្កេន)(?=\s|$|\))/i.test(working)) {
    channel = 'qr';
    working = working.replace(/(?:^|\s|\()(?:qr|aba|អេប៊ីអេ)(?=\s|$|\))/gi, ' ');
  }

  // 1. Extract USD first (preserve donor surnames like ប្រាក់)
  let usd = 0;
  const usdRes = extractUsdAmount(working, { stripPricePrefixes: false });
  if (usdRes.usd > 0) {
    usd = usdRes.usd;
    working = removeMatchedSpan(working, usdRes);
  }

  // 2. Extract spoken Khmer Riel OR numeric Riel
  let riel = 0;
  const spokenRes = extractSpokenKhmerAmount(working, { stripPricePrefixes: false });
  if (spokenRes.amount > 0) {
    riel = spokenRes.amount;
    working = removeMatchedSpan(working, spokenRes);
  } else {
    const numRes = extractNumericRielAmount(working, { stripPricePrefixes: false });
    if (numRes.riel > 0) {
      riel = numRes.riel;
      working = removeMatchedSpan(working, numRes);
    }
  }

  const cleanedName = cleanDonorNameSpacing(working);
  const { honorificId, baseName } = splitDonorHonorificAndName(cleanedName);

  if (!honorificId && !baseName && riel === 0 && usd === 0) return null;

  return {
    id: `dn-${Date.now()}-${index}`,
    honorificId,
    baseName,
    riel,
    usd,
    channel,
    note: ''
  };
}

/**
 * Parse single-line OR multi-line shorthand ceremony donor notes into structured donor preview cards
 */
export function parseDonorQuickNoteText(rawText = '') {
  const segments = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .flatMap((line) => splitDonorLineIntoSegments(line));

  const results = [];
  segments.forEach((seg, idx) => {
    const parsed = parseSingleDonorQuickLine(seg, idx);
    if (parsed) results.push(parsed);
  });
  return results;
}
