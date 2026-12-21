/**
 * 100% WYSIWYG Native Office Export Engine (.docx & .xlsx)
 * - Word (.docx): Built with `docx` (OOXML) with Khmer Complex Script (`w:cs`, `sizeComplexScript`,
 *   `boldComplexScript`), borderless layout tables for all CSS Grids/Flexboxes/Stepped Signatures,
 *   embedded crisp PNG Tacteing "3" ornaments & reporter signatures, dotted underlines, and exact
 *   colSpan/rowSpan data tables. Zero Microsoft Word format warnings.
 * - Excel (.xlsx): Built with `exceljs` with merged headers, real numeric currency cells (`=SUM()` works),
 *   exact borders, Khmer fonts, embedded Tacteing & signature PNGs, column widths, and A4 Print Page Setup.
 *   Zero Microsoft Excel format warnings.
 */

import { toKhmerDigits } from './khmerUtils';

const KHMER_BODY_FONT = 'Khmer OS Siemreap';
const KHMER_MOUL_FONT = 'Khmer OS Muol Light';

function nextPaintFrame() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => window.setTimeout(resolve, 0));
    } else {
      setTimeout(resolve, 0);
    }
  });
}

function makeProgressReporter(onProgress, progressRange = [4, 96], stage = 'export') {
  const [minPct, maxPct] = progressRange;
  const spanPct = Math.max(1, maxPct - minPct);
  return (fraction, label) => {
    if (typeof onProgress !== 'function') return;
    const pct = Math.min(
      maxPct,
      Math.max(minPct, Math.round(minPct + spanPct * Math.min(1, Math.max(0, fraction))))
    );
    onProgress({ pct, stage, label });
  };
}

/**
 * Temporarily enforces authentic B&W export styles and strips mobile portrait-preview
 * and selection highlight classes while reading computed layout/styles for Word & Excel,
 * then restores every class cleanly.
 */
async function withCleanExportSheet(sheetElement, asyncFn) {
  const STRIP_CLASSES = [
    'oa-m-portrait-preview',
    'oa-m-pc-mirror-sheet',
    'oa-m-row-selected',
    'oa-m-cell-selected',
    'oa-donor-jump-highlight',
    'oa-donor-dup-row'
  ];
  const hadExportBw = sheetElement.classList.contains('oa-export-bw');
  const restored = [];

  STRIP_CLASSES.forEach((cls) => {
    if (sheetElement.classList.contains(cls)) {
      sheetElement.classList.remove(cls);
      restored.push([sheetElement, cls]);
    }
    sheetElement.querySelectorAll(`.${cls}`).forEach((el) => {
      el.classList.remove(cls);
      restored.push([el, cls]);
    });
  });

  if (!hadExportBw) sheetElement.classList.add('oa-export-bw');
  try {
    return await asyncFn();
  } finally {
    if (!hadExportBw) sheetElement.classList.remove('oa-export-bw');
    restored.forEach(([el, cls]) => el.classList.add(cls));
  }
}

