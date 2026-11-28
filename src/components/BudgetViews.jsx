import React, { useState } from 'react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';
import KhmerRichTextarea from './KhmerRichTextarea';
import KhmerJustifiedText from './KhmerJustifiedText';
import FormattedNumberInput from './FormattedNumberInput';
import {
  formatKhmerMonthTitle,
  formatRiel,
  formatRielWord,
  formatUsd,
  formatUsdExcel,
  formatVoucherNo,
  toKhmerDigits
} from '../utils/khmerUtils';
import {
  buildAnnualRowsFromMonths,
  computeMonthlyCumulativeTotals
} from '../utils/yearDataManager';

/**
 * Wat Khemavan (Boeng Snay) Budget Section
 * Sub-Tab 1: [ 📒 ចំណូល-ចំណាយ ]
 *   - 'monthly_ledger' -> A4 Landscape (1123x794) matching Excel 'ខែមករា..ខែតុលា'
 *   - 'eom_bank'       -> A4 Portrait (794x1123) matching Excel 'ថវិកាដំណាច់ខែ...'
 *   - 'annual_2026'    -> A4 Landscape (1123x794) matching Excel 'ប្រចាំឆ្នាំ២០២៦'
 * Sub-Tab 2: [ 📝 ស្នើសុំថវិកា ]
 *   - A4 Portrait (794x1123) matching លិខិតស្នើសុំថវិកាដំណាច់ខែ_ធ្នូ.docx (3-step stepped signatures)
 */
