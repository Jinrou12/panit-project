import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, ChevronUp, Plus, Trash2, X } from 'lucide-react';
import { formatLiveComma, sanitizeNumericRaw } from './InlinePaperCell';

/**
 * Tactile 16px Mobile Text Input (prevents iOS Safari auto-zoom on focus)
 * Includes one-tap × clear button and native Enter/Done keyboard hint.
 */
export function MobileSheetTextInput({
  label,
  value,
  onChange,
  placeholder = '',
  autoFocus = false,
  inputMode = 'text',
  onEnter = null,
  clearable = true
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!autoFocus || !ref.current) return undefined;
    const t = window.setTimeout(() => {
      if (ref.current) {
        ref.current.focus({ preventScroll: true });
      }
    }, 120);
    return () => window.clearTimeout(t);
  }, [autoFocus]);

  const strVal = value ?? '';
  const showClear = clearable && String(strVal).length > 0;

  return (
    <label className="oa-mbs-field">
      {label && <span className="oa-mbs-label">{label}</span>}
      <div className="oa-mbs-input-wrap">
        <input
          ref={ref}
          type="text"
          inputMode={inputMode}
          enterKeyHint={onEnter ? 'done' : 'next'}
          className={`oa-mbs-input ${showClear ? 'oa-mbs-has-clear' : ''}`}
          value={strVal}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onEnter) {
              e.preventDefault();
              onEnter();
            }
          }}
        />
        {showClear && (
          <button
            type="button"
            className="oa-mbs-clear-btn"
            aria-label="លុបខ្លឹមសារប្រអប់នេះ"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onChange('');
              if (ref.current) ref.current.focus({ preventScroll: true });
            }}
          >
            <X size={13} strokeWidth={2.6} />
          </button>
        )}
      </div>
    </label>
  );
}

/**
 * Tactile 16px Mobile Currency Input with automatic numeric keypad, live thousands commas (,),
 * instant select-all on "0", and one-tap × clear button.
 */
export function MobileSheetMoneyInput({
  label,
  value,
  onChangeRaw,
  allowDecimal = false,
  currency = '៛',
  placeholder = '0',
  autoFocus = false,
  onEnter = null,
  clearable = true
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (!autoFocus || !inputRef.current) return undefined;
    const t = window.setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus({ preventScroll: true });
      }
    }, 120);
    return () => window.clearTimeout(t);
  }, [autoFocus]);

  const formatted = formatLiveComma(value, allowDecimal);
  const showClear = clearable && formatted !== '' && formatted !== '0';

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
        {showClear && (
          <button
            type="button"
            className="oa-mbs-clear-btn oa-mbs-clear-left"
            aria-label="សម្អាតចំនួនទឹកប្រាក់"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onChangeRaw('');
              if (inputRef.current) inputRef.current.focus({ preventScroll: true });
            }}
          >
            <X size={12} strokeWidth={2.6} />
          </button>
        )}
        <input
          ref={inputRef}
          type="text"
          inputMode={allowDecimal ? 'decimal' : 'numeric'}
          enterKeyHint={onEnter ? 'done' : 'next'}
          className={`oa-mbs-input oa-mbs-money-input ${showClear ? 'oa-mbs-has-left-clear' : ''}`}
          value={formatted}
          placeholder={placeholder}
          onFocus={(e) => {
            const v = e.target.value;
            if (v === '0' || v === '0.00' || v === '0.0') {
              requestAnimationFrame(() => {
                if (inputRef.current) inputRef.current.select();
              });
            }
          }}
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
 * Compact Peek-Through Mobile Bottom Sheet Editor (/mobile ONLY — zero impact on PC)
 * - Crystal-clear peek mode keeps the A4 paper visible & scrollable above the compact sheet
 * - Auto-scrolls the highlighted row/cell into the clear upper viewing window above the sheet
 * - Supports Prev/Next row quick-stepping, swipe-down handle dismiss, and iOS visualViewport anchoring
 */
