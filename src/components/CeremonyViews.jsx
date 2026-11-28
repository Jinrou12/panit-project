import React, { useState } from 'react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';
import FormattedNumberInput from './FormattedNumberInput';
import { formatRiel, formatUsd, toKhmerDigits } from '../utils/khmerUtils';

/**
 * Wat Khemavan (Boeng Snay) 4 Ceremonies with Authentic A4 Landscape/Portrait Orientation:
 *  1. ភ្ជុំបិណ្ឌ:
 *     - 'bela_summary'      -> A4 Landscape (1123x794)
 *     - 'shift_donors'      -> A4 Landscape (1123x794)
 *     - 'announcement_card' -> A4 Portrait (794x1123)
 *     - 'year_comparison'   -> A4 Landscape (1123x794)
 *  2. កឋិនទាន:
 *     - 'summary_all'       -> A4 Landscape (1123x794)
 *     - 'donor_list'        -> A4 Landscape (1123x794)
 *     - 'monk_requisites'   -> A4 Portrait (794x1123)
 *  3. ចូលឆ្នាំខ្មែរ -> A4 Landscape (1123x794)
 *  4. ឆេងម៉េង     -> A4 Portrait (794x1123)
 */
export default function CeremonyViews({
  activeSubTab,
  appState,
  mutateAppState,
  paperOnlyMode,
  mobileTab,
  isMobile = false
}) {
  const { ceremonies, isHistoricalLocked } = appState;
  const showEditor = isMobile ? mobileTab === 'form' : !paperOnlyMode;
  const showA4 = isMobile ? mobileTab === 'a4' : true;

  const [searchQuery, setSearchQuery] = useState('');
  const [donorPage, setDonorPage] = useState(1);
  const PAGE_SIZE = 32;

  const [newPbDonor, setNewPbDonor] = useState({
    name: '',
    amountRiel: '',
    amountUsd: '',
    note: ''
  });

  const [newKtDonor, setNewKtDonor] = useState({
    name: '',
    cashRiel: '',
    cashUsd: '',
    qrRiel: '',
    qrUsd: '',
    note: ''
  });

  const [newSimpleItem, setNewSimpleItem] = useState({
    date: '',
    category: 'បញ្ជីបេឡា (កសាង)',
    description: '',
    type: 'income',
    amountRiel: '',
    amountUsd: ''
  });

  // ==========================================================================
  // 1. [ 🌾 ភ្ជុំបិណ្ឌ ]
  // ==========================================================================
  if (activeSubTab === 'pchum_ben') {
    const pb = ceremonies.pchum_ben;
    const shiftsData = pb.shiftsData || {};
    const shiftKeys = Object.keys(shiftsData);
    const activeShiftKey = shiftsData[pb.activeShiftKey] ? pb.activeShiftKey : shiftKeys[0];
    const currentShift = shiftsData[activeShiftKey] || {
      label: activeShiftKey,
      subtitle: '',
      donors: []
    };
    const docMode = pb.docMode || 'bela_summary';

    const shiftIndex = Math.max(0, shiftKeys.indexOf(activeShiftKey));
    const currentBelaRow = (pb.belaRows && pb.belaRows[shiftIndex]) || {
      shiftLabel: activeShiftKey,
      date: '',
      kasangRiel: 0,
      kasangUsd: 0,
      bangsukolRiel: 0,
      bangsukolUsd: 0,
      phnomKhsachRiel: 0,
      phnomKhsachUsd: 0,
      radioRiel: 0,
      bayBattaboRiel: 0
    };

    const filteredShiftDonors = (currentShift.donors || []).filter(
      (d) =>
        !searchQuery.trim() ||
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (d.note && d.note.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const totalPbPages = Math.max(1, Math.ceil(filteredShiftDonors.length / PAGE_SIZE));
    const safePbPage = Math.min(donorPage, totalPbPages);
    const pagedPbDonors = filteredShiftDonors.slice(
      (safePbPage - 1) * PAGE_SIZE,
      safePbPage * PAGE_SIZE
    );

    const shiftTotals = (currentShift.donors || []).reduce(
      (acc, d) => {
        acc.riel += Number(d.amountRiel) || 0;
        acc.usd += Number(d.amountUsd) || 0;
        return acc;
      },
      { riel: 0, usd: 0 }
    );

    const belaTotals = (pb.belaRows || []).reduce(
      (acc, r) => {
        acc.kasangRiel += Number(r.kasangRiel) || 0;
        acc.kasangUsd += Number(r.kasangUsd) || 0;
        acc.bangsukolRiel += Number(r.bangsukolRiel) || 0;
        acc.bangsukolUsd += Number(r.bangsukolUsd) || 0;
        acc.phnomKhsachRiel += Number(r.phnomKhsachRiel) || 0;
        acc.phnomKhsachUsd += Number(r.phnomKhsachUsd) || 0;
        acc.radioRiel += Number(r.radioRiel) || 0;
        acc.bayBattaboRiel += Number(r.bayBattaboRiel) || 0;
        return acc;
      },
      {
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0,
        radioRiel: 0,
        bayBattaboRiel: 0
      }
    );

    const grandBelaRiel =
      belaTotals.kasangRiel +
      belaTotals.bangsukolRiel +
      belaTotals.phnomKhsachRiel +
      belaTotals.radioRiel +
      belaTotals.bayBattaboRiel;
    const grandBelaUsd =
      belaTotals.kasangUsd + belaTotals.bangsukolUsd + belaTotals.phnomKhsachUsd;

    const handleAddPbDonor = (e) => {
      e.preventDefault();
      if (isHistoricalLocked || !newPbDonor.name.trim()) return;
      mutateAppState((d) => {
        d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors.push({
          id: `pb-${Date.now()}`,
          name: newPbDonor.name.trim(),
          amountRiel: Number(newPbDonor.amountRiel) || 0,
          amountUsd: Number(newPbDonor.amountUsd) || 0,
          note: newPbDonor.note.trim()
        });
      });
      setNewPbDonor({ name: '', amountRiel: '', amountUsd: '', note: '' });
    };

    const handleDeletePbDonor = (id) => {
      if (isHistoricalLocked) return;
      mutateAppState((d) => {
        const list = d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors;
        d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors = list.filter((x) => x.id !== id);
      });
    };

    const pbOrientation = docMode === 'announcement_card' ? 'portrait' : 'landscape';

    const pbHeaderControls = (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
        <select
          style={{
            width: '138px',
            padding: '4px 8px',
            fontSize: '12px',
            borderRadius: '999px',
            background: '#ffffff',
            color: '#0d0a6e',
            border: 'none',
            fontWeight: 700
          }}
          value={activeShiftKey}
          onChange={(e) => {
            setDonorPage(1);
            mutateAppState((d) => {
              d.ceremonies.pchum_ben.activeShiftKey = e.target.value;
            });
          }}
        >
          {shiftKeys.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>

        {[
          { id: 'bela_summary', label: 'បញ្ជីបេឡា ១៥វេន' },
          { id: 'shift_donors', label: 'សប្បុរសជនវេន' },
          { id: 'announcement_card', label: 'ប្រាក់ប្រកាស' },
          { id: 'year_comparison', label: 'កើន/ថយ' }
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            className={`oa-desk-zoom-btn ${docMode === m.id ? 'oa-is-on' : ''}`}
            onClick={() =>
              mutateAppState((d) => {
                d.ceremonies.pchum_ben.docMode = m.id;
              })
            }
          >
            {m.label}
          </button>
        ))}
      </div>
    );

    return (
      <div className={`oa-split-layout ${paperOnlyMode ? 'oa-paper-only' : ''}`}>
        {showEditor && (
          <div className="oa-editor-panel">
            <div className="oa-panel-header">
              <h2 className="oa-panel-title">🌾 ភ្ជុំបិណ្ឌ៖ {activeShiftKey}</h2>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  padding: '2px 10px',
                  borderRadius: '999px',
                  background: 'rgba(165, 157, 255, 0.24)',
                  color: '#f3f2ff'
                }}
              >
                {formatRiel(shiftTotals.riel)} / {formatUsd(shiftTotals.usd)}
              </span>
            </div>

            <div className="oa-form-field" style={{ marginBottom: '10px' }}>
              <label className="oa-field-label">ជ្រើសរើសវេនបិណ្ឌ (១ ដល់ ១៥)</label>
              <select
                value={activeShiftKey}
                onChange={(e) => {
                  setDonorPage(1);
                  mutateAppState((d) => {
                    d.ceremonies.pchum_ben.activeShiftKey = e.target.value;
                  });
                }}
              >
                {shiftKeys.map((k) => (
                  <option key={k} value={k}>
                    {k} ({toKhmerDigits(shiftsData[k].donors.length)} នាក់)
                  </option>
                ))}
              </select>
            </div>

            <form onSubmit={handleAddPbDonor}>
              <div className="oa-form-grid">
                <div className="oa-form-field oa-col-span-2">
                  <label className="oa-field-label">ឈ្មោះពុទ្ធបរិស័ទ / ក្រុមវេន *</label>
                  <input
                    type="text"
                    required
                    disabled={isHistoricalLocked}
                    placeholder="វាយឈ្មោះសប្បុរសជន..."
                    value={newPbDonor.name}
                    onChange={(e) => setNewPbDonor({ ...newPbDonor, name: e.target.value })}
                  />
                </div>
                <div className="oa-form-field">
                  <label className="oa-field-label">រៀល (៛)</label>
                  <FormattedNumberInput
                    disabled={isHistoricalLocked}
                    placeholder="0"
                    value={newPbDonor.amountRiel}
                    onValueChange={(raw) => setNewPbDonor({ ...newPbDonor, amountRiel: raw })}
                  />
                </div>
                <div className="oa-form-field">
                  <label className="oa-field-label">ដុល្លារ ($)</label>
                  <FormattedNumberInput
                    allowDecimal
                    disabled={isHistoricalLocked}
                    placeholder="0"
                    value={newPbDonor.amountUsd}
                    onValueChange={(raw) => setNewPbDonor({ ...newPbDonor, amountUsd: raw })}
                  />
                </div>
              </div>
              <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="oa-btn-primary" disabled={isHistoricalLocked}>
                  ➕ បន្ថែមចូល {activeShiftKey}
                </button>
              </div>
            </form>

            <div style={{ marginTop: '10px' }}>
              <input
                type="text"
                placeholder={`🔍 ស្វែងរកក្នុង ${activeShiftKey} (${filteredShiftDonors.length} នាក់)...`}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setDonorPage(1);
                }}
              />
            </div>

            {totalPbPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '8px',
                  fontSize: '12px'
                }}
              >
                <span>
                  ទំព័រ {toKhmerDigits(safePbPage)} / {toKhmerDigits(totalPbPages)}
                </span>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button
                    type="button"
                    className="oa-btn-ghost"
                    disabled={safePbPage <= 1}
                    onClick={() => setDonorPage((p) => Math.max(1, p - 1))}
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    className="oa-btn-ghost"
                    disabled={safePbPage >= totalPbPages}
                    onClick={() => setDonorPage((p) => Math.min(totalPbPages, p + 1))}
                  >
                    ▶
                  </button>
                </div>
              </div>
            )}

            <div className="oa-items-list">
              {pagedPbDonors.map((d, idx) => (
                <div key={d.id} className="oa-item-row-card">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '13px' }}>
                      {toKhmerDigits((safePbPage - 1) * PAGE_SIZE + idx + 1)}. {d.name}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--oa-text-muted)' }}>
                      {formatRiel(d.amountRiel)} / {formatUsd(d.amountUsd)} {d.note}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="oa-btn-matte oa-btn-matte-danger"
                    disabled={isHistoricalLocked}
                    onClick={() => handleDeletePbDonor(d.id)}
                  >
                    លុប
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {showA4 && (
          <A4SheetScaler
            title={`បុណ្យភ្ជុំបិណ្ឌ (${activeShiftKey})`}
            pdfFileName={`ភ្ជុំបិណ្ឌ-${activeShiftKey}-${docMode}.pdf`}
            orientation={pbOrientation}
            headerControls={pbHeaderControls}
          >
            <WatKhemavanHeader
              leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
              leftCentered={true}
              leftIsMoulFirst={true}
            />

            {docMode === 'bela_summary' && (
              <>
                <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                  បញ្ជីបេឡាបច្ច័យកាន់បិណ្ឌ និងភ្ជុំបិណ្ឌទាំង ១៥ វេន (៥ ផ្នែក)
                </h1>

                <table>
                  <thead>
                    <tr>
                      <th rowSpan={2} style={{ width: '44px' }}>
                        ល.រ
                      </th>
                      <th rowSpan={2} style={{ width: '105px' }}>
                        វេនបិណ្ឌ / ថ្ងៃទី
                      </th>
                      <th colSpan={2}>បច្ច័យកសាង</th>
                      <th colSpan={2}>បច្ច័យបង្សុកូល</th>
                      <th colSpan={2}>ភ្នំខ្សាច់+រាប់បាត្រ</th>
                      <th rowSpan={2}>ប៉ុស្ដិ៍វិទ្យុ (៛)</th>
                      <th rowSpan={2}>បាយបិត្តបូរ (៛)</th>
                      <th colSpan={2}>សរុបតាមវេន</th>
                    </tr>
                    <tr>
                      <th>រៀល</th>
                      <th>$</th>
                      <th>រៀល</th>
                      <th>$</th>
                      <th>រៀល</th>
                      <th>$</th>
                      <th>រៀល</th>
                      <th>$</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(pb.belaRows || []).map((r, i) => {
                      const rowR =
                        (Number(r.kasangRiel) || 0) +
                        (Number(r.bangsukolRiel) || 0) +
                        (Number(r.phnomKhsachRiel) || 0) +
                        (Number(r.radioRiel) || 0) +
                        (Number(r.bayBattaboRiel) || 0);
                      const rowU =
                        (Number(r.kasangUsd) || 0) +
                        (Number(r.bangsukolUsd) || 0) +
                        (Number(r.phnomKhsachUsd) || 0);
                      return (
                        <tr key={r.id}>
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(i + 1)}</td>
                          <td style={{ fontWeight: 700 }}>{r.shiftLabel}</td>
                          <td style={{ textAlign: 'right' }}>{(r.kasangRiel || 0).toLocaleString()}</td>
                          <td style={{ textAlign: 'right' }}>{r.kasangUsd || 0}</td>
                          <td style={{ textAlign: 'right' }}>{(r.bangsukolRiel || 0).toLocaleString()}</td>
                          <td style={{ textAlign: 'right' }}>{r.bangsukolUsd || 0}</td>
                          <td style={{ textAlign: 'right' }}>{(r.phnomKhsachRiel || 0).toLocaleString()}</td>
                          <td style={{ textAlign: 'right' }}>{r.phnomKhsachUsd || 0}</td>
                          <td style={{ textAlign: 'right' }}>{(r.radioRiel || 0).toLocaleString()}</td>
                          <td style={{ textAlign: 'right' }}>{(r.bayBattaboRiel || 0).toLocaleString()}</td>
                          <td style={{ textAlign: 'right', fontWeight: 700 }}>{rowR.toLocaleString()}</td>
                          <td style={{ textAlign: 'right', fontWeight: 700 }}>${rowU}</td>
                        </tr>
                      );
                    })}
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'center', fontWeight: 700 }}>
                        សរុបរួមទាំង ១៥ វេន
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.kasangRiel.toLocaleString()}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>${belaTotals.kasangUsd}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.bangsukolRiel.toLocaleString()}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>${belaTotals.bangsukolUsd}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.phnomKhsachRiel.toLocaleString()}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>${belaTotals.phnomKhsachUsd}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.radioRiel.toLocaleString()}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.bayBattaboRiel.toLocaleString()}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{grandBelaRiel.toLocaleString()} ៛</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>${grandBelaUsd}</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}

            {docMode === 'shift_donors' && (
              <>
                <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                  បញ្ជីបេឡា ទាក់ទងនឹងបច្ច័យកសាងពិធីបុណ្យ កាន់បិណ្ឌ និងភ្ជុំបិណ្ឌ —{' '}
                  {currentShift.subtitle || activeShiftKey}
                </h1>

                <table>
                  <thead>
                    <tr>
                      <th rowSpan={2} style={{ width: '48px' }}>
                        ល.រ
                      </th>
                      <th rowSpan={2}>បរិយាយ (គោត្តនាម-នាម)</th>
                      <th colSpan={2}>ចំណូល</th>
                      <th colSpan={2}>ចំណាយ</th>
                      <th colSpan={2}>នៅសល់ / សម្គាល់</th>
                    </tr>
                    <tr>
                      <th style={{ width: '115px' }}>រៀល</th>
                      <th style={{ width: '85px' }}>ដុល្លារ $</th>
                      <th style={{ width: '90px' }}>រៀល</th>
                      <th style={{ width: '75px' }}>ដុល្លារ $</th>
                      <th style={{ width: '110px' }}>រៀល</th>
                      <th style={{ width: '130px' }}>សម្គាល់</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedPbDonors.map((d, idx) => (
                      <tr key={d.id}>
                        <td style={{ textAlign: 'center' }}>
                          {toKhmerDigits((safePbPage - 1) * PAGE_SIZE + idx + 1)}
                        </td>
                        <td>{d.name}</td>
                        <td style={{ textAlign: 'right' }}>
                          {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {d.amountUsd ? formatUsd(d.amountUsd) : ''}
                        </td>
                        <td />
                        <td />
                        <td style={{ textAlign: 'right' }}>
                          {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                        </td>
                        <td>{d.note}</td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                        សរុបរួម ({activeShiftKey})
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRiel(shiftTotals.riel)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsd(shiftTotals.usd)}
                      </td>
                      <td />
                      <td />
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRiel(shiftTotals.riel)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsd(shiftTotals.usd)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}

            {docMode === 'announcement_card' && (
              <>
                <h1 className="oa-a4-doc-title" style={{ marginTop: '4px' }}>
                  ទឹកប្រាក់ប្រកាសសម្រាប់{activeShiftKey}
                  <br />
                  ({currentShift.subtitle || currentBelaRow.date})
                </h1>

                <table>
                  <thead>
                    <tr>
                      <th style={{ width: '48px' }}>ល.រ</th>
                      <th>បរិយាយបច្ច័យប្រចាំវេន</th>
                      <th style={{ width: '150px' }}>ប្រាក់រៀល (៛)</th>
                      <th style={{ width: '42px' }}>និង</th>
                      <th style={{ width: '110px' }}>ប្រាក់ដុល្លារ ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ textAlign: 'center' }}>១</td>
                      <td style={{ fontWeight: 700 }}>បច្ច័យកសាងមានចំនួន</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(shiftTotals.riel)}</td>
                      <td style={{ textAlign: 'center' }}>និង</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(shiftTotals.usd)}</td>
                    </tr>
                    <tr>
                      <td style={{ textAlign: 'center' }}>២</td>
                      <td>បច្ច័យបង្សុកូលមានចំនួន</td>
                      <td style={{ textAlign: 'right' }}>{formatRiel(currentBelaRow.bangsukolRiel)}</td>
                      <td style={{ textAlign: 'center' }}>និង</td>
                      <td style={{ textAlign: 'right' }}>{formatUsd(currentBelaRow.bangsukolUsd)}</td>
                    </tr>
                    <tr>
                      <td style={{ textAlign: 'center' }}>៣</td>
                      <td>បច្ច័យរាប់បាត្រ + ភ្នំខ្សាច់ មានចំនួន</td>
                      <td style={{ textAlign: 'right' }}>{formatRiel(currentBelaRow.phnomKhsachRiel)}</td>
                      <td style={{ textAlign: 'center' }}>និង</td>
                      <td style={{ textAlign: 'right' }}>{formatUsd(currentBelaRow.phnomKhsachUsd)}</td>
                    </tr>
                    <tr>
                      <td style={{ textAlign: 'center' }}>៤</td>
                      <td>បច្ច័យប៉ុស្ដិ៍វិទ្យុមានចំនួន</td>
                      <td style={{ textAlign: 'right' }}>{formatRiel(currentBelaRow.radioRiel)}</td>
                      <td style={{ textAlign: 'center' }}>និង</td>
                      <td style={{ textAlign: 'right' }}>$0</td>
                    </tr>
                    <tr>
                      <td style={{ textAlign: 'center' }}>៥</td>
                      <td>បច្ច័យបាយបត្តបូរ មានចំនួន</td>
                      <td style={{ textAlign: 'right' }}>{formatRiel(currentBelaRow.bayBattaboRiel)}</td>
                      <td style={{ textAlign: 'center' }}>និង</td>
                      <td style={{ textAlign: 'right' }}>$0</td>
                    </tr>
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                        សរុបទាំងអស់មានចំនួន
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRiel(
                          shiftTotals.riel +
                          (Number(currentBelaRow.bangsukolRiel) || 0) +
                          (Number(currentBelaRow.phnomKhsachRiel) || 0) +
                          (Number(currentBelaRow.radioRiel) || 0) +
                          (Number(currentBelaRow.bayBattaboRiel) || 0)
                        )}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>និង</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsd(
                          shiftTotals.usd +
                          (Number(currentBelaRow.bangsukolUsd) || 0) +
                          (Number(currentBelaRow.phnomKhsachUsd) || 0)
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}

            {docMode === 'year_comparison' && (
              <>
                <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                  របាយការណ៍សង្ខេប ស្ដីពី ប្រាក់ចំណូលបុណ្យកាន់បិណ្ឌ និងភ្ជុំបិណ្ឌ (ឆ្នាំ២០២៤–២០២៦)
                </h1>

                <table>
                  <thead>
                    <tr>
                      <th>ឆ្នាំ</th>
                      <th>បច្ច័យកសាង (៛ / $)</th>
                      <th>ភ្នំខ្សាច់ (៛ / $)</th>
                      <th>បង្សុកូល (៛ / $)</th>
                      <th>បូជាព្រះធម៌ (៛)</th>
                      <th>បាយបិត្តបូរ (៛)</th>
                      <th>សរុបប្រចាំឆ្នាំ (៛ / $)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(pb.comparisonRows || []).map((r, i) => (
                      <tr key={i}>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>{r.year}</td>
                        <td style={{ textAlign: 'right' }}>
                          {formatRiel(r.kasangRiel)} / {formatUsd(r.kasangUsd)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {formatRiel(r.phnomKhsachRiel)} / {formatUsd(r.phnomKhsachUsd)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {formatRiel(r.bangsukolRiel)} / {formatUsd(r.bangsukolUsd)}
                        </td>
                        <td style={{ textAlign: 'right' }}>{formatRiel(r.radioRiel)}</td>
                        <td style={{ textAlign: 'right' }}>{formatRiel(r.bayBattaboRiel)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>
                          {formatRiel(r.totalRiel)} / {formatUsd(r.totalUsd)}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>កើន/ថយ (២៥-&gt;២៦)</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>+15,505,100 ៛ / +$9,900</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>+512,000 ៛ / +$5</td>
                      <td style={{ textAlign: 'right' }}>-4,055,500 ៛ / -$85</td>
                      <td style={{ textAlign: 'right' }}>-1,242,500 ៛</td>
                      <td style={{ textAlign: 'right' }}>+766,600 ៛</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>+11,485,700 ៛ / +$9,820</td>
                    </tr>
                  </tbody>
                </table>
                <div style={{ marginTop: '8px', fontWeight: 700 }}>{pb.leaderNote}</div>
              </>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '14px',
                marginTop: '20px',
                textAlign: 'center',
                fontSize: '12.5px'
              }}
            >
              <div>
                <div>បានឃើញ និងឯកភាព</div>
                <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                  ព្រះគ្រូចៅអធិការ
                </div>
              </div>
              <div>
                <div>បានឃើញ និង.................</div>
                <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                  គណៈកម្មការវត្ត
                </div>
              </div>
              <div>
                <div>ខេមវ័ន, ថ្ងៃទី១២ ខែតុលា ឆ្នាំ២០២៦</div>
                <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                  អ្នកធ្វើរបាយការណ៍
                </div>
                <div style={{ marginTop: '40px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
              </div>
            </div>
          </A4SheetScaler>
        )}
      </div>
    );
  }

  // ==========================================================================
  // 2. [ ☸️ កឋិនទាន ]
  // ==========================================================================
  if (activeSubTab === 'kathin') {
    const kt = ceremonies.kathin;
    const groupsData = kt.groupsData || {};
    const groupKeys = Object.keys(groupsData);
    const activeGroupKey = groupsData[kt.activeGroupKey] ? kt.activeGroupKey : groupKeys[0];
    const currentGroup = groupsData[activeGroupKey] || {
      label: activeGroupKey,
      title: '',
      donors: []
    };
    const docMode = kt.docMode || 'summary_all';

    const filteredDonors = (currentGroup.donors || []).filter(
      (d) =>
        !searchQuery.trim() ||
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (d.note && d.note.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const totalPages = Math.max(1, Math.ceil(filteredDonors.length / PAGE_SIZE));
    const safePage = Math.min(donorPage, totalPages);
    const pagedDonors = filteredDonors.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    const groupTotals = (currentGroup.donors || []).reduce(
      (acc, d) => {
        acc.cashRiel += Number(d.cashRiel) || 0;
        acc.cashUsd += Number(d.cashUsd) || 0;
        acc.qrRiel += Number(d.qrRiel) || 0;
        acc.qrUsd += Number(d.qrUsd) || 0;
        return acc;
      },
      { cashRiel: 0, cashUsd: 0, qrRiel: 0, qrUsd: 0 }
    );

    const handleAddKtDonor = (e) => {
      e.preventDefault();
      if (isHistoricalLocked || !newKtDonor.name.trim()) return;
      mutateAppState((d) => {
        d.ceremonies.kathin.groupsData[activeGroupKey].donors.unshift({
          id: `kt-${Date.now()}`,
          name: newKtDonor.name.trim(),
          cashRiel: Number(newKtDonor.cashRiel) || 0,
          cashUsd: Number(newKtDonor.cashUsd) || 0,
          qrRiel: Number(newKtDonor.qrRiel) || 0,
          qrUsd: Number(newKtDonor.qrUsd) || 0,
          note: newKtDonor.note.trim()
        });
      });
      setNewKtDonor({ name: '', cashRiel: '', cashUsd: '', qrRiel: '', qrUsd: '', note: '' });
    };

    const handleDeleteKtDonor = (id) => {
      if (isHistoricalLocked) return;
      mutateAppState((d) => {
        const list = d.ceremonies.kathin.groupsData[activeGroupKey].donors;
        d.ceremonies.kathin.groupsData[activeGroupKey].donors = list.filter((x) => x.id !== id);
      });
    };

    const ktOrientation = docMode === 'monk_requisites' ? 'portrait' : 'landscape';

    const ktHeaderControls = (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
        <select
          style={{
            width: '185px',
            padding: '4px 8px',
            fontSize: '12px',
            borderRadius: '999px',
            background: '#ffffff',
            color: '#0d0a6e',
            border: 'none',
            fontWeight: 700
          }}
          value={activeGroupKey}
          onChange={(e) => {
            setDonorPage(1);
            mutateAppState((d) => {
              d.ceremonies.kathin.activeGroupKey = e.target.value;
            });
          }}
        >
          {groupKeys.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>

        {[
          { id: 'summary_all', label: 'បញ្ជីសរុប (QR)' },
          { id: 'donor_list', label: 'បញ្ជីពុទ្ធបរិស័ទ' },
          { id: 'monk_requisites', label: 'បរិក្ខារព្រះសង្ឃ' }
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            className={`oa-desk-zoom-btn ${docMode === m.id ? 'oa-is-on' : ''}`}
            onClick={() =>
              mutateAppState((d) => {
                d.ceremonies.kathin.docMode = m.id;
              })
            }
          >
            {m.label}
          </button>
        ))}
      </div>
    );

    return (
      <div className={`oa-split-layout ${paperOnlyMode ? 'oa-paper-only' : ''}`}>
        {showEditor && (
          <div className="oa-editor-panel">
            <div className="oa-panel-header">
              <h2 className="oa-panel-title">☸️ បញ្ជីកឋិនទាន (សាច់ប្រាក់ &amp; QR)</h2>
            </div>

            <div className="oa-form-field" style={{ marginBottom: '10px' }}>
              <label className="oa-field-label">ជ្រើសរើសបញ្ជីកឋិន</label>
              <select
                value={activeGroupKey}
                onChange={(e) => {
                  setDonorPage(1);
                  mutateAppState((d) => {
                    d.ceremonies.kathin.activeGroupKey = e.target.value;
                  });
                }}
              >
                {groupKeys.map((k) => (
                  <option key={k} value={k}>
                    {k} ({toKhmerDigits(groupsData[k].donors.length)} នាក់)
                  </option>
                ))}
              </select>
            </div>

            <form onSubmit={handleAddKtDonor}>
              <div className="oa-form-grid">
                <div className="oa-form-field oa-col-span-2">
                  <label className="oa-field-label">គោត្តនាម-នាមពុទ្ធបរិស័ទ *</label>
                  <input
                    type="text"
                    required
                    disabled={isHistoricalLocked}
                    placeholder="វាយឈ្មោះសប្បុរសជន..."
                    value={newKtDonor.name}
                    onChange={(e) => setNewKtDonor({ ...newKtDonor, name: e.target.value })}
                  />
                </div>
                <div className="oa-form-field">
                  <label className="oa-field-label">សាច់ប្រាក់ (៛)</label>
                  <FormattedNumberInput
                    disabled={isHistoricalLocked}
                    value={newKtDonor.cashRiel}
                    onValueChange={(raw) => setNewKtDonor({ ...newKtDonor, cashRiel: raw })}
                  />
                </div>
                <div className="oa-form-field">
                  <label className="oa-field-label">សាច់ប្រាក់ ($)</label>
                  <FormattedNumberInput
                    allowDecimal
                    disabled={isHistoricalLocked}
                    value={newKtDonor.cashUsd}
                    onValueChange={(raw) => setNewKtDonor({ ...newKtDonor, cashUsd: raw })}
                  />
                </div>
                <div className="oa-form-field">
                  <label className="oa-field-label">QR (៛)</label>
                  <FormattedNumberInput
                    disabled={isHistoricalLocked}
                    value={newKtDonor.qrRiel}
                    onValueChange={(raw) => setNewKtDonor({ ...newKtDonor, qrRiel: raw })}
                  />
                </div>
                <div className="oa-form-field">
                  <label className="oa-field-label">QR ($)</label>
                  <FormattedNumberInput
                    allowDecimal
                    disabled={isHistoricalLocked}
                    value={newKtDonor.qrUsd}
                    onValueChange={(raw) => setNewKtDonor({ ...newKtDonor, qrUsd: raw })}
                  />
                </div>
              </div>
              <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="oa-btn-primary" disabled={isHistoricalLocked}>
                  ➕ បន្ថែមឈ្មោះកឋិន
                </button>
              </div>
            </form>

            <div style={{ marginTop: '10px' }}>
              <input
                type="text"
                placeholder={`🔍 ស្វែងរកឈ្មោះ (${filteredDonors.length} នាក់)...`}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setDonorPage(1);
                }}
              />
            </div>

            {totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '8px',
                  fontSize: '12px'
                }}
              >
                <span>
                  ទំព័រ A4៖ {toKhmerDigits(safePage)} / {toKhmerDigits(totalPages)}
                </span>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button
                    type="button"
                    className="oa-btn-ghost"
                    disabled={safePage <= 1}
                    onClick={() => setDonorPage((p) => Math.max(1, p - 1))}
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    className="oa-btn-ghost"
                    disabled={safePage >= totalPages}
                    onClick={() => setDonorPage((p) => Math.min(totalPages, p + 1))}
                  >
                    ▶
                  </button>
                </div>
              </div>
            )}

            <div className="oa-items-list">
              {pagedDonors.map((d, idx) => (
                <div key={d.id} className="oa-item-row-card">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '13px' }}>
                      {toKhmerDigits((safePage - 1) * PAGE_SIZE + idx + 1)}. {d.name}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--oa-text-muted)' }}>
                      {formatRiel(d.cashRiel)} / {formatUsd(d.cashUsd)}
                      {(d.qrRiel > 0 || d.qrUsd > 0) && ` • QR: ${formatRiel(d.qrRiel)}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="oa-btn-matte oa-btn-matte-danger"
                    disabled={isHistoricalLocked}
                    onClick={() => handleDeleteKtDonor(d.id)}
                  >
                    លុប
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {showA4 && (
          <A4SheetScaler
            title={`បុណ្យកឋិនទាន វត្តខេមវ័ន`}
            pdfFileName={`បុណ្យកឋិនទាន-${docMode}.pdf`}
            orientation={ktOrientation}
            headerControls={ktHeaderControls}
          >
            <WatKhemavanHeader
              leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
              leftCentered={true}
              leftIsMoulFirst={true}
            />

            {docMode === 'summary_all' && (
              <>
                <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                  បញ្ជីសរុបបច្ច័យបុណ្យកឋិនទានសាមគ្គី ថ្ងៃទី១៤-១៥ ខែវិច្ឆិកា ឆ្នាំ២០២៦
                </h1>

                <table>
                  <thead>
                    <tr>
                      <th rowSpan={2} style={{ width: '44px' }}>
                        ល.រ
                      </th>
                      <th rowSpan={2}>គោត្តនាម-នាម / ផ្នែកទទួលបច្ច័យ</th>
                      <th colSpan={2}>ចំនួនបច្ច័យ (សាច់ប្រាក់)</th>
                      <th colSpan={2}>តាមរយៈ QR</th>
                      <th colSpan={2}>សរុប</th>
                    </tr>
                    <tr>
                      <th>រៀល</th>
                      <th>ដុល្លា</th>
                      <th>រៀល</th>
                      <th>ដុល្លា</th>
                      <th>រៀល</th>
                      <th>ដុល្លា</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(kt.summary2026 || []).map((row, idx) => (
                      <tr key={row.id}>
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td>{row.title}</td>
                        <td style={{ textAlign: 'right' }}>{formatRiel(row.cashRiel)}</td>
                        <td style={{ textAlign: 'right' }}>{formatUsd(row.cashUsd)}</td>
                        <td style={{ textAlign: 'right' }}>{formatRiel(row.qrRiel)}</td>
                        <td style={{ textAlign: 'right' }}>{formatUsd(row.qrUsd)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(row.totalRiel)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(row.totalUsd)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                        សរុបរួមបុណ្យកឋិនទាន ឆ្នាំ២០២៦
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>79,702,400 ៛</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>$2,420</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>90,000 ៛</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>$0</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>79,792,400 ៛</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>$2,420</td>
                    </tr>
                  </tbody>
                </table>

                {/* 4 Signatures matching Excel បញ្ជីសរុប Drawing Textboxes */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr 1fr',
                    gap: '12px',
                    marginTop: '24px',
                    textAlign: 'center',
                    fontSize: '12.5px'
                  }}
                >
                  <div>
                    <div>បានឃើញ និង.................</div>
                    <div className="oa-moul-heading" style={{ fontSize: '12.5px', marginTop: '4px' }}>
                      ព្រះគ្រូចៅអធិការ
                    </div>
                  </div>
                  <div>
                    <div>បានឃើញ និង.................</div>
                    <div className="oa-moul-heading" style={{ fontSize: '12.5px', marginTop: '4px' }}>
                      គណៈកម្មការវត្ត
                    </div>
                  </div>
                  <div>
                    <div>បានឃើញ និង.................</div>
                    <div className="oa-moul-heading" style={{ fontSize: '12.5px', marginTop: '4px' }}>
                      ប្រធានបេឡា
                    </div>
                  </div>
                  <div>
                    <div>ខេមវ័ន, ថ្ងៃទី១៦ វិច្ឆិកា ២០២៦</div>
                    <div className="oa-moul-heading" style={{ fontSize: '12.5px', marginTop: '4px' }}>
                      អ្នកធ្វើរបាយការណ៍
                    </div>
                  </div>
                </div>
              </>
            )}

            {docMode === 'donor_list' && (
              <>
                <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                  {currentGroup.title || activeGroupKey} (ទំព័រ {toKhmerDigits(safePage)} /{' '}
                  {toKhmerDigits(totalPages)})
                </h1>

                <table>
                  <thead>
                    <tr>
                      <th rowSpan={2} style={{ width: '44px' }}>
                        ល.រ
                      </th>
                      <th rowSpan={2}>គោត្តនាម-នាម</th>
                      <th colSpan={2}>ចំនួនបច្ច័យ</th>
                      <th colSpan={2}>តាមរយៈ QR</th>
                      <th rowSpan={2} style={{ width: '130px' }}>
                        ផ្សេងៗ
                      </th>
                    </tr>
                    <tr>
                      <th style={{ width: '115px' }}>រៀល</th>
                      <th style={{ width: '80px' }}>ដុល្លា</th>
                      <th style={{ width: '105px' }}>រៀល</th>
                      <th style={{ width: '75px' }}>ដុល្លា</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedDonors.map((d, idx) => (
                      <tr key={d.id}>
                        <td style={{ textAlign: 'center' }}>
                          {toKhmerDigits((safePage - 1) * PAGE_SIZE + idx + 1)}
                        </td>
                        <td>{d.name}</td>
                        <td style={{ textAlign: 'right' }}>
                          {d.cashRiel ? formatRiel(d.cashRiel) : ''}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {d.cashUsd ? formatUsd(d.cashUsd) : ''}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {d.qrRiel ? formatRiel(d.qrRiel) : ''}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {d.qrUsd ? formatUsd(d.qrUsd) : ''}
                        </td>
                        <td>{d.note}</td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                        សរុបបញ្ជី «{activeGroupKey}»
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRiel(groupTotals.cashRiel)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsd(groupTotals.cashUsd)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRiel(groupTotals.qrRiel)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsd(groupTotals.qrUsd)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRiel(groupTotals.cashRiel + groupTotals.qrRiel)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}

            {docMode === 'monk_requisites' && (
              <>
                <h1 className="oa-a4-doc-title" style={{ marginTop: '4px' }}>
                  របាយការណ៍ប្រាក់ចំណូលសរុប និងបរិក្ខារព្រះសង្ឃ
                  <br />
                  ក្នុងកម្មវិធីបុណ្យកឋិនទានសាមគ្គី វត្តខេមវ័ន (បឹងស្នាយ)
                </h1>

                <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                  ១. ចំណូលគ្រប់ផ្នែក (ថ្ងៃទី០១-០២ ខែវិច្ឆិកា ឆ្នាំ២០២៥)
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>ផ្នែកបច្ច័យ</th>
                      <th>ថ្ងៃទី០១</th>
                      <th>ថ្ងៃទី០២</th>
                      <th>សរុបតាមផ្នែក</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(kt.summary2025Sections || []).map((s, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 700 }}>{s.section}</td>
                        <td style={{ textAlign: 'right' }}>
                          {formatRiel(s.day1Riel)} / {formatUsd(s.day1Usd)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {formatRiel(s.day2Riel)} / {formatUsd(s.day2Usd)}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>
                          {formatRiel(s.totalRiel)} / {formatUsd(s.totalUsd)}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700 }}>
                        សរុបគ្រប់ផ្នែកទាំង ៣
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        96,754,500 ៛ និង $1,390
                      </td>
                    </tr>
                  </tbody>
                </table>

                <p style={{ fontWeight: 700, marginTop: '10px' }}>{kt.leaderNote}</p>

                <div style={{ fontWeight: 700, marginTop: '12px', marginBottom: '4px' }}>
                  ២. បរិក្ខារព្រះសង្ឃ
                </div>
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: '56px' }}>ល.រ</th>
                      <th>បរិយាយ</th>
                      <th style={{ width: '150px' }}>ចំនួន</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(kt.requisites || []).map((req, idx) => (
                      <tr key={req.id}>
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td style={{ fontWeight: 700 }}>{req.name}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>
                          {toKhmerDigits(req.qty)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </A4SheetScaler>
        )}
      </div>
    );
  }

  // ==========================================================================
  // 3. [ 🌴 ចូលឆ្នាំខ្មែរ ] (A4 Landscape) & 4. [ 🕯️ ឆេងម៉េង ] (A4 Portrait)
  // ==========================================================================
  const ceremonyKey = activeSubTab === 'khmer_new_year' ? 'khmer_new_year' : 'cheng_meng';
  const ceremony = ceremonies[ceremonyKey];
  const isKny = ceremonyKey === 'khmer_new_year';

  const totals = (ceremony.items || []).reduce(
    (acc, item) => {
      const r = Number(item.amountRiel) || 0;
      const u = Number(item.amountUsd) || 0;
      if (item.type === 'income') {
        acc.incR += r;
        acc.incU += u;
      } else {
        acc.expR += r;
        acc.expU += u;
      }
      return acc;
    },
    { incR: 0, incU: 0, expR: 0, expU: 0 }
  );

  const handleAddSimple = (e) => {
    e.preventDefault();
    if (isHistoricalLocked || !newSimpleItem.description.trim()) return;
    mutateAppState((d) => {
      d.ceremonies[ceremonyKey].items.push({
        id: `${ceremonyKey}-${Date.now()}`,
        date: newSimpleItem.date.trim() || 'ថ្ងៃបុណ្យ',
        category: newSimpleItem.category,
        description: newSimpleItem.description.trim(),
        type: newSimpleItem.type,
        amountRiel: Number(newSimpleItem.amountRiel) || 0,
        amountUsd: Number(newSimpleItem.amountUsd) || 0
      });
    });
    setNewSimpleItem((prev) => ({ ...prev, description: '', amountRiel: '', amountUsd: '' }));
  };

  const handleDeleteSimple = (id) => {
    if (isHistoricalLocked) return;
    mutateAppState((d) => {
      d.ceremonies[ceremonyKey].items = d.ceremonies[ceremonyKey].items.filter((x) => x.id !== id);
    });
  };

  return (
    <div className={`oa-split-layout ${paperOnlyMode ? 'oa-paper-only' : ''}`}>
      {showEditor && (
        <div className="oa-editor-panel">
          <div className="oa-panel-header">
            <h2 className="oa-panel-title">
              {isKny ? '🌴' : '🕯️'} {ceremony.shortTitle}
            </h2>
          </div>

          <form onSubmit={handleAddSimple}>
            <div className="oa-form-grid">
              <div className="oa-form-field">
                <label className="oa-field-label">ប្រភេទ</label>
                <select
                  disabled={isHistoricalLocked}
                  value={newSimpleItem.type}
                  onChange={(e) => setNewSimpleItem({ ...newSimpleItem, type: e.target.value })}
                >
                  <option value="income">📥 ចំណូល</option>
                  <option value="expense">📤 ចំណាយ</option>
                </select>
              </div>
              <div className="oa-form-field">
                <label className="oa-field-label">ថ្ងៃ ខែ ឆ្នាំ</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  placeholder="ឧ. ១៤ មេសា ២០២៥"
                  value={newSimpleItem.date}
                  onChange={(e) => setNewSimpleItem({ ...newSimpleItem, date: e.target.value })}
                />
              </div>
              <div className="oa-form-field oa-col-span-2">
                <label className="oa-field-label">បរិយាយ *</label>
                <input
                  type="text"
                  required
                  disabled={isHistoricalLocked}
                  value={newSimpleItem.description}
                  onChange={(e) =>
                    setNewSimpleItem({ ...newSimpleItem, description: e.target.value })
                  }
                />
              </div>
              <div className="oa-form-field">
                <label className="oa-field-label">រៀល (៛)</label>
                <FormattedNumberInput
                  disabled={isHistoricalLocked}
                  value={newSimpleItem.amountRiel}
                  onValueChange={(raw) =>
                    setNewSimpleItem({ ...newSimpleItem, amountRiel: raw })
                  }
                />
              </div>
              <div className="oa-form-field">
                <label className="oa-field-label">ដុល្លារ ($)</label>
                <FormattedNumberInput
                  allowDecimal
                  disabled={isHistoricalLocked}
                  value={newSimpleItem.amountUsd}
                  onValueChange={(raw) =>
                    setNewSimpleItem({ ...newSimpleItem, amountUsd: raw })
                  }
                />
              </div>
            </div>
            <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="oa-btn-primary" disabled={isHistoricalLocked}>
                ➕ បន្ថែមខ្ទង់
              </button>
            </div>
          </form>

          <div className="oa-items-list">
            {(ceremony.items || []).map((item, idx) => (
              <div key={item.id} className="oa-item-row-card">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '13px' }}>
                    {toKhmerDigits(idx + 1)}. {item.description}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--oa-text-muted)' }}>
                    {item.date} • {formatRiel(item.amountRiel)} / {formatUsd(item.amountUsd)}
                  </div>
                </div>
                <button
                  type="button"
                  className="oa-btn-matte oa-btn-matte-danger"
                  disabled={isHistoricalLocked}
                  onClick={() => handleDeleteSimple(item.id)}
                >
                  លុប
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showA4 && (
        <A4SheetScaler
          title={`${ceremony.shortTitle} (វត្តខេមវ័ន)`}
          pdfFileName={`${ceremony.shortTitle}-វត្តខេមវ័ន.pdf`}
          orientation={isKny ? 'landscape' : 'portrait'}
          headerControls={
            isKny ? (
              <div style={{ display: 'inline-flex', gap: '5px' }}>
                <button
                  type="button"
                  className={`oa-desk-zoom-btn ${ceremony.docMode === 'bela_all' ? 'oa-is-on' : ''}`}
                  onClick={() =>
                    mutateAppState((d) => {
                      d.ceremonies.khmer_new_year.docMode = 'bela_all';
                    })
                  }
                >
                  បញ្ជីបេឡា ៣ ផ្នែក
                </button>
                <button
                  type="button"
                  className={`oa-desk-zoom-btn ${ceremony.docMode === 'comparison_24_25' ? 'oa-is-on' : ''
                    }`}
                  onClick={() =>
                    mutateAppState((d) => {
                      d.ceremonies.khmer_new_year.docMode = 'comparison_24_25';
                    })
                  }
                >
                  កើន/ថយ (២៤-២៥)
                </button>
              </div>
            ) : null
          }
        >
          <WatKhemavanHeader
            leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
            leftCentered={true}
            leftIsMoulFirst={true}
          />

          <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
            {isKny && ceremony.docMode === 'comparison_24_25'
              ? 'របាយការណ៍សង្ខេប ស្ដីពី ប្រាក់ចំណូលបុណ្យចូលឆ្នាំប្រពៃណីជាតិខ្មែរ (២០២៤–២០២៥)'
              : `បញ្ជីបេឡាចំណូល-ចំណាយ ${ceremony.name}`}
          </h1>

          {isKny && ceremony.docMode === 'comparison_24_25' ? (
            <table>
              <thead>
                <tr>
                  <th rowSpan={2}>ឆ្នាំ</th>
                  <th colSpan={2}>បច្ច័យកសាង</th>
                  <th colSpan={2}>ភ្នំខ្សាច់+រាប់បាត្រ</th>
                  <th colSpan={2}>បង្សុកូល</th>
                  <th colSpan={2}>សរុបប្រចាំឆ្នាំ</th>
                </tr>
                <tr>
                  <th>រៀល</th>
                  <th>ដុល្លារ</th>
                  <th>រៀល</th>
                  <th>ដុល្លារ</th>
                  <th>រៀល</th>
                  <th>ដុល្លារ</th>
                  <th>រៀល</th>
                  <th>ដុល្លារ</th>
                </tr>
              </thead>
              <tbody>
                {(ceremony.comparisonRows || []).map((r, i) => (
                  <tr key={i}>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{r.year}</td>
                    <td style={{ textAlign: 'right' }}>{formatRiel(r.kasangRiel)}</td>
                    <td style={{ textAlign: 'right' }}>{formatUsd(r.kasangUsd)}</td>
                    <td style={{ textAlign: 'right' }}>{formatRiel(r.phnomKhsachRiel)}</td>
                    <td style={{ textAlign: 'right' }}>{formatUsd(r.phnomKhsachUsd)}</td>
                    <td style={{ textAlign: 'right' }}>{formatRiel(r.bangsukolRiel)}</td>
                    <td style={{ textAlign: 'right' }}>{formatUsd(r.bangsukolUsd)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(r.totalRiel)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(r.totalUsd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table>
              <thead>
                <tr>
                  <th rowSpan={2} style={{ width: '44px' }}>
                    ល.រ
                  </th>
                  <th rowSpan={2} style={{ width: '115px' }}>
                    ថ្ងៃ ខែ ឆ្នាំ
                  </th>
                  <th rowSpan={2}>បរិយាយ</th>
                  <th colSpan={2}>ចំណូល</th>
                  <th colSpan={2}>ចំណាយ</th>
                  <th colSpan={2}>នៅសល់</th>
                </tr>
                <tr>
                  <th>រៀល</th>
                  <th>ដុល្លា</th>
                  <th>រៀល</th>
                  <th>ដុល្លា</th>
                  <th>រៀល</th>
                  <th>ដុល្លា</th>
                </tr>
              </thead>
              <tbody>
                {(ceremony.items || []).map((item, idx) => {
                  const isInc = item.type === 'income';
                  return (
                    <tr key={item.id}>
                      <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                      <td style={{ textAlign: 'center' }}>{item.date}</td>
                      <td>{item.description}</td>
                      <td style={{ textAlign: 'right' }}>
                        {isInc && item.amountRiel ? formatRiel(item.amountRiel) : ''}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {isInc && item.amountUsd ? formatUsd(item.amountUsd) : ''}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {!isInc && item.amountRiel ? formatRiel(item.amountRiel) : ''}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {!isInc && item.amountUsd ? formatUsd(item.amountUsd) : ''}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {isInc && item.amountRiel ? formatRiel(item.amountRiel) : ''}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {isInc && item.amountUsd ? formatUsd(item.amountUsd) : ''}
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700 }}>
                    សរុបទាំងអស់ / នៅសល់សរុប
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(totals.incR)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(totals.incU)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(totals.expR)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(totals.expU)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>
                    {formatRiel(totals.incR - totals.expR)}
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>
                    {formatUsd(totals.incU - totals.expU)}
                  </td>
                </tr>
              </tbody>
            </table>
          )}

          <div className="oa-a4-signatures-grid" style={{ marginTop: '24px', fontSize: '13px' }}>
            <div>
              {isKny ? (
                <>
                  <div>ថ្ងៃសុក្រ ៦រោច ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៨</div>
                  <div>ត្រូវនឹងថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥</div>
                </>
              ) : (
                <>
                  <div>បានឃើញ និងឯកភាព</div>
                  <div>វត្តខេមវ័ន, ខែមេសា ឆ្នាំ២០២៦</div>
                </>
              )}
              <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                ព្រះគ្រូចៅអធិការ
              </div>
            </div>
            <div>
              {isKny ? (
                <>
                  <div>ថ្ងៃសុក្រ ៦រោច ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៨</div>
                  <div>ត្រូវនឹងថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥</div>
                </>
              ) : (
                <>
                  <div>វត្តខេមវ័ន, ខែមេសា ឆ្នាំ២០២៦</div>
                </>
              )}
              <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                អ្នកធ្វើតារាង
              </div>
              <div style={{ marginTop: '44px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
            </div>
          </div>
        </A4SheetScaler>
      )}
    </div>
  );
}
