import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const KHMER_TO_LATIN_DIGITS = {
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

export function normalizeNumericRaw(input, allowDecimal = false) {
  if (input === null || input === undefined) return '';
  let str = String(input)
    .replace(/[០-៩]/g, (ch) => KHMER_TO_LATIN_DIGITS[ch] || ch)
    .replace(/,/g, '')
    .trim();

  if (str === '') return '';

  let isNegative = false;
  if (str.startsWith('-')) {
    isNegative = true;
    str = str.slice(1);
  }

  if (allowDecimal) {
    str = str.replace(/[^0-9.]/g, '');
    const dotIdx = str.indexOf('.');
    if (dotIdx !== -1) {
      const intPart = str.slice(0, dotIdx);
      const decPart = str.slice(dotIdx + 1).replace(/\./g, '').slice(0, 2);
      const cleanInt = intPart.replace(/^0+(?=\d)/, '') || (intPart ? '0' : '0');
      return `${isNegative ? '-' : ''}${cleanInt}.${decPart}`;
    }
    const cleanInt = str.replace(/^0+(?=\d)/, '');
    return `${isNegative ? '-' : ''}${cleanInt}`;
  }

  str = str.replace(/[^0-9]/g, '');
  const cleanInt = str.replace(/^0+(?=\d)/, '');
  return `${isNegative ? '-' : ''}${cleanInt}`;
}

export function formatRawWithCommas(rawStr) {
  if (rawStr === '' || rawStr === null || rawStr === undefined) return '';
  const str = String(rawStr);
  if (str === '-') return '-';

  const isNegative = str.startsWith('-');
  const unsigned = isNegative ? str.slice(1) : str;
  const dotIdx = unsigned.indexOf('.');
  const intPart = dotIdx === -1 ? unsigned : unsigned.slice(0, dotIdx);
  const decPart = dotIdx === -1 ? null : unsigned.slice(dotIdx + 1);

  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = isNegative ? '-' : '';
  return decPart !== null ? `${sign}${groupedInt}.${decPart}` : `${sign}${groupedInt}`;
}

function externalValueToFormatted(value, allowDecimal) {
  if (value === '' || value === null || value === undefined) return '';
  const raw = normalizeNumericRaw(value, allowDecimal);
  return formatRawWithCommas(raw);
}

/**
 * Reusable Currency / Numeric Input with automatic thousand-separator commas (e.g. 119,788,325 / 2,679.58)
 * - Supports Khmer digits (០-៩) & Copy/Paste with commas
 * - Preserves cursor position during mid-number editing
 * - Uses numeric/decimal mobile keypads automatically
 */
export default function FormattedNumberInput({
  value,
  onValueChange,
  allowDecimal = false,
  disabled = false,
  placeholder = '0',
  ...rest
}) {
  const inputRef = useRef(null);
  const pendingNonCommaBeforeCaretRef = useRef(null);

  const [displayText, setDisplayText] = useState(() =>
    externalValueToFormatted(value, allowDecimal)
  );

  // Sync external prop changes (e.g. month switch, form reset, undo/redo) without breaking decimal typing
  useEffect(() => {
    if (value === '' || value === null || value === undefined) {
      if (displayText !== '') setDisplayText('');
      return;
    }

    const currentRaw = normalizeNumericRaw(displayText, allowDecimal);
    const incomingRaw = normalizeNumericRaw(value, allowDecimal);
    const currentNum = currentRaw === '' || currentRaw === '-' ? NaN : Number(currentRaw);
    const incomingNum = incomingRaw === '' || incomingRaw === '-' ? NaN : Number(incomingRaw);

    if (displayText === '' || currentNum !== incomingNum) {
      setDisplayText(formatRawWithCommas(incomingRaw));
    }
  }, [value, allowDecimal]);

  // Restore caret position smoothly after commas are inserted/removed
  useLayoutEffect(() => {
    const targetCount = pendingNonCommaBeforeCaretRef.current;
    if (targetCount === null || !inputRef.current) return;
    pendingNonCommaBeforeCaretRef.current = null;

    let seen = 0;
    let caretPos = displayText.length;
    for (let i = 0; i < displayText.length; i += 1) {
      if (seen >= targetCount) {
        caretPos = i;
        break;
      }
      if (displayText[i] !== ',') {
        seen += 1;
      }
    }
    try {
      inputRef.current.setSelectionRange(caretPos, caretPos);
    } catch {
      // ignore if input not focused
    }
  }, [displayText]);

  const handleChange = (e) => {
    const rawInput = e.target.value;
    const selStart = e.target.selectionStart ?? rawInput.length;

    // Count meaningful numeric chars before caret
    const beforeCaret = rawInput.slice(0, selStart);
    const meaningfulBefore = normalizeNumericRaw(beforeCaret, allowDecimal).length;

    const normalizedRaw = normalizeNumericRaw(rawInput, allowDecimal);
    const formatted = formatRawWithCommas(normalizedRaw);

    pendingNonCommaBeforeCaretRef.current = meaningfulBefore;
    setDisplayText(formatted);

    if (onValueChange) {
      const numericVal =
        normalizedRaw === '' || normalizedRaw === '-' ? 0 : Number(normalizedRaw) || 0;
      onValueChange(normalizedRaw, numericVal);
    }
  };

  const handleBlur = (e) => {
    // Clean trailing decimal point (e.g. "2,679." -> "2,679") on blur
    if (displayText.endsWith('.')) {
      const cleaned = displayText.slice(0, -1);
      setDisplayText(cleaned);
    }
    if (rest.onBlur) rest.onBlur(e);
  };

  return (
    <input
      {...rest}
      ref={inputRef}
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      autoComplete="off"
      disabled={disabled}
      placeholder={placeholder}
      value={displayText}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
}