function stripFileExtension(filename = 'ឯកសាររដ្ឋបាល-A4') {
  return (
    String(filename || 'ឯកសាររដ្ឋបាល-A4')
      .replace(/\.(pdf|docx?|xlsx?|csv)$/i, '')
      .replace(/[\\/:*?"<>|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'ឯកសាររដ្ឋបាល-A4'
  );
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function isHiddenOrNoPrint(el) {
  if (!el || el.nodeType !== 1) return false;
  if (
    el.classList.contains('oa-no-print') ||
    el.classList.contains('oa-row-delete-btn') ||
    el.classList.contains('oa-row-edit-actions') ||
    el.classList.contains('oa-inline-empty-placeholder')
  ) {
    return true;
  }
  const tag = el.tagName;
  if (tag === 'BUTTON' || tag === 'SCRIPT' || tag === 'STYLE') return true;
  if (tag === 'INPUT' && el.type === 'hidden') return true;
  const cs = window.getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return true;
  return false;
}

function parseCssColorToHex(cssColor) {
  if (!cssColor || cssColor === 'transparent' || cssColor === 'rgba(0, 0, 0, 0)') return null;
  const hexMatch = String(cssColor).match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const raw = hexMatch[1];
    if (raw.length === 3) {
      return raw
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase();
    }
    return raw.toUpperCase();
  }
  const rgbMatch = String(cssColor).match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const r = Number(rgbMatch[1]).toString(16).padStart(2, '0');
    const g = Number(rgbMatch[2]).toString(16).padStart(2, '0');
    const b = Number(rgbMatch[3]).toString(16).padStart(2, '0');
    return `${r}${g}${b}`.toUpperCase();
  }
  return null;
}

function isMoulFontFamily(fontFamily = '') {
  return /muol|moul/i.test(String(fontFamily || ''));
}

function pxToTwips(px) {
  return Math.max(0, Math.round((Number(px) || 0) * 15));
}

function pxToHalfPoints(px, fallbackPt = 10.5) {
  const n = Number(px);
  if (!Number.isFinite(n) || n <= 0) return Math.round(fallbackPt * 2);
  // 1px = 0.75pt; Word half-points = pt * 2 = px * 1.5
  return Math.max(14, Math.round(n * 1.5));
}

function pxToPoints(px, fallbackPt = 10.5) {
  const n = Number(px);
  if (!Number.isFinite(n) || n <= 0) return fallbackPt;
  return Number(Math.max(7, n * 0.75).toFixed(1));
}

function dataUrlToUint8Array(dataUrl) {
  const base64 = String(dataUrl || '').split(',')[1] || '';
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function svgElementToPngAsset(svgEl, scale = 3) {
  try {
    const rect = svgEl.getBoundingClientRect();
    const widthPx = Math.max(
      12,
      Math.round(Number(svgEl.getAttribute('width')) || rect.width || 120)
    );
    const heightPx = Math.max(
      4,
      Math.round(Number(svgEl.getAttribute('height')) || rect.height || 10)
    );

    const clonedSvg = svgEl.cloneNode(true);
    clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clonedSvg.setAttribute('width', String(widthPx * scale));
    clonedSvg.setAttribute('height', String(heightPx * scale));

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clonedSvg);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      });

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(widthPx * scale);
      canvas.height = Math.round(heightPx * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      return {
        bytes: dataUrlToUint8Array(dataUrl),
        dataUrl,
        widthPx,
        heightPx
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

async function imgElementToPngAsset(imgEl) {
  try {
    const src = imgEl.currentSrc || imgEl.src;
    if (!src) return null;

    const loadedImg = await new Promise((resolve, reject) => {
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        resolve(imgEl);
        return;
      }
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = src;
    });

    const natW = loadedImg.naturalWidth || 120;
    const natH = loadedImg.naturalHeight || 52;
    const rect = imgEl.getBoundingClientRect();
    const cs = window.getComputedStyle(imgEl);
    const cssH = parseFloat(cs.height) || rect.height || 52;
    const aspect = natW / Math.max(1, natH);
    const widthPx = Math.min(130, Math.max(24, Math.round(cssH * aspect)));
    const heightPx = Math.max(18, Math.round(cssH));

    const canvas = document.createElement('canvas');
    canvas.width = natW;
    canvas.height = natH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.clearRect(0, 0, natW, natH);
    ctx.drawImage(loadedImg, 0, 0, natW, natH);
    const dataUrl = canvas.toDataURL('image/png');
    return {
      bytes: dataUrlToUint8Array(dataUrl),
      dataUrl,
      widthPx,
      heightPx
    };
  } catch {
    return null;
  }
}

async function preExtractSheetMedia(sheetElement) {
  const mediaMap = new WeakMap();
  const svgs = Array.from(sheetElement.querySelectorAll('svg')).filter(
    (svg) => !isHiddenOrNoPrint(svg) && svg.getAttribute('aria-label') === '3'
  );
  const imgs = Array.from(sheetElement.querySelectorAll('img')).filter(
    (img) => !isHiddenOrNoPrint(img)
  );

  await Promise.all([
    ...svgs.map(async (svg) => {
      const asset = await svgElementToPngAsset(svg, 3);
      if (asset) mediaMap.set(svg, asset);
    }),
    ...imgs.map(async (img) => {
      const asset = await imgElementToPngAsset(img);
      if (asset) mediaMap.set(img, asset);
    })
  ]);

  return mediaMap;
}

function getLiveElementText(el) {
  if (!el) return '';
  if (el.nodeType === 3) return el.nodeValue || '';
  if (el.nodeType !== 1) return '';
  if (isHiddenOrNoPrint(el)) return '';
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return el.value || '';
  if (el.tagName === 'BR') return '\n';
  let out = '';
  el.childNodes.forEach((child) => {
    out += getLiveElementText(child);
  });
  return out;
}

/**
 * Resolve true unscaled layout width of an element (even if parent A4SheetScaler is zoomed/scaled on screen).
 */
function getUnscaledWidth(el, sheetElement, exactSheetWidth) {
  const sheetRect = sheetElement.getBoundingClientRect();
  const scaleFactor = sheetRect.width > 50 ? sheetRect.width / exactSheetWidth : 1;
  const r = el.getBoundingClientRect();
  return r.width / Math.max(0.1, scaleFactor);
}

// ============================================================================
// PART 1: GENUINE NATIVE MICROSOFT WORD (.docx) EXPORTER
// ============================================================================

export async function buildA4SheetWordBlob(
  sheetElement,
  filename = 'ឯកសាររដ្ឋបាល-A4.docx',
  orientation = 'portrait',
  onProgress = null,
  progressRange = [4, 95]
) {
  if (!sheetElement) return null;

  const report = makeProgressReporter(onProgress, progressRange, 'word');
  report(0.04, 'កំពុងផ្ទុកម៉ាស៊ីនបង្កើត Word (.docx)...');
  await nextPaintFrame();

  const docx = await import('docx');
  const {
    AlignmentType,
    BorderStyle,
    Document,
    ImageRun,
    LineRuleType,
    Packer,
    PageOrientation,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableLayoutType,
    TableRow,
    TextRun,
    UnderlineType,
    VerticalAlign,
    WidthType
  } = docx;

  const isLandscape = orientation === 'landscape';
  const exactSheetWidth = isLandscape ? 1123 : 794;
  const isExcelBudgetSheet = sheetElement.classList.contains('oa-excel-budget-sheet');

  // Exact A4 page dimensions in twips (1mm = 56.6929 twips)
  // Portrait: 210mm x 297mm = 11906 x 16838 twips
  // Landscape: 297mm x 210mm = 16838 x 11906 twips
  const pageWidthTwips = isLandscape ? 16838 : 11906;
  const pageHeightTwips = isLandscape ? 11906 : 16838;

  const marginTopTwips = isExcelBudgetSheet ? (isLandscape ? 320 : 420) : isLandscape ? 480 : 620;
  const marginBottomTwips = isExcelBudgetSheet ? 300 : isLandscape ? 440 : 580;
  const marginLeftTwips = isExcelBudgetSheet ? 360 : isLandscape ? 580 : 700;
  const marginRightTwips = marginLeftTwips;
  const printableWidthTwips = pageWidthTwips - marginLeftTwips - marginRightTwips;

  report(0.12, 'កំពុងទាញរូបភាព និងក្បាច់រដ្ឋបាល...');
  const mediaMap = await preExtractSheetMedia(sheetElement);
  const totalSheetRows = Math.max(
    1,
    Array.from(sheetElement.querySelectorAll('table tr')).filter((tr) => !isHiddenOrNoPrint(tr)).length
  );
  let processedSheetRows = 0;

  const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const NO_BORDERS = {
    top: NO_BORDER,
    bottom: NO_BORDER,
    left: NO_BORDER,
    right: NO_BORDER,
    insideHorizontal: NO_BORDER,
    insideVertical: NO_BORDER
  };
  const HAIRLINE_BORDER = { style: BorderStyle.SINGLE, size: 4, color: '4B5563' };
  const CELL_HAIRLINE_BORDERS = {
    top: HAIRLINE_BORDER,
    bottom: HAIRLINE_BORDER,
    left: HAIRLINE_BORDER,
    right: HAIRLINE_BORDER
  };

  function toWordAlignment(textAlign) {
    if (textAlign === 'center') return AlignmentType.CENTER;
    if (textAlign === 'right' || textAlign === 'end') return AlignmentType.RIGHT;
    if (textAlign === 'justify') return AlignmentType.BOTH;
    return AlignmentType.LEFT;
  }

  function makeFontObj(fontName) {
    return {
      ascii: fontName,
      hAnsi: fontName,
      cs: fontName,
      eastAsia: fontName
    };
  }

  function makeTextRun(text, styleCtx) {
    const fontName = styleCtx.isMoul ? KHMER_MOUL_FONT : KHMER_BODY_FONT;
    const isBold = Boolean(styleCtx.isBold && !styleCtx.isMoul);
    const halfPts = pxToHalfPoints(styleCtx.fontSizePx, 10.5);
    const runOpts = {
      text,
      font: makeFontObj(fontName),
      size: halfPts,
      sizeComplexScript: halfPts,
      bold: isBold,
      boldComplexScript: isBold,
      color: styleCtx.colorHex || '000000'
    };
    if (styleCtx.dottedUnderline) {
      runOpts.underline = {
        type: UnderlineType.DOTTED,
        color: '000000'
      };
    }
    return new TextRun(runOpts);
  }

  function readStyleContext(el, inherited) {
    if (!el || el.nodeType !== 1) return inherited;
    const cs = window.getComputedStyle(el);
    const fontSizePx = parseFloat(cs.fontSize) || inherited.fontSizePx || 14;
    const fw = parseInt(cs.fontWeight, 10);
    const isBold =
      inherited.isBold ||
      el.tagName === 'STRONG' ||
      el.tagName === 'B' ||
      (Number.isFinite(fw) && fw >= 600);
    const isMoul =
      inherited.isMoul ||
      el.getAttribute('data-fmt') === 'moul' ||
      el.classList.contains('oa-moul-heading') ||
      el.classList.contains('oa-a4-kingdom-title') ||
      el.classList.contains('oa-a4-doc-title') ||
      isMoulFontFamily(cs.fontFamily);
    const isDotted = inherited.dottedUnderline || el.classList.contains('oa-dotted-val');
    const hex = parseCssColorToHex(cs.color);
    const colorHex = hex && hex !== '000000' ? hex : inherited.colorHex || '000000';
    return {
      fontSizePx,
      isBold,
      isMoul,
      dottedUnderline: isDotted,
      colorHex
    };
  }

  function collectInlineRuns(node, styleCtx, runs) {
    if (!node) return;
    if (node.nodeType === 3) {
      const raw = node.nodeValue || '';
      if (!raw) return;
      // Collapse pure indentation/newline whitespace from JSX formatting without dropping intentional spaces
      const cleaned = raw.replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ');
      if (!cleaned) return;
      runs.push(makeTextRun(cleaned, styleCtx));
      return;
    }
    if (node.nodeType !== 1) return;
    if (isHiddenOrNoPrint(node)) return;

    if (node.tagName === 'BR') {
      runs.push(new TextRun({ break: 1 }));
      return;
    }

    if (node.tagName === 'SVG' || node.tagName === 'svg') {
      const asset = mediaMap.get(node);
      if (asset) {
        runs.push(
          new ImageRun({
            type: 'png',
            data: asset.bytes,
            transformation: {
              width: asset.widthPx,
              height: asset.heightPx
            }
          })
        );
      }
      return;
    }

    if (node.tagName === 'IMG') {
      const asset = mediaMap.get(node);
      if (asset) {
        runs.push(
          new ImageRun({
            type: 'png',
            data: asset.bytes,
            transformation: {
              width: asset.widthPx,
              height: asset.heightPx
            }
          })
        );
      }
      return;
    }

    if (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA') {
      const val = node.value || '';
      if (val) runs.push(makeTextRun(val, styleCtx));
      return;
    }

    const nextCtx = readStyleContext(node, styleCtx);

    // Special polish for dotted fill-in spans (.oa-dotted-val) so dotted underline wraps neatly around value
    if (node.classList.contains('oa-dotted-val')) {
      const txt = getLiveElementText(node).trim();
      const padded = txt ? `\u00A0\u00A0${txt}\u00A0\u00A0` : '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0';
      runs.push(makeTextRun(padded, { ...nextCtx, dottedUnderline: true }));
      return;
    }

    node.childNodes.forEach((child) => collectInlineRuns(child, nextCtx, runs));
  }

  function hasBlockChild(el) {
    const blockTags = new Set([
      'DIV',
      'P',
      'H1',
      'H2',
      'H3',
      'H4',
      'TABLE',
      'UL',
      'OL',
      'SECTION',
      'HEADER',
      'FOOTER'
    ]);
    for (const child of Array.from(el.children)) {
      if (isHiddenOrNoPrint(child)) continue;
      const cs = window.getComputedStyle(child);
      if (
        blockTags.has(child.tagName) ||
        cs.display === 'block' ||
        cs.display === 'flex' ||
        cs.display === 'grid' ||
        cs.display === 'table'
      ) {
        return true;
      }
    }
    return false;
  }

  function buildParagraphFromElement(el, inheritedCtx, extraSpacing = {}) {
    const cs = window.getComputedStyle(el);
    const ctx = readStyleContext(el, inheritedCtx);
    const runs = [];
    el.childNodes.forEach((child) => collectInlineRuns(child, ctx, runs));

    // Check if this is a dotted horizontal divider line (e.g. Budget Request dotted rule)
    const isDottedRule =
      runs.length === 0 &&
      cs.borderBottomStyle === 'dotted' &&
      parseFloat(cs.borderBottomWidth) > 0;

    if (isDottedRule) {
      return new Paragraph({
        children: [new TextRun({ text: '' })],
        border: {
          bottom: { style: BorderStyle.DOTTED, size: 6, color: '000000', space: 1 }
        },
        spacing: {
          before: pxToTwips(parseFloat(cs.marginTop) || 0) + (extraSpacing.before || 0),
          after: pxToTwips(parseFloat(cs.marginBottom) || 12)
        }
      });
    }

    // Preserve deliberate empty vertical spacer (like signature slot height when signature image is hidden)
    const isEmptySlot =
      runs.length === 0 &&
      (el.classList.contains('oa-eom-signature-slot') || parseFloat(cs.height) >= 24);
    if (isEmptySlot) {
      const hPx = parseFloat(cs.height) || 44;
      return new Paragraph({
        children: [new TextRun({ text: '' })],
        spacing: {
          before: pxToTwips(hPx * 0.7),
          after: pxToTwips(hPx * 0.2)
        }
      });
    }

    if (runs.length === 0) return null;

    const textIndentPx = parseFloat(cs.textIndent) || 0;
    const padLeftPx = parseFloat(cs.paddingLeft) || 0;
    const marLeftPx = parseFloat(cs.marginLeft) || 0;
    const marTopPx = Math.max(0, parseFloat(cs.marginTop) || 0);
    const padTopPx = Math.max(0, parseFloat(cs.paddingTop) || 0);
    const marBotPx = Math.max(0, parseFloat(cs.marginBottom) || 0);

    // Line spacing: convert CSS lineHeight to Word auto 240-based units (capped tightly so 1-page docs fit!)
    const fontSizePx = parseFloat(cs.fontSize) || 13.5;
    const lineHeightPx = parseFloat(cs.lineHeight);
    let lineTwips = 285;
    if (Number.isFinite(lineHeightPx) && lineHeightPx > 0) {
      const ratio = Math.min(1.65, Math.max(1.05, (lineHeightPx / fontSizePx) * 0.84));
      lineTwips = Math.round(ratio * 240);
    }

    const indent = {};
    if (textIndentPx > 4) indent.firstLine = pxToTwips(textIndentPx);
    if (padLeftPx + marLeftPx > 4) indent.left = pxToTwips(padLeftPx + marLeftPx);

    return new Paragraph({
      alignment: toWordAlignment(cs.textAlign),
      indent: Object.keys(indent).length > 0 ? indent : undefined,
      spacing: {
        before: pxToTwips((marTopPx + padTopPx) * 0.85) + (extraSpacing.before || 0),
        after: pxToTwips(marBotPx * 0.75) + (extraSpacing.after || 0),
        line: lineTwips,
        lineRule: LineRuleType.AUTO
      },
      children: runs
    });
  }

  async function buildDataTable(tableEl, availableWidthTwips, inheritedCtx) {
    const rows = Array.from(tableEl.querySelectorAll('tr')).filter((tr) => !isHiddenOrNoPrint(tr));
    if (rows.length === 0) return null;

    // 1. Measure column count & widths from colgroup or actual cells
    const cols = Array.from(tableEl.querySelectorAll('colgroup > col'));
    let colWeights = [];
    if (cols.length > 0) {
      colWeights = cols.map((col) => {
        const wAttr = col.style.width || '';
        const pct = parseFloat(wAttr);
        if (wAttr.includes('%') && Number.isFinite(pct) && pct > 0) return pct;
        return Math.max(1, getUnscaledWidth(col, sheetElement, exactSheetWidth));
      });
    } else {
      // Compute max logical columns across all rows accounting for colSpan
      let maxCols = 0;
      rows.forEach((tr) => {
        let count = 0;
        Array.from(tr.children).forEach((cell) => {
          if (isHiddenOrNoPrint(cell)) return;
          count += Math.max(1, Number(cell.colSpan) || 1);
        });
        if (count > maxCols) maxCols = count;
      });
      // Measure leaf cell widths from the first row that has maxCols cells
      const leafRow = rows.find((tr) => {
        const visibleCells = Array.from(tr.children).filter((c) => !isHiddenOrNoPrint(c));
        return (
          visibleCells.length === maxCols &&
          visibleCells.every((c) => (Number(c.colSpan) || 1) === 1)
        );
      });
      if (leafRow) {
        colWeights = Array.from(leafRow.children)
          .filter((c) => !isHiddenOrNoPrint(c))
          .map((c) => Math.max(24, getUnscaledWidth(c, sheetElement, exactSheetWidth)));
      } else {
        colWeights = Array.from({ length: Math.max(1, maxCols) }, () => 1);
      }
    }

    const totalWeight = colWeights.reduce((s, w) => s + w, 0) || 1;
    const columnWidthsTwips = colWeights.map((w) =>
      Math.max(260, Math.round((w / totalWeight) * availableWidthTwips))
    );
    // Adjust last column for exact sum
    const sumW = columnWidthsTwips.reduce((s, w) => s + w, 0);
    if (columnWidthsTwips.length > 0) {
      columnWidthsTwips[columnWidthsTwips.length - 1] += availableWidthTwips - sumW;
    }

    const isExcelTable = tableEl.classList.contains('oa-excel-table');

    // Track rowSpan occupancy so each cell gets its exact columnSpan width
    const occupied = [];
    const wordRows = [];

    for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
      const tr = rows[rIdx];
      if (!occupied[rIdx]) occupied[rIdx] = [];
      let colCursor = 0;
      const wordCells = [];

      Array.from(tr.children).forEach((cellEl) => {
        if (isHiddenOrNoPrint(cellEl)) return;
        while (occupied[rIdx][colCursor]) colCursor += 1;

        const cSpan = Math.max(1, Number(cellEl.colSpan) || 1);
        const rSpan = Math.max(1, Number(cellEl.rowSpan) || 1);

        for (let rr = rIdx; rr < rIdx + rSpan; rr += 1) {
          if (!occupied[rr]) occupied[rr] = [];
          for (let cc = colCursor; cc < colCursor + cSpan; cc += 1) {
            occupied[rr][cc] = true;
          }
        }

        let spanWidth = 0;
        for (let cc = colCursor; cc < colCursor + cSpan; cc += 1) {
          spanWidth += columnWidthsTwips[cc] || Math.round(availableWidthTwips / columnWidthsTwips.length);
        }

        const cs = window.getComputedStyle(cellEl);
        const cellCtx = readStyleContext(cellEl, inheritedCtx);
        const isTh = cellEl.tagName === 'TH';

        // Match exact App header shading: white for .oa-excel-table th, soft gray #F3F4F6 for regular th
        let fillHex = null;
        if (isTh) {
          fillHex = isExcelTable ? 'FFFFFF' : 'F3F4F6';
        } else {
          const bg = parseCssColorToHex(cs.backgroundColor);
          if (bg && bg !== 'FFFFFF' && bg !== '000000') {
            fillHex = bg;
          }
        }

        const runs = [];
        cellEl.childNodes.forEach((child) => collectInlineRuns(child, cellCtx, runs));
        if (runs.length === 0) {
          runs.push(makeTextRun('', cellCtx));
        }

        const cellParagraph = new Paragraph({
          alignment: toWordAlignment(cs.textAlign),
          spacing: {
            before: 18,
            after: 18,
            line: 250,
            lineRule: LineRuleType.AUTO
          },
          children: runs
        });

        const cellOpts = {
          width: { size: spanWidth, type: WidthType.DXA },
          borders: CELL_HAIRLINE_BORDERS,
          verticalAlign: VerticalAlign.CENTER,
          margins: {
            top: isExcelTable ? 35 : 55,
            bottom: isExcelTable ? 35 : 55,
            left: isExcelTable ? 55 : 80,
            right: isExcelTable ? 55 : 80
          },
          children: [cellParagraph]
        };
        if (cSpan > 1) cellOpts.columnSpan = cSpan;
        if (rSpan > 1) cellOpts.rowSpan = rSpan;
        if (fillHex && fillHex !== 'FFFFFF') {
          cellOpts.shading = { type: ShadingType.CLEAR, color: 'auto', fill: fillHex };
        }

        wordCells.push(new TableCell(cellOpts));
        colCursor += cSpan;
      });

      if (wordCells.length > 0) {
        wordRows.push(
          new TableRow({
            tableHeader: false,
            cantSplit: true,
            children: wordCells
          })
        );
      }

      processedSheetRows += 1;
      if (totalSheetRows > 45 && (processedSheetRows % 40 === 0 || processedSheetRows === totalSheetRows)) {
        const frac = 0.16 + (processedSheetRows / totalSheetRows) * 0.62;
        report(
          frac,
          `កំពុងរៀបចំ Word (ជួរ ${toKhmerDigits(processedSheetRows)}/${toKhmerDigits(totalSheetRows)})...`
        );
        await nextPaintFrame();
      }
    }

    if (wordRows.length === 0) return null;

    return new Table({
      width: { size: availableWidthTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: columnWidthsTwips,
      rows: wordRows
    });
  }

  function buildBorderlessLayoutTable(cellSpecs, availableWidthTwips) {
    const colWidths = cellSpecs.map((spec) => Math.max(120, Math.round(spec.widthTwips)));
    const sumW = colWidths.reduce((s, w) => s + w, 0);
    if (colWidths.length > 0) {
      colWidths[colWidths.length - 1] += availableWidthTwips - sumW;
    }

    const rowCells = cellSpecs.map((spec, idx) => {
      const children =
        spec.children && spec.children.length > 0
          ? spec.children
          : [new Paragraph({ children: [new TextRun({ text: '' })] })];
      return new TableCell({
        width: { size: colWidths[idx], type: WidthType.DXA },
        borders: NO_BORDERS,
        verticalAlign: VerticalAlign.TOP,
        margins: { top: 20, bottom: 20, left: 30, right: 30 },
        children
      });
    });

    return new Table({
      width: { size: availableWidthTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: colWidths,
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          cantSplit: true,
          children: rowCells
        })
      ]
    });
  }

  async function convertBlockElementToDocxNodes(el, availableWidthTwips, inheritedCtx) {
    if (!el || el.nodeType !== 1 || isHiddenOrNoPrint(el)) return [];

    const cs = window.getComputedStyle(el);
    const ctx = readStyleContext(el, inheritedCtx);

    // 1. Real data table
    if (el.tagName === 'TABLE') {
      const tbl = await buildDataTable(el, availableWidthTwips, ctx);
      return tbl ? [tbl] : [];
    }

    // 2. Left Pagoda Header Block (.oa-header-left-block) -> borderless 2-column table on the left
    if (el.classList.contains('oa-header-left-block')) {
      const leftWidthTwips = Math.min(
        Math.round(availableWidthTwips * 0.56),
        Math.max(
          Math.round(availableWidthTwips * 0.44),
          Math.round((getUnscaledWidth(el, sheetElement, exactSheetWidth) / exactSheetWidth) * availableWidthTwips * 1.15)
        )
      );
      const rightWidthTwips = availableWidthTwips - leftWidthTwips;
      const leftChildren = [];
      for (const child of Array.from(el.children)) {
        leftChildren.push(...(await convertBlockElementToDocxNodes(child, leftWidthTwips, ctx)));
      }
      if (leftChildren.length === 0) return [];
      return [
        buildBorderlessLayoutTable(
          [
            { widthTwips: leftWidthTwips, children: leftChildren },
            { widthTwips: rightWidthTwips, children: [] }
          ],
          availableWidthTwips
        )
      ];
    }

    // 3. Multi-column CSS Grid (e.g. 2-col, 3-col, 4-col signature rows) -> borderless native Word Table
    if (cs.display === 'grid') {
      const visibleChildren = Array.from(el.children).filter((c) => !isHiddenOrNoPrint(c));
      if (visibleChildren.length > 1) {
        const widths = visibleChildren.map((c) =>
          Math.max(40, getUnscaledWidth(c, sheetElement, exactSheetWidth))
        );
        const sumW = widths.reduce((s, w) => s + w, 0) || 1;
        const marginTopPx = Math.max(0, parseFloat(cs.marginTop) || 0);
        const cellSpecs = [];
        for (let idx = 0; idx < visibleChildren.length; idx += 1) {
          const child = visibleChildren[idx];
          const cellW = Math.round((widths[idx] / sumW) * availableWidthTwips);
          const childCs = window.getComputedStyle(child);
          const childPadTop = Math.max(0, parseFloat(childCs.paddingTop) || 0);
          const childNodes = [];
          if (childPadTop > 4) {
            childNodes.push(
              new Paragraph({
                children: [new TextRun({ text: '' })],
                spacing: { before: pxToTwips(childPadTop * 0.75), after: 0 }
              })
            );
          }
          for (const gc of Array.from(child.children)) {
            childNodes.push(
              ...(await convertBlockElementToDocxNodes(gc, cellW, readStyleContext(child, ctx)))
            );
          }
          if (childNodes.length === 0) {
            const p = buildParagraphFromElement(child, ctx);
            if (p) childNodes.push(p);
          }
          cellSpecs.push({ widthTwips: cellW, children: childNodes });
        }

        const out = [];
        if (marginTopPx > 6) {
          out.push(
            new Paragraph({
              children: [new TextRun({ text: '' })],
              spacing: { before: pxToTwips(marginTopPx * 0.6), after: 0 }
            })
          );
        }
        out.push(buildBorderlessLayoutTable(cellSpecs, availableWidthTwips));
        return out;
      }
    }

    // 4. CSS Flexbox rows (Right-aligned signatures, stepped zig-zag left/right signatures, meta rows)
    if (cs.display === 'flex' && cs.flexDirection !== 'column') {
      const visibleChildren = Array.from(el.children).filter((c) => !isHiddenOrNoPrint(c));

      // Case 4a: Tacteing ornament flex wrapper (centered single SVG)
      if (
        visibleChildren.length === 1 &&
        (visibleChildren[0].tagName === 'SVG' || visibleChildren[0].tagName === 'svg')
      ) {
        const asset = mediaMap.get(visibleChildren[0]);
        if (!asset) return [];
        return [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 20, after: 50 },
            children: [
              new ImageRun({
                type: 'png',
                data: asset.bytes,
                transformation: { width: asset.widthPx, height: asset.heightPx }
              })
            ]
          })
        ];
      }

      // Case 4b: Signature slot or Header Pagoda Logo flex wrapper (single IMG or empty slot)
      if (el.classList.contains('oa-header-logo-wrap')) {
        const imgEl = visibleChildren.find((c) => c.tagName === 'IMG') || el.querySelector('img');
        const asset = imgEl ? mediaMap.get(imgEl) : null;
        if (!asset) return [];
        const logoPadLeftPx = parseFloat(cs.paddingLeft) || 0;
        const logoMarBotPx = Math.max(0, parseFloat(cs.marginBottom) || 8);
        return [
          new Paragraph({
            alignment: toWordAlignment(cs.textAlign),
            indent: logoPadLeftPx > 4 ? { left: pxToTwips(logoPadLeftPx) } : undefined,
            spacing: { before: 0, after: pxToTwips(logoMarBotPx) },
            children: [
              new ImageRun({
                type: 'png',
                data: asset.bytes,
                transformation: { width: asset.widthPx, height: asset.heightPx }
              })
            ]
          })
        ];
      }

      if (el.classList.contains('oa-eom-signature-slot')) {
        const p = buildParagraphFromElement(el, ctx);
        return p ? [p] : [];
      }

      // Case 4c: Single child pushed right (`justify-content: flex-end`) or left-half (`flex-start` with width < 70%)
      if (visibleChildren.length === 1) {
        const child = visibleChildren[0];
        const parentW = Math.max(100, getUnscaledWidth(el, sheetElement, exactSheetWidth));
        const childW = getUnscaledWidth(child, sheetElement, exactSheetWidth);
        const childRatio = Math.min(0.68, Math.max(0.46, childW / parentW));
        const marginTopPx = Math.max(0, parseFloat(cs.marginTop) || 0);

        if (cs.justifyContent === 'flex-end') {
          const rightW = Math.round(availableWidthTwips * childRatio);
          const leftW = availableWidthTwips - rightW;
          const rightNodes = await convertBlockElementToDocxNodes(child, rightW, ctx);
          const out = [];
          if (marginTopPx > 6) {
            out.push(
              new Paragraph({
                children: [new TextRun({ text: '' })],
                spacing: { before: pxToTwips(marginTopPx * 0.55), after: 0 }
              })
            );
          }
          out.push(
            buildBorderlessLayoutTable(
              [
                { widthTwips: leftW, children: [] },
                { widthTwips: rightW, children: rightNodes }
              ],
              availableWidthTwips
            )
          );
          return out;
        }

        if (cs.justifyContent === 'flex-start' && childW / parentW < 0.72) {
          const leftW = Math.round(availableWidthTwips * childRatio);
          const rightW = availableWidthTwips - leftW;
          const leftNodes = await convertBlockElementToDocxNodes(child, leftW, ctx);
          return [
            buildBorderlessLayoutTable(
              [
                { widthTwips: leftW, children: leftNodes },
                { widthTwips: rightW, children: [] }
              ],
              availableWidthTwips
            )
          ];
        }
      }

      // Case 4d: Multi-child horizontal flex row (e.g. `តាមរយៈ | ៖ | value`, `កម្មវត្ថុ ៖ | paragraph`)
      if (visibleChildren.length >= 2) {
        const widths = visibleChildren.map((c) =>
          Math.max(18, getUnscaledWidth(c, sheetElement, exactSheetWidth))
        );
        const padLeftPx = parseFloat(cs.paddingLeft) || 0;
        const sumW = widths.reduce((s, w) => s + w, 0) || 1;
        const leftIndentTwips = pxToTwips(padLeftPx);
        const usableW = Math.max(1000, availableWidthTwips - leftIndentTwips);

        const specs = [];
        if (leftIndentTwips > 40) {
          specs.push({ widthTwips: leftIndentTwips, children: [] });
        }
        for (let idx = 0; idx < visibleChildren.length; idx += 1) {
          const child = visibleChildren[idx];
          const cellW = Math.max(220, Math.round((widths[idx] / sumW) * usableW));
          const childNodes = hasBlockChild(child)
            ? await convertBlockElementToDocxNodes(child, cellW, ctx)
            : [buildParagraphFromElement(child, ctx)].filter(Boolean);
          specs.push({ widthTwips: cellW, children: childNodes });
        }

        return [buildBorderlessLayoutTable(specs, availableWidthTwips)];
      }
    }

    // 5. Block container with block children -> recurse into children
    if (hasBlockChild(el)) {
      const out = [];
      const padTopPx = Math.max(0, parseFloat(cs.paddingTop) || 0);
      const marTopPx = Math.max(0, parseFloat(cs.marginTop) || 0);
      if (padTopPx + marTopPx > 14 && !el.classList.contains('oa-a4-kingdom-header')) {
        out.push(
          new Paragraph({
            children: [new TextRun({ text: '' })],
            spacing: { before: pxToTwips((padTopPx + marTopPx) * 0.45), after: 0 }
          })
        );
      }
      for (const child of Array.from(el.children)) {
        out.push(...(await convertBlockElementToDocxNodes(child, availableWidthTwips, ctx)));
      }
      return out;
    }

    // 6. Leaf paragraph / heading / line
    const para = buildParagraphFromElement(el, ctx);
    return para ? [para] : [];
  }

  const rootCtx = {
    fontSizePx: 14,
    isBold: false,
    isMoul: false,
    dottedUnderline: false,
    colorHex: '000000'
  };

  const docChildren = [];
  await withCleanExportSheet(sheetElement, async () => {
    for (const child of Array.from(sheetElement.children)) {
      docChildren.push(...(await convertBlockElementToDocxNodes(child, printableWidthTwips, rootCtx)));
    }
  });

  // Prevent Microsoft Word from auto-merging two consecutive <w:tbl> blocks with different column grids
  const separatedDocChildren = [];
  docChildren.forEach((node) => {
    const prev = separatedDocChildren[separatedDocChildren.length - 1];
    if (prev instanceof Table && node instanceof Table) {
      separatedDocChildren.push(
        new Paragraph({
          spacing: { before: 0, after: 0, line: 40, lineRule: LineRuleType.EXACT },
          children: [new TextRun({ text: '', size: 2 })]
        })
      );
    }
    separatedDocChildren.push(node);
  });

  if (separatedDocChildren.length === 0) {
    separatedDocChildren.push(new Paragraph({ children: [new TextRun({ text: '' })] }));
  }

  const wordDoc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: makeFontObj(KHMER_BODY_FONT),
            size: 21,
            sizeComplexScript: 21,
            color: '000000'
          }
        }
      }
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: pageWidthTwips,
              height: pageHeightTwips,
              orientation: isLandscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT
            },
            margin: {
              top: marginTopTwips,
              bottom: marginBottomTwips,
              left: marginLeftTwips,
              right: marginRightTwips
            }
          }
        },
        children: separatedDocChildren
      }
    ]
  });

  report(0.86, 'កំពុងខ្ចប់ឯកសារ Word (.docx)...');
  await nextPaintFrame();

  const blob = await Packer.toBlob(wordDoc);
  report(1, 'បង្កើត Word រួចរាល់');
  const cleanBase = stripFileExtension(filename);
  return {
    blob,
    filename: `${cleanBase}.docx`,
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  };
}

