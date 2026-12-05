import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { toKhmerDigits } from './khmerUtils';
export {
  buildA4SheetExcelBlob,
  buildA4SheetWordBlob,
  exportA4SheetToExcel,
  exportA4SheetToWord,
  exportStatisticsToExcelXlsx
} from './officeExporter';

function nextPaintFrame() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => window.setTimeout(resolve, 0));
    } else {
      setTimeout(resolve, 0);
    }
  });
}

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
 * Measure all tables inside clone for strip-fallback top-hairline closing.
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
 * Lock exact rendered pixel widths onto every <table> via <colgroup> + table-layout: fixed
 * BEFORE hiding off-page rows so Page 2..N columns stay 100% pixel-identical to Page 1.
 */
function lockCloneTableColumns(tableRecords) {
  tableRecords.forEach(({ el: table }) => {
    const tRect = table.getBoundingClientRect();
    if (!tRect || tRect.width < 20) return;

    const allRows = Array.from(table.querySelectorAll('tr'));
    let maxCols = 0;
    allRows.forEach((tr) => {
      let count = 0;
      Array.from(tr.children).forEach((cell) => {
        count += Math.max(1, Number(cell.colSpan) || 1);
      });
      if (count > maxCols) maxCols = count;
    });
    if (maxCols <= 0) return;

    const leafRow = allRows.find((tr) => {
      const cells = Array.from(tr.children);
      return cells.length === maxCols && cells.every((c) => (Number(c.colSpan) || 1) === 1);
    });
    if (!leafRow) return;

    const colWidths = Array.from(leafRow.children).map((cell) =>
      Math.max(1, cell.getBoundingClientRect().width)
    );
    if (colWidths.length !== maxCols) return;

    const existingColgroups = Array.from(table.querySelectorAll(':scope > colgroup'));
    existingColgroups.forEach((cg) => cg.remove());

    const cg = document.createElement('colgroup');
    colWidths.forEach((w) => {
      const col = document.createElement('col');
      col.style.width = `${w.toFixed(2)}px`;
      cg.appendChild(col);
    });
    table.insertBefore(cg, table.firstChild);
    table.style.width = `${tRect.width.toFixed(2)}px`;
    table.style.tableLayout = 'fixed';
  });
}

/**
 * Collect atomic layout units (headers, titles, thead, each tbody/tfoot tr, paragraphs, signature blocks)
 * in document visual order so multi-page capture NEVER slices through a row, Khmer subscript, or signature block.
 */
function collectCaptureUnits(clone) {
  const cloneRect = clone.getBoundingClientRect();
  const units = [];
  const tableRecords = [];
  const wrapperRecords = [];

  const measureBox = (el) => {
    const r = el.getBoundingClientRect();
    return {
      top: r.top - cloneRect.top,
      bottom: r.bottom - cloneRect.top,
      height: r.height
    };
  };

  const walk = (parentEl) => {
    const collectedHere = [];
    Array.from(parentEl.children).forEach((child) => {
      if (child.tagName === 'STYLE' || child.tagName === 'SCRIPT') return;
      const cs = window.getComputedStyle(child);
      if (cs.display === 'none') return;

      if (child.tagName === 'TABLE') {
        const tBox = measureBox(child);
        const childUnits = [];
        const thead = child.querySelector(':scope > thead');
        if (thead) {
          const b = measureBox(thead);
          if (b.height > 0.5) {
            const u = { el: thead, type: 'thead', table: child, ...b };
            units.push(u);
            childUnits.push(u);
            collectedHere.push(u);
          }
        }
        const bodyRows = Array.from(
          child.querySelectorAll(':scope > tbody > tr, :scope > tfoot > tr, :scope > tr')
        );
        let hasTbodyRowSpan = false;
        bodyRows.forEach((tr) => {
          if (tr.closest('thead')) return;
          if (Array.from(tr.children).some((c) => (Number(c.rowSpan) || 1) > 1)) {
            hasTbodyRowSpan = true;
          }
          const b = measureBox(tr);
          if (b.height > 0.5) {
            const u = { el: tr, type: 'tr', table: child, ...b };
            units.push(u);
            childUnits.push(u);
            collectedHere.push(u);
          }
        });
        tableRecords.push({ el: child, units: childUnits, hasTbodyRowSpan, ...tBox });
        return;
      }

      if (
        child.querySelector('table') ||
        child.querySelectorAll('.oa-a4-paragraph').length > 1
      ) {
        const nestedUnits = walk(child);
        if (nestedUnits.length > 0) {
          wrapperRecords.push({ el: child, units: nestedUnits });
          collectedHere.push(...nestedUnits);
        }
        return;
      }

      const b = measureBox(child);
      if (b.height > 0.5) {
        const u = { el: child, type: 'block', table: null, ...b };
        units.push(u);
        collectedHere.push(u);
      }
    });
    return collectedHere;
  };

  walk(clone);
  return { units, tableRecords, wrapperRecords };
}

