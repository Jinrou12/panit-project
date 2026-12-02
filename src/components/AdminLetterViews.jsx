import React, { useEffect, useRef } from 'react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';
import InlinePaperCell, { InlinePaperRichBlock } from './InlinePaperCell';
import {
  buildAdminRecordFromDoc,
  createBlankAdminLetter,
  getAdminLetterSheets,
  getAdminSheetDisplayTitle,
  hasAdminLetterContent,
  isAdminDocAlreadyLogged
} from '../utils/yearDataManager';
import { flushAllInlineEdits } from '../utils/inlineEditGuard';

/**
 * Authentic Word Document Layouts of Wat Khemavan (Boeng Snay) — Pure Paper-First Direct Inline Editing
 * Single active A4 paper at a time with Left-Edge Horizontal Bookmark Ribbon switchers (/mp):
 *  1. លិខិតផ្ទេរសិទ្ធ.docx (A4 Portrait — NO left pagoda block, 1-row 4-column signatures)
 *  2. លិខិតស្នើសុំ_ធ្វើចេតិយ.docx (A4 Portrait — dotted fill-in fields, 4-step zig-zag signatures)
 *  3. លិខិតលាចាកសិក្ខាបទ.docx (A4 Portrait — right abbot + lower-left village chief signatures)
 */
