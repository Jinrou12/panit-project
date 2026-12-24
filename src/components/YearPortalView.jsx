import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatRiel, formatUsd, toKhmerDigits } from '../utils/khmerUtils';
import { computeYearCardStats } from '../utils/yearDataManager';
import LotusIcon from './LotusIcon';

/**
 * Chronological Year Archive Portal (Opens when clicking the top-left Logo)
 * Displays all years side-by-side in order (2025 -> 2026 -> ...) + "+ បង្កើតឆ្នាំថ្មី" + Backup/Restore (.json)
 */
export default function YearPortalView({
  multiYearState,
  onSelectYear,
  onCreateYear,
  onDeleteYear = null,
  onClosePortal,
  onExportBackup,
  onImportBackup,
  storageSizeKb = 0,
  canEditFullDocs = false
}) {
  const yearsOrder = multiYearState.yearsOrder || ['2025', '2026'];
  const activeYear = multiYearState.activeYear || yearsOrder[yearsOrder.length - 1];
  const latestYear = yearsOrder[yearsOrder.length - 1];
  const currentCalendarYear = String(new Date().getFullYear());
  const initialFocusYear = yearsOrder.includes(activeYear)
    ? activeYear
    : yearsOrder.includes(currentCalendarYear)
      ? currentCalendarYear
      : latestYear;
  const suggestedNextYear = String((Number(latestYear) || 2026) + 1);

  const [newYearInput, setNewYearInput] = useState(suggestedNextYear);
  const [errorMsg, setErrorMsg] = useState('');
  const [pendingRestoreFile, setPendingRestoreFile] = useState(null);
  const [pendingDeleteYear, setPendingDeleteYear] = useState(null);
  const [focusedSlideKey, setFocusedSlideKey] = useState(initialFocusYear);
  const fileInputRef = useRef(null);
  const carouselRef = useRef(null);
  const cardRefs = useRef({});
  const scrollRafRef = useRef(0);

  useEffect(() => {
    setNewYearInput(suggestedNextYear);
  }, [suggestedNextYear]);

  const scrollCardIntoCenter = (slideKey, smooth = true) => {
    const container = carouselRef.current;
    const card = cardRefs.current[slideKey];
    if (!container || !card) return;
    if (container.scrollWidth <= container.clientWidth + 4) return;
    const targetLeft = Math.max(
      0,
      card.offsetLeft - (container.clientWidth - card.offsetWidth) / 2
    );
    container.scrollTo({
      left: targetLeft,
      behavior: smooth ? 'smooth' : 'auto'
    });
    setFocusedSlideKey(slideKey);
  };

  // Mobile (/m) Swipe Carousel: Immediately center the current/active year on mount & year-list changes
  useLayoutEffect(() => {
    scrollCardIntoCenter(initialFocusYear, false);
    const rafId = window.requestAnimationFrame(() => {
      scrollCardIntoCenter(initialFocusYear, false);
    });
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFocusYear, yearsOrder.join(',')]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current) window.cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  const handleCarouselScroll = () => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      const container = carouselRef.current;
      if (!container || container.scrollWidth <= container.clientWidth + 4) return;
      const centerX = container.scrollLeft + container.clientWidth / 2;
      let nearestKey = null;
      let nearestDist = Infinity;
      Object.entries(cardRefs.current).forEach(([k, el]) => {
        if (!el) return;
        const cardCenter = el.offsetLeft + el.offsetWidth / 2;
        const dist = Math.abs(cardCenter - centerX);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestKey = k;
        }
      });
      if (nearestKey) {
        setFocusedSlideKey((prev) => (prev === nearestKey ? prev : nearestKey));
      }
    });
  };

  const handleRestoreFilePicked = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPendingRestoreFile(file);
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestoreFile || typeof onImportBackup !== 'function') return;
    const file = pendingRestoreFile;
    setPendingRestoreFile(null);
    await onImportBackup(file);
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const cleaned = String(newYearInput || '').trim();
    if (!/^\d{4}$/.test(cleaned)) {
      setErrorMsg('សូមបញ្ចូលឆ្នាំជាលេខ ៤ ខ្ទង់ (ឧ. 2027)');
      return;
    }
    if (multiYearState.yearsArchive && multiYearState.yearsArchive[cleaned]) {
      setErrorMsg(`ឆ្នាំ ${toKhmerDigits(cleaned)} មានរួចហើយ!`);
      return;
    }
    setErrorMsg('');
    onCreateYear(cleaned);
    setNewYearInput(String(Number(cleaned) + 1));
  };

  return (
    <section className="oa-year-portal-wrap" aria-label="បណ្ណសារទិន្នន័យតាមឆ្នាំ">
      {/* Hero Banner */}
      <div className="oa-year-portal-hero">
        <div className="oa-year-portal-hero-left">
          <div className="oa-year-hero-emblem" aria-hidden="true">
            <img
              src="/images/wat-khemavan-logo.png"
              alt="ឡូហ្គោវត្តខេមវ័ន (បឹងស្នាយ)"
              className="oa-brand-logo-img"
            />
          </div>
          <div>
            <h2 className="oa-year-portal-title">
              បណ្ណសារទិន្នន័យតាមឆ្នាំ • វត្តខេមវ័ន (បឹងស្នាយ)
            </h2>
            <p className="oa-year-portal-subtitle">
              ជ្រើសរើសឆ្នាំដើម្បីមើល ឬគ្រប់គ្រងផែនការថវិកា លិខិតរដ្ឋបាល និងពិធីបុណ្យទាំង ៤ ដាច់ដោយឡែកតាមឆ្នាំនីមួយៗ
            </p>
          </div>
        </div>

        <button
          type="button"
          className="oa-year-back-btn"
          onClick={onClosePortal}
        >
          ← ត្រឡប់ទៅផ្ទាំងការងារ (ឆ្នាំ {toKhmerDigits(activeYear)})
        </button>
      </div>

      {/* Data Safety & Backup / Restore Strip (.json) — Admin & Owner ONLY */}
      {canEditFullDocs && (onExportBackup || onImportBackup) && (
        <div className="oa-backup-safety-bar oa-no-print" role="region" aria-label="បម្រុងទុក និងស្ដារទិន្នន័យ">
          <div className="oa-backup-safety-info">
            <strong>
              💾 ការពារទិន្នន័យ ({toKhmerDigits(yearsOrder.length)} ឆ្នាំ
              {storageSizeKb > 0 ? ` • ~${toKhmerDigits(storageSizeKb)} KB` : ''})
            </strong>
            <span>
              គួរទាញយកឯកសារ Backup (.json) ទុកជាប្រចាំ ដើម្បីងាយផ្ទេររវាងទូរសព្ទ និងកុំព្យូទ័រ ឬការពារពេលប្ដូរឧបករណ៍។
            </span>
          </div>

          <div className="oa-backup-safety-actions">
            {onExportBackup && (
              <button
                type="button"
                className="oa-backup-btn-primary"
                onClick={onExportBackup}
              >
                💾 ទាញយក Backup (.json)
              </button>
            )}
            {onImportBackup && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  style={{ display: 'none' }}
                  onChange={handleRestoreFilePicked}
                />
                <button
                  type="button"
                  className="oa-backup-btn-secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  📂 ស្ដារពី Backup (.json)
                </button>
              </>
            )}
          </div>

          {pendingRestoreFile && (
            <div className="oa-backup-confirm-strip">
              <span>
                បញ្ជាក់ស្ដារទិន្នន័យពីឯកសារ <strong>{pendingRestoreFile.name}</strong>? (ទិន្នន័យបច្ចុប្បន្ននឹងត្រូវជំនួស ប៉ុន្តែអាចចុច Undo បាន)
              </span>
              <div className="oa-backup-confirm-btns">
                <button
                  type="button"
                  className="oa-backup-btn-primary"
                  onClick={handleConfirmRestore}
                >
                  ✓ បញ្ជាក់ស្ដារ
                </button>
                <button
                  type="button"
                  className="oa-backup-btn-secondary"
                  onClick={() => setPendingRestoreFile(null)}
                >
                  បោះបង់
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile-Only Quick Swipe Indicator Pills (Hidden on PC via CSS) */}
      <div className="oa-year-mobile-nav oa-no-print" role="tablist" aria-label="រំកិលតាមឆ្នាំ">
        <div className="oa-year-mobile-pills">
          {yearsOrder.map((yr) => {
            const isFocused = focusedSlideKey === yr;
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={isFocused}
                className={`oa-year-m-pill ${isFocused ? 'oa-is-focused' : ''} ${
                  yr === activeYear ? 'oa-is-current' : ''
                }`}
                onClick={() => scrollCardIntoCenter(yr, true)}
              >
                <span>{toKhmerDigits(yr)}</span>
              </button>
            );
          })}
          {canEditFullDocs && (
            <button
              type="button"
              role="tab"
              aria-selected={focusedSlideKey === '__create__'}
              className={`oa-year-m-pill oa-year-m-pill-create ${
                focusedSlideKey === '__create__' ? 'oa-is-focused' : ''
              }`}
              onClick={() => scrollCardIntoCenter('__create__', true)}
            >
              <span>+ ឆ្នាំថ្មី</span>
            </button>
          )}
        </div>
        <span className="oa-year-m-swipe-hint">‹ អូសឆ្វេង-ស្ដាំ ›</span>
      </div>

      {/* Chronological Year Cards Grid (PC: Multi-Col Grid | Mobile: Horizontal Snap Carousel centered on current year) */}
      <div
        ref={carouselRef}
        className="oa-year-cards-grid"
        onScroll={handleCarouselScroll}
      >
        {yearsOrder.map((yr) => {
          const bundle = multiYearState.yearsArchive?.[yr];
          const stats = computeYearCardStats(bundle);
          const isCurrentOpen = yr === activeYear;
          const isLatest = yr === latestYear;
          const isSlideFocused = focusedSlideKey === yr;

          const canDeleteThisYear =
            canEditFullDocs &&
            typeof onDeleteYear === 'function' &&
            Number(yr) >= 2027 &&
            yearsOrder.length > 1;
          const isConfirmingDelete = pendingDeleteYear === yr;

          return (
            <article
              key={yr}
              ref={(el) => {
                if (el) cardRefs.current[yr] = el;
                else delete cardRefs.current[yr];
              }}
              className={`oa-year-card ${isCurrentOpen ? 'oa-year-card-active' : ''} ${
                isSlideFocused ? 'oa-year-slide-focused' : ''
              }`}
            >
              {/* Deep Royal Navy Card Header Strip (Fintech Style) */}
              <div
                className={`oa-year-card-head ${
                  isLatest ? 'oa-year-head-latest' : 'oa-year-head-archive'
                }`}
              >
                <div>
                  <div className="oa-year-card-eyebrow">
                    {isLatest ? '✨ ឆ្នាំបច្ចុប្បន្ន' : '📁 ឆ្នាំចាស់ (ការពារចាក់សោ)'}
                  </div>
                  <h3 className="oa-year-card-number">ឆ្នាំ {toKhmerDigits(yr)}</h3>
                </div>

                <div className="oa-year-head-actions">
                  {isCurrentOpen && (
                    <span className="oa-year-open-pill">✓ កំពុងបើក</span>
                  )}
                  {canDeleteThisYear && (
                    <button
                      type="button"
                      className="oa-year-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPendingDeleteYear((prev) => (prev === yr ? null : yr));
                      }}
                      title={`លុបទិន្នន័យឆ្នាំ ${toKhmerDigits(yr)}`}
                      aria-label={`លុបទិន្នន័យឆ្នាំ ${toKhmerDigits(yr)}`}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>

              {/* Crisp Card Body */}
              <div className="oa-year-card-body">
                {isConfirmingDelete && (
                  <div className="oa-year-delete-confirm-box" role="alert">
                    <span>
                      បញ្ជាក់លុបទិន្នន័យ <strong>ឆ្នាំ {toKhmerDigits(yr)}</strong>? (អាចចុច Undo ស្ដារវិញបាន)
                    </span>
                    <div className="oa-year-delete-confirm-btns">
                      <button
                        type="button"
                        className="oa-year-delete-confirm-yes"
                        onClick={() => {
                          setPendingDeleteYear(null);
                          onDeleteYear(yr);
                        }}
                      >
                        ✓ លុបឆ្នាំ {toKhmerDigits(yr)}
                      </button>
                      <button
                        type="button"
                        className="oa-year-delete-confirm-no"
                        onClick={() => setPendingDeleteYear(null)}
                      >
                        បោះបង់
                      </button>
                    </div>
                  </div>
                )}
                {/* Closing Balance Highlight */}
                <div className="oa-year-balance-box">
                  <span className="oa-year-balance-label">
                    សមតុល្យចុងក្រោយ ({stats.latestMonthLabel || `ឆ្នាំ ${toKhmerDigits(yr)}`})
                  </span>
                  <div className="oa-year-balance-riel">{formatRiel(stats.closingRiel)}</div>
                  <div className="oa-year-balance-usd">{formatUsd(stats.closingUsd)}</div>
                </div>

                {/* 2-Column Income / Expense Mini KPIs */}
                <div className="oa-year-kpi-grid">
                  <div className="oa-year-kpi-tile">
                    <span className="oa-year-kpi-label">📥 ចំណូលសរុបឆ្នាំ</span>
                    <strong className="oa-year-kpi-val">{formatRiel(stats.totalIncomeRiel)}</strong>
                    <span className="oa-year-kpi-sub">+{formatUsd(stats.totalIncomeUsd)}</span>
                  </div>

                  <div className="oa-year-kpi-tile">
                    <span className="oa-year-kpi-label">📤 ចំណាយសរុបឆ្នាំ</span>
                    <strong className="oa-year-kpi-val">{formatRiel(stats.totalExpenseRiel)}</strong>
                    <span className="oa-year-kpi-sub oa-is-expense">
                      -{formatUsd(stats.totalExpenseUsd)}
                    </span>
                  </div>
                </div>

                {/* Modules included in this year */}
                <div className="oa-year-tags-row">
                  <span className="oa-year-meta-tag">
                    📒 {toKhmerDigits(stats.monthCount)} ខែថវិកា
                  </span>
                  <span className="oa-year-meta-tag">
                    🧾 {toKhmerDigits(stats.voucherCount)} សក្ខីបត្រ
                  </span>
                  <span className="oa-year-meta-tag">📜 ៣ លិខិត</span>
                  <span className="oa-year-meta-tag">
                    <LotusIcon size={12} /> ៤ បុណ្យ
                  </span>
                </div>

                {/* Quick section shortcuts */}
                <div className="oa-year-quick-links">
                  <button
                    type="button"
                    className="oa-year-quick-chip"
                    onClick={() => onSelectYear(yr, 'budget_home', 'income_expense')}
                  >
                    💰 ថវិកា
                  </button>
                  <button
                    type="button"
                    className="oa-year-quick-chip"
                    onClick={() => onSelectYear(yr, 'admin_letters', 'transfer_authority')}
                  >
                    📜 លិខិតរដ្ឋបាល
                  </button>
                  <button
                    type="button"
                    className="oa-year-quick-chip"
                    onClick={() => onSelectYear(yr, 'ceremonies', 'pchum_ben')}
                  >
                    <LotusIcon size={12} /> ពិធីបុណ្យ
                  </button>
                </div>

                {/* Primary CTA Button */}
                <button
                  type="button"
                  className="oa-btn-primary oa-year-enter-btn"
                  onClick={() => onSelectYear(yr)}
                >
                  {isCurrentOpen
                    ? `បន្តការងារឆ្នាំ ${toKhmerDigits(yr)} →`
                    : `ចូលមើលទិន្នន័យឆ្នាំ ${toKhmerDigits(yr)} →`}
                </button>
              </div>
            </article>
          );
        })}

        {/* Create New Year Card — Admin & Owner ONLY */}
        {canEditFullDocs && (
          <article
            ref={(el) => {
              if (el) cardRefs.current.__create__ = el;
              else delete cardRefs.current.__create__;
            }}
            className={`oa-year-card oa-year-card-create ${
              focusedSlideKey === '__create__' ? 'oa-year-slide-focused' : ''
            }`}
          >
            <div className="oa-year-create-inner">
              <div className="oa-year-create-icon" aria-hidden="true">
                +
              </div>
              <h3 className="oa-year-create-title">បង្កើតទិន្នន័យឆ្នាំថ្មី</h3>
              <p className="oa-year-create-desc">
                បង្កើត ១២ ខែថ្មីស្វ័យប្រវត្តិ និងយោងសមតុល្យចុងក្រោយពីឆ្នាំ {toKhmerDigits(latestYear)} មកដាក់ជាសមតុល្យដើមគ្រាដោយស្វ័យប្រវត្តិ (Sync ជាប់គ្នាពេលកែទិន្នន័យឆ្នាំចាស់) ដោយរក្សាទិន្នន័យឆ្នាំចាស់ទាំងអស់ឱ្យនៅដដែល។
              </p>

              <form onSubmit={handleCreateSubmit} className="oa-year-create-form">
                <label className="oa-field-label" htmlFor="oa-new-year-input">
                  បញ្ចូលឆ្នាំថ្មី (គ.ស.)
                </label>
                <input
                  id="oa-new-year-input"
                  type="number"
                  min="2020"
                  max="2099"
                  value={newYearInput}
                  onChange={(e) => {
                    setNewYearInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="ឧ. 2027"
                />
                {errorMsg && <div className="oa-year-error-text">{errorMsg}</div>}
                <button type="submit" className="oa-btn-primary oa-year-enter-btn">
                  + បង្កើតឆ្នាំ {toKhmerDigits(newYearInput || suggestedNextYear)}
                </button>
              </form>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}

