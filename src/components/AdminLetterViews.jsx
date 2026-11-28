import React from 'react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';
import KhmerRichTextarea from './KhmerRichTextarea';
import KhmerJustifiedText from './KhmerJustifiedText';

/**
 * Authentic Word Document Layouts of Wat Khemavan (Boeng Snay)
 * Verified line-by-line against XML coordinates:
 *  1. លិខិតផ្ទេរសិទ្ធ.docx (A4 Portrait — NO left pagoda block, 1-row 4-column signatures)
 *  2. លិខិតស្នើសុំ_ធ្វើចេតិយ.docx (A4 Portrait — dotted fill-in fields, 4-step zig-zag signatures)
 *  3. លិខិតលាចាកសិក្ខាបទ.docx (A4 Portrait — right abbot + lower-left village chief signatures)
 */
export default function AdminLetterViews({
  activeSubTab,
  appState,
  mutateAppState,
  paperOnlyMode,
  mobileTab,
  isMobile = false
}) {
  const { adminLetters, isHistoricalLocked } = appState;
  const showEditor = isMobile ? mobileTab === 'form' : !paperOnlyMode;
  const showA4 = isMobile ? mobileTab === 'a4' : true;

  // ==========================================================================
  // 1. [ 🤝 ផ្ទេរសិទ្ធិ ] — លិខិតផ្ទេរសិទ្ធ.docx (Exact XML Match)
  // ==========================================================================
  if (activeSubTab === 'transfer_authority') {
    const doc = adminLetters.transfer_authority;
    const updateField = (key, val) => {
      mutateAppState((d) => {
        d.adminLetters.transfer_authority[key] = val;
      });
    };

    return (
      <div className={`oa-split-layout ${paperOnlyMode ? 'oa-paper-only' : ''}`}>
        {showEditor && (
          <div className="oa-editor-panel">
            <div className="oa-panel-header">
              <h2 className="oa-panel-title">🤝 ព័ត៌មានលិខិតផ្ទេរសិទ្ធិ (ចេតិយ)</h2>
            </div>

            <div className="oa-form-grid">
              <div className="oa-form-field">
                <label className="oa-field-label">ឈ្មោះអ្នកប្រគល់</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.grantorName}
                  onChange={(e) => updateField('grantorName', e.target.value)}
                />
              </div>

              <div className="oa-form-field">
                <label className="oa-field-label">ភេទ • អាយុ</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.grantorGender}
                    onChange={(e) => updateField('grantorGender', e.target.value)}
                  />
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.grantorAge}
                    onChange={(e) => updateField('grantorAge', e.target.value)}
                  />
                </div>
              </div>

              <div className="oa-form-field oa-col-span-2">
                <label className="oa-field-label">ទីលំនៅអ្នកប្រគល់</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.grantorAddress}
                  onChange={(e) => updateField('grantorAddress', e.target.value)}
                />
              </div>

              <div className="oa-form-field">
                <label className="oa-field-label">ឈ្មោះអ្នកទទួល</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.granteeName}
                  onChange={(e) => updateField('granteeName', e.target.value)}
                />
              </div>

              <div className="oa-form-field">
                <label className="oa-field-label">ភេទ • អាយុ • ត្រូវជា</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px' }}>
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.granteeGender}
                    onChange={(e) => updateField('granteeGender', e.target.value)}
                  />
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.granteeAge}
                    onChange={(e) => updateField('granteeAge', e.target.value)}
                  />
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.granteeRelation}
                    onChange={(e) => updateField('granteeRelation', e.target.value)}
                  />
                </div>
              </div>

              <KhmerRichTextarea
                label="កម្មវត្ថុនៃការផ្ទេរសិទ្ធិ"
                disabled={isHistoricalLocked}
                value={doc.subjectParagraph}
                onChange={(val) => updateField('subjectParagraph', val)}
              />

              <KhmerRichTextarea
                label="វាក្យខណ្ឌបញ្ចប់"
                disabled={isHistoricalLocked}
                value={doc.closingParagraph}
                onChange={(val) => updateField('closingParagraph', val)}
              />

              <div className="oa-form-field oa-col-span-2">
                <label className="oa-field-label">កាលបរិច្ឆេទ</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.dateLine}
                  onChange={(e) => updateField('dateLine', e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {showA4 && (
          <A4SheetScaler
            title="លិខិតផ្ទេរសិទ្ធិ (តាមទម្រង់ Word ដើម)"
            pdfFileName="លិខិតផ្ទេរសិទ្ធិ-វត្តខេមវ័ន-A4.pdf"
            orientation="portrait"
          >
            {/* Exact XML match: Center Kingdom motto ONLY, NO left pagoda block */}
            <WatKhemavanHeader showLeftBlock={false} />

            <h1 className="oa-a4-doc-title" style={{ marginTop: '6px', marginBottom: '18px' }}>
              {doc.docTitle}
            </h1>

            <KhmerJustifiedText
              text={`ខ្ញុំព្រះករុណាឈ្មោះ **${doc.grantorName}** ភេទ${doc.grantorGender} អាយុ ${doc.grantorAge} មានទីលំនៅ${doc.grantorAddress}។`}
            />

            <div
              className="oa-moul-heading"
              style={{ textAlign: 'center', fontSize: '15px', margin: '14px 0 8px' }}
            >
              សូមគោរពថ្វាយបង្គំ
            </div>

            <div className="oa-a4-paragraph">{doc.recipientTitle}</div>

            <div style={{ margin: '10px 0 12px 18px', lineHeight: 1.9 }}>
              <div>
                <span className="oa-moul-heading" style={{ fontSize: '13.5px' }}>
                  តាមរយៈ
                </span>{' '}
                ៖ {doc.viaLine1}
              </div>
              <div style={{ paddingLeft: '64px' }}>៖ {doc.viaLine2}</div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', paddingLeft: '18px' }}>
              <span className="oa-moul-heading" style={{ fontSize: '13.5px', whiteSpace: 'nowrap' }}>
                កម្មវត្ថុ ៖
              </span>
              <div style={{ flex: 1 }}>
                <KhmerJustifiedText text={doc.subjectParagraph} noIndent />
              </div>
            </div>

            <KhmerJustifiedText text={doc.closingParagraph} />

            {/* Right-aligned date block matching P11 TEXTBOX (x=59.0mm) */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <div style={{ textAlign: 'center', fontSize: '13.5px', lineHeight: 1.8 }}>
                <div>ធ្វើនៅថ្ងៃ......................ខែ..................ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩</div>
                <div>ត្រូវនឹងថ្ងៃទី.........ខែ..........គ.ស.២០២៦</div>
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
                <div style={{ marginTop: '94px', fontWeight: 700 }}>{doc.granteeName}</div>
              </div>
              <div>
                <div>អ្នកប្រគល់</div>
                <div style={{ marginTop: '94px', fontWeight: 700 }}>{doc.grantorName}</div>
              </div>
            </div>
          </A4SheetScaler>
        )}
      </div>
    );
  }

  // ==========================================================================
  // 2. [ 📩 ស្នើសុំធ្វើចេតិយ ] — លិខិតស្នើសុំ_ធ្វើចេតិយ.docx (Exact XML Match)
  // ==========================================================================
  if (activeSubTab === 'general_request') {
    const doc = adminLetters.general_request;
    const updateField = (key, val) => {
      mutateAppState((d) => {
        d.adminLetters.general_request[key] = val;
      });
    };

    return (
      <div className={`oa-split-layout ${paperOnlyMode ? 'oa-paper-only' : ''}`}>
        {showEditor && (
          <div className="oa-editor-panel">
            <div className="oa-panel-header">
              <h2 className="oa-panel-title">📩 ព័ត៌មានលិខិតស្នើសុំធ្វើចេតិយ</h2>
            </div>

            <div className="oa-form-grid">
              <div className="oa-form-field">
                <label className="oa-field-label">ឈ្មោះអ្នកស្នើសុំ</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.requesterName}
                  onChange={(e) => updateField('requesterName', e.target.value)}
                />
              </div>

              <div className="oa-form-field">
                <label className="oa-field-label">ភេទ • ភូមិ</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.requesterGender}
                    onChange={(e) => updateField('requesterGender', e.target.value)}
                  />
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.village}
                    onChange={(e) => updateField('village', e.target.value)}
                  />
                </div>
              </div>

              <div className="oa-form-field">
                <label className="oa-field-label">ឃុំ/សង្កាត់</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.commune}
                  onChange={(e) => updateField('commune', e.target.value)}
                />
              </div>

              <div className="oa-form-field">
                <label className="oa-field-label">ស្រុក/ក្រុង • ខេត្ត</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.district}
                    onChange={(e) => updateField('district', e.target.value)}
                  />
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.province}
                    onChange={(e) => updateField('province', e.target.value)}
                  />
                </div>
              </div>

              <div className="oa-form-field">
                <label className="oa-field-label">សាងសង់ (ឧ. ចេតិយ)</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.buildType}
                  onChange={(e) => updateField('buildType', e.target.value)}
                />
              </div>

              <div className="oa-form-field">
                <label className="oa-field-label">ទទឹង × បណ្តោយ</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.landWidth}
                    onChange={(e) => updateField('landWidth', e.target.value)}
                  />
                  <input
                    type="text"
                    disabled={isHistoricalLocked}
                    value={doc.landLength}
                    onChange={(e) => updateField('landLength', e.target.value)}
                  />
                </div>
              </div>

              <div className="oa-form-field oa-col-span-2">
                <label className="oa-field-label">បច្ច័យចូលរួមកសាងវត្ត</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.donationAmount}
                  onChange={(e) => updateField('donationAmount', e.target.value)}
                />
              </div>

              <div className="oa-form-field oa-col-span-2">
                <label className="oa-field-label">លេខលិខិត</label>
                <input
                  type="text"
                  disabled={isHistoricalLocked}
                  value={doc.docNo}
                  onChange={(e) => updateField('docNo', e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {showA4 && (
          <A4SheetScaler
            title="លិខិតស្នើសុំធ្វើចេតិយ (តាមទម្រង់ Word ដើម)"
            pdfFileName="លិខិតស្នើសុំធ្វើចេតិយ-វត្តខេមវ័ន-A4.pdf"
            orientation="portrait"
          >
            {/* Exact XML match: Top Kingdom Motto + Left Ministry/Wat block */}
            <WatKhemavanHeader
              leftLines={[doc.headerOrg1, doc.headerOrg2, doc.headerOrg3]}
              docNo={doc.docNo}
              leftCentered={false}
              leftIsMoulFirst={false}
            />

            <h1 className="oa-a4-doc-title" style={{ marginTop: '4px', marginBottom: '12px' }}>
              {doc.docTitle}
            </h1>

            {/* Authentic dotted fill-in fields matching P5 & P6 XML textboxes */}
            <div style={{ textIndent: '42px', lineHeight: 2.05, marginBottom: '10px' }}>
              ខ្ញុំព្រះករុណា ឈ្មោះ
              <span className="oa-dotted-val" style={{ minWidth: '175px' }}>
                {doc.requesterName}
              </span>
              ភេទ
              <span className="oa-dotted-val" style={{ minWidth: '75px' }}>
                {doc.requesterGender}
              </span>
              មានលំនៅភូមិ
              <span className="oa-dotted-val" style={{ minWidth: '95px' }}>
                {doc.village}
              </span>
              ឃុំ/សង្កាត់
              <span className="oa-dotted-val" style={{ minWidth: '140px' }}>
                {doc.commune}
              </span>
              ស្រុក/ក្រុង
              <span className="oa-dotted-val" style={{ minWidth: '125px' }}>
                {doc.district}
              </span>
              រាជធានី/ខេត្ត
              <span className="oa-dotted-val" style={{ minWidth: '130px' }}>
                {doc.province}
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
                {doc.buildType}
              </span>
              ដែលមានទទឹងប្រវែង
              <span className="oa-dotted-val" style={{ minWidth: '95px' }}>
                {doc.landWidth}
              </span>
              និង បណ្តោយប្រវែង
              <span className="oa-dotted-val" style={{ minWidth: '115px' }}>
                {doc.landLength}
              </span>
              ក្នុងបរិវេណវត្តនេះ។
            </div>

            <div style={{ textIndent: '42px', lineHeight: 2.05, marginBottom: '8px' }}>
              អាស្រ័យដូចបានប្រគេនខាងលើ សូមព្រះគ្រូចៅអធិការមេត្តាអនុញ្ញាតឲ្យខ្ញុំព្រះករុណាបានសាងសង់
              ដោយក្តីអនុគ្រោះ។ ខ្ញុំព្រះករុណា សូមចូលរួមប្រគេននូវបច្ច័យ សម្រាប់កសាងវត្តចំនួន
              <span className="oa-dotted-val" style={{ minWidth: '210px' }}>
                {doc.donationAmount}
              </span>
              និងសន្យាថា គោរពគោលការណ៍សាងសង់ទៅតាមទំហំដីខាងលើ ដែលខ្ញុំព្រះករុណាបានស្នើសុំ។
            </div>

            <div style={{ textIndent: '42px', marginBottom: '12px' }}>{doc.bodyParagraph2}</div>

            {/* Authentic 4-Step Zig-Zag Stepped Signatures matching XML (y=7.7, 26.4, 59.8, 97.4mm) */}
            <div style={{ fontSize: '12.5px', lineHeight: 1.65 }}>
              {/* Step 1: Top Right — ហត្ថលេខាអ្នកស្នើសុំ */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ width: '52%', textAlign: 'center' }}>
                  <div>{doc.lunarDate}</div>
                  <div>{doc.solarDate}</div>
                  <div className="oa-moul-heading" style={{ fontSize: '13px', marginTop: '2px' }}>
                    ហត្ថលេខាអ្នកស្នើសុំ
                  </div>
                  <div style={{ marginTop: '32px', fontWeight: 700 }}>{doc.requesterName}</div>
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
          </A4SheetScaler>
        )}
      </div>
    );
  }

  // ==========================================================================
  // 3. [ 🙏 លាចាកសិក្ខាបទ ] — លិខិតលាចាកសិក្ខាបទ.docx (Exact XML Match)
  // ==========================================================================
  const doc = adminLetters.monk_disrobe;
  const updateField = (key, val) => {
    mutateAppState((d) => {
      d.adminLetters.monk_disrobe[key] = val;
    });
  };

  return (
    <div className={`oa-split-layout ${paperOnlyMode ? 'oa-paper-only' : ''}`}>
      {showEditor && (
        <div className="oa-editor-panel">
          <div className="oa-panel-header">
            <h2 className="oa-panel-title">🙏 ព័ត៌មានលិខិតលាចាកសិក្ខាបទ</h2>
          </div>

          <div className="oa-form-grid">
            <div className="oa-form-field">
              <label className="oa-field-label">ព្រះនាម</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={doc.monkName}
                onChange={(e) => updateField('monkName', e.target.value)}
              />
            </div>

            <div className="oa-form-field">
              <label className="oa-field-label">ថ្ងៃខែឆ្នាំកំណើត</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={doc.birthDate}
                onChange={(e) => updateField('birthDate', e.target.value)}
              />
            </div>

            <div className="oa-form-field oa-col-span-2">
              <label className="oa-field-label">ទីកន្លែងកំណើត</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={doc.birthPlace}
                onChange={(e) => updateField('birthPlace', e.target.value)}
              />
            </div>

            <div className="oa-form-field oa-col-span-2">
              <label className="oa-field-label">អាសយដ្ឋានបច្ចុប្បន្ន</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={doc.currentAddress}
                onChange={(e) => updateField('currentAddress', e.target.value)}
              />
            </div>

            <div className="oa-form-field oa-col-span-2">
              <label className="oa-field-label">កាលបរិច្ឆេទ</label>
              <input
                type="text"
                disabled={isHistoricalLocked}
                value={doc.dateLine}
                onChange={(e) => updateField('dateLine', e.target.value)}
              />
            </div>

            <KhmerRichTextarea
              label="សេចក្ដីបញ្ចប់សំណើ"
              disabled={isHistoricalLocked}
              value={doc.closingParagraph}
              onChange={(val) => updateField('closingParagraph', val)}
            />
          </div>
        </div>
      )}

      {showA4 && (
        <A4SheetScaler
          title="លិខិតលាចាកសិក្ខាបទ (តាមទម្រង់ Word ដើម)"
          pdfFileName="លិខិតលាចាកសិក្ខាបទ-វត្តខេមវ័ន-A4.pdf"
          orientation="portrait"
        >
          <WatKhemavanHeader
            leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
            leftCentered={false}
            leftIsMoulFirst={true}
          />

          <h1 className="oa-a4-doc-title" style={{ marginTop: '14px', marginBottom: '20px' }}>
            {doc.docTitle}
          </h1>

          <div style={{ lineHeight: 2.0, marginBottom: '12px' }}>
            ខ្ញុំព្រះករុណាអាត្មាភាព <strong>{doc.monkName}</strong> សញ្ជាតិ{doc.nationality} ជនជាតិ
            {doc.ethnicity} កើត{doc.birthDate} {doc.birthPlace}
          </div>

          <div style={{ lineHeight: 2.0, marginBottom: '12px' }}>
            អាសយដ្ឋានបច្ចុប្បន្ន <strong>{doc.currentAddress}</strong>
          </div>

          <div style={{ lineHeight: 2.0, marginBottom: '12px' }}>
            <strong>កម្មវត្ថុ</strong> {doc.subjectText}
          </div>

          <div style={{ lineHeight: 2.0, marginBottom: '26px' }}>
            <KhmerJustifiedText text={doc.closingParagraph} noIndent />
          </div>

          {/* Authentic 2-Step Layout matching XML: Right (Abbot) then Lower Left (Village Chief) */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
            <div style={{ width: '50%', textAlign: 'center', lineHeight: 1.8 }}>
              <div>{doc.dateLine}</div>
              <div>បានឃើញ និងឯកភាព</div>
              <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '4px' }}>
                ព្រះគ្រូចៅអធិការ
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '46px' }}>
            <div style={{ width: '48%', textAlign: 'center', lineHeight: 1.8 }}>
              <div>ថ្ងៃទី……..ខែ……….ឆ្នាំ ២០២៥</div>
              <div>បានឃើញ និងឯកភាព</div>
              <div className="oa-moul-heading" style={{ fontSize: '13.5px', marginTop: '4px' }}>
                {doc.villageChiefTitle}
              </div>
            </div>
          </div>
        </A4SheetScaler>
      )}
    </div>
  );
}
