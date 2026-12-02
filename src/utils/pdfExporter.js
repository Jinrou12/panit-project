import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
export {
  buildA4SheetExcelBlob,
  buildA4SheetWordBlob,
  exportA4SheetToExcel,
  exportA4SheetToWord,
  exportStatisticsToExcelXlsx
} from './officeExporter';

/**
 * Rule 11: WYSIWYG Screen === Export Guard
 * Enforces single-sided 0.55px solid #4b5563 hairlines on all tables inside offscreen clones
 * so html2canvas never draws double-thick borders.
 */
export function enforceWysiwygTableHairlines(containerEl) {
  if (!containerEl) return;
  const tables = containerEl.querySelectorAll('table');
  tables.forEach((table) => {
    table.style.borderCollapse = 'separate';
    table.style.borderSpacing = '0';
    table.style.borderTop = '0.55px solid #4b5563';
    table.style.borderLeft = '0.55px solid #4b5563';
    table.style.borderRight = 'none';
    table.style.borderBottom = 'none';

    const cells = table.querySelectorAll('th, td');
    cells.forEach((cell) => {
      cell.style.borderTop = 'none';
      cell.style.borderLeft = 'none';
      cell.style.borderRight = '0.55px solid #4b5563';
      cell.style.borderBottom = '0.55px solid #4b5563';
    });
  });
}

async function waitForCloneAssets(containerEl) {
  try {
    if (typeof document !== 'undefined' && document.fonts) {
      if (typeof document.fonts.load === 'function') {
        await Promise.allSettled([
          document.fonts.load("400 14px 'Khmer OS Siemreap'"),
          document.fonts.load("700 14px 'Khmer OS Siemreap'"),
          document.fonts.load("400 16px 'Khmer OS Muol Light'"),
          document.fonts.load("400 14px 'Khmer OS Battambang'"),
          document.fonts.load("400 18px 'Tacteing'")
        ]);
      }
      if (document.fonts.ready) {
        await document.fonts.ready;
      }
    }
  } catch {
    // ignore font readiness errors
  }

  const imgs = Array.from(containerEl.querySelectorAll('img'));
  if (imgs.length === 0) return;

  await Promise.all(
    imgs.map(
      (img) =>
        new Promise((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const timer = window.setTimeout(resolve, 2500);
          const done = () => {
            window.clearTimeout(timer);
            resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        })
    )
  );
}

/**
 * Measure all tables inside clone so continuation pages (Page 2..N) that begin inside a table
 * automatically get a crisp closing top hairline across the exact table width
 * WITHOUT repeating the <thead> header.
 */
function measureCloneTables(clone) {
  const cloneRect = clone.getBoundingClientRect();
  return Array.from(clone.querySelectorAll('table')).map((table) => {
    const tRect = table.getBoundingClientRect();
    return {
      leftX: Math.max(0, Math.floor(tRect.left - cloneRect.left)),
      rightX: Math.ceil(tRect.right - cloneRect.left),
      topY: Math.round(tRect.top - cloneRect.top),
      bottomY: Math.round(tRect.bottom - cloneRect.top)
    };
  });
}

/**
 * Detect whether a sliced canvas contains any real non-white ink (prevents accidental blank trailing pages).
 */
function canvasHasVisibleInk(canvas) {
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return true;
    const { width, height } = canvas;
    if (width <= 0 || height <= 0) return false;
    const data = ctx.getImageData(0, 0, width, height).data;
    for (let i = 0; i < data.length; i += 64) {
      if (data[i] < 248 || data[i + 1] < 248 || data[i + 2] < 248) {
        return true;
      }
    }
    return false;
  } catch {
    return true;
  }
}

/**
 * Compute row-aware vertical page break Y positions (in CSS pixels relative to clone top).
 * - Never repeats <thead> on Page 2..N.
 * - Gently fits single-page sheets within 4.5% overflow onto 1 clean A4 page (zero accidental blank Page 2).
 * - Preserves clean top & bottom white margins on EVERY page.
 */
