// ============================================================================
// Khmer Numerals, Currency Formatting, Coeng-Safe Tokenizer & Rich Text Engine
// ============================================================================

const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
const KHMER_ONES_WORDS = ['', 'មួយ', 'ពីរ', 'បី', 'បួន', 'ប្រាំ', 'ប្រាំមួយ', 'ប្រាំពីរ', 'ប្រាំបី', 'ប្រាំបួន'];
const KHMER_TENS_WORDS = ['', 'ដប់', 'ម្ភៃ', 'សាមសិប', 'សែសិប', 'ហាសិប', 'ហុកសិប', 'ចិតសិប', 'ប៉ែតសិប', 'កៅសិប'];

export function toKhmerDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/[0-9]/g, (d) => KHMER_DIGITS[Number(d)]);
}

export function fromKhmerDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/[០-៩]/g, (d) => String(KHMER_DIGITS.indexOf(d)));
}

function threeDigitsToKhmerWords(num) {
  const n = Math.floor(Math.abs(num)) % 1000;
  if (n === 0) return '';
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  const tens = Math.floor(rem / 10);
  const ones = rem % 10;

  let out = '';
  if (hundreds > 0) out += `${KHMER_ONES_WORDS[hundreds]}រយ`;
  if (tens > 0) out += KHMER_TENS_WORDS[tens];
  if (ones > 0) out += KHMER_ONES_WORDS[ones];
  return out;
}

/**
 * Convert non-negative integer into authentic Cambodian administrative Khmer words
 * (matches Wat Khemavan official Word style, e.g. 2,855,000 -> "ពីរលាន ប្រាំបីរយហាសិបប្រាំពាន់").
 */
export function integerToKhmerWords(amount) {
  const n = Math.round(Math.abs(Number(amount) || 0));
  if (n === 0) return 'សូន្យ';

  const parts = [];
  const billions = Math.floor(n / 1000000000);
  const millions = Math.floor((n % 1000000000) / 1000000);
  const thousands = Math.floor((n % 1000000) / 1000);
  const units = n % 1000;

  if (billions > 0) parts.push(`${threeDigitsToKhmerWords(billions)}ប៊ីលាន`);
  if (millions > 0) parts.push(`${threeDigitsToKhmerWords(millions)}លាន`);
  if (thousands > 0) parts.push(`${threeDigitsToKhmerWords(thousands)}ពាន់`);
  if (units > 0) parts.push(threeDigitsToKhmerWords(units));

  return parts.join(' ');
}

/**
 * Format Riel and/or USD totals into Khmer numeral string and Khmer administrative words
 * for monthly Budget Request Letters (លិខិតស្នើសុំថវិកា).
 */
export function formatBudgetRequestAmount(rielAmount = 0, usdAmount = 0) {
  const riel = Math.round(Math.max(0, Number(rielAmount) || 0));
  const usd = Number(Math.max(0, Number(usdAmount) || 0).toFixed(2));

  const formatUsdWords = (u) => {
    const whole = Math.floor(u);
    const cents = Math.round((u - whole) * 100);
    if (cents > 0) {
      return `${integerToKhmerWords(whole)}ដុល្លារ ${integerToKhmerWords(cents)}សេន`;
    }
    return `${integerToKhmerWords(whole)}ដុល្លារគត់`;
  };

  if (riel > 0 && usd > 0) {
    return {
      amountNumbers: `${formatRiel(riel, true)} និង ${formatUsd(usd, true)}`,
      amountWords: `${integerToKhmerWords(riel)}រៀល និង ${formatUsdWords(usd)}`
    };
  }
  if (usd > 0) {
    return {
      amountNumbers: formatUsd(usd, true),
      amountWords: formatUsdWords(usd)
    };
  }
  return {
    amountNumbers: formatRiel(riel, true),
    amountWords: `${integerToKhmerWords(riel)}រៀលគត់`
  };
}

/**
 * Parse a user-typed currency text (Khmer or Latin digits, Riel / USD / both, including 0)
 * into structured Riel/USD values plus formatted Khmer numeral string & Khmer administrative words.
 */
