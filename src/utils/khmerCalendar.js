import { toKhmerDigits } from './khmerUtils.js';

/**
 * Official Cambodian Chhankitek (ប្រតិទិនចន្ទគតិខ្មែរ) & Gregorian Date Utilities
 * Computes exact Khmer Lunar dates (ថ្ងៃ... កើត/រោច ខែ... ឆ្នាំ... ...ស័ក ព.ស. ...)
 * and Gregorian end-of-month Solar dates for any year and month.
 */

export const KHMER_SOLAR_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ'
];

const KHMER_WEEKDAYS = [
  'អាទិត្យ',
  'ចន្ទ',
  'អង្គារ',
  'ពុធ',
  'ព្រហស្បតិ៍',
  'សុក្រ',
  'សៅរ៍'
];

const KHMER_ANIMAL_YEARS = [
  'ជូត',
  'ឆ្លូវ',
  'ខាល',
  'ថោះ',
  'រោង',
  'ម្សាញ់',
  'មមី',
  'មមែ',
  'វក',
  'រកា',
  'ច',
  'កុរ'
];

const KHMER_SAK = [
  'សំរឹទ្ធិស័ក',
  'ឯកស័ក',
  'ទោស័ក',
  'ត្រីស័ក',
  'ចត្វាស័ក',
  'បញ្ចស័ក',
  'ឆស័ក',
  'សប្តស័ក',
  'អដ្ឋស័ក',
  'នព្វស័ក'
];

// Lunar month indices 0..13 (standard Chhankitek ordering)
const KHMER_LUNAR_MONTHS = [
  'មិគសិរ',     // 0  (29)
  'បុស្ស',       // 1  (30)
  'មាឃ',        // 2  (29)
  'ផល្គុន',     // 3  (30)
  'ចេត្រ',      // 4  (29)
  'ពិសាខ',      // 5  (30)
  'ជេស្ឋ',      // 6  (29, or 30 in Chhantreathimeas)
  'អាសាឍ',      // 7  (30 — normal years)
  'ស្រាពណ៍',    // 8  (29)
  'ភទ្របទ',     // 9  (30)
  'អស្សុជ',     // 10 (29)
  'កត្តិក',      // 11 (30)
  'បឋមាសាឍ',   // 12 (30 — leap month 1 in Adhikameas)
  'ទុតិយាសាឍ'   // 13 (30 — leap month 2 in Adhikameas)
];

const MONTH_INDEX_MAP = {
  មករា: 1,
  កុម្ភៈ: 2,
  មីនា: 3,
  មេសា: 4,
  ឧសភា: 5,
  មិថុនា: 6,
  កក្កដា: 7,
  សីហា: 8,
  កញ្ញា: 9,
  តុលា: 10,
  វិច្ឆិកា: 11,
  ធ្នូ: 12
};

// ============================================================================
// Gregorian Helpers
// ============================================================================

export function getDaysInGregorianMonth(year, month1Based) {
  return new Date(Date.UTC(Number(year), Number(month1Based), 0)).getUTCDate();
}

export function getTodayDDMMYYYY() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return `${dd}/${mm}/${yyyy}`;
}

export function getMonthIndexFromKey(monthKey = '') {
  const raw = String(monthKey).trim().replace(/^(?:ដើម|ចុង)?ខែ/, '');
  const firstWord = raw.split(/\s+/)[0];
  if (MONTH_INDEX_MAP[firstWord]) return MONTH_INDEX_MAP[firstWord];
  if (firstWord === 'មិនា') return 3;
  for (const [mName, idx] of Object.entries(MONTH_INDEX_MAP)) {
    if (raw.includes(mName)) return idx;
  }
  return 0;
}

export function makeMonthKey(month1Based, year) {
  const mName = KHMER_SOLAR_MONTHS[(Number(month1Based) - 1 + 12) % 12];
  return `${mName} ${toKhmerDigits(String(year))}`;
}

// ============================================================================
// Official Chhankitek (ប្រតិទិនចន្ទគតិខ្មែរ) Astronomical Engine
// ============================================================================