function computeSmartPageBreaks(clone, pagePxH, tablesMeta, topMarginPx = 32, bottomMarginPx = 30) {
  const totalH = Math.ceil(clone.scrollHeight || clone.getBoundingClientRect().height || pagePxH);
  if (totalH <= Math.round(pagePxH * 1.045)) {
    return [{ startY: 0, endY: totalH, topPadPx: 0, insideTable: null, fitSinglePage: true }];
  }

  const cloneRect = clone.getBoundingClientRect();
  const safeBreakCandidates = new Set([0, totalH]);

  const blockNodes = clone.querySelectorAll('tr, h1, h2, .oa-a4-paragraph, .oa-a4-signatures-grid');
  blockNodes.forEach((node) => {
    const r = node.getBoundingClientRect();
    const top = Math.round(r.top - cloneRect.top);
    const bottom = Math.round(r.bottom - cloneRect.top);
    if (top > 12 && top < totalH - 12) safeBreakCandidates.add(top);
    if (bottom > 12 && bottom < totalH - 12) safeBreakCandidates.add(bottom);
  });

  Array.from(clone.children).forEach((child) => {
    const r = child.getBoundingClientRect();
    const top = Math.round(r.top - cloneRect.top);
    const bottom = Math.round(r.bottom - cloneRect.top);
    if (top > 12 && top < totalH - 12) safeBreakCandidates.add(top);
    if (bottom > 12 && bottom < totalH - 12) safeBreakCandidates.add(bottom);
  });

  const sortedBreaks = Array.from(safeBreakCandidates).sort((a, b) => a - b);
  const slices = [];
  let cursorY = 0;
  let pageIndex = 0;

  while (cursorY < totalH - 4 && pageIndex < 80) {
    const topPadPx = pageIndex === 0 ? 0 : topMarginPx;
    const activeTable =
      pageIndex > 0
        ? tablesMeta.find((t) => cursorY > t.topY + 4 && cursorY < t.bottomY - 4) || null
        : null;

    const usableH = Math.max(120, pagePxH - topPadPx - bottomMarginPx);
    const hardLimitY = Math.min(totalH, cursorY + usableH);

    if (hardLimitY >= totalH - 4) {
      slices.push({
        startY: cursorY,
        endY: totalH,
        topPadPx,
        insideTable: activeTable,
        fitSinglePage: false
      });
      break;
    }

    let bestBreak = null;
    for (let i = sortedBreaks.length - 1; i >= 0; i -= 1) {
      const y = sortedBreaks[i];
      if (y <= hardLimitY && y >= cursorY + usableH * 0.35) {
        bestBreak = y;
        break;
      }
    }

    const nextY = bestBreak !== null ? bestBreak : hardLimitY;
    slices.push({
      startY: cursorY,
      endY: nextY,
      topPadPx,
      insideTable: activeTable,
      fitSinglePage: false
    });
    cursorY = nextY;
    pageIndex += 1;
  }

  return slices;
}

/**
 * Shared 100% WYSIWYG A4 PDF builder used by BOTH `exportA4SheetToPdf` and `printA4Sheet`
 * so Screen === PDF === Print with ZERO browser date/URL/title headers or footers.
 */
