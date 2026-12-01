import { fromKhmerDigits } from './khmerUtils.js';

/**
 * Khmer Phonetic & Similar-Sound Search Engine
 * Supports real-world Cambodian donor name lookup across shifts/groups even when
 * similar-sounding consonants, series, vowels, diacritics, or honorific abbreviations differ:
 *   - Labials:     ភ / ផ / ព / ប
 *   - Velars:      ក / ខ / គ / ឃ
 *   - Palatals:    ច / ឆ / ជ / ឈ
 *   - Dentals:     ដ / ឋ / ឌ / ឍ / ត / ថ / ទ / ធ
 *   - Nasals:      ន / ណ
 *   - Liquids:     ល / ឡ
 *   - Sibilants:   ស / ឝ / ឞ
 *   - Honorifics:  ឧ.ស <-> ឧបាសក, ឧ.សិ <-> ឧបាសិកា, ទ.ក <-> ទាយក, ទ.កា <-> ទាយិកា, etc.
 */

export const DONOR_HONORIFICS = [
  { id: '', short: 'គ្មាន', full: '' },
  { id: 'os', short: 'ឧ.ស', full: 'ឧបាសក' },
  { id: 'osi', short: 'ឧ.សិ', full: 'ឧបាសិកា' },
  { id: 'tk', short: 'ទ.ក', full: 'ទាយក' },
  { id: 'tka', short: 'ទ.កា', full: 'ទាយិកា' },
  { id: 'eu', short: 'ឯ.ឧ', full: 'ឯកឧត្តម' },
  { id: 'lj', short: 'ល.ជ', full: 'លោកជំទាវ' },
  { id: 'lk', short: 'លោក', full: 'លោក' },
  { id: 'ls', short: 'ល.ស', full: 'លោកស្រី' },
  { id: 'ok', short: 'ឧ.ញ៉ា', full: 'ឧកញ៉ា' }
];

// Normalize honorific abbreviations and full forms to a single canonical form during search
const HONORIFIC_SEARCH_ALIASES = [
  [/ឧ\.?\s*សិ\.?/g, 'ឧបាសិកា'],
  [/ឧ\.?\s*ស\.?(?!ិ)/g, 'ឧបាសក'],
  [/ទ\.?\s*កា\.?/g, 'ទាយិកា'],
  [/ទ\.?\s*ក\.?(?!ា)/g, 'ទាយក'],
  [/ឯ\.?\s*ឧ\.?/g, 'ឯកឧត្តម'],
  [/ល\.?\s*ជ\.?/g, 'លោកជំទាវ'],
  [/ល\.?\s*ស\.?/g, 'លោកស្រី'],
  [/ឧ\.?\s*ញ៉ា\.?/g, 'ឧកញ៉ា']
];

const SOFT_CHAR_MAP = {
  'ណ': 'ន',
  'ឡ': 'ល',
  'ឝ': 'ស',
  'ឞ': 'ស',
  'ឫ': 'រ',
  'ឬ': 'រ',
  'ឭ': 'ល',
  'ឮ': 'ល',
  'ឲ': 'ឱ'
};

const PHONETIC_CHAR_MAP = {
  // Labials: ភ ផ ព ប
  'ភ': 'ប',
  'ផ': 'ប',
  'ព': 'ប',
  'ប': 'ប',
  // Velars: ក ខ គ ឃ
  'ខ': 'ក',
  'គ': 'ក',
  'ឃ': 'ក',
  'ក': 'ក',
  // Palatals: ច ឆ ជ ឈ
  'ឆ': 'ច',
  'ជ': 'ច',
  'ឈ': 'ច',
  'ច': 'ច',
  // Dentals / Retroflex: ដ ឋ ឌ ឍ ត ថ ទ ធ
  'ដ': 'ត',
  'ឋ': 'ត',
  'ឌ': 'ត',
  'ឍ': 'ត',
  'ថ': 'ត',
  'ទ': 'ត',
  'ធ': 'ត',
  'ត': 'ត',
  // Nasals: ន ណ
  'ណ': 'ន',
  'ន': 'ន',
  // Liquids: ល ឡ
  'ឡ': 'ល',
  'ល': 'ល',
  // Sibilants
  'ឝ': 'ស',
  'ឞ': 'ស',
  'ស': 'ស',
  // Independent vowels / liquid vowels
  'ឫ': 'រ',
  'ឬ': 'រ',
  'ឭ': 'ល',
  'ឮ': 'ល',
  // Confusable vowel groups (short/long & series-shifted pairs)
  'ាំ': 'ា',
  'ី': 'ិ',
  'ឹ': 'ិ',
  'ឺ': 'ិ',
  'ឥ': 'ិ',
  'ឦ': 'ិ',
  'ូ': 'ុ',
  'ួ': 'ុ',
  'ឧ': 'ុ',
  'ឩ': 'ុ',
  'ឪ': 'ុ',
  'ែ': 'េ',
  'ៃ': 'េ',
  'ើ': 'េ',
  'ឿ': 'េ',
  'ៀ': 'េ',
  'ឯ': 'េ',
  'ឰ': 'េ',
  'ៅ': 'ោ',
  'ឱ': 'ោ',
  'ឲ': 'ោ',
  'ឳ': 'ោ'
};

