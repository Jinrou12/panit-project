import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, Sparkles, UserPlus, SendHorizontal, Trash2 } from 'lucide-react';
import { InlineCommaInput, parseLiveCommaNumber } from './InlinePaperCell';
import ReceiptCameraModal from './ReceiptCameraModal';
import RoyalPopoverSelect from './RoyalPopoverSelect';
import Gemini2BasketStatusBar from './Gemini2BasketStatusBar';
import { formatRiel, formatUsd, toKhmerDigits } from '../utils/khmerUtils';
import {
  DONOR_HONORIFICS,
  buildFullDonorName,
  scoreKhmerPhoneticMatch
} from '../utils/khmerPhoneticSearch';
import {
  checkDonorDuplicateStatus,
  parseDonorQuickNoteText,
  splitDonorHonorificAndName
} from '../utils/smartEntryParser';
import {
  getSavedGeminiApiKey,
  parseDonorListImageWithGemini,
  parseKhmerAudioWithGemini,
  rotateImageFileClockwise,
  saveGeminiApiKey
} from '../utils/geminiCaptureService';

const FAMILY_SUFFIX_CHIPS = ['និងភរិយា', 'និងស្វាមី', 'ព្រមទាំងបុត្រ', 'និងកូនចៅ'];

/**
 * Global Cross-Shift / Cross-Group Khmer Phonetic Donor Search Bar
 * Rendered directly above the A4 paper across all views of Pchum Ben & Kathin.
 */