async function buildA4SheetPdfDocument(
  sheetElement,
  orientation = 'portrait',
  { compactForUpload = false, uploadScale = null, jpegQuality = 0.9, onProgress = null } = {}
) {
  if (!sheetElement) return null;
  const report = (pct, label) => {
    if (typeof onProgress === 'function') {
      onProgress({ pct, stage: 'build', label });
    }
  };
  report(6, 'កំពុងរៀបចំក្រដាស A4 និងពុម្ពអក្សរខ្មែរ...');

  const isLandscape = orientation === 'landscape';
  const exactWidth = isLandscape ? 1123 : 794;
  const exactPageHeight = isLandscape ? 794 : 1123;

  const offscreenWrap = document.createElement('div');
  offscreenWrap.className = 'oa-pdf-offscreen-host';
  offscreenWrap.style.position = 'fixed';
  offscreenWrap.style.left = '-10000px';
  offscreenWrap.style.top = '0';
  offscreenWrap.style.width = `${exactWidth}px`;
  offscreenWrap.style.background = '#ffffff';
  offscreenWrap.style.color = '#000000';
  offscreenWrap.style.zIndex = '-1';
  offscreenWrap.style.pointerEvents = 'none';
  offscreenWrap.style.webkitTextSizeAdjust = 'none';
  offscreenWrap.style.textSizeAdjust = 'none';
  offscreenWrap.style.maxHeight = '999999px';

  const clone = sheetElement.cloneNode(true);
  // Force authentic Black & White output on PDF/Telegram/Print (strips screen-only Income/Expense/Balance tints)
  clone.classList.add('oa-export-bw');
  // Strip mobile Portrait preview, PC-mirror scale & selection classes so PDF / Telegram / Print ALWAYS export authentic Landscape (1123x794)
  clone.classList.remove('oa-m-portrait-preview', 'oa-m-pc-mirror-sheet');
  clone
    .querySelectorAll('.oa-m-portrait-preview, .oa-m-pc-mirror-sheet, .oa-m-row-selected, .oa-m-cell-selected')
    .forEach((el) => {
      el.classList.remove('oa-m-portrait-preview', 'oa-m-pc-mirror-sheet', 'oa-m-row-selected', 'oa-m-cell-selected');
    });
  clone
    .querySelectorAll('.oa-no-print, .oa-row-delete-btn, .oa-row-edit-actions, .oa-inline-empty-placeholder')
    .forEach((el) => el.remove());
  clone.querySelectorAll('.oa-donor-jump-highlight').forEach((el) => {
    el.classList.remove('oa-donor-jump-highlight');
  });

  clone.querySelectorAll('input, textarea').forEach((inp) => {
    const span = document.createElement('span');
    span.textContent = inp.value || '';
    inp.replaceWith(span);
  });

  clone.style.width = `${exactWidth}px`;
  clone.style.minWidth = `${exactWidth}px`;
  clone.style.minHeight = `${exactPageHeight}px`;
  clone.style.margin = '0';
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.style.background = '#ffffff';
  clone.style.color = '#000000';

  enforceWysiwygTableHairlines(clone);
  offscreenWrap.appendChild(clone);

  const appHost = document.getElementById('ocean-admin-app') || document.body;
  appHost.appendChild(offscreenWrap);

  try {
    await waitForCloneAssets(clone);
    await new Promise((resolve) => window.requestAnimationFrame(() => resolve()));

    const cloneCs = window.getComputedStyle(clone);
    const padTopPx = Math.max(24, Math.round(parseFloat(cloneCs.paddingTop) || 34));
    const padBottomPx = Math.max(24, Math.round(parseFloat(cloneCs.paddingBottom) || 30));

    const tablesMeta = measureCloneTables(clone);
    const slices = computeSmartPageBreaks(clone, exactPageHeight, tablesMeta, padTopPx, padBottomPx);
    const captureScale = compactForUpload
      ? uploadScale || (slices.length > 6 ? 1.5 : 1.8)
      : 2;

    report(14, 'កំពុងថតក្រដាស A4 ច្បាស់...');

    const fullCanvas = await html2canvas(clone, {
      scale: captureScale,
      useCORS: true,
      backgroundColor: '#ffffff',
      width: exactWidth,
      windowWidth: exactWidth,
      windowHeight: exactPageHeight,
      onclone: (clonedDoc) => {
        // Kill Android/iOS Mobile Chrome Font Boosting & keep Khmer ligatures 100% intact inside html2canvas clone
        const guardStyle = clonedDoc.createElement('style');
        guardStyle.textContent = `
          html, body, .oa-pdf-offscreen-host, .oa-pdf-offscreen-host * {
            -webkit-text-size-adjust: none !important;
            -moz-text-size-adjust: none !important;
            text-size-adjust: none !important;
          }
          .oa-pdf-offscreen-host,
          .oa-pdf-offscreen-host .admin-a4-page-sheet,
          .oa-pdf-offscreen-host table,
          .oa-pdf-offscreen-host tr,
          .oa-pdf-offscreen-host th,
          .oa-pdf-offscreen-host td,
          .oa-pdf-offscreen-host p,
          .oa-pdf-offscreen-host div,
          .oa-pdf-offscreen-host h1,
          .oa-pdf-offscreen-host h2 {
            max-height: 999999px !important;
          }
          .oa-pdf-offscreen-host .admin-a4-page-sheet * {
            letter-spacing: normal !important;
          }
        `;
        clonedDoc.head.appendChild(guardStyle);
      }
    });

    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pageW = isLandscape ? 297 : 210;
    const pageH = isLandscape ? 210 : 297;
    const mmPerCssPx = pageW / exactWidth;

    // For Telegram uploads, ALWAYS use crisp high-quality JPEG (even for 1-page sheets)
    // so 1-page PDFs stay ~200-350KB and 10-page PDFs stay ~1.5MB (well under Vercel's 4.5MB limit).
    const useCompactJpeg = Boolean(compactForUpload);
    const imgFormat = useCompactJpeg ? 'JPEG' : 'PNG';
    const encodeCanvas = (c) =>
      useCompactJpeg ? c.toDataURL('image/jpeg', jpegQuality) : c.toDataURL('image/png');

    report(26, 'កំពុងបម្លែងជាឯកសារ PDF...');

    if (slices.length === 1) {
      const imgData = encodeCanvas(fullCanvas);
      const naturalH = (fullCanvas.height * pageW) / fullCanvas.width;
      if (naturalH <= pageH) {
        pdf.addImage(imgData, imgFormat, 0, 0, pageW, naturalH);
      } else {
        const fitScale = pageH / naturalH;
        const fitW = pageW * fitScale;
        const offsetX = (pageW - fitW) / 2;
        pdf.addImage(imgData, imgFormat, offsetX, 0, fitW, pageH);
      }
      report(33, 'កំពុងបង្ហើយឯកសារ PDF...');
    } else {
      let addedPages = 0;

      slices.forEach((slice, sliceIdx) => {
        const srcY = Math.max(0, Math.round(slice.startY * captureScale));
        const srcEndY = Math.min(fullCanvas.height, Math.round(slice.endY * captureScale));
        const bodySrcH = Math.max(1, srcEndY - srcY);

        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = fullCanvas.width;
        pageCanvas.height = bodySrcH;
        const ctx = pageCanvas.getContext('2d');

        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

          ctx.drawImage(
            fullCanvas,
            0,
            srcY,
            fullCanvas.width,
            bodySrcH,
            0,
            0,
            fullCanvas.width,
            bodySrcH
          );

          if (addedPages > 0 && !canvasHasVisibleInk(pageCanvas)) {
            return;
          }

          // Close the top border cleanly on Page 2..N when continuing inside a table (NO repeated <thead>)
          if (slice.insideTable) {
            const x1 = slice.insideTable.leftX * captureScale;
            const x2 = slice.insideTable.rightX * captureScale;
            ctx.fillStyle = '#4b5563';
            ctx.fillRect(x1, 0, Math.max(1, x2 - x1), Math.max(1, Math.round(0.6 * captureScale)));
          }
        }

        if (addedPages > 0) {
          pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
        }
        addedPages += 1;

        const sliceImg = encodeCanvas(pageCanvas);
        const destYmm = slice.topPadPx * mmPerCssPx;
        const destHmm = (pageCanvas.height / captureScale) * mmPerCssPx;
        pdf.addImage(sliceImg, imgFormat, 0, destYmm, pageW, Math.min(pageH - destYmm, destHmm));
        const pct = Math.round(26 + ((sliceIdx + 1) / Math.max(1, slices.length)) * 7);
        report(pct, `កំពុងបង្កើត PDF (ទំព័រ ${sliceIdx + 1}/${slices.length})...`);
      });
    }

    return pdf;
  } finally {
    if (offscreenWrap.parentNode) {
      offscreenWrap.parentNode.removeChild(offscreenWrap);
    }
  }
}

