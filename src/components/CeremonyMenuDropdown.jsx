import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Pencil, Plus, Trash2, X } from 'lucide-react';
import { toKhmerDigits } from '../utils/khmerUtils';
import {
  CUSTOM_CEREMONY_ICONS,
  getEnabledBuiltinCeremonyIds,
  getVisibleCeremonyIds
} from '../utils/yearDataManager';

export const BUILTIN_CEREMONY_TABS = [
  { id: 'pchum_ben', label: 'ភ្ជុំបិណ្ឌ', subtitle: 'បញ្ជី ១៥ វេន', icon: '🌾' },
  { id: 'cheng_meng', label: 'ឆេងម៉េង', subtitle: 'បញ្ជីចំណូល-ចំណាយ (បញ្ឈរ)', icon: '🕯️' },
  { id: 'khmer_new_year', label: 'ចូលឆ្នាំខ្មែរ', subtitle: 'បញ្ជី ៣ ថ្ងៃ (៣ ផ្នែក)', icon: '🌴' },
  { id: 'kathin', label: 'កឋិនទាន', subtitle: 'សប្បុរសជន និង QR', icon: '☸️' }
];

const QUICK_CEREMONY_SUGGESTIONS = [
  { label: 'មាឃបូជា', icon: '🪷' },
  { label: 'វិសាខបូជា', icon: '🌸' },
  { label: 'បុណ្យផ្កាប្រាក់', icon: '🎊' },
  { label: 'បុណ្យដារលាន', icon: '🏮' },
  { label: 'បុណ្យឆ្លងកុដិ', icon: '🙏' }
];

function getCeremonyItemCount(ceremonies, id, customObj) {
  if (!ceremonies) return 0;
  if (id === 'pchum_ben') {
    const shifts = ceremonies.pchum_ben?.shiftsData || {};
    return Object.values(shifts).reduce((s, sh) => s + (sh?.donors?.length || 0), 0);
  }
  if (id === 'kathin') {
    const groups = ceremonies.kathin?.groupsData || {};
    return Object.values(groups).reduce((s, g) => s + (g?.donors?.length || 0), 0);
  }
  if (id === 'khmer_new_year') {
    const days = ceremonies.khmer_new_year?.daysData;
    if (days && typeof days === 'object') {
      const dayDonors = Object.values(days).reduce((s, d) => s + (d?.donors?.length || 0), 0);
      if (dayDonors > 0) return dayDonors;
      const nonZeroRows = (ceremonies.khmer_new_year?.belaRows || []).filter(
        (r) =>
          (Number(r.kasangRiel) || 0) > 0 ||
          (Number(r.kasangUsd) || 0) > 0 ||
          (Number(r.bangsukolRiel) || 0) > 0 ||
          (Number(r.bangsukolUsd) || 0) > 0 ||
          (Number(r.phnomKhsachRiel) || 0) > 0 ||
          (Number(r.phnomKhsachUsd) || 0) > 0
      ).length;
      return nonZeroRows;
    }
    return (
      (ceremonies.khmer_new_year?.items || []).length +
      (ceremonies.khmer_new_year?.donors || []).length
    );
  }
  if (id === 'cheng_meng') {
    return (
      (ceremonies.cheng_meng?.items || []).length +
      (ceremonies.cheng_meng?.donors || []).length
    );
  }
  return (customObj?.items || []).length + (customObj?.donors || []).length;
}

/**
 * Add / Edit Ceremony Modal (PC Centered Card & Mobile Bottom Sheet)
 * - For new years (2027+) where official built-in ceremonies aren't added yet,
 *   offers 1-click official template cards right at the top + custom ceremony creation below.
 */