export function parseAmountTextToValues(rawText = '') {
  const normalized = fromKhmerDigits(String(rawText || '')).trim();
  if (!normalized) {
    return {
      riel: 0,
      usd: 0,
      formattedNumbers: '០ ៛',
      formattedWords: 'សូន្យរៀលគត់'
    };
  }

  const usdMatch = normalized.match(
    /\$\s*([0-9][0-9,]*(?:\.[0-9]*)?)|([0-9][0-9,]*(?:\.[0-9]*)?)\s*(?:\$|ដុល្លារ|ដុល្លា|USD)/i
  );
  const rielMatch = normalized.match(
    /([0-9][0-9,]*(?:\.[0-9]*)?)\s*(?:៛|រៀល|KHR)/i
  );

  if (usdMatch || rielMatch) {
    const hasUsd = Boolean(usdMatch);
    const hasRiel = Boolean(rielMatch);
    const usdVal = hasUsd
      ? Number((usdMatch[1] || usdMatch[2] || '0').replace(/,/g, '')) || 0
      : 0;
    const rielVal = hasRiel
      ? Number((rielMatch[1] || '0').replace(/,/g, '')) || 0
      : 0;

    if (rielVal === 0 && usdVal === 0) {
      if (hasUsd && !hasRiel) {
        return {
          riel: 0,
          usd: 0,
          formattedNumbers: '$០',
          formattedWords: 'សូន្យដុល្លារគត់'
        };
      }
      return {
        riel: 0,
        usd: 0,
        formattedNumbers: '០ ៛',
        formattedWords: 'សូន្យរៀលគត់'
      };
    }

    const formatted = formatBudgetRequestAmount(rielVal, usdVal);
    return {
      riel: Math.round(Math.max(0, rielVal)),
      usd: Number(Math.max(0, usdVal).toFixed(2)),
      formattedNumbers: formatted.amountNumbers,
      formattedWords: formatted.amountWords
    };
  }

  // Plain number without currency symbol defaults to Riel
  const plain = normalized.replace(/,/g, '').replace(/\s+/g, '');
  if (/^[0-9]+(?:\.[0-9]*)?$/.test(plain)) {
    const num = Number(plain);
    if (Number.isFinite(num)) {
      const formatted = formatBudgetRequestAmount(num, 0);
      return {
        riel: Math.round(Math.max(0, num)),
        usd: 0,
        formattedNumbers: formatted.amountNumbers,
        formattedWords: formatted.amountWords
      };
    }
  }
  return null;
}

/**
 * Parse a user-edited amount string (Khmer or Latin digits, Riel / USD / both)
 * into updated Khmer words. Returns null if the text cannot be parsed as a currency amount.
 */
export function deriveKhmerWordsFromAmountText(rawText = '') {
  const parsed = parseAmountTextToValues(rawText);
  return parsed ? parsed.formattedWords : null;
}

const KHMER_WORD_TOKENS = [
  // Multi-syllable compound digits MUST appear before single digits
  { word: 'ប្រាំបួន', kind: 'digit', val: 9 },
  { word: 'ប្រាំបី', kind: 'digit', val: 8 },
  { word: 'ប្រាំពីរ', kind: 'digit', val: 7 },
  { word: 'ប្រាំមួយ', kind: 'digit', val: 6 },
  { word: 'ប៊ីលាន', kind: 'scale', val: 1000000000 },
  { word: 'សាមសិប', kind: 'ten', val: 30 },
  { word: 'សែសិប', kind: 'ten', val: 40 },
  { word: 'ហាសិប', kind: 'ten', val: 50 },
  { word: 'ហុកសិប', kind: 'ten', val: 60 },
  { word: 'ចិតសិប', kind: 'ten', val: 70 },
  { word: 'ប៉ែតសិប', kind: 'ten', val: 80 },
  { word: 'កៅសិប', kind: 'ten', val: 90 },
  { word: 'សូន្យ', kind: 'digit', val: 0 },
  { word: 'ប្រាំ', kind: 'digit', val: 5 },
  { word: 'មួយ', kind: 'digit', val: 1 },
  { word: 'ពីរ', kind: 'digit', val: 2 },
  { word: 'បួន', kind: 'digit', val: 4 },
  { word: 'ម្ភៃ', kind: 'ten', val: 20 },
  { word: 'ដប់', kind: 'ten', val: 10 },
  { word: 'លាន', kind: 'scale', val: 1000000 },
  { word: 'សែន', kind: 'subscale', val: 100000 },
  { word: 'ម៉ឺន', kind: 'subscale', val: 10000 },
  { word: 'ពាន់', kind: 'subscale', val: 1000 },
  { word: 'រយ', kind: 'hundred', val: 100 },
  { word: 'បី', kind: 'digit', val: 3 }
];

/**
 * Parse a single Khmer number phrase (without currency words) into a non-negative number.
 * Supports modern 3-digit grouping (លាន/ពាន់/រយ) and traditional scales (សែន/ម៉ឺន).
 * Returns null if no Khmer number word was found.
 */