function sanitizePdfFilename(filename = 'ឯកសាររដ្ឋបាល-A4.pdf') {
  const base =
    String(filename || 'ឯកសាររដ្ឋបាល-A4')
      .replace(/\.(pdf|docx?|xlsx?|csv)$/i, '')
      .replace(/[\\/:*?"<>|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'ឯកសាររដ្ឋបាល-A4';
  return `${base}.pdf`;
}

/**
 * Builds an exact 100% WYSIWYG A4 PDF Blob + filename (used by Telegram Bot upload).
 */
export async function buildA4SheetPdfBlob(
  sheetElement,
  filename = 'ឯកសាររដ្ឋបាល-A4.pdf',
  orientation = 'portrait',
  onProgress = null
) {
  let pdf = await buildA4SheetPdfDocument(sheetElement, orientation, {
    compactForUpload: true,
    jpegQuality: 0.9,
    onProgress
  });
  if (!pdf) return null;

  let blob = pdf.output('blob');
  // Auto-downscale if an extra-long (20+ page) PDF exceeds Vercel's 3.0MB safe binary upload budget
  if (blob.size > 3.0 * 1024 * 1024) {
    if (typeof onProgress === 'function') {
      onProgress({ pct: 32, stage: 'build', label: 'ឯកសារធំ — កំពុងបង្រួមទំហំឱ្យលឿន...' });
    }
    const smallerPdf = await buildA4SheetPdfDocument(sheetElement, orientation, {
      compactForUpload: true,
      uploadScale: 1.25,
      jpegQuality: 0.78
    });
    if (smallerPdf) {
      pdf = smallerPdf;
      blob = pdf.output('blob');
    }
  }

  if (typeof onProgress === 'function') {
    const kb = Math.max(1, Math.round(blob.size / 1024));
    onProgress({ pct: 35, stage: 'build', label: `បង្កើត PDF រួចរាល់ (${kb} KB)`, totalKb: kb });
  }

  return {
    blob,
    filename: sanitizePdfFilename(filename),
    mimeType: 'application/pdf'
  };
}

/**
 * Exports A4 Portrait (794x1123) or A4 Landscape (1123x794) sheet to exact 100% WYSIWYG PDF.
 */
export async function exportA4SheetToPdf(
  sheetElement,
  filename = 'ឯកសាររដ្ឋបាល-A4.pdf',
  orientation = 'portrait'
) {
  const pdf = await buildA4SheetPdfDocument(sheetElement, orientation);
  if (!pdf) return;
  pdf.save(sanitizePdfFilename(filename));
}

function setDynamicPrintPageRule(cssRuleText) {
  const styleId = 'oa-dynamic-print-orientation';
  let styleEl = document.getElementById(styleId);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = cssRuleText;
  return styleEl;
}

function clearDynamicPrintPageRule() {
  const styleEl = document.getElementById('oa-dynamic-print-orientation');
  if (styleEl && styleEl.parentNode) {
    styleEl.parentNode.removeChild(styleEl);
  }
}

function isMobileTouchDevice() {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
}

let activePrintIframe = null;
let activePrintBlobUrl = null;

function cleanupPreviousPrintIframe() {
  if (activePrintIframe && activePrintIframe.parentNode) {
    activePrintIframe.parentNode.removeChild(activePrintIframe);
  }
  activePrintIframe = null;
  if (activePrintBlobUrl) {
    URL.revokeObjectURL(activePrintBlobUrl);
    activePrintBlobUrl = null;
  }
}

function fallbackDomPrintA4Sheet(sheetElement, orientation = 'portrait') {
  const prevTitle = document.title;
  document.title = '\u200B';
  setDynamicPrintPageRule(`@page { size: A4 ${orientation}; margin: 0 !important; }`);

  if (sheetElement) {
    document
      .querySelectorAll('.oa-print-target')
      .forEach((el) => el.classList.remove('oa-print-target'));
    const hadMobilePortraitPreview = sheetElement.classList.contains('oa-m-portrait-preview');
    const hadMobileMirrorSheet = sheetElement.classList.contains('oa-m-pc-mirror-sheet');
    if (hadMobilePortraitPreview) sheetElement.classList.remove('oa-m-portrait-preview');
    if (hadMobileMirrorSheet) sheetElement.classList.remove('oa-m-pc-mirror-sheet');
    sheetElement.classList.add('oa-print-target', 'oa-export-bw');
    document.body.classList.remove('oa-print-stats-mode');
    document.body.classList.add('oa-print-single-mode');

    let cleaned = false;
    let mediaQuery = null;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.title = prevTitle;
      sheetElement.classList.remove('oa-print-target', 'oa-export-bw');
      if (hadMobilePortraitPreview) sheetElement.classList.add('oa-m-portrait-preview');
      if (hadMobileMirrorSheet) sheetElement.classList.add('oa-m-pc-mirror-sheet');
      document.body.classList.remove('oa-print-single-mode');
      clearDynamicPrintPageRule();
      window.removeEventListener('afterprint', cleanup);
      if (mediaQuery && mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', onMediaChange);
      }
    };

    const onMediaChange = (mql) => {
      if (!mql.matches) window.setTimeout(cleanup, 150);
    };

    window.addEventListener('afterprint', cleanup);
    if (window.matchMedia) {
      mediaQuery = window.matchMedia('print');
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', onMediaChange);
      }
    }
    window.print();
    return;
  }
  window.print();
}

