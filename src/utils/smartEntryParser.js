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

/**
 * Parse Khmer spoken multiplier phrases like:
 *  - "៣លាន៣សែន២ពាន់" -> 3302000
 *  - "3លាន 3សែន 2ពាន់" -> 3302000
 *  - "៥សែន" -> 500000
 *  - "២ម៉ឺន៥ពាន់" -> 25000
 */
function extractSpokenKhmerAmount(text) {
  const ascii = toAsciiDigits(text);
  // Replace small Khmer number words right before multipliers (e.g. បីលាន -> 3លាន)
  let normalized = ascii;
  Object.entries(KHMER_SMALL_WORDS).forEach(([word, val]) => {
    const re = new RegExp(`${word}(?=\\s*(?:លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ))`, 'g');
    normalized = normalized.replace(re, String(val));
  });

  // Match contiguous sequence of "<num><unit>" pairs (e.g. "3លាន3សែន2ពាន់" or "3លាន 3សែន 2ពាន់")
  const seqRegex =
    /(?:(?:អស់|ប្រាក់|ប្រាប់|តម្លៃ|ចំនួន|បច្ច័យ)\s*)?(?:\d+(?:\.\d+)?\s*(?:លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ)\s*)+(?:\d{1,3}(?!\s*(?:ឡាន|គ្រាប់|កេស|ដង)))?(?:\s*(?:រៀល|៛))?/g;

  let bestMatch = null;
  let bestVal = 0;

  let m;
  while ((m = seqRegex.exec(normalized)) !== null) {
    const chunk = m[0];
    const partRegex = /(\d+(?:\.\d+)?)\s*(លាន|សែន|ម៉ឺន|ពាន់|ពាក់|រយ)/g;
    let total = 0;
    let pm;
    while ((pm = partRegex.exec(chunk)) !== null) {
      const n = Number(pm[1]);
      const unitObj = KHMER_UNIT_WORDS.find((u) => u.word === pm[2]);
      if (Number.isFinite(n) && unitObj) {
        total += n * unitObj.value;
      }
    }
    if (total > bestVal) {
      bestVal = Math.round(total);
      bestMatch = chunk;
    }
  }

  return { amount: bestVal, matchedText: bestMatch };
}

/**
 * Extract USD amounts like "$20", "20$", "$1,500", "20 ដុល្លារ", "២០ដុល្លា"
 */
function extractUsdAmount(text) {
  const ascii = toAsciiDigits(text);
  const patterns = [
    /\$\s*(\d{1,3}(?:,\d{3})+|\d+(?:\.\d{1,2})?)/i,
    /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d{1,2})?)\s*(?:\$|usd|ដុល្លារ|ដុល្លា)/i
  ];
  for (const re of patterns) {
    const m = ascii.match(re);
    if (m) {
      const val = Number(m[1].replace(/,/g, ''));
      if (Number.isFinite(val) && val > 0) {
        return { usd: Number(val.toFixed(2)), matchedText: m[0] };
      }
    }
  }
  return { usd: 0, matchedText: null };
}

/**
 * Extract numeric Riel amounts like "1008349", "1,008,349", "500k", "100000រៀល", "អស់ 45000"
 * Carefully skips small quantity numbers attached to item units like "2ឡាន", "4គ្រាប់", "1កេស".
 */
