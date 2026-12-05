import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { toKhmerDigits } from '../utils/khmerUtils';
import { getQuickComparisonYearPairs } from '../utils/yearDataManager';
import RoyalPopoverSelect from './RoyalPopoverSelect';

/**
 * Shared Non-Printing Cross-Year Comparison Selector Bar (/pm — PC & Mobile, Light & Eye-Care Parity)
 * Used across Annual Budget, Pchum Ben, Khmer New Year, Kathin, Cheng Meng, and Custom Ceremonies.
 */
export default function YearComparisonBar({
  availableYears = [],
  yearA,
  yearB,
  activeYear,
  onSelectPair,
  modeToggle = null
}) {
  const quickPairs = getQuickComparisonYearPairs(availableYears, activeYear);
  const hasComparableYears = availableYears.length >= 2;

  const normYearA = String(yearA ?? '');
  const normYearB = String(yearB ?? '');
  const normActive = String(activeYear ?? '');

  const yearOptions = availableYears.map((yr) => {
    const yrStr = String(yr);
    return {
      value: yrStr,
      label: `ឆ្នាំ ${toKhmerDigits(yrStr)}`,
      hasData: true,
      badge: yrStr === normActive ? 'បច្ចុប្បន្ន' : ''
    };
  });

  const useTwoCols = availableYears.length >= 6;

  const handleChangeA = (nextA) => {
    const nextStr = String(nextA);
    if (nextStr === normYearB) {
      onSelectPair(nextStr, normYearA);
    } else {
      onSelectPair(nextStr, normYearB);
    }
  };

  const handleChangeB = (nextB) => {
    const nextStr = String(nextB);
    if (nextStr === normYearA) {
      onSelectPair(normYearB, nextStr);
    } else {
      onSelectPair(normYearA, nextStr);
    }
  };

  return (
    <div
      className="oa-cer-compare-bar oa-no-print"
      onClick={(e) => e.stopPropagation()}
      role="region"
      aria-label="ជ្រើសឆ្នាំប្រៀបធៀបកើន/ថយ"
    >
      {hasComparableYears ? (
        <>
          <div className="oa-cer-compare-selects">
            <span className="oa-cer-compare-label">ប្រៀបធៀប៖</span>
            <RoyalPopoverSelect
              variant="modal"
              tone="royal"
              columns={useTwoCols ? 2 : 1}
              menuWidth={useTwoCols ? 236 : 188}
              className="oa-cer-compare-select-pop"
              value={normYearA}
              triggerLabel={`ឆ្នាំ ${toKhmerDigits(normYearA)}`}
              triggerTitle="ជ្រើសឆ្នាំទី ១"
              sectionLabel="ជ្រើសឆ្នាំទី ១"
              options={yearOptions}
              onChange={handleChangeA}
            />
            <button
              type="button"
              className="oa-cer-compare-swap-btn"
              title="ឆ្លាស់ឆ្នាំប្រៀបធៀប"
              aria-label="ឆ្លាស់ឆ្នាំប្រៀបធៀប"
              onClick={() => onSelectPair(normYearB, normYearA)}
            >
              <ArrowLeftRight size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <RoyalPopoverSelect
              variant="modal"
              tone="royal"
              columns={useTwoCols ? 2 : 1}
              menuWidth={useTwoCols ? 236 : 188}
              className="oa-cer-compare-select-pop"
              value={normYearB}
              triggerLabel={`ឆ្នាំ ${toKhmerDigits(normYearB)}`}
              triggerTitle="ជ្រើសឆ្នាំទី ២"
              sectionLabel="ជ្រើសឆ្នាំទី ២"
              options={yearOptions}
              onChange={handleChangeB}
            />
          </div>

          <div className="oa-cer-compare-right-group">
            {quickPairs.length > 0 && (
              <div className="oa-cer-compare-chips" role="group" aria-label="គូឆ្នាំប្រៀបធៀបរហ័ស">
                {quickPairs.map(([qa, qb]) => {
                  const isActive = yearA === qa && yearB === qb;
                  return (
                    <button
                      key={`${qa}-${qb}`}
                      type="button"
                      className={`oa-cer-compare-chip ${isActive ? 'oa-is-active' : ''}`}
                      onClick={() => onSelectPair(qa, qb)}
                    >
                      {toKhmerDigits(qa)}–{toKhmerDigits(qb)}
                    </button>
                  );
                })}
              </div>
            )}

            {modeToggle && Array.isArray(modeToggle.options) && modeToggle.options.length > 0 && (
              <div className="oa-cer-compare-mode-toggle" role="tablist" aria-label="ប្ដូរទម្រង់តារាងប្រៀបធៀប">
                {modeToggle.options.map((opt) => {
                  const active = modeToggle.value === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`oa-cer-compare-mode-btn ${active ? 'oa-is-active' : ''}`}
                      onClick={() => modeToggle.onChange(opt.value)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="oa-cer-compare-empty-note">
          មានទិន្នន័យ ១ ឆ្នាំ ({toKhmerDigits(availableYears[0] || activeYear)}) — ពេលបង្កើតឆ្នាំថ្មីប្រព័ន្ធនឹងប្រៀបធៀបកើន/ថយស្វ័យប្រវត្តិ
        </div>
      )}
    </div>
  );
}
