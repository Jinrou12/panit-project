import React, { useEffect, useRef, useState } from 'react';
import KhmerJustifiedText from './KhmerJustifiedText';
import KhmerRichTextarea from './KhmerRichTextarea';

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

export function sanitizeNumericRaw(raw, allowDecimal = false) {
  let s = String(raw ?? '').replace(/[០-៩]/g, (ch) => KHMER_TO_ASCII[ch] || ch);
  s = s.replace(/,/g, '').replace(/\s+/g, '');
  if (allowDecimal) {
    s = s.replace(/[^0-9.]/g, '');
    const firstDot = s.indexOf('.');
    if (firstDot !== -1) {
      s = s.slice(0, firstDot + 1) + s.slice(firstDot + 1).replace(/\./g, '');
    }
  } else {
    s = s.replace(/[^0-9]/g, '');
  }
  return s;
}

export function formatLiveComma(raw, allowDecimal = false) {
  const clean = sanitizeNumericRaw(raw, allowDecimal);
  if (!clean) return '';
  if (allowDecimal && clean.includes('.')) {
    const [intPart, decPart] = clean.split('.');
    const intFormatted = intPart
      ? intPart.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      : '0';
    return `${intFormatted}.${decPart}`;
  }
  return clean.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function parseLiveCommaNumber(raw, allowDecimal = false) {
  const clean = sanitizeNumericRaw(raw, allowDecimal);
  if (!clean || clean === '.') return 0;
  const num = Number(clean);
  return Number.isFinite(num) ? num : 0;
}

/**
 * Controlled numeric input for Full-Row Inline Editing with LIVE auto-comma (,) formatting
 * and accurate cursor preservation (e.g. 2860000 -> 2,860,000 while typing).
 */
export function InlineCommaInput({
  value,
  onChangeRaw,
  allowDecimal = false,
  align = 'right',
  placeholder = '',
  autoFocus = false,
  onKeyDown,
  style = {}
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [autoFocus]);

  const formatted = formatLiveComma(value, allowDecimal);

  const handleChange = (e) => {
    const el = e.target;
    const rawTyped = el.value;
    const selStart = el.selectionStart ?? rawTyped.length;

    // Count significant numeric characters before cursor to restore caret accurately
    const charsBefore = sanitizeNumericRaw(rawTyped.slice(0, selStart), allowDecimal).length;
    const nextRaw = sanitizeNumericRaw(rawTyped, allowDecimal);
    const nextFormatted = formatLiveComma(nextRaw, allowDecimal);

    onChangeRaw(nextRaw);

    requestAnimationFrame(() => {
      if (!inputRef.current) return;
      let seen = 0;
      let pos = 0;
      while (pos < nextFormatted.length && seen < charsBefore) {
        if (nextFormatted[pos] !== ',') seen += 1;
        pos += 1;
      }
      inputRef.current.setSelectionRange(pos, pos);
    });
  };

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      className="oa-inline-paper-input oa-no-print"
      value={formatted}
      placeholder={placeholder}
      onChange={handleChange}
      onKeyDown={onKeyDown}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      style={{ textAlign: align, ...style }}
    />
  );
}

/** Small focused text input used inside Full-Row Inline Editing */
export function InlineTextInput({
  value,
  onChange,
  align = 'left',
  placeholder = '',
  autoFocus = false,
  onKeyDown,
  style = {}
}) {
  const ref = useRef(null);
  useEffect(() => {
    if (autoFocus && ref.current) {
      ref.current.focus();
      ref.current.select();
    }
  }, [autoFocus]);

  return (
    <input
      ref={ref}
      type="text"
      className="oa-inline-paper-input oa-no-print"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      style={{ textAlign: align, ...style }}
    />
  );
}

/**
 * Multi-line WYSIWYG Paragraph Block directly on the A4 Paper (Rule 13: Zero raw markers).
 * Double-Click (PC) or Tap (Mobile) opens KhmerRichTextarea inline right over the paragraph.
 */