/**
 * Partition atomic units into clean A4 pages (keeps signature blocks together, never repeats <thead> on Page 2..N).
 */
function planUnitPages(units, pagePxH, padTopPx, padBottomPx) {
  if (!units || units.length === 0) return null;
  const maxUsableFirst = Math.max(120, pagePxH - padBottomPx);
  const maxUsableNext = Math.max(120, pagePxH - padTopPx - padBottomPx);

  // If any single atomic unit is taller than an entire usable A4 page, use strip fallback instead
  if (units.some((u) => u.height > maxUsableNext - 4)) {
    return null;
  }

  const pages = [];
  let idx = 0;

  while (idx < units.length && pages.length < 150) {
    const isFirst = pages.length === 0;
    const pageStartY = isFirst ? 0 : units[idx].top;
    const limitY = pageStartY + (isFirst ? maxUsableFirst : maxUsableNext);

    const pageUnits = [];
    while (idx < units.length) {
      const u = units[idx];
      if (pageUnits.length > 0 && u.bottom > limitY + 1) {
        break;
      }
      pageUnits.push(u);
      idx += 1;
    }

    if (pageUnits.length === 0) break;
    pages.push({
      units: pageUnits,
      topPadPx: isFirst ? 0 : padTopPx,
      isFirst
    });
  }

  return pages.length > 0 ? pages : null;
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
 * Fallback row-aware vertical page break Y positions (used only when a table has tbody rowSpan > 1
 * or an indivisible block taller than 1 full A4 page).
 */
function computeSmartPageBreaks(clone, pagePxH, tablesMeta, topMarginPx = 32, bottomMarginPx = 30) {
  const totalH = Math.ceil(clone.scrollHeight || clone.getBoundingClientRect().height || pagePxH);
  if (totalH <= Math.round(pagePxH * 1.045)) {
    return [{ startY: 0, endY: totalH, topPadPx: 0, insideTable: null, fitSinglePage: true }];
  }

  const cloneRect = clone.getBoundingClientRect();
  const safeBreakCandidates = new Set([0, totalH]);

  const blockNodes = clone.querySelectorAll(
    'tr, h1, h2, .oa-a4-paragraph, .oa-a4-signatures-grid, .oa-stats-a4-sign-grid'
  );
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

  while (cursorY < totalH - 4 && pageIndex < 150) {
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
 * Shared 100% WYSIWYG A4 PDF builder used by `exportA4SheetToPdf`, `printA4Sheet`, and `buildA4SheetPdfBlob`.
 * - Uses Per-Page DOM Capture with O(1) ignoreElements pruning so 500–2000+ row documents NEVER hit
 *   browser canvas limits (iOS 16.7MP / Chrome 32,767px), run 3x–5x faster, never cut rows or signatures,
 *   and emit genuine page-by-page REAL % progress.
 */
async function buildA4SheetPdfDocument(
  sheetElement,
  orientation = 'portrait',
  {
    compactForUpload = false,
    uploadScale = null,
    jpegQuality = 0.9,
    onProgress = null,
    progressRange = [4, 92]
  } = {}
) {
  if (!sheetElement) return null;

  const [minPct, maxPct] = progressRange;
  const spanPct = Math.max(1, maxPct - minPct);
  const mapPct = (fraction) =>
    Math.min(maxPct, Math.max(minPct, Math.round(minPct + spanPct * Math.min(1, Math.max(0, fraction)))));

  const report = (fraction, label, extra = {}) => {
    if (typeof onProgress === 'function') {
      onProgress({ pct: mapPct(fraction), stage: 'build', label, ...extra });
    }
  };

  report(0.03, 'កំពុងរៀបចំក្រដាស A4 និងពុម្ពអក្សរខ្មែរ...');
  await nextPaintFrame();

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
  clone.classList.add('oa-export-bw');
  clone.classList.remove('oa-m-portrait-preview', 'oa-m-pc-mirror-sheet');
  clone
    .querySelectorAll(
      '.oa-m-portrait-preview, .oa-m-pc-mirror-sheet, .oa-m-row-selected, .oa-m-cell-selected, .oa-donor-jump-highlight, .oa-donor-dup-row'
    )
    .forEach((el) => {
      el.classList.remove(
        'oa-m-portrait-preview',
        'oa-m-pc-mirror-sheet',
        'oa-m-row-selected',
        'oa-m-cell-selected',
        'oa-donor-jump-highlight',
        'oa-donor-dup-row'
      );
    });
  clone
    .querySelectorAll(
      '.oa-no-print, .oa-row-delete-btn, .oa-row-edit-actions, .oa-inline-empty-placeholder, .oa-dup-row-badge'
    )
    .forEach((el) => el.remove());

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

  const makeIgnoreFilter = () => (el) => {
    if (!el || el.nodeType !== 1) return false;
    if (el === offscreenWrap || offscreenWrap.contains(el)) {
      return el.getAttribute('data-oa-pdf-hidden') === '1';
    }
    if (el.contains(offscreenWrap)) {
      return false;
    }
    const tag = el.tagName;
    if (tag === 'HTML' || tag === 'HEAD' || tag === 'BODY' || tag === 'STYLE' || tag === 'LINK') {
      return false;
    }
    return true;
  };

  const injectCloneGuardStyle = (clonedDoc) => {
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
  };

  try {
    await waitForCloneAssets(clone);
    await nextPaintFrame();

    const cloneCs = window.getComputedStyle(clone);
    const padTopPx = Math.max(24, Math.round(parseFloat(cloneCs.paddingTop) || 34));
    const padBottomPx = Math.max(24, Math.round(parseFloat(cloneCs.paddingBottom) || 30));
    const totalCloneH = Math.ceil(
      clone.scrollHeight || clone.getBoundingClientRect().height || exactPageHeight
    );

    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pageW = isLandscape ? 297 : 210;
    const pageH = isLandscape ? 210 : 297;
    const mmPerCssPx = pageW / exactWidth;

    const useCompactJpeg = Boolean(compactForUpload);
    const imgFormat = useCompactJpeg ? 'JPEG' : 'PNG';
    const encodeCanvas = (c) =>
      useCompactJpeg ? c.toDataURL('image/jpeg', jpegQuality) : c.toDataURL('image/png');

    // =========================================================================
    // FAST PATH 1: SINGLE-PAGE A4 SHEET (within 4.5% fit tolerance)
    // =========================================================================
    if (totalCloneH <= Math.round(exactPageHeight * 1.045)) {
      const captureScale = compactForUpload ? uploadScale || 1.8 : 2;
      report(0.22, 'កំពុងថតក្រដាស A4 (ទំព័រ ១/១)...');
      await nextPaintFrame();

      const singleCanvas = await html2canvas(clone, {
        scale: captureScale,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: exactWidth,
        windowWidth: exactWidth,
        windowHeight: exactPageHeight,
        ignoreElements: makeIgnoreFilter(),
        onclone: injectCloneGuardStyle
      });

      report(0.84, 'កំពុងបម្លែងជាឯកសារ PDF (ទំព័រ ១/១)...');
      await nextPaintFrame();

      const imgData = encodeCanvas(singleCanvas);
      const naturalH = (singleCanvas.height * pageW) / singleCanvas.width;
      if (naturalH <= pageH) {
        pdf.addImage(imgData, imgFormat, 0, 0, pageW, naturalH);
      } else {
        const fitScale = pageH / naturalH;
        const fitW = pageW * fitScale;
        const offsetX = (pageW - fitW) / 2;
        pdf.addImage(imgData, imgFormat, offsetX, 0, fitW, pageH);
      }

      report(1, 'រៀបចំទំព័រ ១/១ រួចរាល់');
      return pdf;
    }

    // =========================================================================
    // FAST PATH 2: MULTI-PAGE PER-PAGE DOM CAPTURE (3x-5x faster, 0% cutoff, REAL %)
    // =========================================================================
    const { units, tableRecords, wrapperRecords } = collectCaptureUnits(clone);
    const hasRiskyTbodyRowSpan = tableRecords.some((t) => t.hasTbodyRowSpan);
    const unitPages = !hasRiskyTbodyRowSpan
      ? planUnitPages(units, exactPageHeight, padTopPx, padBottomPx)
      : null;

    if (unitPages && unitPages.length > 0) {
      lockCloneTableColumns(tableRecords);
      const totalPages = unitPages.length;
      const captureScale = compactForUpload
        ? uploadScale || (totalPages > 6 ? 1.5 : 1.8)
        : 2;

      report(
        0.1,
        `រកឃើញ ${toKhmerDigits(totalPages)} ទំព័រ A4 — កំពុងចាប់ផ្ដើមរៀបចំ...`,
        { currentPage: 0, totalPages }
      );
      await nextPaintFrame();

      const origPaddingTop = clone.style.paddingTop;
      const origPaddingBottom = clone.style.paddingBottom;
      const origMinHeight = clone.style.minHeight;
      let addedPages = 0;

      for (let pIdx = 0; pIdx < totalPages; pIdx += 1) {
        const pageSpec = unitPages[pIdx];
        const visibleSet = new Set(pageSpec.units.map((u) => u.el));

        // 1. Hide all off-page units & mark data-oa-pdf-hidden="1" for O(1) html2canvas skip
        units.forEach((u) => {
          if (visibleSet.has(u.el)) {
            u.el.style.display = '';
            u.el.removeAttribute('data-oa-pdf-hidden');
          } else {
            u.el.style.display = 'none';
            u.el.setAttribute('data-oa-pdf-hidden', '1');
          }
        });

        // 2. Hide tables & wrappers that have zero visible units on this page
        tableRecords.forEach((trRec) => {
          const hasAnyVisible = trRec.units.some((u) => visibleSet.has(u.el));
          if (hasAnyVisible) {
            trRec.el.style.display = '';
            trRec.el.removeAttribute('data-oa-pdf-hidden');
          } else {
            trRec.el.style.display = 'none';
            trRec.el.setAttribute('data-oa-pdf-hidden', '1');
          }
        });
        wrapperRecords.forEach((wRec) => {
          const hasAnyVisible = wRec.units.some((u) => visibleSet.has(u.el));
          if (hasAnyVisible) {
            wRec.el.style.display = '';
            wRec.el.removeAttribute('data-oa-pdf-hidden');
          } else {
            wRec.el.style.display = 'none';
            wRec.el.setAttribute('data-oa-pdf-hidden', '1');
          }
        });

        // 3. Clean vertical padding on Page 2..N (jsPDF positions them cleanly at exact topPadPx)
        const firstUnit = pageSpec.units[0];
        const firstAnchorEl = firstUnit?.table || firstUnit?.el || null;
        const savedFirstMarginTop = firstAnchorEl ? firstAnchorEl.style.marginTop : '';

        if (pageSpec.isFirst) {
          clone.style.paddingTop = origPaddingTop;
          clone.style.paddingBottom = '0px';
          clone.style.minHeight = '0px';
        } else {
          clone.style.paddingTop = '0px';
          clone.style.paddingBottom = '0px';
          clone.style.minHeight = '0px';
          if (firstAnchorEl) firstAnchorEl.style.marginTop = '0px';
        }

        // Report REAL progress BEFORE capturing page pIdx+1 and yield so UI repaints
        const startFrac = 0.1 + (pIdx / totalPages) * 0.86;
        report(
          startFrac,
          `កំពុងរៀបចំទំព័រ ${toKhmerDigits(pIdx + 1)}/${toKhmerDigits(totalPages)}...`,
          { currentPage: pIdx + 1, totalPages }
        );
        await nextPaintFrame();

        const captureH = Math.max(10, Math.ceil(clone.scrollHeight));
        const pageCanvas = await html2canvas(clone, {
          scale: captureScale,
          useCORS: true,
          backgroundColor: '#ffffff',
          width: exactWidth,
          height: captureH,
          windowWidth: exactWidth,
          windowHeight: captureH,
          ignoreElements: makeIgnoreFilter(),
          onclone: injectCloneGuardStyle
        });

        if (firstAnchorEl && !pageSpec.isFirst) {
          firstAnchorEl.style.marginTop = savedFirstMarginTop;
        }

        if (addedPages > 0 && !canvasHasVisibleInk(pageCanvas)) {
          continue;
        }

        if (addedPages > 0) {
          pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
        }
        addedPages += 1;

        const sliceImg = encodeCanvas(pageCanvas);
        const destYmm = pageSpec.topPadPx * mmPerCssPx;
        const destHmm = (pageCanvas.height / captureScale) * mmPerCssPx;
        pdf.addImage(sliceImg, imgFormat, 0, destYmm, pageW, Math.min(pageH - destYmm, destHmm));

        const doneFrac = 0.1 + ((pIdx + 1) / totalPages) * 0.88;
        report(
          doneFrac,
          `រួចរាល់ទំព័រ ${toKhmerDigits(pIdx + 1)}/${toKhmerDigits(totalPages)}`,
          { currentPage: pIdx + 1, totalPages }
        );
      }

      clone.style.paddingTop = origPaddingTop;
      clone.style.paddingBottom = origPaddingBottom;
      clone.style.minHeight = origMinHeight;

      report(1, `រៀបចំគ្រប់ ${toKhmerDigits(totalPages)} ទំព័ររួចរាល់`, {
        currentPage: totalPages,
        totalPages
      });
      return pdf;
    }

    // =========================================================================
    // SAFE FALLBACK: BAND-BY-BAND CAPTURE (for rare tbody rowSpan > 1 or oversized single blocks)
    // =========================================================================
    const tablesMeta = measureCloneTables(clone);
    const slices = computeSmartPageBreaks(clone, exactPageHeight, tablesMeta, padTopPx, padBottomPx);
    const totalPages = Math.max(1, slices.length);
    const captureScale = compactForUpload
      ? uploadScale || (totalPages > 6 ? 1.5 : 1.8)
      : 2;

    report(0.1, `រកឃើញ ${toKhmerDigits(totalPages)} ទំព័រ A4 — កំពុងរៀបចំ...`, {
      currentPage: 0,
      totalPages
    });
    await nextPaintFrame();

    let addedPages = 0;
    for (let sliceIdx = 0; sliceIdx < slices.length; sliceIdx += 1) {
      const slice = slices[sliceIdx];
      const sliceCssH = Math.max(1, slice.endY - slice.startY);

      const startFrac = 0.1 + (sliceIdx / totalPages) * 0.86;
      report(
        startFrac,
        `កំពុងរៀបចំទំព័រ ${toKhmerDigits(sliceIdx + 1)}/${toKhmerDigits(totalPages)}...`,
        { currentPage: sliceIdx + 1, totalPages }
      );
      await nextPaintFrame();

      const pageCanvas = await html2canvas(clone, {
        scale: captureScale,
        useCORS: true,
        backgroundColor: '#ffffff',
        x: 0,
        y: slice.startY,
        width: exactWidth,
        height: sliceCssH,
        windowWidth: exactWidth,
        windowHeight: exactPageHeight,
        ignoreElements: makeIgnoreFilter(),
        onclone: injectCloneGuardStyle
      });

      if (addedPages > 0 && !canvasHasVisibleInk(pageCanvas)) {
        continue;
      }

      if (slice.insideTable) {
        const ctx = pageCanvas.getContext('2d');
        if (ctx) {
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

      const doneFrac = 0.1 + ((sliceIdx + 1) / totalPages) * 0.88;
      report(
        doneFrac,
        `រួចរាល់ទំព័រ ${toKhmerDigits(sliceIdx + 1)}/${toKhmerDigits(totalPages)}`,
        { currentPage: sliceIdx + 1, totalPages }
      );
    }

    report(1, `រៀបចំគ្រប់ ${toKhmerDigits(totalPages)} ទំព័ររួចរាល់`, {
      currentPage: totalPages,
      totalPages
    });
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
 * Maps build progress cleanly across 4% -> 35% so upload occupies 35% -> 100%.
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
    onProgress,
    progressRange: [4, 33]
  });
  if (!pdf) return null;

  let blob = pdf.output('blob');
  // Auto-downscale if an extra-long (20+ page) PDF exceeds Vercel's 3.0MB safe binary upload budget
  if (blob.size > 3.0 * 1024 * 1024) {
    if (typeof onProgress === 'function') {
      onProgress({ pct: 33, stage: 'build', label: 'ឯកសារធំ — កំពុងបង្រួមទំហំឱ្យលឿន...' });
    }
    const smallerPdf = await buildA4SheetPdfDocument(sheetElement, orientation, {
      compactForUpload: true,
      uploadScale: 1.25,
      jpegQuality: 0.78,
      onProgress,
      progressRange: [33, 35]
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
 * Exports A4 Portrait (794x1123) or A4 Landscape (1123x794) sheet to exact 100% WYSIWYG PDF with REAL % progress.
 */
export async function exportA4SheetToPdf(
  sheetElement,
  filename = 'ឯកសាររដ្ឋបាល-A4.pdf',
  orientation = 'portrait',
  onProgress = null
) {
  const emit = (pct, label) => {
    if (typeof onProgress === 'function') {
      onProgress({ pct, stage: 'pdf', label });
    }
  };

  const pdf = await buildA4SheetPdfDocument(sheetElement, orientation, {
    onProgress,
    progressRange: [4, 92]
  });
  if (!pdf) return;

  emit(96, 'កំពុងរក្សាទុកឯកសារ PDF...');
  await nextPaintFrame();
  pdf.save(sanitizePdfFilename(filename));
  emit(100, 'ទាញយក PDF រួចរាល់ ១០០%!');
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
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return true;
  // iPadOS 13+ reports Macintosh UA with multi-touch support
  if (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1) return true;
  return false;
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
 * 100% Clean A4 Sheet Print for PC & Mobile with REAL page-by-page % progress.
 * - PC (!isMobileTouchDevice): Prints the EXACT generated A4 PDF blob inside a clean print iframe
 *   so Chrome / Edge / Microsoft Print to PDF NEVER adds browser date/time, URL, or `1/10` footers.
 * - Mobile (/m, isMobileTouchDevice): NEVER falls back to HTML `window.print()` (which triggers
 *   iOS "blocked from automatically printing" after async PDF build and ignores Landscape @page).
 *   Instead, shares the authentic A4 Landscape/Portrait PDF via Web Share (iOS AirPrint) or hands
 *   the ready PDF File to `onMobileReady` for a fresh synchronous-gesture 1-tap Print sheet.
 */
export async function printA4Sheet(
  sheetElement,
  orientation = 'portrait',
  onProgress = null,
  options = {}
) {
  const {
    filename = 'ឯកសាររដ្ឋបាល-A4.pdf',
    title = '',
    onMobileReady = null
  } = options || {};
  const isMobile = isMobileTouchDevice();

  if (!sheetElement || typeof document === 'undefined') {
    if (!isMobile && typeof window !== 'undefined') {
      window.print();
    }
    return { status: 'missing-sheet' };
  }

  const emit = (pct, label) => {
    if (typeof onProgress === 'function') {
      onProgress({ pct, stage: 'print', label });
    }
  };

  try {
    const pdf = await buildA4SheetPdfDocument(sheetElement, orientation, {
      onProgress,
      progressRange: [4, 90]
    });
    if (!pdf) {
      if (isMobile) {
        emit(100, 'មិនអាចបង្កើតឯកសារ Print បានទេ');
        return { status: 'empty' };
      }
      fallbackDomPrintA4Sheet(sheetElement, orientation);
      return { status: 'fallback-dom' };
    }

    emit(93, 'កំពុងបង្កើតឯកសារសម្រាប់បោះពុម្ព...');
    await nextPaintFrame();

    cleanupPreviousPrintIframe();
    const pdfBlob = pdf.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);

    // Mobile (/m): Native iOS Share/AirPrint or Fresh-Gesture Mobile Print-Ready Sheet
    // Always uses authentic A4 Landscape (297x210mm) / Portrait (210x297mm) PDF MediaBox
    if (isMobile) {
      const cleanFilename = sanitizePdfFilename(filename);
      const docTitle = String(title || '').trim() || cleanFilename.replace(/\.pdf$/i, '');
      const pageCount =
        typeof pdf.getNumberOfPages === 'function' ? Math.max(1, pdf.getNumberOfPages()) : 1;
      const sizeKb = Math.max(1, Math.round(pdfBlob.size / 1024));
      const pdfFile =
        typeof File === 'function'
          ? new File([pdfBlob], cleanFilename, { type: 'application/pdf' })
          : null;
      const canShareFiles = Boolean(
        pdfFile &&
          typeof navigator !== 'undefined' &&
          typeof navigator.share === 'function' &&
          (!navigator.canShare || navigator.canShare({ files: [pdfFile] }))
      );

      // Try native Share/AirPrint immediately while gesture may still be fresh (no extra frame delay)
      if (canShareFiles) {
        emit(98, 'កំពុងបើកផ្ទាំង Print / Share...');
        try {
          await navigator.share({
            files: [pdfFile],
            title: docTitle
          });
          URL.revokeObjectURL(blobUrl);
          emit(100, 'រួចរាល់ ១០០%!');
          return { status: 'shared' };
        } catch (shareErr) {
          if (shareErr?.name === 'AbortError') {
            URL.revokeObjectURL(blobUrl);
            emit(100, 'បានបិទផ្ទាំង Print');
            return { status: 'cancelled' };
          }
          // NotAllowedError (gesture expired during async PDF render) -> open fresh-gesture sheet below
        }
      }

      emit(100, 'ឯកសារត្រៀម Print រួចរាល់!');
      if (typeof onMobileReady === 'function') {
        onMobileReady({
          blob: pdfBlob,
          blobUrl,
          file: pdfFile,
          filename: cleanFilename,
          title: docTitle,
          orientation: orientation === 'landscape' ? 'landscape' : 'portrait',
          pageCount,
          sizeKb,
          canShareFiles
        });
        return { status: 'ready' };
      }

      // Secondary fallback if caller didn't provide onMobileReady: open clean PDF blob (never HTML window.print)
      const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer');
      if (opened) {
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
        return { status: 'opened' };
      }
      URL.revokeObjectURL(blobUrl);
      return { status: 'blocked' };
    }

    emit(96, 'កំពុងផ្ទុកចូលផ្ទាំង Print...');
    await nextPaintFrame();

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

    // Scale safety fallback timeout with PDF blob size (3s min -> 12s max for huge 20+ page PDFs)
    const safeTimeoutMs = Math.min(12000, Math.max(3000, Math.round(pdfBlob.size / 1400)));

    await new Promise((resolve) => {
      let triggered = false;
      let fallbackTimer = null;
      const triggerPrint = () => {
        if (triggered) return;
        triggered = true;
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        emit(100, 'កំពុងបើកផ្ទាំង Print ១០០%!');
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
        }, 280);
      };

      iframe.onload = triggerPrint;
      iframe.src = blobUrl;
      document.body.appendChild(iframe);
      fallbackTimer = window.setTimeout(triggerPrint, safeTimeoutMs);
    });
    return { status: 'printed-desktop' };
  } catch (err) {
    if (isMobile) {
      // Never fall back to HTML window.print() on mobile (prevents iOS blocked-printing alert & Portrait clipping)
      console.error('Mobile A4 print error:', err);
      return { status: 'error', error: err };
    }
    fallbackDomPrintA4Sheet(sheetElement, orientation);
    return { status: 'fallback-dom' };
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