export default function BudgetViews({
  activeSubTab,
  appState,
  mutateAppState,
  paperOnlyMode,
  mobileTab,
  isMobile = false
}) {
  const { incomeExpense, budgetRequest, isHistoricalLocked } = appState;
  const activeYear = String(appState.activeYear || '2026');
  const activeYearKh = toKhmerDigits(activeYear);
  const monthsData = incomeExpense.monthsData || {};
  const monthKeys = Object.keys(monthsData);
  const activeMonthKey = monthsData[incomeExpense.activeMonthKey]
    ? incomeExpense.activeMonthKey
    : monthKeys[0];
  const currentMonth = monthsData[activeMonthKey] || {
    openingRiel: 0,
    openingUsd: 0,
    entries: [],
    withdrawItems: []
  };
  const annualRows =
    (activeYear === '2025' || activeYear === '2026') &&
      Array.isArray(incomeExpense.annualRows) &&
      incomeExpense.annualRows.length > 0
      ? incomeExpense.annualRows
      : buildAnnualRowsFromMonths(monthsData, activeYear);
  const annualOpeningRiel =
    incomeExpense.annualOpeningRiel !== undefined
      ? Number(incomeExpense.annualOpeningRiel) || 0
      : Number((monthsData[monthKeys[0]] || {}).openingRiel) || 0;
  const annualOpeningUsd =
    incomeExpense.annualOpeningUsd !== undefined
      ? Number(incomeExpense.annualOpeningUsd) || 0
      : Number((monthsData[monthKeys[0]] || {}).openingUsd) || 0;
  const rawSubMode = incomeExpense.viewSubMode || 'monthly_ledger';
  const viewSubMode =
    rawSubMode === 'monthly_ledger' || rawSubMode === 'eom_bank' || rawSubMode === 'annual_2026'
      ? rawSubMode
      : 'monthly_ledger';

  const showEditor = isMobile ? mobileTab === 'form' : !paperOnlyMode;
  const showA4 = isMobile ? mobileTab === 'a4' : true;

  const [newVoucher, setNewVoucher] = useState({
    voucherNo: '',
    date: '31/10/2026',
    description: '',
    type: 'expense',
    amountRiel: '',
    amountUsd: ''
  });

  const [newWithdraw, setNewWithdraw] = useState({
    description: '',
    amountRiel: '',
    amountUsd: '',
    note: '',
    alreadyPaid: false
  });

  // Compute running balance & monthly totals
  let runningRiel = Number(currentMonth.openingRiel) || 0;
  let runningUsd = Number(currentMonth.openingUsd) || 0;

  const entriesWithRunning = (currentMonth.entries || []).map((item) => {
    const incR = Number(item.incomeRiel) || 0;
    const incU = Number(item.incomeUsd) || 0;
    const expR = Number(item.expenseRiel) || 0;
    const expU = Number(item.expenseUsd) || 0;
    runningRiel = runningRiel + incR - expR;
    runningUsd = Number((runningUsd + incU - expU).toFixed(2));
    return { ...item, runningRiel, runningUsd };
  });

  const monthTotals = (currentMonth.entries || []).reduce(
    (acc, item) => {
      acc.incomeRiel += Number(item.incomeRiel) || 0;
      acc.incomeUsd += Number(item.incomeUsd) || 0;
      acc.expenseRiel += Number(item.expenseRiel) || 0;
      acc.expenseUsd += Number(item.expenseUsd) || 0;
      return acc;
    },
    { incomeRiel: 0, incomeUsd: 0, expenseRiel: 0, expenseUsd: 0 }
  );

  const monthNetRiel = monthTotals.incomeRiel - monthTotals.expenseRiel;
  const monthNetUsd = Number((monthTotals.incomeUsd - monthTotals.expenseUsd).toFixed(2));
  const ytdStats = computeMonthlyCumulativeTotals(monthsData, activeMonthKey);
  const monthFullTitle = formatKhmerMonthTitle(activeMonthKey, activeYearKh);
  const activeOpeningDate = currentMonth.openingDate || `01/01/${activeYear}`;
  const activeLunarDate = currentMonth.lunarDate || '';
  const activeSolarDate = currentMonth.solarDate || `វត្តខេមវ័ន, ${monthFullTitle}`;
  const reporterFullName = incomeExpense.preparedBy || 'ភិក្ខុ យូ ផានិត';
  const reporterShortName = reporterFullName.replace(/^ភិក្ខុ\s+/, '');

  const withdrawList = currentMonth.withdrawItems || [];
  const totalBankWithdrawRiel = withdrawList.reduce((s, x) => s + (Number(x.amountRiel) || 0), 0);
  const totalBankWithdrawUsd = Number(
    withdrawList.reduce((s, x) => s + (Number(x.amountUsd) || 0), 0).toFixed(2)
  );
  const committeeReceiveRiel = withdrawList.reduce((s, x) => {
    if (!x.alreadyPaid) return s + (Number(x.amountRiel) || 0);
    return s + (Number(x.remainingRiel) || 0);
  }, 0);
  const committeeReceiveUsd = Number(
    withdrawList
      .reduce((s, x) => {
        if (!x.alreadyPaid) return s + (Number(x.amountUsd) || 0);
        return s + (Number(x.remainingUsd) || 0);
      }, 0)
      .toFixed(2)
  );

  const handleAddVoucher = (e) => {
    e.preventDefault();
    if (isHistoricalLocked || !newVoucher.description.trim()) return;
    const riel = Number(newVoucher.amountRiel) || 0;
    const usd = Number(newVoucher.amountUsd) || 0;

    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      m.entries.push({
        id: `v-${Date.now()}`,
        voucherNo: newVoucher.voucherNo.trim() || String(m.entries.length + 1),
        date: newVoucher.date.trim() || '31/10/2026',
        description: newVoucher.description.trim(),
        type: newVoucher.type,
        incomeRiel: newVoucher.type === 'income' ? riel : 0,
        incomeUsd: newVoucher.type === 'income' ? usd : 0,
        expenseRiel: newVoucher.type === 'expense' ? riel : 0,
        expenseUsd: newVoucher.type === 'expense' ? usd : 0
      });
    });

    setNewVoucher((prev) => ({
      ...prev,
      voucherNo: '',
      description: '',
      amountRiel: '',
      amountUsd: ''
    }));
  };

  const handleDeleteVoucher = (id) => {
    if (isHistoricalLocked) return;
    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      m.entries = m.entries.filter((x) => x.id !== id);
    });
  };

  const handleAddWithdrawItem = (e) => {
    e.preventDefault();
    if (isHistoricalLocked || !newWithdraw.description.trim()) return;
    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      if (!m.withdrawItems) m.withdrawItems = [];
      m.withdrawItems.push({
        id: `eom-${Date.now()}`,
        description: newWithdraw.description.trim(),
        amountRiel: Number(newWithdraw.amountRiel) || 0,
        amountUsd: Number(newWithdraw.amountUsd) || 0,
        note: newWithdraw.note.trim() || (newWithdraw.alreadyPaid ? '(បានទូទាត់)' : ''),
        alreadyPaid: newWithdraw.alreadyPaid
      });
    });
    setNewWithdraw({
      description: '',
      amountRiel: '',
      amountUsd: '',
      note: '',
      alreadyPaid: false
    });
  };

  const handleToggleWithdrawPaid = (id) => {
    if (isHistoricalLocked) return;
    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      const item = (m.withdrawItems || []).find((x) => x.id === id);
      if (item) {
        item.alreadyPaid = !item.alreadyPaid;
        item.note = item.alreadyPaid ? '(បានទូទាត់)' : '';
      }
    });
  };

  const handleDeleteWithdrawItem = (id) => {
    if (isHistoricalLocked) return;
    mutateAppState((d) => {
      const m = d.incomeExpense.monthsData[activeMonthKey];
      m.withdrawItems = (m.withdrawItems || []).filter((x) => x.id !== id);
    });
  };

  // ==========================================================================
  // VIEW 1: [ 📒 ចំណូល-ចំណាយ ]
  // ==========================================================================
  if (activeSubTab === 'income_expense') {
    const currentOrientation =
      viewSubMode === 'monthly_ledger' || viewSubMode === 'annual_2026'
        ? 'landscape'
        : 'portrait';

    const modeSelectorControls = (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
        <select
          style={{
            width: '148px',
            padding: '4px 8px',
            fontSize: '12px',
            borderRadius: '999px',
            background: '#ffffff',
            color: '#0d0a6e',
            border: 'none',
            fontWeight: 700
          }}
          value={activeMonthKey}
          onChange={(e) =>
            mutateAppState((d) => {
              d.incomeExpense.activeMonthKey = e.target.value;
            })
          }
        >
          <optgroup label={`ឆ្នាំ ${activeYearKh}`}>
            {monthKeys.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </optgroup>
        </select>

        {[
          { id: 'monthly_ledger', label: 'បញ្ជីខែ' },
          { id: 'eom_bank', label: 'ដំណាច់ខែ' },
          { id: 'annual_2026', label: 'ប្រចាំឆ្នាំ' }
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            className={`oa-desk-zoom-btn ${viewSubMode === m.id ? 'oa-is-on' : ''}`}
            onClick={() =>
              mutateAppState((d) => {
                d.incomeExpense.viewSubMode = m.id;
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
              <h2 className="oa-panel-title">📒 គ្រប់គ្រងទិន្នន័យ៖ {activeMonthKey}</h2>
            </div>

            {/* Compact Sub-mode switcher inside editor */}
            <div className="oa-submode-strip">
              {[
                { id: 'monthly_ledger', label: '📒 បញ្ជីខែ' },
                { id: 'eom_bank', label: '🏦 ដំណាច់ខែ' },
                { id: 'annual_2026', label: '📊 ប្រចាំឆ្នាំ' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`oa-btn-ghost ${viewSubMode === m.id ? 'oa-is-selected' : ''}`}
                  onClick={() =>
                    mutateAppState((d) => {
                      d.incomeExpense.viewSubMode = m.id;
                    })
                  }
                >
                  {m.label}
                </button>
              ))}
            </div>

            {viewSubMode === 'monthly_ledger' && (
              <>
                <div className="oa-form-grid" style={{ marginBottom: '10px' }}>
                  <div className="oa-form-field oa-col-span-2">
                    <label className="oa-field-label">
                      ជ្រើសរើសខែក្នុងឆ្នាំ {activeYearKh} ({toKhmerDigits(monthKeys.length)} សន្លឹក)
                    </label>
                    <select
                      value={activeMonthKey}
                      onChange={(e) =>
                        mutateAppState((d) => {
                          d.incomeExpense.activeMonthKey = e.target.value;
                        })
                      }
                    >
                      <optgroup label={`ផែនការថវិកា ${activeYearKh}`}>
                        {monthKeys.map((k) => (
                          <option key={k} value={k}>
                            {k} ({toKhmerDigits((monthsData[k]?.entries || []).length)} ខ្ទង់)
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  <div className="oa-form-field">
                    <label className="oa-field-label">សមតុល្យដើមគ្រា (៛)</label>
                    <FormattedNumberInput
                      disabled={isHistoricalLocked}
                      value={currentMonth.openingRiel}
                      onValueChange={(_, num) =>
                        mutateAppState((d) => {
                          d.incomeExpense.monthsData[activeMonthKey].openingRiel = num;
                        })
                      }
                    />
                  </div>

                  <div className="oa-form-field">
                    <label className="oa-field-label">សមតុល្យដើមគ្រា ($)</label>
                    <FormattedNumberInput
                      allowDecimal
                      disabled={isHistoricalLocked}
                      value={currentMonth.openingUsd}
                      onValueChange={(_, num) =>
                        mutateAppState((d) => {
                          d.incomeExpense.monthsData[activeMonthKey].openingUsd = num;
                        })
                      }
                    />
                  </div>

                  <div className="oa-form-field oa-col-span-2">
                    <label className="oa-field-label">កាលបរិច្ឆេទចន្ទគតិ (ព.ស.)</label>
                    <input
                      type="text"
                      disabled={isHistoricalLocked}
                      placeholder="ឧ. ថ្ងៃសៅរ៍ ៥រោច ខែអស្សុជ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០"
                      value={activeLunarDate}
                      onChange={(e) =>
                        mutateAppState((d) => {
                          d.incomeExpense.monthsData[activeMonthKey].lunarDate = e.target.value;
                        })
                      }
                    />
                  </div>

                  <div className="oa-form-field oa-col-span-2">
                    <label className="oa-field-label">កាលបរិច្ឆេទសុរិយគតិ (ហត្ថលេខា)</label>
                    <input
                      type="text"
                      disabled={isHistoricalLocked}
                      placeholder="ឧ. វត្តខេមវ័ន, ថ្ងៃទី៣១ ខែតុលា ឆ្នាំ២០២៦"
                      value={activeSolarDate}
                      onChange={(e) =>
                        mutateAppState((d) => {
                          d.incomeExpense.monthsData[activeMonthKey].solarDate = e.target.value;
                        })
                      }
                    />
                  </div>
                </div>

                <form
                  onSubmit={handleAddVoucher}
                  style={{ paddingTop: '10px', borderTop: '1px solid var(--oa-border)' }}
                >
                  <div className="oa-form-grid">
                    <div className="oa-form-field">
                      <label className="oa-field-label">ប្រភេទ</label>
                      <select
                        disabled={isHistoricalLocked}
                        value={newVoucher.type}
                        onChange={(e) => setNewVoucher({ ...newVoucher, type: e.target.value })}
                      >
                        <option value="income">📥 ចំណូល</option>
                        <option value="expense">📤 ចំណាយ</option>
                      </select>
                    </div>

                    <div className="oa-form-field">
                      <label className="oa-field-label">លេខ &amp; ថ្ងៃ.ខែ.ឆ្នាំ</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr', gap: '5px' }}>
                        <input
                          type="text"
                          disabled={isHistoricalLocked}
                          placeholder="លេខ"
                          value={newVoucher.voucherNo}
                          onChange={(e) =>
                            setNewVoucher({ ...newVoucher, voucherNo: e.target.value })
                          }
                        />
                        <input
                          type="text"
                          disabled={isHistoricalLocked}
                          value={newVoucher.date}
                          onChange={(e) => setNewVoucher({ ...newVoucher, date: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="oa-form-field oa-col-span-2">
                      <label className="oa-field-label">បរិយាយខ្លឹមសារ *</label>
                      <input
                        type="text"
                        required
                        disabled={isHistoricalLocked}
                        placeholder="បញ្ចូលបរិយាយចំណូល ឬ ចំណាយ..."
                        value={newVoucher.description}
                        onChange={(e) =>
                          setNewVoucher({ ...newVoucher, description: e.target.value })
                        }
                      />
                    </div>

                    <div className="oa-form-field">
                      <label className="oa-field-label">ប្រាក់រៀល (៛)</label>
                      <FormattedNumberInput
                        disabled={isHistoricalLocked}
                        placeholder="0"
                        value={newVoucher.amountRiel}
                        onValueChange={(raw) =>
                          setNewVoucher({ ...newVoucher, amountRiel: raw })
                        }
                      />
                    </div>

                    <div className="oa-form-field">
                      <label className="oa-field-label">ប្រាក់ដុល្លារ ($)</label>
                      <FormattedNumberInput
                        allowDecimal
                        disabled={isHistoricalLocked}
                        placeholder="0"
                        value={newVoucher.amountUsd}
                        onValueChange={(raw) =>
                          setNewVoucher({ ...newVoucher, amountUsd: raw })
                        }
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="oa-btn-primary" disabled={isHistoricalLocked}>
                      ➕ បញ្ចូលសក្ខីបត្រ
                    </button>
                  </div>
                </form>

                <div className="oa-items-list">
                  {entriesWithRunning.map((item, idx) => {
                    const isInc = item.type === 'income';
                    return (
                      <div key={item.id} className="oa-item-row-card">
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span
                              className={`oa-status-pill ${isInc ? 'oa-paid-income' : 'oa-overdue-expense'
                                }`}
                            >
                              {isInc ? 'ចំណូល' : 'ចំណាយ'}
                            </span>
                            <span style={{ fontWeight: 700, fontSize: '13px' }}>
                              {toKhmerDigits(idx + 1)}. {item.description}
                            </span>
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--oa-text-muted)' }}>
                            {formatRiel(isInc ? item.incomeRiel : item.expenseRiel)} /{' '}
                            {formatUsd(isInc ? item.incomeUsd : item.expenseUsd)}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="oa-btn-matte oa-btn-matte-danger"
                          disabled={isHistoricalLocked}
                          onClick={() => handleDeleteVoucher(item.id)}
                        >
                          លុប
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {viewSubMode === 'eom_bank' && (
              <>
                <form onSubmit={handleAddWithdrawItem}>
                  <div className="oa-form-grid">
                    <div className="oa-form-field oa-col-span-2">
                      <label className="oa-field-label">ចំណាយដែលត្រូវដកពីធនាគារ *</label>
                      <input
                        type="text"
                        required
                        disabled={isHistoricalLocked}
                        placeholder="ឧ. ចំណាយបង់ភ្លើងប្រចាំខែ..."
                        value={newWithdraw.description}
                        onChange={(e) =>
                          setNewWithdraw({ ...newWithdraw, description: e.target.value })
                        }
                      />
                    </div>
                    <div className="oa-form-field">
                      <label className="oa-field-label">រៀល (៛)</label>
                      <FormattedNumberInput
                        disabled={isHistoricalLocked}
                        value={newWithdraw.amountRiel}
                        onValueChange={(raw) =>
                          setNewWithdraw({ ...newWithdraw, amountRiel: raw })
                        }
                      />
                    </div>
                    <div className="oa-form-field">
                      <label className="oa-field-label">ដុល្លារ ($)</label>
                      <FormattedNumberInput
                        allowDecimal
                        disabled={isHistoricalLocked}
                        value={newWithdraw.amountUsd}
                        onValueChange={(raw) =>
                          setNewWithdraw({ ...newWithdraw, amountUsd: raw })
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
                  {withdrawList.map((w, idx) => (
                    <div key={w.id} className="oa-item-row-card">
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '13px' }}>
                          {toKhmerDigits(idx + 1)}. {w.description}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--oa-text-muted)' }}>
                          {formatRiel(w.amountRiel)} / {formatUsd(w.amountUsd)} •{' '}
                          <button
                            type="button"
                            onClick={() => handleToggleWithdrawPaid(w.id)}
                            style={{
                              border: 'none',
                              borderRadius: '999px',
                              padding: '1px 7px',
                              fontSize: '11px',
                              cursor: 'pointer',
                              background: w.alreadyPaid ? '#e1ddff' : '#fef0c7',
                              color: '#0d0a6e'
                            }}
                          >
                            {w.alreadyPaid
                              ? Number(w.remainingRiel) > 0
                                ? `✓ ទូទាត់ខ្លះ (ខ្វះ ${formatRielWord(w.remainingRiel)})`
                                : '✓ បានទូទាត់'
                              : '⏳ គណៈកម្មការទទួល'}
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="oa-btn-matte oa-btn-matte-danger"
                        disabled={isHistoricalLocked}
                        onClick={() => handleDeleteWithdrawItem(w.id)}
                      >
                        លុប
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {viewSubMode === 'annual_2026' && (
              <div style={{ fontSize: '13px', lineHeight: 1.7 }}>
                <div style={{ marginBottom: '10px', fontWeight: 700 }}>
                  តារាងសង្ខេបតាមដានថវិកាប្រចាំឆ្នាំ {activeYearKh} (ទាញស្វ័យប្រវត្តិពី{' '}
                  {toKhmerDigits(annualRows.length)} ខែ)
                </div>
              </div>
            )}
          </div>
        )}

        {showA4 && (
          <A4SheetScaler
            title={
              viewSubMode === 'monthly_ledger'
                ? `បញ្ជីចំណូល-ចំណាយ (${activeMonthKey})`
                : viewSubMode === 'eom_bank'
                  ? `ថវិកាដំណាច់ខែ (${activeMonthKey})`
                  : `តារាងតាមដានថវិកាប្រចាំឆ្នាំ ${activeYearKh}`
            }
            pdfFileName={`ថវិកា-${activeMonthKey}-${viewSubMode}.pdf`}
            orientation={currentOrientation}
            headerControls={modeSelectorControls}
            sheetClassName="oa-excel-budget-sheet"
          >
            {viewSubMode === 'eom_bank' ? (
              <WatKhemavanHeader
                leftLines={['វត្តខេមវ័នបឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
                leftCentered={true}
                leftIsMoulFirst={true}
                showLeftTacteing={false}
              />
            ) : (
              <WatKhemavanHeader
                leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
                leftCentered={true}
                leftIsMoulFirst={true}
                showLeftTacteing={true}
              />
            )}

            {viewSubMode === 'monthly_ledger' && (
              <>
                <h1 className="oa-a4-doc-title">
                  បញ្ជីចំណូល-ចំណាយសម្រាប់{monthFullTitle}
                </h1>

                <table className="oa-excel-table oa-excel-ledger-table">
                  <colgroup>
                    <col style={{ width: '4.2%' }} />
                    <col style={{ width: '4.8%' }} />
                    <col style={{ width: '8.2%' }} />
                    <col style={{ width: '25.8%' }} />
                    <col style={{ width: '11.4%' }} />
                    <col style={{ width: '7.6%' }} />
                    <col style={{ width: '11.2%' }} />
                    <col style={{ width: '7.2%' }} />
                    <col style={{ width: '11.6%' }} />
                    <col style={{ width: '8.0%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th rowSpan={3}>ល.រ</th>
                      <th colSpan={2}>សក្ខីបត្រ</th>
                      <th rowSpan={3}>បរិយាយ</th>
                      <th colSpan={6}>ចំនួនទឹកប្រាក់</th>
                    </tr>
                    <tr>
                      <th rowSpan={2}>លេខ</th>
                      <th rowSpan={2}>ថ្ងៃ.ខែ.ឆ្នាំ</th>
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
                    <tr>
                      <td style={{ textAlign: 'center' }}>១</td>
                      <td style={{ textAlign: 'center' }} />
                      <td style={{ textAlign: 'center' }}>{activeOpeningDate}</td>
                      <td>សមតុល្យដើមគ្រា</td>
                      <td />
                      <td />
                      <td />
                      <td />
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(currentMonth.openingRiel)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(currentMonth.openingUsd, true)}
                      </td>
                    </tr>
                    {entriesWithRunning.map((item, idx) => {
                      const isExpenseVoucher =
                        item.type === 'expense' ||
                        (!Number(item.incomeRiel) &&
                          !Number(item.incomeUsd) &&
                          (Number(item.expenseRiel) > 0 || Number(item.expenseUsd) > 0));
                      return (
                        <tr key={item.id}>
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 2)}</td>
                          <td
                            className={isExpenseVoucher ? 'oa-voucher-expense' : ''}
                            style={{ textAlign: 'center' }}
                          >
                            {formatVoucherNo(item.voucherNo)}
                          </td>
                          <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>{item.date}</td>
                          <td>{item.description}</td>
                          <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                            {item.incomeRiel ? formatRielWord(item.incomeRiel) : ''}
                          </td>
                          <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                            {item.incomeUsd ? formatUsdExcel(item.incomeUsd, false) : ''}
                          </td>
                          <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                            {item.expenseRiel ? formatRielWord(item.expenseRiel) : ''}
                          </td>
                          <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                            {item.expenseUsd ? formatUsdExcel(item.expenseUsd, false) : ''}
                          </td>
                          <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                            {formatRielWord(item.runningRiel)}
                          </td>
                          <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                            {formatUsdExcel(item.runningUsd, true)}
                          </td>
                        </tr>
                      );
                    })}
                    <tr>
                      <td style={{ textAlign: 'center' }}>
                        {toKhmerDigits(entriesWithRunning.length + 2)}
                      </td>
                      <td colSpan={3} style={{ textAlign: 'center' }}>
                        សមតុល្យសាច់ប្រាក់បណ្តាខែនេះ
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(monthTotals.incomeRiel)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(monthTotals.incomeUsd, false, true)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(monthTotals.expenseRiel)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(monthTotals.expenseUsd, false, true)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(monthNetRiel)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsdExcel(monthNetUsd, true)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ textAlign: 'center' }}>
                        {toKhmerDigits(entriesWithRunning.length + 3)}
                      </td>
                      <td colSpan={3} style={{ textAlign: 'center' }}>
                        {ytdStats.prevRowLabel}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(ytdStats.prevIncR)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(ytdStats.prevIncU, true)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(ytdStats.prevExpR)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(ytdStats.prevExpU, false, true)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(ytdStats.prevBalR)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(ytdStats.prevBalU, true)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ textAlign: 'center' }}>
                        {toKhmerDigits(entriesWithRunning.length + 4)}
                      </td>
                      <td colSpan={3} style={{ textAlign: 'center' }}>
                        បូកយោងពីដើមឆ្នាំដល់ចុងខែនេះ
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRielWord(ytdStats.ytdIncR)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsdExcel(ytdStats.ytdIncU, true)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRielWord(ytdStats.ytdExpR)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsdExcel(ytdStats.ytdExpU, false, true)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatRielWord(ytdStats.ytdBalR)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatUsdExcel(ytdStats.ytdBalU, true)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Exact 3-Column Stepped Signatures from Excel 2026 XML Drawings (10-11pt) */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1.18fr',
                    gap: '12px',
                    marginTop: '10px',
                    textAlign: 'center',
                    fontSize: '13.5px',
                    lineHeight: 1.52
                  }}
                >
                  <div style={{ paddingTop: '22px' }}>
                    <div>បានឃើញ និង.......................</div>
                    <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                      ព្រះគ្រូចៅអធិការ
                    </div>
                  </div>
                  <div style={{ paddingTop: '22px' }}>
                    <div>បានឃើញ និង.......................</div>
                    <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                      ប្រធានគណៈកម្មការវត្ត
                    </div>
                    <div className="oa-moul-heading" style={{ marginTop: '38px', fontSize: '13px' }}>
                      {incomeExpense.committeeChairman}
                    </div>
                  </div>
                  <div>
                    {activeLunarDate && <div>{activeLunarDate}</div>}
                    <div>{activeSolarDate}</div>
                    <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '3px' }}>
                      អ្នកធ្វើរបាយការណ៍
                    </div>
                    <div className="oa-moul-heading" style={{ marginTop: '38px', fontSize: '13px' }}>
                      {reporterShortName}
                    </div>
                  </div>
                </div>
              </>
            )}

            {viewSubMode === 'eom_bank' && (
              <>
                <h1 className="oa-a4-doc-title">
                  ថវិកាសម្រាប់ដំណាច់{monthFullTitle}
                </h1>

                {/* Exact Unified Single-Box Table matching Excel 2026 Portrait A2:E25 */}
                <table className="oa-excel-table oa-excel-eom-table">
                  <colgroup>
                    <col style={{ width: '6%' }} />
                    <col style={{ width: '47%' }} />
                    <col style={{ width: '19%' }} />
                    <col style={{ width: '14%' }} />
                    <col style={{ width: '14%' }} />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td colSpan={5} className="oa-moul-heading oa-excel-eom-section-row">
                        ❖ អំពីចំណូល
                      </td>
                    </tr>
                    <tr>
                      <th rowSpan={2}>ល.រ</th>
                      <th rowSpan={2}>បរិយាយ</th>
                      <th colSpan={2}>ចំនួនទឹកប្រាក់</th>
                      <th rowSpan={2}>ផ្សេងៗ</th>
                    </tr>
                    <tr>
                      <th>រៀល</th>
                      <th>ដុល្លា</th>
                    </tr>
                    <tr>
                      <td style={{ textAlign: 'center' }}>១</td>
                      <td>ប្រាក់ដែលត្រូវដាក់ចូលក្នុងធនាគារ</td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(monthTotals.incomeRiel)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(monthTotals.incomeUsd, false, true)}
                      </td>
                      <td />
                    </tr>
                    <tr>
                      <td colSpan={5} className="oa-moul-heading oa-excel-eom-section-row">
                        ❖ អំពីចំណាយ ដែលត្រូវដកចេញពីធនាគារ
                      </td>
                    </tr>
                    <tr>
                      <th rowSpan={2}>ល.រ</th>
                      <th rowSpan={2}>បរិយាយ</th>
                      <th colSpan={2}>ចំនួនទឹកប្រាក់</th>
                      <th rowSpan={2}>ផ្សេងៗ</th>
                    </tr>
                    <tr>
                      <th>រៀល</th>
                      <th>ដុល្លា</th>
                    </tr>
                    {withdrawList.map((w, idx) => (
                      <tr key={w.id}>
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td>{w.description}</td>
                        <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                          {w.amountRiel ? formatRielWord(w.amountRiel) : ''}
                        </td>
                        <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                          {w.amountUsd ? formatUsdExcel(w.amountUsd, false) : ''}
                        </td>
                        <td style={{ textAlign: 'center', fontSize: '11.5px' }}>{w.note}</td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'center' }}>
                        សរុបប្រាក់ដែលត្រូវបើកពីធនាគារ
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(totalBankWithdrawRiel)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(totalBankWithdrawUsd, false, true)}
                      </td>
                      <td />
                    </tr>
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'center' }}>
                        ប្រាក់ដែលគណៈកម្មការវត្តត្រូវទទួលបាន
                      </td>
                      {committeeReceiveRiel === 0 && committeeReceiveUsd === 0 ? (
                        <>
                          <td style={{ textAlign: 'center' }}>មិនមានទេ</td>
                          <td />
                        </>
                      ) : (
                        <>
                          <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                            {committeeReceiveRiel ? formatRielWord(committeeReceiveRiel) : ''}
                          </td>
                          <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                            {committeeReceiveUsd ? formatUsdExcel(committeeReceiveUsd, false) : ''}
                          </td>
                        </>
                      )}
                      <td />
                    </tr>
                  </tbody>
                </table>

                {/* Exact 3-Step Stepped Triangle Signatures matching Excel 2026 EOM Portrait (10pt) */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '14px',
                    marginTop: '14px',
                    textAlign: 'center',
                    fontSize: '13px',
                    lineHeight: 1.55
                  }}
                >
                  <div style={{ paddingTop: '24px' }}>
                    <div>បានឃើញនិង......................</div>
                    {activeLunarDate && <div>{activeLunarDate}</div>}
                    <div>{activeSolarDate}</div>
                    <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '3px' }}>
                      ប្រធានគណៈកម្មការវត្ត
                    </div>
                    <div className="oa-moul-heading" style={{ marginTop: '44px', fontSize: '13px' }}>
                      {incomeExpense.committeeChairman}
                    </div>
                  </div>
                  <div>
                    {activeLunarDate && <div>{activeLunarDate}</div>}
                    <div>{activeSolarDate}</div>
                    <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '3px' }}>
                      អ្នកធ្វើរបាយការណ៍
                    </div>
                    <div className="oa-moul-heading" style={{ marginTop: '44px', fontSize: '13px' }}>
                      {reporterFullName}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    textAlign: 'center',
                    marginTop: '14px',
                    fontSize: '13px',
                    lineHeight: 1.55
                  }}
                >
                  <div>បានឃើញនិង......................</div>
                  {activeLunarDate && <div>{activeLunarDate}</div>}
                  <div>{activeSolarDate}</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '3px' }}>
                    ព្រះគ្រូចៅអធិការ
                  </div>
                </div>
              </>
            )}

            {viewSubMode === 'annual_2026' && (
              <>
                <h1 className="oa-a4-doc-title">
                  តារាងតាមដានថវិកា ចំណូល-ចំណាយ ប្រចាំឆ្នាំ{activeYearKh}
                </h1>

                <table className="oa-excel-table oa-excel-annual-table">
                  <colgroup>
                    <col style={{ width: '4.5%' }} />
                    <col style={{ width: '5.0%' }} />
                    <col style={{ width: '9.0%' }} />
                    <col style={{ width: '18.5%' }} />
                    <col style={{ width: '12.0%' }} />
                    <col style={{ width: '8.5%' }} />
                    <col style={{ width: '12.0%' }} />
                    <col style={{ width: '8.5%' }} />
                    <col style={{ width: '13.0%' }} />
                    <col style={{ width: '9.0%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th rowSpan={3}>ល.រ</th>
                      <th colSpan={2}>សក្ខីបត្រ</th>
                      <th rowSpan={3}>បរិយាយ</th>
                      <th colSpan={6}>ចំនួនទឹកប្រាក់</th>
                    </tr>
                    <tr>
                      <th rowSpan={2}>លេខ</th>
                      <th rowSpan={2}>ថ្ងៃ.ខែ.ឆ្នាំ</th>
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
                    <tr>
                      <td style={{ textAlign: 'center' }} />
                      <td style={{ textAlign: 'center' }} />
                      <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>01/01/{activeYear}</td>
                      <td>សមតុល្យដើមគ្រា</td>
                      <td />
                      <td />
                      <td />
                      <td />
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatRielWord(annualOpeningRiel)}
                      </td>
                      <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                        {formatUsdExcel(annualOpeningUsd, true)}
                      </td>
                    </tr>
                    {annualRows.map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td style={{ textAlign: 'center' }} />
                        <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>{row.date}</td>
                        <td>{row.month}</td>
                        <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                          {formatRielWord(row.incomeRiel)}
                        </td>
                        <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                          {formatUsdExcel(row.incomeUsd, false, true)}
                        </td>
                        <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                          {formatRielWord(row.expenseRiel)}
                        </td>
                        <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                          {formatUsdExcel(row.expenseUsd, false, true)}
                        </td>
                        <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                          {formatRielWord(row.balanceRiel)}
                        </td>
                        <td className="oa-excel-num" style={{ textAlign: 'right' }}>
                          {formatUsdExcel(row.balanceUsd, true)}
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
  // VIEW 2: [ 📝 ស្នើសុំថវិកា ] — Exact XML match of លិខិតស្នើសុំថវិកាដំណាច់ខែ_ធ្នូ.docx
  // ==========================================================================
  const updateReqField = (key, val) => {
    mutateAppState((d) => {
      d.budgetRequest[key] = val;
    });
  };

  return (
    <div className={`oa-split-layout ${paperOnlyMode ? 'oa-paper-only' : ''}`}>
      {showEditor && (
        <div className="oa-editor-panel">
          <div className="oa-panel-header">
            <h2 className="oa-panel-title">📝 ព័ត៌មានលិខិតស្នើសុំថវិកា</h2>
          </div>

          <div className="oa-form-grid">
            <div className="oa-form-field oa-col-span-2">
              <label className="oa-field-label">⚡ ទាញទឹកប្រាក់ចំណាយស្វ័យប្រវត្តិពីខែ</label>
              <select
                defaultValue=""
                onChange={(e) => {
                  const mKey = e.target.value;
                  if (!mKey || !monthsData[mKey]) return;
                  const totR = (monthsData[mKey].entries || []).reduce(
                    (s, x) => s + (Number(x.expenseRiel) || 0),
                    0
                  );
                  mutateAppState((d) => {
                    d.budgetRequest.amountNumbers = formatRiel(totR, true);
                    d.budgetRequest.reasonText = `ដើម្បីចំណាយបង់ភ្លើង និងទូទាត់ចំណាយប្រចាំ${mKey}`;
                  });
                }}
              >
                <option value="" disabled>
                  -- ជ្រើសរើសខែដើម្បីទាញតួលេខ --
                </option>
                {monthKeys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="oa-form-field">
              <label className="oa-field-label">អ្នកស្នើសុំ (ព្រះនាម/ឈ្មោះ)</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={budgetRequest.requesterName}
                onChange={(e) => updateReqField('requesterName', e.target.value)}
              />
            </div>

            <div className="oa-form-field">
              <label className="oa-field-label">ទឹកប្រាក់ (ជាលេខ)</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={budgetRequest.amountNumbers}
                onChange={(e) => updateReqField('amountNumbers', e.target.value)}
              />
            </div>

            <div className="oa-form-field oa-col-span-2">
              <label className="oa-field-label">ទឹកប្រាក់ (ជាអក្សរ)</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={budgetRequest.amountWords}
                onChange={(e) => updateReqField('amountWords', e.target.value)}
              />
            </div>

            <KhmerRichTextarea
              label="មូលហេតុនៃការស្នើសុំថវិកា"
              disabled={isHistoricalLocked}
              value={budgetRequest.reasonText}
              onChange={(val) => updateReqField('reasonText', val)}
            />

            <div className="oa-form-field">
              <label className="oa-field-label">កាលបរិច្ឆេទចន្ទគតិ</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={budgetRequest.lunarDate}
                onChange={(e) => updateReqField('lunarDate', e.target.value)}
              />
            </div>

            <div className="oa-form-field">
              <label className="oa-field-label">កាលបរិច្ឆេទសុរិយគតិ</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={budgetRequest.solarDate}
                onChange={(e) => updateReqField('solarDate', e.target.value)}
              />
            </div>

            <div className="oa-form-field">
              <label className="oa-field-label">អ្នកធ្វើរបាយការណ៍</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={budgetRequest.reporterName}
                onChange={(e) => updateReqField('reporterName', e.target.value)}
              />
            </div>

            <div className="oa-form-field">
              <label className="oa-field-label">ប្រធានគណៈកម្មការ</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={budgetRequest.chairmanName}
                onChange={(e) => updateReqField('chairmanName', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {showA4 && (
        <A4SheetScaler
          title="លិខិតស្នើសុំថវិកា (តាមទម្រង់ Word ដើម)"
          pdfFileName="លិខិតស្នើសុំថវិកា-វត្តខេមវ័ន-A4.pdf"
          orientation="portrait"
        >
          {/* Exact XML match: Left centered Moul block + Center Kingdom Motto */}
          <WatKhemavanHeader
            leftLines={['គណៈកម្មការវត្តខេមវ័ន (បឹងស្នាយ)', 'ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
            leftCentered={true}
            leftIsMoulFirst={true}
          />

          <h1 className="oa-a4-doc-title" style={{ marginTop: '4px', marginBottom: '12px' }}>
            {budgetRequest.docTitle}
          </h1>

          <KhmerJustifiedText
            text={`ខ្ញុំព្រះករុណាព្រះនាម **${budgetRequest.requesterName}** ជា${budgetRequest.requesterRole}។`}
          />

          <div style={{ textAlign: 'center', margin: '10px 0 12px' }}>
            <div className="oa-moul-heading" style={{ fontSize: '14px' }}>
              សូមក្រាបថ្វាយបង្គំ
            </div>
            <div className="oa-moul-heading" style={{ fontSize: '14px', marginTop: '2px' }}>
              ព្រះគ្រូចៅអធិការជាទីគោរពសក្ការៈ
            </div>
          </div>

          <div style={{ lineHeight: 2.0, marginBottom: '4px' }}>
            <div>
              <span className="oa-moul-heading" style={{ fontSize: '13.5px', display: 'inline-block', width: '92px' }}>
                តាមរយៈ
              </span>
              ៖ &nbsp;{budgetRequest.viaLine}
            </div>
            <div style={{ display: 'flex' }}>
              <span className="oa-moul-heading" style={{ fontSize: '13.5px', minWidth: '92px' }}>
                កម្មវត្ថុ
              </span>
              <span style={{ marginRight: '8px' }}>៖</span>
              <span>
                សំណើសុំបច្ច័យចំនួន <strong>{budgetRequest.amountNumbers}</strong> ជាអក្សរ (
                <strong>{budgetRequest.amountWords}</strong>)
              </span>
            </div>
            <div style={{ display: 'flex' }}>
              <span className="oa-moul-heading" style={{ fontSize: '13.5px', minWidth: '92px' }}>
                មូលហេតុ
              </span>
              <span style={{ marginRight: '8px' }}>៖</span>
              <span>{budgetRequest.reasonText}</span>
            </div>
          </div>

          {/* Dotted line matching P12 in លិខិតស្នើសុំថវិកាដំណាច់ខែ_ធ្នូ.docx */}
          <div
            style={{
              borderBottom: '1px dotted #000000',
              height: '22px',
              marginBottom: '14px'
            }}
          />

          <KhmerJustifiedText text={budgetRequest.closingText} />

          {/* Exact 3-Step Stepped Signatures matching XML (y=17.2mm, y=34.2mm, y=83.4mm) */}
          <div style={{ marginTop: '14px', fontSize: '13px', lineHeight: 1.7 }}>
            {/* Step 1: Top Right — អ្នកធ្វើរបាយការណ៍ */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ width: '54%', textAlign: 'center' }}>
                <div>{budgetRequest.lunarDate}</div>
                <div>{budgetRequest.solarDate}</div>
                <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                  អ្នកធ្វើរបាយការណ៍
                </div>
                <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '44px' }}>
                  {budgetRequest.reporterName}
                </div>
              </div>
            </div>

            {/* Step 2: Mid Left — ប្រធានគណៈកម្មការ */}
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '-28px' }}>
              <div style={{ width: '52%', textAlign: 'center' }}>
                <div>បានឃើញ និង……………………………</div>
                <div>{budgetRequest.lunarDate}</div>
                <div>{budgetRequest.solarDate}</div>
                <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                  ប្រធានគណៈកម្មការ
                </div>
                <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '44px' }}>
                  {budgetRequest.chairmanName}
                </div>
              </div>
            </div>

            {/* Step 3: Bottom Right — ព្រះគ្រូចៅអធិការវត្ត */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
              <div style={{ width: '52%', textAlign: 'center' }}>
                <div>បានឃើញ និង…………………….</div>
                <div>{budgetRequest.lunarDate}</div>
                <div>{budgetRequest.solarDate}</div>
                <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '2px' }}>
                  {budgetRequest.abbotTitle}
                </div>
              </div>
            </div>
          </div>
        </A4SheetScaler>
      )}
    </div>
  );
}
