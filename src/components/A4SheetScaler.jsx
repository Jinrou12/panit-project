import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Download,
  Printer
} from 'lucide-react';
import {
  exportA4SheetToExcel,
  exportA4SheetToPdf,
  exportA4SheetToWord,
  printA4Sheet
} from '../utils/pdfExporter';
import { flushInlineEditsAndWaitFrame } from '../utils/inlineEditGuard';
import TelegramSendButton from './TelegramSendButton';
import LotusIcon from './LotusIcon';

// Authentic vector glyph outline of character "3" from the official "Tacteing" (By Om Mony) font,
// mirror-balanced across center X=1196.5 (viewBox 0..2393) with uniform left/right tail thickness
const TACTEING_CHAR_3_PATH =
  'M1144 33L1185 4Q1213 8 1223 11Q1244 18 1249 37Q1273 2 1318 2Q1331 2 1343 5L1353 12Q1342 23 1335 30Q1320 44 1324 56Q1321 47 1309.5 40Q1298 33 1286 33Q1280 33 1270 37Q1259 48 1259 59Q1259 63 1263 71Q1273 84 1292 84Q1301 84 1308 80L1317 70L1359 110Q1341 115 1330.5 117Q1320 119 1307 119Q1289 119 1277 111L1258 85Q1246 96 1235 107Q1222 117 1207 119Q1185 119 1180 118Q1156 113 1144 89Q1127 122 1081 122Q1062 122 1048 115L1043 112Q1053 102 1064 90Q1075 78 1073 65Q1078 74 1087.5 81Q1097 88 1107 88Q1117 88 1124 81Q1127 76 1131 70Q1135 64 1135 59Q1135 51 1127 47Q1116 36 1102 36Q1095 36 1090 38.5Q1085 41 1082.5 49Q1080 57 1073 55Q1074 42 1063.5 29Q1053 16 1042 14Q1055 8 1065 5.5Q1075 3 1087 3Q1097 3 1106 6ZM1241 48Q1233 17 1194 17Q1161 17 1151 43Q1150 48 1150 58Q1150 75 1154.5 86.5Q1159 98 1174 104Q1189 110 1202 110Q1211 110 1218 106.5Q1225 103 1229.5 93Q1234 83 1238.5 74.5Q1243 66 1243 59Q1243 56 1241 48ZM1182 38Q1192 38 1203 38Q1221 38 1223 53Q1226 79 1207 86Q1184 89 1173 73Q1172 67 1173 56.5Q1174 46 1182 38ZM918 7Q928 6 933 6Q946 6 952 16L944 40Q904 44 850 44L838 44Q820 44 801.5 44Q783 44 765 43L755 43Q775 39 794.5 38Q814 37 841 37Q857 37 873.5 37.5Q890 38 907 38Q909 34 910 22Q911 10 918 7ZM723 29Q727 23 732 23Q738 23 741.5 30.5Q745 38 742 44Q735 51 725 49Q723 48 723 29ZM1033 28L1054 55Q1057 71 1045 85.5Q1033 100 1018 103Q1003 106 988 88Q978 77 973 75Q930 71 870.5 69Q811 67 753 67Q712 67 670.5 67.5Q629 68 588 68Q585 80 576.5 83.5Q568 87 553 87L537 68L0 68L0 59L540 59Q548 42 567 42Q575 42 581 48Q579 54 584.5 59.5Q590 65 595 63L942 59Q961 64 981.5 42.5Q1002 21 1013 21Q1022 21 1033 28ZM674 42Q674 31 686 31Q695 31 699 38Q701 42 698 45Q695 48 692 51Q679 53 674 42ZM680 78Q698 74 696 88Q698 96 686 101Q679 97 675 96ZM731 78Q735 76 747 88Q747 100 740 104L723 97ZM938 88L953 100Q950 108 948 114Q946 120 938 122Q924 126 913.5 116Q903 106 908 93L756 87Q785 87 813 86Q841 85 870 84Q907 84 938 88ZM1475 7Q1465 6 1460 6Q1447 6 1441 16L1449 40Q1489 44 1543 44L1555 44Q1573 44 1591.5 44Q1610 44 1628 43L1638 43Q1618 39 1598.5 38Q1579 37 1552 37Q1536 37 1519.5 37.5Q1503 38 1486 38Q1484 34 1483 22Q1482 10 1475 7ZM1670 29Q1666 23 1661 23Q1655 23 1651.5 30.5Q1648 38 1651 44Q1658 51 1668 49Q1670 48 1670 29ZM1360 28L1339 55Q1336 71 1348 85.5Q1360 100 1375 103Q1390 106 1405 88Q1415 77 1420 75Q1463 71 1522.5 69Q1582 67 1640 67Q1681 67 1722.5 67.5Q1764 68 1805 68Q1808 80 1816.5 83.5Q1825 87 1840 87L1856 68L2393 68L2393 59L1853 59Q1845 42 1826 42Q1818 42 1812 48Q1814 54 1808.5 59.5Q1803 65 1798 63L1451 59Q1432 64 1411.5 42.5Q1391 21 1380 21Q1371 21 1360 28ZM1719 42Q1719 31 1707 31Q1698 31 1694 38Q1692 42 1695 45Q1698 48 1701 51Q1714 53 1719 42ZM1713 78Q1695 74 1697 88Q1695 96 1707 101Q1714 97 1718 96ZM1662 78Q1658 76 1646 88Q1646 100 1653 104L1670 97ZM1455 88L1440 100Q1443 108 1445 114Q1447 120 1455 122Q1469 126 1479.5 116Q1490 106 1485 93L1637 87Q1608 87 1580 86Q1552 85 1523 84Q1486 84 1455 88Z';

