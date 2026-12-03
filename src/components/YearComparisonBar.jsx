import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { toKhmerDigits } from '../utils/khmerUtils';
import { getQuickComparisonYearPairs } from '../utils/yearDataManager';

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

  const handleChangeA = (nextA) => {
    if (nextA === yearB) {
      onSelectPair(nextA, yearA);
    } else {
      onSelectPair(nextA, yearB);
    }
  };

  const handleChangeB = (nextB) => {
    if (nextB === yearA) {
      onSelectPair(yearB, nextB);
    } else {
      onSelectPair(yearA, nextB);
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
            <select
              className="oa-cer-compare-select"
              aria-label="ជ្រើសឆ្នាំទី ១"
              value={yearA}
              onChange={(e) => handleChangeA(e.target.value)}
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  ឆ្នាំ {toKhmerDigits(yr)}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="oa-cer-compare-swap-btn"
              title="ឆ្លាស់ឆ្នាំប្រៀបធៀប"
              aria-label="ឆ្លាស់ឆ្នាំប្រៀបធៀប"
              onClick={() => onSelectPair(yearB, yearA)}
            >
              <ArrowLeftRight size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <select
              className="oa-cer-compare-select"
              aria-label="ជ្រើសឆ្នាំទី ២"
              value={yearB}
              onChange={(e) => handleChangeB(e.target.value)}
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  ឆ្នាំ {toKhmerDigits(yr)}
                </option>
              ))}
            </select>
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