export function parseKhmerNumberPhrase(phrase = '') {
  const s = String(phrase || '').replace(/\s+/g, '');
  if (!s) return null;

  let i = 0;
  let total = 0;
  let group = 0;
  let current = 0;
  let sawAny = false;

  while (i < s.length) {
    let matched = null;
    for (const tok of KHMER_WORD_TOKENS) {
      if (s.startsWith(tok.word, i)) {
        matched = tok;
        break;
      }
    }

    if (!matched) {
      i += 1;
      continue;
    }

    sawAny = true;
    i += matched.word.length;

    if (matched.kind === 'digit') {
      current += matched.val;
    } else if (matched.kind === 'ten') {
      current += matched.val;
    } else if (matched.kind === 'hundred') {
      const mult = current > 0 ? current : 1;
      group += mult * 100;
      current = 0;
    } else if (matched.kind === 'subscale') {
      const chunk = group + current;
      const mult = chunk > 0 ? chunk : 1;
      total += mult * matched.val;
      group = 0;
      current = 0;
    } else if (matched.kind === 'scale') {
      const chunk = group + current;
      if (chunk > 0) {
        total += chunk * matched.val;
      } else if (total > 0 && total < matched.val) {
        total *= matched.val;
      } else {
        total += matched.val;
      }
      group = 0;
      current = 0;
    }
  }

  if (!sawAny) return null;
  return total + group + current;
}

/**
 * Parse Khmer administrative currency words (Riel, USD, cents, or mixed "…រៀល និង …ដុល្លារ")
 * into structured amounts + Khmer numeral string for live 2-way sync.
 */
export function parseKhmerWordsToAmounts(rawWords = '') {
  const text = String(rawWords || '').trim();
  if (!text) return null;

  // Allow direct numeric fallback if user accidentally types digits inside words field
  const cleanText = text.replace(/[()]/g, '').trim();
  if (!cleanText) return null;

  const segments = cleanText.split(/និង/).map((seg) => seg.trim()).filter(Boolean);
  let riel = 0;
  let usd = 0;
  let hasRiel = false;
  let hasUsd = false;
  let sawNumber = false;

  for (const seg of segments) {
    const isUsdSeg = /ដុល្លារ|ដុល្លា|សេន|USD|\$/i.test(seg);
    const isRielSeg = /រៀល|KHR|៛/i.test(seg);

    if (isUsdSeg) {
      const parts = seg.split(/ដុល្លារ|ដុល្លា/i);
      const dollarPart = parts[0] || '';
      const centPart = parts[1] || '';

      const wholeDollars = parseKhmerNumberPhrase(dollarPart);
      let cents = 0;
      if (/សេន/.test(centPart)) {
        const parsedCents = parseKhmerNumberPhrase(centPart.split(/សេន/)[0]);
        if (parsedCents !== null) {
          cents = Math.min(99, Math.max(0, parsedCents));
          sawNumber = true;
        }
      }
      if (wholeDollars !== null) {
        usd += wholeDollars + cents / 100;
        hasUsd = true;
        sawNumber = true;
      } else if (cents > 0) {
        usd += cents / 100;
        hasUsd = true;
        sawNumber = true;
      }
    } else if (isRielSeg) {
      const rielPart = seg.split(/រៀល|KHR|៛/i)[0] || seg;
      const val = parseKhmerNumberPhrase(rielPart);
      if (val !== null) {
        riel += val;
        hasRiel = true;
        sawNumber = true;
      }
    } else {
      const val = parseKhmerNumberPhrase(seg);
      if (val !== null) {
        riel += val;
        hasRiel = true;
        sawNumber = true;
      }
    }
  }

  if (!sawNumber) return null;

  const cleanRiel = Math.round(Math.max(0, riel));
  const cleanUsd = Number(Math.max(0, usd).toFixed(2));

  if (cleanRiel === 0 && cleanUsd === 0) {
    if (hasUsd && !hasRiel) {
      return {
        riel: 0,
        usd: 0,
        formattedNumbers: '$០',
        formattedWords: 'សូន្យដុល្លារគត់'
      };
    }
    return {
      riel: 0,
      usd: 0,
      formattedNumbers: '០ ៛',
      formattedWords: 'សូន្យរៀលគត់'
    };
  }

  const formatted = formatBudgetRequestAmount(cleanRiel, cleanUsd);
  return {
    riel: cleanRiel,
    usd: cleanUsd,
    formattedNumbers: formatted.amountNumbers,
    formattedWords: formatted.amountWords
  };
}

