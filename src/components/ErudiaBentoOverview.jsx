import React from 'react';
import { formatRiel, formatUsd, toKhmerDigits } from '../utils/khmerUtils';
import LotusIcon from './LotusIcon';

/**
 * Erudia-Style Financial & Administrative Bento Overview Strip
 * Displays live totals from Wat Khemavan (Boeng Snay) real data:
 *  - Active Month / Annual 2026 Budget Plan
 *  - Pchum Ben 15-Shift Bela Total (129,489,100 Riel & $10,220)
 *  - Kathin Total (79,792,400 Riel & $2,420)
 *  - Khmer New Year & Cheng Meng Totals
 */
export default function ErudiaBentoOverview({
  appState,
  activeMainSection,
  activeSubTab,
  onSelectSubTab
}) {
  const ie = appState.incomeExpense || {};
  const activeYearKh = toKhmerDigits(String(appState.activeYear || '2026'));
  const monthsData = ie.monthsData || {};
  const monthCount = Object.keys(monthsData).length;
  const activeMonthKey = ie.activeMonthKey || Object.keys(monthsData)[0] || '';
  const currentMonthObj = monthsData[activeMonthKey] || {
    entries: [],
    openingRiel: 0,
    openingUsd: 0
  };

  // Compute totals for the active month
  const monthIncomeRiel = (currentMonthObj.entries || []).reduce(
    (s, e) => s + (Number(e.incomeRiel) || 0),
    0
  );
  const monthIncomeUsd = (currentMonthObj.entries || []).reduce(
    (s, e) => s + (Number(e.incomeUsd) || 0),
    0
  );
  const monthExpenseRiel = (currentMonthObj.entries || []).reduce(
    (s, e) => s + (Number(e.expenseRiel) || 0),
    0
  );
  const monthExpenseUsd = (currentMonthObj.entries || []).reduce(
    (s, e) => s + (Number(e.expenseUsd) || 0),
    0
  );

  // Latest cumulative balance in 2026
  const latestBalanceRiel =
    (currentMonthObj.openingRiel || 0) + monthIncomeRiel - monthExpenseRiel;
  const latestBalanceUsd =
    Number(((currentMonthObj.openingUsd || 0) + monthIncomeUsd - monthExpenseUsd).toFixed(2));

  // Ceremonies real totals
  const pbBela = appState.ceremonies?.pchum_ben?.belaRows || [];
  const pbTotalRiel = pbBela.reduce(
    (s, r) =>
      s +
      (Number(r.kasangRiel) || 0) +
      (Number(r.bangsukolRiel) || 0) +
      (Number(r.phnomKhsachRiel) || 0) +
      (Number(r.radioRiel) || 0) +
      (Number(r.bayBattaboRiel) || 0),
    0
  );

  const ktSummary = appState.ceremonies?.kathin?.summary2026 || [];
  const ktTotalRiel = ktSummary.reduce((s, r) => s + (Number(r.totalRiel) || 0), 0);

  const cmItems = appState.ceremonies?.cheng_meng?.items || [];
  const cmTotalRiel = cmItems
    .filter((i) => i.type === 'income')
    .reduce((s, i) => s + (Number(i.amountRiel) || 0), 0);

  const knyItems = appState.ceremonies?.khmer_new_year?.items || [];
  const knyTotalRiel = knyItems
    .filter((i) => i.type === 'income')
    .reduce((s, i) => s + (Number(i.amountRiel) || 0), 0);

  const rawSegments = [
    { label: 'បុណ្យភ្ជុំបិណ្ឌ (១៥វេន)', value: pbTotalRiel, color: '#ffffff' },
    { label: 'បុណ្យកឋិនទាន (២០២៦)', value: ktTotalRiel, color: '#b8b1ff' },
    { label: `ចំណូលខែ (${activeMonthKey})`, value: monthIncomeRiel, color: '#f5c542' },
    { label: 'បុណ្យឆេងម៉េង', value: cmTotalRiel, color: '#8177f7' },
    { label: 'បុណ្យចូលឆ្នាំខ្មែរ', value: knyTotalRiel, color: '#0d0a6e' }
  ];

  const actualSum = rawSegments.reduce((s, seg) => s + seg.value, 0);
  const totalVolume = actualSum > 0 ? actualSum : 1;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <section className="oa-erudia-bento-shell" aria-label="ទិដ្ឋភាពរួមនៃវត្តខេមវ័ន បឹងស្នាយ">
      <div className="oa-erudia-bento-grid">
        {/* CARD 1: Clean White "Unified Financial Overview" Card */}
        <div className="oa-bento-white-card">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                marginBottom: '6px',
                flexWrap: 'wrap'
              }}
            >
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  padding: '3px 11px',
                  borderRadius: '999px',
                  background: '#0d0a6e',
                  color: '#ffffff'
                }}
              >
                វត្តខេមវ័ន (បឹងស្នាយ) • ក្រុងកំពង់ចាម
              </span>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--oa-text-secondary)'
                }}
              >
                ខែបច្ចុប្បន្ន៖ {activeMonthKey}
              </span>
            </div>

            <h2
              style={{
                margin: '4px 0 6px',
                fontSize: '17.5px',
                fontWeight: 700,
                lineHeight: 1.4
              }}
            >
              ទិដ្ឋភាពរួមនៃផែនការថវិកាប្រចាំឆ្នាំ លិខិតរដ្ឋបាល និងពិធីបុណ្យទាំង ៤
            </h2>
            <p style={{ margin: 0, fontSize: '12.5px', opacity: 0.84, lineHeight: 1.55 }}>
              ទិន្នន័យពិតពីបញ្ជីផែនការថវិកាវត្តខេមវ័ន (២០២៥-២០២៦), បុណ្យភ្ជុំបិណ្ឌ ១៥ វេន, កឋិនទាន,
              ចូលឆ្នាំខ្មែរ, ឆេងម៉េង និងលិខិតរដ្ឋបាលផ្លូវការ។
            </p>
          </div>

          <div className="oa-bento-kpi-row">
            <div className="oa-bento-kpi-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  className="oa-kpi-dot-badge"
                  style={{ background: '#0d0a6e', color: '#ffffff' }}
                >
                  📥
                </span>
                <span style={{ fontSize: '11px', opacity: 0.85 }}>ចំណូល ({activeMonthKey})</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '13.5px' }}>
                {formatRiel(monthIncomeRiel)}
              </div>
              <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--oa-text-secondary)' }}>
                +{formatUsd(monthIncomeUsd)}
              </div>
            </div>

            <div className="oa-bento-kpi-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  className="oa-kpi-dot-badge"
                  style={{ background: '#7c72f5', color: '#ffffff' }}
                >
                  📤
                </span>
                <span style={{ fontSize: '11px', opacity: 0.85 }}>ចំណាយ ({activeMonthKey})</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '13.5px' }}>
                {formatRiel(monthExpenseRiel)}
              </div>
              <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#be123c' }}>
                -{formatUsd(monthExpenseUsd)}
              </div>
            </div>

            <div className="oa-bento-kpi-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  className="oa-kpi-dot-badge"
                  style={{ background: '#a59dff', color: '#08054d' }}
                >
                  🏦
                </span>
                <span style={{ fontSize: '11px', opacity: 0.85 }}>សមតុល្យបូកយោង</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '13.5px' }}>
                {formatRiel(latestBalanceRiel)}
              </div>
              <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--oa-text-secondary)' }}>
                {formatUsd(latestBalanceUsd)}
              </div>
            </div>
          </div>
        </div>

        {/* CARD 2: Periwinkle-Indigo "Expenses & Ceremony Analysis" Donut Chart */}
        <div className="oa-bento-donut-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px'
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px' }}>
                សមាមាត្រចំណូលបច្ច័យបុណ្យ និងថវិកាវត្ត
              </div>
              <div style={{ fontSize: '11.5px', color: '#e6e3ff' }}>
                សរុបរួម៖ {formatRiel(actualSum)}
              </div>
            </div>
            <span
              style={{
                fontSize: '11.5px',
                padding: '4px 11px',
                borderRadius: '999px',
                background: '#0d0a6e',
                border: '1px solid rgba(199, 194, 255, 0.35)',
                color: '#ffffff',
                fontWeight: 700
              }}
            >
              ឆ្នាំ {activeYearKh}
            </span>
          </div>

          <div className="oa-donut-layout">
            <div style={{ position: 'relative', width: '132px', height: '132px', flexShrink: 0 }}>
              <svg width="132" height="132" viewBox="0 0 132 132">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="transparent"
                  stroke="rgba(13, 10, 110, 0.32)"
                  strokeWidth="18"
                />
                {rawSegments.map((seg, i) => {
                  const pct = seg.value / totalVolume;
                  const dashArray = `${pct * circumference} ${circumference}`;
                  const dashOffset = -accumulatedPercent * circumference;
                  accumulatedPercent += pct;
                  return (
                    <circle
                      key={i}
                      cx="66"
                      cy="66"
                      r={radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      transform="rotate(-90 66 66)"
                    />
                  );
                })}
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: '10px'
                }}
              >
                <span style={{ fontSize: '10px', color: '#e6e3ff' }}>សមតុល្យវត្ត</span>
                <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#ffffff' }}>
                  {formatUsd(latestBalanceUsd)}
                </span>
                <span style={{ fontSize: '9.5px', color: '#dcd8ff' }}>
                  {toKhmerDigits(monthCount)} ខែទិន្នន័យ
                </span>
              </div>
            </div>

            <div className="oa-donut-legend">
              {rawSegments.map((seg, idx) => {
                const pct = actualSum > 0 ? Math.round((seg.value / totalVolume) * 100) : 0;
                return (
                  <div key={idx} className="oa-donut-legend-row">
                    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                      <span
                        className="oa-legend-dot"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span style={{ color: '#f5f4ff' }}>{seg.label}</span>
                    </span>
                    <strong style={{ color: '#ffffff' }}>{toKhmerDigits(pct)}%</strong>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* CARD 3: Stacked Royal Navy Bank-Card + Soft Periwinkle Lavender Card */}
        <div className="oa-bento-right-stack">
          <div className="oa-bento-teal-card">
            <div>
              <div style={{ fontSize: '12px', color: '#c8c3ff', fontWeight: 600 }}>
                📜 លិខិតរដ្ឋបាលវត្តខេមវ័ន បឹងស្នាយ (៣ ទម្រង់ពិត)
              </div>
              <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '3px' }}>
                ផ្ទេរសិទ្ធិចេតិយ • ស្នើសុំធ្វើចេតិយ • លាចាកសិក្ខាបទ
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '8px'
              }}
            >
              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                {[
                  { id: 'transfer_authority', label: 'ផ្ទេរសិទ្ធិ (ព្រុំ គាន)' },
                  { id: 'general_request', label: 'ស្នើសុំ (ឈិត ដានី)' },
                  { id: 'monk_disrobe', label: 'លាចាកសិក្ខាបទ (ប៉ោ រិន)' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSubTab('admin_letters', item.id)}
                    style={{
                      background:
                        activeSubTab === item.id ? '#a59dff' : 'rgba(255,255,255,0.14)',
                      color: activeSubTab === item.id ? '#08054d' : '#ffffff',
                      border: 'none',
                      borderRadius: '999px',
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="oa-circle-arrow-btn"
                style={{ background: '#a59dff', color: '#08054d' }}
                onClick={() => onSelectSubTab('admin_letters', 'transfer_authority')}
                title="បើកផ្នែកលិខិតរដ្ឋបាល"
              >
                →
              </button>
            </div>
          </div>

          <div className="oa-bento-lime-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, opacity: 0.9, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <LotusIcon size={15} color="#08054d" />
                <span>បុណ្យទាំង ៤៖ ភ្ជុំបិណ្ឌ (១២៩.៤លាន៛) • កឋិន (៧៩.៧លាន៛)</span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '3px' }}>
                ភ្ជុំបិណ្ឌ ១៥វេន • ឆេងម៉េង • ចូលឆ្នាំខ្មែរ • កឋិនទាន QR
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '8px'
              }}
            >
              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                {[
                  { id: 'pchum_ben', label: 'ភ្ជុំបិណ្ឌ (១៥វេន)' },
                  { id: 'cheng_meng', label: 'ឆេងម៉េង' },
                  { id: 'khmer_new_year', label: 'ចូលឆ្នាំខ្មែរ' },
                  { id: 'kathin', label: 'កឋិនទាន' }
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onSelectSubTab('ceremonies', b.id)}
                    style={{
                      background:
                        activeSubTab === b.id ? '#0d0a6e' : 'rgba(255, 255, 255, 0.42)',
                      color: activeSubTab === b.id ? '#ffffff' : '#08054d',
                      border: 'none',
                      borderRadius: '999px',
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="oa-circle-arrow-btn"
                style={{ background: '#0d0a6e', color: '#ffffff' }}
                onClick={() => onSelectSubTab('ceremonies', 'pchum_ben')}
                title="បើកផ្នែកពិធីបុណ្យ"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
