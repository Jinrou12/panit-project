import React, { useEffect, useRef } from 'react';
import {
  parseFormattedTextToHtml,
  serializeDomToFormattedText
} from '../utils/khmerUtils';

/**
 * Rule 13: Zero-Raw-Marker WYSIWYG Editor Guard
 * Uses contentEditable to display bold (<strong>) and Moul (<span data-fmt="moul">)
 * visually without ever showing **text** or ==text== markers inside the editor.
 */
export default function KhmerRichTextarea({
  label,
  value,
  onChange,
  disabled = false,
  placeholder = 'វាយបញ្ចូលខ្លឹមសារនៅទីនេះ...'
}) {
  const editorRef = useRef(null);
  const lastSerializedRef = useRef(value || '');

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastSerializedRef.current) {
      lastSerializedRef.current = value || '';
      el.innerHTML = parseFormattedTextToHtml(value || '');
    }
  }, [value]);

  useEffect(() => {
    const el = editorRef.current;
    if (el) {
      el.innerHTML = parseFormattedTextToHtml(value || '');
    }
  }, []);

  const syncFromDom = () => {
    const el = editorRef.current;
    if (!el || disabled) return;
    const serialized = serializeDomToFormattedText(el);
    lastSerializedRef.current = serialized;
    onChange(serialized);
  };

  const applyBoldFormat = (e) => {
    e.preventDefault();
    if (disabled) return;
    editorRef.current?.focus();
    document.execCommand('bold', false, null);
    syncFromDom();
  };

  const applyMoulFormat = (e) => {
    e.preventDefault();
    if (disabled) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!editorRef.current?.contains(range.commonAncestorContainer)) return;

    const selectedText = range.toString();
    if (!selectedText) return;

    const parentEl =
      range.commonAncestorContainer.nodeType === 1
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement;

    const existingMoul = parentEl?.closest?.('[data-fmt="moul"]');
    if (existingMoul && editorRef.current.contains(existingMoul)) {
      const textNode = document.createTextNode(existingMoul.textContent || '');
      existingMoul.replaceWith(textNode);
    } else {
      const span = document.createElement('span');
      span.setAttribute('data-fmt', 'moul');
      span.textContent = selectedText;
      range.deleteContents();
      range.insertNode(span);
    }
    syncFromDom();
  };

  const clearFormatting = (e) => {
    e.preventDefault();
    if (disabled) return;
    const el = editorRef.current;
    if (!el) return;
    const plain = el.innerText || '';
    el.textContent = plain;
    syncFromDom();
  };

  return (
    <div className="oa-form-field oa-col-span-2">
      {label && <label className="oa-field-label">{label}</label>}
      <div className="oa-wysiwyg-box">
        <div className="oa-wysiwyg-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              className="oa-wysiwyg-btn"
              onMouseDown={applyBoldFormat}
              disabled={disabled}
              title="អក្សរដិត (Ctrl+B)"
            >
              <strong>B</strong> ដិត
            </button>
            <button
              type="button"
              className="oa-wysiwyg-btn"
              onMouseDown={applyMoulFormat}
              disabled={disabled}
              title="ពុម្ពអក្សរមូល"
            >
              <span style={{ fontFamily: "'Khmer OS Muol Light', 'Moul', serif" }}>មូល</span>
            </button>
            <button
              type="button"
              className="oa-wysiwyg-btn"
              onMouseDown={clearFormatting}
              disabled={disabled}
              title="សម្អាតស្ទីលអក្សរ"
            >
              ធម្មតា
            </button>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--oa-text-muted)' }}>
            ហាយឡាយអក្សរ រួចចុច [B ដិត] ឬ [មូល]
          </span>
        </div>

        <div
          ref={editorRef}
          className="oa-wysiwyg-surface"
          contentEditable={!disabled}
          suppressContentEditableWarning
          onInput={syncFromDom}
          onBlur={syncFromDom}
          data-placeholder={placeholder}
          style={{
            opacity: disabled ? 0.65 : 1,
            cursor: disabled ? 'not-allowed' : 'text'
          }}
        />
      </div>
    </div>
  );
}

