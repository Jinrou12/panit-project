import React, { useEffect, useRef, useState } from 'react';
import { Pencil } from 'lucide-react';
import KhmerJustifiedText from './KhmerJustifiedText';
import KhmerRichTextarea from './KhmerRichTextarea';
import MobileBottomSheetEditor, {
  MobileSheetMoneyInput,
  MobileSheetTextInput
} from './MobileBottomSheetEditor';
import { registerInlineEditFlusher } from '../utils/inlineEditGuard';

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

function addCommasToDigitRun(digits) {
  let out = '';
  for (let i = 0; i < digits.length; i += 1) {
    const fromRight = digits.length - i;
    if (i > 0 && fromRight % 3 === 0) out += ',';
    out += digits[i];
  }
  return out;
}

/**
 * Format integer runs of BOTH Khmer digits (០-៩) and Latin digits (0-9) with live thousands
 * commas while preserving currency symbols (៛, $), connectors (និង), and decimals (.50).
 */
export function formatLiveCurrencyTextCommas(rawText = '') {
  return String(rawText || '').replace(
    /([0-9០-៩][0-9០-៩,]*)(\.[0-9០-៩]*)?/g,
    (_, intPart, decPart = '') => {
      const digits = intPart.replace(/,/g, '');
      return addCommasToDigitRun(digits) + decPart;
    }
  );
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
  const editingRef = useRef(false);
  const draftRef = useRef(text || '');
  const textRef = useRef(text || '');
  const onCommitRef = useRef(onCommit);
  textRef.current = text || '';
  onCommitRef.current = onCommit;

  const updateDraft = (nextVal) => {
    draftRef.current = nextVal;
    setDraft(nextVal);
  };

  const openEditor = () => {
    if (disabled) return;
    const initial = text || '';
    draftRef.current = initial;
    editingRef.current = true;
    setDraft(initial);
    setEditing(true);
  };

  const commit = () => {
    if (!editingRef.current) return false;
    editingRef.current = false;
    setEditing(false);
    if (draftRef.current !== textRef.current) {
      onCommitRef.current(draftRef.current);
    }
    return true;
  };

  const cancel = () => {
    editingRef.current = false;
    setEditing(false);
  };

  const commitRef = useRef(commit);
  commitRef.current = commit;

  useEffect(() => {
    const unregister = registerInlineEditFlusher(() => {
      if (!editingRef.current) return false;
      return Boolean(commitRef.current());
    });
    return () => {
      unregister();
      if (editingRef.current) {
        commitRef.current();
      }
    };
  }, []);

  if (editing && !isMobile) {
    return (
      <div
        className="oa-inline-rich-editor-box oa-no-print"
        data-oa-active-edit="true"
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <KhmerRichTextarea
          label={label}
          value={draft}
          onChange={updateDraft}
          disabled={disabled}
        />
        <div className="oa-inline-rich-actions">
          <button type="button" className="oa-row-save-pill" onClick={commit}>
            ✓ រក្សាទុក
          </button>
          <button
            type="button"
            className="oa-row-cancel-pill"
            onClick={cancel}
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
    <>
      <div
        {...triggerProps}
        className={`${!disabled ? 'oa-inline-editable-block' : ''} ${
          editing && isMobile ? 'oa-m-cell-selected' : ''
        }`.trim()}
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

      {editing && isMobile && (
        <MobileBottomSheetEditor
          isOpen
          title={label || 'កែខ្លឹមសារកថាខណ្ឌ'}
          subtitle="គាំទ្រអក្សរដិត (B) និងអក្សរមូល"
          icon={<Pencil size={16} strokeWidth={2.2} />}
          onClose={cancel}
          onSave={commit}
        >
          <KhmerRichTextarea
            label=""
            value={draft}
            onChange={updateDraft}
            disabled={disabled}
          />
        </MobileBottomSheetEditor>
      )}
    </>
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
  onLiveChange = null,
  onCancel = null,
  autoCommaText = false,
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
  const editingRef = useRef(Boolean(autoEdit && !disabled));
  const draftRef = useRef('');
  const editableRef = useRef(null);
  const initialTextRef = useRef('');
  const finishGuardRef = useRef(false);
  const isComposingRef = useRef(false);

  const setDraftSynced = (nextVal) => {
    draftRef.current = nextVal;
    setDraft(nextVal);
  };

  const openEditor = () => {
    if (disabled) return;
    finishGuardRef.current = false;
    editingRef.current = true;
    if (numeric) {
      const n = Number(value);
      setDraftSynced(n ? String(n) : '');
    } else {
      const textVal = value === null || value === undefined ? '' : String(value);
      initialTextRef.current = textVal;
      setDraftSynced(textVal);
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
    if (editing && !numeric && editableRef.current) {
      const el = editableRef.current;
      el.textContent = initialTextRef.current;
      el.focus();
      try {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
      } catch {
        // ignore selection errors
      }
    }
  }, [editing, numeric]);

  const commit = () => {
    if (finishGuardRef.current || !editingRef.current) return false;
    finishGuardRef.current = true;
    editingRef.current = false;
    setEditing(false);
    if (onEditEnd) onEditEnd();
    if (numeric) {
      const safeNum = parseLiveCommaNumber(draftRef.current, allowDecimal);
      if (safeNum !== (Number(value) || 0)) {
        onCommit(safeNum);
      }
    } else {
      const rawText = editableRef.current ? editableRef.current.textContent || '' : draftRef.current;
      const trimmed = rawText.replace(/[\r\n]+/g, ' ').replace(/\u00A0/g, ' ').trim();
      const prev = value === null || value === undefined ? '' : String(value).trim();
      if (trimmed !== prev) {
        onCommit(trimmed);
      }
    }
    return true;
  };

  const cancel = () => {
    if (finishGuardRef.current) return;
    finishGuardRef.current = true;
    editingRef.current = false;
    setEditing(false);
    if (onCancel) onCancel();
    if (onEditEnd) onEditEnd();
  };

  const commitRef = useRef(commit);
  commitRef.current = commit;

  useEffect(() => {
    const unregister = registerInlineEditFlusher(() => {
      if (!editingRef.current || finishGuardRef.current) return false;
      return Boolean(commitRef.current());
    });
    return () => {
      unregister();
      if (editingRef.current && !finishGuardRef.current) {
        commitRef.current();
      }
    };
  }, []);

  const getEditableCaretOffset = (el) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return (el.textContent || '').length;
    const range = sel.getRangeAt(0);
    const pre = document.createRange();
    pre.selectNodeContents(el);
    pre.setEnd(range.endContainer, range.endOffset);
    return pre.toString().length;
  };

  const setEditableCaretOffset = (el, targetOffset) => {
    const sel = window.getSelection();
    if (!sel) return;
    const textNode = el.firstChild;
    const range = document.createRange();
    if (textNode && textNode.nodeType === Node.TEXT_NODE) {
      const clamped = Math.max(0, Math.min(targetOffset, textNode.textContent.length));
      range.setStart(textNode, clamped);
      range.collapse(true);
    } else {
      range.selectNodeContents(el);
      range.collapse(false);
    }
    sel.removeAllRanges();
    sel.addRange(range);
  };

  const applyLiveAutoCommaAndEmit = () => {
    if (!editableRef.current) return;
    const el = editableRef.current;
    let text = el.textContent || '';

    if (autoCommaText && !isComposingRef.current) {
      const caretOffset = getEditableCaretOffset(el);
      const sigBefore = text.slice(0, caretOffset).replace(/,/g, '').length;
      const formatted = formatLiveCurrencyTextCommas(text);
      if (formatted !== text) {
        el.textContent = formatted;
        let seen = 0;
        let pos = 0;
        while (pos < formatted.length && seen < sigBefore) {
          if (formatted[pos] !== ',') seen += 1;
          pos += 1;
        }
        setEditableCaretOffset(el, pos);
        text = formatted;
      }
    }

    draftRef.current = text;
    if (onLiveChange) {
      onLiveChange(text.replace(/[\r\n]+/g, ' ').replace(/\u00A0/g, ' '));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    } else if (autoCommaText && !numeric && e.key === 'Backspace' && editableRef.current) {
      const el = editableRef.current;
      const sel = window.getSelection();
      if (sel && sel.isCollapsed) {
        const text = el.textContent || '';
        const caret = getEditableCaretOffset(el);
        // If caret is immediately after a comma, delete the digit to the left of the comma smoothly
        if (caret >= 2 && text[caret - 1] === ',') {
          e.preventDefault();
          const withoutDigitAndComma = text.slice(0, caret - 2) + text.slice(caret);
          const sigBefore = text.slice(0, caret - 2).replace(/,/g, '').length;
          const formatted = formatLiveCurrencyTextCommas(withoutDigitAndComma);
          el.textContent = formatted;
          let seen = 0;
          let pos = 0;
          while (pos < formatted.length && seen < sigBefore) {
            if (formatted[pos] !== ',') seen += 1;
            pos += 1;
          }
          setEditableCaretOffset(el, pos);
          if (onLiveChange) {
            onLiveChange(formatted.replace(/[\r\n]+/g, ' ').replace(/\u00A0/g, ' '));
          }
        }
      }
    }
  };

  const handleEditablePaste = (e) => {
    e.preventDefault();
    const plain = (e.clipboardData?.getData('text/plain') || '').replace(/[\r\n]+/g, ' ');
    if (!plain) return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      const node = document.createTextNode(plain);
      range.insertNode(node);
      range.setStartAfter(node);
      range.setEndAfter(node);
      sel.removeAllRanges();
      sel.addRange(range);
      applyLiveAutoCommaAndEmit();
    }
  };

  if (editing && !isMobile) {
    if (numeric) {
      return (
        <span data-oa-active-edit="true" onBlur={commit}>
          <InlineCommaInput
            value={draft}
            allowDecimal={allowDecimal}
            align={align}
            placeholder={placeholder}
            autoFocus
            onChangeRaw={setDraftSynced}
            onKeyDown={handleKeyDown}
            style={inputStyle}
          />
        </span>
      );
    }

    return (
      <span
        ref={editableRef}
        data-oa-active-edit="true"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label={placeholder || 'កែអក្សរផ្ទាល់'}
        className={`oa-inline-paper-editable ${className}`.trim()}
        onCompositionStart={() => {
          isComposingRef.current = true;
        }}
        onCompositionEnd={() => {
          isComposingRef.current = false;
          applyLiveAutoCommaAndEmit();
        }}
        onInput={applyLiveAutoCommaAndEmit}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        onPaste={handleEditablePaste}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        style={{
          ...style,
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
    <>
      <Tag
        {...triggerProps}
        className={`${!disabled ? 'oa-inline-editable-cell' : ''} ${
          editing && isMobile ? 'oa-m-cell-selected' : ''
        } ${className}`.trim()}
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

      {editing && isMobile && (
        <MobileBottomSheetEditor
          isOpen
          title={placeholder ? `កែ — ${placeholder}` : 'កែខ្លឹមសារ'}
          icon={<Pencil size={16} strokeWidth={2.2} />}
          onClose={cancel}
          onSave={commit}
        >
          {numeric ? (
            <MobileSheetMoneyInput
              label={placeholder || 'ចំនួន'}
              value={draft}
              allowDecimal={allowDecimal}
              currency=""
              placeholder={placeholder || '0'}
              autoFocus
              onChangeRaw={setDraftSynced}
              onEnter={commit}
            />
          ) : (
            <MobileSheetTextInput
              label={placeholder || 'ខ្លឹមសារ'}
              value={draft}
              placeholder={placeholder || 'វាយខ្លឹមសារ...'}
              autoFocus
              onChange={(val) => {
                const next = autoCommaText ? formatLiveCurrencyTextCommas(val) : val;
                setDraftSynced(next);
                if (onLiveChange) onLiveChange(next);
              }}
              onEnter={commit}
            />
          )}
        </MobileBottomSheetEditor>
      )}
    </>
  );
}
