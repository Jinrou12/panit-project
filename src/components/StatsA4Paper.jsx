import React from 'react';
import A4SheetScaler, { WatKhemavanHeader } from './A4SheetScaler';

/**
 * Official Wat Khemavan A4 Administrative Paper Wrapper for Overall Statistics Tables (/mp)
 * - Rule 11: WYSIWYG single-sided 0.55px hairlines (Screen === PDF === Print)
 * - Rule 15: Pure #ffffff paper isolation in Light (☀️) + Eye-Care Dark Mode (🌙)
 * - Rule 16: Responsive A4SheetScaler auto-fit + 60fps Pinch-to-Zoom + PDF / Telegram / Word / Excel / Print
 * - Rule 18: Authentic Cambodian Header + Tacteing "3" Ornament + 3-column Signature Block
 */
export default function StatsA4Paper({
  docTitle,
  docSubtitle = '',
  pdfFileName = 'របាយការណ៍ស្ថិតិ-វត្តខេមវ័ន.pdf',
  orientation = 'landscape',
  activeYearKh = '២០២៦',
  headerControls = null,
  paperTopBar = null,
  footerOutside = null,
  children
}) {
  const defaultHeaderControls = (
    <span className="oa-stats-a4-desk-badge">
      📄 ក្រដាស A4 ({orientation === 'landscape' ? 'ផ្ដេក' : 'បញ្ឈរ'})
    </span>
  );

  return (
    <div className="oa-stats-a4-shell">
      <A4SheetScaler
        title={docTitle}
        pdfFileName={pdfFileName}
        orientation={orientation}
        headerControls={headerControls || defaultHeaderControls}
        paperTopBar={paperTopBar}
        sheetClassName="oa-excel-budget-sheet oa-stats-a4-sheet"
      >
        <WatKhemavanHeader
          leftLines={['វត្តខេមវ័ន បឹងស្នាយ', 'ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម']}
          leftCentered={true}
          leftIsMoulFirst={true}
          showLeftTacteing={true}
        />

        <h1 className="oa-a4-doc-title oa-stats-a4-title">{docTitle}</h1>
        {docSubtitle && <div className="oa-stats-a4-subtitle">{docSubtitle}</div>}

        <div className="oa-stats-a4-table-host">{children}</div>

        <div className="oa-stats-a4-sign-grid">
          <div className="oa-stats-a4-sign-col" style={{ paddingTop: '18px' }}>
            <div>បានឃើញ និងឯកភាព</div>
            <div className="oa-moul-heading oa-stats-a4-sign-role">ព្រះគ្រូចៅអធិការ</div>
          </div>
          <div className="oa-stats-a4-sign-col" style={{ paddingTop: '18px' }}>
            <div>បានត្រួតពិនិត្យ</div>
            <div className="oa-moul-heading oa-stats-a4-sign-role">ប្រធានគណៈកម្មការវត្ត</div>
          </div>
          <div className="oa-stats-a4-sign-col">
            <div>វត្តខេមវ័ន ថ្ងៃទី...........ខែ.............ឆ្នាំ {activeYearKh}</div>
            <div className="oa-moul-heading oa-stats-a4-sign-role">អ្នកធ្វើរបាយការណ៍</div>
            <div className="oa-moul-heading oa-stats-a4-sign-name oa-sig-name-shift-right">ភិក្ខុ យូ ផានិត</div>
          </div>
        </div>
      </A4SheetScaler>

      {footerOutside}
    </div>
  );
}