export default function AdminLetterViews({
  activeSubTab,
  appState,
  mutateAppState,
  isMobile = false,
  mobileCenterActionRef = null
}) {
  const { adminLetters, isHistoricalLocked, activeYear } = appState;
  const allRecords = Array.isArray(adminLetters?.records) ? adminLetters.records : [];

  const getActiveSheetInfo = (letterType) => {
    const sheets = getAdminLetterSheets(adminLetters, letterType);
    const wantedId = adminLetters?.activeSheetIds?.[letterType];
    const foundIdx = wantedId ? sheets.findIndex((sh) => sh._sheetId === wantedId) : -1;
    const activeIdx = foundIdx >= 0 ? foundIdx : 0;
    const activeSheet = sheets[activeIdx] || sheets[0];
    return { sheets, activeIdx, activeSheet };
  };

  const ensureMutableSheets = (draft, letterType) => {
    if (!draft.adminLetters) draft.adminLetters = {};
    if (!draft.adminLetters.sheets) draft.adminLetters.sheets = {};
    if (!draft.adminLetters.activeSheetIds) draft.adminLetters.activeSheetIds = {};
    if (
      !Array.isArray(draft.adminLetters.sheets[letterType]) ||
      draft.adminLetters.sheets[letterType].length === 0
    ) {
      const existing = JSON.parse(JSON.stringify(draft.adminLetters[letterType] || {}));
      existing._sheetId = existing._sheetId || `sheet-${letterType}-1`;
      draft.adminLetters.sheets[letterType] = [existing];
    }
    return draft.adminLetters.sheets[letterType];
  };

  const handleSelectSheet = (letterType, sheetId) => {
    flushAllInlineEdits();
    mutateAppState((d) => {
      const list = ensureMutableSheets(d, letterType);
      const found = list.find((sh) => sh._sheetId === sheetId) || list[0];
      if (!found) return;
      d.adminLetters.activeSheetIds[letterType] = found._sheetId;
      d.adminLetters[letterType] = JSON.parse(JSON.stringify(found));
    });
  };

  const updateActiveSheetField = (letterType, activeSheetId, key, val) => {
    mutateAppState((d) => {
      const list = ensureMutableSheets(d, letterType);
      const targetIdx = list.findIndex((sh) => sh._sheetId === activeSheetId);
      const idx = targetIdx >= 0 ? targetIdx : 0;
      if (!list[idx]) return;
      list[idx][key] = val;
      d.adminLetters.activeSheetIds[letterType] = list[idx]._sheetId;
      d.adminLetters[letterType] = JSON.parse(JSON.stringify(list[idx]));
    });
  };

  const handleAddNewPaper = (letterType) => {
    if (isHistoricalLocked) return;
    flushAllInlineEdits();
    mutateAppState((d) => {
      const list = ensureMutableSheets(d, letterType);
      const templateDoc = list[0] || d.adminLetters[letterType] || {};
      const blankDoc = createBlankAdminLetter(letterType, templateDoc, activeYear || '2026');
      list.unshift(blankDoc);
      d.adminLetters.activeSheetIds[letterType] = blankDoc._sheetId;
      d.adminLetters[letterType] = JSON.parse(JSON.stringify(blankDoc));
    });
  };

  // Mobile Smart Center Button: Create a new blank sheet directly for the currently opened Admin Letter type
  const adminMobileActionRef = useRef(null);
  adminMobileActionRef.current = () => {
    const targetType =
      activeSubTab === 'general_request' || activeSubTab === 'monk_disrobe'
        ? activeSubTab
        : 'transfer_authority';
    handleAddNewPaper(targetType);
  };

  useEffect(() => {
    if (!mobileCenterActionRef || !isMobile) return undefined;
    mobileCenterActionRef.current = () => {
      if (typeof adminMobileActionRef.current === 'function') {
        adminMobileActionRef.current();
      }
    };
    return () => {
      if (mobileCenterActionRef.current) mobileCenterActionRef.current = null;
    };
  }, [mobileCenterActionRef, isMobile]);

  const handleLogSheetToStats = (letterType, sheetDoc) => {
    if (isHistoricalLocked) return;
    if (!hasAdminLetterContent(letterType, sheetDoc)) return;
    if (isAdminDocAlreadyLogged(letterType, sheetDoc, allRecords)) return;
    const record = buildAdminRecordFromDoc(letterType, sheetDoc);
    mutateAppState((d) => {
      if (!d.adminLetters) d.adminLetters = {};
      if (!Array.isArray(d.adminLetters.records)) d.adminLetters.records = [];
      d.adminLetters.records.unshift(record);
    });
  };

  const handleDeleteActiveSheet = (letterType, sheetId) => {
    if (isHistoricalLocked) return;
    mutateAppState((d) => {
      const list = ensureMutableSheets(d, letterType);
      if (list.length <= 1) return;
      const oldIdx = list.findIndex((sh) => sh._sheetId === sheetId);
      const nextList = list.filter((sh) => sh._sheetId !== sheetId);
      d.adminLetters.sheets[letterType] = nextList;
      const nextIdx = Math.min(Math.max(0, oldIdx), nextList.length - 1);
      const nextActive = nextList[nextIdx] || nextList[0];
      d.adminLetters.activeSheetIds[letterType] = nextActive._sheetId;
      d.adminLetters[letterType] = JSON.parse(JSON.stringify(nextActive));
    });
  };

  const renderToolbarControls = (letterType, sheets, activeSheet) => {
    const canLog =
      !isHistoricalLocked &&
      hasAdminLetterContent(letterType, activeSheet) &&
      !isAdminDocAlreadyLogged(letterType, activeSheet, allRecords);

    if (!canLog && (isHistoricalLocked || sheets.length <= 1)) {
      return null;
    }

    return (
      <div className="oa-paper-toolbar-controls">
        {canLog && (
          <button
            type="button"
            className="oa-desk-zoom-btn oa-paper-action-btn oa-is-on"
            onClick={() => handleLogSheetToStats(letterType, activeSheet)}
            title="រក្សាទុកកំណត់ត្រាលិខិតនេះចូលក្នុង ស្ថិតិរួម ➔ រដ្ឋបាល"
          >
            💾 កត់ចូលស្ថិតិ
          </button>
        )}

        {!isHistoricalLocked && sheets.length > 1 && (
          <button
            type="button"
            className="oa-desk-zoom-btn oa-admin-toolbar-del-btn"
            onClick={() => handleDeleteActiveSheet(letterType, activeSheet._sheetId)}
            title="លុបក្រដាសដែលកំពុងបើកនេះចេញ"
          >
            🗑️ លុបក្រដាស
          </button>
        )}
      </div>
    );
  };

  const renderBookmarkSvg = (isNewAction = false) => (
    <svg
      className="oa-bm-svg-bg"
      viewBox="0 0 180 44"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="oa-bm-svg-fill"
        d="M 180 1.2 L 4.5 1.2 Q 1.2 1.2 2.8 4.2 L 12.8 19.6 Q 14.5 22 12.8 24.4 L 2.8 39.8 Q 1.2 42.8 4.5 42.8 L 180 42.8 Z"
      />
      <path
        className={`oa-bm-svg-stroke ${isNewAction ? 'oa-bm-stroke-dashed' : ''}`}
        d="M 180 1.2 L 4.5 1.2 Q 1.2 1.2 2.8 4.2 L 12.8 19.6 Q 14.5 22 12.8 24.4 L 2.8 39.8 Q 1.2 42.8 4.5 42.8 L 180 42.8"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );

  const renderLeftBookmarks = (letterType, sheets, activeSheet) => {
    // On Mobile, '+ ក្រដាសថ្មី' lives in the Smart Center Hero Button; hide bookmark strip if only 1 sheet exists
    if (isMobile && sheets.length <= 1) return null;
    return (
      <div className="oa-bm-stack" role="tablist" aria-label="ស្លាក Bookmark ប្តូរក្រដាស">
        {!isMobile && !isHistoricalLocked && (
          <div className="oa-bm-ribbon-wrap oa-bm-wrap-new">
            <button
              type="button"
              className="oa-bm-ribbon-btn oa-bm-btn-new"
              onClick={(e) => {
                e.stopPropagation();
                handleAddNewPaper(letterType);
              }}
              title="បង្កើតក្រដាសថ្មីទទេ (ក្រដាសចាស់នៅរក្សាទុកក្នុងស្លាក Bookmark ខាងក្រោម)"
            >
              {renderBookmarkSvg(true)}
              <span className="oa-bm-content">
                <span className="oa-bm-label">+ ក្រដាសថ្មី</span>
                <span className="oa-bm-eyelet oa-bm-eyelet-new" aria-hidden="true" />
              </span>
            </button>
          </div>
        )}

        {sheets.map((sheet, idx) => {
          const sheetId = sheet._sheetId || `sheet-${letterType}-${idx}`;
          const isActive = sheetId === activeSheet?._sheetId;
          const label = getAdminSheetDisplayTitle(letterType, sheet);
          return (
            <div key={sheetId} className={`oa-bm-ribbon-wrap ${isActive ? 'oa-is-active' : ''}`}>
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`oa-bm-ribbon-btn ${isActive ? 'oa-is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectSheet(letterType, sheetId);
                }}
                title={label}
              >
                {renderBookmarkSvg(false)}
                <span className="oa-bm-content">
                  <span className="oa-bm-label">{label}</span>
                  <span className="oa-bm-eyelet" aria-hidden="true" />
                </span>
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  // ==========================================================================
  // 1. [ 🤝 ផ្ទេរសិទ្ធិ ] — លិខិតផ្ទេរសិទ្ធ.docx (Exact XML Match)
  // ==========================================================================
  if (activeSubTab === 'transfer_authority') {
    const { sheets, activeSheet: doc } = getActiveSheetInfo('transfer_authority');
    const updateField = (key, val) =>
      updateActiveSheetField('transfer_authority', doc._sheetId, key, val);

    const transferExportTitle = doc.grantorName?.trim()
      ? `លិខិតផ្ទេរសិទ្ធិ - ${doc.grantorName.trim()}`
      : 'លិខិតផ្ទេរសិទ្ធិ វត្តខេមវ័ន';

    return (
      <div className="oa-split-layout oa-paper-only">
        <A4SheetScaler
          title={transferExportTitle}
          pdfFileName={`${transferExportTitle}.pdf`}
          orientation="portrait"
          headerControls={renderToolbarControls('transfer_authority', sheets, doc)}
          paperLeftControl={renderLeftBookmarks('transfer_authority', sheets, doc)}
        >
          <div key={doc._sheetId}>
            {/* Exact XML match: Center Kingdom motto ONLY, NO left pagoda block */}
            <WatKhemavanHeader showLeftBlock={false} />

            <h1 className="oa-a4-doc-title" style={{ marginTop: '6px', marginBottom: '18px' }}>
              <InlinePaperCell
                value={doc.docTitle}
                display={doc.docTitle}
                align="center"
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('docTitle', val)}
              />
            </h1>

            <div style={{ textIndent: '42px', lineHeight: 1.9, marginBottom: '8px' }}>
              ខ្ញុំព្រះករុណាឈ្មោះ{' '}
              <strong>
                <InlinePaperCell
                  value={doc.grantorName}
                  display={doc.grantorName}
                  placeholder="........................"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('grantorName', val)}
                />
              </strong>{' '}
              ភេទ{' '}
              <InlinePaperCell
                value={doc.grantorGender}
                display={doc.grantorGender}
                placeholder="........"
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('grantorGender', val)}
              />{' '}
              អាយុ{' '}
              <InlinePaperCell
                value={doc.grantorAge}
                display={doc.grantorAge}
                placeholder="......"
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('grantorAge', val)}
              />{' '}
              មានទីលំនៅ{' '}
              <InlinePaperCell
                value={doc.grantorAddress}
                display={doc.grantorAddress}
                placeholder="................................................"
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('grantorAddress', val)}
              />
              ។
            </div>

            <div
              className="oa-moul-heading"
              style={{ textAlign: 'center', fontSize: '15px', margin: '14px 0 8px' }}
            >
              សូមគោរពថ្វាយបង្គំ
            </div>

            <div className="oa-a4-paragraph">
              <InlinePaperCell
                value={doc.recipientTitle}
                display={doc.recipientTitle}
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('recipientTitle', val)}
              />
            </div>

            <div style={{ margin: '10px 0 12px 18px', lineHeight: 1.9 }}>
              <div>
                <span className="oa-moul-heading" style={{ fontSize: '13.5px' }}>
                  តាមរយៈ
                </span>{' '}
                ៖{' '}
                <InlinePaperCell
                  value={doc.viaLine1}
                  display={doc.viaLine1}
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('viaLine1', val)}
                />
              </div>
              <div style={{ paddingLeft: '64px' }}>
                ៖{' '}
                <InlinePaperCell
                  value={doc.viaLine2}
                  display={doc.viaLine2}
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('viaLine2', val)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', paddingLeft: '18px' }}>
              <span
                className="oa-moul-heading"
                style={{ fontSize: '13.5px', whiteSpace: 'nowrap' }}
              >
                កម្មវត្ថុ ៖
              </span>
              <div style={{ flex: 1 }}>
                <InlinePaperRichBlock
                  label="កម្មវត្ថុនៃការផ្ទេរសិទ្ធិ"
                  text={doc.subjectParagraph}
                  noIndent
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('subjectParagraph', val)}
                />
              </div>
            </div>

            <InlinePaperRichBlock
              label="វាក្យខណ្ឌបញ្ចប់"
              text={doc.closingParagraph}
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('closingParagraph', val)}
            />

            {/* Right-aligned date block matching P11 TEXTBOX (x=59.0mm) */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <div style={{ textAlign: 'center', fontSize: '13.5px', lineHeight: 1.8 }}>
                <div>
                  <InlinePaperCell
                    value={
                      doc.lunarDateLine ||
                      'ធ្វើនៅថ្ងៃ......................ខែ..................ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩'
                    }
                    display={
                      doc.lunarDateLine ||
                      'ធ្វើនៅថ្ងៃ......................ខែ..................ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩'
                    }
                    align="center"
                    disabled={isHistoricalLocked}
                    isMobile={isMobile}
                    onCommit={(val) => updateField('lunarDateLine', val)}
                  />
                </div>
                <div>
                  <InlinePaperCell
                    value={doc.dateLine || 'ត្រូវនឹងថ្ងៃទី.........ខែ..........គ.ស.២០២៦'}
                    display={doc.dateLine || 'ត្រូវនឹងថ្ងៃទី.........ខែ..........គ.ស.២០២៦'}
                    align="center"
                    disabled={isHistoricalLocked}
                    isMobile={isMobile}
                    onCommit={(val) => updateField('dateLine', val)}
                  />
                </div>
              </div>
            </div>

            {/* Authentic Single-Row 4-Column Signatures matching XML (all y=21.2mm) */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr 1fr',
                gap: '10px',
                marginTop: '34px',
                textAlign: 'center',
                fontSize: '13px',
                lineHeight: 1.7
              }}
            >
              <div>
                <div>សាក្សី</div>
                <div>ប្រធានអាចារ្យវត្ត</div>
                <div style={{ marginTop: '72px' }}>........................</div>
              </div>
              <div>
                <div>សាក្សី</div>
                <div>ប្រធានគណៈកម្មការវត្ត</div>
                <div style={{ marginTop: '72px' }}>........................</div>
              </div>
              <div>
                <div>អ្នកទទួល</div>
                <div style={{ marginTop: '94px', fontWeight: 700 }}>
                  <InlinePaperCell
                    value={doc.granteeName}
                    display={doc.granteeName}
                    placeholder="........................"
                    align="center"
                    disabled={isHistoricalLocked}
                    isMobile={isMobile}
                    onCommit={(val) => updateField('granteeName', val)}
                  />
                </div>
              </div>
              <div>
                <div>អ្នកប្រគល់</div>
                <div style={{ marginTop: '94px', fontWeight: 700 }}>
                  <InlinePaperCell
                    value={doc.grantorName}
                    display={doc.grantorName}
                    placeholder="........................"
                    align="center"
                    disabled={isHistoricalLocked}
                    isMobile={isMobile}
                    onCommit={(val) => updateField('grantorName', val)}
                  />
                </div>
              </div>
            </div>
          </div>
        </A4SheetScaler>
      </div>
    );
  }

  // ==========================================================================
  // 2. [ 📩 ស្នើសុំធ្វើចេតិយ ] — លិខិតស្នើសុំ_ធ្វើចេតិយ.docx (Exact XML Match)
  // ==========================================================================
  if (activeSubTab === 'general_request') {
    const { sheets, activeSheet: doc } = getActiveSheetInfo('general_request');
    const updateField = (key, val) =>
      updateActiveSheetField('general_request', doc._sheetId, key, val);

    const stupaExportTitle = doc.requesterName?.trim()
      ? `លិខិតស្នើសុំធ្វើចេតិយ - ${doc.requesterName.trim()}`
      : 'លិខិតស្នើសុំធ្វើចេតិយ វត្តខេមវ័ន';

    return (
      <div className="oa-split-layout oa-paper-only">
        <A4SheetScaler
          title={stupaExportTitle}
          pdfFileName={`${stupaExportTitle}.pdf`}
          orientation="portrait"
          headerControls={renderToolbarControls('general_request', sheets, doc)}
          paperLeftControl={renderLeftBookmarks('general_request', sheets, doc)}
        >
          <div key={doc._sheetId}>
            {/* Exact XML match: Top Kingdom Motto + Left Ministry/Wat block */}
            <WatKhemavanHeader
              leftLines={[doc.headerOrg1, doc.headerOrg2, doc.headerOrg3]}
              docNo={
                <InlinePaperCell
                  value={doc.docNo}
                  display={doc.docNo}
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('docNo', val)}
                />
              }
              leftCentered={false}
              leftIsMoulFirst={false}
            />

            <h1 className="oa-a4-doc-title" style={{ marginTop: '4px', marginBottom: '12px' }}>
              <InlinePaperCell
                value={doc.docTitle}
                display={doc.docTitle}
                align="center"
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('docTitle', val)}
              />
            </h1>

            {/* Authentic dotted fill-in fields — directly Double-Click / Tap editable */}
            <div style={{ textIndent: '42px', lineHeight: 2.05, marginBottom: '10px' }}>
              ខ្ញុំព្រះករុណា ឈ្មោះ
              <span className="oa-dotted-val" style={{ minWidth: '175px' }}>
                <InlinePaperCell
                  value={doc.requesterName}
                  display={doc.requesterName}
                  align="center"
                  placeholder="ឈ្មោះ..."
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('requesterName', val)}
                />
              </span>
              ភេទ
              <span className="oa-dotted-val" style={{ minWidth: '75px' }}>
                <InlinePaperCell
                  value={doc.requesterGender}
                  display={doc.requesterGender}
                  align="center"
                  placeholder="ភេទ"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('requesterGender', val)}
                />
              </span>
              មានលំនៅភូមិ
              <span className="oa-dotted-val" style={{ minWidth: '95px' }}>
                <InlinePaperCell
                  value={doc.village}
                  display={doc.village}
                  align="center"
                  placeholder="ភូមិ"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('village', val)}
                />
              </span>
              ឃុំ/សង្កាត់
              <span className="oa-dotted-val" style={{ minWidth: '140px' }}>
                <InlinePaperCell
                  value={doc.commune}
                  display={doc.commune}
                  align="center"
                  placeholder="ឃុំ/សង្កាត់"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('commune', val)}
                />
              </span>
              ស្រុក/ក្រុង
              <span className="oa-dotted-val" style={{ minWidth: '125px' }}>
                <InlinePaperCell
                  value={doc.district}
                  display={doc.district}
                  align="center"
                  placeholder="ស្រុក/ក្រុង"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('district', val)}
                />
              </span>
              រាជធានី/ខេត្ត
              <span className="oa-dotted-val" style={{ minWidth: '130px' }}>
                <InlinePaperCell
                  value={doc.province}
                  display={doc.province}
                  align="center"
                  placeholder="ខេត្ត"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('province', val)}
                />
              </span>
              ។
            </div>

            <div style={{ textAlign: 'center', margin: '8px 0 10px' }}>
              <div className="oa-moul-heading" style={{ fontSize: '14px' }}>
                សូមក្រាបថ្វាយបង្គំ
              </div>
              <div className="oa-moul-heading" style={{ fontSize: '14px', marginTop: '2px' }}>
                ព្រះគ្រូចៅអធិការវត្តខេមវ័ន (បឹងស្នាយ) ជាទីគោរពសក្ការៈ
              </div>
            </div>

            <div style={{ lineHeight: 2.05, marginBottom: '8px' }}>
              <strong style={{ marginRight: '12px' }}>កម្មវត្ថុ៖</strong>
              សំណើសុំជួលដីសម្រាប់សាងសង់
              <span className="oa-dotted-val" style={{ minWidth: '150px' }}>
                <InlinePaperCell
                  value={doc.buildType}
                  display={doc.buildType}
                  align="center"
                  placeholder="ចេតិយ..."
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('buildType', val)}
                />
              </span>
              ដែលមានទទឹងប្រវែង
              <span className="oa-dotted-val" style={{ minWidth: '95px' }}>
                <InlinePaperCell
                  value={doc.landWidth}
                  display={doc.landWidth}
                  align="center"
                  placeholder="ទទឹង"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('landWidth', val)}
                />
              </span>
              និង បណ្តោយប្រវែង
              <span className="oa-dotted-val" style={{ minWidth: '115px' }}>
                <InlinePaperCell
                  value={doc.landLength}
                  display={doc.landLength}
                  align="center"
                  placeholder="បណ្តោយ"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('landLength', val)}
                />
              </span>
              ក្នុងបរិវេណវត្តនេះ។
            </div>

            <div style={{ textIndent: '42px', lineHeight: 2.05, marginBottom: '8px' }}>
              អាស្រ័យដូចបានប្រគេនខាងលើ សូមព្រះគ្រូចៅអធិការមេត្តាអនុញ្ញាតឲ្យខ្ញុំព្រះករុណាបានសាងសង់
              ដោយក្តីអនុគ្រោះ។ ខ្ញុំព្រះករុណា សូមចូលរួមប្រគេននូវបច្ច័យ សម្រាប់កសាងវត្តចំនួន
              <span className="oa-dotted-val" style={{ minWidth: '210px' }}>
                <InlinePaperCell
                  value={doc.donationAmount}
                  display={doc.donationAmount}
                  align="center"
                  placeholder="ចំនួនបច្ច័យ..."
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('donationAmount', val)}
                />
              </span>
              និងសន្យាថា គោរពគោលការណ៍សាងសង់ទៅតាមទំហំដីខាងលើ ដែលខ្ញុំព្រះករុណាបានស្នើសុំ។
            </div>

            <div style={{ marginBottom: '12px' }}>
              <InlinePaperRichBlock
                label="វាក្យខណ្ឌបញ្ចប់"
                text={doc.bodyParagraph2}
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('bodyParagraph2', val)}
              />
            </div>

            {/* Authentic 4-Step Zig-Zag Stepped Signatures matching XML (y=7.7, 26.4, 59.8, 97.4mm) */}
            <div style={{ fontSize: '12.5px', lineHeight: 1.65 }}>
              {/* Step 1: Top Right — ហត្ថលេខាអ្នកស្នើសុំ */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ width: '52%', textAlign: 'center' }}>
                  <div>
                    <InlinePaperCell
                      value={doc.lunarDate}
                      display={doc.lunarDate}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) => updateField('lunarDate', val)}
                    />
                  </div>
                  <div>
                    <InlinePaperCell
                      value={doc.solarDate}
                      display={doc.solarDate}
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) => updateField('solarDate', val)}
                    />
                  </div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                    ហត្ថលេខាអ្នកស្នើសុំ
                  </div>
                  <div style={{ marginTop: '32px', fontWeight: 700 }}>
                    <InlinePaperCell
                      value={doc.requesterName}
                      display={doc.requesterName}
                      placeholder="........................"
                      align="center"
                      disabled={isHistoricalLocked}
                      isMobile={isMobile}
                      onCommit={(val) => updateField('requesterName', val)}
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Mid Left — ប្រធានគណៈកម្មការវត្ត */}
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '-22px' }}>
                <div style={{ width: '50%', textAlign: 'center' }}>
                  <div>បានឃើញ និងឯកភាព</div>
                  <div>{doc.lunarDate}</div>
                  <div>{doc.solarDate}</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                    ប្រធានគណៈកម្មការវត្ត
                  </div>
                </div>
              </div>

              {/* Step 3: Mid Right — ប្រធានអាចារ្យវត្ត */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
                <div style={{ width: '52%', textAlign: 'center' }}>
                  <div>បានឃើញ និងប្រគេន</div>
                  <div>ព្រះគ្រូចៅអធិការវត្ត ដើម្បីពិនិត្យ និងសម្រេច</div>
                  <div>{doc.lunarDate}</div>
                  <div>{doc.solarDate}</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                    ប្រធានអាចារ្យវត្ត
                  </div>
                </div>
              </div>

              {/* Step 4: Bottom Left — ព្រះគ្រូចៅអធិការវត្ត */}
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '-18px' }}>
                <div style={{ width: '50%', textAlign: 'center' }}>
                  <div>បានឃើញ និងឯកភាព</div>
                  <div>{doc.lunarDate}</div>
                  <div>{doc.solarDate}</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                    ព្រះគ្រូចៅអធិការវត្ត
                  </div>
                </div>
              </div>
            </div>
          </div>
        </A4SheetScaler>
      </div>
    );
  }

  // ==========================================================================
  // 3. [ 🙏 លាចាកសិក្ខាបទ ] — លិខិតលាចាកសិក្ខាបទ.docx (Exact XML Match)
  // ==========================================================================
  const { sheets, activeSheet: doc } = getActiveSheetInfo('monk_disrobe');
  const updateField = (key, val) =>
    updateActiveSheetField('monk_disrobe', doc._sheetId, key, val);

  const disrobeExportTitle = doc.monkName?.trim()
    ? `លិខិតលាចាកសិក្ខាបទ - ${doc.monkName.trim()}`
    : 'លិខិតលាចាកសិក្ខាបទ វត្តខេមវ័ន';

  return (
    <div className="oa-split-layout oa-paper-only">
      <A4SheetScaler
        title={disrobeExportTitle}
        pdfFileName={`${disrobeExportTitle}.pdf`}
        orientation="portrait"
        headerControls={renderToolbarControls('monk_disrobe', sheets, doc)}
        paperLeftControl={renderLeftBookmarks('monk_disrobe', sheets, doc)}
      >
        <div key={doc._sheetId}>
          <WatKhemavanHeader
            leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
            leftCentered={false}
            leftIsMoulFirst={true}
          />

          <h1 className="oa-a4-doc-title" style={{ marginTop: '14px', marginBottom: '20px' }}>
            <InlinePaperCell
              value={doc.docTitle}
              display={doc.docTitle}
              align="center"
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('docTitle', val)}
            />
          </h1>

          <div style={{ lineHeight: 2.0, marginBottom: '12px' }}>
            ខ្ញុំព្រះករុណាអាត្មាភាព{' '}
            <strong>
              <InlinePaperCell
                value={doc.monkName}
                display={doc.monkName}
                placeholder="........................"
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('monkName', val)}
              />
            </strong>{' '}
            សញ្ជាតិ{' '}
            <InlinePaperCell
              value={doc.nationality}
              display={doc.nationality}
              placeholder="ខ្មែរ"
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('nationality', val)}
            />{' '}
            ជនជាតិ{' '}
            <InlinePaperCell
              value={doc.ethnicity}
              display={doc.ethnicity}
              placeholder="ខ្មែរ"
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('ethnicity', val)}
            />{' '}
            កើត{' '}
            <InlinePaperCell
              value={doc.birthDate}
              display={doc.birthDate}
              placeholder="ថ្ងៃទី.....ខែ.....ឆ្នាំ........"
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('birthDate', val)}
            />{' '}
            <InlinePaperCell
              value={doc.birthPlace}
              display={doc.birthPlace}
              placeholder="ភូមិ/ឃុំ/ស្រុក/ខេត្ត..."
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('birthPlace', val)}
            />
          </div>

          <div style={{ lineHeight: 2.0, marginBottom: '12px' }}>
            អាសយដ្ឋានបច្ចុប្បន្ន{' '}
            <strong>
              <InlinePaperCell
                value={doc.currentAddress}
                display={doc.currentAddress}
                placeholder="................................................................"
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('currentAddress', val)}
              />
            </strong>
          </div>

          <div style={{ lineHeight: 2.0, marginBottom: '12px' }}>
            <strong>កម្មវត្ថុ</strong>{' '}
            <InlinePaperCell
              value={doc.subjectText}
              display={doc.subjectText}
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('subjectText', val)}
            />
          </div>

          <div style={{ lineHeight: 2.0, marginBottom: '26px' }}>
            <InlinePaperRichBlock
              label="សេចក្ដីបញ្ចប់សំណើ"
              text={doc.closingParagraph}
              noIndent
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('closingParagraph', val)}
            />
          </div>

          {/* Authentic 2-Step Layout matching XML: Right (Abbot) then Lower Left (Village Chief) */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
            <div style={{ width: '50%', textAlign: 'center', lineHeight: 1.8 }}>
              <div>
                <InlinePaperCell
                  value={doc.dateLine}
                  display={doc.dateLine}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('dateLine', val)}
                />
              </div>
              <div>បានឃើញ និងឯកភាព</div>
              <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '4px' }}>
                ព្រះគ្រូចៅអធិការ
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '46px' }}>
            <div style={{ width: '48%', textAlign: 'center', lineHeight: 1.8 }}>
              <div>
                <InlinePaperCell
                  value={doc.villageDateLine || 'ថ្ងៃទី……..ខែ……….ឆ្នាំ ២០២៦'}
                  display={doc.villageDateLine || 'ថ្ងៃទី……..ខែ……….ឆ្នាំ ២០២៦'}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('villageDateLine', val)}
                />
              </div>
              <div>បានឃើញ និងឯកភាព</div>
              <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '4px' }}>
                <InlinePaperCell
                  value={doc.villageChiefTitle}
                  display={doc.villageChiefTitle}
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('villageChiefTitle', val)}
                />
              </div>
            </div>
          </div>
        </div>
      </A4SheetScaler>
    </div>
  );
}