export default function MobileBottomSheetEditor({
  isOpen,
  title = 'កែទិន្នន័យ',
  subtitle = '',
  rowBadge = '',
  activeKey = '',
  icon = null,
  onClose,
  onSave,
  onSaveAndContinue = null,
  onDelete = null,
  onPrev = null,
  onNext = null,
  hasPrev = false,
  hasNext = false,
  peekPaper = true,
  saveLabel = 'រក្សាទុក',
  continueLabel = 'រក្សាទុក & បន្ត',
  children
}) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const backdropDownRef = useRef(false);
  const sheetRef = useRef(null);
  const dragStateRef = useRef({ active: false, startY: 0, deltaY: 0 });

  const scrollTargetIntoUpperWindow = useCallback(() => {
    if (!peekPaper || typeof document === 'undefined' || typeof window === 'undefined') return;
    const targetEl = document.querySelector(
      '.admin-a4-page-sheet .oa-m-row-selected, .admin-a4-page-sheet .oa-m-cell-selected'
    );
    const sheetEl = sheetRef.current;
    if (!targetEl || !sheetEl) return;

    const vv = window.visualViewport;
    const viewportHeight = vv ? vv.height : window.innerHeight;
    const sheetRect = sheetEl.getBoundingClientRect();
    const sheetHeight = Math.min(sheetRect.height || 300, viewportHeight * 0.72);

    const topBanner = document.querySelector('#ocean-admin-app .oa-top-banner');
    const topSafe = (topBanner ? topBanner.getBoundingClientRect().bottom : 54) + 10;
    const bottomSafe = Math.max(topSafe + 70, viewportHeight - sheetHeight - 14);

    const rect = targetEl.getBoundingClientRect();
    const targetCenter = rect.top + rect.height / 2;
    const idealCenter = topSafe + (bottomSafe - topSafe) * 0.48;

    const isClippedTop = rect.top < topSafe;
    const isClippedBottom = rect.bottom > bottomSafe;
    if (isClippedTop || isClippedBottom) {
      const delta = targetCenter - idealCenter;
      if (Math.abs(delta) > 6) {
        window.scrollBy({ top: delta, behavior: 'smooth' });
      }
    }
  }, [peekPaper]);

  // Body clearance & Escape listener
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined;
    const appEl = document.getElementById('ocean-admin-app');
    let prevOverflow = '';

    if (!peekPaper) {
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    } else if (appEl) {
      appEl.classList.add('oa-mbs-peek-open');
    }

    const syncHeightVar = () => {
      if (!peekPaper || !appEl || !sheetRef.current) return;
      const h = Math.round(sheetRef.current.getBoundingClientRect().height);
      if (h > 0) {
        appEl.style.setProperty('--oa-mbs-height', `${h}px`);
      }
    };

    syncHeightVar();
    let ro = null;
    if (peekPaper && typeof ResizeObserver !== 'undefined' && sheetRef.current) {
      ro = new ResizeObserver(syncHeightVar);
      ro.observe(sheetRef.current);
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (onCloseRef.current) onCloseRef.current();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      if (!peekPaper) {
        document.body.style.overflow = prevOverflow;
      } else if (appEl) {
        appEl.classList.remove('oa-mbs-peek-open');
        appEl.style.removeProperty('--oa-mbs-height');
      }
      if (ro) ro.disconnect();
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, peekPaper]);

  // Auto-scroll highlighted A4 row/cell into the clear top window when opening or switching rows
  useEffect(() => {
    if (!isOpen || !peekPaper) return undefined;
    const rafId = requestAnimationFrame(() => {
      scrollTargetIntoUpperWindow();
    });
    const timerId = window.setTimeout(scrollTargetIntoUpperWindow, 220);

    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const onViewportResize = () => {
      window.setTimeout(scrollTargetIntoUpperWindow, 80);
    };
    if (vv) {
      vv.addEventListener('resize', onViewportResize);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      if (vv) vv.removeEventListener('resize', onViewportResize);
    };
  }, [isOpen, peekPaper, activeKey, title, subtitle, rowBadge, scrollTargetIntoUpperWindow]);

  // Tactile swipe-down on handle/header to close
  const handleDragStart = (e) => {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('button')) return;
    const touch = e.touches && e.touches[0];
    if (!touch) return;
    dragStateRef.current = { active: true, startY: touch.clientY, deltaY: 0 };
    if (sheetRef.current) {
      sheetRef.current.style.transition = 'none';
    }
  };

  const handleDragMove = (e) => {
    if (!dragStateRef.current.active) return;
    const touch = e.touches && e.touches[0];
    if (!touch) return;
    const dy = Math.max(0, touch.clientY - dragStateRef.current.startY);
    dragStateRef.current.deltaY = dy;
    if (sheetRef.current) {
      sheetRef.current.style.transform = dy > 0 ? `translateY(${dy}px)` : '';
    }
  };

  const handleDragEnd = () => {
    if (!dragStateRef.current.active) return;
    const { deltaY } = dragStateRef.current;
    dragStateRef.current = { active: false, startY: 0, deltaY: 0 };
    if (sheetRef.current) {
      sheetRef.current.style.transition = '';
      sheetRef.current.style.transform = '';
    }
    if (deltaY > 52 && onCloseRef.current) {
      onCloseRef.current();
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;
  const portalHost = document.getElementById('ocean-admin-app') || document.body;
  const showRowNav = Boolean(onPrev || onNext);

  return createPortal(
    <div
      className={`oa-mbs-backdrop ${peekPaper ? 'oa-mbs-peek' : 'oa-mbs-modal'} oa-no-print`}
      data-oa-active-edit="true"
      role="dialog"
      aria-modal={!peekPaper}
      aria-label={title}
      onPointerDown={(e) => {
        backdropDownRef.current = !peekPaper && e.target === e.currentTarget;
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!peekPaper && backdropDownRef.current && e.target === e.currentTarget && onCloseRef.current) {
          onCloseRef.current();
        }
        backdropDownRef.current = false;
      }}
    >
      <div
        ref={sheetRef}
        className="oa-mbs-sheet"
        data-oa-active-edit="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="oa-mbs-drag-zone"
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
          onTouchCancel={handleDragEnd}
        >
          <div className="oa-mbs-handle-row" aria-hidden="true">
            <span className="oa-mbs-handle" />
          </div>

          <header className="oa-mbs-header">
            <div className="oa-mbs-title-wrap">
              {icon && <span className="oa-mbs-title-icon">{icon}</span>}
              <div className="oa-mbs-title-texts">
                <div className="oa-mbs-title-line">
                  <h3 className="oa-mbs-title">{title}</h3>
                  {rowBadge && <span className="oa-mbs-row-badge">{rowBadge}</span>}
                </div>
                {subtitle && <p className="oa-mbs-subtitle">{subtitle}</p>}
              </div>
            </div>

            <div className="oa-mbs-header-actions">
              {showRowNav && (
                <div className="oa-mbs-nav-group" role="group" aria-label="ប្ដូរជួរលើ/ក្រោម">
                  <button
                    type="button"
                    className="oa-mbs-nav-btn"
                    disabled={!hasPrev}
                    onClick={() => onPrev && onPrev()}
                    aria-label="ជួរមុន"
                    title="រក្សាទុក និងទៅជួរមុន"
                  >
                    <ChevronUp size={16} strokeWidth={2.5} />
                  </button>
                  <button
                    type="button"
                    className="oa-mbs-nav-btn"
                    disabled={!hasNext}
                    onClick={() => onNext && onNext()}
                    aria-label="ជួរបន្ទាប់"
                    title="រក្សាទុក និងទៅជួរបន្ទាប់"
                  >
                    <ChevronDown size={16} strokeWidth={2.5} />
                  </button>
                </div>
              )}

              <button
                type="button"
                className="oa-mbs-close-btn"
                onClick={() => onClose && onClose()}
                aria-label="បិទ"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>
          </header>
        </div>

        <div className="oa-mbs-body">{children}</div>

        <footer className="oa-mbs-footer">
          {onDelete && (
            <button
              type="button"
              className="oa-mbs-btn oa-mbs-btn-delete"
              onClick={onDelete}
              title="លុបជួរនេះ"
            >
              <Trash2 size={15} strokeWidth={2.2} />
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
                <Plus size={14} strokeWidth={2.5} />
                <span>{continueLabel}</span>
              </button>
            )}
            <button
              type="button"
              className="oa-mbs-btn oa-mbs-btn-primary"
              onClick={onSave}
            >
              <Check size={15} strokeWidth={2.6} />
              <span>{saveLabel}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>,
    portalHost
  );
}