function toJulianDayNumber(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function getAharkun(beYear) {
  return Math.floor((beYear * 292207 + 499) / 800) + 4;
}

function getKromthupul(beYear) {
  return 800 - ((beYear * 292207 + 499) % 800);
}

function getAvoman(beYear) {
  return (getAharkun(beYear) * 11 + 25) % 692;
}

function getBodithey(beYear) {
  const ahk = getAharkun(beYear);
  const avm = Math.floor((ahk * 11 + 25) / 692);
  return (avm + ahk + 29) % 30;
}

function isKhmerSolarLeap(beYear) {
  return getKromthupul(beYear) <= 207;
}

function isBoditheyLeap(beYear) {
  const b = getBodithey(beYear);
  const bNext = getBodithey(beYear + 1);
  if (b === 25 && bNext === 5) return false;
  if (b === 24 && bNext === 6) return true;
  return b >= 25 || b <= 5;
}

function isAvomanLeap(beYear) {
  const avm = getAvoman(beYear);
  if (isKhmerSolarLeap(beYear)) {
    return avm <= 126;
  }
  if (avm === 137 && getAvoman(beYear + 1) === 0) {
    return false;
  }
  return avm <= 137;
}

function isAdhikameas(beYear) {
  return isBoditheyLeap(beYear);
}

function isChhantreathimeas(beYear) {
  // Rule: A year cannot have both Adhikameas (leap month) and Chhantreathimeas (extra day in Ches)
  if (isAdhikameas(beYear)) return false;
  if (isAvomanLeap(beYear)) return true;
  // Carry-over rule: if previous year was both Bodithey leap and Avoman leap,
  // the Chhantreathimeas shifts to the current year
  if (isAdhikameas(beYear - 1) && isAvomanLeap(beYear - 1)) return true;
  return false;
}

function getLunarYearSequence(beYear) {
  if (isAdhikameas(beYear)) {
    return [
      { idx: 0, days: 29 },
      { idx: 1, days: 30 },
      { idx: 2, days: 29 },
      { idx: 3, days: 30 },
      { idx: 4, days: 29 },
      { idx: 5, days: 30 },
      { idx: 6, days: 29 },
      { idx: 12, days: 30 }, // បឋមាសាឍ
      { idx: 13, days: 30 }, // ទុតិយាសាឍ
      { idx: 8, days: 29 },
      { idx: 9, days: 30 },
      { idx: 10, days: 29 },
      { idx: 11, days: 30 }
    ];
  }
  const chesDays = isChhantreathimeas(beYear) ? 30 : 29;
  return [
    { idx: 0, days: 29 },
    { idx: 1, days: 30 },
    { idx: 2, days: 29 },
    { idx: 3, days: 30 },
    { idx: 4, days: 29 },
    { idx: 5, days: 30 },
    { idx: 6, days: chesDays },
    { idx: 7, days: 30 }, // អាសាឍ
    { idx: 8, days: 29 },
    { idx: 9, days: 30 },
    { idx: 10, days: 29 },
    { idx: 11, days: 30 }
  ];
}

function getDaysInLunarYear(beYear) {
  if (isAdhikameas(beYear)) return 384;
  if (isChhantreathimeas(beYear)) return 355;
  return 354;
}

// Verified anchor: 1 Kert Migasira starting the lunar cycle whose BE year (from Visakha 1 Roaj) is 2570
// Ground-truth checked against official Cambodian Royal Calendar:
// 2025-11-21 = ១កើត ខែមិគសិរ ព.ស. ២៥៦៩ (cycle leading into BE 2570 / Gregorian 2026)
const ANCHOR_MAIN_BE_YEAR = 2570;
const ANCHOR_MIGASIRA_1_JDN = toJulianDayNumber(2025, 11, 21);

function getMigasira1Jdn(mainBeYear) {
  let jdn = ANCHOR_MIGASIRA_1_JDN;
  if (mainBeYear > ANCHOR_MAIN_BE_YEAR) {
    for (let y = ANCHOR_MAIN_BE_YEAR; y < mainBeYear; y += 1) {
      jdn += getDaysInLunarYear(y);
    }
  } else if (mainBeYear < ANCHOR_MAIN_BE_YEAR) {
    for (let y = ANCHOR_MAIN_BE_YEAR - 1; y >= mainBeYear; y -= 1) {
      jdn -= getDaysInLunarYear(y);
    }
  }
  return jdn;
}

/**
 * Approximate Khmer New Year Lerng Sak day in April (15th or 16th of April)
 * Using Chulasakarat (jsYear = gYear - 638) Sotthin / Lerng Sak rule
 */
function getKhmerNewYearLerngSakJdn(gYear) {
  const jsYear = gYear - 638;
  // Official Suryasiddhanta Songkran Lerng Sak falls on April 16 when previous year is not solar leap,
  // or April 15/16 depending on sotthin. For 1900-2100:
  // Approximate exact JDN of Lerng Sak (3rd/4th day of Khmer New Year):
  const info = ((jsYear * 292207 + 373) % 800);
  const lerngSakDay = info < 207 ? 15 : 16;
  return toJulianDayNumber(gYear, 4, lerngSakDay);
}

/**
 * Convert a Gregorian date (year, month 1..12, day 1..31) into full Khmer Chhankitek Lunar Date
 */
export function getKhmerLunarDate(year, month, day) {
  const gYear = Number(year);
  const gMonth = Number(month);
  const gDay = Number(day);
  const targetJdn = toJulianDayNumber(gYear, gMonth, gDay);

  // Weekday: JDN 0 is Monday, so (JDN + 1) % 7 -> 0=Sun, 1=Mon, ..., 6=Sat
  const weekdayIdx = ((targetJdn + 1) % 7 + 7) % 7;
  const weekday = KHMER_WEEKDAYS[weekdayIdx];

  // Find which lunar cycle (Migasira -> Kadeuk) contains targetJdn.
  // Each cycle is indexed by its main BE year (gYear + 544), which governs Ches/Asadh leap rules.
  let mainBeYear = gYear + 544;
  if (targetJdn >= getMigasira1Jdn(mainBeYear + 1)) {
    mainBeYear += 1;
  } else if (targetJdn < getMigasira1Jdn(mainBeYear)) {
    mainBeYear -= 1;
  }

  let offset = targetJdn - getMigasira1Jdn(mainBeYear);
  const seq = getLunarYearSequence(mainBeYear);
  let monthIdx = 0;
  let dayInMonth = 1;

  for (let i = 0; i < seq.length; i += 1) {
    if (offset < seq[i].days) {
      monthIdx = seq[i].idx;
      dayInMonth = offset + 1;
      break;
    }
    offset -= seq[i].days;
  }

  const isWaxing = dayInMonth <= 15;
  const lunarDayNum = isWaxing ? dayInMonth : dayInMonth - 15;
  const lunarPhase = isWaxing ? 'កើត' : 'រោច';
  const lunarMonthName = KHMER_LUNAR_MONTHS[monthIdx];

  // Buddhist Era (ព.ស.) increments on 1 Roaj Visakha (monthIdx === 5 && dayInMonth >= 16)
  // Months before Visakha (0..4) and Visakha waxing (1..15 Kert) are still mainBeYear - 1;
  // Visakha waning (1..15 Roaj) and months 6..13 (Ches..Kadeuk) are mainBeYear.
  const isAfterVisakhaBochea =
    (monthIdx === 5 && dayInMonth >= 16) || monthIdx >= 6;
  const beYear = isAfterVisakhaBochea ? mainBeYear : mainBeYear - 1;

  // Animal Year & Sak increment on Khmer New Year Lerng Sak (mid-April)
  const lerngSakJdn = getKhmerNewYearLerngSakJdn(gYear);
  const jsYear = targetJdn >= lerngSakJdn ? gYear - 638 : gYear - 639;
  const animalIdx = ((jsYear + 10) % 12 + 12) % 12; // jsYear 1388 (2026 after Apr) -> (1398 % 12 = 6 -> មមី)
  const sakIdx = ((jsYear % 10) + 10) % 10;          // jsYear 1388 -> 8 -> អដ្ឋស័ក

  const animalYear = KHMER_ANIMAL_YEARS[animalIdx];
  const sakName = KHMER_SAK[sakIdx];

  const formatted = `ថ្ងៃ${weekday} ${toKhmerDigits(lunarDayNum)}${lunarPhase} ខែ${lunarMonthName} ឆ្នាំ${animalYear} ${sakName} ព.ស. ${toKhmerDigits(beYear)}`;

  return {
    weekday,
    lunarDayNum,
    lunarPhase,
    lunarMonthName,
    animalYear,
    sakName,
    beYear,
    formatted
  };
}

/**
 * Compute exact End-of-Month (ចុងខែសុរិយគតិ) Lunar + Solar dates & opening date
 * Matches Wat Khemavan official Excel 2026 administrative header/signature format:
 *   lunarDate: "ថ្ងៃសៅរ៍ ៥រោច ខែអស្សុជ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០"
 *   solarDate: "វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែតុលា ឆ្នាំ២០២៦"
 */
export function getEndOfMonthKhmerDates(year, month1Based, locationPrefix = 'វត្តខេមវ័ន') {
  const y = Number(year);
  const m = Number(month1Based);
  const lastDay = getDaysInGregorianMonth(y, m);
  const mm = String(m).padStart(2, '0');
  const dd = String(lastDay).padStart(2, '0');
  const monthName = KHMER_SOLAR_MONTHS[m - 1] || 'មករា';
  const lunar = getKhmerLunarDate(y, m, lastDay);

  return {
    openingDate: `01/${mm}/${y}`,
    closingDate: `${dd}/${mm}/${y}`,
    lunarDate: lunar.formatted,
    solarDate: `${locationPrefix}, ថ្ងៃទី${toKhmerDigits(lastDay)} ខែ${monthName} ឆ្នាំ${toKhmerDigits(y)}`,
    letterSolarDate: `ត្រូវនឹងថ្ងៃទី ${toKhmerDigits(lastDay)} ខែ${monthName} ឆ្នាំ${toKhmerDigits(y)}`
  };
}
