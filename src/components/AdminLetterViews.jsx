import React from 'react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';
import InlinePaperCell, { InlinePaperRichBlock } from './InlinePaperCell';

/**
 * Authentic Word Document Layouts of Wat Khemavan (Boeng Snay) — Pure Paper-First Direct Inline Editing
 * Verified line-by-line against XML coordinates:
 *  1. លិខិតផ្ទេរសិទ្ធ.docx (A4 Portrait — NO left pagoda block, 1-row 4-column signatures)
 *  2. លិខិតស្នើសុំ_ធ្វើចេតិយ.docx (A4 Portrait — dotted fill-in fields, 4-step zig-zag signatures)
 *  3. លិខិតលាចាកសិក្ខាបទ.docx (A4 Portrait — right abbot + lower-left village chief signatures)
 */
export default function AdminLetterViews({
  activeSubTab,
  appState,
  mutateAppState,
  isMobile = false
}) {
  const { adminLetters, isHistoricalLocked } = appState;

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
      <div className="oa-split-layout oa-paper-only">
        <A4SheetScaler
          title="លិខិតផ្ទេរសិទ្ធិ (តាមទម្រង់ Word ដើម)"
          pdfFileName="លិខិតផ្ទេរសិទ្ធិ-វត្តខេមវ័ន-A4.pdf"
          orientation="portrait"
        >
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
                disabled={isHistoricalLocked}
                isMobile={isMobile}
                onCommit={(val) => updateField('grantorName', val)}
              />
            </strong>{' '}
            ភេទ
            <InlinePaperCell
              value={doc.grantorGender}
              display={doc.grantorGender}
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('grantorGender', val)}
            />{' '}
            អាយុ{' '}
            <InlinePaperCell
              value={doc.grantorAge}
              display={doc.grantorAge}
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('grantorAge', val)}
            />{' '}
            មានទីលំនៅ
            <InlinePaperCell
              value={doc.grantorAddress}
              display={doc.grantorAddress}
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
            <span className="oa-moul-heading" style={{ fontSize: '13.5px', whiteSpace: 'nowrap' }}>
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
                  align="center"
                  disabled={isHistoricalLocked}
                  isMobile={isMobile}
                  onCommit={(val) => updateField('grantorName', val)}
                />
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
    const doc = adminLetters.general_request;
    const updateField = (key, val) => {
      mutateAppState((d) => {
        d.adminLetters.general_request[key] = val;
      });
    };

    return (
      <div className="oa-split-layout oa-paper-only">
        <A4SheetScaler
          title="លិខិតស្នើសុំធ្វើចេតិយ (តាមទម្រង់ Word ដើម)"
          pdfFileName="លិខិតស្នើសុំធ្វើចេតិយ-វត្តខេមវ័ន-A4.pdf"
          orientation="portrait"
        >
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
        </A4SheetScaler>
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
    <div className="oa-split-layout oa-paper-only">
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
              disabled={isHistoricalLocked}
              isMobile={isMobile}
              onCommit={(val) => updateField('monkName', val)}
            />
          </strong>{' '}
          សញ្ជាតិ
          <InlinePaperCell
            value={doc.nationality}
            display={doc.nationality}
            disabled={isHistoricalLocked}
            isMobile={isMobile}
            onCommit={(val) => updateField('nationality', val)}
          />{' '}
          ជនជាតិ
          <InlinePaperCell
            value={doc.ethnicity}
            display={doc.ethnicity}
            disabled={isHistoricalLocked}
            isMobile={isMobile}
            onCommit={(val) => updateField('ethnicity', val)}
          />{' '}
          កើត
          <InlinePaperCell
            value={doc.birthDate}
            display={doc.birthDate}
            disabled={isHistoricalLocked}
            isMobile={isMobile}
            onCommit={(val) => updateField('birthDate', val)}
          />{' '}
          <InlinePaperCell
            value={doc.birthPlace}
            display={doc.birthPlace}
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
      </A4SheetScaler>
    </div>
  );
}
