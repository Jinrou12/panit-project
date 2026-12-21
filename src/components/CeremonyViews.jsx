import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ClipboardList,
  Megaphone,
  Package,
  Pencil,
  PlusCircle,
  TrendingUp,
  Users
} from 'lucide-react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';
import RoyalPopoverSelect from './RoyalPopoverSelect';
import CeremonyToolbarSwitcher from './CeremonyMenuDropdown';
import YearComparisonBar from './YearComparisonBar';
import { CeremonyDonorSearchBar, QuickAddDonorModal } from './CeremonyDonorTools';
import MobileBottomSheetEditor, {
  MobileSheetMoneyInput,
  MobileSheetSegment,
  MobileSheetTextInput
} from './MobileBottomSheetEditor';
import InlinePaperCell, {
  InlineCommaInput,
  InlineTextInput,
  parseLiveCommaNumber
} from './InlinePaperCell';
import { formatRiel, formatUsd, toKhmerDigits } from '../utils/khmerUtils';
import { getTodayDDMMYYYY } from '../utils/khmerCalendar';
import { findDuplicateDonorIdsInList } from '../utils/smartEntryParser';
import {
  buildDefaultKnyYearData,
  buildKathinComparisonRows,
  buildKathinYearlyComparisonCatalog,
  buildKnyComparisonRows,
  buildKnyYearlyComparisonCatalog,
  buildPbComparisonData,
  buildPbYearlyComparisonCatalog,
  buildSimpleCeremonyComparisonCatalog,
  buildSimpleCeremonyComparisonRows,
  getDefaultComparisonYearPair,
  getVisibleCeremonyIds
} from '../utils/yearDataManager';
import { registerInlineEditFlusher } from '../utils/inlineEditGuard';
import { useAuthRole } from '../utils/AuthRoleContext';

function formatSignedRiel(val) {
  const n = Math.round(Number(val) || 0);
  if (n === 0) return '0\u00A0៛';
  return `${n > 0 ? '+' : '-'}${Math.abs(n).toLocaleString('en-US')}\u00A0៛`;
}

