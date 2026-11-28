// ============================================================================
// Khmer Numerals, Currency Formatting, Coeng-Safe Tokenizer & Rich Text Engine
// ============================================================================

const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

export function toKhmerDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/[0-9]/g, (d) => KHMER_DIGITS[Number(d)]);
}

export function formatRiel(amount, useKhmerDigits = false) {
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString('en-US', { maximumFractionDigits: 0 });
  return `${useKhmerDigits ? toKhmerDigits(formatted) : formatted} ៛`;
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
  return `${formatted} រៀល`;
}

/**
 * Excel 2026 authentic USD accounting format:
 * - alwaysTwoDecimals=true for balance columns ($6,824.58)
 * - dashIfZero=true renders "$ -" matching Excel accounting zero cells
 */
export function formatUsdExcel(amount, alwaysTwoDecimals = false, dashIfZero = false) {
  const num = Number(amount) || 0;
  if (num === 0) {
    if (dashIfZero) return '$ -';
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