export async function exportA4SheetToWord(
  sheetElement,
  filename = 'ឯកសាររដ្ឋបាល-A4.docx',
  orientation = 'portrait',
  onProgress = null
) {
  const result = await buildA4SheetWordBlob(sheetElement, filename, orientation, onProgress, [4, 94]);
  if (!result) return;
  if (typeof onProgress === 'function') {
    onProgress({ pct: 98, stage: 'word', label: 'កំពុងទាញយកឯកសារ Word...' });
  }
  await nextPaintFrame();
  triggerBlobDownload(result.blob, result.filename);
  if (typeof onProgress === 'function') {
    onProgress({ pct: 100, stage: 'word', label: 'ទាញយក Word រួចរាល់ ១០០%!' });
  }
}

// ============================================================================
// PART 2: GENUINE STYLED MICROSOFT EXCEL (.xlsx) EXPORTER FOR A4 SHEETS
// ============================================================================

function parseExcelMoneyCell(rawText, tdEl) {
  const txt = String(rawText || '').trim();
  if (!txt) return { value: '', numFmt: null };

  // Never convert dates, Khmer digits, combined currencies ("1,000 ៛ / $5"), or text phrases
  if (
    /[ក-៹០-៩\/]/.test(txt.replace(/៛/g, '')) ||
    /\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/.test(txt) ||
    txt.includes('និង') ||
    txt.includes('...')
  ) {
    return { value: txt, numFmt: null };
  }

  // Case 1: Pure Riel value (e.g. "1,250,000 ៛", "-500,000 ៛", "0 ៛")
  const rielMatch = txt.match(/^([+-]?)\s*([\d,]+(?:\.\d+)?)\s*៛$/);
  if (rielMatch) {
    const sign = rielMatch[1] === '-' ? -1 : 1;
    const num = Number(rielMatch[2].replace(/,/g, '')) * sign;
    if (Number.isFinite(num)) {
      return { value: num, numFmt: '#,##0" ៛"' };
    }
  }

  // Case 2: Pure USD value (e.g. "$1,250.50", "-$25.00", "$0", "$0.00", "125.50 $")
  const usdMatch =
    txt.match(/^([+-]?)\s*\$\s*([\d,]+(?:\.(\d+))?)$/) ||
    txt.match(/^([+-]?)\s*([\d,]+(?:\.(\d+))?)\s*\$$/);
  if (usdMatch) {
    const sign = usdMatch[1] === '-' ? -1 : 1;
    const num = Number(usdMatch[2].replace(/,/g, '')) * sign;
    const hasDecimals = Boolean(usdMatch[3]);
    if (Number.isFinite(num)) {
      return { value: num, numFmt: hasDecimals ? '"$"#,##0.00' : '"$"#,##0' };
    }
  }

  // Case 3: Right-aligned numeric cell without symbol (e.g. Pchum Ben Bela "1,500,000" or "25")
  const cs = tdEl ? window.getComputedStyle(tdEl) : null;
  const isRightAligned =
    Boolean(tdEl && tdEl.classList.contains('oa-excel-num')) ||
    (cs && (cs.textAlign === 'right' || cs.textAlign === 'end'));

  if (isRightAligned) {
    const numMatch = txt.match(/^([+-]?)([\d,]+(?:\.(\d+))?)$/);
    // Avoid converting leading-zero voucher codes like "001"
    if (numMatch && !(numMatch[2].length > 1 && numMatch[2].startsWith('0') && !numMatch[3])) {
      const sign = numMatch[1] === '-' ? -1 : 1;
      const num = Number(numMatch[2].replace(/,/g, '')) * sign;
      if (Number.isFinite(num)) {
        return { value: num, numFmt: numMatch[3] ? '#,##0.00' : '#,##0' };
      }
    }
  }

  return { value: txt, numFmt: null };
}