export function formatRiel(amount, useKhmerDigits = false) {
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString('en-US', { maximumFractionDigits: 0 });
  return `${useKhmerDigits ? toKhmerDigits(formatted) : formatted}\u00A0៛`;
}

export function formatUsd(amount, useKhmerDigits = false) {
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });
  return `$${useKhmerDigits ? toKhmerDigits(formatted) : formatted}`;
}

/**
 * Excel 2026 authentic Riel format: "173,957,425 រៀល"
 */
export function formatRielWord(amount, blankIfZero = false) {
  const num = Number(amount) || 0;
  if (blankIfZero && num === 0) return '';
  const formatted = num.toLocaleString('en-US', { maximumFractionDigits: 0 });
  return `${formatted}\u00A0រៀល`;
}

/**
 * Excel 2026 authentic USD accounting format:
 * - alwaysTwoDecimals=true for balance columns ($6,824.58)
 * - dashIfZero=true renders "$ -" matching Excel accounting zero cells
 */
export function formatUsdExcel(amount, alwaysTwoDecimals = false, dashIfZero = false) {
  const num = Number(amount) || 0;
  if (num === 0) {
    if (dashIfZero) return '$\u00A0-';
    return alwaysTwoDecimals ? '$0.00' : '';
  }
  const absFormatted = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: alwaysTwoDecimals ? 2 : num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });
  return num < 0 ? `-$${absFormatted}` : `$${absFormatted}`;
}

/**
 * Excel 2026 authentic 3-digit voucher number format (00## -> "001", "022", "066")
 */
export function formatVoucherNo(rawNo) {
  const s = String(rawNo ?? '').trim();
  if (!s) return '';
  if (/^\d+$/.test(s)) {
    return s.padStart(3, '0');
  }
  return s;
}

/**
 * Convert month key like "តុលា ២០២៦" or "ដើមខែមេសា ២០២៥" into "ខែតុលា ឆ្នាំ២០២៦"
 */
export function formatKhmerMonthTitle(monthKey = '', fallbackYearKh = '') {
  const parts = String(monthKey).trim().split(/\s+/);
  const mPart = parts[0] || '';
  const yPart = parts[1] || fallbackYearKh;
  const mLabel = mPart.includes('ខែ') ? mPart : `ខែ${mPart}`;
  return yPart ? `${mLabel} ឆ្នាំ${yPart}` : mLabel;
}

/**
 * Rule 12: Coeng-safe Khmer cluster splitter (never breaks '\u17D2' subscript clusters)
 */
export function tokenizeKhmerWordsSafe(text) {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter('km', { granularity: 'word' });
    const raw = Array.from(segmenter.segment(text), (s) => s.segment);
    // Merge any segment that starts with Coeng (\u17D2) or dependent vowel into previous token
    const merged = [];
    for (const seg of raw) {
      if (
        merged.length > 0 &&
        /^[\u17B6-\u17D3\u17DD]/.test(seg)
      ) {
        merged[merged.length - 1] += seg;
      } else {
        merged.push(seg);
      }
    }
    return merged;
  }
  return text.split(/(\s+)/).filter(Boolean);
}

/**
 * Rule 13: Zero-Raw-Marker WYSIWYG Editor Serializer & Parser
 * Storage format uses **bold** and ==moul== strictly behind the scenes,
 * while the contentEditable surface only shows visual <strong> and <span data-fmt="moul">.
 */
export function parseFormattedTextToHtml(rawText) {
  if (!rawText) return '';
  const escaped = String(rawText)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Convert ==moul== to <span data-fmt="moul">...</span>
  // Convert **bold** to <strong>...</strong>
  return escaped
    .replace(/==(.+?)==/g, '<span data-fmt="moul">$1</span>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
}

export function serializeDomToFormattedText(rootNode) {
  if (!rootNode) return '';

  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.nodeValue || '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }
    const tag = node.tagName.toLowerCase();
    if (tag === 'br') return '\n';

    let inner = '';
    for (const child of node.childNodes) {
      inner += walk(child);
    }

    if (node.getAttribute('data-fmt') === 'moul') {
      return inner ? `==${inner}==` : '';
    }
    if (tag === 'strong' || tag === 'b') {
      return inner ? `**${inner}**` : '';
    }
    if (tag === 'div' || tag === 'p') {
      return inner.endsWith('\n') ? inner : `${inner}\n`;
    }
    return inner;
  }

  return walk(rootNode).replace(/\n+$/, '');
}