function expandHonorificAliases(raw = '') {
  let out = fromKhmerDigits(String(raw || ''))
    .toLowerCase()
    .replace(/[\u200b\u200c\u200d\ufeff]/g, '');
  for (const [re, replacement] of HONORIFIC_SEARCH_ALIASES) {
    out = out.replace(re, replacement);
  }
  return out;
}

/** Tier 1: Exact normalized Khmer (removes invisible chars, spaces, dots, unifies ឧ.ស/ឧបាសក) */
export function normalizeKhmerExact(raw = '') {
  return expandHonorificAliases(raw).replace(/[\s.,;:()\-_/+]+/g, '');
}

/** Tier 2: Soft normalized Khmer (strips diacritics/coeng, unifies ន=ណ, ល=ឡ, collapses doubled chars) */
export function normalizeKhmerSoft(raw = '') {
  const base = expandHonorificAliases(raw)
    .replace(/[\u17c6-\u17d3\u17dd]/g, '')
    .replace(/[\s.,;:()\-_/+]+/g, '');
  let mapped = '';
  for (const ch of base) {
    mapped += SOFT_CHAR_MAP[ch] || ch;
  }
  return mapped.replace(/(.)\1+/g, '$1');
}

/** Tier 3: Full Khmer Phonetic key (ភ=ផ=ព=ប, ក=ខ=គ=ឃ, ច=ឆ=ជ=ឈ, ត=ថ=ទ=ធ=ដ=ឌ, ន=ណ, ល=ឡ, vowel groups & ័=ា) */
export function normalizeKhmerPhonetic(raw = '') {
  const base = expandHonorificAliases(raw)
    .replace(/ាំ/g, 'ា')
    .replace(/\u17d0/g, 'ា') // Samyok Sannya (័) sounds like short ា (e.g. ច័ន្ទ <-> ចាន់, រ័ត្ន <-> រ៉ាត់)
    .replace(/[\u17c6-\u17d3\u17dd]/g, '')
    .replace(/[\s.,;:()\-_/+]+/g, '');
  let mapped = '';
  for (const ch of base) {
    mapped += PHONETIC_CHAR_MAP[ch] || ch;
  }
  return mapped.replace(/(.)\1+/g, '$1');
}

/**
 * Score how well a donor text matches a Khmer search query.
 * Supports multi-word queries and ranks Exact > Soft > Phonetic (similar sounds).
 */
export function scoreKhmerPhoneticMatch(targetText = '', rawQuery = '') {
  const cleanQuery = String(rawQuery || '').trim();
  if (!cleanQuery) return { matched: false, tier: null, score: 0 };

  const tokens = cleanQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return { matched: false, tier: null, score: 0 };

  const targetExact = normalizeKhmerExact(targetText);
  if (!targetExact) return { matched: false, tier: null, score: 0 };

  const exactTokens = tokens.map(normalizeKhmerExact).filter(Boolean);
  if (exactTokens.length > 0 && exactTokens.every((tk) => targetExact.includes(tk))) {
    const startsBonus = targetExact.startsWith(exactTokens[0]) ? 12 : 0;
    return { matched: true, tier: 'exact', score: 100 + startsBonus };
  }

  const targetSoft = normalizeKhmerSoft(targetText);
  const softTokens = tokens.map(normalizeKhmerSoft).filter(Boolean);
  if (softTokens.length > 0 && softTokens.every((tk) => targetSoft.includes(tk))) {
    const startsBonus = targetSoft.startsWith(softTokens[0]) ? 8 : 0;
    return { matched: true, tier: 'soft', score: 75 + startsBonus };
  }

  const targetPhonetic = normalizeKhmerPhonetic(targetText);
  const phoneticTokens = tokens.map(normalizeKhmerPhonetic).filter(Boolean);
  if (phoneticTokens.length > 0 && phoneticTokens.every((tk) => targetPhonetic.includes(tk))) {
    const startsBonus = targetPhonetic.startsWith(phoneticTokens[0]) ? 5 : 0;
    return { matched: true, tier: 'phonetic', score: 45 + startsBonus };
  }

  return { matched: false, tier: null, score: 0 };
}

/**
 * Compose the full formal donor display name from a chosen honorific ID + typed name.
 * Avoids doubling if the user already typed the honorific into the name box.
 */
export function buildFullDonorName(honorificId = '', rawName = '') {
  const cleanName = String(rawName || '').trim();
  const honorific = DONOR_HONORIFICS.find((h) => h.id === honorificId);
  const fullPrefix = honorific?.full || '';
  if (!fullPrefix) return cleanName;
  if (!cleanName) return fullPrefix;
  if (cleanName.startsWith(fullPrefix)) return cleanName;
  return `${fullPrefix} ${cleanName}`;
}
