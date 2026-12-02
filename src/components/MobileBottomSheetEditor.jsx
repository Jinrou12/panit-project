import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { formatLiveComma, sanitizeNumericRaw } from './InlinePaperCell';

/**
 * Tactile 16px Mobile Text Input (prevents iOS Safari auto-zoom on focus)
 */
export function MobileSheetTextInput({
  label,
  value,
  onChange,
  placeholder = '',
  autoFocus = false,
  inputMode = 'text',
  onEnter = null
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!autoFocus || !ref.current) return undefined;
    const t = window.setTimeout(() => {
      if (ref.current) {
        ref.current.focus();
      }
    }, 120);
    return () => window.clearTimeout(t);
  }, [autoFocus]);

  return (
    <label className="oa-mbs-field">
      {label && <span className="oa-mbs-label">{label}</span>}
      <input
        ref={ref}
        type="text"
        inputMode={inputMode}
        className="oa-mbs-input"
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onEnter) {
            e.preventDefault();
            onEnter();
          }
        }}
      />
    </label>
  );
}

/**
 * Tactile 16px Mobile Currency Input with automatic numeric keypad & live thousands commas (,)
 */
export function MobileSheetMoneyInput({
  label,
  value,
  onChangeRaw,
  allowDecimal = false,
  currency = '៛',
  placeholder = '0',
  autoFocus = false,
  onEnter = null
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (!autoFocus || !inputRef.current) return undefined;
    const t = window.setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 120);
    return () => window.clearTimeout(t);
  }, [autoFocus]);

  const formatted = formatLiveComma(value, allowDecimal);

  const handleChange = (e) => {
    const el = e.target;
    const rawTyped = el.value;
    const selStart = el.selectionStart ?? rawTyped.length;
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
    <label className="oa-mbs-field">
      {label && <span className="oa-mbs-label">{label}</span>}
      <div className="oa-mbs-money-wrap">
        <input
          ref={inputRef}
          type="text"
          inputMode={allowDecimal ? 'decimal' : 'numeric'}
          className="oa-mbs-input oa-mbs-money-input"
          value={formatted}
          placeholder={placeholder}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onEnter) {
              e.preventDefault();
              onEnter();
            }
          }}
        />
        {currency && <span className="oa-mbs-currency-tag">{currency}</span>}
      </div>
    </label>
  );
}

/**
 * Tactile Mobile Segmented Option Picker (e.g. ចំណូល / ចំណាយ, Payment Status)
 */
export function MobileSheetSegment({ label, value, options = [], onChange }) {
  return (
    <div className="oa-mbs-field">
      {label && <span className="oa-mbs-label">{label}</span>}
      <div
        className="oa-mbs-segment"
        style={{ gridTemplateColumns: `repeat(${Math.max(2, options.length)}, minmax(0, 1fr))` }}
        role="radiogroup"
      >
        {options.map((opt) => {
          const isActive = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              className={`oa-mbs-seg-opt ${opt.tone ? `oa-tone-${opt.tone}` : ''} ${
                isActive ? 'oa-is-active' : ''
              }`}
              onClick={() => onChange(opt.value)}
            >
              {opt.icon && <span className="oa-mbs-seg-icon">{opt.icon}</span>}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Native-Feel Mobile Bottom Sheet Editor (/mobile ONLY — zero impact on PC)
 * Slides up smoothly from the bottom of the screen with 16px touch-friendly controls,
 * preventing iOS/Android auto-zoom and keyboard obstruction when editing scaled A4 papers.
 */
export default function MobileBottomSheetEditor({
  isOpen,
  title = 'កែទិន្នន័យ',
  subtitle = '',
  icon = null,
  onClose,
  onSave,
  onSaveAndContinue = null,
  onDelete = null,
  saveLabel = 'រក្សាទុក',
  continueLabel = 'រក្សាទុក & បន្ត',
  children
}) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const backdropDownRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (onCloseRef.current) onCloseRef.current();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;
  const portalHost = document.getElementById('ocean-admin-app') || document.body;

  return createPortal(
    <div
      className="oa-mbs-backdrop oa-no-print"
      data-oa-active-edit="true"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onPointerDown={(e) => {
        backdropDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (backdropDownRef.current && e.target === e.currentTarget && onCloseRef.current) {
          onCloseRef.current();
        }
        backdropDownRef.current = false;
      }}
    >
      <div className="oa-mbs-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="oa-mbs-handle-row" aria-hidden="true">
          <span className="oa-mbs-handle" />
        </div>

        <header className="oa-mbs-header">
          <div className="oa-mbs-title-wrap">
            {icon && <span className="oa-mbs-title-icon">{icon}</span>}
            <div className="oa-mbs-title-texts">
              <h3 className="oa-mbs-title">{title}</h3>
              {subtitle && <p className="oa-mbs-subtitle">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            className="oa-mbs-close-btn"
            onClick={() => onClose && onClose()}
            aria-label="បិទ"
          >
            <X size={18} strokeWidth={2.4} />
          </button>
        </header>

        <div className="oa-mbs-body">{children}</div>

        <footer className="oa-mbs-footer">
          {onDelete && (
            <button
              type="button"
              className="oa-mbs-btn oa-mbs-btn-delete"
              onClick={onDelete}
              title="លុបជួរនេះ"
            >
              <Trash2 size={16} strokeWidth={2.2} />
              <span>លុប</span>
            </button>
          )}

          <div className="oa-mbs-footer-right">
            {onSaveAndContinue && (
              <button
                type="button"
                className="oa-mbs-btn oa-mbs-btn-secondary"
                onClick={onSaveAndContinue}
              >
                <Plus size={15} strokeWidth={2.5} />
                <span>{continueLabel}</span>
              </button>
            )}
            <button
              type="button"
              className="oa-mbs-btn oa-mbs-btn-primary"
              onClick={onSave}
            >
              <Check size={16} strokeWidth={2.6} />
              <span>{saveLabel}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>,
    portalHost
  );
}
