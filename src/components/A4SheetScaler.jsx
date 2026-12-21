import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Printer,
  RotateCcw,
  X
} from 'lucide-react';
import {
  exportA4SheetToExcel,
  exportA4SheetToPdf,
  exportA4SheetToWord,
  printA4Sheet
} from '../utils/pdfExporter';
import { toKhmerDigits } from '../utils/khmerUtils';
import { flushInlineEditsAndWaitFrame } from '../utils/inlineEditGuard';
import TelegramSendButton from './TelegramSendButton';
import LotusIcon from './LotusIcon';
import { useAuthRole } from '../utils/AuthRoleContext';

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
  showLogo = true,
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
          className={`oa-header-left-block ${showLogo ? 'oa-header-has-logo' : ''}`}
          style={{
            display: 'inline-block',
            textAlign: leftCentered ? 'center' : 'left',
            marginTop: showLogo ? '-56px' : '-12px',
            marginBottom: '6px',
            lineHeight: 1.65
          }}
        >
          {showLogo && (
            <div
              className="oa-header-logo-wrap"
              style={{
                justifyContent: leftCentered ? 'center' : 'flex-start',
                paddingLeft: leftCentered ? 0 : '38px'
              }}
            >
              <img
                src="/images/wat-khemavan-logo.png"
                alt="ស្លាកសញ្ញាវត្តខេមវ័ន (បឹងស្នាយ)"
                className="oa-header-logo-img"
              />
            </div>
          )}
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
  const { capabilities } = useAuthRole();
  const canExport = Boolean(capabilities?.canExportDocuments);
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
  const sizerBoxRef = useRef(null);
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
  const [exportProgress, setExportProgress] = useState(null); // { kind: 'print'|'pdf'|'word'|'excel', pct, label, startedAt, elapsedSec }
  const [mobilePrintReady, setMobilePrintReady] = useState(null); // Mobile (/m) fresh-gesture Print-Ready sheet payload
  const mobilePrintBlobUrlRef = useRef(null);
  // Mobile (/m): Start collapsed by default (clean compact summary bar like Image 2); tap to expand KPI breakdown
  const [heroCollapsed, setHeroCollapsed] = useState(true);

  const revokeBlobUrlLater = (url, delayMs = 2000) => {
    if (!url) return;
    if (delayMs <= 0) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore already-revoked URL
      }
      return;
    }
    window.setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore already-revoked URL
      }
    }, delayMs);
  };

  const closeMobilePrintReady = (delayMs = 2000) => {
    const activeUrl = mobilePrintBlobUrlRef.current;
    mobilePrintBlobUrlRef.current = null;
    setMobilePrintReady(null);
    revokeBlobUrlLater(activeUrl, delayMs);
  };

  useEffect(() => {
    return () => {
      if (mobilePrintBlobUrlRef.current) {
        try {
          URL.revokeObjectURL(mobilePrintBlobUrlRef.current);
        } catch {
          // ignore
        }
        mobilePrintBlobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!exportProgress) return undefined;
    const iv = window.setInterval(() => {
      setExportProgress((prev) =>
        prev
          ? {
              ...prev,
              elapsedSec: Number(((Date.now() - prev.startedAt) / 1000).toFixed(1))
            }
          : prev
      );
    }, 200);
    return () => window.clearInterval(iv);
  }, [exportProgress?.kind, exportProgress?.startedAt]);

  const safeScale = Number.isFinite(scale) && scale >= 0.25 ? scale : 1;
  const effectiveSheetH = Math.max(
    paperMinHeight,
    Number.isFinite(sheetHeight) && sheetHeight > 0 ? sheetHeight : paperMinHeight
  );

  const pinchStateRef = useRef({
    active: false,
    initialDistance: 0,
    initialScale: 1,
    currentScale: 1,
    fitScale: 1,
    focalPaperX: 0,
    focalPaperY: 0,
    effectiveSheetH: paperMinHeight
  });
  pinchStateRef.current.effectiveSheetH = effectiveSheetH;

  const syncDomScale = (nextScale, nextHeight = pinchStateRef.current.effectiveSheetH) => {
    const clamped = Number.isFinite(nextScale) && nextScale >= 0.25 ? nextScale : 1;
    const h = Math.max(paperMinHeight, Number.isFinite(nextHeight) && nextHeight > 0 ? nextHeight : paperMinHeight);
    if (scalerBoxRef.current) {
      scalerBoxRef.current.style.transform = `scale(${clamped})`;
    }
    if (sizerBoxRef.current) {
      sizerBoxRef.current.style.width = `${Math.max(1, Math.round(paperWidth * clamped))}px`;
      sizerBoxRef.current.style.height = `${Math.max(1, Math.round(h * clamped))}px`;
    }
  };

  const resetZoomToFit = () => {
    const fit =
      Number.isFinite(pinchStateRef.current.fitScale) && pinchStateRef.current.fitScale >= 0.25
        ? pinchStateRef.current.fitScale
        : 1;
    pinchStateRef.current.active = false;
    pinchStateRef.current.initialDistance = 0;
    pinchStateRef.current.currentScale = fit;
    syncDomScale(fit);
    if (viewportRef.current) {
      viewportRef.current.classList.remove('oa-is-pinch-zoomed');
      viewportRef.current.scrollLeft = 0;
      requestAnimationFrame(() => {
        if (viewportRef.current) viewportRef.current.scrollLeft = 0;
      });
    }
    setScale(fit);
    setAutoFit(true);
  };

  useEffect(() => {
    const onResize = () => setIsMobileView(window.innerWidth <= 1080);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setSheetHeight(paperMinHeight);
    resetZoomToFit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orientation, isMobilePortraitPreview, paperMinHeight]);

  useEffect(() => {
    if (!autoFit || !viewportRef.current) return;
    viewportRef.current.scrollLeft = 0;
  }, [autoFit, safeScale]);

  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return undefined;
    const measure = () => {
      const h = el.offsetHeight;
      if (Number.isFinite(h) && h > 0) {
        const nextH = isMobilePortraitPreview
          ? Math.max(1123, Math.ceil(h * (794 / 1123)))
          : h;
        pinchStateRef.current.effectiveSheetH = Math.max(paperMinHeight, nextH);
        setSheetHeight(nextH);
      }
    };
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [paperWidth, paperMinHeight, isMobilePortraitPreview]);

  useLayoutEffect(() => {
    const computeFitScale = () => {
      if (!viewportRef.current) return;
      const vpWidth = viewportRef.current.clientWidth;
      if (!Number.isFinite(vpWidth) || vpWidth <= 0) return;
      setViewportWidth(vpWidth);
      const compactMobile = typeof window !== 'undefined' && window.innerWidth <= 1080;
      const availWidth = vpWidth - (compactMobile ? 6 : 20);
      const nextFit =
        availWidth > 100 && availWidth < paperWidth
          ? Math.max(0.3, Math.min(1, Math.floor((availWidth / paperWidth) * 1000) / 1000))
          : 1;
      pinchStateRef.current.fitScale = nextFit;
      if (!autoFit || pinchStateRef.current.active) return;
      pinchStateRef.current.currentScale = nextFit;
      setScale(nextFit);
      syncDomScale(nextFit);
      if (viewportRef.current.scrollLeft !== 0) {
        viewportRef.current.scrollLeft = 0;
      }
    };

    computeFitScale();
    const ro = new ResizeObserver(() => computeFitScale());
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', computeFitScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeFitScale);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFit, paperWidth]);

  // Rule 16: Bulletproof 60fps 2-finger Pinch-to-Zoom for Mobile (/m)
  // Uses Sizing Wrapper + top-left origin + NaN/distance guards + scrollLeft reset so
  // repeated zoom-in/zoom-out can NEVER lose or hide the A4 paper off-screen.
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return undefined;

    const MAX_PINCH_SCALE = 2.0;

    const beginPinch = (t0, t1) => {
      const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
      if (!Number.isFinite(dist) || dist < 12) return false;
      const fit =
        Number.isFinite(pinchStateRef.current.fitScale) && pinchStateRef.current.fitScale >= 0.25
          ? pinchStateRef.current.fitScale
          : 0.45;
      const cur =
        Number.isFinite(pinchStateRef.current.currentScale) && pinchStateRef.current.currentScale >= fit
          ? pinchStateRef.current.currentScale
          : fit;

      pinchStateRef.current.active = true;
      pinchStateRef.current.initialDistance = dist;
      pinchStateRef.current.initialScale = cur;
      pinchStateRef.current.currentScale = cur;

      const sizer = sizerBoxRef.current;
      if (sizer) {
        const rect = sizer.getBoundingClientRect();
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        pinchStateRef.current.focalPaperX = Math.max(0, Math.min(paperWidth, (midX - rect.left) / cur));
        pinchStateRef.current.focalPaperY = Math.max(0, (midY - rect.top) / cur);
      }
      return true;
    };

    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        beginPinch(e.touches[0], e.touches[1]);
      } else if (e.touches.length > 2) {
        pinchStateRef.current.active = false;
        pinchStateRef.current.initialDistance = 0;
      }
    };

    const onTouchMove = (e) => {
      if (e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();

      const t0 = e.touches[0];
      const t1 = e.touches[1];
      if (!pinchStateRef.current.active) {
        if (!beginPinch(t0, t1)) return;
      }

      const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
      const initDist = pinchStateRef.current.initialDistance;
      if (!Number.isFinite(dist) || !Number.isFinite(initDist) || initDist < 12) return;

      const ratio = dist / initDist;
      if (!Number.isFinite(ratio) || ratio <= 0) return;

      const minScale = Math.max(0.25, pinchStateRef.current.fitScale || 0.45);
      const rawNext = pinchStateRef.current.initialScale * ratio;
      if (!Number.isFinite(rawNext)) return;

      const nextScale = Math.max(minScale, Math.min(MAX_PINCH_SCALE, rawNext));
      pinchStateRef.current.currentScale = nextScale;

      syncDomScale(nextScale);

      if (nextScale > minScale + 0.02) {
        vp.classList.add('oa-is-pinch-zoomed');
        const vpRect = vp.getBoundingClientRect();
        const midX = (t0.clientX + t1.clientX) / 2;
        const desiredScrollLeft = pinchStateRef.current.focalPaperX * nextScale - (midX - vpRect.left);
        if (Number.isFinite(desiredScrollLeft)) {
          const maxScroll = Math.max(0, Math.round(paperWidth * nextScale) - vp.clientWidth);
          vp.scrollLeft = Math.max(0, Math.min(maxScroll, desiredScrollLeft));
        }
      } else {
        vp.scrollLeft = 0;
      }
    };

    const onTouchEnd = (e) => {
      if (!pinchStateRef.current.active || e.touches.length >= 2) return;
      pinchStateRef.current.active = false;
      pinchStateRef.current.initialDistance = 0;

      const fit =
        Number.isFinite(pinchStateRef.current.fitScale) && pinchStateRef.current.fitScale >= 0.25
          ? pinchStateRef.current.fitScale
          : 1;
      const cur = Number.isFinite(pinchStateRef.current.currentScale)
        ? pinchStateRef.current.currentScale
        : fit;
      const finalScale = Number(Math.max(fit, Math.min(MAX_PINCH_SCALE, cur)).toFixed(3));

      // Snap cleanly back to exact full-width Auto-Fit & reset scrollLeft to 0 whenever pinched down near fitScale
      if (finalScale <= fit + 0.03) {
        pinchStateRef.current.currentScale = fit;
        syncDomScale(fit);
        vp.classList.remove('oa-is-pinch-zoomed');
        vp.scrollLeft = 0;
        setScale(fit);
        setAutoFit(true);
        requestAnimationFrame(() => {
          if (viewportRef.current) viewportRef.current.scrollLeft = 0;
        });
      } else {
        pinchStateRef.current.currentScale = finalScale;
        syncDomScale(finalScale);
        setAutoFit(false);
        setScale(finalScale);
      }
    };

    // Prevent iOS Safari native pinch gesture from colliding with our A4 viewport zoom
    const preventSafariGesture = (e) => {
      if (e.cancelable) e.preventDefault();
    };

    vp.addEventListener('touchstart', onTouchStart, { passive: true });
    vp.addEventListener('touchmove', onTouchMove, { passive: false });
    vp.addEventListener('touchend', onTouchEnd, { passive: true });
    vp.addEventListener('touchcancel', onTouchEnd, { passive: true });
    vp.addEventListener('gesturestart', preventSafariGesture, { passive: false });
    vp.addEventListener('gesturechange', preventSafariGesture, { passive: false });
    return () => {
      vp.removeEventListener('touchstart', onTouchStart);
      vp.removeEventListener('touchmove', onTouchMove);
      vp.removeEventListener('touchend', onTouchEnd);
      vp.removeEventListener('touchcancel', onTouchEnd);
      vp.removeEventListener('gesturestart', preventSafariGesture);
      vp.removeEventListener('gesturechange', preventSafariGesture);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperWidth]);

  const startProgressSession = (kind, initialLabel) => {
    const startedAt = Date.now();
    setExportProgress({
      kind,
      pct: 2,
      label: initialLabel,
      startedAt,
      elapsedSec: 0
    });
    return ({ pct, label }) => {
      setExportProgress((prev) => {
        if (!prev || prev.kind !== kind) return prev;
        const safePct = Math.max(prev.pct, Math.min(100, Math.round(Number(pct) || prev.pct)));
        return {
          ...prev,
          pct: safePct,
          label: label || prev.label,
          elapsedSec: Number(((Date.now() - prev.startedAt) / 1000).toFixed(1))
        };
      });
    };
  };

  const handleDownloadWord = async () => {
    if (isExportingWord || exportProgress) return;
    setIsExportingWord(true);
    const pushProgress = startProgressSession('word', 'កំពុងត្រៀមបង្កើតឯកសារ Word...');
    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef.current) return;
      await exportA4SheetToWord(sheetRef.current, pdfFileName, orientation, pushProgress);
    } finally {
      setIsExportingWord(false);
      setExportProgress(null);
    }
  };

  const handleDownloadExcel = async () => {
    if (isExportingExcel || exportProgress) return;
    setIsExportingExcel(true);
    const pushProgress = startProgressSession('excel', 'កំពុងត្រៀមបង្កើតតារាង Excel...');
    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef.current) return;
      await exportA4SheetToExcel(sheetRef.current, pdfFileName, orientation, pushProgress);
    } finally {
      setIsExportingExcel(false);
      setExportProgress(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (isExporting || exportProgress) return;
    setIsExporting(true);
    const pushProgress = startProgressSession('pdf', 'កំពុងត្រៀមបង្កើតឯកសារ PDF...');
    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef.current) return;
      await exportA4SheetToPdf(sheetRef.current, pdfFileName, orientation, pushProgress);
    } finally {
      setIsExporting(false);
      setExportProgress(null);
    }
  };

  const handlePrintSheet = async () => {
    if (isPrinting || exportProgress) return;
    if (mobilePrintBlobUrlRef.current) {
      closeMobilePrintReady(0);
    }
    setIsPrinting(true);
    const pushProgress = startProgressSession('print', 'កំពុងត្រៀមឯកសារសម្រាប់ Print...');
    try {
      await flushInlineEditsAndWaitFrame();
      if (!sheetRef.current) return;
      await printA4Sheet(sheetRef.current, orientation, pushProgress, {
        filename: pdfFileName,
        title,
        onMobileReady: (payload) => {
          if (mobilePrintBlobUrlRef.current && mobilePrintBlobUrlRef.current !== payload?.blobUrl) {
            revokeBlobUrlLater(mobilePrintBlobUrlRef.current, 0);
          }
          mobilePrintBlobUrlRef.current = payload?.blobUrl || null;
          setMobilePrintReady(payload);
        }
      });
    } finally {
      setIsPrinting(false);
      setExportProgress(null);
    }
  };

  const handleTriggerMobileAirPrint = () => {
    if (!mobilePrintReady) return;
    const { file, title: docTitle, blobUrl, canShareFiles } = mobilePrintReady;

    if (
      canShareFiles &&
      file &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function'
    ) {
      // Synchronous call inside onClick preserves 100% fresh iOS Safari/PWA user gesture
      navigator
        .share({
          files: [file],
          title: docTitle
        })
        .then(() => {
          closeMobilePrintReady(1500);
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          window.open(blobUrl, '_blank', 'noopener,noreferrer');
        });
      return;
    }

    window.open(blobUrl, '_blank', 'noopener,noreferrer');
  };

  const liveExportPct = exportProgress ? exportProgress.pct : 0;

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
        disabled={isExporting || Boolean(exportProgress)}
        title="ទាញយកជាឯកសារ PDF"
      >
        <Download size={15} strokeWidth={2.2} className="oa-m-exp-icon" aria-hidden="true" />
        <span>{isExporting ? `${liveExportPct}%` : 'PDF'}</span>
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
        disabled={isPrinting || Boolean(exportProgress)}
        title="បោះពុម្ពឯកសារ A4"
      >
        <Printer size={15} strokeWidth={2.2} className="oa-m-exp-icon" aria-hidden="true" />
        <span>{isPrinting ? `${liveExportPct}%` : 'Print'}</span>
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

          {/* Far-right end action order: PC (/p) => Word | Excel | PDF | Telegram | Print (hidden for unauthenticated Viewers) */}
          {canExport && (
            <div className="oa-a4-desk-actions">
              <button
                type="button"
                className="oa-btn-matte oa-btn-matte-word oa-pc-only-btn"
                onClick={handleDownloadWord}
                disabled={isExportingWord || Boolean(exportProgress)}
                title="ទាញយកជាឯកសារ Microsoft Word (.docx)"
              >
                {isExportingWord ? `⏳ ${liveExportPct}%` : '📝 Word'}
              </button>
              <button
                type="button"
                className="oa-btn-matte oa-btn-matte-excel oa-pc-only-btn"
                onClick={handleDownloadExcel}
                disabled={isExportingExcel || Boolean(exportProgress)}
                title="ទាញយកជាតារាង Microsoft Excel (.xlsx)"
              >
                {isExportingExcel ? `⏳ ${liveExportPct}%` : '📊 Excel'}
              </button>
              <button
                type="button"
                className="oa-btn-matte oa-btn-matte-pdf"
                onClick={handleDownloadPdf}
                disabled={isExporting || Boolean(exportProgress)}
                title="ទាញយកជាឯកសារ PDF"
              >
                {isExporting ? `⏳ ${liveExportPct}%` : '📥 PDF'}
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
                disabled={isPrinting || Boolean(exportProgress)}
                title="បោះពុម្ពឯកសារ A4"
              >
                {isPrinting ? `⏳ ${liveExportPct}%` : '🖨️ Print'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mobile-Only Segmented Mode Bar & Unified Soft-White Export Strip (Budget, Ceremonies & Admin Letters) */}
      {useMobileSubMode && (
        <div className="oa-m-submode-dock oa-no-print">
          {mobileSubModeBar}
        </div>
      )}

      {isMobileView && canExport && (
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
        const scaledPaperWidth = Math.max(1, Math.round(paperWidth * safeScale));
        const scaledPaperHeight = Math.max(1, Math.round(effectiveSheetH * safeScale));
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
        const isPinchZoomed = !autoFit && safeScale > fitScaleNow + 0.02;
        const zoomPct = Math.max(100, Math.round((safeScale / Math.max(0.25, fitScaleNow)) * 100));

        return (
          <div className={isMobileView ? 'oa-m-desk-stage' : 'oa-pc-desk-stage'}>
            {isMobileView && isPinchZoomed && (
              <div className="oa-m-zoom-reset-dock oa-no-print">
                <button
                  type="button"
                  className="oa-m-zoom-reset-pill"
                  onClick={(e) => {
                    e.stopPropagation();
                    resetZoomToFit();
                  }}
                  title="ត្រឡប់ទំហំក្រដាសពេញអេក្រង់"
                >
                  <RotateCcw size={13} strokeWidth={2.4} aria-hidden="true" />
                  <span>{zoomPct}% • ពេញអេក្រង់</span>
                </button>
              </div>
            )}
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
                ref={sizerBoxRef}
                className="oa-a4-sizer-box"
                style={{
                  position: 'relative',
                  zIndex: 5,
                  width: `${scaledPaperWidth}px`,
                  height: `${scaledPaperHeight}px`,
                  flexShrink: 0,
                  margin: '0 auto'
                }}
              >
                <div
                  ref={scalerBoxRef}
                  className="oa-a4-scaler-box"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: `${paperWidth}px`,
                    transform: `scale(${safeScale})`,
                    transformOrigin: 'top left',
                    transition: 'none'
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
          </div>
        );
      })()}

      {exportProgress &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="oa-tg-progress-card oa-no-print" role="status" aria-live="polite">
            <div className="oa-tg-progress-top">
              <span className="oa-tg-progress-title">
                {exportProgress.kind === 'print' ? (
                  <Printer size={14} className="oa-tg-progress-icon" />
                ) : exportProgress.kind === 'pdf' ? (
                  <Download size={14} className="oa-tg-progress-icon" />
                ) : exportProgress.kind === 'excel' ? (
                  <FileSpreadsheet size={14} className="oa-tg-progress-icon" />
                ) : (
                  <FileText size={14} className="oa-tg-progress-icon" />
                )}
                <span>
                  {exportProgress.kind === 'print'
                    ? 'កំពុងរៀបចំបោះពុម្ព (Print)'
                    : exportProgress.kind === 'pdf'
                      ? 'កំពុងទាញយក PDF'
                      : exportProgress.kind === 'excel'
                        ? 'កំពុងបង្កើត Excel (.xlsx)'
                        : 'កំពុងបង្កើត Word (.docx)'}
                </span>
              </span>
              <span className="oa-tg-progress-pct">{exportProgress.pct}%</span>
            </div>
            <div className="oa-tg-progress-track">
              <div className="oa-tg-progress-fill" style={{ width: `${exportProgress.pct}%` }} />
            </div>
            <div className="oa-tg-progress-meta">
              <span className="oa-tg-progress-stage">{exportProgress.label}</span>
              <span className="oa-tg-progress-time">{exportProgress.elapsedSec.toFixed(1)}s</span>
            </div>
          </div>,
          document.getElementById('ocean-admin-app') || document.body
        )}

      {mobilePrintReady &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="oa-m-print-ready-backdrop oa-no-print"
            role="presentation"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeMobilePrintReady(1500);
            }}
          >
            <div
              className="oa-m-print-ready-card"
              role="dialog"
              aria-modal="true"
              aria-label="ឯកសារត្រៀមបោះពុម្ព A4"
            >
              <div className="oa-m-print-ready-head">
                <div className="oa-m-print-ready-title-wrap">
                  <span className="oa-m-print-ready-check" aria-hidden="true">
                    <CheckCircle2 size={18} strokeWidth={2.3} />
                  </span>
                  <div className="oa-m-print-ready-titles">
                    <div className="oa-m-print-ready-title">ឯកសារត្រៀម Print រួចរាល់</div>
                    <div className="oa-m-print-ready-filename">{mobilePrintReady.filename}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="oa-m-print-ready-close"
                  onClick={() => closeMobilePrintReady(1500)}
                  aria-label="បិទ"
                >
                  <X size={18} strokeWidth={2.2} />
                </button>
              </div>

              <div className="oa-m-print-ready-badges">
                <span
                  className={`oa-m-print-ready-pill ${
                    mobilePrintReady.orientation === 'landscape' ? 'oa-is-landscape' : 'oa-is-portrait'
                  }`}
                >
                  {mobilePrintReady.orientation === 'landscape'
                    ? 'ក្រដាស A4 ផ្ដេក (Landscape)'
                    : 'ក្រដាស A4 បញ្ឈរ (Portrait)'}
                </span>
                <span className="oa-m-print-ready-pill oa-is-meta">
                  {toKhmerDigits(mobilePrintReady.pageCount)} ទំព័រ • {toKhmerDigits(mobilePrintReady.sizeKb)} KB
                </span>
              </div>

              <button
                type="button"
                className="oa-m-print-ready-primary"
                onClick={handleTriggerMobileAirPrint}
              >
                <Printer size={18} strokeWidth={2.2} aria-hidden="true" />
                <span>
                  {mobilePrintReady.canShareFiles
                    ? 'បើកផ្ទាំង Print / Share (AirPrint)'
                    : 'បើកក្រដាស A4 សម្រាប់ Print'}
                </span>
              </button>

              <p className="oa-m-print-ready-tip">
                {mobilePrintReady.canShareFiles
                  ? 'ចុចប៊ូតុងខាងលើ រួចជ្រើស «Print» ក្នុងផ្ទាំង Share — ក្រដាសនឹងចេញខ្នាត A4 ពិតប្រាកដ (មិនកាត់ផ្ដេក និងគ្មានអក្សរវេបសាយ)។'
                  : 'បើកឯកសារ PDF ពិតប្រាកដ រួចជ្រើស Share → Print ដើម្បីបោះពុម្ពខ្នាត A4 ត្រឹមត្រូវ។'}
              </p>

              <div className="oa-m-print-ready-sec-row">
                <a
                  className="oa-m-print-ready-sec-btn"
                  href={mobilePrintReady.blobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={15} strokeWidth={2.1} aria-hidden="true" />
                  <span>បើកមើល PDF</span>
                </a>
                <a
                  className="oa-m-print-ready-sec-btn"
                  href={mobilePrintReady.blobUrl}
                  download={mobilePrintReady.filename}
                >
                  <Download size={15} strokeWidth={2.1} aria-hidden="true" />
                  <span>ទាញយក PDF</span>
                </a>
              </div>
            </div>
          </div>,
          document.getElementById('ocean-admin-app') || document.body
        )}
    </div>
  );
}