function getExcelThinBorder() {
  const side = { style: 'thin', color: { argb: 'FF4B5563' } };
  return { top: side, left: side, bottom: side, right: side };
}

function sanitizeSheetTabName(name = 'របាយការណ៍') {
  return (
    String(name || 'របាយការណ៍')
      .replace(/[\\/?*[\]:]/g, ' ')
      .trim()
      .slice(0, 31) || 'របាយការណ៍'
  );
}

async function loadExcelJS() {
  const mod = await import('exceljs');
  if (mod?.default?.Workbook) return mod.default;
  if (mod?.Workbook) return mod;
  if (typeof window !== 'undefined' && window.ExcelJS?.Workbook) return window.ExcelJS;
  return mod.default || mod;
}

export async function buildA4SheetExcelBlob(
  sheetElement,
  filename = 'ឯកសាររដ្ឋបាល-A4.xlsx',
  orientation = 'portrait',
  onProgress = null,
  progressRange = [4, 95]
) {
  if (!sheetElement) return null;

  const report = makeProgressReporter(onProgress, progressRange, 'excel');
  report(0.04, 'កំពុងផ្ទុកម៉ាស៊ីនបង្កើត Excel (.xlsx)...');
  await nextPaintFrame();

  const ExcelJS = await loadExcelJS();
  const isLandscape = orientation === 'landscape';
  const exactSheetWidth = isLandscape ? 1123 : 794;
  const cleanBase = stripFileExtension(filename);

  report(0.12, 'កំពុងទាញរូបភាព និងទិន្នន័យតារាង...');
  const mediaMap = await preExtractSheetMedia(sheetElement);
  const totalSheetRows = Math.max(
    1,
    Array.from(sheetElement.querySelectorAll('table tr')).filter((tr) => !isHiddenOrNoPrint(tr)).length
  );
  let processedSheetRows = 0;

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Wat Khemavan Admin System';
  wb.created = new Date();

  const ws = wb.addWorksheet(sanitizeSheetTabName(cleanBase), {
    views: [{ showGridLines: true }],
    pageSetup: {
      paperSize: 9, // A4
      orientation: isLandscape ? 'landscape' : 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      horizontalCentered: true,
      margins: {
        left: 0.25,
        right: 0.25,
        top: 0.35,
        bottom: 0.35,
        header: 0.2,
        footer: 0.2
      }
    }
  });

  // Determine optimal column grid from the widest data table (or 12-col grid for pure text letters)
  const dataTables = Array.from(sheetElement.querySelectorAll('table')).filter(
    (t) => !isHiddenOrNoPrint(t)
  );
  let totalCols = 12;
  let colCharWidths = Array.from({ length: 12 }, () => (isLandscape ? 13 : 9));

  if (dataTables.length > 0) {
    // Pick the table with the most columns as our primary column blueprint
    let primaryTable = dataTables[0];
    let maxTableCols = 0;

    dataTables.forEach((t) => {
      const cols = t.querySelectorAll('colgroup > col');
      let cCount = cols.length;
      if (cCount === 0) {
        t.querySelectorAll('tr').forEach((tr) => {
          let sum = 0;
          Array.from(tr.children).forEach((cell) => {
            if (!isHiddenOrNoPrint(cell)) sum += Math.max(1, Number(cell.colSpan) || 1);
          });
          if (sum > cCount) cCount = sum;
        });
      }
      if (cCount > maxTableCols) {
        maxTableCols = cCount;
        primaryTable = t;
      }
    });

    totalCols = Math.max(4, maxTableCols);
    const totalExcelChars = isLandscape ? 148 : 96;

    const colEls = Array.from(primaryTable.querySelectorAll('colgroup > col'));
    let weights = [];
    if (colEls.length === totalCols) {
      weights = colEls.map((col) => {
        const pct = parseFloat(col.style.width || '');
        if ((col.style.width || '').includes('%') && Number.isFinite(pct) && pct > 0) return pct;
        return Math.max(1, getUnscaledWidth(col, sheetElement, exactSheetWidth));
      });
    } else {
      const rows = Array.from(primaryTable.querySelectorAll('tr')).filter((r) => !isHiddenOrNoPrint(r));
      const leafRow = rows.find((tr) => {
        const cells = Array.from(tr.children).filter((c) => !isHiddenOrNoPrint(c));
        return cells.length === totalCols && cells.every((c) => (Number(c.colSpan) || 1) === 1);
      });
      if (leafRow) {
        weights = Array.from(leafRow.children)
          .filter((c) => !isHiddenOrNoPrint(c))
          .map((c) => Math.max(24, getUnscaledWidth(c, sheetElement, exactSheetWidth)));
      } else {
        weights = Array.from({ length: totalCols }, () => 1);
      }
    }

    const sumW = weights.reduce((s, w) => s + w, 0) || 1;
    colCharWidths = weights.map((w) => Math.max(5.5, Number(((w / sumW) * totalExcelChars).toFixed(1))));
  }

  ws.columns = colCharWidths.map((width) => ({ width }));

  let curRow = 1;

  function addMergedLine(text, { startCol = 1, endCol = totalCols, align = 'left', isMoul = false, bold = false, fontSize = 10.5, indent = 0, height = 22, color = 'FF000000' } = {}) {
    const r = curRow;
    curRow += 1;
    if (endCol > startCol) {
      ws.mergeCells(r, startCol, r, endCol);
    }
    const cell = ws.getCell(r, startCol);
    cell.value = text;
    cell.font = {
      name: isMoul ? KHMER_MOUL_FONT : KHMER_BODY_FONT,
      size: fontSize,
      bold: Boolean(bold && !isMoul),
      color: { argb: color }
    };
    cell.alignment = {
      horizontal: align,
      vertical: 'middle',
      wrapText: true,
      indent
    };
    const lineCount = Math.max(1, String(text || '').split('\n').length);
    const spanChars = colCharWidths
      .slice(startCol - 1, endCol)
      .reduce((s, w) => s + w, 0);
    const wrappedEst = Math.max(lineCount, Math.ceil(String(text || '').length / Math.max(18, spanChars * 0.92)));
    ws.getRow(r).height = Math.max(height, wrappedEst * (fontSize + 9));
    return r;
  }

  function addCenteredImageRow(asset, startCol = 1, endCol = totalCols, rowHeight = 18) {
    const r = curRow;
    curRow += 1;
    if (endCol > startCol) {
      ws.mergeCells(r, startCol, r, endCol);
    }
    ws.getRow(r).height = rowHeight;
    if (!asset || !asset.dataUrl) return r;

    const imageId = wb.addImage({
      base64: asset.dataUrl,
      extension: 'png'
    });
    const centerColZero = (startCol - 1 + endCol) / 2;
    const spanChars = colCharWidths.slice(startCol - 1, endCol).reduce((s, w) => s + w, 0) || 40;
    const approxSpanPx = spanChars * 7.2;
    const halfImgCols = ((asset.widthPx / Math.max(100, approxSpanPx)) * (endCol - startCol + 1)) / 2;
    const colAnchor = Math.max(startCol - 1, centerColZero - halfImgCols);

    ws.addImage(imageId, {
      tl: { col: colAnchor, row: r - 1 + 0.15 },
      ext: { width: asset.widthPx, height: asset.heightPx }
    });
    return r;
  }

  async function writeDataTableToExcel(tableEl) {
    const rows = Array.from(tableEl.querySelectorAll('tr')).filter((tr) => !isHiddenOrNoPrint(tr));
    if (rows.length === 0) return;

    const isExcelTable = tableEl.classList.contains('oa-excel-table');
    const startRow = curRow;
    const occupied = [];

    // Compute table's logical col count so smaller secondary tables (e.g. Kathin requisites) still fit cleanly
    let tableCols = 0;
    rows.forEach((tr) => {
      let sum = 0;
      Array.from(tr.children).forEach((c) => {
        if (!isHiddenOrNoPrint(c)) sum += Math.max(1, Number(c.colSpan) || 1);
      });
      if (sum > tableCols) tableCols = sum;
    });

    for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
      const tr = rows[rIdx];
      const excelRowNum = startRow + rIdx;
      if (!occupied[rIdx]) occupied[rIdx] = [];
      let colCursor = 0;
      // Generous minimum row height so Khmer vowels & subscripts never clip when printed from Excel
      let maxRowHeight = isExcelTable ? 23 : 25;

      Array.from(tr.children).forEach((cellEl) => {
        if (isHiddenOrNoPrint(cellEl)) return;
        while (occupied[rIdx][colCursor]) colCursor += 1;

        const cSpan = Math.max(1, Number(cellEl.colSpan) || 1);
        const rSpan = Math.max(1, Number(cellEl.rowSpan) || 1);

        for (let rr = rIdx; rr < rIdx + rSpan; rr += 1) {
          if (!occupied[rr]) occupied[rr] = [];
          for (let cc = colCursor; cc < colCursor + cSpan; cc += 1) {
            occupied[rr][cc] = true;
          }
        }

        const c1 = colCursor + 1;
        const c2 = Math.min(totalCols, colCursor + cSpan);
        const r1 = excelRowNum;
        const r2 = excelRowNum + rSpan - 1;

        if (r2 > r1 || c2 > c1) {
          try {
            ws.mergeCells(r1, c1, r2, c2);
          } catch {
            // ignore duplicate merge guard
          }
        }

        const cs = window.getComputedStyle(cellEl);
        const rawText = getLiveElementText(cellEl).replace(/\s+/g, ' ').trim();
        const isTh = cellEl.tagName === 'TH';
        const isMoul =
          cellEl.classList.contains('oa-moul-heading') || isMoulFontFamily(cs.fontFamily);
        const fw = parseInt(cs.fontWeight, 10);
        const isBold = isTh ? !isExcelTable : Number.isFinite(fw) && fw >= 600;
        const colorHex = parseCssColorToHex(cs.color) || '000000';
        const fontSize = pxToPoints(parseFloat(cs.fontSize), isTh ? 10 : 9.5);
        const { value, numFmt } = isTh ? { value: rawText, numFmt: null } : parseExcelMoneyCell(rawText, cellEl);

        const cell = ws.getCell(r1, c1);
        cell.value = value;
        if (numFmt) cell.numFmt = numFmt;

        cell.font = {
          name: isMoul ? KHMER_MOUL_FONT : KHMER_BODY_FONT,
          size: fontSize,
          bold: Boolean(isBold && !isMoul),
          color: { argb: `FF${colorHex}` }
        };

        const align =
          cs.textAlign === 'center'
            ? 'center'
            : cs.textAlign === 'right' || cs.textAlign === 'end'
              ? 'right'
              : 'left';

        cell.alignment = {
          horizontal: align,
          vertical: 'middle',
          wrapText: true
        };

        const fillHex = isTh ? (isExcelTable ? 'FFFFFF' : 'F3F4F6') : null;
        const border = getExcelThinBorder();

        // Apply crisp border & fill to EVERY cell in the merged span so Excel draws complete box borders
        for (let rr = r1; rr <= r2; rr += 1) {
          for (let cc = c1; cc <= c2; cc += 1) {
            const target = ws.getCell(rr, cc);
            target.border = border;
            if (fillHex && fillHex !== 'FFFFFF') {
              target.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: `FF${fillHex}` }
              };
            }
          }
        }

        // Estimate wrapped height generously so Khmer subjoined consonants & upper vowels never clip
        const spanWidthChars = colCharWidths
          .slice(c1 - 1, c2)
          .reduce((s, w) => s + w, 0);
        if (typeof value === 'string' && value.length > 0 && rSpan === 1) {
          const estLines = Math.ceil(value.length / Math.max(8, spanWidthChars * 0.8));
          maxRowHeight = Math.max(maxRowHeight, estLines * (fontSize + 10) + 4);
        }

        colCursor += cSpan;
      });

      ws.getRow(excelRowNum).height = maxRowHeight;
      processedSheetRows += 1;
      if (totalSheetRows > 45 && (processedSheetRows % 45 === 0 || processedSheetRows === totalSheetRows)) {
        const frac = 0.16 + (processedSheetRows / totalSheetRows) * 0.64;
        report(
          frac,
          `កំពុងរៀបចំ Excel (ជួរ ${toKhmerDigits(processedSheetRows)}/${toKhmerDigits(totalSheetRows)})...`
        );
        await nextPaintFrame();
      }
    }

    curRow = startRow + rows.length;
  }

  function partitionColumns(count) {
    const ranges = [];
    const base = Math.floor(totalCols / count);
    let rem = totalCols % count;
    let c = 1;
    for (let i = 0; i < count; i += 1) {
      const span = base + (i === count - 1 ? rem : 0);
      if (i === count - 1) rem = 0;
      const end = Math.min(totalCols, c + Math.max(1, span) - 1);
      ranges.push([c, end]);
      c = end + 1;
    }
    return ranges;
  }

  function writeMultiColBlocksToExcel(children) {
    if (children.length === 0) return;
    const colRanges = partitionColumns(children.length);
    const perColLines = children.map((colEl) => {
      const lines = [];
      const walk = (node) => {
        if (!node || node.nodeType !== 1 || isHiddenOrNoPrint(node)) return;
        if (node.tagName === 'IMG') {
          const asset = mediaMap.get(node);
          lines.push({ kind: 'img', asset });
          return;
        }
        if (node.classList.contains('oa-eom-signature-slot')) {
          const img = node.querySelector('img');
          const asset = img ? mediaMap.get(img) : null;
          lines.push({ kind: 'img', asset });
          return;
        }
        const visChildren = Array.from(node.children).filter((c) => !isHiddenOrNoPrint(c));
        const hasBlocks = visChildren.some(
          (c) => c.tagName === 'DIV' || c.tagName === 'P' || c.tagName === 'IMG'
        );
        if (hasBlocks) {
          const cs = window.getComputedStyle(node);
          const padTop = parseFloat(cs.paddingTop) || 0;
          if (padTop >= 18) lines.push({ kind: 'spacer', height: Math.round(padTop * 0.7) });
          visChildren.forEach(walk);
        } else {
          const cs = window.getComputedStyle(node);
          const marTop = parseFloat(cs.marginTop) || 0;
          if (marTop >= 28) {
            lines.push({ kind: 'spacer', height: Math.round(marTop * 0.65) });
          }
          const txt = getLiveElementText(node).replace(/\s+/g, ' ').trim();
          if (txt) {
            const isMoul =
              node.classList.contains('oa-moul-heading') || isMoulFontFamily(cs.fontFamily);
            const fw = parseInt(cs.fontWeight, 10);
            lines.push({
              kind: 'text',
              text: txt,
              isMoul,
              bold: Number.isFinite(fw) && fw >= 600,
              fontSize: pxToPoints(parseFloat(cs.fontSize), 10)
            });
          }
        }
      };
      walk(colEl);
      return lines;
    });

    const maxLines = Math.max(0, ...perColLines.map((l) => l.length));
    const startRow = curRow;

    for (let lineIdx = 0; lineIdx < maxLines; lineIdx += 1) {
      const r = startRow + lineIdx;
      let rowH = 19;

      colRanges.forEach(([c1, c2], colIdx) => {
        const entry = perColLines[colIdx][lineIdx];
        if (!entry) return;
        if (c2 > c1) {
          try {
            ws.mergeCells(r, c1, r, c2);
          } catch {
            // ignore
          }
        }
        if (entry.kind === 'spacer') {
          rowH = Math.max(rowH, entry.height || 26);
        } else if (entry.kind === 'img') {
          rowH = Math.max(rowH, 46);
          if (entry.asset && entry.asset.dataUrl) {
            const imgId = wb.addImage({ base64: entry.asset.dataUrl, extension: 'png' });
            const centerCol = (c1 - 1 + c2) / 2;
            const spanChars = colCharWidths.slice(c1 - 1, c2).reduce((s, w) => s + w, 0) || 25;
            const halfImgCols = ((entry.asset.widthPx / Math.max(80, spanChars * 7.2)) * (c2 - c1 + 1)) / 2;
            ws.addImage(imgId, {
              tl: { col: Math.max(c1 - 1, centerCol - halfImgCols), row: r - 1 + 0.08 },
              ext: { width: entry.asset.widthPx, height: entry.asset.heightPx }
            });
          }
        } else if (entry.kind === 'text') {
          const cell = ws.getCell(r, c1);
          cell.value = entry.text;
          cell.font = {
            name: entry.isMoul ? KHMER_MOUL_FONT : KHMER_BODY_FONT,
            size: entry.fontSize || 10,
            bold: Boolean(entry.bold && !entry.isMoul),
            color: { argb: 'FF000000' }
          };
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          rowH = Math.max(rowH, entry.isMoul ? 22 : 19);
        }
      });

      ws.getRow(r).height = rowH;
    }

    curRow = startRow + maxLines;
  }

  async function walkElementForExcel(el) {
    if (!el || el.nodeType !== 1 || isHiddenOrNoPrint(el)) return;
    const cs = window.getComputedStyle(el);

    if (el.tagName === 'TABLE') {
      await writeDataTableToExcel(el);
      curRow += 1; // clean breathing row below table
      return;
    }

    if (el.classList.contains('oa-a4-kingdom-header')) {
      Array.from(el.children).forEach((child) => {
        if (isHiddenOrNoPrint(child)) return;
        const svg = child.tagName === 'SVG' || child.tagName === 'svg' ? child : child.querySelector('svg[aria-label="3"]');
        if (svg) {
          addCenteredImageRow(mediaMap.get(svg), 1, totalCols, 16);
        } else {
          const txt = getLiveElementText(child).replace(/\s+/g, ' ').trim();
          if (txt) {
            addMergedLine(txt, {
              startCol: 1,
              endCol: totalCols,
              align: 'center',
              isMoul: true,
              fontSize: 11.5,
              height: 22
            });
          }
        }
      });
      return;
    }

    if (el.classList.contains('oa-header-left-block')) {
      const leftEndCol = Math.max(2, Math.ceil(totalCols * 0.45));
      const align = cs.textAlign === 'center' ? 'center' : 'left';
      Array.from(el.children).forEach((child) => {
        if (isHiddenOrNoPrint(child)) return;
        const img = child.tagName === 'IMG' ? child : child.querySelector('img');
        const svg = child.tagName === 'SVG' || child.tagName === 'svg' ? child : child.querySelector('svg[aria-label="3"]');
        if (img) {
          const asset = mediaMap.get(img);
          addCenteredImageRow(asset, 1, leftEndCol, Math.max(46, Math.round((asset?.heightPx || 56) * 0.78 + 4)));
        } else if (svg) {
          addCenteredImageRow(mediaMap.get(svg), 1, leftEndCol, 14);
        } else {
          const txt = getLiveElementText(child).replace(/\s+/g, ' ').trim();
          if (txt) {
            const ccs = window.getComputedStyle(child);
            const isMoul =
              child.classList.contains('oa-moul-heading') || isMoulFontFamily(ccs.fontFamily);
            const fw = parseInt(ccs.fontWeight, 10);
            addMergedLine(txt, {
              startCol: 1,
              endCol: leftEndCol,
              align,
              isMoul,
              bold: Number.isFinite(fw) && fw >= 600,
              fontSize: 10.5,
              height: 20
            });
          }
        }
      });
      return;
    }

    if (cs.display === 'grid') {
      const visibleChildren = Array.from(el.children).filter((c) => !isHiddenOrNoPrint(c));
      if (visibleChildren.length > 1) {
        writeMultiColBlocksToExcel(visibleChildren);
        return;
      }
    }

    if (cs.display === 'flex' && cs.flexDirection !== 'column') {
      const visibleChildren = Array.from(el.children).filter((c) => !isHiddenOrNoPrint(c));
      if (visibleChildren.length === 1 && cs.justifyContent === 'flex-end') {
        const rightStart = Math.max(2, Math.floor(totalCols * 0.5) + 1);
        const child = visibleChildren[0];
        const lines = [];
        Array.from(child.children).forEach((gc) => {
          const txt = getLiveElementText(gc).replace(/\s+/g, ' ').trim();
          if (txt) {
            const gcs = window.getComputedStyle(gc);
            lines.push({
              text: txt,
              isMoul: gc.classList.contains('oa-moul-heading') || isMoulFontFamily(gcs.fontFamily),
              bold: parseInt(gcs.fontWeight, 10) >= 600
            });
          }
        });
        if (lines.length === 0) {
          const txt = getLiveElementText(child).replace(/\s+/g, ' ').trim();
          if (txt) lines.push({ text: txt, isMoul: false, bold: false });
        }
        lines.forEach((ln) => {
          addMergedLine(ln.text, {
            startCol: rightStart,
            endCol: totalCols,
            align: 'center',
            isMoul: ln.isMoul,
            bold: ln.bold,
            fontSize: 10,
            height: 20
          });
        });
        return;
      }

      if (visibleChildren.length === 1 && cs.justifyContent === 'flex-start') {
        const leftEnd = Math.max(2, Math.ceil(totalCols * 0.5));
        const child = visibleChildren[0];
        Array.from(child.children).forEach((gc) => {
          const txt = getLiveElementText(gc).replace(/\s+/g, ' ').trim();
          if (txt) {
            const gcs = window.getComputedStyle(gc);
            addMergedLine(txt, {
              startCol: 1,
              endCol: leftEnd,
              align: 'center',
              isMoul: gc.classList.contains('oa-moul-heading') || isMoulFontFamily(gcs.fontFamily),
              bold: parseInt(gcs.fontWeight, 10) >= 600,
              fontSize: 10,
              height: 20
            });
          }
        });
        return;
      }

      // Inline horizontal meta row (`តាមរយៈ ៖ ...`) -> single merged row
      const joined = visibleChildren
        .map((c) => getLiveElementText(c).replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .join(' ');
      if (joined) {
        addMergedLine(joined, {
          startCol: 1,
          endCol: totalCols,
          align: 'left',
          fontSize: 10.5,
          height: 22
        });
      }
      return;
    }

    // Check if container has block children
    const visibleChildren = Array.from(el.children).filter((c) => !isHiddenOrNoPrint(c));
    const hasBlock = visibleChildren.some((c) => {
      const ccs = window.getComputedStyle(c);
      return (
        c.tagName === 'DIV' ||
        c.tagName === 'P' ||
        c.tagName === 'H1' ||
        c.tagName === 'TABLE' ||
        ccs.display === 'block' ||
        ccs.display === 'flex' ||
        ccs.display === 'grid'
      );
    });

    if (hasBlock) {
      for (const vc of visibleChildren) {
        await walkElementForExcel(vc);
      }
      return;
    }

    const txt = getLiveElementText(el).replace(/\s+/g, ' ').trim();
    if (!txt) return;

    const isMoul =
      el.classList.contains('oa-moul-heading') ||
      el.classList.contains('oa-a4-doc-title') ||
      el.classList.contains('oa-a4-kingdom-title') ||
      isMoulFontFamily(cs.fontFamily);
    const fw = parseInt(cs.fontWeight, 10);
    const align =
      cs.textAlign === 'center'
        ? 'center'
        : cs.textAlign === 'right' || cs.textAlign === 'end'
          ? 'right'
          : 'left';

    addMergedLine(txt, {
      startCol: 1,
      endCol: totalCols,
      align,
      isMoul,
      bold: Number.isFinite(fw) && fw >= 600,
      fontSize: pxToPoints(parseFloat(cs.fontSize), isMoul ? 11.5 : 10.5),
      indent: parseFloat(cs.textIndent) > 16 ? 2 : 0,
      height: isMoul ? 25 : 21
    });
  }

  await withCleanExportSheet(sheetElement, async () => {
    for (const child of Array.from(sheetElement.children)) {
      await walkElementForExcel(child);
    }
  });

  report(0.86, 'កំពុងខ្ចប់ឯកសារ Excel (.xlsx)...');
  await nextPaintFrame();

  const buffer = await wb.xlsx.writeBuffer();
  report(1, 'បង្កើត Excel រួចរាល់');
  const mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const blob = new Blob([buffer], { type: mimeType });
  return {
    blob,
    filename: `${cleanBase}.xlsx`,
    mimeType
  };
}