/**
 * Official Cambodian Administrative Decorative Flourish Divider (Tacteing "3")
 * Mirror-symmetrical vector extracted from official "Tacteing" (By Om Mony) for crisp Screen + PDF parity
 */
export function TacteingOrnament({ size = 'md', color = '#000000' }) {
  const w = size === 'sm' ? 96 : 150;
  const h = size === 'sm' ? 7 : 10;
  return (
    <div style={{ display: 'flex', justifyContent: 'center', margin: size === 'sm' ? '2px 0 4px' : '4px 0 10px' }}>
      <svg
        width={w}
        height={h}
        viewBox="0 0 2393 126"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="3"
      >
        <path d={TACTEING_CHAR_3_PATH} fill={color} fillRule="nonzero" />
      </svg>
    </div>
  );
}

/**
 * Authentic Cambodian Administrative Header (Matches Wat Khemavan Word & Excel Originals)
 * Top Center: ព្រះរាជាណាចក្រកម្ពុជា / ជាតិ សាសនា ព្រះមហាក្សត្រ + Tacteing
 * Left Side (Optional): Pagoda / Ministry block in Khmer OS Muol Light + small Tacteing
 */
export function WatKhemavanHeader({
  leftLines = ['វត្តខេមវ័ន (បឹងស្នាយ)', 'សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម'],
  docNo = '',
  showLeftBlock = true,
  leftCentered = true,
  leftIsMoulFirst = true,
  showLeftTacteing
}) {
  const renderLeftTacteing = showLeftTacteing !== undefined ? showLeftTacteing : leftCentered;
  return (
    <div style={{ marginBottom: '10px' }}>
      <div className="oa-a4-kingdom-header">
        <p className="oa-a4-kingdom-title">ព្រះរាជាណាចក្រកម្ពុជា</p>
        <p className="oa-a4-kingdom-title">ជាតិ សាសនា ព្រះមហាក្សត្រ</p>
        <TacteingOrnament size="md" />
      </div>

      {showLeftBlock && leftLines && leftLines.length > 0 && (
        <div
          className="oa-header-left-block"
          style={{
            display: 'inline-block',
            textAlign: leftCentered ? 'center' : 'left',
            marginTop: '-12px',
            marginBottom: '6px',
            lineHeight: 1.65
          }}
        >
          {leftLines.map((line, i) => (
            <div
              key={i}
              className={i === 0 && leftIsMoulFirst ? 'oa-moul-heading' : ''}
              style={{
                fontSize: i === 0 && leftIsMoulFirst ? '13.5px' : '12.5px',
                fontWeight: i === 0 && !leftIsMoulFirst ? 700 : 400
              }}
            >
              {line}
            </div>
          ))}
          {docNo && <div style={{ fontSize: '12.5px', marginTop: '1px' }}>{docNo}</div>}
          {renderLeftTacteing && <TacteingOrnament size="sm" />}
        </div>
      )}
    </div>
  );
}