function extractNumericRielAmount(text) {
  const ascii = toAsciiDigits(text);

  // 1. Shorthand "k" / "K" (e.g., 500k -> 500,000, 1.5m -> 1,500,000)
  const kMatch = ascii.match(/(?:(?:អស់|តម្លៃ|ប្រាក់)\s*)?(\d+(?:\.\d+)?)\s*([kKmM])(?![a-zA-Z])/);
  if (kMatch) {
    const base = Number(kMatch[1]);
    const mult = kMatch[2].toLowerCase() === 'm' ? 1000000 : 1000;
    if (Number.isFinite(base) && base > 0) {
      return { riel: Math.round(base * mult), matchedText: kMatch[0] };
    }
  }

  // 2. Explicit currency suffix or comma-formatted or >= 3-digit numbers
  const unitSuffixPattern = QUANTITY_UNIT_SUFFIXES.join('|');
  const numRegex = /(?:(?:អស់|តម្លៃ|ប្រាក់|ប្រាប់|ចំនួន)\s*)?(\d{1,3}(?:,\d{3})+|\d{3,})(?:\s*(?:រៀល|៛))?/g;

  let found = null;
  let m;
  while ((m = numRegex.exec(ascii)) !== null) {
    const rawNum = m[1].replace(/,/g, '');
    const numVal = Number(rawNum);
    if (!Number.isFinite(numVal) || numVal <= 0) continue;

    // Check what follows right after this number in ascii
    const after = ascii.slice(m.index + m[0].length).trimStart();
    const followedByQtyUnit = new RegExp(`^(?:${unitSuffixPattern})`).test(after);
    if (followedByQtyUnit) continue;

    // Skip 4-digit years like 2025, 2026 if surrounded by ឆ្នាំ or /
    const before = ascii.slice(Math.max(0, m.index - 6), m.index);
    if ((numVal >= 2020 && numVal <= 2035) && (before.includes('ឆ្នាំ') || before.endsWith('/'))) {
      continue;
    }

    // Prefer the last/largest monetary number on the line (people write "item qty ... amount")
    if (!found || numVal >= 100) {
      found = { riel: numVal, matchedText: m[0] };
    }
  }

  return found || { riel: 0, matchedText: null };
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
  const escaped = matchedAscii
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/[0-9]/g, (d) => digitMap[d] || d);
  return original.replace(new RegExp(escaped, 'i'), ' ');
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

  let working = line.replace(/^[-•*▪❖\d០-៩]+[.)\s]+/, '').trim();
  // Common typo fix requested by user: ខ្បាច់ -> ខ្សាច់
  working = working.replace(/ខ្បាច់/g, 'ខ្សាច់');

  // 1. Extract USD first so "$20" isn't confused with Riel
  let usd = 0;
  const usdRes = extractUsdAmount(working);
  if (usdRes.usd > 0) {
    usd = usdRes.usd;
    working = removeMatchedFragment(working, usdRes.matchedText);
  }

  // 2. Extract spoken Khmer Riel (e.g., ៣លាន៣សែន២ពាន់)
  let riel = 0;
  const spokenRes = extractSpokenKhmerAmount(working);
  if (spokenRes.amount > 0) {
    riel = spokenRes.amount;
    working = removeMatchedFragment(working, spokenRes.matchedText);
  } else {
    // 3. Extract numeric Riel (e.g., 1008349, 500k)
    const numRes = extractNumericRielAmount(working);
    if (numRes.riel > 0) {
      riel = numRes.riel;
      working = removeMatchedFragment(working, numRes.matchedText);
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

function splitSegmentBySpaceBoundaries(segment) {
  let text = String(segment || '').trim();
  if (!text) return [];

  // 1. Insert split marker after an explicit currency unit (+ optional "(person)") followed by space
  //    e.g. "ចំណូលកសាង ៣,៦០០,០០០រៀល ចំណូលទឹក ២,០០០,០០០រៀល"
  text = text.replace(
    /((?:រៀល|៛|ដុល្លារ|ដុល្លា|usd|\$)(?:\s*\([^()]+\))?)\s+(?=[^\s])/gi,
    '$1\n'
  );

  // 2. Also split after a monetary number (without currency word) when followed by space + explicit entry-starter keyword
  //    e.g. "ចំណូលកសាង 3,600,000 ចំណូលទឹក 2,000,000" or "ទិញខ្សាច់ 50k ទិញសោ 20k"
  text = text.replace(
    new RegExp(
      `((?:[0-9០-៩]{1,3}(?:,[0-9០-៩]{3})+|[0-9០-៩]{3,}|[0-9០-៩]+(?:\\.[0-9០-៩]+)?[kKmM])(?:\\s*\\([^()]+\\))?)\\s+(?=(?:${ENTRY_START_KEYWORDS}))`,
      'gi'
    ),
    '$1\n'
  );

  return text
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);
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