function formatSignedUsd(val) {
  const n = Number((Number(val) || 0).toFixed(2));
  if (n === 0) return '$0';
  const abs = Math.abs(n);
  const absStr = Number.isInteger(abs)
    ? abs.toLocaleString('en-US')
    : abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n > 0 ? '+' : '-'}$${absStr}`;
}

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
  yearsArchive = null,
  mutateAppState,
  isMobile = false,
  mobileCenterActionRef = null,
  onSelectCeremony = null,
  onRequestAddCeremony = null,
  onRequestEditCeremony = null,
  onDeleteCeremony = null,
  isAssistantDonorOnly = false
}) {
  const { ceremonies, isHistoricalLocked } = appState;
  const { capabilities } = useAuthRole();
  const isAdminOrOwner = Boolean(capabilities?.isAdminOrOwner);
  // Strict RBAC guard: Assistants can ONLY add/edit donor names & offerings,
  // NEVER edit important ceremony papers, headers, expenses, bela tables, requisites, or delete records!
  const isDocLocked = isHistoricalLocked || isAssistantDonorOnly;
  const activeYear = String(appState.activeYear || '2026');
  const activeYearKh = toKhmerDigits(activeYear);
  const visibleCeremonyIds = getVisibleCeremonyIds(ceremonies);
  const resolvedSubTab =
    visibleCeremonyIds.length === 0
      ? ''
      : visibleCeremonyIds.includes(activeSubTab)
        ? activeSubTab
        : visibleCeremonyIds[0];

  const [searchQuery, setSearchQuery] = useState('');
  const [comparePairByCeremony, setComparePairByCeremony] = useState({});
  const [addDonorModal, setAddDonorModal] = useState(null); // { ceremony: 'pchum_ben' | 'kathin', initialName: string }
  const [highlightedDonorId, setHighlightedDonorId] = useState(null);
  const [ktRequisitesReturnMode, setKtRequisitesReturnMode] = useState('summary_all');
  const [showAddKtGroupModal, setShowAddKtGroupModal] = useState(false);
  const [ktGroupNameDraft, setKtGroupNameDraft] = useState('');
  const [ktGroupError, setKtGroupError] = useState('');
  const ktGroupInputRef = useRef(null);
  const highlightTimerRef = useRef(null);

  useEffect(() => {
    setComparePairByCeremony({});
  }, [activeYear]);

  const resolveComparisonPair = (ceremonyId, availableYears) => {
    const saved = comparePairByCeremony[ceremonyId];
    if (
      Array.isArray(saved) &&
      saved.length === 2 &&
      saved[0] !== saved[1] &&
      availableYears.includes(saved[0]) &&
      availableYears.includes(saved[1])
    ) {
      return saved;
    }
    return getDefaultComparisonYearPair(availableYears, activeYear);
  };

  const setComparisonPair = (ceremonyId, nextA, nextB) => {
    setComparePairByCeremony((prev) => ({
      ...prev,
      [ceremonyId]: [String(nextA), String(nextB)]
    }));
  };

  useEffect(() => {
    setSearchQuery('');
    setAddDonorModal(null);
    setHighlightedDonorId(null);
    setShowAddKtGroupModal(false);
    setKtGroupNameDraft('');
    setKtGroupError('');
  }, [activeSubTab]);

  useEffect(() => {
    if (!showAddKtGroupModal) return undefined;
    const focusTimer = setTimeout(() => {
      if (ktGroupInputRef.current) ktGroupInputRef.current.focus();
    }, 50);
    const onEsc = (e) => {
      if (e.key === 'Escape') setShowAddKtGroupModal(false);
    };
    document.addEventListener('keydown', onEsc);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onEsc);
    };
  }, [showAddKtGroupModal]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const jumpToDonorRow = (donorId) => {
    if (!donorId) return;
    setHighlightedDonorId(donorId);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    setTimeout(() => {
      const el = document.querySelector(`[data-donor-row-id="${CSS.escape(String(donorId))}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 90);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedDonorId((cur) => (cur === donorId ? null : cur));
    }, 3000);
  };

  /**
   * Unified Full-Row Inline Edit State across all Ceremony tables:
   * null OR { kind: string, id: string|number, focusField: string, draft: object }
   */
  const [editingRow, setEditingRowState] = useState(null);
  const editingRowRef = useRef(null);
  const activeCommitRef = useRef(null);
  const mobileCenterHandlerRef = useRef(null);

  useEffect(() => {
    if (!mobileCenterActionRef || !isMobile) return undefined;
    mobileCenterActionRef.current = () => {
      if (typeof mobileCenterHandlerRef.current === 'function') {
        mobileCenterHandlerRef.current();
      }
    };
    return () => {
      if (mobileCenterActionRef.current) mobileCenterActionRef.current = null;
    };
  }, [mobileCenterActionRef, isMobile]);

  const setEditingRow = (nextOrUpdater) => {
    if (typeof nextOrUpdater === 'function') {
      const nextVal = nextOrUpdater(editingRowRef.current);
      editingRowRef.current = nextVal;
      setEditingRowState(nextVal);
    } else {
      editingRowRef.current = nextOrUpdater;
      setEditingRowState(nextOrUpdater);
    }
  };

  useEffect(() => {
    const unregister = registerInlineEditFlusher(() => {
      if (!editingRowRef.current || !activeCommitRef.current) return false;
      return Boolean(activeCommitRef.current(editingRowRef.current));
    });
    return () => {
      unregister();
      if (editingRowRef.current && activeCommitRef.current) {
        activeCommitRef.current(editingRowRef.current);
      }
    };
  }, []);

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

  const renderRowSaveCancel = (onCommit, onDelete = null) => (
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
      {isMobile && !isDocLocked && onDelete && (
        <button
          type="button"
          className="oa-row-trash-btn"
          title="លុបជួរនេះ"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          🗑️
        </button>
      )}
    </div>
  );

  const ceremonySwitcherEl = (
    <CeremonyToolbarSwitcher
      activeSubTab={resolvedSubTab}
      ceremonies={ceremonies}
      activeYear={activeYear}
      isHistoricalLocked={isDocLocked}
      onSelectCeremony={onSelectCeremony}
      onRequestAddCeremony={onRequestAddCeremony}
      onRequestEditCeremony={onRequestEditCeremony}
      onDeleteCeremony={onDeleteCeremony}
    />
  );

  // ==========================================================================
  // 0. NEW YEAR EMPTY STATE (Shows ONLY "+ បន្ថែមបុណ្យ" until user adds a ceremony)
  // ==========================================================================
  if (visibleCeremonyIds.length === 0) {
    return (
      <div className="oa-split-layout oa-paper-only">
        <div className="oa-a4-desk-panel">
          <div className="oa-a4-desk-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div className="oa-paper-toolbar-controls">{ceremonySwitcherEl}</div>
            </div>
            <div />
          </div>

          <div className="oa-cer-empty-desk-wrap">
            <div className="oa-cer-empty-desk-card">
              <div className="oa-cer-empty-desk-icon" aria-hidden="true">
                🪷
              </div>
              <h2 className="oa-cer-empty-desk-title">
                ពិធីបុណ្យ ឆ្នាំ {activeYearKh}
              </h2>
              <p className="oa-cer-empty-desk-desc">
                ឆ្នាំថ្មីនេះមិនទាន់មានពិធីបុណ្យនៅឡើយទេ — ចុចប៊ូតុងខាងក្រោមដើម្បីបន្ថែមពិធីបុណ្យដំបូង
                (ភ្ជុំបិណ្ឌ, កឋិនទាន, ចូលឆ្នាំខ្មែរ, ឆេងម៉េង ឬបុណ្យផ្សេងៗ)។
              </p>
              <button
                type="button"
                className="oa-cer-empty-add-btn"
                disabled={isDocLocked}
                onClick={() => {
                  if (!isHistoricalLocked && onRequestAddCeremony) {
                    onRequestAddCeremony();
                  }
                }}
              >
                <span>+ បន្ថែមបុណ្យ</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // 1. [ 🌾 ភ្ជុំបិណ្ឌ ]
  // ==========================================================================
  if (resolvedSubTab === 'pchum_ben') {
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

    const currentShiftDonors = currentShift.donors || [];
    const pbDupDonorIds = findDuplicateDonorIdsInList(currentShiftDonors);

    const allPbDonors = shiftKeys.flatMap((sk) =>
      (shiftsData[sk]?.donors || []).map((d, dIdx) => ({
        id: d.id,
        rowNumber: dIdx + 1,
        name: d.name || '',
        note: d.note || '',
        amountRiel: Number(d.amountRiel) || 0,
        amountUsd: Number(d.amountUsd) || 0,
        bucketKey: sk,
        bucketLabel: sk
      }))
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

    const commitPbRow = (rowState = editingRowRef.current) => {
      const target = rowState || editingRowRef.current;
      if (!target || editingRowRef.current !== target) {
        if (!editingRowRef.current) setEditingRowState(null);
        return false;
      }
      editingRowRef.current = null;
      if (isHistoricalLocked) {
        setEditingRowState(null);
        return false;
      }
      const { kind, id, draft } = target;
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
      setEditingRowState(null);
      return true;
    };
    activeCommitRef.current = commitPbRow;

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
      if (isDocLocked) return;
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

    const handleSubmitPbDonorBatch = (donorsList = []) => {
      if (isHistoricalLocked || !Array.isArray(donorsList) || donorsList.length === 0) return;
      if (editingRow) commitPbRow(editingRow);
      let lastId = '';
      mutateAppState((d) => {
        if (!d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors) {
          d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors = [];
        }
        donorsList.forEach((entry, idx) => {
          const newId = `pb-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
          lastId = newId;
          d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors.push({
            id: newId,
            name: String(entry.name || '').trim(),
            amountRiel: Number(entry.amountRiel) || 0,
            amountUsd: Number(entry.amountUsd) || 0,
            note: String(entry.note || '').trim()
          });
        });
        d.ceremonies.pchum_ben.docMode = 'shift_donors';
      });
      if (lastId) jumpToDonorRow(lastId);
    };

    const handleDeletePbDonor = (id) => {
      if (isDocLocked) return;
      if (editingRow?.kind === 'pb_donor' && editingRow.id === id) setEditingRow(null);
      mutateAppState((d) => {
        const list = d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors;
        d.ceremonies.pchum_ben.shiftsData[activeShiftKey].donors = list.filter((x) => x.id !== id);
      });
    };

    const updateCurrentBelaField = (field, num) => {
      if (isDocLocked) return;
      mutateAppState((d) => {
        const row = d.ceremonies.pchum_ben.belaRows?.[shiftIndex];
        if (row) row[field] = num;
      });
    };

    const pbOrientation = docMode === 'announcement_card' ? 'portrait' : 'landscape';
    const BELA_SUMMARY_VALUE = '__BELA_15__';
    const isBelaScope = docMode === 'bela_summary' || docMode === 'year_comparison';
    const totalPbDonorsCount = shiftKeys.reduce(
      (sum, k) => sum + (shiftsData[k]?.donors || []).length,
      0
    );

    const switchPbDocMode = (targetMode) => {
      if (editingRow) commitPbRow(editingRow);
      mutateAppState((d) => {
        d.ceremonies.pchum_ben.docMode = targetMode;
      });
    };

    const pbRightEdgeTabs = (
      <div className="oa-paper-edge-stack">
        {isBelaScope ? (
          docMode === 'year_comparison' ? (
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-back"
              onClick={(e) => {
                e.stopPropagation();
                switchPbDocMode('bela_summary');
              }}
              title="ត្រឡប់ទៅបញ្ជីបេឡា ១៥វេន"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
              <span className="oa-edge-btn-label">ត្រឡប់</span>
            </button>
          ) : (
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-eom"
              onClick={(e) => {
                e.stopPropagation();
                switchPbDocMode('year_comparison');
              }}
              title="មើលរបាយការណ៍ប្រៀបធៀបកើន/ថយប្រចាំឆ្នាំ"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">📈</span>
              <span className="oa-edge-btn-label">កើន/ថយ</span>
            </button>
          )
        ) : docMode === 'announcement_card' ? (
          <button
            type="button"
            className="oa-paper-edge-toggle-btn oa-edge-mode-back"
            onClick={(e) => {
              e.stopPropagation();
              switchPbDocMode('shift_donors');
            }}
            title={`ត្រឡប់ទៅបញ្ជីសប្បុរសជន (${activeShiftKey})`}
          >
            <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
            <span className="oa-edge-btn-label">ត្រឡប់</span>
          </button>
        ) : (
          <button
            type="button"
            className="oa-paper-edge-toggle-btn oa-edge-mode-request"
            onClick={(e) => {
              e.stopPropagation();
              switchPbDocMode('announcement_card');
            }}
            title={`បើកក្រដាសទឹកប្រាក់ប្រកាស (${activeShiftKey})`}
          >
            <span className="oa-edge-btn-icon" aria-hidden="true">📢</span>
            <span className="oa-edge-btn-label">ប្រាក់ប្រកាស</span>
          </button>
        )}
      </div>
    );

    // Mobile Smart Center Button: Scan & add donors directly into active Pchum Ben shift
    mobileCenterHandlerRef.current = () => {
      if (isHistoricalLocked) return;
      if (editingRow) commitPbRow(editingRow);
      if (docMode !== 'shift_donors') {
        switchPbDocMode('shift_donors');
      }
      setAddDonorModal({ ceremony: 'pchum_ben', initialName: '' });
    };

    const pbLeftEdgeTabs =
      isMobile || isHistoricalLocked || docMode !== 'shift_donors' ? null : (
        <div className="oa-paper-edge-stack">
          <button
            type="button"
            className="oa-paper-edge-toggle-btn oa-edge-mode-add-row"
            onClick={(e) => {
              e.stopPropagation();
              if (editingRow) commitPbRow(editingRow);
              setAddDonorModal({ ceremony: 'pchum_ben', initialName: '' });
            }}
            title={`បញ្ចូលសប្បុរសជនថ្មី (${activeShiftKey})`}
          >
            <span className="oa-edge-btn-plus" aria-hidden="true">+</span>
            <span className="oa-edge-btn-label">សប្បុរសជន</span>
          </button>
        </div>
      );

    const pbTopSearchBar = (
      <CeremonyDonorSearchBar
        query={searchQuery}
        onQueryChange={setSearchQuery}
        allDonors={allPbDonors}
        activeBucketKey={activeShiftKey}
        bucketIcon="🌾"
        bucketUnitLabel="វេន"
        totalBucketsCount={shiftKeys.length}
        placeholder={
          isMobile
            ? 'ស្វែងរកឈ្មោះសប្បុរសជន...'
            : 'ស្វែងរកឈ្មោះសប្បុរសជនគ្រប់វេន (ស្គាល់សំឡេង ភ/ផ/ព/ប, ន/ណ, ល/ឡ...)'
        }
        onSelectResult={(item) => {
          if (editingRow) commitPbRow(editingRow);
          mutateAppState((d) => {
            d.ceremonies.pchum_ben.activeShiftKey = item.bucketKey;
            d.ceremonies.pchum_ben.docMode = 'shift_donors';
          });
          jumpToDonorRow(item.id);
        }}
        canQuickAdd={!isHistoricalLocked}
        onQuickAddFromSearch={(typedName) => {
          if (editingRow) commitPbRow(editingRow);
          setAddDonorModal({ ceremony: 'pchum_ben', initialName: typedName });
        }}
      />
    );

    const pbHeaderControls = (
      <div className="oa-paper-toolbar-controls">
        {ceremonySwitcherEl}
        <RoyalPopoverSelect
          variant="toolbar"
          tone="royal"
          columns={2}
          menuWidth={340}
          value={isBelaScope ? BELA_SUMMARY_VALUE : activeShiftKey}
          triggerIcon={isBelaScope ? '📊' : '🌾'}
          triggerLabel={
            isBelaScope
              ? 'បញ្ជីបេឡា ១៥វេន'
              : `${activeShiftKey} (${toKhmerDigits(
                  (shiftsData[activeShiftKey]?.donors || []).length
                )})`
          }
          triggerTitle="ជ្រើសបញ្ជីបេឡា ១៥វេន ឬវេនបុណ្យភ្ជុំបិណ្ឌ"
          featuredOption={{
            value: BELA_SUMMARY_VALUE,
            icon: '📊',
            label: 'បញ្ជីបេឡា ១៥វេន',
            badge:
              totalPbDonorsCount > 0
                ? `${toKhmerDigits(totalPbDonorsCount)} នាក់`
                : `${toKhmerDigits(shiftKeys.length)} វេន`
          }}
          sectionLabel={`ជ្រើសវេនបុណ្យភ្ជុំបិណ្ឌ — សប្បុរសជន (${toKhmerDigits(shiftKeys.length)} វេន)`}
          options={shiftKeys.map((k) => {
            const cnt = (shiftsData[k]?.donors || []).length;
            return {
              value: k,
              label: k,
              hasData: cnt > 0,
              badge: cnt > 0 ? toKhmerDigits(cnt) : ''
            };
          })}
          onChange={(nextVal) => {
            if (editingRow) commitPbRow(editingRow);
            mutateAppState((d) => {
              if (nextVal === BELA_SUMMARY_VALUE) {
                d.ceremonies.pchum_ben.docMode = 'bela_summary';
              } else {
                d.ceremonies.pchum_ben.activeShiftKey = nextVal;
                d.ceremonies.pchum_ben.docMode = 'shift_donors';
              }
            });
          }}
        />
      </div>
    );

    const pbCompCatalog = buildPbYearlyComparisonCatalog(yearsArchive, pb, activeYear);
    const [pbCompYearA, pbCompYearB] = resolveComparisonPair('pchum_ben', pbCompCatalog.years);
    const pbCompYearAKh = toKhmerDigits(pbCompYearA);
    const pbCompYearBKh = toKhmerDigits(pbCompYearB);
    const pbCompData = buildPbComparisonData(
      pbCompCatalog.byYear[pbCompYearA],
      pbCompCatalog.byYear[pbCompYearB],
      pbCompYearA,
      pbCompYearB
    );
    const pbComparisonBar = (
      <YearComparisonBar
        availableYears={pbCompCatalog.years}
        yearA={pbCompYearA}
        yearB={pbCompYearB}
        activeYear={activeYear}
        onSelectPair={(a, b) => setComparisonPair('pchum_ben', a, b)}
      />
    );

    const pbExportTitle =
      docMode === 'bela_summary'
        ? `បញ្ជីបេឡាបច្ច័យកាន់បិណ្ឌ និងភ្ជុំបិណ្ឌទាំង ១៥ វេន ឆ្នាំ${activeYearKh}`
        : docMode === 'announcement_card'
          ? `ទឹកប្រាក់ប្រកាសសម្រាប់${activeShiftKey} បុណ្យភ្ជុំបិណ្ឌ ឆ្នាំ${activeYearKh}`
          : docMode === 'year_comparison'
            ? `របាយការណ៍ប្រៀបធៀបប្រាក់ចំណូលបុណ្យកាន់បិណ្ឌ និងភ្ជុំបិណ្ឌ (${pbCompYearAKh}-${pbCompYearBKh})`
            : `បញ្ជីបេឡាបច្ច័យកសាងបុណ្យភ្ជុំបិណ្ឌ ${activeShiftKey} ឆ្នាំ${activeYearKh}`;

    const pbMobileSubModeBar = !isMobile ? null : (
      <div className="oa-m-seg-control oa-m-seg-2" role="tablist" aria-label="ប្ដូរទម្រង់បុណ្យភ្ជុំបិណ្ឌ">
        {isBelaScope ? (
          <>
            <button
              type="button"
              role="tab"
              aria-selected={docMode === 'bela_summary'}
              className={`oa-m-seg-btn ${docMode === 'bela_summary' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchPbDocMode('bela_summary');
              }}
            >
              <ClipboardList size={14} strokeWidth={2.2} />
              <span>បញ្ជី ១៥ វេន</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={docMode === 'year_comparison'}
              className={`oa-m-seg-btn ${docMode === 'year_comparison' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchPbDocMode('year_comparison');
              }}
            >
              <TrendingUp size={14} strokeWidth={2.2} />
              <span>កើន/ថយ</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              role="tab"
              aria-selected={docMode === 'shift_donors'}
              className={`oa-m-seg-btn ${docMode === 'shift_donors' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchPbDocMode('shift_donors');
              }}
            >
              <ClipboardList size={14} strokeWidth={2.2} />
              <span>បញ្ជីសប្បុរសជន</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={docMode === 'announcement_card'}
              className={`oa-m-seg-btn ${docMode === 'announcement_card' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchPbDocMode('announcement_card');
              }}
            >
              <Megaphone size={14} strokeWidth={2.2} />
              <span>ប្រាក់ប្រកាស</span>
            </button>
          </>
        )}
      </div>
    );

    return (
      <div
        className="oa-split-layout oa-paper-only"
        onClick={() => {
          if (!isMobile && editingRow) commitPbRow(editingRow);
        }}
      >
        <A4SheetScaler
          title={pbExportTitle}
          pdfFileName={`${pbExportTitle}.pdf`}
          orientation={pbOrientation}
          headerControls={pbHeaderControls}
          paperTopBar={docMode === 'year_comparison' ? pbComparisonBar : pbTopSearchBar}
          paperLeftControl={pbLeftEdgeTabs}
          paperLeftVariant="tabs"
          paperSideControl={pbRightEdgeTabs}
          mobileSubModeBar={pbMobileSubModeBar}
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

              <table className="oa-cer-table oa-cer-dense">
                <thead>
                  <tr>
                    <th rowSpan={2} style={{ width: '36px' }}>
                      ល.រ
                    </th>
                    <th rowSpan={2} style={{ width: '100px' }}>
                      វេនបិណ្ឌ / ថ្ងៃទី
                    </th>
                    <th colSpan={2} className="oa-col-inc-head">បច្ច័យកសាង</th>
                    <th colSpan={2} className="oa-col-inc-head">បច្ច័យបង្សុកូល</th>
                    <th colSpan={2} className="oa-col-inc-head">ភ្នំខ្សាច់+រាប់បាត្រ</th>
                    <th rowSpan={2} className="oa-col-inc-head">ប៉ុស្ដិ៍វិទ្យុ (៛)</th>
                    <th rowSpan={2} className="oa-col-inc-head">បាយបិត្តបូរ (៛)</th>
                    <th colSpan={2} className="oa-col-bal-head">សរុបតាមវេន</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">$</th>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">$</th>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">$</th>
                    <th className="oa-col-bal-head">រៀល</th>
                    <th className="oa-col-bal-head">$</th>
                  </tr>
                </thead>
                <tbody>
                  {(pb.belaRows || []).map((r, i) => {
                    const isEditing =
                      !isMobile && editingRow?.kind === 'pb_bela' && editingRow.id === r.id;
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

                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'pb_bela' && editingRow.id === r.id;
                    return (
                      <tr
                        key={r.id}
                        className={`oa-editable-data-row ${isMobileSelected ? 'oa-m-row-selected' : ''}`.trim()}
                      >
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(i + 1)}</td>
                        <td
                          className={`oa-cer-date ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ fontWeight: 700 }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'shiftLabel'))}
                        >
                          {r.shiftLabel}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'kasangRiel'))}
                        >
                          {(r.kasangRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'kasangUsd'))}
                        >
                          {r.kasangUsd || 0}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'bangsukolRiel'))}
                        >
                          {(r.bangsukolRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'bangsukolUsd'))}
                        >
                          {r.bangsukolUsd || 0}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'phnomKhsachRiel'))}
                        >
                          {(r.phnomKhsachRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'phnomKhsachUsd'))}
                        >
                          {r.phnomKhsachUsd || 0}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'radioRiel'))}
                        >
                          {(r.radioRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbBelaEdit(r, 'bayBattaboRiel'))}
                        >
                          {(r.bayBattaboRiel || 0).toLocaleString()}
                        </td>
                        <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right', fontWeight: 700 }}>{rowR.toLocaleString()}</td>
                        <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right', fontWeight: 700 }}>${rowU}</td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', fontWeight: 700 }}>
                      សរុបរួមទាំង ១៥ វេន
                    </td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.kasangRiel.toLocaleString()}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>${belaTotals.kasangUsd}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.bangsukolRiel.toLocaleString()}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>${belaTotals.bangsukolUsd}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.phnomKhsachRiel.toLocaleString()}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>${belaTotals.phnomKhsachUsd}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.radioRiel.toLocaleString()}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{belaTotals.bayBattaboRiel.toLocaleString()}</td>
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>{`${grandBelaRiel.toLocaleString()}\u00A0៛`}</td>
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>${grandBelaUsd}</td>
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

              <table className="oa-cer-table">
                <thead>
                  <tr>
                    <th rowSpan={2} style={{ width: '46px' }}>
                      ល.រ
                    </th>
                    <th rowSpan={2}>បរិយាយ (គោត្តនាម-នាម)</th>
                    <th colSpan={2} className="oa-col-inc-head">ចំណូល</th>
                    <th colSpan={2} className="oa-col-exp-head">ចំណាយ</th>
                    <th colSpan={2} className="oa-col-bal-head">នៅសល់ / សម្គាល់</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head" style={{ width: '122px' }}>រៀល</th>
                    <th className="oa-col-inc-head" style={{ width: '85px' }}>ដុល្លារ $</th>
                    <th className="oa-col-exp-head" style={{ width: '95px' }}>រៀល</th>
                    <th className="oa-col-exp-head" style={{ width: '75px' }}>ដុល្លារ $</th>
                    <th className="oa-col-bal-head" style={{ width: '122px' }}>រៀល</th>
                    <th style={{ width: '135px' }}>សម្គាល់</th>
                  </tr>
                </thead>
                <tbody>
                  {currentShiftDonors.map((d, idx) => {
                    const isEditing =
                      !isMobile && editingRow?.kind === 'pb_donor' && editingRow.id === d.id;
                    const isHighlighted = highlightedDonorId === d.id;
                    if (isEditing) {
                      return (
                        <tr
                          key={d.id}
                          data-donor-row-id={d.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>
                            {toKhmerDigits(idx + 1)}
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
                            {renderRowSaveCancel(
                              () => commitPbRow(),
                              () => handleDeletePbDonor(d.id)
                            )}
                          </td>
                        </tr>
                      );
                    }

                    const isRowDup = pbDupDonorIds.has(d.id);
                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'pb_donor' && editingRow.id === d.id;
                    return (
                      <tr
                        key={d.id}
                        data-donor-row-id={d.id}
                        className={`oa-editable-data-row ${isHighlighted ? 'oa-donor-jump-highlight' : ''} ${
                          isRowDup ? 'oa-donor-dup-row' : ''
                        } ${isMobileSelected ? 'oa-m-row-selected' : ''}`}
                      >
                        <td style={{ textAlign: 'center' }}>
                          {toKhmerDigits(idx + 1)}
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
                          {isRowDup && (
                            <span className="oa-dup-row-badge oa-no-print" title="ឈ្មោះ និងទឹកប្រាក់ជាន់គ្នាក្នុងតារាងនេះ">
                              🔴 ជាន់គ្នា
                            </span>
                          )}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbDonorEdit(d, 'amountRiel'))}
                        >
                          {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startPbDonorEdit(d, 'amountUsd'))}
                        >
                          {d.amountUsd ? formatUsd(d.amountUsd) : ''}
                        </td>
                        <td className="oa-cer-num oa-col-exp" />
                        <td className="oa-cer-num oa-col-exp" />
                        <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right' }}>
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
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRiel(shiftTotals.riel)}
                    </td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatUsd(shiftTotals.usd)}
                    </td>
                    <td className="oa-cer-num oa-col-exp-total" />
                    <td className="oa-cer-num oa-col-exp-total" />
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRiel(shiftTotals.riel)}
                    </td>
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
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

              <table className="oa-cer-table">
                <thead>
                  <tr>
                    <th style={{ width: '48px' }}>ល.រ</th>
                    <th>បរិយាយបច្ច័យប្រចាំវេន</th>
                    <th className="oa-col-inc-head" style={{ width: '150px' }}>ប្រាក់រៀល (៛)</th>
                    <th style={{ width: '42px' }}>និង</th>
                    <th className="oa-col-inc-head" style={{ width: '110px' }}>ប្រាក់ដុល្លារ ($)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ textAlign: 'center' }}>១</td>
                    <td style={{ fontWeight: 700 }}>បច្ច័យកសាងមានចំនួន</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(shiftTotals.riel)}</td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(shiftTotals.usd)}</td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>២</td>
                    <td>បច្ច័យបង្សុកូលមានចំនួន</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.bangsukolRiel}
                        display={formatRiel(currentBelaRow.bangsukolRiel)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('bangsukolRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        allowDecimal
                        value={currentBelaRow.bangsukolUsd}
                        display={formatUsd(currentBelaRow.bangsukolUsd)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('bangsukolUsd', num)}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>៣</td>
                    <td>បច្ច័យរាប់បាត្រ + ភ្នំខ្សាច់ មានចំនួន</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.phnomKhsachRiel}
                        display={formatRiel(currentBelaRow.phnomKhsachRiel)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('phnomKhsachRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        allowDecimal
                        value={currentBelaRow.phnomKhsachUsd}
                        display={formatUsd(currentBelaRow.phnomKhsachUsd)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('phnomKhsachUsd', num)}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>៤</td>
                    <td>បច្ច័យប៉ុស្ដិ៍វិទ្យុមានចំនួន</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.radioRiel}
                        display={formatRiel(currentBelaRow.radioRiel)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('radioRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>$0</td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>៥</td>
                    <td>បច្ច័យបាយបត្តបូរ មានចំនួន</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.bayBattaboRiel}
                        display={formatRiel(currentBelaRow.bayBattaboRiel)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentBelaField('bayBattaboRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>$0</td>
                  </tr>
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                      សរុបទាំងអស់មានចំនួន
                    </td>
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRiel(
                        shiftTotals.riel +
                          (Number(currentBelaRow.bangsukolRiel) || 0) +
                          (Number(currentBelaRow.phnomKhsachRiel) || 0) +
                          (Number(currentBelaRow.radioRiel) || 0) +
                          (Number(currentBelaRow.bayBattaboRiel) || 0)
                      )}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>និង</td>
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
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
                របាយការណ៍ប្រៀបធៀប ស្ដីពី ប្រាក់ចំណូលបុណ្យកាន់បិណ្ឌ និងភ្ជុំបិណ្ឌ (ឆ្នាំ{pbCompYearAKh}–{pbCompYearBKh})
              </h1>

              <table className="oa-cer-table oa-cer-dense">
                <thead>
                  <tr>
                    <th>ឆ្នាំ</th>
                    <th className="oa-col-inc-head">បច្ច័យកសាង (៛ / $)</th>
                    <th className="oa-col-inc-head">ភ្នំខ្សាច់ (៛ / $)</th>
                    <th className="oa-col-inc-head">បង្សុកូល (៛ / $)</th>
                    <th className="oa-col-inc-head">បូជាព្រះធម៌ (៛)</th>
                    <th className="oa-col-inc-head">បាយបិត្តបូរ (៛)</th>
                    <th className="oa-col-bal-head">សរុបប្រចាំឆ្នាំ (៛ / $)</th>
                  </tr>
                </thead>
                <tbody>
                  {pbCompData.yearRows.map((r, i) => (
                    <tr key={`${r.year}-${i}`}>
                      <td className="oa-cer-date" style={{ textAlign: 'center', fontWeight: 700 }}>{r.year}</td>
                      <td className="oa-col-inc" style={{ textAlign: 'right' }}>
                        <span className="oa-nowrap-chunk">{formatRiel(r.kasangRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(r.kasangUsd)}</span>
                      </td>
                      <td className="oa-col-inc" style={{ textAlign: 'right' }}>
                        <span className="oa-nowrap-chunk">{formatRiel(r.phnomKhsachRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(r.phnomKhsachUsd)}</span>
                      </td>
                      <td className="oa-col-inc" style={{ textAlign: 'right' }}>
                        <span className="oa-nowrap-chunk">{formatRiel(r.bangsukolRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(r.bangsukolUsd)}</span>
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>{formatRiel(r.radioRiel)}</td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>{formatRiel(r.bayBattaboRiel)}</td>
                      <td className="oa-col-bal" style={{ textAlign: 'right', fontWeight: 700 }}>
                        <span className="oa-nowrap-chunk">{formatRiel(r.totalRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(r.totalUsd)}</span>
                      </td>
                    </tr>
                  ))}
                  {(() => {
                    const df = pbCompData.diffRow;
                    const diffTone = (rVal, uVal = 0) =>
                      rVal < 0 || (rVal === 0 && uVal < 0) ? 'oa-col-exp-total' : 'oa-col-inc-total';
                    return (
                      <tr>
                        <td className="oa-cer-date" style={{ textAlign: 'center', fontWeight: 700 }}>{df.label}</td>
                        <td className={diffTone(df.kasangRiel, df.kasangUsd)} style={{ textAlign: 'right', fontWeight: 700 }}>
                          <span className="oa-nowrap-chunk">{formatSignedRiel(df.kasangRiel)}</span> /{' '}
                          <span className="oa-nowrap-chunk">{formatSignedUsd(df.kasangUsd)}</span>
                        </td>
                        <td className={diffTone(df.phnomKhsachRiel, df.phnomKhsachUsd)} style={{ textAlign: 'right', fontWeight: 700 }}>
                          <span className="oa-nowrap-chunk">{formatSignedRiel(df.phnomKhsachRiel)}</span> /{' '}
                          <span className="oa-nowrap-chunk">{formatSignedUsd(df.phnomKhsachUsd)}</span>
                        </td>
                        <td className={diffTone(df.bangsukolRiel, df.bangsukolUsd)} style={{ textAlign: 'right', fontWeight: 700 }}>
                          <span className="oa-nowrap-chunk">{formatSignedRiel(df.bangsukolRiel)}</span> /{' '}
                          <span className="oa-nowrap-chunk">{formatSignedUsd(df.bangsukolUsd)}</span>
                        </td>
                        <td className={`oa-cer-num ${diffTone(df.radioRiel)}`} style={{ textAlign: 'right', fontWeight: 700 }}>
                          {formatSignedRiel(df.radioRiel)}
                        </td>
                        <td className={`oa-cer-num ${diffTone(df.bayBattaboRiel)}`} style={{ textAlign: 'right', fontWeight: 700 }}>
                          {formatSignedRiel(df.bayBattaboRiel)}
                        </td>
                        <td className="oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                          <span className="oa-nowrap-chunk">{formatSignedRiel(df.totalRiel)}</span> /{' '}
                          <span className="oa-nowrap-chunk">{formatSignedUsd(df.totalUsd)}</span>
                        </td>
                      </tr>
                    );
                  })()}
                </tbody>
              </table>
              <div style={{ marginTop: '8px', fontWeight: 700 }}>
                <InlinePaperCell
                  value={pb.leaderNote}
                  display={pb.leaderNote}
                  disabled={isDocLocked}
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
                  value={
                    pb.signatureDate ||
                    (activeYear === '2026'
                      ? 'ខេមវ័ន, ថ្ងៃទី១២ ខែតុលា ឆ្នាំ២០២៦'
                      : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`)
                  }
                  display={
                    pb.signatureDate ||
                    (activeYear === '2026'
                      ? 'ខេមវ័ន, ថ្ងៃទី១២ ខែតុលា ឆ្នាំ២០២៦'
                      : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`)
                  }
                  align="center"
                  disabled={isDocLocked}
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
              <div className="oa-sig-name-shift-right" style={{ marginTop: '40px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
            </div>
          </div>
        </A4SheetScaler>

        <QuickAddDonorModal
          isOpen={addDonorModal?.ceremony === 'pchum_ben'}
          onClose={() => setAddDonorModal(null)}
          contextLabel={activeShiftKey}
          initialName={addDonorModal?.initialName || ''}
          existingDonors={allPbDonors}
          supportQr={false}
          onSubmitDonorBatch={handleSubmitPbDonorBatch}
        />

        {isMobile && editingRow?.kind === 'pb_donor' && (() => {
          const idx = currentShiftDonors.findIndex((it) => it.id === editingRow.id);
          const prevItem = idx > 0 ? currentShiftDonors[idx - 1] : null;
          const nextItem = idx >= 0 && idx < currentShiftDonors.length - 1 ? currentShiftDonors[idx + 1] : null;
          return (
            <MobileBottomSheetEditor
              isOpen
              activeKey={editingRow.id}
              title="កែសប្បុរសជន"
              rowBadge={idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)} • ${activeShiftKey}` : activeShiftKey}
              icon={<Pencil size={15} strokeWidth={2.2} />}
              onClose={cancelEditingRow}
              onSave={() => commitPbRow()}
              onPrev={() => prevItem && startPbDonorEdit(prevItem, editingRow.focusField || 'name')}
              onNext={() => nextItem && startPbDonorEdit(nextItem, editingRow.focusField || 'name')}
              hasPrev={Boolean(prevItem)}
              hasNext={Boolean(nextItem)}
              onDelete={!isDocLocked ? () => handleDeletePbDonor(editingRow.id) : null}
            >
              <MobileSheetTextInput
                label="ឈ្មោះសប្បុរសជន"
                value={editingRow.draft.name}
                placeholder="ឈ្មោះសប្បុរសជន..."
                autoFocus={editingRow.focusField === 'name'}
                onEnter={() => commitPbRow()}
                onChange={(val) => updateRowDraft({ name: val })}
              />
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="ប្រាក់រៀល (៛)"
                  value={editingRow.draft.amountRiel}
                  currency="៛"
                  autoFocus={editingRow.focusField === 'amountRiel'}
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ amountRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="ប្រាក់ដុល្លារ ($)"
                  allowDecimal
                  value={editingRow.draft.amountUsd}
                  currency="$"
                  autoFocus={editingRow.focusField === 'amountUsd'}
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ amountUsd: raw })}
                />
              </div>
              <MobileSheetTextInput
                label="សម្គាល់"
                value={editingRow.draft.note}
                placeholder="សម្គាល់..."
                autoFocus={editingRow.focusField === 'note'}
                onEnter={() => commitPbRow()}
                onChange={(val) => updateRowDraft({ note: val })}
              />
            </MobileBottomSheetEditor>
          );
        })()}

        {isMobile && editingRow?.kind === 'pb_bela' && (() => {
          const rows = pb.belaRows || [];
          const idx = rows.findIndex((it) => it.id === editingRow.id);
          const prevItem = idx > 0 ? rows[idx - 1] : null;
          const nextItem = idx >= 0 && idx < rows.length - 1 ? rows[idx + 1] : null;
          return (
            <MobileBottomSheetEditor
              isOpen
              activeKey={editingRow.id}
              title="កែបញ្ជីបេឡាភ្ជុំបិណ្ឌ"
              rowBadge={idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)}` : ''}
              icon={<Pencil size={15} strokeWidth={2.2} />}
              onClose={cancelEditingRow}
              onSave={() => commitPbRow()}
              onPrev={() => prevItem && startPbBelaEdit(prevItem, editingRow.focusField || 'kasangRiel')}
              onNext={() => nextItem && startPbBelaEdit(nextItem, editingRow.focusField || 'kasangRiel')}
              hasPrev={Boolean(prevItem)}
              hasNext={Boolean(nextItem)}
            >
              <MobileSheetTextInput
                label="ឈ្មោះវេន"
                value={editingRow.draft.shiftLabel}
                onEnter={() => commitPbRow()}
                onChange={(val) => updateRowDraft({ shiftLabel: val })}
              />
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="កសាង (រៀល)"
                  value={editingRow.draft.kasangRiel}
                  currency="៛"
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ kasangRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="កសាង ($)"
                  allowDecimal
                  value={editingRow.draft.kasangUsd}
                  currency="$"
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ kasangUsd: raw })}
                />
              </div>
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="បង្សុកូល (រៀល)"
                  value={editingRow.draft.bangsukolRiel}
                  currency="៛"
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ bangsukolRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="បង្សុកូល ($)"
                  allowDecimal
                  value={editingRow.draft.bangsukolUsd}
                  currency="$"
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ bangsukolUsd: raw })}
                />
              </div>
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="ពូនភ្នំខ្សាច់ (រៀល)"
                  value={editingRow.draft.phnomKhsachRiel}
                  currency="៛"
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ phnomKhsachRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="ពូនភ្នំខ្សាច់ ($)"
                  allowDecimal
                  value={editingRow.draft.phnomKhsachUsd}
                  currency="$"
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ phnomKhsachUsd: raw })}
                />
              </div>
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="វិទ្យុ (រៀល)"
                  value={editingRow.draft.radioRiel}
                  currency="៛"
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ radioRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="បាយបត្តបូរ (រៀល)"
                  value={editingRow.draft.bayBattaboRiel}
                  currency="៛"
                  onEnter={() => commitPbRow()}
                  onChangeRaw={(raw) => updateRowDraft({ bayBattaboRiel: raw })}
                />
              </div>
            </MobileBottomSheetEditor>
          );
        })()}
      </div>
    );
  }

  // ==========================================================================
  // 2. [ ☸️ កឋិនទាន ]
  // ==========================================================================
  if (resolvedSubTab === 'kathin') {
    const kt = ceremonies.kathin;
    const groupsData = kt.groupsData || {};
    const groupKeys = Object.keys(groupsData);
    const activeGroupKey = groupsData[kt.activeGroupKey] ? kt.activeGroupKey : (groupKeys[0] || '');
    const currentGroup = (activeGroupKey && groupsData[activeGroupKey]) || {
      label: activeGroupKey,
      title: '',
      donors: []
    };
    const rawDocMode = kt.docMode || 'summary_all';
    const normalizedDocMode = rawDocMode === 'summary_2025' ? 'summary_all' : rawDocMode;
    const docMode =
      normalizedDocMode === 'donor_list' && !activeGroupKey ? 'summary_all' : normalizedDocMode;

    const currentGroupDonors = currentGroup.donors || [];
    const ktDupDonorIds = findDuplicateDonorIdsInList(currentGroupDonors);

    const allKtDonors = groupKeys.flatMap((gk) =>
      (groupsData[gk]?.donors || []).map((d, dIdx) => ({
        id: d.id,
        rowNumber: dIdx + 1,
        name: d.name || '',
        note: d.note || '',
        amountRiel: Number(d.cashRiel) || 0,
        amountUsd: Number(d.cashUsd) || 0,
        qrRiel: Number(d.qrRiel) || 0,
        qrUsd: Number(d.qrUsd) || 0,
        bucketKey: gk,
        bucketLabel: gk
      }))
    );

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

    const commitKtRow = (rowState = editingRowRef.current) => {
      const target = rowState || editingRowRef.current;
      if (!target || editingRowRef.current !== target) {
        if (!editingRowRef.current) setEditingRowState(null);
        return false;
      }
      editingRowRef.current = null;
      if (isHistoricalLocked) {
        setEditingRowState(null);
        return false;
      }
      const { kind, id, draft } = target;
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
        const cleanName = draft.name.trim();
        const cleanQty = draft.qty.trim();
        if (target.isNew && !cleanName && !cleanQty) {
          setEditingRowState(null);
          return false;
        }
        mutateAppState((d) => {
          if (!Array.isArray(d.ceremonies.kathin.requisites)) {
            d.ceremonies.kathin.requisites = [];
          }
          let req = d.ceremonies.kathin.requisites.find((x) => x.id === id);
          if (!req && target.isNew) {
            req = { id, name: '', qty: '' };
            d.ceremonies.kathin.requisites.push(req);
          }
          if (!req) return;
          req.name = cleanName;
          req.qty = cleanQty;
        });
      }
      setEditingRowState(null);
      return true;
    };
    activeCommitRef.current = commitKtRow;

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
      if (isDocLocked) return;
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
      if (isDocLocked) return;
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

    const handleSubmitKtDonorBatch = (donorsList = []) => {
      if (isHistoricalLocked || !activeGroupKey || !Array.isArray(donorsList) || donorsList.length === 0) return;
      if (editingRow) commitKtRow(editingRow);
      let lastId = '';
      mutateAppState((d) => {
        if (!d.ceremonies.kathin.groupsData?.[activeGroupKey]) return;
        if (!d.ceremonies.kathin.groupsData[activeGroupKey].donors) {
          d.ceremonies.kathin.groupsData[activeGroupKey].donors = [];
        }
        donorsList.forEach((entry, idx) => {
          const newId = `kt-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
          lastId = newId;
          const isQr = entry.channel === 'qr';
          d.ceremonies.kathin.groupsData[activeGroupKey].donors.push({
            id: newId,
            name: String(entry.name || '').trim(),
            cashRiel: isQr ? 0 : Number(entry.amountRiel) || 0,
            cashUsd: isQr ? 0 : Number(entry.amountUsd) || 0,
            qrRiel: isQr ? Number(entry.amountRiel) || 0 : 0,
            qrUsd: isQr ? Number(entry.amountUsd) || 0 : 0,
            note: String(entry.note || '').trim()
          });
        });
        d.ceremonies.kathin.docMode = 'donor_list';
      });
      if (lastId) jumpToDonorRow(lastId);
    };

    const handleDeleteKtDonor = (id) => {
      if (isDocLocked || !activeGroupKey) return;
      if (editingRow?.kind === 'kt_donor' && editingRow.id === id) setEditingRow(null);
      mutateAppState((d) => {
        const list = d.ceremonies.kathin.groupsData?.[activeGroupKey]?.donors;
        if (!Array.isArray(list)) return;
        d.ceremonies.kathin.groupsData[activeGroupKey].donors = list.filter((x) => x.id !== id);
      });
    };

    const handleQuickAddKtReq = () => {
      if (isDocLocked) return;
      if (editingRow) commitKtRow(editingRow);
      const newId = `req-${Date.now()}`;
      if (isMobile) {
        setEditingRow({
          kind: 'kt_req',
          id: newId,
          isNew: true,
          focusField: 'name',
          draft: { name: '', qty: '' }
        });
        return;
      }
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
      if (isDocLocked) return;
      if (editingRow?.kind === 'kt_req' && editingRow.id === id) setEditingRow(null);
      mutateAppState((d) => {
        d.ceremonies.kathin.requisites = (d.ceremonies.kathin.requisites || []).filter(
          (x) => x.id !== id
        );
      });
    };

    const ktOrientation = docMode === 'monk_requisites' ? 'portrait' : 'landscape';
    const KATHIN_SUMMARY_VALUE = '__KATHIN_SUMMARY__';
    const isKtSummaryScope =
      docMode === 'summary_all' || docMode === 'monk_requisites' || docMode === 'year_comparison';
    const totalKtDonorsCount = allKtDonors.length;

    const switchKtDocMode = (targetMode) => {
      if (editingRow) commitKtRow(editingRow);
      mutateAppState((d) => {
        d.ceremonies.kathin.docMode = targetMode;
      });
    };

    const ktRightEdgeTabs = (
      <div className="oa-paper-edge-stack">
        {docMode === 'monk_requisites' ? (
          <>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-back"
              onClick={(e) => {
                e.stopPropagation();
                switchKtDocMode(ktRequisitesReturnMode || 'summary_all');
              }}
              title="ត្រឡប់ទៅបញ្ជីមុន"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
              <span className="oa-edge-btn-label">ត្រឡប់</span>
            </button>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-eom"
              onClick={(e) => {
                e.stopPropagation();
                switchKtDocMode('year_comparison');
              }}
              title="មើលរបាយការណ៍ប្រៀបធៀបកើន/ថយប្រចាំឆ្នាំ"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">📈</span>
              <span className="oa-edge-btn-label">កើន/ថយ</span>
            </button>
          </>
        ) : docMode === 'year_comparison' ? (
          <>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-back"
              onClick={(e) => {
                e.stopPropagation();
                switchKtDocMode('summary_all');
              }}
              title="ត្រឡប់ទៅបញ្ជីសរុបកឋិនទាន"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
              <span className="oa-edge-btn-label">ត្រឡប់</span>
            </button>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-request"
              onClick={(e) => {
                e.stopPropagation();
                setKtRequisitesReturnMode('summary_all');
                switchKtDocMode('monk_requisites');
              }}
              title="បើកបញ្ជីបរិក្ខារព្រះសង្ឃ"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">🧺</span>
              <span className="oa-edge-btn-label">បរិក្ខារព្រះសង្ឃ</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-request"
              onClick={(e) => {
                e.stopPropagation();
                setKtRequisitesReturnMode(docMode);
                switchKtDocMode('monk_requisites');
              }}
              title="បើកបញ្ជីបរិក្ខារព្រះសង្ឃ"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">🧺</span>
              <span className="oa-edge-btn-label">បរិក្ខារព្រះសង្ឃ</span>
            </button>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-eom"
              onClick={(e) => {
                e.stopPropagation();
                switchKtDocMode('year_comparison');
              }}
              title="មើលរបាយការណ៍ប្រៀបធៀបកើន/ថយប្រចាំឆ្នាំ"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">📈</span>
              <span className="oa-edge-btn-label">កើន/ថយ</span>
            </button>
          </>
        )}
      </div>
    );

    const openCreateKtGroupModal = () => {
      if (isHistoricalLocked) return;
      if (editingRow) commitKtRow(editingRow);
      setKtGroupNameDraft('');
      setKtGroupError('');
      setShowAddKtGroupModal(true);
    };

    // Mobile Smart Center Button: Add row in Monk Requisites, create first group if none exist, or Scan donors
    mobileCenterHandlerRef.current = () => {
      if (isHistoricalLocked) return;
      if (docMode === 'monk_requisites') {
        handleQuickAddKtReq();
        return;
      }
      if (!activeGroupKey) {
        openCreateKtGroupModal();
        return;
      }
      if (editingRow) commitKtRow(editingRow);
      if (docMode !== 'donor_list') {
        switchKtDocMode('donor_list');
      }
      setAddDonorModal({ ceremony: 'kathin', initialName: '' });
    };

    const ktLeftEdgeTabs =
      isMobile || isHistoricalLocked || docMode === 'summary_all' || docMode === 'year_comparison' ? null : (
        <div className="oa-paper-edge-stack">
          {docMode === 'donor_list' ? (
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-add-row"
              onClick={(e) => {
                e.stopPropagation();
                if (editingRow) commitKtRow(editingRow);
                setAddDonorModal({ ceremony: 'kathin', initialName: '' });
              }}
              title={`បញ្ចូលសប្បុរសជនថ្មី (${activeGroupKey})`}
            >
              <span className="oa-edge-btn-plus" aria-hidden="true">+</span>
              <span className="oa-edge-btn-label">សប្បុរសជន</span>
            </button>
          ) : (
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-add-row"
              onClick={(e) => {
                e.stopPropagation();
                handleQuickAddKtReq();
              }}
              title="បន្ថែមក្រឡោងបរិក្ខារថ្មី"
            >
              <span className="oa-edge-btn-plus" aria-hidden="true">+</span>
              <span className="oa-edge-btn-label">បន្ថែមក្រឡោង</span>
            </button>
          )}
        </div>
      );

    const ktTopSearchBar = (
      <CeremonyDonorSearchBar
        query={searchQuery}
        onQueryChange={setSearchQuery}
        allDonors={allKtDonors}
        activeBucketKey={activeGroupKey}
        bucketIcon="☸️"
        bucketUnitLabel="ក្រុម"
        totalBucketsCount={groupKeys.length}
        placeholder={
          isMobile
            ? 'ស្វែងរកឈ្មោះសប្បុរសជនកឋិន...'
            : 'ស្វែងរកឈ្មោះសប្បុរសជនកឋិនគ្រប់ក្រុម (ស្គាល់សំឡេង ភ/ផ/ព/ប, ន/ណ, ល/ឡ...)'
        }
        onSelectResult={(item) => {
          if (editingRow) commitKtRow(editingRow);
          mutateAppState((d) => {
            d.ceremonies.kathin.activeGroupKey = item.bucketKey;
            d.ceremonies.kathin.docMode = 'donor_list';
          });
          jumpToDonorRow(item.id);
        }}
        canQuickAdd={!isHistoricalLocked}
        onQuickAddFromSearch={(typedName) => {
          if (!activeGroupKey) {
            openCreateKtGroupModal();
            return;
          }
          if (editingRow) commitKtRow(editingRow);
          setAddDonorModal({ ceremony: 'kathin', initialName: typedName });
        }}
      />
    );

    const handleCreateKtGroup = (e) => {
      if (e) e.preventDefault();
      if (isHistoricalLocked) return;
      const cleanName = ktGroupNameDraft.trim();
      if (!cleanName) {
        setKtGroupError('សូមសរសេរឈ្មោះកន្លែងទទួល ឬក្រុមជាមុនសិន។');
        return;
      }
      const normalized = cleanName.toLowerCase();
      const exists = groupKeys.some((k) => String(k || '').trim().toLowerCase() === normalized);
      if (exists) {
        setKtGroupError('ឈ្មោះនេះមានរួចហើយ — សូមវាយឈ្មោះផ្សេង។');
        return;
      }
      if (editingRow) commitKtRow(editingRow);
      mutateAppState((d) => {
        if (!d.ceremonies.kathin.groupsData) d.ceremonies.kathin.groupsData = {};
        d.ceremonies.kathin.groupsData[cleanName] = {
          label: cleanName,
          title: `នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ឆ្នាំ${activeYearKh} (${cleanName})`,
          donors: [],
          isCustomGroup: true
        };
        if (!Array.isArray(d.ceremonies.kathin.summary2026)) {
          d.ceremonies.kathin.summary2026 = [];
        }
        const alreadyInSummary = d.ceremonies.kathin.summary2026.some(
          (row) => String(row?.title || '').trim().toLowerCase() === normalized
        );
        if (!alreadyInSummary) {
          d.ceremonies.kathin.summary2026.push({
            id: `kt-sum-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            title: cleanName,
            cashRiel: 0,
            cashUsd: 0,
            qrRiel: 0,
            qrUsd: 0,
            totalRiel: 0,
            totalUsd: 0,
            linkedGroupKey: cleanName
          });
        }
        d.ceremonies.kathin.activeGroupKey = cleanName;
        d.ceremonies.kathin.docMode = 'donor_list';
      });
      setKtGroupNameDraft('');
      setKtGroupError('');
      setShowAddKtGroupModal(false);
    };

    // Rule: Old historical Kathin groups (2024-2026 built-in) CANNOT be deleted.
    // Newly created groups (`isCustomGroup`) or new-year groups (2027+) CAN be deleted by Admin/Owner ONLY.
    const isKathinGroupDeletable = (groupKey) => {
      if (!isAdminOrOwner || isHistoricalLocked) return false;
      const grp = groupsData[groupKey];
      if (!grp) return false;
      if (Number(activeYear) < 2027 && !grp.isCustomGroup) return false;
      return Boolean(grp.isCustomGroup) || Number(activeYear) >= 2027;
    };

    const handleDeleteKtGroup = (groupKey) => {
      if (!isKathinGroupDeletable(groupKey)) return;
      if (editingRow) commitKtRow(editingRow);
      setEditingRow(null);
      mutateAppState((d) => {
        const ktDraft = d.ceremonies?.kathin;
        if (!ktDraft?.groupsData || !ktDraft.groupsData[groupKey]) return;
        delete ktDraft.groupsData[groupKey];

        if (Array.isArray(ktDraft.summary2026)) {
          const normKey = String(groupKey || '').trim().toLowerCase();
          ktDraft.summary2026 = ktDraft.summary2026.filter(
            (row) =>
              row?.linkedGroupKey !== groupKey &&
              !(
                String(row?.title || '').trim().toLowerCase() === normKey &&
                (Number(row?.cashRiel) || 0) === 0 &&
                (Number(row?.cashUsd) || 0) === 0 &&
                (Number(row?.qrRiel) || 0) === 0 &&
                (Number(row?.qrUsd) || 0) === 0
              )
          );
        }

        const remainingKeys = Object.keys(ktDraft.groupsData);
        if (ktDraft.activeGroupKey === groupKey || !ktDraft.groupsData[ktDraft.activeGroupKey]) {
          ktDraft.activeGroupKey = remainingKeys[0] || '';
        }
        if (remainingKeys.length === 0 && ktDraft.docMode === 'donor_list') {
          ktDraft.docMode = 'summary_all';
        }
      });
    };

    const ktHeaderControls = (
      <div className="oa-paper-toolbar-controls">
        {ceremonySwitcherEl}
        <RoyalPopoverSelect
          variant="toolbar"
          tone="emerald"
          columns={1}
          menuWidth={350}
          value={isKtSummaryScope ? KATHIN_SUMMARY_VALUE : activeGroupKey}
          triggerIcon={isKtSummaryScope ? '📊' : '☸️'}
          triggerLabel={
            isKtSummaryScope
              ? 'បញ្ជីសរុប (QR)'
              : `${activeGroupKey} (${toKhmerDigits(
                  (groupsData[activeGroupKey]?.donors || []).length
                )})`
          }
          triggerTitle="ជ្រើសបញ្ជីសរុប ឬក្រុមសប្បុរសជនកឋិនទាន"
          featuredOption={{
            value: KATHIN_SUMMARY_VALUE,
            icon: '📊',
            label: 'បញ្ជីសរុប (QR)',
            badge:
              totalKtDonorsCount > 0
                ? `${toKhmerDigits(totalKtDonorsCount)} នាក់`
                : groupKeys.length > 0
                  ? `${toKhmerDigits(groupKeys.length)} ក្រុម`
                  : ''
          }}
          sectionLabel="ជ្រើសកន្លែងទទួល / ក្រុម — បញ្ជីពុទ្ធបរិស័ទ"
          options={groupKeys.map((k) => {
            const cnt = (groupsData[k]?.donors || []).length;
            const canDelete = isKathinGroupDeletable(k);
            return {
              value: k,
              label: k,
              hasData: cnt > 0,
              badge: cnt > 0 ? `${toKhmerDigits(cnt)} នាក់` : '',
              canDelete,
              deleteTitle: `លុបក្រុម «${k}»`,
              deleteConfirmText:
                cnt > 0 ? `លុប «${k}» (${toKhmerDigits(cnt)} នាក់)?` : `លុប «${k}» ?`,
              onDelete: canDelete ? handleDeleteKtGroup : undefined
            };
          })}
          footerAction={
            !isHistoricalLocked
              ? {
                  icon: '+',
                  label: 'បន្ថែមថ្មី',
                  onClick: openCreateKtGroupModal
                }
              : null
          }
          onChange={(nextVal) => {
            if (editingRow) commitKtRow(editingRow);
            mutateAppState((d) => {
              if (nextVal === KATHIN_SUMMARY_VALUE) {
                d.ceremonies.kathin.docMode = 'summary_all';
              } else {
                d.ceremonies.kathin.activeGroupKey = nextVal;
                d.ceremonies.kathin.docMode = 'donor_list';
              }
            });
          }}
        />
      </div>
    );

    const ktCompCatalog = buildKathinYearlyComparisonCatalog(yearsArchive, kt, activeYear);
    const [ktCompYearA, ktCompYearB] = resolveComparisonPair('kathin', ktCompCatalog.years);
    const ktCompYearAKh = toKhmerDigits(ktCompYearA);
    const ktCompYearBKh = toKhmerDigits(ktCompYearB);
    const ktCompRows = buildKathinComparisonRows(
      ktCompCatalog.byYear[ktCompYearA],
      ktCompCatalog.byYear[ktCompYearB],
      ktCompYearA,
      ktCompYearB
    );
    const ktComparisonBar = (
      <YearComparisonBar
        availableYears={ktCompCatalog.years}
        yearA={ktCompYearA}
        yearB={ktCompYearB}
        activeYear={activeYear}
        onSelectPair={(a, b) => setComparisonPair('kathin', a, b)}
      />
    );

    const ktExportTitle =
      docMode === 'summary_all'
        ? `បញ្ជីសរុបបច្ច័យបុណ្យកឋិនទានសាមគ្គី ឆ្នាំ${activeYearKh}`
        : docMode === 'monk_requisites'
          ? `របាយការណ៍ប្រាក់ចំណូលសរុប និងបរិក្ខារព្រះសង្ឃ បុណ្យកឋិនទាន ឆ្នាំ${activeYearKh}`
          : docMode === 'year_comparison'
            ? `របាយការណ៍ប្រៀបធៀបប្រាក់ចំណូលបុណ្យកឋិនទានសាមគ្គី (${ktCompYearAKh}-${ktCompYearBKh})`
            : currentGroup.title?.trim() ||
              `បញ្ជីសប្បុរសជនបុណ្យកឋិនទាន ${activeGroupKey} ឆ្នាំ${activeYearKh}`;

    const ktMobileSubModeBar = !isMobile ? null : (
      <div className="oa-m-seg-control" role="tablist" aria-label="ប្ដូរទម្រង់បុណ្យកឋិនទាន">
        <button
          type="button"
          role="tab"
          aria-selected={docMode === 'summary_all' || docMode === 'donor_list'}
          className={`oa-m-seg-btn ${docMode === 'summary_all' || docMode === 'donor_list' ? 'oa-is-active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            if (docMode === 'monk_requisites' || docMode === 'year_comparison') {
              switchKtDocMode(ktRequisitesReturnMode || 'summary_all');
            }
          }}
        >
          <ClipboardList size={14} strokeWidth={2.2} />
          <span>បញ្ជីកឋិន</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={docMode === 'monk_requisites'}
          className={`oa-m-seg-btn ${docMode === 'monk_requisites' ? 'oa-is-active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            if (docMode !== 'monk_requisites') {
              if (docMode !== 'year_comparison') setKtRequisitesReturnMode(docMode);
              switchKtDocMode('monk_requisites');
            }
          }}
        >
          <Package size={14} strokeWidth={2.2} />
          <span>បរិក្ខារ</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={docMode === 'year_comparison'}
          className={`oa-m-seg-btn ${docMode === 'year_comparison' ? 'oa-is-active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            if (docMode !== 'year_comparison') {
              if (docMode !== 'monk_requisites') setKtRequisitesReturnMode(docMode);
              switchKtDocMode('year_comparison');
            }
          }}
        >
          <TrendingUp size={14} strokeWidth={2.2} />
          <span>កើន/ថយ</span>
        </button>
      </div>
    );

    return (
      <div
        className="oa-split-layout oa-paper-only"
        onClick={() => {
          if (!isMobile && editingRow) commitKtRow(editingRow);
        }}
      >
        <A4SheetScaler
          title={ktExportTitle}
          pdfFileName={`${ktExportTitle}.pdf`}
          orientation={ktOrientation}
          headerControls={ktHeaderControls}
          paperTopBar={docMode === 'year_comparison' ? ktComparisonBar : ktTopSearchBar}
          paperLeftControl={ktLeftEdgeTabs}
          paperLeftVariant="tabs"
          paperSideControl={ktRightEdgeTabs}
          mobileSubModeBar={ktMobileSubModeBar}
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

              <table className="oa-cer-table">
                <thead>
                  <tr>
                    <th rowSpan={2} style={{ width: '44px' }}>
                      ល.រ
                    </th>
                    <th rowSpan={2}>គោត្តនាម-នាម / ផ្នែកទទួលបច្ច័យ</th>
                    <th colSpan={2} className="oa-col-inc-head">ចំនួនបច្ច័យ (សាច់ប្រាក់)</th>
                    <th colSpan={2} className="oa-col-inc-head">តាមរយៈ QR</th>
                    <th colSpan={2} className="oa-col-bal-head">សរុប</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head" style={{ width: '118px' }}>រៀល</th>
                    <th className="oa-col-inc-head" style={{ width: '78px' }}>ដុល្លា</th>
                    <th className="oa-col-inc-head" style={{ width: '115px' }}>រៀល</th>
                    <th className="oa-col-inc-head" style={{ width: '78px' }}>ដុល្លា</th>
                    <th className="oa-col-bal-head" style={{ width: '122px' }}>រៀល</th>
                    <th className="oa-col-bal-head" style={{ width: '82px' }}>ដុល្លា</th>
                  </tr>
                </thead>
                <tbody>
                  {(kt.summary2026 || []).length === 0 && (
                    <tr
                      className="oa-no-print"
                      style={{ cursor: isHistoricalLocked ? 'default' : 'pointer' }}
                      onClick={() => {
                        if (!isHistoricalLocked) openCreateKtGroupModal();
                      }}
                    >
                      <td
                        colSpan={8}
                        style={{
                          textAlign: 'center',
                          color: '#64748b',
                          padding: '18px 12px',
                          fontStyle: 'italic'
                        }}
                      >
                        មិនទាន់មានកន្លែងទទួល / ក្រុមនៅឡើយទេ — ចុច «+ បន្ថែមថ្មី» ក្នុងបញ្ជីខាងលើ ដើម្បីបង្កើតក្រុមថ្មី
                      </td>
                    </tr>
                  )}
                  {(kt.summary2026 || []).map((row, idx) => {
                    const isEditing =
                      !isMobile && editingRow?.kind === 'kt_summary' && editingRow.id === row.id;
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

                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'kt_summary' && editingRow.id === row.id;
                    return (
                      <tr
                        key={row.id}
                        className={`oa-editable-data-row ${isMobileSelected ? 'oa-m-row-selected' : ''}`.trim()}
                      >
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'title'))}
                        >
                          {row.title}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'cashRiel'))}
                        >
                          {formatRiel(row.cashRiel)}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'cashUsd'))}
                        >
                          {formatUsd(row.cashUsd)}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'qrRiel'))}
                        >
                          {formatRiel(row.qrRiel)}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtSummaryEdit(row, 'qrUsd'))}
                        >
                          {formatUsd(row.qrUsd)}
                        </td>
                        <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(liveTotR)}</td>
                        <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(liveTotU)}</td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                      សរុបរួមបុណ្យកឋិនទាន ឆ្នាំ{activeYearKh}
                    </td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(summaryTotals.cashRiel)}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(summaryTotals.cashUsd)}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(summaryTotals.qrRiel)}</td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(summaryTotals.qrUsd)}</td>
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(summaryTotals.totalRiel)}</td>
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(summaryTotals.totalUsd)}</td>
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
                      value={
                        kt.signatureDate ||
                        (activeYear === '2026'
                          ? 'ខេមវ័ន, ថ្ងៃទី១៦ វិច្ឆិកា ២០២៦'
                          : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`)
                      }
                      display={
                        kt.signatureDate ||
                        (activeYear === '2026'
                          ? 'ខេមវ័ន, ថ្ងៃទី១៦ វិច្ឆិកា ២០២៦'
                          : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`)
                      }
                      align="center"
                      disabled={isDocLocked}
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
                {currentGroup.title || activeGroupKey}
              </h1>

              <table className="oa-cer-table">
                <thead>
                  <tr>
                    <th rowSpan={2} style={{ width: '44px' }}>
                      ល.រ
                    </th>
                    <th rowSpan={2}>គោត្តនាម-នាម</th>
                    <th colSpan={2} className="oa-col-inc-head">ចំនួនបច្ច័យ</th>
                    <th colSpan={2} className="oa-col-inc-head">តាមរយៈ QR</th>
                    <th rowSpan={2} style={{ width: '145px' }}>
                      ផ្សេងៗ
                    </th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head" style={{ width: '122px' }}>រៀល</th>
                    <th className="oa-col-inc-head" style={{ width: '82px' }}>ដុល្លា</th>
                    <th className="oa-col-inc-head" style={{ width: '115px' }}>រៀល</th>
                    <th className="oa-col-inc-head" style={{ width: '80px' }}>ដុល្លា</th>
                  </tr>
                </thead>
                <tbody>
                  {currentGroupDonors.map((d, idx) => {
                    const isEditing =
                      !isMobile && editingRow?.kind === 'kt_donor' && editingRow.id === d.id;
                    const isHighlighted = highlightedDonorId === d.id;
                    if (isEditing) {
                      return (
                        <tr
                          key={d.id}
                          data-donor-row-id={d.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>
                            {toKhmerDigits(idx + 1)}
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
                            {renderRowSaveCancel(
                              () => commitKtRow(),
                              () => handleDeleteKtDonor(d.id)
                            )}
                          </td>
                        </tr>
                      );
                    }

                    const isRowDup = ktDupDonorIds.has(d.id);
                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'kt_donor' && editingRow.id === d.id;
                    return (
                      <tr
                        key={d.id}
                        data-donor-row-id={d.id}
                        className={`oa-editable-data-row ${isHighlighted ? 'oa-donor-jump-highlight' : ''} ${
                          isRowDup ? 'oa-donor-dup-row' : ''
                        } ${isMobileSelected ? 'oa-m-row-selected' : ''}`}
                      >
                        <td style={{ textAlign: 'center' }}>
                          {toKhmerDigits(idx + 1)}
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
                          {isRowDup && (
                            <span className="oa-dup-row-badge oa-no-print" title="ឈ្មោះ និងទឹកប្រាក់ជាន់គ្នាក្នុងតារាងនេះ">
                              🔴 ជាន់គ្នា
                            </span>
                          )}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'cashRiel'))}
                        >
                          {d.cashRiel ? formatRiel(d.cashRiel) : ''}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'cashUsd'))}
                        >
                          {d.cashUsd ? formatUsd(d.cashUsd) : ''}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKtDonorEdit(d, 'qrRiel'))}
                        >
                          {d.qrRiel ? formatRiel(d.qrRiel) : ''}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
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
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRiel(groupTotals.cashRiel)}
                    </td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatUsd(groupTotals.cashUsd)}
                    </td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatRiel(groupTotals.qrRiel)}
                    </td>
                    <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatUsd(groupTotals.qrUsd)}
                    </td>
                    <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700, fontSize: '11.5px' }}>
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
                {activeYear === '2025'
                  ? '១. ចំណូលគ្រប់ផ្នែក (ថ្ងៃទី០១-០២ ខែវិច្ឆិកា ឆ្នាំ២០២៥)'
                  : `១. ចំណូលគ្រប់ផ្នែក (ឆ្នាំ${activeYearKh})`}
              </div>
              <table className="oa-cer-table oa-cer-dense">
                <thead>
                  <tr>
                    <th>ផ្នែកបច្ច័យ</th>
                    <th className="oa-col-inc-head">ថ្ងៃទី០១</th>
                    <th className="oa-col-inc-head">ថ្ងៃទី០២</th>
                    <th className="oa-col-bal-head">សរុបតាមផ្នែក</th>
                  </tr>
                </thead>
                <tbody>
                  {(kt.summary2025Sections || []).map((s, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 700 }}>{s.section}</td>
                      <td className="oa-col-inc" style={{ textAlign: 'right' }}>
                        <span className="oa-nowrap-chunk">{formatRiel(s.day1Riel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(s.day1Usd)}</span>
                      </td>
                      <td className="oa-col-inc" style={{ textAlign: 'right' }}>
                        <span className="oa-nowrap-chunk">{formatRiel(s.day2Riel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(s.day2Usd)}</span>
                      </td>
                      <td className="oa-col-bal" style={{ textAlign: 'right', fontWeight: 700 }}>
                        <span className="oa-nowrap-chunk">{formatRiel(s.totalRiel)}</span> /{' '}
                        <span className="oa-nowrap-chunk">{formatUsd(s.totalUsd)}</span>
                      </td>
                    </tr>
                  ))}
                  {(() => {
                    const secTotals = (kt.summary2025Sections || []).reduce(
                      (acc, s) => {
                        acc.r += Number(s.totalRiel) || 0;
                        acc.u = Number((acc.u + (Number(s.totalUsd) || 0)).toFixed(2));
                        return acc;
                      },
                      { r: 0, u: 0 }
                    );
                    return (
                      <tr>
                        <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700 }}>
                          សរុបគ្រប់ផ្នែកទាំង {toKhmerDigits((kt.summary2025Sections || []).length || 3)}
                        </td>
                        <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {formatRiel(secTotals.r)} និង {formatUsd(secTotals.u)}
                        </td>
                      </tr>
                    );
                  })()}
                </tbody>
              </table>

              <p style={{ fontWeight: 700, marginTop: '10px' }}>
                <InlinePaperCell
                  value={kt.leaderNote}
                  display={kt.leaderNote}
                  disabled={isDocLocked}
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
              <table className="oa-cer-table">
                <thead>
                  <tr>
                    <th style={{ width: '56px' }}>ល.រ</th>
                    <th>បរិយាយ</th>
                    <th style={{ width: '150px' }}>ចំនួន</th>
                  </tr>
                </thead>
                <tbody>
                  {(kt.requisites || []).map((req, idx) => {
                    const isEditing =
                      !isMobile && editingRow?.kind === 'kt_req' && editingRow.id === req.id;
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
                            {renderRowSaveCancel(
                              () => commitKtRow(),
                              () => handleDeleteKtReq(req.id)
                            )}
                          </td>
                        </tr>
                      );
                    }

                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'kt_req' && editingRow.id === req.id;
                    return (
                      <tr
                        key={req.id}
                        className={`oa-editable-data-row ${isMobileSelected ? 'oa-m-row-selected' : ''}`.trim()}
                      >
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

          {docMode === 'year_comparison' && (
            <>
              <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                របាយការណ៍ប្រៀបធៀប ស្ដីពី ប្រាក់ចំណូលបុណ្យកឋិនទានសាមគ្គី ({ktCompYearAKh}–{ktCompYearBKh})
              </h1>

              <table className="oa-cer-table oa-cer-dense">
                <thead>
                  <tr>
                    <th rowSpan={2}>ឆ្នាំ</th>
                    <th colSpan={2} className="oa-col-inc-head">កសាង / សង្កត់ត្រៃ</th>
                    <th colSpan={2} className="oa-col-inc-head">ប្រគេនព្រះសង្ឃ</th>
                    <th colSpan={2} className="oa-col-inc-head">ចង្ហាន់ / ផ្សេងៗ</th>
                    <th colSpan={2} className="oa-col-bal-head">សរុបប្រចាំឆ្នាំ</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លារ</th>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លារ</th>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លារ</th>
                    <th className="oa-col-bal-head">រៀល</th>
                    <th className="oa-col-bal-head">ដុល្លារ</th>
                  </tr>
                </thead>
                <tbody>
                  {ktCompRows.map((r, i) => (
                    <tr key={`${r.year}-${i}`}>
                      <td className="oa-cer-date" style={{ textAlign: 'center', fontWeight: 700 }}>
                        {r.year}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatRiel(r.kasangRiel)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatUsd(r.kasangUsd)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatRiel(r.monkRiel)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatUsd(r.monkUsd)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatRiel(r.otherRiel)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatUsd(r.otherUsd)}
                      </td>
                      <td
                        className="oa-cer-num oa-col-bal-total"
                        style={{ textAlign: 'right', fontWeight: 700 }}
                      >
                        {formatRiel(r.totalRiel)}
                      </td>
                      <td
                        className="oa-cer-num oa-col-bal-total"
                        style={{ textAlign: 'right', fontWeight: 700 }}
                      >
                        {formatUsd(r.totalUsd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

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
                  <div>វត្តខេមវ័ន, ថ្ងៃទី...... ខែវិច្ឆិកា ឆ្នាំ{activeYearKh}</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                    អ្នកធ្វើរបាយការណ៍
                  </div>
                  <div className="oa-sig-name-shift-right" style={{ marginTop: '40px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
                </div>
              </div>
            </>
          )}
        </A4SheetScaler>

        <QuickAddDonorModal
          isOpen={addDonorModal?.ceremony === 'kathin'}
          onClose={() => setAddDonorModal(null)}
          contextLabel={activeGroupKey}
          initialName={addDonorModal?.initialName || ''}
          existingDonors={allKtDonors}
          supportQr={true}
          onSubmitDonorBatch={handleSubmitKtDonorBatch}
        />

        {isMobile && editingRow?.kind === 'kt_donor' && (() => {
          const idx = currentGroupDonors.findIndex((it) => it.id === editingRow.id);
          const prevItem = idx > 0 ? currentGroupDonors[idx - 1] : null;
          const nextItem = idx >= 0 && idx < currentGroupDonors.length - 1 ? currentGroupDonors[idx + 1] : null;
          return (
            <MobileBottomSheetEditor
              isOpen
              activeKey={editingRow.id}
              title="កែសប្បុរសជនកឋិន"
              rowBadge={idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)}` : ''}
              icon={<Pencil size={15} strokeWidth={2.2} />}
              onClose={cancelEditingRow}
              onSave={() => commitKtRow()}
              onPrev={() => prevItem && startKtDonorEdit(prevItem, editingRow.focusField || 'name')}
              onNext={() => nextItem && startKtDonorEdit(nextItem, editingRow.focusField || 'name')}
              hasPrev={Boolean(prevItem)}
              hasNext={Boolean(nextItem)}
              onDelete={!isDocLocked ? () => handleDeleteKtDonor(editingRow.id) : null}
            >
              <MobileSheetTextInput
                label="ឈ្មោះសប្បុរសជន"
                value={editingRow.draft.name}
                placeholder="ឈ្មោះសប្បុរសជន..."
                autoFocus={editingRow.focusField === 'name'}
                onEnter={() => commitKtRow()}
                onChange={(val) => updateRowDraft({ name: val })}
              />
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="សាច់ប្រាក់ (រៀល)"
                  value={editingRow.draft.cashRiel}
                  currency="៛"
                  autoFocus={editingRow.focusField === 'cashRiel'}
                  onEnter={() => commitKtRow()}
                  onChangeRaw={(raw) => updateRowDraft({ cashRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="សាច់ប្រាក់ ($)"
                  allowDecimal
                  value={editingRow.draft.cashUsd}
                  currency="$"
                  autoFocus={editingRow.focusField === 'cashUsd'}
                  onEnter={() => commitKtRow()}
                  onChangeRaw={(raw) => updateRowDraft({ cashUsd: raw })}
                />
              </div>
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="តាម QR (រៀល)"
                  value={editingRow.draft.qrRiel}
                  currency="៛"
                  autoFocus={editingRow.focusField === 'qrRiel'}
                  onEnter={() => commitKtRow()}
                  onChangeRaw={(raw) => updateRowDraft({ qrRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="តាម QR ($)"
                  allowDecimal
                  value={editingRow.draft.qrUsd}
                  currency="$"
                  autoFocus={editingRow.focusField === 'qrUsd'}
                  onEnter={() => commitKtRow()}
                  onChangeRaw={(raw) => updateRowDraft({ qrUsd: raw })}
                />
              </div>
              <MobileSheetTextInput
                label="ផ្សេងៗ (សម្គាល់)"
                value={editingRow.draft.note}
                placeholder="ផ្សេងៗ..."
                autoFocus={editingRow.focusField === 'note'}
                onEnter={() => commitKtRow()}
                onChange={(val) => updateRowDraft({ note: val })}
              />
            </MobileBottomSheetEditor>
          );
        })()}

        {isMobile && editingRow?.kind === 'kt_summary' && (() => {
          const rows = kt.summary2026 || [];
          const idx = rows.findIndex((it) => it.id === editingRow.id);
          const prevItem = idx > 0 ? rows[idx - 1] : null;
          const nextItem = idx >= 0 && idx < rows.length - 1 ? rows[idx + 1] : null;
          return (
            <MobileBottomSheetEditor
              isOpen
              activeKey={editingRow.id}
              title="កែបញ្ជីសរុបកឋិន"
              rowBadge={idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)}` : ''}
              icon={<Pencil size={15} strokeWidth={2.2} />}
              onClose={cancelEditingRow}
              onSave={() => commitKtRow()}
              onPrev={() => prevItem && startKtSummaryEdit(prevItem, editingRow.focusField || 'title')}
              onNext={() => nextItem && startKtSummaryEdit(nextItem, editingRow.focusField || 'title')}
              hasPrev={Boolean(prevItem)}
              hasNext={Boolean(nextItem)}
            >
              <MobileSheetTextInput
                label="ឈ្មោះក្រុម / កន្លែងទទួល"
                value={editingRow.draft.title}
                autoFocus={editingRow.focusField === 'title'}
                onEnter={() => commitKtRow()}
                onChange={(val) => updateRowDraft({ title: val })}
              />
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="សាច់ប្រាក់ (រៀល)"
                  value={editingRow.draft.cashRiel}
                  currency="៛"
                  onEnter={() => commitKtRow()}
                  onChangeRaw={(raw) => updateRowDraft({ cashRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="សាច់ប្រាក់ ($)"
                  allowDecimal
                  value={editingRow.draft.cashUsd}
                  currency="$"
                  onEnter={() => commitKtRow()}
                  onChangeRaw={(raw) => updateRowDraft({ cashUsd: raw })}
                />
              </div>
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="តាម QR (រៀល)"
                  value={editingRow.draft.qrRiel}
                  currency="៛"
                  onEnter={() => commitKtRow()}
                  onChangeRaw={(raw) => updateRowDraft({ qrRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="តាម QR ($)"
                  allowDecimal
                  value={editingRow.draft.qrUsd}
                  currency="$"
                  onEnter={() => commitKtRow()}
                  onChangeRaw={(raw) => updateRowDraft({ qrUsd: raw })}
                />
              </div>
            </MobileBottomSheetEditor>
          );
        })()}

        {isMobile && editingRow?.kind === 'kt_req' && (() => {
          const rows = kt.requisites || [];
          const idx = rows.findIndex((it) => it.id === editingRow.id);
          const prevItem = !editingRow.isNew && idx > 0 ? rows[idx - 1] : null;
          const nextItem = !editingRow.isNew && idx >= 0 && idx < rows.length - 1 ? rows[idx + 1] : null;
          return (
            <MobileBottomSheetEditor
              isOpen
              activeKey={editingRow.id}
              title={editingRow.isNew ? 'បន្ថែមបរិក្ខារព្រះសង្ឃ' : 'កែបរិក្ខារព្រះសង្ឃ'}
              rowBadge={editingRow.isNew ? 'ជួរថ្មី' : idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)}` : ''}
              icon={
                editingRow.isNew ? (
                  <PlusCircle size={16} strokeWidth={2.2} />
                ) : (
                  <Pencil size={15} strokeWidth={2.2} />
                )
              }
              onClose={cancelEditingRow}
              onSave={() => commitKtRow()}
              onPrev={
                !editingRow.isNew
                  ? () => prevItem && startKtReqEdit(prevItem, editingRow.focusField || 'name')
                  : null
              }
              onNext={
                !editingRow.isNew
                  ? () => nextItem && startKtReqEdit(nextItem, editingRow.focusField || 'name')
                  : null
              }
              hasPrev={Boolean(prevItem)}
              hasNext={Boolean(nextItem)}
              onSaveAndContinue={
                editingRow.isNew
                  ? () => {
                      commitKtRow();
                      setTimeout(() => handleQuickAddKtReq(), 0);
                    }
                  : null
              }
              onDelete={!editingRow.isNew ? () => handleDeleteKtReq(editingRow.id) : null}
            >
              <MobileSheetTextInput
                label="ឈ្មោះបរិក្ខារ"
                value={editingRow.draft.name}
                placeholder="ឧ. ត្រៃចីវរ, បាត្រ, ឆ័ត្រ..."
                autoFocus={editingRow.isNew || editingRow.focusField === 'name'}
                onEnter={() => commitKtRow()}
                onChange={(val) => updateRowDraft({ name: val })}
              />
              <MobileSheetTextInput
                label="ចំនួន"
                value={editingRow.draft.qty}
                placeholder="ឧ. ១០ ត្រៃ"
                autoFocus={!editingRow.isNew && editingRow.focusField === 'qty'}
                onEnter={() => commitKtRow()}
                onChange={(val) => updateRowDraft({ qty: val })}
              />
            </MobileBottomSheetEditor>
          );
        })()}

        {showAddKtGroupModal &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className="oa-cermodal-backdrop oa-no-print"
              onClick={() => setShowAddKtGroupModal(false)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="oa-kt-add-group-title"
            >
              <div
                className="oa-cermodal-card"
                style={{ maxWidth: '430px' }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="oa-cermodal-accent" aria-hidden="true" />
                <div className="oa-cermodal-header">
                  <div className="oa-cermodal-title-wrap">
                    <span className="oa-cermodal-icon-badge" aria-hidden="true">
                      ☸️
                    </span>
                    <div>
                      <h2 id="oa-kt-add-group-title" className="oa-cermodal-title">
                        បន្ថែមថ្មី — កន្លែងទទួល / ក្រុម
                      </h2>
                      <p className="oa-cermodal-subtitle">
                        បុណ្យកឋិនទាន • ឆ្នាំ {activeYearKh}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="oa-cermodal-close-btn"
                    onClick={() => setShowAddKtGroupModal(false)}
                    aria-label="បិទ"
                  >
                    ✕
                  </button>
                </div>

                <form className="oa-cermodal-body" onSubmit={handleCreateKtGroup}>
                  <div className="oa-cermodal-field">
                    <label htmlFor="oa-kt-group-name-input" className="oa-cermodal-label">
                      សរសេរឈ្មោះកន្លែងទទួល ឬក្រុមថ្មី
                    </label>
                    <input
                      ref={ktGroupInputRef}
                      id="oa-kt-group-name-input"
                      type="text"
                      className="oa-cermodal-input"
                      placeholder={`ឧ. កន្លែងទទួលបច្ច័យ ថ្ងៃទី៣ (${activeYearKh}) ឬ តាមរយៈ...`}
                      value={ktGroupNameDraft}
                      onChange={(e) => {
                        setKtGroupNameDraft(e.target.value);
                        if (ktGroupError) setKtGroupError('');
                      }}
                      maxLength={80}
                    />
                    {ktGroupError && <div className="oa-cermodal-error">{ktGroupError}</div>}
                  </div>

                  <div className="oa-cermodal-footer">
                    <button
                      type="button"
                      className="oa-cermodal-btn-cancel"
                      onClick={() => setShowAddKtGroupModal(false)}
                    >
                      បោះបង់
                    </button>
                    <button type="submit" className="oa-cermodal-btn-submit">
                      + បន្ថែមថ្មី
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.getElementById('ocean-admin-app') || document.body
          )}
      </div>
    );
  }

  // ==========================================================================
  // 3. [ 🌴 ចូលឆ្នាំខ្មែរ ] — Modeled after ភ្ជុំបិណ្ឌ, tailored for 3 Days & 3 Sections
  //    (day_donors [default], bela_summary [3 sections + expense], announcement_card, year_comparison)
  // ==========================================================================
  if (resolvedSubTab === 'khmer_new_year') {
    const kny = ceremonies.khmer_new_year || {};
    const fallbackKny =
      !kny.daysData || !Array.isArray(kny.belaRows)
        ? buildDefaultKnyYearData(activeYear, kny)
        : null;
    const daysData = kny.daysData || fallbackKny.daysData;
    const dayKeys = Object.keys(daysData);
    const activeDayKey = daysData[kny.activeDayKey] ? kny.activeDayKey : dayKeys[0];
    const currentDay = daysData[activeDayKey] || {
      label: activeDayKey,
      subtitle: activeDayKey,
      donors: []
    };
    const belaRows = Array.isArray(kny.belaRows) ? kny.belaRows : fallbackKny.belaRows;
    const rawKnyMode = kny.docMode;
    const docMode =
      rawKnyMode === 'bela_summary' || rawKnyMode === 'bela_all'
        ? 'bela_summary'
        : rawKnyMode === 'announcement_card'
          ? 'announcement_card'
          : rawKnyMode === 'year_comparison' || rawKnyMode === 'comparison_24_25'
            ? 'year_comparison'
            : 'day_donors';

    const dayIndex = Math.max(0, dayKeys.indexOf(activeDayKey));
    const currentBelaRow = belaRows[dayIndex] || {
      dayLabel: activeDayKey,
      date: '',
      kasangRiel: 0,
      kasangUsd: 0,
      bangsukolRiel: 0,
      bangsukolUsd: 0,
      phnomKhsachRiel: 0,
      phnomKhsachUsd: 0
    };

    const currentDayDonors = currentDay.donors || [];
    const knyDupDonorIds = findDuplicateDonorIdsInList(currentDayDonors);
    const allKnyDonors = dayKeys.flatMap((dk) =>
      (daysData[dk]?.donors || []).map((d, dIdx) => ({
        id: d.id,
        rowNumber: dIdx + 1,
        name: d.name || '',
        note: d.note || '',
        amountRiel: Number(d.amountRiel) || 0,
        amountUsd: Number(d.amountUsd) || 0,
        bucketKey: dk,
        bucketLabel: dk
      }))
    );

    const dayTotals = currentDayDonors.reduce(
      (acc, d) => {
        acc.riel += Number(d.amountRiel) || 0;
        acc.usd = Number((acc.usd + (Number(d.amountUsd) || 0)).toFixed(2));
        return acc;
      },
      { riel: 0, usd: 0 }
    );

    const belaTotals = belaRows.reduce(
      (acc, r) => {
        acc.kasangRiel += Number(r.kasangRiel) || 0;
        acc.kasangUsd = Number((acc.kasangUsd + (Number(r.kasangUsd) || 0)).toFixed(2));
        acc.bangsukolRiel += Number(r.bangsukolRiel) || 0;
        acc.bangsukolUsd = Number((acc.bangsukolUsd + (Number(r.bangsukolUsd) || 0)).toFixed(2));
        acc.phnomKhsachRiel += Number(r.phnomKhsachRiel) || 0;
        acc.phnomKhsachUsd = Number(
          (acc.phnomKhsachUsd + (Number(r.phnomKhsachUsd) || 0)).toFixed(2)
        );
        return acc;
      },
      {
        kasangRiel: 0,
        kasangUsd: 0,
        bangsukolRiel: 0,
        bangsukolUsd: 0,
        phnomKhsachRiel: 0,
        phnomKhsachUsd: 0
      }
    );

    const grandBelaRiel =
      belaTotals.kasangRiel + belaTotals.bangsukolRiel + belaTotals.phnomKhsachRiel;
    const grandBelaUsd = Number(
      (belaTotals.kasangUsd + belaTotals.bangsukolUsd + belaTotals.phnomKhsachUsd).toFixed(2)
    );
    const knyExpenseRiel =
      kny.expenseRiel !== undefined
        ? Number(kny.expenseRiel) || 0
        : Number(fallbackKny?.expenseRiel) || 0;
    const knyExpenseUsd =
      kny.expenseUsd !== undefined
        ? Number(kny.expenseUsd) || 0
        : Number(fallbackKny?.expenseUsd) || 0;
    const knyExpenseNote =
      kny.expenseNote || fallbackKny?.expenseNote || `ដកចំណាយក្នុងរដូវបុណ្យចូលឆ្នាំ ${activeYearKh}`;
    const hasKnyExpense = knyExpenseRiel > 0 || knyExpenseUsd > 0;
    const netKnyRiel = grandBelaRiel - knyExpenseRiel;
    const netKnyUsd = Number((grandBelaUsd - knyExpenseUsd).toFixed(2));

    const ensureMutableKny = (draft) => {
      if (!draft.ceremonies.khmer_new_year) draft.ceremonies.khmer_new_year = {};
      const target = draft.ceremonies.khmer_new_year;
      if (!target.daysData || !Array.isArray(target.belaRows)) {
        const init = buildDefaultKnyYearData(activeYear, target);
        if (!target.daysData) target.daysData = init.daysData;
        if (!Array.isArray(target.belaRows)) target.belaRows = init.belaRows;
        if (!target.activeDayKey) target.activeDayKey = init.activeDayKey;
        if (target.expenseRiel === undefined) target.expenseRiel = init.expenseRiel;
        if (target.expenseUsd === undefined) target.expenseUsd = init.expenseUsd;
        if (!target.expenseNote) target.expenseNote = init.expenseNote;
      }
      return target;
    };

    const syncKnyDayDonorsToBela = (targetKny, targetDayKey) => {
      const keys = Object.keys(targetKny.daysData || {});
      const idx = keys.indexOf(targetDayKey);
      if (idx < 0 || !Array.isArray(targetKny.belaRows) || !targetKny.belaRows[idx]) return;
      const list = targetKny.daysData[targetDayKey]?.donors || [];
      const sumR = list.reduce((s, x) => s + (Number(x.amountRiel) || 0), 0);
      const sumU = Number(list.reduce((s, x) => s + (Number(x.amountUsd) || 0), 0).toFixed(2));
      targetKny.belaRows[idx].kasangRiel = sumR;
      targetKny.belaRows[idx].kasangUsd = sumU;
    };

    const commitKnyRow = (rowState = editingRowRef.current) => {
      const target = rowState || editingRowRef.current;
      if (!target || editingRowRef.current !== target) {
        if (!editingRowRef.current) setEditingRowState(null);
        return false;
      }
      editingRowRef.current = null;
      if (isHistoricalLocked) {
        setEditingRowState(null);
        return false;
      }
      const { kind, id, draft } = target;
      if (kind === 'kny_bela') {
        mutateAppState((d) => {
          const targetKny = ensureMutableKny(d);
          let row = targetKny.belaRows.find((r) => r.id === id);
          if (!row && target.isNew) {
            row = {
              id,
              dayLabel: '',
              date: '',
              kasangRiel: 0,
              kasangUsd: 0,
              bangsukolRiel: 0,
              bangsukolUsd: 0,
              phnomKhsachRiel: 0,
              phnomKhsachUsd: 0,
              isCustomRow: true
            };
            targetKny.belaRows.push(row);
          }
          if (!row) return;
          row.dayLabel = draft.dayLabel.trim() || row.dayLabel || 'ថ្ងៃបន្ថែម';
          row.date = draft.date.trim();
          row.kasangRiel = parseLiveCommaNumber(draft.kasangRiel, false);
          row.kasangUsd = parseLiveCommaNumber(draft.kasangUsd, true);
          row.bangsukolRiel = parseLiveCommaNumber(draft.bangsukolRiel, false);
          row.bangsukolUsd = parseLiveCommaNumber(draft.bangsukolUsd, true);
          row.phnomKhsachRiel = parseLiveCommaNumber(draft.phnomKhsachRiel, false);
          row.phnomKhsachUsd = parseLiveCommaNumber(draft.phnomKhsachUsd, true);
        });
      } else if (kind === 'kny_expense') {
        mutateAppState((d) => {
          const targetKny = ensureMutableKny(d);
          targetKny.expenseNote =
            draft.expenseNote.trim() || `ដកចំណាយក្នុងរដូវបុណ្យចូលឆ្នាំ ${activeYearKh}`;
          targetKny.expenseRiel = parseLiveCommaNumber(draft.expenseRiel, false);
          targetKny.expenseUsd = parseLiveCommaNumber(draft.expenseUsd, true);
        });
      } else if (kind === 'kny_donor') {
        mutateAppState((d) => {
          const targetKny = ensureMutableKny(d);
          const item = (targetKny.daysData[activeDayKey]?.donors || []).find((x) => x.id === id);
          if (!item) return;
          item.name = draft.name.trim();
          item.amountRiel = parseLiveCommaNumber(draft.amountRiel, false);
          item.amountUsd = parseLiveCommaNumber(draft.amountUsd, true);
          item.note = draft.note.trim();
          syncKnyDayDonorsToBela(targetKny, activeDayKey);
        });
      }
      setEditingRowState(null);
      return true;
    };
    activeCommitRef.current = commitKnyRow;

    const handleKnyKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitKnyRow();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEditingRow();
      }
    };

    const startKnyBelaEdit = (r, focusField) => {
      if (isDocLocked) return;
      if (editingRow?.kind === 'kny_bela' && editingRow.id === r.id) return;
      if (editingRow) commitKnyRow(editingRow);
      setEditingRow({
        kind: 'kny_bela',
        id: r.id,
        isCustomRow: Boolean(r.isCustomRow),
        focusField,
        draft: {
          dayLabel: r.dayLabel || '',
          date: r.date || '',
          kasangRiel: r.kasangRiel ? String(r.kasangRiel) : '',
          kasangUsd: r.kasangUsd ? String(r.kasangUsd) : '',
          bangsukolRiel: r.bangsukolRiel ? String(r.bangsukolRiel) : '',
          bangsukolUsd: r.bangsukolUsd ? String(r.bangsukolUsd) : '',
          phnomKhsachRiel: r.phnomKhsachRiel ? String(r.phnomKhsachRiel) : '',
          phnomKhsachUsd: r.phnomKhsachUsd ? String(r.phnomKhsachUsd) : ''
        }
      });
    };

    const startKnyExpenseEdit = (focusField) => {
      if (isDocLocked) return;
      if (editingRow?.kind === 'kny_expense') return;
      if (editingRow) commitKnyRow(editingRow);
      setEditingRow({
        kind: 'kny_expense',
        id: 'kny-expense-row',
        focusField,
        draft: {
          expenseNote: knyExpenseNote,
          expenseRiel: knyExpenseRiel ? String(knyExpenseRiel) : '',
          expenseUsd: knyExpenseUsd ? String(knyExpenseUsd) : ''
        }
      });
    };

    const startKnyDonorEdit = (donor, focusField) => {
      if (isHistoricalLocked) return;
      if (editingRow?.kind === 'kny_donor' && editingRow.id === donor.id) return;
      if (editingRow) commitKnyRow(editingRow);
      setEditingRow({
        kind: 'kny_donor',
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

    const handleQuickAddKnyBelaRow = () => {
      if (isDocLocked) return;
      if (editingRow) commitKnyRow(editingRow);
      const nextNum = belaRows.length + 1;
      const newId = `kny-row-${Date.now()}`;
      const defaultLabel = `ថ្ងៃទី ${toKhmerDigits(nextNum)}`;
      if (isMobile) {
        setEditingRow({
          kind: 'kny_bela',
          id: newId,
          isNew: true,
          isCustomRow: true,
          focusField: 'dayLabel',
          draft: {
            dayLabel: defaultLabel,
            date: '',
            kasangRiel: '',
            kasangUsd: '',
            bangsukolRiel: '',
            bangsukolUsd: '',
            phnomKhsachRiel: '',
            phnomKhsachUsd: ''
          }
        });
        return;
      }
      mutateAppState((d) => {
        const targetKny = ensureMutableKny(d);
        targetKny.belaRows.push({
          id: newId,
          dayLabel: defaultLabel,
          date: '',
          kasangRiel: 0,
          kasangUsd: 0,
          bangsukolRiel: 0,
          bangsukolUsd: 0,
          phnomKhsachRiel: 0,
          phnomKhsachUsd: 0,
          isCustomRow: true
        });
      });
      setEditingRow({
        kind: 'kny_bela',
        id: newId,
        isCustomRow: true,
        focusField: 'dayLabel',
        draft: {
          dayLabel: defaultLabel,
          date: '',
          kasangRiel: '',
          kasangUsd: '',
          bangsukolRiel: '',
          bangsukolUsd: '',
          phnomKhsachRiel: '',
          phnomKhsachUsd: ''
        }
      });
    };

    const handleDeleteKnyBelaRow = (id) => {
      if (isDocLocked) return;
      if (editingRow?.kind === 'kny_bela' && editingRow.id === id) setEditingRow(null);
      mutateAppState((d) => {
        const targetKny = ensureMutableKny(d);
        targetKny.belaRows = (targetKny.belaRows || []).filter((r) => r.id !== id);
      });
    };

    const handleSubmitKnyDonorBatch = (donorsList = []) => {
      if (isHistoricalLocked || !Array.isArray(donorsList) || donorsList.length === 0) return;
      if (editingRow) commitKnyRow(editingRow);
      let lastId = '';
      mutateAppState((d) => {
        const targetKny = ensureMutableKny(d);
        if (!targetKny.daysData[activeDayKey]) {
          targetKny.daysData[activeDayKey] = {
            label: activeDayKey,
            subtitle: activeDayKey,
            donors: []
          };
        }
        if (!Array.isArray(targetKny.daysData[activeDayKey].donors)) {
          targetKny.daysData[activeDayKey].donors = [];
        }
        donorsList.forEach((entry, idx) => {
          const newId = `kny-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
          lastId = newId;
          targetKny.daysData[activeDayKey].donors.push({
            id: newId,
            name: String(entry.name || '').trim(),
            amountRiel: Number(entry.amountRiel) || 0,
            amountUsd: Number(entry.amountUsd) || 0,
            note: String(entry.note || '').trim()
          });
        });
        syncKnyDayDonorsToBela(targetKny, activeDayKey);
        targetKny.docMode = 'day_donors';
      });
      if (lastId) jumpToDonorRow(lastId);
    };

    const handleDeleteKnyDonor = (id) => {
      if (isDocLocked) return;
      if (editingRow?.kind === 'kny_donor' && editingRow.id === id) setEditingRow(null);
      mutateAppState((d) => {
        const targetKny = ensureMutableKny(d);
        const list = targetKny.daysData[activeDayKey]?.donors || [];
        if (targetKny.daysData[activeDayKey]) {
          targetKny.daysData[activeDayKey].donors = list.filter((x) => x.id !== id);
          syncKnyDayDonorsToBela(targetKny, activeDayKey);
        }
      });
    };

    const updateCurrentKnyBelaField = (field, num) => {
      if (isDocLocked) return;
      mutateAppState((d) => {
        const targetKny = ensureMutableKny(d);
        const row = targetKny.belaRows?.[dayIndex];
        if (row) row[field] = num;
      });
    };

    const knyOrientation = docMode === 'announcement_card' ? 'portrait' : 'landscape';
    const KNY_SUMMARY_VALUE = '__KNY_SUMMARY_3DAYS__';
    const isKnySummaryScope = docMode === 'bela_summary' || docMode === 'year_comparison';
    const totalKnyDonorsCount = allKnyDonors.length;

    const switchKnyDocMode = (targetMode) => {
      if (editingRow) commitKnyRow(editingRow);
      mutateAppState((d) => {
        const targetKny = ensureMutableKny(d);
        targetKny.docMode = targetMode;
      });
    };

    const knyRightEdgeTabs = (
      <div className="oa-paper-edge-stack">
        {docMode === 'day_donors' && (
          <>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-request"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('bela_summary');
              }}
              title="មើលតារាងសង្ខេបបុណ្យចូលឆ្នាំ ៣ ថ្ងៃ (៣ ផ្នែក)"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">📊</span>
              <span className="oa-edge-btn-label">បញ្ជីសង្ខេប</span>
            </button>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-eom"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('announcement_card');
              }}
              title={`បើកក្រដាសទឹកប្រាក់ប្រកាស (${activeDayKey})`}
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">📢</span>
              <span className="oa-edge-btn-label">ប្រាក់ប្រកាស</span>
            </button>
          </>
        )}

        {docMode === 'announcement_card' && (
          <>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-back"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('day_donors');
              }}
              title={`ត្រឡប់ទៅបញ្ជីសប្បុរសជន (${activeDayKey})`}
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
              <span className="oa-edge-btn-label">ត្រឡប់</span>
            </button>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-request"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('bela_summary');
              }}
              title="មើលតារាងសង្ខេបបុណ្យចូលឆ្នាំ ៣ ថ្ងៃ (៣ ផ្នែក)"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">📊</span>
              <span className="oa-edge-btn-label">បញ្ជីសង្ខេប</span>
            </button>
          </>
        )}

        {docMode === 'bela_summary' && (
          <>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-back"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('day_donors');
              }}
              title={`ត្រឡប់ទៅបញ្ជីឈ្មោះសប្បុរសជន (${activeDayKey})`}
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
              <span className="oa-edge-btn-label">ត្រឡប់</span>
            </button>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-eom"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('year_comparison');
              }}
              title="មើលរបាយការណ៍ប្រៀបធៀបកើន/ថយប្រចាំឆ្នាំ"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">📈</span>
              <span className="oa-edge-btn-label">កើន/ថយ</span>
            </button>
          </>
        )}

        {docMode === 'year_comparison' && (
          <>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-back"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('bela_summary');
              }}
              title="ត្រឡប់ទៅតារាងសង្ខេប ៣ ថ្ងៃ"
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
              <span className="oa-edge-btn-label">ត្រឡប់</span>
            </button>
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-request"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('day_donors');
              }}
              title={`បើកបញ្ជីឈ្មោះសប្បុរសជន (${activeDayKey})`}
            >
              <span className="oa-edge-btn-icon" aria-hidden="true">👥</span>
              <span className="oa-edge-btn-label">សប្បុរសជន</span>
            </button>
          </>
        )}
      </div>
    );

    mobileCenterHandlerRef.current = () => {
      if (isHistoricalLocked) return;
      if (docMode === 'bela_summary') {
        handleQuickAddKnyBelaRow();
        return;
      }
      if (editingRow) commitKnyRow(editingRow);
      if (docMode !== 'day_donors') {
        switchKnyDocMode('day_donors');
      }
      setAddDonorModal({ ceremony: 'khmer_new_year', initialName: '' });
    };

    const knyLeftEdgeTabs =
      isMobile ||
      isHistoricalLocked ||
      docMode === 'announcement_card' ||
      docMode === 'year_comparison' ? null : (
        <div className="oa-paper-edge-stack">
          {docMode === 'day_donors' ? (
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-add-row"
              onClick={(e) => {
                e.stopPropagation();
                if (editingRow) commitKnyRow(editingRow);
                setAddDonorModal({ ceremony: 'khmer_new_year', initialName: '' });
              }}
              title={`បញ្ចូលសប្បុរសជនថ្មី (${activeDayKey})`}
            >
              <span className="oa-edge-btn-plus" aria-hidden="true">+</span>
              <span className="oa-edge-btn-label">សប្បុរសជន</span>
            </button>
          ) : (
            <button
              type="button"
              className="oa-paper-edge-toggle-btn oa-edge-mode-add-row"
              onClick={(e) => {
                e.stopPropagation();
                handleQuickAddKnyBelaRow();
              }}
              title="បន្ថែមថ្ងៃ ឬជួរថ្មីក្នុងតារាងសង្ខេប"
            >
              <span className="oa-edge-btn-plus" aria-hidden="true">+</span>
              <span className="oa-edge-btn-label">បន្ថែមថ្ងៃ</span>
            </button>
          )}
        </div>
      );

    const knyTopSearchBar = (
      <CeremonyDonorSearchBar
        query={searchQuery}
        onQueryChange={setSearchQuery}
        allDonors={allKnyDonors}
        activeBucketKey={activeDayKey}
        bucketIcon="🌴"
        bucketUnitLabel="ថ្ងៃ"
        totalBucketsCount={dayKeys.length}
        placeholder={
          isMobile
            ? 'ស្វែងរកឈ្មោះសប្បុរសជនចូលឆ្នាំ...'
            : 'ស្វែងរកឈ្មោះសប្បុរសជនចូលឆ្នាំគ្រប់ថ្ងៃ (ស្គាល់សំឡេង ភ/ផ/ព/ប, ន/ណ, ល/ឡ...)'
        }
        onSelectResult={(item) => {
          if (editingRow) commitKnyRow(editingRow);
          mutateAppState((d) => {
            const targetKny = ensureMutableKny(d);
            targetKny.activeDayKey = item.bucketKey;
            targetKny.docMode = 'day_donors';
          });
          jumpToDonorRow(item.id);
        }}
        canQuickAdd={!isHistoricalLocked}
        onQuickAddFromSearch={(typedName) => {
          if (editingRow) commitKnyRow(editingRow);
          setAddDonorModal({ ceremony: 'khmer_new_year', initialName: typedName });
        }}
      />
    );

    const knyHeaderControls = (
      <div className="oa-paper-toolbar-controls">
        {ceremonySwitcherEl}
        <RoyalPopoverSelect
          variant="toolbar"
          tone="royal"
          columns={1}
          menuWidth={310}
          value={isKnySummaryScope ? KNY_SUMMARY_VALUE : activeDayKey}
          triggerIcon={isKnySummaryScope ? '📊' : '🌴'}
          triggerLabel={
            isKnySummaryScope
              ? 'បញ្ជីសង្ខេប ៣ ថ្ងៃ'
              : `${activeDayKey} (${toKhmerDigits((daysData[activeDayKey]?.donors || []).length)})`
          }
          triggerTitle="ជ្រើសថ្ងៃបុណ្យចូលឆ្នាំខ្មែរ ឬបញ្ជីសង្ខេប ៣ ថ្ងៃ"
          featuredOption={{
            value: KNY_SUMMARY_VALUE,
            icon: '📊',
            label: 'បញ្ជីសង្ខេប ៣ ថ្ងៃ (៣ ផ្នែក)',
            badge:
              totalKnyDonorsCount > 0
                ? `${toKhmerDigits(totalKnyDonorsCount)} នាក់`
                : `${toKhmerDigits(dayKeys.length)} ថ្ងៃ`
          }}
          sectionLabel={`ជ្រើសថ្ងៃបុណ្យចូលឆ្នាំ — ឈ្មោះសប្បុរសជន (${toKhmerDigits(dayKeys.length)} ថ្ងៃ)`}
          options={dayKeys.map((k) => {
            const cnt = (daysData[k]?.donors || []).length;
            return {
              value: k,
              label: daysData[k]?.subtitle || k,
              hasData: cnt > 0,
              badge: cnt > 0 ? `${toKhmerDigits(cnt)} នាក់` : ''
            };
          })}
          onChange={(nextVal) => {
            if (editingRow) commitKnyRow(editingRow);
            mutateAppState((d) => {
              const targetKny = ensureMutableKny(d);
              if (nextVal === KNY_SUMMARY_VALUE) {
                targetKny.docMode = 'bela_summary';
              } else {
                targetKny.activeDayKey = nextVal;
                targetKny.docMode = 'day_donors';
              }
            });
          }}
        />
      </div>
    );

    const knyCompCatalog = buildKnyYearlyComparisonCatalog(yearsArchive, kny, activeYear);
    const [knyCompYearA, knyCompYearB] = resolveComparisonPair('khmer_new_year', knyCompCatalog.years);
    const knyCompYearAKh = toKhmerDigits(knyCompYearA);
    const knyCompYearBKh = toKhmerDigits(knyCompYearB);
    const knyCompRows = buildKnyComparisonRows(
      knyCompCatalog.byYear[knyCompYearA],
      knyCompCatalog.byYear[knyCompYearB],
      knyCompYearA,
      knyCompYearB
    );
    const knyComparisonBar = (
      <YearComparisonBar
        availableYears={knyCompCatalog.years}
        yearA={knyCompYearA}
        yearB={knyCompYearB}
        activeYear={activeYear}
        onSelectPair={(a, b) => setComparisonPair('khmer_new_year', a, b)}
      />
    );

    const knyExportTitle =
      docMode === 'bela_summary'
        ? `បញ្ជីបេឡាបច្ច័យបុណ្យចូលឆ្នាំខ្មែរ ទាំង ៣ ផ្នែក ឆ្នាំ${activeYearKh}`
        : docMode === 'announcement_card'
          ? `ទឹកប្រាក់ប្រកាសសម្រាប់${activeDayKey} បុណ្យចូលឆ្នាំខ្មែរ ឆ្នាំ${activeYearKh}`
          : docMode === 'year_comparison'
            ? `របាយការណ៍ប្រៀបធៀបប្រាក់ចំណូលបុណ្យចូលឆ្នាំប្រពៃណីជាតិខ្មែរ (${knyCompYearAKh}-${knyCompYearBKh})`
            : `បញ្ជីឈ្មោះសប្បុរសជនបុណ្យចូលឆ្នាំខ្មែរ ${activeDayKey} ឆ្នាំ${activeYearKh}`;

    const knyMobileSubModeBar = !isMobile ? null : (
      <div className="oa-m-seg-control" role="tablist" aria-label="ប្ដូរទម្រង់បុណ្យចូលឆ្នាំខ្មែរ">
        {isKnySummaryScope ? (
          <>
            <button
              type="button"
              role="tab"
              aria-selected={false}
              className="oa-m-seg-btn"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('day_donors');
              }}
            >
              <Users size={14} strokeWidth={2.2} />
              <span>សប្បុរសជន</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={docMode === 'bela_summary'}
              className={`oa-m-seg-btn ${docMode === 'bela_summary' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('bela_summary');
              }}
            >
              <ClipboardList size={14} strokeWidth={2.2} />
              <span>សង្ខេប ៣ ថ្ងៃ</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={docMode === 'year_comparison'}
              className={`oa-m-seg-btn ${docMode === 'year_comparison' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('year_comparison');
              }}
            >
              <TrendingUp size={14} strokeWidth={2.2} />
              <span>កើន/ថយ</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              role="tab"
              aria-selected={docMode === 'day_donors'}
              className={`oa-m-seg-btn ${docMode === 'day_donors' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('day_donors');
              }}
            >
              <Users size={14} strokeWidth={2.2} />
              <span>សប្បុរសជន</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={docMode === 'announcement_card'}
              className={`oa-m-seg-btn ${docMode === 'announcement_card' ? 'oa-is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('announcement_card');
              }}
            >
              <Megaphone size={14} strokeWidth={2.2} />
              <span>ប្រាក់ប្រកាស</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={false}
              className="oa-m-seg-btn"
              onClick={(e) => {
                e.stopPropagation();
                switchKnyDocMode('bela_summary');
              }}
            >
              <ClipboardList size={14} strokeWidth={2.2} />
              <span>សង្ខេប</span>
            </button>
          </>
        )}
      </div>
    );

    const annKasangR =
      currentDayDonors.length > 0 ? dayTotals.riel : Number(currentBelaRow.kasangRiel) || 0;
    const annKasangU =
      currentDayDonors.length > 0 ? dayTotals.usd : Number(currentBelaRow.kasangUsd) || 0;

    return (
      <div
        className="oa-split-layout oa-paper-only"
        onClick={() => {
          if (!isMobile && editingRow) commitKnyRow(editingRow);
        }}
      >
        <A4SheetScaler
          title={knyExportTitle}
          pdfFileName={`${knyExportTitle}.pdf`}
          orientation={knyOrientation}
          headerControls={knyHeaderControls}
          paperTopBar={docMode === 'year_comparison' ? knyComparisonBar : knyTopSearchBar}
          paperLeftControl={knyLeftEdgeTabs}
          paperLeftVariant="tabs"
          paperSideControl={knyRightEdgeTabs}
          mobileSubModeBar={knyMobileSubModeBar}
        >
          <WatKhemavanHeader
            leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
            leftCentered={true}
            leftIsMoulFirst={true}
          />

          {docMode === 'bela_summary' && (
            <>
              <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                បញ្ជីបេឡាបច្ច័យពិធីបុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិខ្មែរ (៣ ផ្នែក) ឆ្នាំ{activeYearKh}
              </h1>

              <table className="oa-cer-table oa-cer-dense">
                <thead>
                  <tr>
                    <th rowSpan={2} style={{ width: '40px' }}>
                      ល.រ
                    </th>
                    <th rowSpan={2} style={{ width: '165px' }}>
                      ថ្ងៃបុណ្យ / ថ្ងៃទី
                    </th>
                    <th colSpan={2} className="oa-col-inc-head">បច្ច័យកសាង</th>
                    <th colSpan={2} className="oa-col-inc-head">បច្ច័យបង្សុកូល</th>
                    <th colSpan={2} className="oa-col-inc-head">រាប់បាត្រ+ភ្នំខ្សាច់</th>
                    <th colSpan={2} className="oa-col-bal-head">សរុបតាមថ្ងៃ</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">$</th>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">$</th>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">$</th>
                    <th className="oa-col-bal-head">រៀល</th>
                    <th className="oa-col-bal-head">$</th>
                  </tr>
                </thead>
                <tbody>
                  {belaRows.map((r, i) => {
                    const isEditing =
                      !isMobile && editingRow?.kind === 'kny_bela' && editingRow.id === r.id;
                    const rowR =
                      (Number(r.kasangRiel) || 0) +
                      (Number(r.bangsukolRiel) || 0) +
                      (Number(r.phnomKhsachRiel) || 0);
                    const rowU = Number(
                      (
                        (Number(r.kasangUsd) || 0) +
                        (Number(r.bangsukolUsd) || 0) +
                        (Number(r.phnomKhsachUsd) || 0)
                      ).toFixed(2)
                    );

                    if (isEditing) {
                      return (
                        <tr
                          key={r.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(i + 1)}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <InlineTextInput
                                value={editingRow.draft.dayLabel}
                                placeholder="ថ្ងៃទី..."
                                autoFocus={editingRow.focusField === 'dayLabel'}
                                onChange={(val) => updateRowDraft({ dayLabel: val })}
                                onKeyDown={handleKnyKeyDown}
                              />
                              <InlineTextInput
                                value={editingRow.draft.date}
                                placeholder="ថ្ងៃទី..."
                                autoFocus={editingRow.focusField === 'date'}
                                onChange={(val) => updateRowDraft({ date: val })}
                                onKeyDown={handleKnyKeyDown}
                              />
                            </div>
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.kasangRiel}
                              autoFocus={editingRow.focusField === 'kasangRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ kasangRiel: raw })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.kasangUsd}
                              autoFocus={editingRow.focusField === 'kasangUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ kasangUsd: raw })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.bangsukolRiel}
                              autoFocus={editingRow.focusField === 'bangsukolRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ bangsukolRiel: raw })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.bangsukolUsd}
                              autoFocus={editingRow.focusField === 'bangsukolUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ bangsukolUsd: raw })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.phnomKhsachRiel}
                              autoFocus={editingRow.focusField === 'phnomKhsachRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ phnomKhsachRiel: raw })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.phnomKhsachUsd}
                              autoFocus={editingRow.focusField === 'phnomKhsachUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ phnomKhsachUsd: raw })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td className="oa-cer-num" style={{ textAlign: 'right', color: '#6b7280' }}>
                            {formatRiel(rowR)}
                          </td>
                          <td
                            className="oa-row-action-cell oa-cer-num"
                            style={{ textAlign: 'right', color: '#6b7280' }}
                          >
                            <span>{formatUsd(rowU)}</span>
                            {renderRowSaveCancel(
                              () => commitKnyRow(),
                              r.isCustomRow ? () => handleDeleteKnyBelaRow(r.id) : null
                            )}
                          </td>
                        </tr>
                      );
                    }

                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'kny_bela' && editingRow.id === r.id;
                    return (
                      <tr
                        key={r.id}
                        className={`oa-editable-data-row ${isMobileSelected ? 'oa-m-row-selected' : ''}`.trim()}
                      >
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(i + 1)}</td>
                        <td
                          className={`oa-cer-date ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ fontWeight: 700 }}
                          {...getCellTriggerProps(() => startKnyBelaEdit(r, 'dayLabel'))}
                        >
                          {r.dayLabel}
                          {r.date ? ` (${r.date})` : ''}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKnyBelaEdit(r, 'kasangRiel'))}
                        >
                          {(r.kasangRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKnyBelaEdit(r, 'kasangUsd'))}
                        >
                          {r.kasangUsd ? formatUsd(r.kasangUsd) : '$0'}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKnyBelaEdit(r, 'bangsukolRiel'))}
                        >
                          {(r.bangsukolRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKnyBelaEdit(r, 'bangsukolUsd'))}
                        >
                          {r.bangsukolUsd ? formatUsd(r.bangsukolUsd) : '$0'}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKnyBelaEdit(r, 'phnomKhsachRiel'))}
                        >
                          {(r.phnomKhsachRiel || 0).toLocaleString()}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKnyBelaEdit(r, 'phnomKhsachUsd'))}
                        >
                          {r.phnomKhsachUsd ? formatUsd(r.phnomKhsachUsd) : '$0'}
                        </td>
                        <td
                          className="oa-cer-num oa-col-bal"
                          style={{ textAlign: 'right', fontWeight: 700 }}
                        >
                          {formatRiel(rowR)}
                        </td>
                        <td
                          className="oa-row-action-cell oa-cer-num oa-col-bal"
                          style={{ textAlign: 'right', fontWeight: 700 }}
                        >
                          <span>{formatUsd(rowU)}</span>
                          {!isHistoricalLocked && r.isCustomRow && (
                            <button
                              type="button"
                              className="oa-row-delete-btn oa-no-print"
                              title="លុបជួរនេះ"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteKnyBelaRow(r.id);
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
                    <td colSpan={2} style={{ textAlign: 'center', fontWeight: 700 }}>
                      សរុបចំណូលទាំង ៣ ផ្នែក
                    </td>
                    <td
                      className="oa-cer-num oa-col-inc-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatRiel(belaTotals.kasangRiel)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-inc-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatUsd(belaTotals.kasangUsd)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-inc-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatRiel(belaTotals.bangsukolRiel)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-inc-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatUsd(belaTotals.bangsukolUsd)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-inc-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatRiel(belaTotals.phnomKhsachRiel)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-inc-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatUsd(belaTotals.phnomKhsachUsd)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-bal-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatRiel(grandBelaRiel)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-bal-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatUsd(grandBelaUsd)}
                    </td>
                  </tr>

                  {(hasKnyExpense || !isHistoricalLocked) &&
                    (!isMobile && editingRow?.kind === 'kny_expense' ? (
                      <tr
                        className="oa-editing-active-row"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <td colSpan={8}>
                          <InlineTextInput
                            value={editingRow.draft.expenseNote}
                            placeholder="បរិយាយចំណាយបុណ្យចូលឆ្នាំ..."
                            autoFocus={editingRow.focusField === 'expenseNote'}
                            onChange={(val) => updateRowDraft({ expenseNote: val })}
                            onKeyDown={handleKnyKeyDown}
                          />
                        </td>
                        <td>
                          <InlineCommaInput
                            value={editingRow.draft.expenseRiel}
                            placeholder="0"
                            autoFocus={editingRow.focusField === 'expenseRiel'}
                            onChangeRaw={(raw) => updateRowDraft({ expenseRiel: raw })}
                            onKeyDown={handleKnyKeyDown}
                          />
                        </td>
                        <td className="oa-row-action-cell">
                          <InlineCommaInput
                            allowDecimal
                            value={editingRow.draft.expenseUsd}
                            placeholder="0"
                            autoFocus={editingRow.focusField === 'expenseUsd'}
                            onChangeRaw={(raw) => updateRowDraft({ expenseUsd: raw })}
                            onKeyDown={handleKnyKeyDown}
                          />
                          {renderRowSaveCancel(() => commitKnyRow())}
                        </td>
                      </tr>
                    ) : (
                      <>
                        <tr
                          className={`${!hasKnyExpense ? 'oa-no-print' : ''} ${
                            isMobile && editingRow?.kind === 'kny_expense' ? 'oa-m-row-selected' : ''
                          }`.trim()}
                        >
                          <td
                            colSpan={8}
                            className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                            style={{ textAlign: 'right', fontWeight: 700 }}
                            {...getCellTriggerProps(() => startKnyExpenseEdit('expenseNote'))}
                          >
                            {knyExpenseNote}
                          </td>
                          <td
                            className={`oa-cer-num oa-col-exp-total ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                            style={{ textAlign: 'right', fontWeight: 700 }}
                            {...getCellTriggerProps(() => startKnyExpenseEdit('expenseRiel'))}
                          >
                            {knyExpenseRiel > 0 ? `-${formatRiel(knyExpenseRiel)}` : formatRiel(0)}
                          </td>
                          <td
                            className={`oa-cer-num oa-col-exp-total ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                            style={{ textAlign: 'right', fontWeight: 700 }}
                            {...getCellTriggerProps(() => startKnyExpenseEdit('expenseUsd'))}
                          >
                            {knyExpenseUsd > 0 ? `-${formatUsd(knyExpenseUsd)}` : formatUsd(0)}
                          </td>
                        </tr>
                        {hasKnyExpense && (
                          <tr>
                            <td colSpan={8} style={{ textAlign: 'right', fontWeight: 700 }}>
                              សមតុល្យនៅសល់សុទ្ធ (ចំណូល ដក ចំណាយ)
                            </td>
                            <td
                              className="oa-cer-num oa-col-bal-total"
                              style={{ textAlign: 'right', fontWeight: 700 }}
                            >
                              {formatRiel(netKnyRiel)}
                            </td>
                            <td
                              className="oa-cer-num oa-col-bal-total"
                              style={{ textAlign: 'right', fontWeight: 700 }}
                            >
                              {formatUsd(netKnyUsd)}
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                </tbody>
              </table>
            </>
          )}

          {docMode === 'day_donors' && (
            <>
              <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
                បញ្ជីបេឡា ឈ្មោះសប្បុរសជនពិធីបុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិខ្មែរ —{' '}
                {currentDay.subtitle || activeDayKey}
              </h1>

              <table className="oa-cer-table">
                <thead>
                  <tr>
                    <th rowSpan={2} style={{ width: '46px' }}>
                      ល.រ
                    </th>
                    <th rowSpan={2}>បរិយាយ (គោត្តនាម-នាម)</th>
                    <th colSpan={2} className="oa-col-inc-head">ចំណូល</th>
                    <th colSpan={2} className="oa-col-exp-head">ចំណាយ</th>
                    <th colSpan={2} className="oa-col-bal-head">នៅសល់ / សម្គាល់</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head" style={{ width: '122px' }}>រៀល</th>
                    <th className="oa-col-inc-head" style={{ width: '85px' }}>ដុល្លារ $</th>
                    <th className="oa-col-exp-head" style={{ width: '95px' }}>រៀល</th>
                    <th className="oa-col-exp-head" style={{ width: '75px' }}>ដុល្លារ $</th>
                    <th className="oa-col-bal-head" style={{ width: '122px' }}>រៀល</th>
                    <th style={{ width: '135px' }}>សម្គាល់</th>
                  </tr>
                </thead>
                <tbody>
                  {currentDayDonors.map((d, idx) => {
                    const isEditing =
                      !isMobile && editingRow?.kind === 'kny_donor' && editingRow.id === d.id;
                    const isHighlighted = highlightedDonorId === d.id;
                    if (isEditing) {
                      return (
                        <tr
                          key={d.id}
                          data-donor-row-id={d.id}
                          className="oa-editing-active-row"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                          <td>
                            <InlineTextInput
                              value={editingRow.draft.name}
                              placeholder="គោត្តនាម-នាម..."
                              autoFocus={editingRow.focusField === 'name'}
                              onChange={(val) => updateRowDraft({ name: val })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              value={editingRow.draft.amountRiel}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'amountRiel'}
                              onChangeRaw={(raw) => updateRowDraft({ amountRiel: raw })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td>
                            <InlineCommaInput
                              allowDecimal
                              value={editingRow.draft.amountUsd}
                              placeholder="0"
                              autoFocus={editingRow.focusField === 'amountUsd'}
                              onChangeRaw={(raw) => updateRowDraft({ amountUsd: raw })}
                              onKeyDown={handleKnyKeyDown}
                            />
                          </td>
                          <td />
                          <td />
                          <td className="oa-cer-num" style={{ textAlign: 'right', color: '#6b7280' }}>
                            {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                          </td>
                          <td className="oa-row-action-cell">
                            <InlineTextInput
                              value={editingRow.draft.note}
                              placeholder="សម្គាល់..."
                              autoFocus={editingRow.focusField === 'note'}
                              onChange={(val) => updateRowDraft({ note: val })}
                              onKeyDown={handleKnyKeyDown}
                            />
                            {renderRowSaveCancel(
                              () => commitKnyRow(),
                              () => handleDeleteKnyDonor(d.id)
                            )}
                          </td>
                        </tr>
                      );
                    }

                    const isRowDup = knyDupDonorIds.has(d.id);
                    const isMobileSelected =
                      isMobile && editingRow?.kind === 'kny_donor' && editingRow.id === d.id;
                    return (
                      <tr
                        key={d.id}
                        data-donor-row-id={d.id}
                        className={`oa-editable-data-row ${isHighlighted ? 'oa-donor-jump-highlight' : ''} ${
                          isRowDup ? 'oa-donor-dup-row' : ''
                        } ${isMobileSelected ? 'oa-m-row-selected' : ''}`}
                      >
                        <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                        <td
                          className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                          {...getCellTriggerProps(() => startKnyDonorEdit(d, 'name'))}
                        >
                          {d.name || (
                            <span className="oa-inline-empty-placeholder oa-no-print">
                              វាយឈ្មោះសប្បុរសជន...
                            </span>
                          )}
                          {isRowDup && (
                            <span className="oa-dup-row-badge oa-no-print" title="ឈ្មោះ និងទឹកប្រាក់ជាន់គ្នាក្នុងតារាងនេះ">
                              🔴 ជាន់គ្នា
                            </span>
                          )}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKnyDonorEdit(d, 'amountRiel'))}
                        >
                          {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                        </td>
                        <td
                          className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          style={{ textAlign: 'right' }}
                          {...getCellTriggerProps(() => startKnyDonorEdit(d, 'amountUsd'))}
                        >
                          {d.amountUsd ? formatUsd(d.amountUsd) : ''}
                        </td>
                        <td className="oa-cer-num oa-col-exp" />
                        <td className="oa-cer-num oa-col-exp" />
                        <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right' }}>
                          {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                        </td>
                        <td
                          className={`oa-row-action-cell ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                          {...getCellTriggerProps(() => startKnyDonorEdit(d, 'note'))}
                        >
                          <span>{d.note}</span>
                          {!isHistoricalLocked && (
                            <button
                              type="button"
                              className="oa-row-delete-btn oa-no-print"
                              title="លុបជួរនេះ"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteKnyDonor(d.id);
                              }}
                            >
                              ×
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {currentDayDonors.length === 0 && (
                    <tr className="oa-no-print">
                      <td
                        colSpan={8}
                        style={{
                          textAlign: 'center',
                          padding: '18px 12px',
                          color: '#64748b',
                          fontStyle: 'italic'
                        }}
                      >
                        មិនទាន់មានឈ្មោះសប្បុរសជនសម្រាប់ {activeDayKey} នៅឡើយទេ — ចុចប៊ូតុង «+ សប្បុរសជន» ឬស្កេនបញ្ជី ដើម្បីចាប់ផ្ដើមបញ្ចូល
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                      សរុបរួម ({activeDayKey})
                    </td>
                    <td
                      className="oa-cer-num oa-col-inc-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatRiel(dayTotals.riel)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-inc-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatUsd(dayTotals.usd)}
                    </td>
                    <td className="oa-cer-num oa-col-exp-total" />
                    <td className="oa-cer-num oa-col-exp-total" />
                    <td
                      className="oa-cer-num oa-col-bal-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatRiel(dayTotals.riel)}
                    </td>
                    <td
                      className="oa-cer-num oa-col-bal-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatUsd(dayTotals.usd)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </>
          )}

          {docMode === 'announcement_card' && (
            <>
              <h1 className="oa-a4-doc-title" style={{ marginTop: '4px' }}>
                ទឹកប្រាក់ប្រកាសសម្រាប់{activeDayKey}
                <br />
                ({currentDay.subtitle || currentBelaRow.date})
              </h1>

              <table className="oa-cer-table">
                <thead>
                  <tr>
                    <th style={{ width: '48px' }}>ល.រ</th>
                    <th>បរិយាយបច្ច័យប្រចាំថ្ងៃ (៣ ផ្នែក)</th>
                    <th className="oa-col-inc-head" style={{ width: '150px' }}>ប្រាក់រៀល (៛)</th>
                    <th style={{ width: '42px' }}>និង</th>
                    <th className="oa-col-inc-head" style={{ width: '110px' }}>ប្រាក់ដុល្លារ ($)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ textAlign: 'center' }}>១</td>
                    <td style={{ fontWeight: 700 }}>បច្ច័យកសាងមានចំនួន</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {currentDayDonors.length > 0 ? (
                        formatRiel(annKasangR)
                      ) : (
                        <InlinePaperCell
                          numeric
                          value={currentBelaRow.kasangRiel}
                          display={formatRiel(currentBelaRow.kasangRiel)}
                          align="right"
                          disabled={isDocLocked}
                          isMobile={isMobile}
                          onCommit={(num) => updateCurrentKnyBelaField('kasangRiel', num)}
                        />
                      )}
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right', fontWeight: 700 }}>
                      {currentDayDonors.length > 0 ? (
                        formatUsd(annKasangU)
                      ) : (
                        <InlinePaperCell
                          numeric
                          allowDecimal
                          value={currentBelaRow.kasangUsd}
                          display={formatUsd(currentBelaRow.kasangUsd)}
                          align="right"
                          disabled={isDocLocked}
                          isMobile={isMobile}
                          onCommit={(num) => updateCurrentKnyBelaField('kasangUsd', num)}
                        />
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>២</td>
                    <td>បច្ច័យបង្សុកូលមានចំនួន</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.bangsukolRiel}
                        display={formatRiel(currentBelaRow.bangsukolRiel)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentKnyBelaField('bangsukolRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        allowDecimal
                        value={currentBelaRow.bangsukolUsd}
                        display={formatUsd(currentBelaRow.bangsukolUsd)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentKnyBelaField('bangsukolUsd', num)}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center' }}>៣</td>
                    <td>បច្ច័យរាប់បាត្រ + ភ្នំខ្សាច់ មានចំនួន</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        value={currentBelaRow.phnomKhsachRiel}
                        display={formatRiel(currentBelaRow.phnomKhsachRiel)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentKnyBelaField('phnomKhsachRiel', num)}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>និង</td>
                    <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                      <InlinePaperCell
                        numeric
                        allowDecimal
                        value={currentBelaRow.phnomKhsachUsd}
                        display={formatUsd(currentBelaRow.phnomKhsachUsd)}
                        align="right"
                        disabled={isDocLocked}
                        isMobile={isMobile}
                        onCommit={(num) => updateCurrentKnyBelaField('phnomKhsachUsd', num)}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                      សរុបទាំងអស់មានចំនួន
                    </td>
                    <td
                      className="oa-cer-num oa-col-bal-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatRiel(
                        annKasangR +
                          (Number(currentBelaRow.bangsukolRiel) || 0) +
                          (Number(currentBelaRow.phnomKhsachRiel) || 0)
                      )}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>និង</td>
                    <td
                      className="oa-cer-num oa-col-bal-total"
                      style={{ textAlign: 'right', fontWeight: 700 }}
                    >
                      {formatUsd(
                        Number(
                          (
                            annKasangU +
                            (Number(currentBelaRow.bangsukolUsd) || 0) +
                            (Number(currentBelaRow.phnomKhsachUsd) || 0)
                          ).toFixed(2)
                        )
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
                របាយការណ៍ប្រៀបធៀប ស្ដីពី ប្រាក់ចំណូលបុណ្យចូលឆ្នាំប្រពៃណីជាតិខ្មែរ ({knyCompYearAKh}–{knyCompYearBKh})
              </h1>

              <table className="oa-cer-table oa-cer-dense">
                <thead>
                  <tr>
                    <th rowSpan={2}>ឆ្នាំ</th>
                    <th colSpan={2} className="oa-col-inc-head">បច្ច័យកសាង</th>
                    <th colSpan={2} className="oa-col-inc-head">ភ្នំខ្សាច់+រាប់បាត្រ</th>
                    <th colSpan={2} className="oa-col-inc-head">បង្សុកូល</th>
                    <th colSpan={2} className="oa-col-bal-head">សរុបប្រចាំឆ្នាំ</th>
                  </tr>
                  <tr>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លារ</th>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លារ</th>
                    <th className="oa-col-inc-head">រៀល</th>
                    <th className="oa-col-inc-head">ដុល្លារ</th>
                    <th className="oa-col-bal-head">រៀល</th>
                    <th className="oa-col-bal-head">ដុល្លារ</th>
                  </tr>
                </thead>
                <tbody>
                  {knyCompRows.map((r, i) => (
                    <tr key={`${r.year}-${i}`}>
                      <td className="oa-cer-date" style={{ textAlign: 'center', fontWeight: 700 }}>
                        {r.year}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatRiel(r.kasangRiel)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatUsd(r.kasangUsd)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatRiel(r.phnomKhsachRiel)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatUsd(r.phnomKhsachUsd)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatRiel(r.bangsukolRiel)}
                      </td>
                      <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>
                        {formatUsd(r.bangsukolUsd)}
                      </td>
                      <td
                        className="oa-cer-num oa-col-bal-total"
                        style={{ textAlign: 'right', fontWeight: 700 }}
                      >
                        {formatRiel(r.totalRiel)}
                      </td>
                      <td
                        className="oa-cer-num oa-col-bal-total"
                        style={{ textAlign: 'right', fontWeight: 700 }}
                      >
                        {formatUsd(r.totalUsd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
                  value={
                    kny.solarDate ||
                    (activeYear === '2025'
                      ? 'វត្តខេមវ័ន, ថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥'
                      : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែមេសា ឆ្នាំ${activeYearKh}`)
                  }
                  display={
                    kny.solarDate ||
                    (activeYear === '2025'
                      ? 'វត្តខេមវ័ន, ថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥'
                      : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែមេសា ឆ្នាំ${activeYearKh}`)
                  }
                  align="center"
                  disabled={isDocLocked}
                  isMobile={isMobile}
                  onCommit={(val) =>
                    mutateAppState((d) => {
                      const targetKny = ensureMutableKny(d);
                      targetKny.solarDate = val;
                    })
                  }
                />
              </div>
              <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                អ្នកធ្វើរបាយការណ៍
              </div>
              <div className="oa-sig-name-shift-right" style={{ marginTop: '40px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
            </div>
          </div>
        </A4SheetScaler>

        <QuickAddDonorModal
          isOpen={addDonorModal?.ceremony === 'khmer_new_year'}
          onClose={() => setAddDonorModal(null)}
          contextLabel={`ចូលឆ្នាំខ្មែរ • ${activeDayKey}`}
          initialName={addDonorModal?.initialName || ''}
          existingDonors={allKnyDonors}
          supportQr={false}
          onSubmitDonorBatch={handleSubmitKnyDonorBatch}
        />

        {isMobile && editingRow?.kind === 'kny_donor' && (() => {
          const idx = currentDayDonors.findIndex((it) => it.id === editingRow.id);
          const prevItem = idx > 0 ? currentDayDonors[idx - 1] : null;
          const nextItem = idx >= 0 && idx < currentDayDonors.length - 1 ? currentDayDonors[idx + 1] : null;
          return (
            <MobileBottomSheetEditor
              isOpen
              activeKey={editingRow.id}
              title="កែសប្បុរសជន"
              rowBadge={idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)} • ${activeDayKey}` : activeDayKey}
              icon={<Pencil size={15} strokeWidth={2.2} />}
              onClose={cancelEditingRow}
              onSave={() => commitKnyRow()}
              onPrev={() => prevItem && startKnyDonorEdit(prevItem, editingRow.focusField || 'name')}
              onNext={() => nextItem && startKnyDonorEdit(nextItem, editingRow.focusField || 'name')}
              hasPrev={Boolean(prevItem)}
              hasNext={Boolean(nextItem)}
              onDelete={!isDocLocked ? () => handleDeleteKnyDonor(editingRow.id) : null}
            >
              <MobileSheetTextInput
                label="ឈ្មោះសប្បុរសជន"
                value={editingRow.draft.name}
                placeholder="ឈ្មោះសប្បុរសជន..."
                autoFocus={editingRow.focusField === 'name'}
                onEnter={() => commitKnyRow()}
                onChange={(val) => updateRowDraft({ name: val })}
              />
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="ប្រាក់រៀល (៛)"
                  value={editingRow.draft.amountRiel}
                  currency="៛"
                  autoFocus={editingRow.focusField === 'amountRiel'}
                  onEnter={() => commitKnyRow()}
                  onChangeRaw={(raw) => updateRowDraft({ amountRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="ប្រាក់ដុល្លារ ($)"
                  allowDecimal
                  value={editingRow.draft.amountUsd}
                  currency="$"
                  autoFocus={editingRow.focusField === 'amountUsd'}
                  onEnter={() => commitKnyRow()}
                  onChangeRaw={(raw) => updateRowDraft({ amountUsd: raw })}
                />
              </div>
              <MobileSheetTextInput
                label="សម្គាល់"
                value={editingRow.draft.note}
                placeholder="សម្គាល់..."
                autoFocus={editingRow.focusField === 'note'}
                onEnter={() => commitKnyRow()}
                onChange={(val) => updateRowDraft({ note: val })}
              />
            </MobileBottomSheetEditor>
          );
        })()}

        {isMobile && editingRow?.kind === 'kny_bela' && (() => {
          const idx = belaRows.findIndex((it) => it.id === editingRow.id);
          const prevItem = !editingRow.isNew && idx > 0 ? belaRows[idx - 1] : null;
          const nextItem = !editingRow.isNew && idx >= 0 && idx < belaRows.length - 1 ? belaRows[idx + 1] : null;
          return (
            <MobileBottomSheetEditor
              isOpen
              activeKey={editingRow.id}
              title={editingRow.isNew ? 'បន្ថែមថ្ងៃបុណ្យចូលឆ្នាំ' : 'កែបញ្ជីសង្ខេបចូលឆ្នាំ'}
              rowBadge={editingRow.isNew ? 'ជួរថ្មី' : idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)}` : ''}
              icon={
                editingRow.isNew ? (
                  <PlusCircle size={16} strokeWidth={2.2} />
                ) : (
                  <Pencil size={15} strokeWidth={2.2} />
                )
              }
              onClose={cancelEditingRow}
              onSave={() => commitKnyRow()}
              onPrev={
                !editingRow.isNew
                  ? () => prevItem && startKnyBelaEdit(prevItem, editingRow.focusField || 'kasangRiel')
                  : null
              }
              onNext={
                !editingRow.isNew
                  ? () => nextItem && startKnyBelaEdit(nextItem, editingRow.focusField || 'kasangRiel')
                  : null
              }
              hasPrev={Boolean(prevItem)}
              hasNext={Boolean(nextItem)}
              onDelete={
                !editingRow.isNew && editingRow.isCustomRow
                  ? () => handleDeleteKnyBelaRow(editingRow.id)
                  : null
              }
            >
              <div className="oa-mbs-grid-2">
                <MobileSheetTextInput
                  label="ឈ្មោះថ្ងៃ / ផ្នែក"
                  value={editingRow.draft.dayLabel}
                  placeholder="ឧ. ថ្ងៃទី ១"
                  onEnter={() => commitKnyRow()}
                  onChange={(val) => updateRowDraft({ dayLabel: val })}
                />
                <MobileSheetTextInput
                  label="ថ្ងៃ ខែ ឆ្នាំ"
                  value={editingRow.draft.date}
                  placeholder="ឧ. ១៤ មេសា ២០២៦"
                  onEnter={() => commitKnyRow()}
                  onChange={(val) => updateRowDraft({ date: val })}
                />
              </div>
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="កសាង (រៀល)"
                  value={editingRow.draft.kasangRiel}
                  currency="៛"
                  onEnter={() => commitKnyRow()}
                  onChangeRaw={(raw) => updateRowDraft({ kasangRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="កសាង ($)"
                  allowDecimal
                  value={editingRow.draft.kasangUsd}
                  currency="$"
                  onEnter={() => commitKnyRow()}
                  onChangeRaw={(raw) => updateRowDraft({ kasangUsd: raw })}
                />
              </div>
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="បង្សុកូល (រៀល)"
                  value={editingRow.draft.bangsukolRiel}
                  currency="៛"
                  onEnter={() => commitKnyRow()}
                  onChangeRaw={(raw) => updateRowDraft({ bangsukolRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="បង្សុកូល ($)"
                  allowDecimal
                  value={editingRow.draft.bangsukolUsd}
                  currency="$"
                  onEnter={() => commitKnyRow()}
                  onChangeRaw={(raw) => updateRowDraft({ bangsukolUsd: raw })}
                />
              </div>
              <div className="oa-mbs-grid-2">
                <MobileSheetMoneyInput
                  label="រាប់បាត្រ+ភ្នំខ្សាច់ (រៀល)"
                  value={editingRow.draft.phnomKhsachRiel}
                  currency="៛"
                  onEnter={() => commitKnyRow()}
                  onChangeRaw={(raw) => updateRowDraft({ phnomKhsachRiel: raw })}
                />
                <MobileSheetMoneyInput
                  label="រាប់បាត្រ+ភ្នំខ្សាច់ ($)"
                  allowDecimal
                  value={editingRow.draft.phnomKhsachUsd}
                  currency="$"
                  onEnter={() => commitKnyRow()}
                  onChangeRaw={(raw) => updateRowDraft({ phnomKhsachUsd: raw })}
                />
              </div>
            </MobileBottomSheetEditor>
          );
        })()}

        {isMobile && editingRow?.kind === 'kny_expense' && (
          <MobileBottomSheetEditor
            isOpen
            activeKey="kny_expense"
            title="កែចំណាយបុណ្យចូលឆ្នាំ"
            rowBadge={`ឆ្នាំ ${activeYearKh}`}
            icon={<Pencil size={15} strokeWidth={2.2} />}
            onClose={cancelEditingRow}
            onSave={() => commitKnyRow()}
          >
            <MobileSheetTextInput
              label="បរិយាយចំណាយ"
              value={editingRow.draft.expenseNote}
              onEnter={() => commitKnyRow()}
              onChange={(val) => updateRowDraft({ expenseNote: val })}
            />
            <div className="oa-mbs-grid-2">
              <MobileSheetMoneyInput
                label="ចំណាយ (រៀល)"
                value={editingRow.draft.expenseRiel}
                currency="៛"
                onEnter={() => commitKnyRow()}
                onChangeRaw={(raw) => updateRowDraft({ expenseRiel: raw })}
              />
              <MobileSheetMoneyInput
                label="ចំណាយ ($)"
                allowDecimal
                value={editingRow.draft.expenseUsd}
                currency="$"
                onEnter={() => commitKnyRow()}
                onChangeRaw={(raw) => updateRowDraft({ expenseUsd: raw })}
              />
            </div>
          </MobileBottomSheetEditor>
        )}
      </div>
    );
  }

  // ==========================================================================
  // 4. [ 🕯️ ឆេងម៉េង ] (Portrait) & Custom Ceremonies
  // ==========================================================================
  const customList = Array.isArray(ceremonies?.customList) ? ceremonies.customList : [];
  const customCeremony = customList.find((c) => c.id === resolvedSubTab) || null;
  const isCustomCeremony = Boolean(customCeremony);
  const ceremonyKey = isCustomCeremony ? customCeremony.id : 'cheng_meng';
  const ceremony = isCustomCeremony ? customCeremony : ceremonies[ceremonyKey];
  const isKny = false;
  const ceremonyIcon = isCustomCeremony ? ceremony.icon || '🪷' : '🕯️';
  const ceremonyShortTitle =
    ceremony?.shortTitle || (isCustomCeremony ? 'ពិធីបុណ្យ' : 'ឆេងម៉េង');
  const ceremonyOrientation = isCustomCeremony
    ? ceremony.orientation === 'landscape'
      ? 'landscape'
      : 'portrait'
    : 'portrait';

  const simpleDocMode =
    ceremony?.docMode === 'bela_all'
      ? 'bela_all'
      : ceremony?.docMode === 'year_comparison' || ceremony?.docMode === 'comparison_24_25'
        ? 'year_comparison'
        : 'donors';
  const effectiveCeremonyOrientation =
    simpleDocMode === 'donors' || simpleDocMode === 'year_comparison'
      ? 'landscape'
      : ceremonyOrientation;

  const getTargetCeremony = (draft) => {
    if (isCustomCeremony) {
      return (draft.ceremonies.customList || []).find((c) => c.id === ceremonyKey) || null;
    }
    return draft.ceremonies[ceremonyKey] || null;
  };

  const simpleDonors = Array.isArray(ceremony?.donors) ? ceremony.donors : [];
  const simpleDupDonorIds = findDuplicateDonorIdsInList(simpleDonors);
  const simpleDonorTotals = simpleDonors.reduce(
    (acc, d) => {
      acc.riel += Number(d.amountRiel) || 0;
      acc.usd = Number((acc.usd + (Number(d.amountUsd) || 0)).toFixed(2));
      return acc;
    },
    { riel: 0, usd: 0 }
  );

  const totals = (ceremony?.items || []).reduce(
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

  const commitSimpleRow = (rowState = editingRowRef.current) => {
    const target = rowState || editingRowRef.current;
    if (!target || editingRowRef.current !== target) {
      if (!editingRowRef.current) setEditingRowState(null);
      return false;
    }
    editingRowRef.current = null;
    if (isHistoricalLocked) {
      setEditingRowState(null);
      return false;
    }
    const { kind, id, draft } = target;
    if (kind === 'simple_item') {
      const incR = parseLiveCommaNumber(draft.incomeRiel, false);
      const incU = parseLiveCommaNumber(draft.incomeUsd, true);
      const expR = parseLiveCommaNumber(draft.expenseRiel, false);
      const expU = parseLiveCommaNumber(draft.expenseUsd, true);
      const isExp = expR > 0 || expU > 0 || (draft.type === 'expense' && incR === 0 && incU === 0);
      mutateAppState((d) => {
        const targetCer = getTargetCeremony(d);
        if (!targetCer) return;
        const item = (targetCer.items || []).find((x) => x.id === id);
        if (!item) return;
        item.date = draft.date.trim() || getTodayDDMMYYYY();
        item.description = draft.description.trim();
        item.type = isExp ? 'expense' : 'income';
        item.amountRiel = isExp ? expR : incR;
        item.amountUsd = isExp ? expU : incU;
      });
    } else if (kind === 'simple_donor') {
      mutateAppState((d) => {
        const targetCer = getTargetCeremony(d);
        if (!targetCer) return;
        const donor = (targetCer.donors || []).find((x) => x.id === id);
        if (!donor) return;
        donor.name = draft.name.trim();
        donor.amountRiel = parseLiveCommaNumber(draft.amountRiel, false);
        donor.amountUsd = parseLiveCommaNumber(draft.amountUsd, true);
        donor.note = draft.note.trim();
      });
    }
    setEditingRowState(null);
    return true;
  };
  activeCommitRef.current = commitSimpleRow;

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
    if (isDocLocked) return;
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

  const startSimpleDonorEdit = (donor, focusField) => {
    if (isHistoricalLocked) return;
    if (editingRow?.kind === 'simple_donor' && editingRow.id === donor.id) return;
    if (editingRow) commitSimpleRow(editingRow);
    setEditingRow({
      kind: 'simple_donor',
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

  const switchSimpleDocMode = (targetMode) => {
    if (editingRow) commitSimpleRow(editingRow);
    mutateAppState((d) => {
      const target = getTargetCeremony(d);
      if (target) target.docMode = targetMode;
    });
  };

  const handleSubmitSimpleDonorBatch = (donorsList = []) => {
    if (isHistoricalLocked || !Array.isArray(donorsList) || donorsList.length === 0) return;
    if (editingRow) commitSimpleRow(editingRow);
    const targetMode = isAssistantDonorOnly ? 'donors' : (addDonorModal?.targetMode || simpleDocMode);
    const todayStr = getTodayDDMMYYYY();
    let lastId = '';
    mutateAppState((d) => {
      const target = getTargetCeremony(d);
      if (!target) return;
      if (targetMode === 'donors') {
        if (!Array.isArray(target.donors)) target.donors = [];
        donorsList.forEach((entry, idx) => {
          const newId = `${ceremonyKey}-donor-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
          lastId = newId;
          target.donors.push({
            id: newId,
            name: String(entry.name || '').trim(),
            amountRiel: Number(entry.amountRiel) || 0,
            amountUsd: Number(entry.amountUsd) || 0,
            note: String(entry.note || '').trim()
          });
        });
        target.docMode = 'donors';
      } else {
        if (!Array.isArray(target.items)) target.items = [];
        donorsList.forEach((entry, idx) => {
          const newId = `${ceremonyKey}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
          lastId = newId;
          target.items.push({
            id: newId,
            date: todayStr,
            category: 'បញ្ជីបេឡា (កសាង)',
            description: String(entry.name || '').trim(),
            type: entry.type === 'expense' ? 'expense' : 'income',
            amountRiel: Number(entry.amountRiel) || 0,
            amountUsd: Number(entry.amountUsd) || 0
          });
        });
        target.docMode = 'bela_all';
      }
    });
    if (lastId) jumpToDonorRow(lastId);
  };

  const handleDeleteSimple = (id) => {
    if (isDocLocked) return;
    if (editingRow?.kind === 'simple_item' && editingRow.id === id) setEditingRow(null);
    mutateAppState((d) => {
      const target = getTargetCeremony(d);
      if (!target) return;
      target.items = (target.items || []).filter((x) => x.id !== id);
    });
  };

  const handleDeleteSimpleDonor = (id) => {
    if (isDocLocked) return;
    if (editingRow?.kind === 'simple_donor' && editingRow.id === id) setEditingRow(null);
    mutateAppState((d) => {
      const target = getTargetCeremony(d);
      if (!target) return;
      target.donors = (target.donors || []).filter((x) => x.id !== id);
    });
  };

  const allSimpleDonors = [
    ...simpleDonors.map((d, dIdx) => ({
      id: d.id,
      rowNumber: dIdx + 1,
      name: d.name || '',
      note: d.note || '',
      amountRiel: Number(d.amountRiel) || 0,
      amountUsd: Number(d.amountUsd) || 0,
      bucketKey: `${ceremonyKey}:donors`,
      bucketLabel: 'ឈ្មោះសប្បុរសជន',
      targetMode: 'donors'
    })),
    ...(ceremony?.items || []).map((item) => ({
      id: item.id,
      name: item.description || '',
      note: item.date || '',
      amountRiel: Number(item.amountRiel) || 0,
      amountUsd: Number(item.amountUsd) || 0,
      bucketKey: `${ceremonyKey}:bela_all`,
      bucketLabel: 'បញ្ជីសង្ខេប',
      targetMode: 'bela_all'
    }))
  ];

  const simpleHeaderControls = (
    <div className="oa-paper-toolbar-controls">
      {ceremonySwitcherEl}
      {isCustomCeremony && !isHistoricalLocked && onRequestEditCeremony && (
        <button
          type="button"
          className="oa-cer-edit-meta-btn"
          onClick={() => onRequestEditCeremony(ceremony)}
          title="កែឈ្មោះ Icon ឬទិសក្រដាស A4 របស់ពិធីបុណ្យនេះ"
        >
          ✏️ កែឈ្មោះ/ទិសក្រដាស
        </button>
      )}
    </div>
  );

  const simpleTopSearchBar = (
    <CeremonyDonorSearchBar
      query={searchQuery}
      onQueryChange={setSearchQuery}
      allDonors={allSimpleDonors}
      activeBucketKey={`${ceremonyKey}:${simpleDocMode === 'donors' ? 'donors' : 'bela_all'}`}
      bucketIcon={ceremonyIcon}
      bucketUnitLabel="បញ្ជី"
      totalBucketsCount={2}
      placeholder={
        isMobile
          ? 'ស្វែងរកឈ្មោះសប្បុរសជន...'
          : `ស្វែងរកឈ្មោះក្នុង${ceremonyShortTitle} (ស្គាល់សំឡេង ភ/ផ/ព/ប, ន/ណ, ល/ឡ...)`
      }
      onSelectResult={(item) => {
        if (editingRow) commitSimpleRow(editingRow);
        const destMode = item.targetMode || 'bela_all';
        if (simpleDocMode !== destMode) {
          switchSimpleDocMode(destMode);
        }
        jumpToDonorRow(item.id);
      }}
      canQuickAdd={!isHistoricalLocked}
      onQuickAddFromSearch={(typedName) => {
        if (editingRow) commitSimpleRow(editingRow);
        setAddDonorModal({ ceremony: ceremonyKey, targetMode: 'donors', initialName: typedName });
      }}
    />
  );

  // Mobile Smart Center Button: Scan & add directly into active simple ceremony sheet
  mobileCenterHandlerRef.current = () => {
    if (isHistoricalLocked) return;
    if (editingRow) commitSimpleRow(editingRow);
    const targetMode = simpleDocMode === 'bela_all' ? 'bela_all' : 'donors';
    if (simpleDocMode === 'year_comparison') {
      switchSimpleDocMode('donors');
    }
    setAddDonorModal({ ceremony: ceremonyKey, targetMode, initialName: '' });
  };

  const simpleLeftEdgeTabs =
    isMobile || isHistoricalLocked || simpleDocMode === 'year_comparison' ? null : (
      <div className="oa-paper-edge-stack">
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-add-row"
          onClick={(e) => {
            e.stopPropagation();
            if (editingRow) commitSimpleRow(editingRow);
            setAddDonorModal({
              ceremony: ceremonyKey,
              targetMode: simpleDocMode === 'donors' ? 'donors' : 'bela_all',
              initialName: ''
            });
          }}
          title={
            simpleDocMode === 'donors'
              ? `បញ្ចូលឈ្មោះសប្បុរសជនថ្មី (${ceremonyShortTitle})`
              : `បញ្ចូលជួរចំណូល-ចំណាយថ្មី (${ceremonyShortTitle})`
          }
        >
          <span className="oa-edge-btn-plus" aria-hidden="true">+</span>
          <span className="oa-edge-btn-label">
            {simpleDocMode === 'donors' ? 'សប្បុរសជន' : 'បន្ថែមជួរ'}
          </span>
        </button>
      </div>
    );

  const simpleRightEdgeTabs = (
    <div className="oa-paper-edge-stack">
      {simpleDocMode === 'donors' ? (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-request"
          onClick={(e) => {
            e.stopPropagation();
            switchSimpleDocMode('bela_all');
          }}
          title={`មើលទម្រង់សង្ខេប (${ceremonyShortTitle})`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">📊</span>
          <span className="oa-edge-btn-label">បញ្ជីសង្ខេប</span>
        </button>
      ) : simpleDocMode === 'year_comparison' ? (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-back"
          onClick={(e) => {
            e.stopPropagation();
            switchSimpleDocMode('bela_all');
          }}
          title={`ត្រឡប់ទៅបញ្ជីសង្ខេប (${ceremonyShortTitle})`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
          <span className="oa-edge-btn-label">ត្រឡប់</span>
        </button>
      ) : (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-back"
          onClick={(e) => {
            e.stopPropagation();
            switchSimpleDocMode('donors');
          }}
          title={`ត្រឡប់ទៅបញ្ជីឈ្មោះសប្បុរសជន (${ceremonyShortTitle})`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">↩️</span>
          <span className="oa-edge-btn-label">ត្រឡប់</span>
        </button>
      )}

      {simpleDocMode === 'year_comparison' ? (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-request"
          onClick={(e) => {
            e.stopPropagation();
            switchSimpleDocMode('donors');
          }}
          title={`បើកបញ្ជីឈ្មោះសប្បុរសជន (${ceremonyShortTitle})`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">👥</span>
          <span className="oa-edge-btn-label">សប្បុរសជន</span>
        </button>
      ) : (
        <button
          type="button"
          className="oa-paper-edge-toggle-btn oa-edge-mode-eom"
          onClick={(e) => {
            e.stopPropagation();
            switchSimpleDocMode('year_comparison');
          }}
          title={`មើលរបាយការណ៍ប្រៀបធៀបកើន/ថយប្រចាំឆ្នាំ (${ceremonyShortTitle})`}
        >
          <span className="oa-edge-btn-icon" aria-hidden="true">📈</span>
          <span className="oa-edge-btn-label">កើន/ថយ</span>
        </button>
      )}
    </div>
  );

  const simpleCompCatalog = buildSimpleCeremonyComparisonCatalog(
    yearsArchive,
    ceremonyKey,
    ceremony,
    activeYear,
    isCustomCeremony
  );
  const [simpleCompYearA, simpleCompYearB] = resolveComparisonPair(
    ceremonyKey,
    simpleCompCatalog.years
  );
  const simpleCompYearAKh = toKhmerDigits(simpleCompYearA);
  const simpleCompYearBKh = toKhmerDigits(simpleCompYearB);
  const simpleCompRows = buildSimpleCeremonyComparisonRows(
    simpleCompCatalog.byYear[simpleCompYearA],
    simpleCompCatalog.byYear[simpleCompYearB],
    simpleCompYearA,
    simpleCompYearB
  );
  const simpleComparisonBar =
    simpleDocMode === 'year_comparison' ? (
      <YearComparisonBar
        availableYears={simpleCompCatalog.years}
        yearA={simpleCompYearA}
        yearB={simpleCompYearB}
        activeYear={activeYear}
        onSelectPair={(a, b) => setComparisonPair(ceremonyKey, a, b)}
      />
    ) : null;

  const simpleYearSuffix =
    String(ceremony.name || '').includes(activeYearKh) ||
    String(ceremony.name || '').includes(activeYear)
      ? ''
      : ` ឆ្នាំ${activeYearKh}`;

  const simpleCompDisplayName =
    ceremonyKey === 'cheng_meng'
      ? 'បុណ្យឆេងម៉េង'
      : ceremonyShortTitle.startsWith('បុណ្យ') || ceremonyShortTitle.startsWith('ពិធី')
        ? ceremonyShortTitle
        : `ពិធីបុណ្យ${ceremonyShortTitle}`;

  const simpleExportTitle =
    simpleDocMode === 'year_comparison'
      ? `របាយការណ៍ប្រៀបធៀបប្រាក់ចំណូល-ចំណាយ${simpleCompDisplayName} (${simpleCompYearAKh}-${simpleCompYearBKh})`
      : simpleDocMode === 'donors'
        ? `បញ្ជីឈ្មោះសប្បុរសជន ${ceremony.name}${simpleYearSuffix}`
        : `បញ្ជីបេឡាចំណូល-ចំណាយ ${ceremony.name}${simpleYearSuffix}`;

  const simpleMobileSubModeBar = !isMobile ? null : (
    <div
      className="oa-m-seg-control"
      role="tablist"
      aria-label={`ប្ដូរទម្រង់${ceremonyShortTitle}`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={simpleDocMode === 'donors'}
        className={`oa-m-seg-btn ${simpleDocMode === 'donors' ? 'oa-is-active' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          switchSimpleDocMode('donors');
        }}
      >
        <Users size={14} strokeWidth={2.2} />
        <span>សប្បុរសជន</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={simpleDocMode === 'bela_all'}
        className={`oa-m-seg-btn ${simpleDocMode === 'bela_all' ? 'oa-is-active' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          switchSimpleDocMode('bela_all');
        }}
      >
        <ClipboardList size={14} strokeWidth={2.2} />
        <span>សង្ខេប</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={simpleDocMode === 'year_comparison'}
        className={`oa-m-seg-btn ${simpleDocMode === 'year_comparison' ? 'oa-is-active' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          switchSimpleDocMode('year_comparison');
        }}
      >
        <TrendingUp size={14} strokeWidth={2.2} />
        <span>កើន/ថយ</span>
      </button>
    </div>
  );

  const isAddingToSimpleDonorSheet = (addDonorModal?.targetMode || simpleDocMode) === 'donors';

  return (
    <div
      className="oa-split-layout oa-paper-only"
      onClick={() => {
        if (!isMobile && editingRow) commitSimpleRow(editingRow);
      }}
    >
      <A4SheetScaler
        title={simpleExportTitle}
        pdfFileName={`${simpleExportTitle}.pdf`}
        orientation={effectiveCeremonyOrientation}
        headerControls={simpleHeaderControls}
        paperTopBar={simpleComparisonBar || simpleTopSearchBar}
        paperLeftControl={simpleLeftEdgeTabs}
        paperLeftVariant="tabs"
        paperSideControl={simpleRightEdgeTabs}
        mobileSubModeBar={simpleMobileSubModeBar}
      >
        <WatKhemavanHeader
          leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
          leftCentered={true}
          leftIsMoulFirst={true}
        />

        <h1 className="oa-a4-doc-title" style={{ marginTop: '2px' }}>
          {simpleDocMode === 'year_comparison'
            ? `របាយការណ៍ប្រៀបធៀប ស្ដីពី ប្រាក់ចំណូល-ចំណាយ${simpleCompDisplayName} (${simpleCompYearAKh}–${simpleCompYearBKh})`
            : simpleDocMode === 'donors'
              ? `បញ្ជីបេឡា ឈ្មោះសប្បុរសជន ${ceremony.name}`
              : `បញ្ជីបេឡាចំណូល-ចំណាយ ${ceremony.name}`}
        </h1>

        {simpleDocMode === 'year_comparison' ? (
          <table className="oa-cer-table oa-cer-dense">
            <thead>
              <tr>
                <th rowSpan={2}>ឆ្នាំ</th>
                <th colSpan={2} className="oa-col-inc-head">ចំណូលសរុប</th>
                <th colSpan={2} className="oa-col-exp-head">ចំណាយសរុប</th>
                <th colSpan={2} className="oa-col-bal-head">នៅសល់សុទ្ធ</th>
              </tr>
              <tr>
                <th className="oa-col-inc-head">រៀល</th>
                <th className="oa-col-inc-head">ដុល្លារ</th>
                <th className="oa-col-exp-head">រៀល</th>
                <th className="oa-col-exp-head">ដុល្លារ</th>
                <th className="oa-col-bal-head">រៀល</th>
                <th className="oa-col-bal-head">ដុល្លារ</th>
              </tr>
            </thead>
            <tbody>
              {simpleCompRows.map((r, i) => (
                <tr key={`${r.year}-${i}`}>
                  <td className="oa-cer-date" style={{ textAlign: 'center', fontWeight: 700 }}>{r.year}</td>
                  <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>{formatRiel(r.incomeRiel)}</td>
                  <td className="oa-cer-num oa-col-inc" style={{ textAlign: 'right' }}>{formatUsd(r.incomeUsd)}</td>
                  <td className="oa-cer-num oa-col-exp" style={{ textAlign: 'right' }}>{formatRiel(r.expenseRiel)}</td>
                  <td className="oa-cer-num oa-col-exp" style={{ textAlign: 'right' }}>{formatUsd(r.expenseUsd)}</td>
                  <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(r.netRiel)}</td>
                  <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(r.netUsd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : simpleDocMode === 'donors' ? (
          <table className="oa-cer-table">
            <thead>
              <tr>
                <th rowSpan={2} style={{ width: '46px' }}>
                  ល.រ
                </th>
                <th rowSpan={2}>បរិយាយ (គោត្តនាម-នាម)</th>
                <th colSpan={2} className="oa-col-inc-head">ចំណូល</th>
                <th colSpan={2} className="oa-col-exp-head">ចំណាយ</th>
                <th colSpan={2} className="oa-col-bal-head">នៅសល់ / សម្គាល់</th>
              </tr>
              <tr>
                <th className="oa-col-inc-head" style={{ width: '122px' }}>រៀល</th>
                <th className="oa-col-inc-head" style={{ width: '85px' }}>ដុល្លារ $</th>
                <th className="oa-col-exp-head" style={{ width: '95px' }}>រៀល</th>
                <th className="oa-col-exp-head" style={{ width: '75px' }}>ដុល្លារ $</th>
                <th className="oa-col-bal-head" style={{ width: '122px' }}>រៀល</th>
                <th style={{ width: '135px' }}>សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              {simpleDonors.map((d, idx) => {
                const isEditing =
                  !isMobile && editingRow?.kind === 'simple_donor' && editingRow.id === d.id;
                const isHighlighted = highlightedDonorId === d.id;
                if (isEditing) {
                  return (
                    <tr
                      key={d.id}
                      data-donor-row-id={d.id}
                      className="oa-editing-active-row"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                      <td>
                        <InlineTextInput
                          value={editingRow.draft.name}
                          placeholder="គោត្តនាម-នាម..."
                          autoFocus={editingRow.focusField === 'name'}
                          onChange={(val) => updateRowDraft({ name: val })}
                          onKeyDown={handleSimpleKeyDown}
                        />
                      </td>
                      <td>
                        <InlineCommaInput
                          value={editingRow.draft.amountRiel}
                          placeholder="0"
                          autoFocus={editingRow.focusField === 'amountRiel'}
                          onChangeRaw={(raw) => updateRowDraft({ amountRiel: raw })}
                          onKeyDown={handleSimpleKeyDown}
                        />
                      </td>
                      <td>
                        <InlineCommaInput
                          allowDecimal
                          value={editingRow.draft.amountUsd}
                          placeholder="0"
                          autoFocus={editingRow.focusField === 'amountUsd'}
                          onChangeRaw={(raw) => updateRowDraft({ amountUsd: raw })}
                          onKeyDown={handleSimpleKeyDown}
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
                          onKeyDown={handleSimpleKeyDown}
                        />
                        {renderRowSaveCancel(
                          () => commitSimpleRow(),
                          () => handleDeleteSimpleDonor(d.id)
                        )}
                      </td>
                    </tr>
                  );
                }

                const isRowDup = simpleDupDonorIds.has(d.id);
                const isMobileSelected =
                  isMobile && editingRow?.kind === 'simple_donor' && editingRow.id === d.id;
                return (
                  <tr
                    key={d.id}
                    data-donor-row-id={d.id}
                    className={`oa-editable-data-row ${isHighlighted ? 'oa-donor-jump-highlight' : ''} ${
                      isRowDup ? 'oa-donor-dup-row' : ''
                    } ${isMobileSelected ? 'oa-m-row-selected' : ''}`}
                  >
                    <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                    <td
                      className={!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}
                      {...getCellTriggerProps(() => startSimpleDonorEdit(d, 'name'))}
                    >
                      {d.name || (
                        <span className="oa-inline-empty-placeholder oa-no-print">
                          វាយឈ្មោះសប្បុរសជន...
                        </span>
                      )}
                      {isRowDup && (
                        <span className="oa-dup-row-badge oa-no-print" title="ឈ្មោះ និងទឹកប្រាក់ជាន់គ្នាក្នុងតារាងនេះ">
                          🔴 ជាន់គ្នា
                        </span>
                      )}
                    </td>
                    <td
                      className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleDonorEdit(d, 'amountRiel'))}
                    >
                      {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                    </td>
                    <td
                      className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleDonorEdit(d, 'amountUsd'))}
                    >
                      {d.amountUsd ? formatUsd(d.amountUsd) : ''}
                    </td>
                    <td className="oa-cer-num oa-col-exp" />
                    <td className="oa-cer-num oa-col-exp" />
                    <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right' }}>
                      {d.amountRiel ? formatRiel(d.amountRiel) : ''}
                    </td>
                    <td
                      className={`oa-row-action-cell ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      {...getCellTriggerProps(() => startSimpleDonorEdit(d, 'note'))}
                    >
                      <span>{d.note}</span>
                      {!isHistoricalLocked && (
                        <button
                          type="button"
                          className="oa-row-delete-btn oa-no-print"
                          title="លុបជួរនេះ"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSimpleDonor(d.id);
                          }}
                        >
                          ×
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {simpleDonors.length === 0 && (
                <tr className="oa-no-print">
                  <td
                    colSpan={8}
                    style={{
                      textAlign: 'center',
                      padding: '18px 12px',
                      color: '#64748b',
                      fontStyle: 'italic'
                    }}
                  >
                    មិនទាន់មានឈ្មោះសប្បុរសជននៅឡើយទេ — ចុចប៊ូតុង «+ សប្បុរសជន» ឬស្កេនបញ្ជី ដើម្បីចាប់ផ្ដើមបញ្ចូលឈ្មោះសប្បុរសជន
                  </td>
                </tr>
              )}
              <tr>
                <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                  សរុបរួម ({ceremonyShortTitle})
                </td>
                <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatRiel(simpleDonorTotals.riel)}
                </td>
                <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatUsd(simpleDonorTotals.usd)}
                </td>
                <td className="oa-cer-num oa-col-exp-total" />
                <td className="oa-cer-num oa-col-exp-total" />
                <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatRiel(simpleDonorTotals.riel)}
                </td>
                <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatUsd(simpleDonorTotals.usd)}
                </td>
              </tr>
            </tbody>
          </table>
        ) : (
          <table className="oa-cer-table oa-cer-simple-bela">
            {effectiveCeremonyOrientation === 'portrait' ? (
              <colgroup>
                <col style={{ width: '4.3%' }} />
                <col style={{ width: '10.5%' }} />
                <col style={{ width: '25.2%' }} />
                <col style={{ width: '12.5%' }} />
                <col style={{ width: '7.5%' }} />
                <col style={{ width: '12.5%' }} />
                <col style={{ width: '7.5%' }} />
                <col style={{ width: '12.5%' }} />
                <col style={{ width: '7.5%' }} />
              </colgroup>
            ) : (
              <colgroup>
                <col style={{ width: '4.2%' }} />
                <col style={{ width: '12.8%' }} />
                <col style={{ width: '26.0%' }} />
                <col style={{ width: '11.5%' }} />
                <col style={{ width: '7.5%' }} />
                <col style={{ width: '11.5%' }} />
                <col style={{ width: '7.5%' }} />
                <col style={{ width: '11.5%' }} />
                <col style={{ width: '7.5%' }} />
              </colgroup>
            )}
            <thead>
              <tr>
                <th rowSpan={2}>ល.រ</th>
                <th rowSpan={2} className="oa-cer-date">
                  ថ្ងៃ ខែ ឆ្នាំ
                </th>
                <th rowSpan={2}>បរិយាយ</th>
                <th colSpan={2} className="oa-col-inc-head">ចំណូល</th>
                <th colSpan={2} className="oa-col-exp-head">ចំណាយ</th>
                <th colSpan={2} className="oa-col-bal-head">នៅសល់</th>
              </tr>
              <tr>
                <th className="oa-col-inc-head">រៀល</th>
                <th className="oa-col-inc-head">ដុល្លា</th>
                <th className="oa-col-exp-head">រៀល</th>
                <th className="oa-col-exp-head">ដុល្លា</th>
                <th className="oa-col-bal-head">រៀល</th>
                <th className="oa-col-bal-head">ដុល្លា</th>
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
                  !isMobile &&
                  editingRow?.kind === 'simple_item' &&
                  editingRow.id === item.id;
                const isHighlighted = highlightedDonorId === item.id;

                if (isEditing) {
                  return (
                    <tr
                      key={item.id}
                      data-donor-row-id={item.id}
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
                        {renderRowSaveCancel(
                          () => commitSimpleRow(),
                          () => handleDeleteSimple(item.id)
                        )}
                      </td>
                    </tr>
                  );
                }

                const isMobileSelected =
                  isMobile && editingRow?.kind === 'simple_item' && editingRow.id === item.id;
                return (
                  <tr
                    key={item.id}
                    data-donor-row-id={item.id}
                    className={`oa-editable-data-row ${isHighlighted ? 'oa-donor-jump-highlight' : ''} ${
                      isMobileSelected ? 'oa-m-row-selected' : ''
                    }`}
                  >
                    <td style={{ textAlign: 'center' }}>{toKhmerDigits(idx + 1)}</td>
                    <td
                      className={`oa-cer-date ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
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
                      className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'incomeRiel'))}
                    >
                      {isInc && item.amountRiel ? formatRiel(item.amountRiel) : ''}
                    </td>
                    <td
                      className={`oa-cer-num oa-col-inc ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'incomeUsd'))}
                    >
                      {isInc && item.amountUsd ? formatUsd(item.amountUsd) : ''}
                    </td>
                    <td
                      className={`oa-cer-num oa-col-exp ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'expenseRiel'))}
                    >
                      {!isInc && item.amountRiel ? formatRiel(item.amountRiel) : ''}
                    </td>
                    <td
                      className={`oa-cer-num oa-col-exp ${!isHistoricalLocked ? 'oa-inline-editable-cell' : ''}`}
                      style={{ textAlign: 'right' }}
                      {...getCellTriggerProps(() => startSimpleItemEdit(item, 'expenseUsd'))}
                    >
                      {!isInc && item.amountUsd ? formatUsd(item.amountUsd) : ''}
                    </td>
                    <td className="oa-cer-num oa-col-bal" style={{ textAlign: 'right' }}>
                      {item.runningRiel !== 0 ? formatRiel(item.runningRiel) : ''}
                    </td>
                    <td className="oa-row-action-cell oa-cer-num oa-col-bal" style={{ textAlign: 'right' }}>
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
              {(ceremony?.items || []).length === 0 && (
                <tr className="oa-no-print">
                  <td
                    colSpan={9}
                    style={{
                      textAlign: 'center',
                      padding: '18px 12px',
                      color: '#64748b',
                      fontStyle: 'italic'
                    }}
                  >
                    មិនទាន់មានទិន្នន័យនៅឡើយទេ — ចុចប៊ូតុង «+ បន្ថែមជួរ» ដើម្បីចាប់ផ្ដើមបញ្ចូលបញ្ជីចំណូល-ចំណាយ
                  </td>
                </tr>
              )}
              <tr>
                <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700 }}>
                  សរុបទាំងអស់ / នៅសល់សរុប
                </td>
                <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(totals.incR)}</td>
                <td className="oa-cer-num oa-col-inc-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(totals.incU)}</td>
                <td className="oa-cer-num oa-col-exp-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatRiel(totals.expR)}</td>
                <td className="oa-cer-num oa-col-exp-total" style={{ textAlign: 'right', fontWeight: 700 }}>{formatUsd(totals.expU)}</td>
                <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatRiel(totals.incR - totals.expR)}
                </td>
                <td className="oa-cer-num oa-col-bal-total" style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatUsd(Number((totals.incU - totals.expU).toFixed(2)))}
                </td>
              </tr>
            </tbody>
          </table>
        )}

        {simpleDocMode === 'donors' ? (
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
                  value={ceremony.solarDate || `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`}
                  display={ceremony.solarDate || `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`}
                  align="center"
                  disabled={isDocLocked}
                  isMobile={isMobile}
                  onCommit={(val) =>
                    mutateAppState((d) => {
                      const target = getTargetCeremony(d);
                      if (target) target.solarDate = val;
                    })
                  }
                />
              </div>
              <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
                អ្នកធ្វើរបាយការណ៍
              </div>
              <div className="oa-sig-name-shift-right" style={{ marginTop: '40px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
            </div>
          </div>
        ) : (
        <div className="oa-a4-signatures-grid" style={{ marginTop: '24px', fontSize: '13px' }}>
          <div>
            {isKny ? (
              <>
                <div>
                  <InlinePaperCell
                    value={
                      ceremony.lunarDate ||
                      (activeYear === '2025'
                        ? 'ថ្ងៃសុក្រ ៦រោច ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៨'
                        : 'ថ្ងៃ...... ខែ...... ឆ្នាំ...... ព.ស. ......')
                    }
                    display={
                      ceremony.lunarDate ||
                      (activeYear === '2025'
                        ? 'ថ្ងៃសុក្រ ៦រោច ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៨'
                        : 'ថ្ងៃ...... ខែ...... ឆ្នាំ...... ព.ស. ......')
                    }
                    align="center"
                    disabled={isDocLocked}
                    isMobile={isMobile}
                    onCommit={(val) =>
                      mutateAppState((d) => {
                        const target = getTargetCeremony(d);
                        if (target) target.lunarDate = val;
                      })
                    }
                  />
                </div>
                <div>
                  <InlinePaperCell
                    value={
                      ceremony.solarDate ||
                      (activeYear === '2025'
                        ? 'ត្រូវនឹងថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥'
                        : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`)
                    }
                    display={
                      ceremony.solarDate ||
                      (activeYear === '2025'
                        ? 'ត្រូវនឹងថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥'
                        : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`)
                    }
                    align="center"
                    disabled={isDocLocked}
                    isMobile={isMobile}
                    onCommit={(val) =>
                      mutateAppState((d) => {
                        const target = getTargetCeremony(d);
                        if (target) target.solarDate = val;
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
                    value={ceremony.solarDate || `វត្តខេមវ័ន, ឆ្នាំ${activeYearKh}`}
                    display={ceremony.solarDate || `វត្តខេមវ័ន, ឆ្នាំ${activeYearKh}`}
                    align="center"
                    disabled={isDocLocked}
                    isMobile={isMobile}
                    onCommit={(val) =>
                      mutateAppState((d) => {
                        const target = getTargetCeremony(d);
                        if (target) target.solarDate = val;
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
                <div>
                  {ceremony.lunarDate ||
                    (activeYear === '2025'
                      ? 'ថ្ងៃសុក្រ ៦រោច ខែចេត្រ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៨'
                      : 'ថ្ងៃ...... ខែ...... ឆ្នាំ...... ព.ស. ......')}
                </div>
                <div>
                  {ceremony.solarDate ||
                    (activeYear === '2025'
                      ? 'ត្រូវនឹងថ្ងៃទី១៨ ខែមេសា ឆ្នាំ២០២៥'
                      : `វត្តខេមវ័ន, ថ្ងៃទី...... ខែ...... ឆ្នាំ${activeYearKh}`)}
                </div>
              </>
            ) : (
              <div>{ceremony.solarDate || `វត្តខេមវ័ន, ឆ្នាំ${activeYearKh}`}</div>
            )}
            <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '4px' }}>
              អ្នកធ្វើតារាង
            </div>
            <div className="oa-sig-name-shift-right" style={{ marginTop: '44px', fontWeight: 700 }}>ភិក្ខុ យូ ផានិត</div>
          </div>
        </div>
        )}
      </A4SheetScaler>

      <QuickAddDonorModal
        isOpen={addDonorModal?.ceremony === ceremonyKey}
        onClose={() => setAddDonorModal(null)}
        contextLabel={
          isAddingToSimpleDonorSheet
            ? `${ceremonyShortTitle} • ឈ្មោះសប្បុរសជន`
            : ceremonyShortTitle
        }
        initialName={addDonorModal?.initialName || ''}
        existingDonors={allSimpleDonors}
        supportQr={false}
        supportTypeToggle={!isAddingToSimpleDonorSheet}
        onSubmitDonorBatch={handleSubmitSimpleDonorBatch}
      />

      {isMobile && editingRow?.kind === 'simple_donor' && (() => {
        const idx = simpleDonors.findIndex((it) => it.id === editingRow.id);
        const prevItem = idx > 0 ? simpleDonors[idx - 1] : null;
        const nextItem = idx >= 0 && idx < simpleDonors.length - 1 ? simpleDonors[idx + 1] : null;
        return (
          <MobileBottomSheetEditor
            isOpen
            activeKey={editingRow.id}
            title="កែសប្បុរសជន"
            rowBadge={idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)}` : ''}
            icon={<Pencil size={15} strokeWidth={2.2} />}
            onClose={cancelEditingRow}
            onSave={() => commitSimpleRow()}
            onPrev={() => prevItem && startSimpleDonorEdit(prevItem, editingRow.focusField || 'name')}
            onNext={() => nextItem && startSimpleDonorEdit(nextItem, editingRow.focusField || 'name')}
            hasPrev={Boolean(prevItem)}
            hasNext={Boolean(nextItem)}
            onDelete={!isDocLocked ? () => handleDeleteSimpleDonor(editingRow.id) : null}
          >
            <MobileSheetTextInput
              label="ឈ្មោះសប្បុរសជន"
              value={editingRow.draft.name}
              placeholder="ឈ្មោះសប្បុរសជន..."
              autoFocus={editingRow.focusField === 'name'}
              onEnter={() => commitSimpleRow()}
              onChange={(val) => updateRowDraft({ name: val })}
            />
            <div className="oa-mbs-grid-2">
              <MobileSheetMoneyInput
                label="ប្រាក់រៀល (៛)"
                value={editingRow.draft.amountRiel}
                currency="៛"
                autoFocus={editingRow.focusField === 'amountRiel'}
                onEnter={() => commitSimpleRow()}
                onChangeRaw={(raw) => updateRowDraft({ amountRiel: raw })}
              />
              <MobileSheetMoneyInput
                label="ប្រាក់ដុល្លារ ($)"
                allowDecimal
                value={editingRow.draft.amountUsd}
                currency="$"
                autoFocus={editingRow.focusField === 'amountUsd'}
                onEnter={() => commitSimpleRow()}
                onChangeRaw={(raw) => updateRowDraft({ amountUsd: raw })}
              />
            </div>
            <MobileSheetTextInput
              label="សម្គាល់"
              value={editingRow.draft.note}
              placeholder="សម្គាល់..."
              autoFocus={editingRow.focusField === 'note'}
              onEnter={() => commitSimpleRow()}
              onChange={(val) => updateRowDraft({ note: val })}
            />
          </MobileBottomSheetEditor>
        );
      })()}

      {isMobile && editingRow?.kind === 'simple_item' && (() => {
        const d = editingRow.draft;
        const itemsList = ceremony.items || [];
        const idx = itemsList.findIndex((it) => it.id === editingRow.id);
        const prevItem = idx > 0 ? itemsList[idx - 1] : null;
        const nextItem = idx >= 0 && idx < itemsList.length - 1 ? itemsList[idx + 1] : null;
        const hasInc =
          parseLiveCommaNumber(d.incomeRiel, false) > 0 ||
          parseLiveCommaNumber(d.incomeUsd, true) > 0;
        const hasExp =
          parseLiveCommaNumber(d.expenseRiel, false) > 0 ||
          parseLiveCommaNumber(d.expenseUsd, true) > 0;
        const activeType = hasInc ? 'income' : hasExp ? 'expense' : d.type === 'expense' ? 'expense' : 'income';
        const activeRiel = activeType === 'income' ? d.incomeRiel : d.expenseRiel;
        const activeUsd = activeType === 'income' ? d.incomeUsd : d.expenseUsd;

        const switchSimpleType = (nextType) => {
          if (nextType === activeType) return;
          if (nextType === 'income') {
            updateRowDraft({
              type: 'income',
              incomeRiel: activeRiel,
              incomeUsd: activeUsd,
              expenseRiel: '',
              expenseUsd: ''
            });
          } else {
            updateRowDraft({
              type: 'expense',
              expenseRiel: activeRiel,
              expenseUsd: activeUsd,
              incomeRiel: '',
              incomeUsd: ''
            });
          }
        };

        return (
          <MobileBottomSheetEditor
            isOpen
            activeKey={editingRow.id}
            title="កែបញ្ជីពិធីបុណ្យ"
            rowBadge={idx >= 0 ? `ល.រ ${toKhmerDigits(idx + 1)}` : ''}
            icon={<Pencil size={15} strokeWidth={2.2} />}
            onClose={cancelEditingRow}
            onSave={() => commitSimpleRow()}
            onPrev={() => prevItem && startSimpleItemEdit(prevItem, editingRow.focusField || 'description')}
            onNext={() => nextItem && startSimpleItemEdit(nextItem, editingRow.focusField || 'description')}
            hasPrev={Boolean(prevItem)}
            hasNext={Boolean(nextItem)}
            onDelete={!isDocLocked ? () => handleDeleteSimple(editingRow.id) : null}
          >
            <MobileSheetSegment
              value={activeType}
              onChange={switchSimpleType}
              options={[
                {
                  value: 'income',
                  label: 'ចំណូល',
                  tone: 'income',
                  icon: <ArrowDownLeft size={14} strokeWidth={2.5} />
                },
                {
                  value: 'expense',
                  label: 'ចំណាយ',
                  tone: 'expense',
                  icon: <ArrowUpRight size={14} strokeWidth={2.5} />
                }
              ]}
            />
            <MobileSheetTextInput
              label="បរិយាយ / ឈ្មោះសប្បុរសជន"
              value={d.description}
              placeholder="វាយបរិយាយ..."
              autoFocus={editingRow.focusField === 'description'}
              onEnter={() => commitSimpleRow()}
              onChange={(val) => updateRowDraft({ description: val })}
            />
            <div className="oa-mbs-grid-2">
              <MobileSheetMoneyInput
                label="ទឹកប្រាក់ (រៀល)"
                value={activeRiel}
                currency="៛"
                autoFocus={editingRow.focusField === 'incomeRiel' || editingRow.focusField === 'expenseRiel'}
                onEnter={() => commitSimpleRow()}
                onChangeRaw={(raw) =>
                  updateRowDraft(
                    activeType === 'income'
                      ? { type: 'income', incomeRiel: raw, expenseRiel: '' }
                      : { type: 'expense', expenseRiel: raw, incomeRiel: '' }
                  )
                }
              />
              <MobileSheetMoneyInput
                label="ទឹកប្រាក់ (ដុល្លារ)"
                allowDecimal
                value={activeUsd}
                currency="$"
                autoFocus={editingRow.focusField === 'incomeUsd' || editingRow.focusField === 'expenseUsd'}
                onEnter={() => commitSimpleRow()}
                onChangeRaw={(raw) =>
                  updateRowDraft(
                    activeType === 'income'
                      ? { type: 'income', incomeUsd: raw, expenseUsd: '' }
                      : { type: 'expense', expenseUsd: raw, incomeUsd: '' }
                  )
                }
              />
            </div>
            <MobileSheetTextInput
              label="ថ្ងៃ.ខែ.ឆ្នាំ"
              value={d.date}
              placeholder={getTodayDDMMYYYY()}
              autoFocus={editingRow.focusField === 'date'}
              onEnter={() => commitSimpleRow()}
              onChange={(val) => updateRowDraft({ date: val })}
            />
          </MobileBottomSheetEditor>
        );
      })()}
    </div>
  );
}