/**
 * Rule 11, 15, 16: Responsive A4 Sheet Scaler supporting BOTH:
 *  - orientation="portrait"  (794px x 1123px)
 *  - orientation="landscape" (1123px x 794px)
 * With automatic fit scaling, 60fps Pinch-to-Zoom, and exact Print / PDF Export.
 */
export default function A4SheetScaler({
  title,
  pdfFileName = 'ឯកសាររដ្ឋបាល-A4.pdf',
  orientation = 'portrait',
  headerControls = null,
  paperTopBar = null,
  paperLeftControl = null,
  paperLeftVariant = 'bookmarks',
  paperSideControl = null,
  mobileHeroSummary = null,
  mobileSubModeBar = null,
  sheetClassName = '',
  children
}) {
  const isLandscape = orientation === 'landscape';
  const [isMobileView, setIsMobileView] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 1080 : false
  );
  // Mobile (/m): Display landscape sheets in Portrait A4 (794x1123) on screen for full-height readability,
  // while PDF / Telegram / Word / Excel / Print ALWAYS export authentic Landscape (1123x794) source!
  const isMobilePortraitPreview = isMobileView && isLandscape;
  const sourcePaperWidth = isLandscape ? 1123 : 794;
  const paperWidth = isMobilePortraitPreview ? 794 : sourcePaperWidth;
  const paperMinHeight = isMobilePortraitPreview ? 1123 : isLandscape ? 794 : 1123;

  const viewportRef = useRef(null);
  const scalerBoxRef = useRef(null);
  const sheetRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [sheetHeight, setSheetHeight] = useState(paperMinHeight);
  const [autoFit, setAutoFit] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  // Mobile (/m): Start collapsed by default (clean compact summary bar like Image 2); tap to expand KPI breakdown
  const [heroCollapsed, setHeroCollapsed] = useState(true);

  useEffect(() => {
    const onResize = () => setIsMobileView(window.innerWidth <= 1080);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setAutoFit(true);
    setSheetHeight(paperMinHeight);
  }, [orientation, isMobilePortraitPreview, paperMinHeight]);

  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return undefined;
    const measure = () => {
      const h = el.offsetHeight;
      if (h > 0) {
        setSheetHeight(
          isMobilePortraitPreview ? Math.max(1123, Math.ceil(h * (794 / 1123))) : h
        );
      }
    };
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [paperWidth, paperMinHeight, isMobilePortraitPreview]);

  const pinchStateRef = useRef({
    initialDistance: null,
    initialScale: 1,
    currentScale: 1,
    fitScale: 1
  });

  useLayoutEffect(() => {
    const computeFitScale = () => {
      if (!viewportRef.current) return;
      const vpWidth = viewportRef.current.clientWidth;
      setViewportWidth(vpWidth);
      const compactMobile = typeof window !== 'undefined' && window.innerWidth <= 1080;
      const availWidth = vpWidth - (compactMobile ? 6 : 20);
      const nextFit =
        availWidth > 100 && availWidth < paperWidth
          ? Math.max(0.3, Math.min(1, Number((availWidth / paperWidth).toFixed(3))))
          : 1;
      pinchStateRef.current.fitScale = nextFit;
      if (!autoFit) return;
      setScale(nextFit);
      pinchStateRef.current.currentScale = nextFit;
    };

    computeFitScale();
    const ro = new ResizeObserver(() => computeFitScale());
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', computeFitScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeFitScale);
    };
  }, [autoFit, paperWidth]);

  // Rule 16: Dedicated 60fps 2-finger Pinch-to-Zoom for Mobile (/m)
  // Uses non-passive touchmove listener so mobile browsers don't hijack the pinch gesture.
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return undefined;

    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStateRef.current.initialDistance = Math.hypot(dx, dy);
        pinchStateRef.current.initialScale = pinchStateRef.current.currentScale || scale;
        setAutoFit(false);
      }
    };

    const onTouchMove = (e) => {
      if (e.touches.length === 2 && pinchStateRef.current.initialDistance) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const ratio = dist / pinchStateRef.current.initialDistance;
        // Clamp zoom-out strictly at full-width fitScale (never shrinks smaller than Image 1)
        const minScale = pinchStateRef.current.fitScale || 0.45;
        const nextScale = Math.max(minScale, Math.min(2.2, pinchStateRef.current.initialScale * ratio));
        pinchStateRef.current.currentScale = nextScale;

        if (scalerBoxRef.current) {
          scalerBoxRef.current.style.transform = `scale(${nextScale})`;
        }
      }
    };

    const onTouchEnd = (e) => {
      if (pinchStateRef.current.initialDistance && e.touches.length < 2) {
        pinchStateRef.current.initialDistance = null;
        const finalScale = Number(pinchStateRef.current.currentScale.toFixed(2));
        const fit = pinchStateRef.current.fitScale || 1;
        // Snap cleanly back to exact full-width Auto-Fit whenever pinched down to fitScale
        if (finalScale <= fit + 0.03) {
          pinchStateRef.current.currentScale = fit;
          setScale(fit);
          setAutoFit(true);
          if (scalerBoxRef.current) {
            scalerBoxRef.current.style.transform = `scale(${fit})`;
          }
        } else {
          setScale(finalScale);
        }
      }
    };

    vp.addEventListener('touchstart', onTouchStart, { passive: true });
    vp.addEventListener('touchmove', onTouchMove, { passive: false });
    vp.addEventListener('touchend', onTouchEnd, { passive: true });
    vp.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      vp.removeEventListener('touchstart', onTouchStart);
      vp.removeEventListener('touchmove', onTouchMove);
      vp.removeEventListener('touchend', onTouchEnd);
      vp.removeEventListener('touchcancel', onTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperWidth]);

  const handleDownloadWord = async () => {
    if (isExportingWord) return;
    setIsExportingWord(true);
    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef.current) return;
      await exportA4SheetToWord(sheetRef.current, pdfFileName, orientation);
    } finally {
      setIsExportingWord(false);
    }
  };

  const handleDownloadExcel = async () => {
    if (isExportingExcel) return;
    setIsExportingExcel(true);
    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef.current) return;
      await exportA4SheetToExcel(sheetRef.current, pdfFileName, orientation);
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef.current) return;
      await exportA4SheetToPdf(sheetRef.current, pdfFileName, orientation);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintSheet = async () => {
    if (isPrinting) return;
    setIsPrinting(true);
    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef.current) return;
      await printA4Sheet(sheetRef.current, orientation);
    } finally {
      setIsPrinting(false);
    }
  };

  const useMobileHero = isMobileView && Boolean(mobileHeroSummary);
  const useMobileSubMode = isMobileView && Boolean(mobileSubModeBar);
  const effectivePaperLeft = useMobileSubMode ? null : paperLeftControl;
  const effectivePaperSide = useMobileSubMode ? null : paperSideControl;

  const renderMobileExportStrip = (surface = 'paper') => (
    <div className={`oa-m-export-strip oa-m-export-${surface}`}>
      <button
        type="button"
        className="oa-btn-matte oa-btn-matte-pdf oa-m-exp-btn"
        onClick={handleDownloadPdf}
        disabled={isExporting}
        title="ទាញយកជាឯកសារ PDF"
      >
        <Download size={15} strokeWidth={2.2} className="oa-m-exp-icon" aria-hidden="true" />
        <span>{isExporting ? 'PDF...' : 'PDF'}</span>
      </button>
      <TelegramSendButton
        sheetRef={sheetRef}
        pdfFileName={pdfFileName}
        docTitle={title}
        orientation={orientation}
        compactIcon={true}
      />
      <button
        type="button"
        className="oa-btn-matte oa-btn-matte-print oa-m-exp-btn"
        onClick={handlePrintSheet}
        disabled={isPrinting}
        title="បោះពុម្ពឯកសារ A4"
      >
        <Printer size={15} strokeWidth={2.2} className="oa-m-exp-icon" aria-hidden="true" />
        <span>{isPrinting ? 'Print...' : 'Print'}</span>
      </button>
    </div>
  );

  return (
    <div className={`oa-a4-desk-panel ${isMobileView ? 'oa-m-desk-panel' : ''}`}>
      {useMobileHero ? (
        <section
          className={`oa-m-hero-card oa-no-print ${heroCollapsed ? 'oa-m-hero-collapsed' : ''}`}
          aria-label="សង្ខេបថវិកា"
        >
          <div className="oa-m-hero-orb" aria-hidden="true" />
          <div className="oa-m-hero-watermark" aria-hidden="true">
            <LotusIcon size={108} color="rgba(196, 190, 255, 0.08)" />
          </div>

          <div className="oa-m-hero-top">
            <div className="oa-m-hero-selector">{headerControls}</div>
            <button
              type="button"
              className={`oa-m-hero-collapse-btn ${heroCollapsed ? 'oa-m-has-preview' : ''}`}
              onClick={() => setHeroCollapsed((v) => !v)}
              aria-expanded={!heroCollapsed}
              title={heroCollapsed ? 'ពង្រីកមើលសង្ខេបសមតុល្យពេញ' : 'បង្រួមកាតសមតុល្យ'}
            >
              <span className="oa-m-collapse-text">
                {heroCollapsed ? mobileHeroSummary.compactBalanceText || 'សមតុល្យ' : 'បង្រួម'}
              </span>
              {heroCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>
          </div>

          {!heroCollapsed && (
            <div className="oa-m-hero-body">
              <div className="oa-m-hero-label-row">
                <span className="oa-m-hero-eyebrow">{mobileHeroSummary.balanceLabel}</span>
                {mobileHeroSummary.entryCountText && (
                  <span className="oa-m-hero-count-pill">{mobileHeroSummary.entryCountText}</span>
                )}
              </div>

              <div className="oa-m-hero-balance-row">
                <div className="oa-m-hero-riel">{mobileHeroSummary.balanceRielText}</div>
                <div className="oa-m-hero-usd-pill">{mobileHeroSummary.balanceUsdText}</div>
              </div>

              <div className="oa-m-hero-kpi-grid">
                <div className="oa-m-hero-kpi oa-m-kpi-income">
                  <div className="oa-m-kpi-head">
                    <span className="oa-m-kpi-icon-badge oa-is-inc">
                      <ArrowDownLeft size={12} strokeWidth={2.5} />
                    </span>
                    <span className="oa-m-kpi-label">{mobileHeroSummary.incomeLabel}</span>
                  </div>
                  <div className="oa-m-kpi-val">{mobileHeroSummary.incomeRielText}</div>
                  {mobileHeroSummary.incomeUsdText && (
                    <div className="oa-m-kpi-sub">{mobileHeroSummary.incomeUsdText}</div>
                  )}
                </div>

                <div className="oa-m-hero-kpi oa-m-kpi-expense">
                  <div className="oa-m-kpi-head">
                    <span className="oa-m-kpi-icon-badge oa-is-exp">
                      <ArrowUpRight size={12} strokeWidth={2.5} />
                    </span>
                    <span className="oa-m-kpi-label">{mobileHeroSummary.expenseLabel}</span>
                  </div>
                  <div className="oa-m-kpi-val">{mobileHeroSummary.expenseRielText}</div>
                  {mobileHeroSummary.expenseUsdText && (
                    <div className="oa-m-kpi-sub">{mobileHeroSummary.expenseUsdText}</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      ) : isMobileView ? (
        headerControls ? (
          <div className="oa-a4-desk-toolbar oa-m-compact-toolbar oa-no-print">
            <div className="oa-a4-desk-left-controls oa-m-compact-controls">
              {headerControls}
            </div>
          </div>
        ) : null
      ) : (
        <div className="oa-a4-desk-toolbar">
          <div className="oa-a4-desk-left-controls">
            {headerControls}
          </div>

          {/* Far-right end action order: PC (/p) => Word | Excel | PDF | Telegram | Print ; Mobile (/m) => PDF | Telegram | Print */}
          <div className="oa-a4-desk-actions">
            <button
              type="button"
              className="oa-btn-matte oa-btn-matte-word oa-pc-only-btn"
              onClick={handleDownloadWord}
              disabled={isExportingWord}
              title="ទាញយកជាឯកសារ Microsoft Word (.docx)"
            >
              {isExportingWord ? '⏳ Word...' : '📝 Word'}
            </button>
            <button
              type="button"
              className="oa-btn-matte oa-btn-matte-excel oa-pc-only-btn"
              onClick={handleDownloadExcel}
              disabled={isExportingExcel}
              title="ទាញយកជាតារាង Microsoft Excel (.xlsx)"
            >
              {isExportingExcel ? '⏳ Excel...' : '📊 Excel'}
            </button>
            <button
              type="button"
              className="oa-btn-matte oa-btn-matte-pdf"
              onClick={handleDownloadPdf}
              disabled={isExporting}
              title="ទាញយកជាឯកសារ PDF"
            >
              {isExporting ? '⏳ PDF...' : '📥 PDF'}
            </button>
            <TelegramSendButton
              sheetRef={sheetRef}
              pdfFileName={pdfFileName}
              docTitle={title}
              orientation={orientation}
            />
            <button
              type="button"
              className="oa-btn-matte oa-btn-matte-print"
              onClick={handlePrintSheet}
              disabled={isPrinting}
              title="បោះពុម្ពឯកសារ A4"
            >
              {isPrinting ? '⏳ Print...' : '🖨️ Print'}
            </button>
          </div>
        </div>
      )}

      {/* Mobile-Only Segmented Mode Bar & Unified Soft-White Export Strip (Budget, Ceremonies & Admin Letters) */}
      {useMobileSubMode && (
        <div className="oa-m-submode-dock oa-no-print">
          {mobileSubModeBar}
        </div>
      )}

      {isMobileView && (
        <div className="oa-m-paper-export-bar oa-no-print">
          {renderMobileExportStrip('paper')}
        </div>
      )}

      {/* Optional Top Search Dock directly above the A4 paper (excluded from Print/PDF) */}
      {paperTopBar && (
        <div className="oa-a4-top-bar-dock oa-no-print">
          {paperTopBar}
        </div>
      )}

      {/* Rule 14: Hidden DOM Measurement Probe (always true source width) */}
      <div
        className="admin-a4-measure-probe"
        style={{ width: `${sourcePaperWidth}px` }}
        aria-hidden="true"
      />

      {(() => {
        const scaledPaperWidth = Math.round(paperWidth * scale);
        const sideMargin = viewportWidth > 0 ? (viewportWidth - scaledPaperWidth) / 2 : 0;
        const isLeftTabs = paperLeftVariant === 'tabs';
        const edgeMode =
          !effectivePaperSide || viewportWidth === 0
            ? null
            : sideMargin >= 150
              ? 'side'
              : sideMargin >= 76
                ? 'side-compact'
                : 'top-right';
        const leftEdgeMode =
          !effectivePaperLeft || viewportWidth === 0
            ? null
            : isLeftTabs
              ? sideMargin >= 150
                ? 'left-side'
                : sideMargin >= 76
                  ? 'left-side-compact'
                  : 'top-left'
              : sideMargin >= 176
                ? 'left-side'
                : sideMargin >= 120
                  ? 'left-side-compact'
                  : 'top-left';
        const topRightBarWidth =
          viewportWidth > 0
            ? Math.min(scaledPaperWidth, Math.max(240, viewportWidth - 12))
            : scaledPaperWidth;
        const showPairedTopTabs =
          isLeftTabs &&
          Boolean(effectivePaperLeft) &&
          leftEdgeMode === 'top-left' &&
          Boolean(effectivePaperSide) &&
          edgeMode === 'top-right';

        const fitScaleNow = pinchStateRef.current.fitScale || 1;
        const isPinchZoomed = !autoFit && scale > fitScaleNow + 0.02;
        const effectiveSheetH = Math.max(paperMinHeight, sheetHeight || paperMinHeight);

        return (
          <div className={isMobileView ? 'oa-m-desk-stage' : 'oa-pc-desk-stage'}>
            <div
              ref={viewportRef}
              className={`oa-a4-viewport ${isPinchZoomed ? 'oa-is-pinch-zoomed' : ''}`}
            >
              {showPairedTopTabs && (
                <div
                  className="oa-a4-edge-top-pair oa-no-print"
                  style={{ width: `${topRightBarWidth}px` }}
                >
                  <div className="oa-a4-edge-slot oa-edge-top-left oa-edge-left-tabs">
                    {effectivePaperLeft}
                  </div>
                  <div className="oa-a4-edge-slot oa-edge-top-right">
                    {effectivePaperSide}
                  </div>
                </div>
              )}

              {!showPairedTopTabs && effectivePaperLeft && leftEdgeMode === 'top-left' && (
                <div
                  className={`oa-a4-edge-slot oa-edge-top-left ${
                    isLeftTabs ? 'oa-edge-left-tabs' : ''
                  } oa-no-print`}
                  style={{ width: `${topRightBarWidth}px` }}
                >
                  {effectivePaperLeft}
                </div>
              )}

              {effectivePaperLeft &&
                (leftEdgeMode === 'left-side' || leftEdgeMode === 'left-side-compact') && (
                  <div
                    className={`oa-a4-edge-slot oa-edge-left-side ${
                      isLeftTabs ? 'oa-edge-left-tabs' : ''
                    } ${
                      leftEdgeMode === 'left-side-compact'
                        ? isLeftTabs
                          ? 'oa-edge-compact'
                          : 'oa-edge-left-compact'
                        : ''
                    } oa-no-print`}
                    style={{
                      right: isLeftTabs
                        ? `calc(50% + ${Math.floor(scaledPaperWidth / 2)}px)`
                        : `calc(50% + ${Math.max(0, Math.floor(scaledPaperWidth / 2) - 2)}px)`
                    }}
                  >
                    {effectivePaperLeft}
                  </div>
                )}

              {!showPairedTopTabs && effectivePaperSide && edgeMode === 'top-right' && (
                <div
                  className="oa-a4-edge-slot oa-edge-top-right oa-no-print"
                  style={{ width: `${topRightBarWidth}px` }}
                >
                  {effectivePaperSide}
                </div>
              )}

              {effectivePaperSide && (edgeMode === 'side' || edgeMode === 'side-compact') && (
                <div
                  className={`oa-a4-edge-slot oa-edge-side ${
                    edgeMode === 'side-compact' ? 'oa-edge-compact' : ''
                  } oa-no-print`}
                  style={{
                    left: `calc(50% + ${Math.floor(scaledPaperWidth / 2)}px)`
                  }}
                >
                  {effectivePaperSide}
                </div>
              )}

              <div
                ref={scalerBoxRef}
                className="oa-a4-scaler-box"
                style={{
                  position: 'relative',
                  zIndex: 5,
                  width: `${paperWidth}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: isPinchZoomed ? 'top left' : 'top center',
                  marginBottom:
                    scale !== 1 ? `${Math.round((scale - 1) * effectiveSheetH)}px` : '0px',
                  marginRight:
                    isPinchZoomed && scale < 1
                      ? `${Math.round((scale - 1) * paperWidth)}px`
                      : '0px',
                  transition: autoFit ? 'none' : 'transform 0.14s ease-out'
                }}
              >
                {isMobilePortraitPreview ? (
                  <div
                    className="oa-m-portrait-paper-frame"
                    style={{
                      width: '794px',
                      minHeight: '1123px',
                      height: sheetHeight > 1123 ? `${sheetHeight}px` : undefined
                    }}
                  >
                    <div
                      ref={sheetRef}
                      className={`admin-a4-page-sheet printable-document oa-landscape oa-m-pc-mirror-sheet ${sheetClassName}`.trim()}
                    >
                      {children}
                    </div>
                  </div>
                ) : (
                  <div
                    ref={sheetRef}
                    className={`admin-a4-page-sheet printable-document ${
                      isLandscape ? 'oa-landscape' : 'oa-portrait'
                    } ${sheetClassName}`.trim()}
                  >
                    {children}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