export function CeremonyDonorSearchBar({
  query,
  onQueryChange,
  allDonors = [], // [{ id, name, note, amountRiel, amountUsd, qrRiel?, qrUsd?, bucketKey, bucketLabel }]
  activeBucketKey = '',
  bucketIcon = '🌾',
  bucketUnitLabel = 'វេន',
  totalBucketsCount = 0,
  placeholder = 'ស្វែងរកឈ្មោះសប្បុរសជនគ្រប់វេន (ស្គាល់សំឡេង ភ/ផ/ព/ប, ន/ណ, ល/ឡ...)',
  onSelectResult,
  canQuickAdd = false,
  onQuickAddFromSearch
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const trimmedQuery = String(query || '').trim();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    const hits = [];
    for (let i = 0; i < allDonors.length; i += 1) {
      const d = allDonors[i];
      const hay = `${d.name || ''} ${d.note || ''}`;
      const res = scoreKhmerPhoneticMatch(hay, trimmedQuery);
      if (res.matched) {
        const sameBucketBonus = d.bucketKey === activeBucketKey ? 4 : 0;
        hits.push({
          ...d,
          matchTier: res.tier,
          matchScore: res.score + sameBucketBonus
        });
      }
    }
    hits.sort((a, b) => b.matchScore - a.matchScore);
    return hits.slice(0, 50);
  }, [allDonors, trimmedQuery, activeBucketKey]);

  const totalMatchesCount = useMemo(() => {
    if (!trimmedQuery) return 0;
    let count = 0;
    for (let i = 0; i < allDonors.length; i += 1) {
      const d = allDonors[i];
      if (scoreKhmerPhoneticMatch(`${d.name || ''} ${d.note || ''}`, trimmedQuery).matched) {
        count += 1;
      }
    }
    return count;
  }, [allDonors, trimmedQuery]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [trimmedQuery]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onDocDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('touchstart', onDocDown, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('touchstart', onDocDown);
    };
  }, [isOpen]);

  const handleChoose = (item) => {
    setIsOpen(false);
    if (onSelectResult) onSelectResult(item);
  };

  const handleKeyDown = (e) => {
    if (!isOpen || searchResults.length === 0) {
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((idx) => (idx + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((idx) => (idx - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = searchResults[highlightIdx] || searchResults[0];
      if (chosen) handleChoose(chosen);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  const formatDonorAmountSummary = (item) => {
    const riel = (Number(item.amountRiel) || 0) + (Number(item.qrRiel) || 0);
    const usd = Number(((Number(item.amountUsd) || 0) + (Number(item.qrUsd) || 0)).toFixed(2));
    const parts = [];
    if (riel > 0) parts.push(formatRiel(riel));
    if (usd > 0) parts.push(formatUsd(usd));
    return parts.join(' • ');
  };

  const showDropdown = isOpen && trimmedQuery.length > 0;

  return (
    <div
      ref={wrapRef}
      className="oa-donor-search-shell oa-no-print"
      onClick={(e) => e.stopPropagation()}
    >
      <div className={`oa-donor-search-box ${showDropdown ? 'oa-is-open' : ''}`}>
        <Search size={16} className="oa-donor-search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          className="oa-donor-search-input"
          placeholder={placeholder}
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onQueryChange(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          aria-label="ស្វែងរកឈ្មោះសប្បុរសជន"
        />
        {trimmedQuery && (
          <span className="oa-donor-search-count">
            {toKhmerDigits(totalMatchesCount)} នាក់
          </span>
        )}
        {trimmedQuery && (
          <button
            type="button"
            className="oa-donor-search-clear"
            title="សម្អាតពាក្យស្វែងរក"
            aria-label="សម្អាតពាក្យស្វែងរក"
            onClick={() => {
              onQueryChange('');
              setIsOpen(false);
              inputRef.current?.focus();
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="oa-donor-search-dropdown" role="listbox">
          <div className="oa-donor-search-drop-head">
            <span>
              រកឃើញ <strong>{toKhmerDigits(totalMatchesCount)}</strong> នាក់ ក្នុងចំណោម{' '}
              {toKhmerDigits(totalBucketsCount)} {bucketUnitLabel}
            </span>
            <span className="oa-donor-search-phonetic-hint">
              <Sparkles size={12} aria-hidden="true" /> ស្គាល់សំឡេង ភ/ផ/ព/ប • ន/ណ • ល/ឡ
            </span>
          </div>

          {searchResults.length === 0 ? (
            <div className="oa-donor-search-empty">
              <div>មិនមានឈ្មោះ «{trimmedQuery}» ក្នុង{bucketUnitLabel}ណាមួយឡើយ។</div>
              {canQuickAdd && onQuickAddFromSearch && (
                <button
                  type="button"
                  className="oa-donor-search-quick-add"
                  onClick={() => {
                    setIsOpen(false);
                    onQuickAddFromSearch(trimmedQuery);
                  }}
                >
                  <UserPlus size={14} aria-hidden="true" />
                  <span>បញ្ចូល «{trimmedQuery}» ជាសប្បុរសជនថ្មី</span>
                </button>
              )}
            </div>
          ) : (
            <div className="oa-donor-search-list">
              {searchResults.map((item, idx) => {
                const isOtherBucket = item.bucketKey !== activeBucketKey;
                const amtSummary = formatDonorAmountSummary(item);
                return (
                  <button
                    key={`${item.bucketKey}-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={idx === highlightIdx}
                    className={`oa-donor-search-item ${idx === highlightIdx ? 'oa-is-hl' : ''}`}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => handleChoose(item)}
                  >
                    <div className="oa-donor-search-item-main">
                      <div className="oa-donor-search-item-name">
                        <span>{item.name || '(គ្មានឈ្មោះ)'}</span>
                        {item.matchTier === 'phonetic' && (
                          <span className="oa-donor-phonetic-tag">សំឡេងស្រដៀង</span>
                        )}
                      </div>
                      {item.note && (
                        <div className="oa-donor-search-item-note">{item.note}</div>
                      )}
                    </div>

                    <div className="oa-donor-search-item-meta">
                      <span
                        className={`oa-donor-bucket-badge ${
                          isOtherBucket ? 'oa-is-other' : 'oa-is-current'
                        }`}
                      >
                        {bucketIcon} {item.bucketLabel}
                      </span>
                      {amtSummary && (
                        <span className="oa-donor-amt-badge">{amtSummary}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DonorScanProgress({ percent = 0, stage = '', mode = 'receipt', onCancel }) {
  const safePct = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - safePct / 100);

  return (
    <div className="oa-qc-scan-overlay">
      <div className="oa-qc-ring-wrap">
        <svg className="oa-qc-ring-svg" viewBox="0 0 116 116" width="116" height="116" aria-hidden="true">
          <circle className="oa-qc-ring-track" cx="58" cy="58" r={radius} />
          <circle
            className="oa-qc-ring-fill"
            cx="58"
            cy="58"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="oa-qc-ring-center">
          <div className="oa-qc-ring-pct">{safePct}%</div>
          <div className="oa-qc-ring-icon">{mode === 'audio' ? '🎙️' : '📸'}</div>
        </div>
      </div>

      <div className="oa-qc-scan-title">
        {mode === 'audio' ? 'កំពុងស្ដាប់ និងបំប្លែងសំឡេងខ្មែរ (AI)' : 'កំពុងស្កេន និងអានបញ្ជីសប្បុរសជន (AI)'}
      </div>
      <div className="oa-qc-scan-stage">{stage || 'កំពុងដំណើរការ...'}</div>

      {onCancel && (
        <button type="button" className="oa-qc-cancel-scan-btn" onClick={onCancel}>
          ✕ បោះបង់ការ Scan
        </button>
      )}
    </div>
  );
}

/**
 * Unified Always-Split Ceremony Quick-Add Donor Modal (2-Panel Left Write/Scan + Right Verification)
 * Used across all 4 ceremonies: Pchum Ben, Kathin (Cash/QR), Khmer New Year & Cheng Meng (Income/Expense)
 */
export function QuickAddDonorModal({
  isOpen,
  onClose,
  contextLabel = '',
  initialName = '',
  existingDonors = [],
  supportQr = false,
  supportTypeToggle = false,
  onSubmitDonor,
  onSubmitDonorBatch
}) {
  const [rawBulkText, setRawBulkText] = useState('');
  const [previewDonors, setPreviewDonors] = useState([]);
  const [cardCurrencies, setCardCurrencies] = useState({});
  const [mobilePanel, setMobilePanel] = useState('input'); // 'input' | 'preview'
  const [apiKey, setApiKey] = useState(() => getSavedGeminiApiKey());
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [isAiBusy, setIsAiBusy] = useState(false);
  const [scanProgress, setScanProgress] = useState({ percent: 0, stage: '', mode: 'receipt' });
  const [bulkStatusMsg, setBulkStatusMsg] = useState('');
  const [bulkErrorMsg, setBulkErrorMsg] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [zoomedTarget, setZoomedTarget] = useState(null);
  const [isRotatingZoom, setIsRotatingZoom] = useState(false);

  const bulkTextareaRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const speechRecRef = useRef(null);
  const timerRef = useRef(null);
  const abortCtrlRef = useRef(null);
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const objectUrlsRef = useRef([]);

  const revokeAllReceiptUrls = () => {
    objectUrlsRef.current.forEach((u) => {
      try {
        URL.revokeObjectURL(u);
      } catch {
        // ignore
      }
    });
    objectUrlsRef.current = [];
    setZoomedTarget(null);
  };

  const stopAllRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    }
    setIsRecording(false);
    setRecordSeconds(0);
  };

  const handleCancelAiScan = () => {
    if (abortCtrlRef.current) {
      abortCtrlRef.current.abort();
      abortCtrlRef.current = null;
    }
    setIsAiBusy(false);
    setScanProgress({ percent: 0, stage: '', mode: 'receipt' });
    setBulkStatusMsg('បានបោះបង់ការ Scan រួចហើយ។');
  };

  useEffect(() => {
    if (isOpen) {
      setBulkErrorMsg('');
      setBulkStatusMsg('');
      setMobilePanel('input');
      if (initialName && initialName.trim()) {
        const initText = `${initialName.trim()} `;
        setRawBulkText(initText);
        setPreviewDonors(
          parseDonorQuickNoteText(initText).map((d) => ({ ...d, entryType: 'income' }))
        );
        setCardCurrencies({});
      }
      const t = setTimeout(() => {
        if (bulkTextareaRef.current) {
          bulkTextareaRef.current.focus();
          const len = bulkTextareaRef.current.value.length;
          bulkTextareaRef.current.setSelectionRange(len, len);
        }
      }, 50);
      return () => clearTimeout(t);
    } else {
      stopAllRecording();
      if (abortCtrlRef.current) {
        abortCtrlRef.current.abort();
        abortCtrlRef.current = null;
      }
      setIsAiBusy(false);
      setShowCameraModal(false);
      setZoomedTarget(null);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialName]);

  useEffect(() => {
    return () => {
      stopAllRecording();
      if (abortCtrlRef.current) {
        abortCtrlRef.current.abort();
        abortCtrlRef.current = null;
      }
      revokeAllReceiptUrls();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !showCameraModal && !zoomedTarget) {
        e.stopPropagation();
        if (isAiBusy) handleCancelAiScan();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, onClose, showCameraModal, zoomedTarget, isAiBusy]);

  if (!isOpen) return null;

  const commitBatch = (donorList) => {
    if (!donorList || donorList.length === 0) return;
    if (onSubmitDonorBatch) {
      onSubmitDonorBatch(donorList);
    } else if (onSubmitDonor) {
      donorList.forEach((d) => onSubmitDonor(d));
    }
  };

  const handleBulkTextChange = (nextText) => {
    setRawBulkText(nextText);
    setBulkErrorMsg('');
    const parsed = parseDonorQuickNoteText(nextText).map((d) => ({
      ...d,
      entryType: d.entryType || 'income'
    }));
    setPreviewDonors(parsed);
    setCardCurrencies({});
  };

  const insertSnippetIntoBulkText = (snippetText) => {
    const el = bulkTextareaRef.current;
    if (!el) {
      const next = rawBulkText ? `${rawBulkText.trimEnd()} ${snippetText} ` : `${snippetText} `;
      handleBulkTextChange(next);
      return;
    }
    const start = el.selectionStart ?? rawBulkText.length;
    const end = el.selectionEnd ?? rawBulkText.length;
    const before = rawBulkText.slice(0, start);
    const after = rawBulkText.slice(end);
    const needsLeadingSpace = before.length > 0 && !/[\s\n]$/.test(before);
    const snippet = `${needsLeadingSpace ? ' ' : ''}${snippetText} `;
    const next = `${before}${snippet}${after}`;
    handleBulkTextChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const mapAiItemsToDonorCards = (items = [], extra = {}) =>
    (items || []).map((it, idx) => {
      const { honorificId: hid, baseName } = splitDonorHonorificAndName(it.description || '');
      return {
        id: `dn-ai-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        honorificId: hid,
        baseName,
        riel: Number(it.riel) || 0,
        usd: Number(it.usd) || 0,
        channel: 'cash',
        entryType: it.type === 'expense' ? 'expense' : 'income',
        note: it.note || '',
        ...extra
      };
    });

  const handleToggleBulkVoice = async () => {
    if (isAiBusy) return;
    setBulkErrorMsg('');
    setBulkStatusMsg('');

    if (isRecording) {
      stopAllRecording();
      return;
    }

    const activeKey = apiKey.trim();
    const canUseGeminiVoice =
      Boolean(activeKey) ||
      (typeof window !== 'undefined' &&
        window.location.protocol === 'https:' &&
        typeof MediaRecorder !== 'undefined' &&
        Boolean(navigator.mediaDevices?.getUserMedia));
    if (canUseGeminiVoice) {
      if (!navigator.mediaDevices?.getUserMedia) {
        setBulkErrorMsg(
          'ត្រូវបើកតាមតំណ https:// ដើម្បីប្រើប៊ូតុងថតសំឡេងលើទូរសព្ទ (ឬចុចក្នុងប្រអប់វាយអក្សរ រួចចុច 🎤 លើក្តារចុចក៏បាន)។'
        );
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunksRef.current = [];
        const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'];
        const chosenMime =
          typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function'
            ? preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || ''
            : '';
        const recorder = chosenMime
          ? new MediaRecorder(stream, { mimeType: chosenMime })
          : new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const fallbackType = recorder.mimeType || chosenMime || 'audio/mp4';
          const blob = new Blob(audioChunksRef.current, { type: fallbackType });
          if (blob.size < 400) return;

          const ctrl = new AbortController();
          abortCtrlRef.current = ctrl;
          setIsAiBusy(true);
          setMobilePanel('preview');
          setScanProgress({ percent: 6, stage: 'កំពុងរៀបចំឯកសារសំឡេង...', mode: 'audio' });
          setBulkStatusMsg('');

          try {
            const res = await parseKhmerAudioWithGemini(blob, activeKey, {
              signal: ctrl.signal,
              onProgress: ({ percent, stage }) => {
                setScanProgress({ percent, stage, mode: 'audio' });
              }
            });
            if (res.transcript) {
              setRawBulkText((prev) => (prev ? `${prev}\n${res.transcript}` : res.transcript));
            }
            const mapped = mapAiItemsToDonorCards(res.items);
            if (mapped.length > 0) {
              setPreviewDonors((prev) => [...prev, ...mapped]);
              setBulkStatusMsg(`✓ ស្ដាប់បាន ${toKhmerDigits(mapped.length)} នាក់ — សូមផ្ទៀងផ្ទាត់រួចចុចបញ្ចូល`);
              setMobilePanel('preview');
            } else {
              setBulkErrorMsg('មិនរកឃើញឈ្មោះ ឬទឹកប្រាក់ក្នុងសំឡេងទេ សូមសាកនិយាយម្ដងទៀត។');
            }
          } catch (err) {
            if (err?.name !== 'AbortError') {
              setBulkErrorMsg(err.message || 'មានបញ្ហាក្នុងការស្ដាប់សំឡេងដោយ Gemini');
            }
          } finally {
            abortCtrlRef.current = null;
            setIsAiBusy(false);
          }
        };

        recorder.start();
        setIsRecording(true);
        setRecordSeconds(0);
        timerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
        setBulkStatusMsg('🎙️ កំពុងថតសំឡេង (Gemini AI)... ចុចម្ដងទៀតពេលនិយាយចប់');
      } catch {
        setBulkErrorMsg('មិនអាចបើកមីក្រូហ្វូនបានទេ សូមអនុញ្ញាតសិទ្ធិ Microphone ក្នុង Browser។');
      }
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setShowKeyBox(true);
      setBulkErrorMsg('Browser នេះមិនគាំទ្រសំឡេងស្វ័យប្រវត្តិទេ — សូមដាក់ Gemini API Key ខាងលើ។');
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'km-KH';
      recognition.continuous = false;
      recognition.interimResults = false;
      speechRecRef.current = recognition;
      recognition.onstart = () => {
        setIsRecording(true);
        setBulkStatusMsg('🎙️ កំពុងស្ដាប់ភាសាខ្មែរ (Browser)... សូមនិយាយឱ្យច្បាស់');
      };
      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        if (spoken.trim()) {
          const next = rawBulkText.trim() ? `${rawBulkText.trim()}\n${spoken.trim()}` : spoken.trim();
          handleBulkTextChange(next);
          setBulkStatusMsg(`✓ ស្ដាប់បាន៖ «${spoken.trim()}»`);
        }
      };
      recognition.onerror = (ev) => {
        if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
          setBulkErrorMsg('មិនអាចស្ដាប់សំឡេងបានទេ សូមពិនិត្យសិទ្ធិមីក្រូហ្វូន ឬប្រើ Gemini API Key។');
        }
      };
      recognition.onend = () => {
        setIsRecording(false);
        speechRecRef.current = null;
      };
      recognition.start();
    } catch {
      setIsRecording(false);
      setBulkErrorMsg('មិនអាចចាប់ផ្ដើមស្ដាប់សំឡេងបានទេ។');
    }
  };

  const processDonorReceiptFiles = async (files = [], { replaceItemId = '', skipAutoRotate = false } = {}) => {
    if (!files || files.length === 0 || isAiBusy) return;
    const activeKey = apiKey.trim();

    const ctrl = new AbortController();
    abortCtrlRef.current = ctrl;
    setBulkErrorMsg('');
    setBulkStatusMsg('');
    setIsAiBusy(true);
    setMobilePanel('preview');

    const totalFiles = files.length;
    let totalExtracted = 0;
    let failedCount = 0;
    let lastErrorMessage = '';

    try {
      for (let i = 0; i < totalFiles; i += 1) {
        if (ctrl.signal.aborted) break;
        const file = files[i];
        const prefix =
          totalFiles > 1 ? `សន្លឹក ${toKhmerDigits(i + 1)}/${toKhmerDigits(totalFiles)} — ` : '';
        setScanProgress({
          percent: Math.max(4, Math.round((i / totalFiles) * 100)),
          stage: `${prefix}កំពុងបើក និងអានបញ្ជីសប្បុរសជន...`,
          mode: 'receipt'
        });
        try {
          const res = await parseDonorListImageWithGemini(file, activeKey, {
            signal: ctrl.signal,
            skipAutoRotate,
            onProgress: ({ percent, stage }) => {
              const overallPct = Math.round(((i + percent / 100) / totalFiles) * 100);
              setScanProgress({
                percent: Math.max(4, Math.min(100, overallPct)),
                stage: `${prefix}${stage}`,
                mode: 'receipt'
              });
            }
          });
          const finalFile = res.rotatedFile || file;
          const previewUrl = URL.createObjectURL(finalFile);
          objectUrlsRef.current.push(previewUrl);
          const mapped = mapAiItemsToDonorCards(res.items, {
            receiptPreviewUrl: previewUrl,
            receiptFile: finalFile
          });
          if (mapped.length > 0) {
            totalExtracted += mapped.length;
            if (replaceItemId && i === 0) {
              setPreviewDonors((prev) => {
                const idx = prev.findIndex((p) => p.id === replaceItemId);
                if (idx === -1) return [...prev, ...mapped];
                const next = [...prev];
                next.splice(idx, 1, ...mapped);
                return next;
              });
            } else {
              setPreviewDonors((prev) => [...prev, ...mapped]);
            }
          } else {
            failedCount += 1;
          }
        } catch (err) {
          if (err?.name === 'AbortError') break;
          failedCount += 1;
          lastErrorMessage = err.message || 'មានបញ្ហាក្នុងការអានរូបភាព';
          if (/api key|ai key/i.test(lastErrorMessage)) {
            setShowKeyBox(true);
          }
        }
      }

      if (!ctrl.signal.aborted) {
        if (totalExtracted > 0) {
          setBulkStatusMsg(`✓ អានបាន ${toKhmerDigits(totalExtracted)} នាក់ — សូមផ្ទៀងផ្ទាត់រួចចុចបញ្ចូល`);
          if (failedCount > 0 && lastErrorMessage) {
            setBulkErrorMsg(`មាន ${toKhmerDigits(failedCount)} សន្លឹកអានមិនជោគជ័យ៖ ${lastErrorMessage}`);
          }
          setMobilePanel('preview');
        } else {
          setBulkErrorMsg(lastErrorMessage || 'មិនឃើញឈ្មោះ ឬទឹកប្រាក់ក្នុងរូបភាពទេ សូមសាកថតឱ្យច្បាស់ម្ដងទៀត។');
        }
      }
    } finally {
      abortCtrlRef.current = null;
      setIsAiBusy(false);
    }
  };

  const handleRotateZoomedReceipt = async () => {
    if (!zoomedTarget?.file || isRotatingZoom) return;
    setIsRotatingZoom(true);
    try {
      const rotatedFile = await rotateImageFileClockwise(zoomedTarget.file, 90);
      const nextUrl = URL.createObjectURL(rotatedFile);
      objectUrlsRef.current.push(nextUrl);
      const prevUrl = zoomedTarget.url;
      setZoomedTarget({ ...zoomedTarget, url: nextUrl, file: rotatedFile });
      setPreviewDonors((prev) =>
        prev.map((it) =>
          it.id === zoomedTarget.itemId || it.receiptPreviewUrl === prevUrl
            ? { ...it, receiptPreviewUrl: nextUrl, receiptFile: rotatedFile }
            : it
        )
      );
    } finally {
      setIsRotatingZoom(false);
    }
  };

  const handleRescanZoomedReceipt = () => {
    if (!zoomedTarget?.file || isAiBusy) return;
    const target = zoomedTarget;
    setZoomedTarget(null);
    processDonorReceiptFiles([target.file], { replaceItemId: target.itemId, skipAutoRotate: true });
  };

  const updatePreviewDonor = (id, patch) => {
    setPreviewDonors((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const appendSuffixToPreviewDonor = (it, suffix) => {
    const clean = String(it.baseName || '').trim();
    if (clean.includes(suffix)) return;
    updatePreviewDonor(it.id, { baseName: clean ? `${clean} ${suffix}` : suffix });
  };

  const removePreviewDonor = (id) => {
    setPreviewDonors((prev) => prev.filter((it) => it.id !== id));
    setCardCurrencies((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleAddManualPreviewDonor = () => {
    setPreviewDonors((prev) => [
      ...prev,
      {
        id: `dn-manual-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        honorificId: '',
        baseName: '',
        riel: 0,
        usd: 0,
        channel: 'cash',
        entryType: 'income',
        note: ''
      }
    ]);
    setMobilePanel('preview');
  };

  const getCardCurrency = (it) => {
    if (cardCurrencies[it.id]) return cardCurrencies[it.id];
    return Number(it.usd) > 0 && !(Number(it.riel) > 0) ? 'usd' : 'riel';
  };

  const handleSwitchCardCurrency = (it, targetCur) => {
    const currentCur = getCardCurrency(it);
    if (currentCur === targetCur) return;
    setCardCurrencies((prev) => ({ ...prev, [it.id]: targetCur }));
    const curRiel = Number(it.riel) || 0;
    const curUsd = Number(it.usd) || 0;
    if (targetCur === 'usd' && curUsd === 0 && curRiel > 0) {
      updatePreviewDonor(it.id, { riel: 0, usd: curRiel });
    } else if (targetCur === 'riel' && curRiel === 0 && curUsd > 0) {
      updatePreviewDonor(it.id, { riel: Math.round(curUsd), usd: 0 });
    }
  };

  const toCommitPayload = (it) => ({
    name: buildFullDonorName(it.honorificId, it.baseName).trim(),
    amountRiel: Math.round(Number(it.riel) || 0),
    amountUsd: Number((Number(it.usd) || 0).toFixed(2)),
    channel: supportQr ? it.channel || 'cash' : 'cash',
    type: supportTypeToggle ? it.entryType || 'income' : 'income',
    note: String(it.note || '').trim()
  });

  const handleCommitSingleBulkCard = (it) => {
    if (!it || isAiBusy) return;
    const payload = toCommitPayload(it);
    if (!payload.name && payload.amountRiel <= 0 && payload.amountUsd <= 0) return;
    commitBatch([payload]);
    const remaining = previewDonors.filter((p) => p.id !== it.id).length;
    removePreviewDonor(it.id);
    if (remaining === 0) setRawBulkText('');
    setBulkStatusMsg(`✓ បានបញ្ចូល «${payload.name || 'សប្បុរសជន'}» ចូលបញ្ជីរួចហើយ!`);
  };

  const handleSubmitAllBulk = () => {
    const valid = previewDonors
      .map(toCommitPayload)
      .filter((d) => d.name || d.amountRiel > 0 || d.amountUsd > 0);
    if (valid.length === 0) return;
    commitBatch(valid);
    setRawBulkText('');
    setPreviewDonors([]);
    setCardCurrencies({});
    revokeAllReceiptUrls();
    setBulkStatusMsg('');
    setBulkErrorMsg('');
    onClose();
  };

  const hasGeminiKey = Boolean(apiKey.trim());
  const totalBulkRiel = previewDonors.reduce((s, it) => s + (Number(it.riel) || 0), 0);
  const totalBulkUsd = Number(
    previewDonors.reduce((s, it) => s + (Number(it.usd) || 0), 0).toFixed(2)
  );

  const portalRoot =
    typeof document !== 'undefined'
      ? document.getElementById('ocean-admin-app') || document.body
      : null;

  if (!portalRoot) return null;

  return createPortal(
    <div
      className="oa-donor-modal-backdrop oa-no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isAiBusy) onClose();
      }}
    >
      <div
        className="oa-donor-modal oa-donor-modal-bulk-split"
        role="dialog"
        aria-modal="true"
        aria-label="បញ្ចូលសប្បុរសជន"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Minimal Header */}
        <div className="oa-donor-modal-header">
          <div className="oa-donor-header-left">
            <h3 className="oa-donor-modal-title">
              🙏 បញ្ចូលសប្បុរសជន{contextLabel ? ` — ${contextLabel}` : ''}
            </h3>
          </div>

          <button
            type="button"
            className="oa-qc-close-btn"
            onClick={() => {
              if (isAiBusy) handleCancelAiScan();
              onClose();
            }}
            title="បិទ"
            aria-label="បិទ"
          >
            ✕
          </button>
        </div>

        {/* Mobile-only 2-Tab Switcher */}
        <div className="oa-qc-mobile-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mobilePanel === 'input'}
            className={`oa-qc-mobile-tab-btn ${mobilePanel === 'input' ? 'oa-is-active' : ''}`}
            onClick={() => setMobilePanel('input')}
          >
            📝 វាយសរសេរ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePanel === 'preview'}
            className={`oa-qc-mobile-tab-btn ${mobilePanel === 'preview' ? 'oa-is-active' : ''}`}
            onClick={() => setMobilePanel('preview')}
          >
            {isAiBusy
              ? `⏳ កំពុង Scan (${scanProgress.percent}%)`
              : `📋 ផ្ទៀងផ្ទាត់ (${toKhmerDigits(previewDonors.length)})`}
          </button>
        </div>

        {/* Always 2-Panel Split Workspace (No Jumping!) */}
        <div className={`oa-qc-split-body oa-qc-is-dual oa-qc-mobile-show-${mobilePanel}`}>
          {/* PANEL 1 (LEFT): វាយសរសេរ / ស្កេន */}
          <section className="oa-qc-pane oa-qc-pane-input">
            <div className="oa-qc-pane-head">
              <span className="oa-qc-pane-title">
                📝 វាយសរសេរ{contextLabel ? ` — ${contextLabel}` : ''}
              </span>
              {(rawBulkText.trim() || previewDonors.length > 0) && !isAiBusy && (
                <button
                  type="button"
                  className="oa-qc-clear-btn"
                  onClick={() => {
                    setRawBulkText('');
                    setPreviewDonors([]);
                    setCardCurrencies({});
                    revokeAllReceiptUrls();
                    setBulkStatusMsg('');
                    setBulkErrorMsg('');
                  }}
                >
                  សម្អាត
                </button>
              )}
            </div>

            <div className="oa-qc-pane-scroll">
              {/* Action Strip: Voice + Camera + Gallery + AI Key */}
              <div className="oa-qc-action-strip">
                <button
                  type="button"
                  disabled={isAiBusy}
                  className={`oa-qc-media-btn ${isRecording ? 'oa-is-recording' : ''} ${
                    isAiBusy ? 'oa-is-locked-busy' : ''
                  }`}
                  onClick={handleToggleBulkVoice}
                  title="ថតសំឡេងនិយាយឈ្មោះសប្បុរសជន"
                >
                  {isAiBusy
                    ? '🔒 និយាយខ្មែរ'
                    : isRecording
                      ? `⏹ ឈប់ថត (${recordSeconds}s)`
                      : '🎙️ និយាយខ្មែរ'}
                </button>

                <button
                  type="button"
                  disabled={isAiBusy || isRecording}
                  className={`oa-qc-media-btn oa-qc-camera-btn ${isAiBusy ? 'oa-is-locked-busy' : ''}`}
                  onClick={() => {
                    setBulkErrorMsg('');
                    setShowCameraModal(true);
                  }}
                  title="បើកកាមេរ៉ាថតបញ្ជីសប្បុរសជន"
                >
                  {isAiBusy ? '🔒 ថតភ្លាមៗ' : '📸 ថតភ្លាមៗ'}
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = '';
                    if (files.length > 0) processDonorReceiptFiles(files);
                  }}
                />

                <button
                  type="button"
                  disabled={isAiBusy || isRecording}
                  className={`oa-qc-media-btn oa-qc-gallery-btn ${isAiBusy ? 'oa-is-locked-busy' : ''}`}
                  onClick={() => galleryInputRef.current?.click()}
                  title="ជ្រើសរើសរូបភាពបញ្ជី/បុងពីម៉ាស៊ីន"
                >
                  {isAiBusy ? '🔒 រើសបុង' : '🖼️ រើសបុង'}
                </button>
                <input
                  ref={galleryInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = '';
                    if (files.length > 0) processDonorReceiptFiles(files);
                  }}
                />

                <button
                  type="button"
                  disabled={isAiBusy}
                  className={`oa-qc-key-toggle ${hasGeminiKey ? 'oa-has-key' : ''}`}
                  onClick={() => setShowKeyBox((v) => !v)}
                  title="កំណត់ Gemini API Key"
                >
                  ⚙️ {hasGeminiKey ? 'AI ✓' : 'AI Key'}
                </button>
              </div>

              {showKeyBox && (
                <div className="oa-qc-key-drawer">
                  <div className="oa-qc-key-hint">
                    ដាក់ <strong>Gemini API Key</strong> ដើម្បីប្រើ 🎙️ ស្ដាប់ខ្មែរ និង 📸 ថតអានបញ្ជី៖
                  </div>
                  <div className="oa-qc-key-row">
                    <input
                      type="password"
                      placeholder="ដាក់ ១ Key ឬច្រើន Keys ខណ្ឌដោយក្បៀស (,)"
                      value={apiKey}
                      onChange={(e) => {
                        setApiKey(e.target.value);
                        saveGeminiApiKey(e.target.value);
                      }}
                    />
                    <button
                      type="button"
                      className="oa-btn-primary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => setShowKeyBox(false)}
                    >
                      រក្សាទុក
                    </button>
                  </div>
                  <Gemini2BasketStatusBar apiKeyInput={apiKey} />
                </div>
              )}

              {/* Quick-insert short honorific chips */}
              <div className="oa-donor-bulk-hon-bar">
                <span className="oa-donor-bulk-hon-lbl">ងាររហ័ស៖</span>
                {DONOR_HONORIFICS.filter((h) => h.id).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    disabled={isAiBusy}
                    className="oa-donor-bulk-hon-chip"
                    title={`បន្ថែម «${h.short}» (➔ ${h.full})`}
                    onClick={() => insertSnippetIntoBulkText(h.short)}
                  >
                    {h.short}
                  </button>
                ))}
              </div>

              {/* Quick-insert family suffix chips (+ និងភរិយា / + និងស្វាមី / + ព្រមទាំងបុត្រ / + និងកូនចៅ) */}
              <div className="oa-donor-bulk-suffix-bar">
                {FAMILY_SUFFIX_CHIPS.map((sfx) => (
                  <button
                    key={sfx}
                    type="button"
                    disabled={isAiBusy}
                    className="oa-donor-suffix-chip"
                    onClick={() => insertSnippetIntoBulkText(sfx)}
                  >
                    + {sfx}
                  </button>
                ))}
              </div>

              {/* Spacious Donor Bulk Textarea */}
              <div className="oa-qc-input-wrap">
                <textarea
                  ref={bulkTextareaRef}
                  rows={7}
                  disabled={isAiBusy}
                  className="oa-qc-textarea"
                  placeholder={
                    'វាយកាត់ៗ ១ ជួរ = ១ នាក់ ឬដកឃ្លា/ក្បៀស , (ឬ Paste ពី Telegram ទាំងដុំ)៖\nឧ.ស សុខ ដារ៉ា ២០០០០\nឧ.សិ ចាន់ សុភា $10\nទ.ក គ្រុយ សាយ ៥ម៉ឺន'
                  }
                  value={rawBulkText}
                  onChange={(e) => handleBulkTextChange(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleSubmitAllBulk();
                    }
                  }}
                />
              </div>

              {bulkStatusMsg && <div className="oa-qc-status-msg">{bulkStatusMsg}</div>}
              {bulkErrorMsg && <div className="oa-qc-error-msg">⚠️ {bulkErrorMsg}</div>}
            </div>

            <div className="oa-qc-mobile-next-bar">
              <button
                type="button"
                className="oa-btn-primary oa-qc-submit-btn"
                onClick={() => setMobilePanel('preview')}
              >
                {isAiBusy
                  ? `⏳ មើលដំណើរការ AI Scan (${scanProgress.percent}%) →`
                  : `📋 ផ្ទៀងផ្ទាត់មុនបញ្ចូល (${toKhmerDigits(previewDonors.length)} នាក់) →`}
              </button>
            </div>
          </section>

          {/* PANEL 2 (RIGHT): ផ្ទៀងផ្ទាត់មុនបញ្ចូលបញ្ជី */}
          <section className="oa-qc-pane oa-qc-pane-preview">
            <div className="oa-qc-pane-head">
              <div className="oa-qc-pane-head-left">
                <span className="oa-qc-pane-title">
                  📋 ផ្ទៀងផ្ទាត់មុនបញ្ចូលបញ្ជី ({toKhmerDigits(previewDonors.length)} នាក់)
                </span>
                {!isAiBusy && (
                  <button
                    type="button"
                    className="oa-qc-add-one-btn"
                    onClick={handleAddManualPreviewDonor}
                    title="បន្ថែម ១ នាក់ថ្មីដោយផ្ទាល់"
                  >
                    + បន្ថែម ១ នាក់
                  </button>
                )}
              </div>

              {(totalBulkRiel > 0 || totalBulkUsd > 0) && (
                <div className="oa-qc-summary-pills">
                  <span className="oa-qc-sum-pill oa-is-income">
                    +{totalBulkRiel > 0 ? `${totalBulkRiel.toLocaleString('en-US')}៛` : ''}
                    {totalBulkRiel > 0 && totalBulkUsd > 0 ? ' / ' : ''}
                    {totalBulkUsd > 0 ? `$${totalBulkUsd.toLocaleString('en-US')}` : ''}
                  </span>
                </div>
              )}
            </div>

            <div className="oa-qc-preview-body-wrap">
              {isAiBusy && (
                <DonorScanProgress
                  percent={scanProgress.percent}
                  stage={scanProgress.stage}
                  mode={scanProgress.mode}
                  onCancel={handleCancelAiScan}
                />
              )}

              {!isAiBusy && previewDonors.length === 0 && (
                <div className="oa-donor-empty-preview">
                  <div className="oa-donor-empty-icon">📋</div>
                  <div className="oa-donor-empty-title">
                    មិនទាន់មានឈ្មោះសម្រាប់ផ្ទៀងផ្ទាត់នៅឡើយ
                  </div>
                  <div className="oa-donor-empty-sub">
                    វាយឈ្មោះ ឬ Paste នៅផ្ទាំងខាងឆ្វេង ឬចុច <strong>«+ បន្ថែម ១ នាក់»</strong> ខាងលើ
                  </div>
                </div>
              )}

              {!isAiBusy && previewDonors.length > 0 && (() => {
                // Real-time duplicate check against BOTH existing saved donors (including teammates) & same-batch rows
                const dupStatusById = new Map();
                const seenBatch = [];
                let exactDupCount = 0;
                let nameDupCount = 0;

                previewDonors.forEach((it) => {
                  const fullName = buildFullDonorName(it.honorificId, it.baseName);
                  const candObj = {
                    name: fullName,
                    riel: Number(it.riel) || 0,
                    usd: Number(it.usd) || 0
                  };
                  const dupInfo = checkDonorDuplicateStatus(candObj, existingDonors, seenBatch);
                  if (dupInfo) {
                    dupStatusById.set(it.id, dupInfo);
                    if (dupInfo.level === 'exact') exactDupCount += 1;
                    else nameDupCount += 1;
                  }
                  seenBatch.push(candObj);
                });

                const handleRemoveExactDuplicates = () => {
                  setPreviewDonors((prev) =>
                    prev.filter((d) => dupStatusById.get(d.id)?.level !== 'exact')
                  );
                };

                return (
                <>
                  {(exactDupCount > 0 || nameDupCount > 0) && (
                    <div
                      className={`oa-dup-scan-banner ${
                        exactDupCount > 0 ? 'oa-dup-is-exact' : 'oa-dup-is-warn'
                      }`}
                      role="alert"
                    >
                      <div className="oa-dup-scan-banner-text">
                        {exactDupCount > 0 ? (
                          <>
                            <strong>
                              🔴 រកឃើញឈ្មោះ & ទឹកប្រាក់ជាន់គ្នា {toKhmerDigits(exactDupCount)} នាក់!
                            </strong>
                            <span>
                              សូមពិនិត្យប្រអប់ពណ៌ក្រហមខាងក្រោម ដើម្បីការពារការបញ្ចូលឈ្មោះស្ទួនគ្នា។
                            </span>
                          </>
                        ) : (
                          <>
                            <strong>
                              ⚠️ មានឈ្មោះដូចគ្នាក្នុងបញ្ជី {toKhmerDigits(nameDupCount)} នាក់
                            </strong>
                            <span>ទឹកប្រាក់ខុសគ្នា — សូមផ្ទៀងផ្ទាត់មុនបញ្ចូល។</span>
                          </>
                        )}
                      </div>
                      {exactDupCount > 0 && (
                        <button
                          type="button"
                          className="oa-dup-remove-all-btn"
                          onClick={handleRemoveExactDuplicates}
                        >
                          🗑️ លុបជួរជាន់គ្នា ({toKhmerDigits(exactDupCount)})
                        </button>
                      )}
                    </div>
                  )}

                  <div className="oa-qc-preview-list">
                    {previewDonors.map((it, idx) => {
                      const activeCur = getCardCurrency(it);
                      const isUsd = activeCur === 'usd';
                      const otherHasValue = isUsd
                        ? Number(it.riel) > 0
                        : Number(it.usd) > 0;
                      const chosenHon =
                        DONOR_HONORIFICS.find((h) => h.id === it.honorificId) ||
                        DONOR_HONORIFICS[0];
                      const resolvedFull = buildFullDonorName(it.honorificId, it.baseName);
                      const dupInfo = dupStatusById.get(it.id) || null;
                      const dupCardClass =
                        dupInfo?.level === 'exact'
                          ? 'oa-qc-card-dup'
                          : dupInfo?.level === 'name_only'
                            ? 'oa-qc-card-dup-warn'
                            : '';

                      return (
                        <div key={it.id} className={`oa-qc-preview-card ${dupCardClass}`}>
                          {dupInfo && (
                            <div
                              className={`oa-dup-card-badge ${
                                dupInfo.level === 'exact' ? 'oa-is-exact' : 'oa-is-warn'
                              }`}
                            >
                              {dupInfo.level === 'exact' ? (
                                dupInfo.source === 'existing' ? (
                                  <>
                                    🔴 ជាន់ឈ្មោះ និងទឹកប្រាក់ដូចគ្នា — មានរួចហើយនៅជួរទី{' '}
                                    {toKhmerDigits(dupInfo.rowNumber)}
                                    {dupInfo.bucketLabel ? ` (${dupInfo.bucketLabel})` : ''}
                                  </>
                                ) : (
                                  <>
                                    🔴 ជាន់គ្នាក្នុងការស្កេននេះ — ដូចជួរទី{' '}
                                    {toKhmerDigits(dupInfo.rowNumber)} ខាងលើ
                                  </>
                                )
                              ) : (
                                <>
                                  ⚠️ មានឈ្មោះនេះរួចហើយ (ជួរទី {toKhmerDigits(dupInfo.rowNumber)}
                                  {dupInfo.bucketLabel ? ` • ${dupInfo.bucketLabel}` : ''}
                                  {dupInfo.matchedRiel > 0 ? ` • ${formatRiel(dupInfo.matchedRiel)}` : ''}
                                  {dupInfo.matchedUsd > 0 ? ` • ${formatUsd(dupInfo.matchedUsd)}` : ''})
                                </>
                              )}
                            </div>
                          )}
                          <div className="oa-qc-card-main">
                          <div className="oa-qc-card-left">
                            {it.receiptPreviewUrl ? (
                              <button
                                type="button"
                                className="oa-qc-receipt-thumb-btn"
                                onClick={() =>
                                  setZoomedTarget({
                                    itemId: it.id,
                                    url: it.receiptPreviewUrl,
                                    file: it.receiptFile || null
                                  })
                                }
                                title="ចុចដើម្បីពង្រីកមើល បង្វិល 90° ឬស្កេនម្ដងទៀត"
                              >
                                <img src={it.receiptPreviewUrl} alt="បញ្ជី" />
                              </button>
                            ) : (
                              <span className="oa-qc-preview-idx">
                                {toKhmerDigits(idx + 1)}
                              </span>
                            )}
                          </div>

                          <div className="oa-qc-card-right">
                            {/* Row 1: Honorific Popover + Name Input */}
                            <div className="oa-donor-bulk-card-top">
                              <RoyalPopoverSelect
                                variant="modal"
                                tone={it.honorificId ? 'royal' : 'amber'}
                                columns={2}
                                menuWidth={228}
                                className="oa-donor-card-hon-select"
                                value={it.honorificId || ''}
                                triggerLabel={chosenHon.short}
                                triggerTitle={chosenHon.full || 'ជ្រើសគោរមងារ'}
                                sectionLabel="គោរមងារ (ចូលបញ្ជីសរសេរពេញ)"
                                options={DONOR_HONORIFICS.map((h) => ({
                                  value: h.id,
                                  label: h.short,
                                  badge: h.full || ''
                                }))}
                                onChange={(nextHon) =>
                                  updatePreviewDonor(it.id, { honorificId: nextHon })
                                }
                              />

                              <input
                                type="text"
                                className="oa-qc-preview-desc"
                                value={it.baseName}
                                placeholder="គោត្តនាម-នាម សប្បុរសជន..."
                                onChange={(e) =>
                                  updatePreviewDonor(it.id, { baseName: e.target.value })
                                }
                              />
                            </div>

                            {it.honorificId && resolvedFull && (
                              <div className="oa-donor-card-full-preview">
                                ➔ {resolvedFull}
                              </div>
                            )}

                            {/* Row 2: Optional Type/QR + Family Suffix Popover + Note + Amount + [៛|$] */}
                            <div className="oa-qc-compact-meta-row">
                              {supportTypeToggle && (
                                <button
                                  type="button"
                                  className={`oa-qc-type-pill ${
                                    it.entryType === 'expense' ? 'oa-is-expense' : 'oa-is-income'
                                  }`}
                                  onClick={() =>
                                    updatePreviewDonor(it.id, {
                                      entryType: it.entryType === 'expense' ? 'income' : 'expense'
                                    })
                                  }
                                  title="ចុចប្ដូររវាង ចំណូល / ចំណាយ"
                                >
                                  <span>{it.entryType === 'expense' ? '💸' : '💵'}</span>
                                  <span>{it.entryType === 'expense' ? 'ចំណាយ' : 'ចំណូល'}</span>
                                </button>
                              )}

                              {supportQr && (
                                <button
                                  type="button"
                                  className={`oa-donor-card-ch-pill ${
                                    it.channel === 'qr' ? 'oa-is-qr' : ''
                                  }`}
                                  onClick={() =>
                                    updatePreviewDonor(it.id, {
                                      channel: it.channel === 'qr' ? 'cash' : 'qr'
                                    })
                                  }
                                  title="ចុចប្ដូររវាង សាច់ប្រាក់ / QR"
                                >
                                  {it.channel === 'qr' ? '📱 QR' : '💵 ប្រាក់'}
                                </button>
                              )}

                              <RoyalPopoverSelect
                                variant="modal"
                                tone="royal"
                                columns={1}
                                menuWidth={185}
                                className="oa-donor-card-family-select"
                                value=""
                                triggerLabel="+ គ្រួសារ"
                                triggerTitle="បន្ថែម និងភរិយា / និងស្វាមី / ព្រមទាំងបុត្រ / និងកូនចៅ"
                                sectionLabel="បន្ថែមពាក្យគ្រួសារ"
                                options={FAMILY_SUFFIX_CHIPS.map((sfx) => ({
                                  value: sfx,
                                  icon: '+',
                                  label: sfx
                                }))}
                                onChange={(sfx) => {
                                  if (sfx) appendSuffixToPreviewDonor(it, sfx);
                                }}
                              />

                              {!supportTypeToggle && (
                                <input
                                  type="text"
                                  className="oa-donor-card-note-input"
                                  value={it.note || ''}
                                  placeholder="សម្គាល់..."
                                  onChange={(e) =>
                                    updatePreviewDonor(it.id, { note: e.target.value })
                                  }
                                />
                              )}

                              <div className="oa-qc-money-combo">
                                {otherHasValue && (
                                  <button
                                    type="button"
                                    className="oa-qc-other-cur-chip"
                                    onClick={() =>
                                      handleSwitchCardCurrency(it, isUsd ? 'riel' : 'usd')
                                    }
                                    title="ចុចដើម្បីមើល/កែរូបិយប័ណ្ណម្ខាងទៀត"
                                  >
                                    {isUsd
                                      ? `+${Number(it.riel).toLocaleString('en-US')}៛`
                                      : `+$${Number(it.usd).toLocaleString('en-US')}`}
                                  </button>
                                )}

                                <div className="oa-qc-money-input-wrap">
                                  <InlineCommaInput
                                    allowDecimal={isUsd}
                                    value={
                                      isUsd
                                        ? it.usd
                                          ? String(it.usd)
                                          : ''
                                        : it.riel
                                          ? String(it.riel)
                                          : ''
                                    }
                                    placeholder="0"
                                    onChangeRaw={(raw) =>
                                      updatePreviewDonor(
                                        it.id,
                                        isUsd
                                          ? { usd: parseLiveCommaNumber(raw, true) }
                                          : { riel: parseLiveCommaNumber(raw, false) }
                                      )
                                    }
                                  />
                                </div>

                                <div className="oa-qc-cur-switch" role="group" aria-label="ប្ដូររូបិយប័ណ្ណ">
                                  <button
                                    type="button"
                                    className={`oa-qc-cur-btn ${!isUsd ? 'oa-is-on' : ''}`}
                                    onClick={() => handleSwitchCardCurrency(it, 'riel')}
                                    title="ប្រាក់រៀល (៛)"
                                  >
                                    ៛
                                  </button>
                                  <button
                                    type="button"
                                    className={`oa-qc-cur-btn ${isUsd ? 'oa-is-on' : ''}`}
                                    onClick={() => handleSwitchCardCurrency(it, 'usd')}
                                    title="ប្រាក់ដុល្លារ ($)"
                                  >
                                    $
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="oa-qc-card-del-col">
                            <button
                              type="button"
                              className="oa-qc-preview-send"
                              disabled={
                                isAiBusy ||
                                (!resolvedFull.trim() &&
                                  !(Number(it.riel) > 0) &&
                                  !(Number(it.usd) > 0))
                              }
                              onClick={() => handleCommitSingleBulkCard(it)}
                              title="បញ្ចូល ១ នាក់នេះទៅក្នុងបញ្ជីភ្លាម"
                              aria-label="បញ្ចូល ១ នាក់នេះទៅក្នុងបញ្ជី"
                            >
                              <SendHorizontal size={14} strokeWidth={2.4} />
                            </button>
                            <button
                              type="button"
                              className="oa-qc-preview-del"
                              onClick={() => removePreviewDonor(it.id)}
                              title="លុបជួរនេះចេញ"
                              aria-label="លុបជួរនេះចេញ"
                            >
                              <Trash2 size={14} strokeWidth={2.2} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                </>
                );
              })()}
            </div>

            <div className="oa-qc-footer">
              <span className="oa-donor-bulk-footer-hint">
                ងារកាត់ (ឧ.ស / ឧ.សិ...) នឹងសរសេរពេញស្វ័យប្រវត្តិ
              </span>
              <button
                type="button"
                className="oa-btn-primary oa-qc-submit-btn"
                disabled={previewDonors.length === 0 || isAiBusy}
                onClick={handleSubmitAllBulk}
              >
                ✓ បញ្ចូលទៅក្នុងបញ្ជី ({toKhmerDigits(previewDonors.length)} នាក់)
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Live Camera Modal for Scan Mode */}
      <ReceiptCameraModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onCaptureFile={(file) => processDonorReceiptFiles([file])}
        onFallbackNative={() => cameraInputRef.current?.click()}
      />

      {/* Fullscreen Photo Zoom Lightbox */}
      {zoomedTarget && (
        <div
          className="oa-qc-zoom-lightbox"
          onClick={() => setZoomedTarget(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="oa-qc-zoom-inner" onClick={(e) => e.stopPropagation()}>
            <div className="oa-qc-zoom-toolbar">
              {zoomedTarget.file && (
                <>
                  <button
                    type="button"
                    className="oa-qc-zoom-action"
                    disabled={isRotatingZoom || isAiBusy}
                    onClick={handleRotateZoomedReceipt}
                  >
                    {isRotatingZoom ? '⏳...' : '↻ បង្វិល 90°'}
                  </button>
                  <button
                    type="button"
                    className="oa-qc-zoom-action oa-is-rescan"
                    disabled={isRotatingZoom || isAiBusy}
                    onClick={handleRescanZoomedReceipt}
                  >
                    🔄 ស្កេនម្ដងទៀត
                  </button>
                </>
              )}
              <button
                type="button"
                className="oa-qc-zoom-close"
                onClick={() => setZoomedTarget(null)}
              >
                ✕ បិទ
              </button>
            </div>
            <img src={zoomedTarget.url} alt="រូបភាពបញ្ជី" className="oa-qc-zoom-img" />
          </div>
        </div>
      )}
    </div>,
    portalRoot
  );
}
