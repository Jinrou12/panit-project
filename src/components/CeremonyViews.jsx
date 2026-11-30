import React, { useState } from 'react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';
import InlinePaperCell, {
  InlineCommaInput,
  InlineTextInput,
  parseLiveCommaNumber
} from './InlinePaperCell';
import { formatRiel, formatUsd, toKhmerDigits } from '../utils/khmerUtils';
import { getTodayDDMMYYYY } from '../utils/khmerCalendar';

/**
 * Wat Khemavan (Boeng Snay) 4 Ceremonies — Pure Paper-First Full-Row Inline Editing (/mp)
 *  1. ភ្ជុំបិណ្ឌ (bela_summary, shift_donors, announcement_card, year_comparison)
 *  2. កឋិនទាន (summary_all, donor_list, monk_requisites)
 *  3. ចូលឆ្នាំខ្មែរ (A4 Landscape)
 *  4. ឆេងម៉េង (A4 Portrait)
 */
export default function CeremonyViews({
  activeSubTab,
  appState,
  mutateAppState,
  isMobile = false
}) {
  const { ceremonies, isHistoricalLocked } = appState;
  const activeYear = String(appState.activeYear || '2026');
  const activeYearKh = toKhmerDigits(activeYear);

  const [searchQuery, setSearchQuery] = useState('');
  const [donorPage, setDonorPage] = useState(1);
  const PAGE_SIZE = 32;

  /**
   * Unified Full-Row Inline Edit State across all Ceremony tables:
   * null OR { kind: string, id: string|number, focusField: string, draft: object }
   */
  const [editingRow, setEditingRow] = useState(null);

  const updateRowDraft = (patch) => {
    setEditingRow((prev) => (prev ? { ...prev, draft: { ...prev.draft, ...patch } } : prev));
  };

  const cancelEditingRow = () => setEditingRow(null);

  const getCellTriggerProps = (openFn) => {
    if (isHistoricalLocked) return {};
    return isMobile
      ? {
          onClick: (e) => {
            e.stopPropagation();
            openFn();
          }
        }
      : {
          onDoubleClick: (e) => {
            e.stopPropagation();
            openFn();
          }
        };
  };

  const renderRowSaveCancel = (onCommit) => (
    <div className="oa-row-edit-actions oa-no-print">
      <button
        type="button"
        className="oa-row-save-btn"
        title="រក្សាទុកជួរនេះ (Enter)"
        onClick={(e) => {
          e.stopPropagation();
          onCommit();
        }}
      >
        ✓
      </button>
      <button
        type="button"
        className="oa-row-cancel-btn"
        title="បោះបង់ (Esc)"
        onClick={(e) => {
          e.stopPropagation();
          cancelEditingRow();
        }}
      >
        ✕
      </button>
    </div>
  );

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
        (d.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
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

    const commitPbRow = (rowState = editingRow) => {
      if (!rowState || isHistoricalLocked) {
        setEditingRow(null);
        return;
      }
      const { kind, id, draft } = rowState;
      if (kind === 'pb_bela') {
        mutateAppState((d) => {
          const row = (d.ceremonies.pchum_ben.belaRows || []).find((r) => r.id === id);
          if (!row) return;
          row.shiftLabel = draft.shiftLabel.trim() || row.shiftLabel;
          row.kasangRiel = parseLiveCommaNumber(draft.kasangRiel, false);
          row.kasangUsd = parseLiveCommaNumber(draft.kasangUsd, true);
          row.bangsukolRiel = parseLiveCommaNumber(draft.bangsukolRiel, false);
          row.bangsukolUsd = parseLiveCommaNumber(draft.bangsukolUsd, true);
          row.phnomKhsachRiel = parseLiveCommaNumber(draft.phnomKhsachRiel, false);
          row.phnomKhsachUsd = parseLiveCommaNumber(draft.phnomKhsachUsd, true);
          row.radioRiel = parseLiveCommaNumber(draft.radioRiel, false);
          row.bayBattaboRiel = parseLiveCommaNumber(draft.bayBattaboRiel, false);
        });
      } else if (kind === 'pb_donor') {
        mutateAppState((d) => {
          const item = (d.ceremonies.pchum_ben.shiftsData[activeShiftKey]?.donors || []).find(
            (x) => x.id === id
          );
          if (!item) return;
          item.name = draft.name.trim();
          item.amountRiel = parseLiveCommaNumber(draft.amountRiel, false);
          item.amountUsd = parseLiveCommaNumber(draft.amountUsd, true);
          item.note = draft.note.trim();
        });
      }
      setEditingRow(null);
    };

    const handlePbKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitPbRow();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEditingRow();
      }
    };

    const startPbBelaEdit = (r, focusField) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'pb_bela' && editingRow.id === r.id) return;
      if (editingRow) commitPbRow(editingRow);
      setEditingRow({
        kind: 'pb_bela',
        id: r.id,
        focusField,
        draft: {
          shiftLabel: r.shiftLabel || '',
          kasangRiel: r.kasangRiel ? String(r.kasangRiel) : '',
          kasangUsd: r.kasangUsd ? String(r.kasangUsd) : '',
          bangsukolRiel: r.bangsukolRiel ? String(r.bangsukolRiel) : '',
          bangsukolUsd: r.bangsukolUsd ? String(r.bangsukolUsd) : '',
          phnomKhsachRiel: r.phnomKhsachRiel ? String(r.phnomKhsachRiel) : '',
          phnomKhsachUsd: r.phnomKhsachUsd ? String(r.phnomKhsachUsd) : '',
          radioRiel: r.radioRiel ? String(r.radioRiel) : '',
          bayBattaboRiel: r.bayBattaboRiel ? String(r.bayBattaboRiel) : ''
        }
      });
    };

    const startPbDonorEdit = (donor, focusField) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'pb_donor' && editingRow.id === donor.id) return;
      if (editingRow) commitPbRow(editingRow);
      setEditingRow({
        kind: 'pb_donor',
        id: donor.id,
        focusField,
        draft: {
          name: donor.name || '',
          amountRiel: donor.amountRiel ? String(donor.amountRiel) : '',
          amountUsd: donor.amountUsd ? String(donor.amountUsd) : '',
          note: donor.note || ''
        }
      });
    };

    const handleQuickAddPbDonor = () => {
      if (isHistoricalLocked) return;
      if (editingRow) commitPbRow(editingRow);
      const newId = `pb-${Date.now()}`;
      setSearchQuery('');
      mutateAppState((d) => {
        if (!d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors) {
          d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors = [];
        }
        d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors.unshift({
          id: newId,
          name: '',
          amountRiel: 0,
          amountUsd: 0,
          note: ''
        });
      });
      setDonorPage(1);
      setEditingRow({
        kind: 'pb_donor',
        id: newId,
        focusField: 'name',
        draft: { name: '', amountRiel: '', amountUsd: '', note: '' }
      });
    };

    const handleDeletePbDonor = (id) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'pb_donor' && editingRow.id === id) setEditingRow(null);
      mutateAppState((d) => {
        const list = d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors;
        d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors = list.filter((x) => x.id !== id);
      });
    };

    const updateCurrentBelaField = (field, num) => {
      if (isHistoricalLocked) return;
      mutateAppState((d) => {
        const row = d.ceremonies.pchum_ben.belaRows?.[shiftIndex];
        if (row) row[field] = num;
      });
    };

    const pbOrientation = docMode === 'announcement_card' ? 'portrait' : 'landscape';

    const pbHeaderControls = (
      <div className="oa-paper-toolbar-controls">
        <div className="oa-month-combo-pill">
          <select
            className="oa-month-combo-select"
            value={activeShiftKey}
            onChange={(e) => {
              if (editingRow) commitPbRow(editingRow);
              setDonorPage(1);
              mutateAppState((d) => {
                d.ceremonies.pchum_ben.activeShiftKey = e.target.value;
              });
            }}
          >
            {shiftKeys.map((k) => (
              <option key={k} value={k}>
                {k} ({toKhmerDigits((shiftsData[k]?.donors || []).length)})
              </option>
            ))}
          </select>
        </div>

        <div className="oa-paper-submode-group">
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
              onClick={() => {
                if (editingRow) commitPbRow(editingRow);
                mutateAppState((d) => {
                  d.ceremonies.pchum_ben.docMode = m.id;
                });
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {docMode === 'shift_donors' && (
          <div className="oa-paper-quick-btns">
            {!isHistoricalLocked && (
              <button
                type="button"
                className="oa-desk-zoom-btn oa-paper-action-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleQuickAddPbDonor();
                }}
              >
                + សប្បុរសជន
              </button>
            )}
            <input
              type="text"
              className="oa-toolbar-search-input"
              placeholder="🔍 ស្វែងរក..."
              value={searchQuery}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setDonorPage(1);
              }}
            />
            {totalPbPages > 1 && (
              <div className="oa-toolbar-pager">
                <button
                  type="button"
                  className="oa-desk-zoom-btn"
                  disabled={safePbPage <= 1}
                  onClick={() => setDonorPage((p) => Math.max(1, p - 1))}
                >
                  ◀
                </button>
                <span>
                  {toKhmerDigits(safePbPage)}/{toKhmerDigits(totalPbPages)}
                </span>
                <button
                  type="button"
                  className="oa-desk-zoom-btn"
                  disabled={safePbPage >= totalPbPages}
                  onClick={() => setDonorPage((p) => Math.min(totalPbPages, p + 1))}
                >
                  ▶
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );

    return (
      <div
        className="oa-split-layout oa-paper-only"
        onClick={() => {
          if (editingRow) commitPbRow(editingRow);
        }}
      >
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
                    const isEditing = editingRow?.kind === 'pb_bela' && editingRow.id === r.id;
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

                    if (isEditing) {
                      return (
                        <tr
                          key={r.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(i + 1)}</td>
                          <td>
                            <InlineTextInput
                              value={editingRow.draft.shiftLabel}
                              autoFocus={editingRow.focusField === 'shiftLabel'}
                              onChange={(val) => updateRowDraft({ shiftLabel: val })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.kasangRiel}
                              autoFocus={editingRow.focusField === 'kasangRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ kasangRiel: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.kasangUsd}
                              autoFocus={editingRow.focusField === 'kasangUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ kasangUsd: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.bangsukolRiel}
                              autoFocus={editingRow.focusField === 'bangsukolRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ bangsukolRiel: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.bangsukolUsd}
                              autoFocus={editingRow.focusField === 'bangsukolUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ bangsukolUsd: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.phnomKhsachRiel}
                              autoFocus={editingRow.focusField === 'phnomKhsachRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ phnomKhsachRiel: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.phnomKhsachUsd}
                              autoFocus={editingRow.focusField === 'phnomKhsachUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ phnomKhsachUsd: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.radioRiel}
                              autoFocus={editingRow.focusField === 'radioRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ radioRiel: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.bayBattaboRiel}
                              autoFocus={editingRow.focusField === 'bayBattaboRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ bayBattaboRiel: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td style={{ textAlign: 'right', color: '#6b7280' }}>{rowR.toLocaleString()}</td>
                          <td className="oa-row-action-cell" style={{ textAlign: 'right', color: '#6b7280' }}>
                            <span>${rowU}</span>
                            {renderRowSaveCancel(() => commitPbRow())}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={r.id} className="oa-editable-data-row">
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(i + 1)}</td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ fontWeight: 700 }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'shiftLabel'))}
                        >
                          {r.shiftLabel}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'kasangRiel'))}
                        >
                          {(r.kasangRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'kasangUsd'))}
                        >
                          {r.kasangUsd || 0}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'bangsukolRiel'))}
                        >
                          {(r.bangsukolRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'bangsukolUsd'))}
                        >
                          {r.bangsukolUsd || 0}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'phnomKhsachRiel'))}
                        >
                          {(r.phnomKhsachRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'phnomKhsachUsd'))}
                        >
                          {r.phnomKhsachUsd || 0}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'radioRiel'))}
                        >
                          {(r.radioRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'bayBattaboRiel'))}
                        >
                          {(r.bayBattaboRiel || 0).toLocaleString()}
                        </td>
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
                  {pagedPbDonors.map((d, idx) => {
                    const isEditing = editingRow?.kind === 'pb_donor' && editingRow.id === d.id;
                    if (isEditing) {
                      return (
                        <tr
                          key={d.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>
                            {toKhmerDigits((safePbPage - 1) * PAGE_SIZE + idx + 1)}
                          </td>
                          <td>
                            <InlineTextInput
                              value={editingRow.draft.name}
                              placeholder="គោត្តនាម-នាម..."
                              autoFocus={editingRow.focusField === 'name'}
                              onChange={(val) => updateRowDraft({ name: val })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.amountRiel}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'amountRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ amountRiel: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.amountUsd}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'amountUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ amountUsd: raw })}
                              onKeyDown={handlePbKeyDown}
                            />
                          </td>
                          <td />
                          <td />
                          <td style={{ textAlign: 'right', color: '#6b7280' }}>
                            {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                          </td>
                          <td className="oa-row-action-cell">
                            <InlineTextInput
                              value={editingRow.draft.note}
                              placeholder="សម្គាល់..."
                              autoFocus={editingRow.focusField === 'note'}
                              onChange={(val) => updateRowDraft({ note: val })}
                              onKeyDown={handlePbKeyDown}
                            />
                            {renderRowSaveCancel(() => commitPbRow())}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={d.id} className="oa-editable-data-row">
                        <td style={{ textAlign: 'center' }}>
                          {toKhmerDigits((safePbPage - 1) * PAGE_SIZE + idx + 1)}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          {...getCellTriggerProps(() => startPbDonorEdit(d, 'name'))}
                        >
                          {d.name || (
                            <span className="oa-inline-empty-placeholder oa-no-print">
                              វាយឈ្មោះសប្បុរសជន...
                            </span>
                          )}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbDonorEdit(d, 'amountRiel'))}
                        >
                          {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbDonorEdit(d, 'amountUsd'))}
                        >
                          {d.amountUsd ? formatUsd(d.amountUsd) : ''}
                        </td>
                        <td />
                        <td />
                        <td style={{ textAlign: 'right' }}>
                          {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                        </td>
                        <td
                          className={`oa-row-action-cell ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          {...getCellTriggerProps(() => startPbDonorEdit(d, 'note'))}
                        >
                          <span>{d.note}</span>
                          {!isHistoricalLocked && (
                            <button
                              type="button"
                              className="oa-row-delete-btn oa-no-print"
                              title="លុបជួរនេះ"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePbDonor(d.id);
                              }}
                            >
                              ×
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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
                    <td style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.bangsukolRiel}
                        display={formatRiel(currentBelaRow.bangsukolRiel)}
                        align="right"
                        disabled={isHistoricalLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('bangsukolRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        allowDecimal
                        value={currentBelaRow.bangsukolUsd}
                        display={formatUsd(currentBelaRow.bangsukolUsd)}
                        align="right"
                        disabled={isHistoricalLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('bangsukolUsd', num)}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>៣</td>
                    <td>បច្ច័យរាប់បាត្រ + ភ្នំខ្សាច់ មានចំនួន</td>
                    <td style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.phnomKhsachRiel}
                        display={formatRiel(currentBelaRow.phnomKhsachRiel)}
                        align="right"
                        disabled={isHistoricalLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('phnomKhsachRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        allowDecimal
                        value={currentBelaRow.phnomKhsachUsd}
                        display={formatUsd(currentBelaRow.phnomKhsachUsd)}
                        align="right"
                        disabled={isHistoricalLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('phnomKhsachUsd', num)}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>៤</td>
                    <td>បច្ច័យប៉ុស្ដិ៍វិទ្យុមានចំនួន</td>
                    <td style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.radioRiel}
                        display={formatRiel(currentBelaRow.radioRiel)}
                        align="right"
                        disabled={isHistoricalLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('radioRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td style={{ textAlign: 'right' }}>$0</td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>៥</td>
                    <td>បច្ច័យបាយបត្តបូរ មានចំនួន</td>
                    <td style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.bayBattaboRiel}
                        display={formatRiel(currentBelaRow.bayBattaboRiel)}
                        align="right"
                        disabled={isHistoricalLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('bayBattaboRiel', num)}
                      />
                    </td>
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
              <div style={{ marginTop: '8px', fontWeight: 700 }}>
                <InlinePaperCell
                  value={pb.leaderNote}
                  display={pb.leaderNote}
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) =>
                    mutateAppState((d) => {
                      d.ceremonies.pchum_ben.leaderNote = val;
                    })
                  }
                />
              </div>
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
              <div>
                <InlinePaperCell
                  value={pb.signatureDate || 'ខេមវ័ន, ថ្ងៃទី១២ ខែតុលា ឆ្នាំ២០២៦'}
                  display={pb.signatureDate || 'ខេមវ័ន, ថ្ងៃទី១២ ខែតុលា ឆ្នាំ២០២៦'}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) =>
                    mutateAppState((d) => {
                      d.ceremonies.pchum_ben.signatureDate = val;
                    })
                  }
                />
              </div>
              <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                អ្នកធ្វើរបាយការណ៍
              </div>
              <div style={{ marginTop: '40px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
            </div>
          </div>
        </A4SheetScaler>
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
    const rawDocMode = kt.docMode || 'summary_all';
    const docMode = rawDocMode === 'summary_2025' ? 'summary_all' : rawDocMode;

    const filteredDonors = (currentGroup.donors || []).filter(
      (d) =>
        !searchQuery.trim() ||
        (d.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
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

    const summaryTotals = (kt.summary2026 || []).reduce(
      (acc, row) => {
        const cR = Number(row.cashRiel) || 0;
        const cU = Number(row.cashUsd) || 0;
        const qR = Number(row.qrRiel) || 0;
        const qU = Number(row.qrUsd) || 0;
        acc.cashRiel += cR;
        acc.cashUsd += cU;
        acc.qrRiel += qR;
        acc.qrUsd += qU;
        acc.totalRiel += cR + qR;
        acc.totalUsd += cU + qU;
        return acc;
      },
      { cashRiel: 0, cashUsd: 0, qrRiel: 0, qrUsd: 0, totalRiel: 0, totalUsd: 0 }
    );

    const commitKtRow = (rowState = editingRow) => {
      if (!rowState || isHistoricalLocked) {
        setEditingRow(null);
        return;
      }
      const { kind, id, draft } = rowState;
      if (kind === 'kt_summary') {
        const cR = parseLiveCommaNumber(draft.cashRiel, false);
        const cU = parseLiveCommaNumber(draft.cashUsd, true);
        const qR = parseLiveCommaNumber(draft.qrRiel, false);
        const qU = parseLiveCommaNumber(draft.qrUsd, true);
        mutateAppState((d) => {
          const row = (d.ceremonies.kathin.summary2026 || []).find((x) => x.id === id);
          if (!row) return;
          row.title = draft.title.trim();
          row.cashRiel = cR;
          row.cashUsd = cU;
          row.qrRiel = qR;
          row.qrUsd = qU;
          row.totalRiel = cR + qR;
          row.totalUsd = Number((cU + qU).toFixed(2));
        });
      } else if (kind === 'kt_donor') {
        mutateAppState((d) => {
          const item = (d.ceremonies.kathin.groupsData[activeGroupKey]?.donors || []).find(
            (x) => x.id === id
          );
          if (!item) return;
          item.name = draft.name.trim();
          item.cashRiel = parseLiveCommaNumber(draft.cashRiel, false);
          item.cashUsd = parseLiveCommaNumber(draft.cashUsd, true);
          item.qrRiel = parseLiveCommaNumber(draft.qrRiel, false);
          item.qrUsd = parseLiveCommaNumber(draft.qrUsd, true);
          item.note = draft.note.trim();
        });
      } else if (kind === 'kt_req') {
        mutateAppState((d) => {
          const req = (d.ceremonies.kathin.requisites || []).find((x) => x.id === id);
          if (!req) return;
          req.name = draft.name.trim();
          req.qty = draft.qty.trim();
        });
      }
      setEditingRow(null);
    };

    const handleKtKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitKtRow();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEditingRow();
      }
    };

    const startKtSummaryEdit = (row, focusField) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'kt_summary' && editingRow.id === row.id) return;
      if (editingRow) commitKtRow(editingRow);
      setEditingRow({
        kind: 'kt_summary',
        id: row.id,
        focusField,
        draft: {
          title: row.title || '',
          cashRiel: row.cashRiel ? String(row.cashRiel) : '',
          cashUsd: row.cashUsd ? String(row.cashUsd) : '',
          qrRiel: row.qrRiel ? String(row.qrRiel) : '',
          qrUsd: row.qrUsd ? String(row.qrUsd) : ''
        }
      });
    };

    const startKtDonorEdit = (donor, focusField) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'kt_donor' && editingRow.id === donor.id) return;
      if (editingRow) commitKtRow(editingRow);
      setEditingRow({
        kind: 'kt_donor',
        id: donor.id,
        focusField,
        draft: {
          name: donor.name || '',
          cashRiel: donor.cashRiel ? String(donor.cashRiel) : '',
          cashUsd: donor.cashUsd ? String(donor.cashUsd) : '',
          qrRiel: donor.qrRiel ? String(donor.qrRiel) : '',
          qrUsd: donor.qrUsd ? String(donor.qrUsd) : '',
          note: donor.note || ''
        }
      });
    };

    const startKtReqEdit = (req, focusField) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'kt_req' && editingRow.id === req.id) return;
      if (editingRow) commitKtRow(editingRow);
      setEditingRow({
        kind: 'kt_req',
        id: req.id,
        focusField,
        draft: {
          name: req.name || '',
          qty: req.qty !== undefined && req.qty !== null ? String(req.qty) : ''
        }
      });
    };

    const handleQuickAddKtDonor = () => {
      if (isHistoricalLocked) return;
      if (editingRow) commitKtRow(editingRow);
      const newId = `kt-${Date.now()}`;
      setSearchQuery('');
      mutateAppState((d) => {
        if (!d.ceremonies.kathin.groupsData[activeGroupKey].donors) {
          d.ceremonies.kathin.groupsData[activeGroupKey].donors = [];
        }
        d.ceremonies.kathin.groupsData[activeGroupKey].donors.unshift({
          id: newId,
          name: '',
          cashRiel: 0,
          cashUsd: 0,
          qrRiel: 0,
          qrUsd: 0,
          note: ''
        });
      });
      setDonorPage(1);
      setEditingRow({
        kind: 'kt_donor',
        id: newId,
        focusField: 'name',
        draft: { name: '', cashRiel: '', cashUsd: '', qrRiel: '', qrUsd: '', note: '' }
      });
    };

    const handleDeleteKtDonor = (id) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'kt_donor' && editingRow.id === id) setEditingRow(null);
      mutateAppState((d) => {
        const list = d.ceremonies.kathin.groupsData[activeGroupKey].donors;
        d.ceremonies.kathin.groupsData[activeGroupKey].donors = list.filter((x) => x.id !== id);
      });
    };

    const handleQuickAddKtReq = () => {
      if (isHistoricalLocked) return;
      if (editingRow) commitKtRow(editingRow);
      const newId = `req-${Date.now()}`;
      mutateAppState((d) => {
        if (!d.ceremonies.kathin.requisites) d.ceremonies.kathin.requisites = [];
        d.ceremonies.kathin.requisites.push({ id: newId, name: '', qty: '' });
      });
      setEditingRow({
        kind: 'kt_req',
        id: newId,
        focusField: 'name',
        draft: { name: '', qty: '' }
      });
    };

    const handleDeleteKtReq = (id) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'kt_req' && editingRow.id === id) setEditingRow(null);
      mutateAppState((d) => {
        d.ceremonies.kathin.requisites = (d.ceremonies.kathin.requisites || []).filter(
          (x) => x.id !== id
        );
      });
    };

    const ktOrientation = docMode === 'monk_requisites' ? 'portrait' : 'landscape';

    const ktHeaderControls = (
      <div className="oa-paper-toolbar-controls">
        <div className="oa-month-combo-pill">
          <select
            className="oa-month-combo-select"
            value={activeGroupKey}
            onChange={(e) => {
              if (editingRow) commitKtRow(editingRow);
              setDonorPage(1);
              mutateAppState((d) => {
                d.ceremonies.kathin.activeGroupKey = e.target.value;
              });
            }}
          >
            {groupKeys.map((k) => (
              <option key={k} value={k}>
                {k} ({toKhmerDigits((groupsData[k]?.donors || []).length)})
              </option>
            ))}
          </select>
        </div>

        <div className="oa-paper-submode-group">
          {[
            { id: 'summary_all', label: 'បញ្ជីសរុប (QR)' },
            { id: 'donor_list', label: 'បញ្ជីពុទ្ធបរិស័ទ' },
            { id: 'monk_requisites', label: 'បរិក្ខារព្រះសង្ឃ' }
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              className={`oa-desk-zoom-btn ${docMode === m.id ? 'oa-is-on' : ''}`}
              onClick={() => {
                if (editingRow) commitKtRow(editingRow);
                mutateAppState((d) => {
                  d.ceremonies.kathin.docMode = m.id;
                });
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {docMode === 'donor_list' && (
          <div className="oa-paper-quick-btns">
            {!isHistoricalLocked && (
              <button
                type="button"
                className="oa-desk-zoom-btn oa-paper-action-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleQuickAddKtDonor();
                }}
              >
                + សប្បុរសជន
              </button>
            )}
            <input
              type="text"
              className="oa-toolbar-search-input"
              placeholder="🔍 ស្វែងរក..."
              value={searchQuery}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setDonorPage(1);
              }}
            />
            {totalPages > 1 && (
              <div className="oa-toolbar-pager">
                <button
                  type="button"
                  className="oa-desk-zoom-btn"
                  disabled={safePage <= 1}
                  onClick={() => setDonorPage((p) => Math.max(1, p - 1))}
                >
                  ◀
                </button>
                <span>
                  {toKhmerDigits(safePage)}/{toKhmerDigits(totalPages)}
                </span>
                <button
                  type="button"
                  className="oa-desk-zoom-btn"
                  disabled={safePage >= totalPages}
                  onClick={() => setDonorPage((p) => Math.min(totalPages, p + 1))}
                >
                  ▶
                </button>
              </div>
            )}
          </div>
        )}

        {docMode === 'monk_requisites' && !isHistoricalLocked && (
          <button
            type="button"
            className="oa-desk-zoom-btn oa-paper-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleQuickAddKtReq();
            }}
          >
            + បរិក្ខារ
          </button>
        )}
      </div>
    );

    return (
      <div
        className="oa-split-layout oa-paper-only"
        onClick={() => {
          if (editingRow) commitKtRow(editingRow);
        }}
      >
        <A4SheetScaler
          title="បុណ្យកឋិនទាន វត្តខេមវ័ន"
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
                បញ្ជីសរុបបច្ច័យបុណ្យកឋិនទានសាមគ្គី{' '}
                {activeYear === '2026'
                  ? 'ថ្ងៃទី១៤-១៥ ខែវិច្ឆិកា ឆ្នាំ២០២៦'
                  : kt.dateRange || `ឆ្នាំ${activeYearKh}`}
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
                  {(kt.summary2026 || []).map((row, idx) => {
                    const isEditing = editingRow?.kind === 'kt_summary' && editingRow.id === row.id;
                    const liveTotR = (Number(row.cashRiel) || 0) + (Number(row.qrRiel) || 0);
                    const liveTotU = Number(
                      ((Number(row.cashUsd) || 0) + (Number(row.qrUsd) || 0)).toFixed(2)
                    );

                    if (isEditing) {
                      return (
                        <tr
                          key={row.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                          <td>
                            <InlineTextInput
                              value={editingRow.draft.title}
                              autoFocus={editingRow.focusField === 'title'}
                              onChange={(val) => updateRowDraft({ title: val })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.cashRiel}
                              autoFocus={editingRow.focusField === 'cashRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ cashRiel: raw })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.cashUsd}
                              autoFocus={editingRow.focusField === 'cashUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ cashUsd: raw })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.qrRiel}
                              autoFocus={editingRow.focusField === 'qrRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ qrRiel: raw })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.qrUsd}
                              autoFocus={editingRow.focusField === 'qrUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ qrUsd: raw })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td style={{ textAlign: 'right', color: '#6b7280' }}>{formatRiel(liveTotR)}</td>
                          <td className="oa-row-action-cell" style={{ textAlign: 'right', color: '#6b7280' }}>
                            <span>{formatUsd(liveTotU)}</span>
                            {renderRowSaveCancel(() => commitKtRow())}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={row.id} className="oa-editable-data-row">
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'title'))}
                        >
                          {row.title}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'cashRiel'))}
                        >
                          {formatRiel(row.cashRiel)}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'cashUsd'))}
                        >
                          {formatUsd(row.cashUsd)}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'qrRiel'))}
                        >
                          {formatRiel(row.qrRiel)}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'qrUsd'))}
                        >
                          {formatUsd(row.qrUsd)}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(liveTotR)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(liveTotU)}</td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                      សរុបរួមបុណ្យកឋិនទាន ឆ្នាំ២០២៦
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(summaryTotals.cashRiel)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(summaryTotals.cashUsd)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(summaryTotals.qrRiel)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(summaryTotals.qrUsd)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(summaryTotals.totalRiel)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(summaryTotals.totalUsd)}</td>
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
                  <div>
                    <InlinePaperCell
                      value={kt.signatureDate || 'ខេមវ័ន, ថ្ងៃទី១៦ វិច្ឆិកា ២០២៦'}
                      display={kt.signatureDate || 'ខេមវ័ន, ថ្ងៃទី១៦ វិច្ឆិកា ២០២៦'}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) =>
                        mutateAppState((d) => {
                          d.ceremonies.kathin.signatureDate = val;
                        })
                      }
                    />
                  </div>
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
                  {pagedDonors.map((d, idx) => {
                    const isEditing = editingRow?.kind === 'kt_donor' && editingRow.id === d.id;
                    if (isEditing) {
                      return (
                        <tr
                          key={d.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>
                            {toKhmerDigits((safePage - 1) * PAGE_SIZE + idx + 1)}
                          </td>
                          <td>
                            <InlineTextInput
                              value={editingRow.draft.name}
                              placeholder="គោត្តនាម-នាម..."
                              autoFocus={editingRow.focusField === 'name'}
                              onChange={(val) => updateRowDraft({ name: val })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.cashRiel}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'cashRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ cashRiel: raw })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.cashUsd}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'cashUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ cashUsd: raw })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.qrRiel}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'qrRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ qrRiel: raw })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.qrUsd}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'qrUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ qrUsd: raw })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td className="oa-row-action-cell">
                            <InlineTextInput
                              value={editingRow.draft.note}
                              placeholder="ផ្សេងៗ..."
                              autoFocus={editingRow.focusField === 'note'}
                              onChange={(val) => updateRowDraft({ note: val })}
                              onKeyDown={handleKtKeyDown}
                            />
                            {renderRowSaveCancel(() => commitKtRow())}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={d.id} className="oa-editable-data-row">
                        <td style={{ textAlign: 'center' }}>
                          {toKhmerDigits((safePage - 1) * PAGE_SIZE + idx + 1)}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'name'))}
                        >
                          {d.name || (
                            <span className="oa-inline-empty-placeholder oa-no-print">
                              វាយឈ្មោះសប្បុរសជន...
                            </span>
                          )}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'cashRiel'))}
                        >
                          {d.cashRiel ? formatRiel(d.cashRiel) : ''}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'cashUsd'))}
                        >
                          {d.cashUsd ? formatUsd(d.cashUsd) : ''}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'qrRiel'))}
                        >
                          {d.qrRiel ? formatRiel(d.qrRiel) : ''}
                        </td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'qrUsd'))}
                        >
                          {d.qrUsd ? formatUsd(d.qrUsd) : ''}
                        </td>
                        <td
                          className={`oa-row-action-cell ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'note'))}
                        >
                          <span>{d.note}</span>
                          {!isHistoricalLocked && (
                            <button
                              type="button"
                              className="oa-row-delete-btn oa-no-print"
                              title="លុបជួរនេះ"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteKtDonor(d.id);
                              }}
                            >
                              ×
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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
                    <td style={{ textAlign: 'right', fontWeight: 700, fontSize: '11.5px' }}>
                      <div>សរុប៖ {formatRiel(groupTotals.cashRiel + groupTotals.qrRiel)}</div>
                      {groupTotals.cashUsd + groupTotals.qrUsd > 0 && (
                        <div>
                          {formatUsd(
                            Number((groupTotals.cashUsd + groupTotals.qrUsd).toFixed(2))
                          )}
                        </div>
                      )}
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

              <p style={{ fontWeight: 700, marginTop: '10px' }}>
                <InlinePaperCell
                  value={kt.leaderNote}
                  display={kt.leaderNote}
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) =>
                    mutateAppState((d) => {
                      d.ceremonies.kathin.leaderNote = val;
                    })
                  }
                />
              </p>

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
                  {(kt.requisites || []).map((req, idx) => {
                    const isEditing = editingRow?.kind === 'kt_req' && editingRow.id === req.id;
                    if (isEditing) {
                      return (
                        <tr
                          key={req.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                          <td>
                            <InlineTextInput
                              value={editingRow.draft.name}
                              placeholder="ឈ្មោះបរិក្ខារ..."
                              autoFocus={editingRow.focusField === 'name'}
                              onChange={(val) => updateRowDraft({ name: val })}
                              onKeyDown={handleKtKeyDown}
                            />
                          </td>
                          <td className="oa-row-action-cell">
                            <InlineTextInput
                              value={editingRow.draft.qty}
                              align="center"
                              placeholder="ចំនួន"
                              autoFocus={editingRow.focusField === 'qty'}
                              onChange={(val) => updateRowDraft({ qty: val })}
                              onKeyDown={handleKtKeyDown}
                            />
                            {renderRowSaveCancel(() => commitKtRow())}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={req.id} className="oa-editable-data-row">
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          style={{ fontWeight: 700 }}
                          {...getCellTriggerProps(() => startKtReqEdit(req, 'name'))}
                        >
                          {req.name}
                        </td>
                        <td
                          className={`oa-row-action-cell ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'center', fontWeight: 700 }}
                          {...getCellTriggerProps(() => startKtReqEdit(req, 'qty'))}
                        >
                          <span>{toKhmerDigits(req.qty)}</span>
                          {!isHistoricalLocked && (
                            <button
                              type="button"
                              className="oa-row-delete-btn oa-no-print"
                              title="លុបជួរនេះ"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteKtReq(req.id);
                              }}
                            >
                              ×
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}
        </A4SheetScaler>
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

  const commitSimpleRow = (rowState = editingRow) => {
    if (!rowState || isHistoricalLocked) {
      setEditingRow(null);
      return;
    }
    const { kind, id, draft } = rowState;
    if (kind === 'simple_item') {
      const incR = parseLiveCommaNumber(draft.incomeRiel, false);
      const incU = parseLiveCommaNumber(draft.incomeUsd, true);
      const expR = parseLiveCommaNumber(draft.expenseRiel, false);
      const expU = parseLiveCommaNumber(draft.expenseUsd, true);
      const isExp = expR > 0 || expU > 0 || (draft.type === 'expense' && incR === 0 && incU === 0);
      mutateAppState((d) => {
        const item = (d.ceremonies[ceremonyKey].items || []).find((x) => x.id === id);
        if (!item) return;
        item.date = draft.date.trim() || getTodayDDMMYYYY();
        item.description = draft.description.trim();
        item.type = isExp ? 'expense' : 'income';
        item.amountRiel = isExp ? expR : incR;
        item.amountUsd = isExp ? expU : incU;
      });
    }
    setEditingRow(null);
  };

  const handleSimpleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitSimpleRow();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditingRow();
    }
  };

  const startSimpleItemEdit = (item, focusField) => {
    if (isHistoricalLocked) return;
    if (editingRow?.kind === 'simple_item' && editingRow.id === item.id) return;
    if (editingRow) commitSimpleRow(editingRow);
    const isInc = item.type === 'income';
    setEditingRow({
      kind: 'simple_item',
      id: item.id,
      focusField,
      draft: {
        date: item.date || getTodayDDMMYYYY(),
        description: item.description || '',
        type: item.type || 'income',
        incomeRiel: isInc && item.amountRiel ? String(item.amountRiel) : '',
        incomeUsd: isInc && item.amountUsd ? String(item.amountUsd) : '',
        expenseRiel: !isInc && item.amountRiel ? String(item.amountRiel) : '',
        expenseUsd: !isInc && item.amountUsd ? String(item.amountUsd) : ''
      }
    });
  };

  const handleQuickAddSimple = (type) => {
    if (isHistoricalLocked) return;
    if (editingRow) commitSimpleRow(editingRow);
    const newId = `${ceremonyKey}-${Date.now()}`;
    const todayStr = getTodayDDMMYYYY();
    mutateAppState((d) => {
      if (!d.ceremonies[ceremonyKey].items) d.ceremonies[ceremonyKey].items = [];
      d.ceremonies[ceremonyKey].items.push({
        id: newId,
        date: todayStr,
        category: 'បញ្ជីបេឡា (កសាង)',
        description: '',
        type,
        amountRiel: 0,
        amountUsd: 0
      });
    });
    setEditingRow({
      kind: 'simple_item',
      id: newId,
      focusField: 'description',
      draft: {
        date: todayStr,
        description: '',
        type,
        incomeRiel: '',
        incomeUsd: '',
        expenseRiel: '',
        expenseUsd: ''
      }
    });
  };

  const handleDeleteSimple = (id) => {
    if (isHistoricalLocked) return;
    if (editingRow?.kind === 'simple_item' && editingRow.id === id) setEditingRow(null);
    mutateAppState((d) => {
      d.ceremonies[ceremonyKey].items = d.ceremonies[ceremonyKey].items.filter((x) => x.id !== id);
    });
  };

  const simpleHeaderControls = (
    <div className="oa-paper-toolbar-controls">
      {isKny && (
        <div className="oa-paper-submode-group">
          <button
            type="button"
            className={`oa-desk-zoom-btn ${ceremony.docMode !== 'comparison_24_25' ? 'oa-is-on' : ''}`}
            onClick={() => {
              if (editingRow) commitSimpleRow(editingRow);
              mutateAppState((d) => {
                d.ceremonies.khmer_new_year.docMode = 'bela_all';
              });
            }}
          >
            បញ្ជីបេឡា ៣ ផ្នែក
          </button>
          <button
            type="button"
            className={`oa-desk-zoom-btn ${ceremony.docMode === 'comparison_24_25' ? 'oa-is-on' : ''}`}
            onClick={() => {
              if (editingRow) commitSimpleRow(editingRow);
              mutateAppState((d) => {
                d.ceremonies.khmer_new_year.docMode = 'comparison_24_25';
              });
            }}
          >
            កើន/ថយ (២៤-២៥)
          </button>
        </div>
      )}

      {!isHistoricalLocked && !(isKny && ceremony.docMode === 'comparison_24_25') && (
        <div className="oa-paper-quick-btns">
          <button
            type="button"
            className="oa-desk-zoom-btn oa-paper-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleQuickAddSimple('income');
            }}
          >
            + ចំណូល
          </button>
          <button
            type="button"
            className="oa-desk-zoom-btn oa-paper-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleQuickAddSimple('expense');
            }}
          >
            + ចំណាយ
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      className="oa-split-layout oa-paper-only"
      onClick={() => {
        if (editingRow) commitSimpleRow(editingRow);
      }}
    >
      <A4SheetScaler
        title={`${ceremony.shortTitle} (វត្តខេមវ័ន)`}
        pdfFileName={`${ceremony.shortTitle}-វត្តខេមវ័ន.pdf`}
        orientation={isKny ? 'landscape' : 'portrait'}
        headerControls={simpleHeaderControls}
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
              {(() => {
                let runR = 0;
                let runU = 0;
                return (ceremony.items || []).map((item) => {
                  const isIncRow = item.type === 'income';
                  const amtR = Number(item.amountRiel) || 0;
                  const amtU = Number(item.amountUsd) || 0;
                  runR += isIncRow ? amtR : -amtR;
                  runU = Number((runU + (isIncRow ? amtU : -amtU)).toFixed(2));
                  return { ...item, runningRiel: runR, runningUsd: runU };
                });
              })().map((item, idx) => {
                const isInc = item.type === 'income';
                const isEditing =
                  editingRow?.kind === 'simple_item' && editingRow.id === item.id;

                if (isEditing) {
                  return (
                    <tr
                      key={item.id}
                      className="oa-editing-active-row"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                      <td>
                        <InlineTextInput
                          value={editingRow.draft.date}
                          align="center"
                          placeholder={getTodayDDMMYYYY()}
                          autoFocus={editingRow.focusField === 'date'}
                          onChange={(val) => updateRowDraft({ date: val })}
                          onKeyDown={handleSimpleKeyDown}
                        />
                      </td>
                      <td>
                        <InlineTextInput
                          value={editingRow.draft.description}
                          placeholder="វាយបរិយាយ..."
                          autoFocus={editingRow.focusField === 'description'}
                          onChange={(val) => updateRowDraft({ description: val })}
                          onKeyDown={handleSimpleKeyDown}
                        />
                      </td>
                      <td>
                        <InlineCommaInput
                          value={editingRow.draft.incomeRiel}
                          placeholder="0"
                          autoFocus={editingRow.focusField === 'incomeRiel'}
                          onChangeRaw={(raw) =>
                            updateRowDraft({ incomeRiel: raw, expenseRiel: '', type: 'income' })
                          }
                          onKeyDown={handleSimpleKeyDown}
                        />
                      </td>
                      <td>
                        <InlineCommaInput
                          allowDecimal
                          value={editingRow.draft.incomeUsd}
                          placeholder="0"
                          autoFocus={editingRow.focusField === 'incomeUsd'}
                          onChangeRaw={(raw) =>
                            updateRowDraft({ incomeUsd: raw, expenseUsd: '', type: 'income' })
                          }
                          onKeyDown={handleSimpleKeyDown}
                        />
                      </td>
                      <td>
                        <InlineCommaInput
                          value={editingRow.draft.expenseRiel}
                          placeholder="0"
                          autoFocus={editingRow.focusField === 'expenseRiel'}
                          onChangeRaw={(raw) =>
                            updateRowDraft({ expenseRiel: raw, incomeRiel: '', type: 'expense' })
                          }
                          onKeyDown={handleSimpleKeyDown}
                        />
                      </td>
                      <td>
                        <InlineCommaInput
                          allowDecimal
                          value={editingRow.draft.expenseUsd}
                          placeholder="0"
                          autoFocus={editingRow.focusField === 'expenseUsd'}
                          onChangeRaw={(raw) =>
                            updateRowDraft({ expenseUsd: raw, incomeUsd: '', type: 'expense' })
                          }
                          onKeyDown={handleSimpleKeyDown}
                        />
                      </td>
                      <td style={{ textAlign: 'right', color: '#6b7280' }}>
                        {item.runningRiel !== 0 ? formatRiel(item.runningRiel) : ''}
                      </td>
                      <td className="oa-row-action-cell" style={{ textAlign: 'right', color: '#6b7280' }}>
                        <span>{item.runningUsd !== 0 ? formatUsd(item.runningUsd) : ''}</span>
                        {renderRowSaveCancel(() => commitSimpleRow())}
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={item.id} className="oa-editable-data-row">
                    <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                    <td
                      className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                      style={{ textAlign: 'center' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'date'))}
                    >
                      {item.date}
                    </td>
                    <td
                      className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'description'))}
                    >
                      {item.description || (
                        <span className="oa-inline-empty-placeholder oa-no-print">
                          វាយបរិយាយ...
                        </span>
                      )}
                    </td>
                    <td
                      className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'incomeRiel'))}
                    >
                      {isInc && item.amountRiel ? formatRiel(item.amountRiel) : ''}
                    </td>
                    <td
                      className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'incomeUsd'))}
                    >
                      {isInc && item.amountUsd ? formatUsd(item.amountUsd) : ''}
                    </td>
                    <td
                      className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'expenseRiel'))}
                    >
                      {!isInc && item.amountRiel ? formatRiel(item.amountRiel) : ''}
                    </td>
                    <td
                      className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'expenseUsd'))}
                    >
                      {!isInc && item.amountUsd ? formatUsd(item.amountUsd) : ''}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {item.runningRiel !== 0 ? formatRiel(item.runningRiel) : ''}
                    </td>
                    <td className="oa-row-action-cell" style={{ textAlign: 'right' }}>
                      <span>{item.runningUsd !== 0 ? formatUsd(item.runningUsd) : ''}</span>
                      {!isHistoricalLocked && (
                        <button
                          type="button"
                          className="oa-row-delete-btn oa-no-print"
                          title="លុបជួរនេះ"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSimple(item.id);
                          }}
                        >
                          ×
                        </button>
                      )}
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
                  {formatUsd(Number((totals.incU - totals.expU).toFixed(2)))}
                </td>
              </tr>
            </tbody>
          </table>
        )}

        <div className="oa-a4-signatures-grid" style={{ marginTop: '24px', fontSize: '13px' }}>
          <div>
            {isKny ? (
              <>
                <div>
                  <InlinePaperCell
                    value={ceremony.lunarDate || 'ថ្ងៃសុក្រ ៦រោច ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៨'}
                    display={ceremony.lunarDate || 'ថ្ងៃសុក្រ ៦រោច ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៨'}
                    align="center"
                    disabled={isHistoricalLocked}
                    isMobile={isMobile}
                    onCommit={(val) =>
                      mutateAppState((d) => {
                        d.ceremonies[ceremonyKey].lunarDate = val;
                      })
                    }
                  />
                </div>
                <div>
                  <InlinePaperCell
                    value={ceremony.solarDate || 'ត្រូវនឹងថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥'}
                    display={ceremony.solarDate || 'ត្រូវនឹងថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥'}
                    align="center"
                    disabled={isHistoricalLocked}
                    isMobile={isMobile}
                    onCommit={(val) =>
                      mutateAppState((d) => {
                        d.ceremonies[ceremonyKey].solarDate = val;
                      })
                    }
                  />
                </div>
              </>
            ) : (
              <>
                <div>បានឃើញ និងឯកភាព</div>
                <div>
                  <InlinePaperCell
                    value={ceremony.solarDate || 'វត្តខេមវ័ន, ខែមេសា ឆ្នាំ២០២៦'}
                    display={ceremony.solarDate || 'វត្តខេមវ័ន, ខែមេសា ឆ្នាំ២០២៦'}
                    align="center"
                    disabled={isHistoricalLocked}
                    isMobile={isMobile}
                    onCommit={(val) =>
                      mutateAppState((d) => {
                        d.ceremonies[ceremonyKey].solarDate = val;
                      })
                    }
                  />
                </div>
              </>
            )}
            <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
              ព្រះគ្រូចៅអធិការ
            </div>
          </div>
          <div>
            {isKny ? (
              <>
                <div>{ceremony.lunarDate || 'ថ្ងៃសុក្រ ៦រោច ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៨'}</div>
                <div>{ceremony.solarDate || 'ត្រូវនឹងថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥'}</div>
              </>
            ) : (
              <div>{ceremony.solarDate || 'វត្តខេមវ័ន, ខែមេសា ឆ្នាំ២០២៦'}</div>
            )}
            <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
              អ្នកធ្វើតារាង
            </div>
            <div style={{ marginTop: '44px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
          </div>
        </div>
      </A4SheetScaler>
    </div>
  );
}
