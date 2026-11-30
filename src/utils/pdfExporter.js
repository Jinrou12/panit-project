import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Rule 11: WYSIWYG Screen === Export Guard
 * Enforces single-sided 0.55px solid #4b5563 hairlines on all tables inside A4 sheets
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
  });

  const cells = containerEl.querySelectorAll('th, td');
  cells.forEach((cell) => {
    cell.style.borderTop = 'none';
    cell.style.borderLeft = 'none';
    cell.style.borderRight = '0.55px solid #4b5563';
    cell.style.borderBottom = '0.55px solid #4b5563';
  });
}

/**
 * Exports A4 Portrait (794x1123) or A4 Landscape (1123x794) sheet to exact PDF
 */
export async function exportA4SheetToPdf(
  sheetElement,
  filename = 'ឯកសាររដ្ឋបាល-A4.pdf',
  orientation = 'portrait'
) {
  if (!sheetElement) return;

  const isLandscape = orientation === 'landscape';
  const exactWidth = isLandscape ? 1123 : 794;
  const exactMinHeight = isLandscape ? 794 : 1123;

  const offscreenWrap = document.createElement('div');
  offscreenWrap.style.position = 'fixed';
  offscreenWrap.style.left = '-9999px';
  offscreenWrap.style.top = '0';
  offscreenWrap.style.width = `${exactWidth}px`;
  offscreenWrap.style.background = '#ffffff';
  offscreenWrap.style.zIndex = '-1';

  const clone = sheetElement.cloneNode(true);
  clone.querySelectorAll('.oa-no-print').forEach((el) => el.remove());
  clone.style.width = `${exactWidth}px`;
  clone.style.minWidth = `${exactWidth}px`;
  clone.style.minHeight = `${exactMinHeight}px`;
  clone.style.margin = '0';
  clone.style.transform = 'none';
  clone.style.background = '#ffffff';
  clone.style.color = '#000000';

  enforceWysiwygTableHairlines(clone);
  offscreenWrap.appendChild(clone);
  document.body.appendChild(offscreenWrap);

  try {
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      width: exactWidth,
      windowWidth: exactWidth
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageW = isLandscape ? 297 : 210;
    const pageH = isLandscape ? 210 : 297;
    const renderedH = (canvas.height * pageW) / canvas.width;

    // Multi-page slice support if table is taller than 1 page
    let heightLeft = renderedH;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pageW, renderedH);
    heightLeft -= pageH;

    while (heightLeft > 2) {
      position -= pageH;
      pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
      pdf.addImage(imgData, 'PNG', 0, position, pageW, renderedH);
      heightLeft -= pageH;
    }

    pdf.save(filename);
  } finally {
    document.body.removeChild(offscreenWrap);
  }
}

export function printA4Sheet(sheetElement, orientation = 'portrait') {
  if (sheetElement) {
    enforceWysiwygTableHairlines(sheetElement);
  }
  const styleId = 'oa-dynamic-print-orientation';
  let styleEl = document.getElementById(styleId);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `@page { size: A4 ${orientation}; margin: 0; }`;
  window.print();
}