export function InlinePaperRichBlock({
  text,
  onCommit,
  noIndent = false,
  disabled = false,
  isMobile = false,
  label = 'កែខ្លឹមសារកថាខណ្ឌ'
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text || '');

  const openEditor = () => {
    if (disabled) return;
    setDraft(text || '');
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    if (draft !== text) {
      onCommit(draft);
    }
  };

  if (editing) {
    return (
      <div
        className="oa-inline-rich-editor-box oa-no-print"
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <KhmerRichTextarea
          label={label}
          value={draft}
          onChange={setDraft}
          disabled={disabled}
        />
        <div className="oa-inline-rich-actions">
          <button type="button" className="oa-row-save-pill" onClick={commit}>
            ✓ រក្សាទុក
          </button>
          <button
            type="button"
            className="oa-row-cancel-pill"
            onClick={() => setEditing(false)}
          >
            ✕ បោះបង់
          </button>
        </div>
      </div>
    );
  }

  const triggerProps = disabled
    ? {}
    : isMobile
      ? {
          onClick: (e) => {
            e.stopPropagation();
            openEditor();
          }
        }
      : {
          onDoubleClick: (e) => {
            e.stopPropagation();
            openEditor();
          }
        };

  return (
    <div
      {...triggerProps}
      className={!disabled ? 'oa-inline-editable-block' : ''}
      title={
        disabled
          ? undefined
          : isMobile
            ? 'ចុចដើម្បីកែកថាខណ្ឌ'
            : 'Double-Click ដើម្បីកែកថាខណ្ឌ (គាំទ្រអក្សរដិត/មូល)'
      }
    >
      <KhmerJustifiedText text={text} noIndent={noIndent} />
    </div>
  );
}

/**
 * Standalone Excel/Word-style Inline Editable Cell directly on the A4 Paper
 * (used for signatures, dates, and single-cell fields; supports live auto-comma when numeric).
 */
export default function InlinePaperCell({
  value,
  display,
  onCommit,
  numeric = false,
  allowDecimal = false,
  align = 'left',
  placeholder = '',
  disabled = false,
  isMobile = false,
  autoEdit = false,
  onEditEnd,
  className = '',
  style = {},
  inputStyle = {},
  as = 'span'
}) {
  const [editing, setEditing] = useState(Boolean(autoEdit && !disabled));
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);

  const openEditor = () => {
    if (disabled) return;
    if (numeric) {
      const n = Number(value);
      setDraft(n ? String(n) : '');
    } else {
      setDraft(value === null || value === undefined ? '' : String(value));
    }
    setEditing(true);
  };

  useEffect(() => {
    if (autoEdit && !disabled) {
      openEditor();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoEdit]);

  useEffect(() => {
    if (editing && !numeric && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing, numeric]);

  const commit = () => {
    setEditing(false);
    if (onEditEnd) onEditEnd();
    if (numeric) {
      const safeNum = parseLiveCommaNumber(draft, allowDecimal);
      if (safeNum !== (Number(value) || 0)) {
        onCommit(safeNum);
      }
    } else {
      const trimmed = draft.trim();
      const prev = value === null || value === undefined ? '' : String(value).trim();
      if (trimmed !== prev) {
        onCommit(trimmed);
      }
    }
  };

  const cancel = () => {
    setEditing(false);
    if (onEditEnd) onEditEnd();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
  };

  if (editing) {
    if (numeric) {
      return (
        <span onBlur={commit}>
          <InlineCommaInput
            value={draft}
            allowDecimal={allowDecimal}
            align={align}
            placeholder={placeholder}
            autoFocus
            onChangeRaw={setDraft}
            onKeyDown={handleKeyDown}
            style={inputStyle}
          />
        </span>
      );
    }

    return (
      <input
        ref={inputRef}
        type="text"
        className="oa-inline-paper-input oa-no-print"
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        style={{
          textAlign: align,
          ...inputStyle
        }}
      />
    );
  }

  const Tag = as;
  const triggerProps = disabled
    ? {}
    : isMobile
      ? {
          onClick: (e) => {
            e.stopPropagation();
            openEditor();
          }
        }
      : {
          onDoubleClick: (e) => {
            e.stopPropagation();
            openEditor();
          }
        };

  return (
    <Tag
      {...triggerProps}
      className={`${!disabled ? 'oa-inline-editable-cell' : ''} ${className}`.trim()}
      title={
        disabled
          ? undefined
          : isMobile
            ? 'ចុចដើម្បីកែផ្ទាល់'
            : 'Double-Click ដើម្បីកែផ្ទាល់'
      }
      style={style}
    >
      {display !== undefined && display !== null && display !== '' ? (
        display
      ) : (
        <span className="oa-inline-empty-placeholder oa-no-print">{placeholder || '\u00A0'}</span>
      )}
    </Tag>
  );
}