export async function exportA4SheetToExcel(
  sheetElement,
  filename = 'ឯកសាររដ្ឋបាល-A4.xlsx',
  orientation = 'portrait',
  onProgress = null
) {
  const result = await buildA4SheetExcelBlob(sheetElement, filename, orientation, onProgress, [4, 94]);
  if (!result) return;
  if (typeof onProgress === 'function') {
    onProgress({ pct: 98, stage: 'excel', label: 'កំពុងទាញយកឯកសារ Excel...' });
  }
  await nextPaintFrame();
  triggerBlobDownload(result.blob, result.filename);
  if (typeof onProgress === 'function') {
    onProgress({ pct: 100, stage: 'excel', label: 'ទាញយក Excel រួចរាល់ ១០០%!' });
  }
}

// ============================================================================
// PART 3: GENUINE STYLED EXCEL (.xlsx) EXPORTER FOR OVERALL STATISTICS PAGE
// ============================================================================

export async function exportStatisticsToExcelXlsx({
  filename = 'ស្ថិតិរួម.xlsx',
  sheetName = 'ស្ថិតិ',
  title = 'របាយការណ៍ស្ថិតិរួម វត្តខេមវ័ន (បឹងស្នាយ)',
  subtitle = '',
  accentHex = '0F766E',
  kpis = [],
  headers = [],
  rows = [],
  totalsRow = null,
  alignments = [],
  numFmts = [],
  onProgress = null
}) {
  const report = makeProgressReporter(onProgress, [4, 94], 'excel');
  report(0.05, 'កំពុងផ្ទុកម៉ាស៊ីនបង្កើត Excel (.xlsx)...');
  await nextPaintFrame();

  const ExcelJS = await loadExcelJS();
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Wat Khemavan Admin System';
  wb.created = new Date();

  const colCount = Math.max(1, headers.length);
  const ws = wb.addWorksheet(sanitizeSheetTabName(sheetName), {
    views: [{ showGridLines: true }],
    pageSetup: {
      paperSize: 9,
      orientation: colCount >= 7 ? 'landscape' : 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 }
    }
  });

  const cleanAccent = String(accentHex || '0F766E').replace('#', '').toUpperCase();
  const thinBorder = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
  };

  let curRow = 1;

  // Row 1: Pagoda Title
  if (colCount > 1) ws.mergeCells(curRow, 1, curRow, colCount);
  const titleCell = ws.getCell(curRow, 1);
  titleCell.value = title;
  titleCell.font = {
    name: KHMER_MOUL_FONT,
    size: 13,
    color: { argb: `FF${cleanAccent}` }
  };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  ws.getRow(curRow).height = 28;
  curRow += 1;

  // Row 2: Period & Filter Subtitle
  if (subtitle) {
    if (colCount > 1) ws.mergeCells(curRow, 1, curRow, colCount);
    const subCell = ws.getCell(curRow, 1);
    subCell.value = subtitle;
    subCell.font = {
      name: KHMER_BODY_FONT,
      size: 10.5,
      color: { argb: 'FF475569' }
    };
    subCell.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(curRow).height = 21;
    curRow += 1;
  }

  // Optional KPI Summary Banner matching App's KPI Cards
  if (Array.isArray(kpis) && kpis.length > 0) {
    curRow += 1; // blank spacer
    const kpiLine = kpis.map((k) => `${k.label}: ${k.value}`).join('   |   ');
    if (colCount > 1) ws.mergeCells(curRow, 1, curRow, colCount);
    const kpiCell = ws.getCell(curRow, 1);
    kpiCell.value = kpiLine;
    kpiCell.font = {
      name: KHMER_BODY_FONT,
      size: 10.5,
      bold: true,
      color: { argb: 'FF0F172A' }
    };
    kpiCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    kpiCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF1F5F9' }
    };
    for (let c = 1; c <= colCount; c += 1) {
      ws.getCell(curRow, c).border = thinBorder;
    }
    ws.getRow(curRow).height = 26;
    curRow += 1;
  }

  curRow += 1; // blank spacer before table

  // Table Header Row
  const headerRowNum = curRow;
  headers.forEach((h, idx) => {
    const cell = ws.getCell(headerRowNum, idx + 1);
    cell.value = h;
    cell.font = {
      name: KHMER_BODY_FONT,
      size: 10.5,
      bold: true,
      color: { argb: 'FFFFFFFF' }
    };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: `FF${cleanAccent}` }
    };
    cell.alignment = {
      horizontal: alignments[idx] || 'center',
      vertical: 'middle',
      wrapText: true
    };
    cell.border = thinBorder;
  });
  ws.getRow(headerRowNum).height = 26;
  curRow += 1;

  // Track max text length per column for auto-fit widths
  const maxLens = headers.map((h) => Math.max(8, String(h || '').length + 4));

  // Data Rows
  for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
    const rowArr = rows[rIdx];
    const r = curRow;
    const isAlt = rIdx % 2 === 1;
    rowArr.forEach((val, cIdx) => {
      const cell = ws.getCell(r, cIdx + 1);
      cell.value = val === null || val === undefined ? '' : val;
      if (numFmts[cIdx] && typeof val === 'number') {
        cell.numFmt = numFmts[cIdx];
      }
      cell.font = {
        name: KHMER_BODY_FONT,
        size: 10,
        color: { argb: 'FF111827' }
      };
      cell.alignment = {
        horizontal: alignments[cIdx] || (typeof val === 'number' ? 'right' : 'left'),
        vertical: 'middle',
        wrapText: true
      };
      if (isAlt) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' }
        };
      }
      cell.border = thinBorder;

      const displayLen =
        typeof val === 'number'
          ? String(Math.round(val)).length + 6
          : String(val || '').length + 2;
      if (displayLen > maxLens[cIdx]) {
        maxLens[cIdx] = Math.min(44, displayLen);
      }
    });
    ws.getRow(r).height = 24;
    curRow += 1;

    if (rows.length > 45 && ((rIdx + 1) % 45 === 0 || rIdx === rows.length - 1)) {
      report(
        0.16 + ((rIdx + 1) / Math.max(1, rows.length)) * 0.66,
        `កំពុងរៀបចំ Excel (ជួរ ${toKhmerDigits(rIdx + 1)}/${toKhmerDigits(rows.length)})...`
      );
      await nextPaintFrame();
    }
  }

  // Optional Totals Footer Row
  if (Array.isArray(totalsRow) && totalsRow.length > 0) {
    const r = curRow;
    totalsRow.forEach((val, cIdx) => {
      const cell = ws.getCell(r, cIdx + 1);
      cell.value = val === null || val === undefined ? '' : val;
      if (numFmts[cIdx] && typeof val === 'number') {
        cell.numFmt = numFmts[cIdx];
      }
      cell.font = {
        name: KHMER_BODY_FONT,
        size: 10.5,
        bold: true,
        color: { argb: 'FF0F172A' }
      };
      cell.alignment = {
        horizontal: alignments[cIdx] || (typeof val === 'number' ? 'right' : 'left'),
        vertical: 'middle',
        wrapText: true
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE2E8F0' }
      };
      cell.border = {
        top: { style: 'medium', color: { argb: `FF${cleanAccent}` } },
        left: thinBorder.left,
        right: thinBorder.right,
        bottom: { style: 'medium', color: { argb: `FF${cleanAccent}` } }
      };
    });
    ws.getRow(r).height = 25;
  }

  // Apply smart auto-fit column widths
  ws.columns = maxLens.map((len, idx) => ({
    width: idx === 0 ? Math.max(7, Math.min(10, len)) : Math.max(11, Math.min(42, len * 1.12))
  }));

  // Freeze header pane
  ws.views = [{ state: 'frozen', ySplit: headerRowNum, showGridLines: true }];

  report(0.88, 'កំពុងខ្ចប់ឯកសារ Excel (.xlsx)...');
  await nextPaintFrame();

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const cleanBase = stripFileExtension(filename);
  if (typeof onProgress === 'function') {
    onProgress({ pct: 98, stage: 'excel', label: 'កំពុងទាញយកឯកសារ Excel...' });
  }
  await nextPaintFrame();
  triggerBlobDownload(blob, `${cleanBase}.xlsx`);
  if (typeof onProgress === 'function') {
    onProgress({ pct: 100, stage: 'excel', label: 'ទាញយក Excel រួចរាល់ ១០០%!' });
  }
}