/**
 * 100% Clean A4 Sheet Print for PC & Mobile (/mp).
 * - Prints the EXACT generated A4 PDF blob inside a clean print iframe so Chrome / Edge / Microsoft Print to PDF
 *   NEVER adds browser date/time (`12/1/26, 8:22 PM`), page title (`Ocean Admin...`), URL (`localhost`), or `1/10`!
 * - Guarantees 100% literal parity: Screen === PDF === Print (zero repeated <thead> on Page 2+, closed 4-sided borders).
 */
export async function printA4Sheet(sheetElement, orientation = 'portrait') {
  if (!sheetElement || typeof document === 'undefined') {
    window.print();
    return;
  }

  try {
    const pdf = await buildA4SheetPdfDocument(sheetElement, orientation);
    if (!pdf) {
      fallbackDomPrintA4Sheet(sheetElement, orientation);
      return;
    }

    cleanupPreviousPrintIframe();
    const pdfBlob = pdf.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);

    // Mobile browsers (iOS Safari / Android Chrome) don't support hidden PDF iframe print reliably -> open clean PDF tab
    if (isMobileTouchDevice()) {
      const opened = window.open(blobUrl, '_blank');
      if (!opened) {
        URL.revokeObjectURL(blobUrl);
        fallbackDomPrintA4Sheet(sheetElement, orientation);
        return;
      }
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      return;
    }

    activePrintBlobUrl = blobUrl;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.opacity = '0.01';
    iframe.style.border = '0';
    iframe.style.pointerEvents = 'none';
    iframe.style.zIndex = '-1';
    activePrintIframe = iframe;

    await new Promise((resolve) => {
      let triggered = false;
      const triggerPrint = () => {
        if (triggered) return;
        triggered = true;
        window.setTimeout(() => {
          try {
            if (iframe.contentWindow) {
              iframe.contentWindow.focus();
              iframe.contentWindow.print();
            }
          } catch {
            cleanupPreviousPrintIframe();
            fallbackDomPrintA4Sheet(sheetElement, orientation);
          }
          resolve();
        }, 260);
      };

      iframe.onload = triggerPrint;
      iframe.src = blobUrl;
      document.body.appendChild(iframe);
      // Safety timeout if onload fires late
      window.setTimeout(triggerPrint, 1800);
    });
  } catch {
    fallbackDomPrintA4Sheet(sheetElement, orientation);
  }
}

