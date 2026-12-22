import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Trash2 } from 'lucide-react';

/**
 * Wat Khemavan Signature "Royal Popover Select"
 * Replaces native OS <select> everywhere with a cohesive, floating luxury popover card:
 * - Mounted via Portal inside #ocean-admin-app (never clipped by overflow/modals/scaled A4 sheets)
 * - Automatic viewport collision & flip-upward positioning (PC + Mobile)
 * - Supports 1-col list OR 2-col tactile grid, featured hero option, status dots, count badges & footer action
 * - Full Light & Eye-Care Dark Mode parity, strictly excluded from @media print
 */
export default function RoyalPopoverSelect({
  value,
  triggerLabel,
  triggerIcon = null,
  triggerTitle = '',
  variant = 'toolbar', // 'toolbar' | 'modal' | 'paper'
  tone = 'royal', // 'royal' | 'emerald' | 'amber' | 'rose'
  columns = 1, // 1 | 2
  menuWidth = 300,
  sectionLabel = '',
  featuredOption = null, // { value, label, icon?, badge?, subtitle? }
  options = [], // [{ value, label, icon?, badge?, hasData?, tone?, subtitle? }]
  footerAction = null, // { label, icon?, onClick }
  trailingAddon = null, // Optional button inside trigger shell (e.g. '+' add month)
  onChange,
  disabled = false,
  className = ''
}) {
  const [open, setOpen] = useState(false);
  const [confirmDeleteValue, setConfirmDeleteValue] = useState(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: menuWidth, maxHeight: 340, flipped: false });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) setConfirmDeleteValue(null);
  }, [open]);

  const computePosition = () => {
    const trig = triggerRef.current;
    if (!trig) return;
    const rect = trig.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 10;
    const resolvedWidth = Math.min(Math.max(menuWidth, rect.width), vw - pad * 2);

    let left = variant === 'paper' ? rect.right - resolvedWidth : rect.left;
    if (left + resolvedWidth > vw - pad) {
      left = Math.max(pad, vw - pad - resolvedWidth);
    }
    if (left < pad) left = pad;

    const spaceBelow = vh - rect.bottom - pad - 8;
    const spaceAbove = rect.top - pad - 8;
    const estimatedHeight = Math.min(380, (options.length * (columns === 2 ? 24 : 42)) + 120);
    const shouldFlip = spaceBelow < Math.min(240, estimatedHeight) && spaceAbove > spaceBelow;

    if (shouldFlip) {
      const avail = Math.max(160, Math.min(390, spaceAbove));
      setPos({
        top: Math.max(pad, rect.top - 7),
        left: Math.round(left),
        width: Math.round(resolvedWidth),
        maxHeight: Math.round(avail),
        flipped: true
      });
    } else {
      const avail = Math.max(160, Math.min(410, spaceBelow));
      setPos({
        top: Math.round(rect.bottom + 7),
        left: Math.round(left),
        width: Math.round(resolvedWidth),
        maxHeight: Math.round(avail),
        flipped: false
      });
    }
  };

  useLayoutEffect(() => {
    if (open) {
      computePosition();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, options.length, columns, menuWidth]);

  useEffect(() => {
    if (!open) return undefined;

    const onDocPointerDown = (e) => {
      if (
        triggerRef.current &&
        triggerRef.current.contains(e.target)
      ) {
        return;
      }
      if (menuRef.current && menuRef.current.contains(e.target)) {
        return;
      }
      setOpen(false);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };

    const onViewportChange = (e) => {
      if (menuRef.current && e?.target && menuRef.current.contains(e.target)) {
        return;
      }
      computePosition();
    };

    document.addEventListener('mousedown', onDocPointerDown);
    document.addEventListener('touchstart', onDocPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);

    return () => {
      document.removeEventListener('mousedown', onDocPointerDown);
      document.removeEventListener('touchstart', onDocPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleSelect = (val) => {
    setOpen(false);
    if (onChange) onChange(val);
  };

  const portalRoot =
    typeof document !== 'undefined'
      ? document.getElementById('ocean-admin-app') || document.body
      : null;

  const isInsideActiveEdit =
    variant === 'paper' ||
    Boolean(
      triggerRef.current &&
        typeof triggerRef.current.closest === 'function' &&
        triggerRef.current.closest(
          '.oa-editing-active-row, .oa-inline-rich-editor-box, [data-oa-active-edit="true"]'
        )
    );

  const menuEl =
    open && portalRoot
      ? createPortal(
          <div
            ref={menuRef}
            className={`oa-rpop-panel oa-rpop-tone-${tone} ${pos.flipped ? 'oa-rpop-flipped' : ''} oa-no-print`}
            data-oa-active-edit={isInsideActiveEdit ? 'true' : undefined}
            role="listbox"
            style={{
              position: 'fixed',
              top: `${pos.top}px`,
              left: `${pos.left}px`,
              width: `${pos.width}px`,
              maxHeight: `${pos.maxHeight}px`,
              transform: pos.flipped ? 'translateY(-100%)' : 'none'
            }}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <div className="oa-rpop-accent-bar" aria-hidden="true" />

            <div className="oa-rpop-inner">
              {featuredOption && (
                <button
                  type="button"
                  role="option"
                  aria-selected={value === featuredOption.value}
                  className={`oa-rpop-hero-opt ${value === featuredOption.value ? 'oa-is-selected' : ''}`}
                  onClick={() => handleSelect(featuredOption.value)}
                >
                  <span className="oa-rpop-hero-left">
                    {featuredOption.icon && (
                      <span className="oa-rpop-opt-icon" aria-hidden="true">
                        {featuredOption.icon}
                      </span>
                    )}
                    <span className="oa-rpop-hero-texts">
                      <span className="oa-rpop-hero-title">{featuredOption.label}</span>
                      {featuredOption.subtitle && (
                        <small className="oa-rpop-hero-sub">{featuredOption.subtitle}</small>
                      )}
                    </span>
                  </span>
                  <span className="oa-rpop-hero-right">
                    {featuredOption.badge !== undefined && featuredOption.badge !== '' && (
                      <span className="oa-rpop-hero-badge">{featuredOption.badge}</span>
                    )}
                    {value === featuredOption.value && <Check size={14} />}
                  </span>
                </button>
              )}

              {sectionLabel && <div className="oa-rpop-section-label">{sectionLabel}</div>}

              {options.length > 0 && (
                <div className={`oa-rpop-options ${columns === 2 ? 'oa-rpop-grid-2' : 'oa-rpop-list-1'}`}>
                  {options.map((opt) => {
                    const isSelected = value === opt.value;
                    const optTone = opt.tone ? `oa-rpop-opt-tone-${opt.tone}` : '';
                    const hasDelete = Boolean(opt.canDelete && typeof opt.onDelete === 'function');
                    const isConfirmingDel = hasDelete && confirmDeleteValue === opt.value;

                    const optionButtonEl = (
                      <button
                        key={hasDelete ? undefined : String(opt.value)}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`oa-rpop-opt-btn ${isSelected ? 'oa-is-selected' : ''} ${
                          opt.hasData ? 'oa-has-data' : ''
                        } ${optTone}`}
                        onClick={() => handleSelect(opt.value)}
                      >
                        <span className="oa-rpop-opt-left">
                          {opt.icon ? (
                            <span className="oa-rpop-opt-icon" aria-hidden="true">
                              {opt.icon}
                            </span>
                          ) : opt.hasData !== undefined ? (
                            <span
                              className={`oa-rpop-status-dot ${opt.hasData ? 'oa-dot-active' : ''}`}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="oa-rpop-opt-text">{opt.label}</span>
                        </span>

                        <span className="oa-rpop-opt-right">
                          {opt.badge !== undefined && opt.badge !== '' && !isSelected && (
                            <span className="oa-rpop-count-badge">{opt.badge}</span>
                          )}
                          {isSelected && <Check size={13} className="oa-rpop-check" />}
                        </span>
                      </button>
                    );

                    if (!hasDelete) {
                      return optionButtonEl;
                    }

                    return (
                      <div key={String(opt.value)} className="oa-rpop-opt-row">
                        {isConfirmingDel ? (
                          <div className="oa-rpop-del-confirm">
                            <span
                              className="oa-rpop-del-msg"
                              title={opt.deleteConfirmText || `លុប «${opt.label}» ?`}
                            >
                              {opt.deleteConfirmText || `លុប «${opt.label}» ?`}
                            </span>
                            <div className="oa-rpop-del-actions">
                              <button
                                type="button"
                                className="oa-rpop-del-yes"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDeleteValue(null);
                                  opt.onDelete(opt.value);
                                }}
                              >
                                លុប
                              </button>
                              <button
                                type="button"
                                className="oa-rpop-del-no"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDeleteValue(null);
                                }}
                              >
                                ទេ
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {optionButtonEl}
                            <button
                              type="button"
                              className="oa-rpop-del-btn"
                              title={opt.deleteTitle || `លុប ${opt.label}`}
                              aria-label={opt.deleteTitle || `លុប ${opt.label}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteValue(opt.value);
                              }}
                            >
                              <Trash2 size={13} strokeWidth={2.1} aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {footerAction && (
                <button
                  type="button"
                  className="oa-rpop-footer-btn"
                  onClick={() => {
                    setOpen(false);
                    if (footerAction.onClick) footerAction.onClick();
                  }}
                >
                  {footerAction.icon && <span aria-hidden="true">{footerAction.icon}</span>}
                  <span>{footerAction.label}</span>
                </button>
              )}
            </div>
          </div>,
          portalRoot
        )
      : null;

  return (
    <div
      ref={triggerRef}
      className={`oa-rpop-trigger-shell oa-rpop-var-${variant} oa-rpop-tone-${tone} ${
        open ? 'oa-is-open' : ''
      } ${className}`.trim()}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="oa-rpop-trigger-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        title={triggerTitle}
        onClick={() => {
          if (!disabled) setOpen((v) => !v);
        }}
      >
        {triggerIcon && (
          <span className="oa-rpop-trigger-icon" aria-hidden="true">
            {triggerIcon}
          </span>
        )}
        <span className="oa-rpop-trigger-label">{triggerLabel}</span>
        <ChevronDown size={14} className={`oa-rpop-chevron ${open ? 'oa-is-open' : ''}`} />
      </button>

      {trailingAddon}
      {menuEl}
    </div>
  );
}
