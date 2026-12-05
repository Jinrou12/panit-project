/**
 * Universal Inline-Edit Auto-Save Guard (Mobile + PC /mp)
 *
 * Ensures that across ALL A4 papers (BudgetViews, CeremonyViews, AdminLetterViews,
 * InlinePaperCell, InlinePaperRichBlock), whenever the user is editing or adding
 * a row/field (even partially/incompletely) and switches to ANY other button, tab,
 * year, month, ceremony, modal, or export action (Word / Excel / PDF / Print) without
 * clicking ✓, the in-progress draft is automatically committed instead of lost.
 *
 * Explicit cancel (clicking ✕ or pressing Esc) clears the component's own pending ref
 * BEFORE exiting and is never overridden by this guard.
 */

const ACTIVE_EDIT_CONTAINER_SELECTOR =
  '.oa-editing-active-row, .oa-inline-rich-editor-box, [data-oa-active-edit="true"]';

const MOBILE_PEEK_PAPER_SELECTOR =
  '.admin-a4-page-sheet, .oa-a4-viewport, .oa-a4-desk-panel, .oa-m-desk-stage, .oa-split-layout';

const registeredFlushers = new Set();
let globalListenersAttached = false;

export function flushAllInlineEdits() {
  if (registeredFlushers.size === 0) return false;
  let flushedAny = false;
  const snapshot = Array.from(registeredFlushers);
  for (const flusher of snapshot) {
    try {
      const didFlush = flusher();
      if (didFlush) flushedAny = true;
    } catch {
      // Keep flushing remaining editors even if one throws
    }
  }
  return flushedAny;
}

/**
 * Flush any active inline edit and, if anything was committed, wait 2 animation frames
 * so React finishes painting clean non-input paper text before Word / Excel / PDF / Print.
 */
export function flushInlineEditsAndWaitFrame() {
  const didFlush = flushAllInlineEdits();
  if (!didFlush) return Promise.resolve(false);
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame !== 'function') {
      resolve(true);
      return;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve(true));
    });
  });
}

function handleGlobalPointerDown(event) {
  if (registeredFlushers.size === 0) return;
  const target = event?.target;
  if (target && typeof target.closest === 'function') {
    if (target.closest(ACTIVE_EDIT_CONTAINER_SELECTOR)) {
      // User clicked inside the active editing row / rich-text box (e.g. another cell,
      // formatting button, ✓ Save, or ✕ Cancel) — do not auto-flush here.
      return;
    }
    if (
      typeof document !== 'undefined' &&
      document.querySelector('.oa-mbs-backdrop.oa-mbs-peek') &&
      target.closest(MOBILE_PEEK_PAPER_SELECTOR)
    ) {
      // Mobile (/mobile) Peek-Through Mode: allow scrolling/pinching the A4 paper above
      // the compact bottom sheet or tapping another row directly without aborting mid-scroll.
      return;
    }
  }
  flushAllInlineEdits();
}

function handleVisibilityChange() {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
    flushAllInlineEdits();
  }
}

function handlePageHideOrUnload() {
  flushAllInlineEdits();
}

function ensureGlobalListeners() {
  if (globalListenersAttached || typeof window === 'undefined') return;
  globalListenersAttached = true;
  window.addEventListener('pointerdown', handleGlobalPointerDown, { capture: true });
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }
  window.addEventListener('pagehide', handlePageHideOrUnload);
  window.addEventListener('beforeunload', handlePageHideOrUnload);
}

/**
 * Register a synchronous flusher callback `() => boolean` (returns true if a pending edit
 * was actually committed). Returns an unregister cleanup function.
 */
export function registerInlineEditFlusher(flusherFn) {
  if (typeof flusherFn !== 'function') return () => {};
  ensureGlobalListeners();
  registeredFlushers.add(flusherFn);
  return () => {
    registeredFlushers.delete(flusherFn);
  };
}