export function CeremonyEditorModal({
  isOpen,
  initialCeremony = null,
  ceremonies = null,
  activeYear = '2026',
  onClose,
  onEnableBuiltinCeremony = null,
  onSave
}) {
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('🪷');
  const [orientation, setOrientation] = useState('portrait');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const enabledBuiltinIds = getEnabledBuiltinCeremonyIds(ceremonies);
  const missingBuiltins = BUILTIN_CEREMONY_TABS.filter((b) => !enabledBuiltinIds.includes(b.id));

  useEffect(() => {
    if (!isOpen) return;
    if (initialCeremony) {
      setTitle(initialCeremony.shortTitle || initialCeremony.name || '');
      setIcon(initialCeremony.icon || '🪷');
      setOrientation(initialCeremony.orientation === 'landscape' ? 'landscape' : 'portrait');
    } else {
      setTitle('');
      setIcon('🪷');
      setOrientation('portrait');
    }
    setError('');
    const t = setTimeout(() => {
      if (initialCeremony || missingBuiltins.length === 0) {
        inputRef.current?.focus();
      }
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialCeremony]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const portalRoot =
    typeof document !== 'undefined'
      ? document.getElementById('ocean-admin-app') || document.body
      : null;

  if (!portalRoot) return null;

  const isEditing = Boolean(initialCeremony);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      setError('សូមវាយឈ្មោះពិធីបុណ្យជាមុនសិន');
      inputRef.current?.focus();
      return;
    }
    onSave({
      id: initialCeremony?.id || null,
      title: clean,
      icon,
      orientation
    });
  };

  return createPortal(
    <div
      className="oa-cermodal-backdrop oa-no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="oa-cermodal-title"
    >
      <div className="oa-cermodal-card" onClick={(e) => e.stopPropagation()}>
        <div className="oa-cermodal-accent" aria-hidden="true" />

        <div className="oa-cermodal-header">
          <div className="oa-cermodal-title-wrap">
            <span className="oa-cermodal-icon-badge" aria-hidden="true">
              {icon}
            </span>
            <div>
              <h2 id="oa-cermodal-title" className="oa-cermodal-title">
                {isEditing ? 'កែសម្រួលពិធីបុណ្យ' : 'បន្ថែមពិធីបុណ្យថ្មី'}
              </h2>
              <p className="oa-cermodal-subtitle">
                ទម្រង់ឯកសារ A4 វត្តខេមវ័ន • ឆ្នាំ {toKhmerDigits(activeYear)}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="oa-cermodal-close-btn"
            onClick={onClose}
            aria-label="បិទ"
          >
            <X size={18} />
          </button>
        </div>

        <form className="oa-cermodal-body" onSubmit={handleSubmit}>
          {!isEditing && missingBuiltins.length > 0 && onEnableBuiltinCeremony && (
            <>
              <div className="oa-cermodal-field">
                <div className="oa-cermodal-label">
                  ពិធីបុណ្យប្រចាំឆ្នាំ (ទម្រង់ផ្លូវការ — ចុច ១ ដងបន្ថែមភ្លាម)
                </div>
                <div className="oa-cermodal-builtin-grid">
                  {missingBuiltins.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className="oa-cermodal-builtin-card"
                      onClick={() => onEnableBuiltinCeremony(b.id)}
                    >
                      <span className="oa-cermodal-builtin-icon" aria-hidden="true">
                        {b.icon}
                      </span>
                      <span className="oa-cermodal-builtin-texts">
                        <strong>{b.label}</strong>
                        <small>{b.subtitle}</small>
                      </span>
                      <Plus size={15} className="oa-cermodal-builtin-plus" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="oa-cermodal-divider">
                <span>ឬ បង្កើតពិធីបុណ្យថ្មីផ្សេងទៀត</span>
              </div>
            </>
          )}

          <div className="oa-cermodal-field">
            <label htmlFor="oa-ceremony-name-input" className="oa-cermodal-label">
              ឈ្មោះពិធីបុណ្យ
            </label>
            <input
              ref={inputRef}
              id="oa-ceremony-name-input"
              type="text"
              className="oa-cermodal-input"
              placeholder="ឧ. មាឃបូជា, វិសាខបូជា, បុណ្យផ្កាប្រាក់..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              maxLength={60}
            />
            {error && <div className="oa-cermodal-error">{error}</div>}

            {!isEditing && (
              <div className="oa-cermodal-suggestions">
                <span className="oa-cermodal-sugg-label">ឧទាហរណ៍៖</span>
                {QUICK_CEREMONY_SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    className={`oa-cermodal-sugg-chip ${title.trim() === s.label ? 'oa-is-picked' : ''}`}
                    onClick={() => {
                      setTitle(s.label);
                      setIcon(s.icon);
                      setError('');
                    }}
                  >
                    <span>{s.icon}</span>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="oa-cermodal-field">
            <div className="oa-cermodal-label">ជ្រើសរូបតំណាង (Icon)</div>
            <div className="oa-cermodal-icon-grid">
              {CUSTOM_CEREMONY_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  className={`oa-cermodal-icon-opt ${icon === ic ? 'oa-is-selected' : ''}`}
                  onClick={() => setIcon(ic)}
                  title={ic}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div className="oa-cermodal-field">
            <div className="oa-cermodal-label">ទិសក្រដាស A4</div>
            <div className="oa-cermodal-orient-grid">
              <button
                type="button"
                className={`oa-cermodal-orient-card ${orientation === 'portrait' ? 'oa-is-selected' : ''}`}
                onClick={() => setOrientation('portrait')}
              >
                <span className="oa-cermodal-orient-preview oa-orient-portrait" aria-hidden="true" />
                <span className="oa-cermodal-orient-texts">
                  <strong>បញ្ឈរ (Portrait)</strong>
                  <small>ដូចបុណ្យឆេងម៉េង</small>
                </span>
                {orientation === 'portrait' && <Check size={15} className="oa-cermodal-orient-check" />}
              </button>

              <button
                type="button"
                className={`oa-cermodal-orient-card ${orientation === 'landscape' ? 'oa-is-selected' : ''}`}
                onClick={() => setOrientation('landscape')}
              >
                <span className="oa-cermodal-orient-preview oa-orient-landscape" aria-hidden="true" />
                <span className="oa-cermodal-orient-texts">
                  <strong>ផ្ដេក (Landscape)</strong>
                  <small>ដូចចូលឆ្នាំខ្មែរ</small>
                </span>
                {orientation === 'landscape' && <Check size={15} className="oa-cermodal-orient-check" />}
              </button>
            </div>
          </div>

          <div className="oa-cermodal-footer">
            <button type="button" className="oa-cermodal-btn-cancel" onClick={onClose}>
              បោះបង់
            </button>
            <button type="submit" className="oa-cermodal-btn-submit">
              {isEditing ? 'រក្សាទុកការកែប្រែ' : '+ បង្កើតពិធីបុណ្យ'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    portalRoot
  );
}

/**
 * Toolbar-Edge Ceremony Switcher Dropdown (Placed on left edge of A4 Zoom/Print Toolbar — Image 2)
 * - Drops down a vertical zoom-in list of ONLY the ceremonies added in the active year
 * - Always includes "+ បន្ថែមបុណ្យ" button at the bottom
 */
export default function CeremonyToolbarSwitcher({
  activeSubTab,
  ceremonies,
  activeYear = '2026',
  isHistoricalLocked = false,
  onSelectCeremony,
  onRequestAddCeremony,
  onRequestEditCeremony,
  onDeleteCeremony
}) {
  const [open, setOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 274, maxHeight: 420 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const enabledBuiltinIds = getEnabledBuiltinCeremonyIds(ceremonies);
  const isDynamicYear = Array.isArray(ceremonies?.enabledBuiltins);
  const customList = Array.isArray(ceremonies?.customList) ? ceremonies.customList : [];

  const itemsById = {};
  BUILTIN_CEREMONY_TABS.filter((b) => enabledBuiltinIds.includes(b.id)).forEach((item) => {
    itemsById[item.id] = {
      ...item,
      isCustom: false,
      canRemove: isDynamicYear && getCeremonyItemCount(ceremonies, item.id, null) === 0,
      count: getCeremonyItemCount(ceremonies, item.id, null)
    };
  });
  customList.forEach((c) => {
    if (!c?.id) return;
    itemsById[c.id] = {
      id: c.id,
      label: c.shortTitle || c.name || 'ពិធីបុណ្យ',
      icon: c.icon || '🪷',
      orientation: c.orientation || 'portrait',
      isCustom: true,
      canRemove: true,
      raw: c,
      count: getCeremonyItemCount(ceremonies, c.id, c)
    };
  });

  const visibleItems = getVisibleCeremonyIds(ceremonies)
    .map((id) => itemsById[id])
    .filter(Boolean);

  const activeItem = visibleItems.find((item) => item.id === activeSubTab) || visibleItems[0] || null;

  const computePosition = () => {
    const trig = triggerRef.current;
    if (!trig) return;
    const rect = trig.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 10;
    const desiredWidth = vw <= 640 ? Math.min(286, vw - pad * 2) : 276;

    let left = rect.left;
    if (left + desiredWidth > vw - pad) {
      left = vw - pad - desiredWidth;
    }
    if (left < pad) left = pad;

    const spaceBelow = vh - rect.bottom - pad - 10;
    const maxHeight = Math.max(200, Math.min(440, spaceBelow));

    setPos({
      top: Math.round(rect.bottom + 8),
      left: Math.round(left),
      width: Math.round(desiredWidth),
      maxHeight: Math.round(maxHeight)
    });
  };

  useLayoutEffect(() => {
    if (open) {
      computePosition();
    } else {
      setConfirmDeleteId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, visibleItems.length]);

  useEffect(() => {
    if (!open) return undefined;

    const onDocPointerDown = (e) => {
      if (triggerRef.current && triggerRef.current.contains(e.target)) return;
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      setOpen(false);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };

    const onViewportChange = (e) => {
      if (menuRef.current && e?.target && menuRef.current.contains(e.target)) return;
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

  const portalRoot =
    typeof document !== 'undefined'
      ? document.getElementById('ocean-admin-app') || document.body
      : null;

  const menuPortal =
    open && portalRoot
      ? createPortal(
          <div
            ref={menuRef}
            className="oa-cer-drop-panel oa-no-print"
            role="menu"
            aria-label="បញ្ជីពិធីបុណ្យ"
            style={{
              position: 'fixed',
              top: `${pos.top}px`,
              left: `${pos.left}px`,
              width: `${pos.width}px`,
              maxHeight: `${pos.maxHeight}px`
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="oa-cer-drop-accent" aria-hidden="true" />

            <div className="oa-cer-drop-inner">
              {visibleItems.length > 0 && (
                <>
                  <div className="oa-cer-drop-header">
                    <span className="oa-cer-drop-header-title">
                      បញ្ជីពិធីបុណ្យ ({toKhmerDigits(activeYear)})
                    </span>
                    <span className="oa-cer-drop-header-count">
                      {toKhmerDigits(visibleItems.length)} បុណ្យ
                    </span>
                  </div>

                  <div className="oa-cer-drop-list">
                    {visibleItems.map((item) => {
                      const isSelected = activeSubTab === item.id;
                      const isConfirmingDel = confirmDeleteId === item.id;

                      return (
                        <div
                          key={item.id}
                          className={`oa-cer-drop-row ${isSelected ? 'oa-is-selected' : ''}`}
                        >
                          {isConfirmingDel ? (
                            <div className="oa-cer-drop-del-confirm">
                              <span className="oa-cer-drop-del-msg">
                                ដក «{item.label}» ចេញ?
                              </span>
                              <div className="oa-cer-drop-del-actions">
                                <button
                                  type="button"
                                  className="oa-cer-drop-del-yes"
                                  onClick={() => {
                                    setConfirmDeleteId(null);
                                    if (onDeleteCeremony) onDeleteCeremony(item.id, item.isCustom);
                                  }}
                                >
                                  លុប
                                </button>
                                <button
                                  type="button"
                                  className="oa-cer-drop-del-no"
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  ទេ
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                role="menuitemradio"
                                aria-checked={isSelected}
                                className={`oa-cer-drop-item-btn ${isSelected ? 'oa-is-selected' : ''}`}
                                onClick={() => {
                                  setOpen(false);
                                  if (onSelectCeremony) onSelectCeremony(item.id);
                                }}
                              >
                                <span className="oa-cer-drop-item-left">
                                  <span className="oa-cer-drop-item-icon" aria-hidden="true">
                                    {item.icon}
                                  </span>
                                  <span className="oa-cer-drop-item-label">{item.label}</span>
                                </span>
                                <span className="oa-cer-drop-item-right">
                                  {item.count > 0 && !isSelected && (
                                    <span className="oa-cer-drop-badge">
                                      {toKhmerDigits(item.count)}
                                    </span>
                                  )}
                                  {isSelected && <Check size={14} className="oa-cer-drop-check" />}
                                </span>
                              </button>

                              {!isHistoricalLocked && (item.isCustom || item.canRemove) && (
                                <div className="oa-cer-drop-item-tools">
                                  {item.isCustom && onRequestEditCeremony && (
                                    <button
                                      type="button"
                                      className="oa-cer-drop-tool-btn"
                                      title="កែឈ្មោះ ឬទិសក្រដាស"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpen(false);
                                        onRequestEditCeremony(item.raw);
                                      }}
                                    >
                                      <Pencil size={12} />
                                    </button>
                                  )}
                                  {item.canRemove && onDeleteCeremony && (
                                    <button
                                      type="button"
                                      className="oa-cer-drop-tool-btn oa-tool-danger"
                                      title={item.isCustom ? 'លុបពិធីបុណ្យនេះ' : 'ដកពិធីបុណ្យទទេនេះចេញ'}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setConfirmDeleteId(item.id);
                                      }}
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              <div
                className={`oa-cer-drop-footer ${visibleItems.length === 0 ? 'oa-cer-drop-footer-solo' : ''}`}
              >
                <button
                  type="button"
                  className="oa-cer-drop-add-btn"
                  disabled={isHistoricalLocked}
                  title={
                    isHistoricalLocked
                      ? 'ឆ្នាំចាស់ត្រូវបានចាក់សោ — ចុច 🔓 បើកសិទ្ធិកែ ដើម្បីបន្ថែមបុណ្យ'
                      : 'បន្ថែមពិធីបុណ្យថ្មី'
                  }
                  onClick={() => {
                    if (isHistoricalLocked) return;
                    setOpen(false);
                    if (onRequestAddCeremony) onRequestAddCeremony();
                  }}
                >
                  <Plus size={15} />
                  <span>បន្ថែមបុណ្យ</span>
                </button>
              </div>
            </div>
          </div>,
          portalRoot
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        className={`oa-cer-toolbar-switcher ${open ? 'oa-is-open' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        title={
          activeItem
            ? `កំពុងបើក៖ ${activeItem.label} — ចុចដើម្បីប្ដូរបុណ្យ ឬបន្ថែមបុណ្យ`
            : 'ចុចដើម្បីបន្ថែមពិធីបុណ្យ'
        }
      >
        <span className="oa-cer-ts-icon" aria-hidden="true">
          {activeItem ? activeItem.icon : '🪷'}
        </span>
        <span className="oa-cer-ts-label">
          {activeItem ? activeItem.label : 'ពិធីបុណ្យ'}
        </span>
        <ChevronDown size={14} className={`oa-cer-ts-chevron ${open ? 'oa-is-rotated' : ''}`} />
      </button>
      {menuPortal}
    </>
  );
}