/**
 * Clean Print helper for Overall Statistics page (/mp).
 * - Uses @page { margin: 0 } + inner page padding + blank temporary document.title
 *   to suppress browser date/URL/title headers & footers cleanly.
 * - Forces clean Light Paper ink/background even when Eye-Care Dark Mode is active.
 */
export function printStatisticsPage() {
  if (typeof document === 'undefined') {
    window.print();
    return;
  }

  const prevTitle = document.title;
  document.title = '\u200B';
  setDynamicPrintPageRule('@page { size: A4 portrait; margin: 0 !important; }');
  document.body.classList.remove('oa-print-single-mode');
  document.body.classList.add('oa-print-stats-mode');

  let cleaned = false;
  let mediaQuery = null;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = prevTitle;
    document.body.classList.remove('oa-print-stats-mode');
    clearDynamicPrintPageRule();
    window.removeEventListener('afterprint', cleanup);
    if (mediaQuery && mediaQuery.removeEventListener) {
      mediaQuery.removeEventListener('change', onMediaChange);
    }
  };

  const onMediaChange = (mql) => {
    if (!mql.matches) {
      window.setTimeout(cleanup, 150);
    }
  };

  window.addEventListener('afterprint', cleanup);
  if (window.matchMedia) {
    mediaQuery = window.matchMedia('print');
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', onMediaChange);
    }
  }

  window.print();
}
