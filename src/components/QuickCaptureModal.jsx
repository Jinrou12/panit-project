import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SendHorizontal, Trash2 } from 'lucide-react';
import {
  buildHistoricalPersonIndex,
  checkReceiptDuplicateStatus,
  enrichQuickCaptureItem,
  formatDescriptionWithPerson,
  parseQuickNoteText,
  recommendResponsiblePerson
} from '../utils/smartEntryParser';
import {
  getSavedGeminiApiKey,
  parseKhmerAudioWithGemini,
  parseReceiptImageWithGemini,
  rotateImageFileClockwise,
  saveGeminiApiKey
} from '../utils/geminiCaptureService';
import { getTodayDDMMYYYY } from '../utils/khmerCalendar';
import { InlineCommaInput, parseLiveCommaNumber } from './InlinePaperCell';
import ReceiptCameraModal from './ReceiptCameraModal';
import RoyalPopoverSelect from './RoyalPopoverSelect';
import Gemini2BasketStatusBar from './Gemini2BasketStatusBar';
import { toKhmerDigits } from '../utils/khmerUtils';

const CUSTOM_PERSON_VALUE = '__custom__';

/** Crisp SVG Circular Progress Ring displayed inside Panel 2 while Gemini AI scans audio/receipt */
function CircularScanProgress({ percent = 0, stage = '', mode = 'receipt', onCancel }) {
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
        {mode === 'audio' ? 'កំពុងស្ដាប់ និងបំប្លែងសំឡេងខ្មែរ (AI)' : 'កំពុងស្កេន និងអានវិក្កយបត្រ (AI)'}
      </div>
      <div className="oa-qc-scan-stage">{stage || 'កំពុងដំណើរការ...'}</div>

      <div className="oa-qc-scan-note">
        ប៊ូតុង 🎙️ សំឡេង និង 📸 ថតបុង ត្រូវបានបិទបណ្ដោះអាសន្នរហូតដល់ស្កេនរួចរាល់
      </div>

      {onCancel && (
        <button type="button" className="oa-qc-cancel-scan-btn" onClick={onCancel}>
          ✕ បោះបង់ការ Scan
        </button>
      )}
    </div>
  );
}

export default function QuickCaptureModal({
  isOpen,
  onClose,
  activeMonthKey,
  monthsData = {},
  existingEntries = [],
  defaultSyncEom = true,
  onCommitBatch
}) {
  const [rawText, setRawText] = useState('');
  const [previewItems, setPreviewItems] = useState([]);
  const [syncToEom, setSyncToEom] = useState(defaultSyncEom);
  // Mobile 2-tab switcher ('input' | 'preview'); PC displays 1 panel when empty, 2 panels when active
  const [mobilePanel, setMobilePanel] = useState('input');
  // Track which card IDs are currently in custom-person typing mode
  const [customPersonIds, setCustomPersonIds] = useState({});
  // Track per-card active currency ('riel' | 'usd') for the compact single money box + ៛/$ switch
  const [cardCurrencies, setCardCurrencies] = useState({});
  // Fullscreen receipt zoom preview target ({ itemId, url, file }) + live in-app camera scanner
  const [zoomedTarget, setZoomedTarget] = useState(null);
  const [isRotatingZoom, setIsRotatingZoom] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);

  // Gemini AI Key & live scan progress state
  const [apiKey, setApiKey] = useState(() => getSavedGeminiApiKey());
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [isAiBusy, setIsAiBusy] = useState(false);
  const [scanProgress, setScanProgress] = useState({ percent: 0, stage: '', mode: 'receipt' });
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Voice recording, AbortController, Camera/Gallery inputs & ObjectURL cleanup refs
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const speechRecRef = useRef(null);
  const timerRef = useRef(null);
  const abortCtrlRef = useRef(null);
  const textareaRef = useRef(null);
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

  // Learn real responsible-person frequency from all months in active year's ledger
  const historyIndex = useMemo(() => buildHistoricalPersonIndex(monthsData), [monthsData]);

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
    setStatusMsg('បានបោះបង់ការ Scan រួចហើយ។');
  };

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setStatusMsg('');
      setMobilePanel('input');
      setTimeout(() => {
        if (textareaRef.current) textareaRef.current.focus();
      }, 60);
    } else {
      stopAllRecording();
      if (abortCtrlRef.current) {
        abortCtrlRef.current.abort();
        abortCtrlRef.current = null;
      }
      setIsAiBusy(false);
      setZoomedTarget(null);
      setShowCameraModal(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    return () => {
      stopAllRecording();
      if (abortCtrlRef.current) {
        abortCtrlRef.current.abort();
        abortCtrlRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isOpen) return null;

  const enrichItems = (items) => (items || []).map((it) => enrichQuickCaptureItem(it, historyIndex));

  const handleTextChange = (nextText) => {
    setRawText(nextText);
    setErrorMsg('');
    const parsed = enrichItems(parseQuickNoteText(nextText));
    setPreviewItems(parsed);
    setCustomPersonIds({});
    setCardCurrencies({});
  };

  // Voice button: uses Gemini Audio if API Key is set, else Browser Web Speech (km-KH)
  const handleToggleVoice = async () => {
    if (isAiBusy) return;
    setErrorMsg('');
    setStatusMsg('');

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

    // Path A: High-accuracy Gemini Audio (~90-96% Khmer accuracy, works on iOS/Android/PC over HTTPS & Vercel proxy)
    if (canUseGeminiVoice) {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorMsg(
          'ត្រូវបើកតាមតំណ https:// ដើម្បីប្រើប៊ូតុងថតសំឡេងលើទូរសព្ទ (ឬចុចក្នុងប្រអប់វាយអក្សរ រួចចុចរូប 🎤 លើក្តារចុចទូរសព្ទក៏បាន)។'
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
          setScanProgress({
            percent: 6,
            stage: 'កំពុងរៀបចំឯកសារសំឡេង...',
            mode: 'audio'
          });
          setStatusMsg('');

          try {
            const res = await parseKhmerAudioWithGemini(blob, activeKey, {
              signal: ctrl.signal,
              onProgress: ({ percent, stage }) => {
                setScanProgress({ percent, stage, mode: 'audio' });
              }
            });
            if (res.transcript) {
              setRawText((prev) => (prev ? `${prev}\n${res.transcript}` : res.transcript));
            }
            const enriched = enrichItems(res.items);
            if (enriched.length > 0) {
              setPreviewItems((prev) => [...prev, ...enriched]);
              setStatusMsg(`✓ ស្ដាប់បាន ${toKhmerDigits(enriched.length)} ខ្ទង់ — សូមផ្ទៀងផ្ទាត់រួចចុចបញ្ចូល`);
              setMobilePanel('preview');
            } else {
              setErrorMsg('មិនរកឃើញខ្ទង់ចំណូល-ចំណាយក្នុងសំឡេងទេ សូមសាកនិយាយម្ដងទៀត។');
            }
          } catch (err) {
            if (err?.name !== 'AbortError') {
              setErrorMsg(err.message || 'មានបញ្ហាក្នុងការស្ដាប់សំឡេងដោយ Gemini');
            }
          } finally {
            abortCtrlRef.current = null;
            setIsAiBusy(false);
          }
        };

        recorder.start();
        setIsRecording(true);
        setRecordSeconds(0);
        timerRef.current = setInterval(() => {
          setRecordSeconds((s) => s + 1);
        }, 1000);
        setStatusMsg('🎙️ កំពុងថតសំឡេង (Gemini AI)... ចុចម្ដងទៀតពេលនិយាយចប់');
      } catch {
        setErrorMsg('មិនអាចបើកមីក្រូហ្វូនបានទេ សូមអនុញ្ញាតសិទ្ធិ Microphone ក្នុង Browser។');
      }
      return;
    }

    // Path B: Zero-key fallback via Browser Web Speech API (km-KH) -> Offline Smart Khmer Parser
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setShowKeyBox(true);
      setErrorMsg(
        'Browser នេះមិនគាំទ្រសំឡេងស្វ័យប្រវត្តិទេ — សូមដាក់ Gemini API Key ខាងលើ ដើម្បីប្រើ 🎙️ សំឡេងខ្មែរកម្រិតខ្ពស់ និង 📸 ថតបុង!'
      );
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
        setStatusMsg('🎙️ កំពុងស្ដាប់ភាសាខ្មែរ (Browser)... សូមនិយាយឱ្យច្បាស់');
      };

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        if (spoken.trim()) {
          const next = rawText.trim() ? `${rawText.trim()}\n${spoken.trim()}` : spoken.trim();
          handleTextChange(next);
          setStatusMsg(`✓ ស្ដាប់បាន៖ «${spoken.trim()}»`);
        }
      };

      recognition.onerror = (ev) => {
        if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
          setErrorMsg('មិនអាចស្ដាប់សំឡេងបានទេ សូមពិនិត្យសិទ្ធិមីក្រូហ្វូន ឬប្រើ Gemini API Key។');
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
        speechRecRef.current = null;
      };

      recognition.start();
    } catch {
      setIsRecording(false);
      setErrorMsg('មិនអាចចាប់ផ្ដើមស្ដាប់សំឡេងបានទេ។');
    }
  };

  const processReceiptFiles = async (files = [], { replaceItemId = '', skipAutoRotate = false } = {}) => {
    if (!files || files.length === 0 || isAiBusy) return;

    const activeKey = apiKey.trim();

    const ctrl = new AbortController();
    abortCtrlRef.current = ctrl;
    setErrorMsg('');
    setStatusMsg('');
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
          totalFiles > 1
            ? `សន្លឹក ${toKhmerDigits(i + 1)}/${toKhmerDigits(totalFiles)} — `
            : '';

        setScanProgress({
          percent: Math.max(4, Math.round((i / totalFiles) * 100)),
          stage: `${prefix}កំពុងបើក និងពង្រីកតារាងវិក្កយបត្រ...`,
          mode: 'receipt'
        });

        try {
          const res = await parseReceiptImageWithGemini(file, activeKey, {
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

          // If AI auto-rotated a sideways photo upright, use the upright photo for thumbnail & future rescan
          const finalFile = res.rotatedFile || file;
          const previewUrl = URL.createObjectURL(finalFile);
          objectUrlsRef.current.push(previewUrl);

          const enriched = enrichItems(res.items).map((item) => ({
            ...item,
            receiptPreviewUrl: previewUrl,
            receiptFile: finalFile
          }));
          if (enriched.length > 0) {
            totalExtracted += enriched.length;
            if (replaceItemId && i === 0) {
              setPreviewItems((prev) => {
                const idx = prev.findIndex((p) => p.id === replaceItemId);
                if (idx === -1) return [...prev, ...enriched];
                const next = [...prev];
                next.splice(idx, 1, ...enriched);
                return next;
              });
            } else {
              setPreviewItems((prev) => [...prev, ...enriched]);
            }
          } else {
            failedCount += 1;
          }
        } catch (err) {
          if (err?.name === 'AbortError') break;
          failedCount += 1;
          lastErrorMessage = err.message || 'មានបញ្ហាក្នុងការអានរូបភាពបុង';
          if (/api key|ai key/i.test(lastErrorMessage)) {
            setShowKeyBox(true);
          }
        }
      }

      if (!ctrl.signal.aborted) {
        if (totalExtracted > 0) {
          const sheetNote =
            totalFiles > 1 ? ` (ពី ${toKhmerDigits(totalFiles)} សន្លឹក)` : '';
          setStatusMsg(
            `✓ អានបុងបាន ${toKhmerDigits(totalExtracted)} ខ្ទង់${sheetNote} — សូមផ្ទៀងផ្ទាត់តួលេខរួចចុចបញ្ចូល`
          );
          if (failedCount > 0 && lastErrorMessage) {
            setErrorMsg(`មាន ${toKhmerDigits(failedCount)} សន្លឹកអានមិនជោគជ័យ៖ ${lastErrorMessage}`);
          }
          setMobilePanel('preview');
        } else {
          setErrorMsg(
            lastErrorMessage || 'មិនឃើញតួលេខទឹកប្រាក់ក្នុងរូបបុងទេ សូមសាកថតឱ្យច្បាស់ម្ដងទៀត។'
          );
        }
      }
    } finally {
      abortCtrlRef.current = null;
      setIsAiBusy(false);
    }
  };

  const handleReceiptFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    processReceiptFiles(files);
  };

  const handleOpenDirectCamera = () => {
    if (isAiBusy || isRecording) return;
    setErrorMsg('');
    setShowCameraModal(true);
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
      setPreviewItems((prev) =>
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
    processReceiptFiles([target.file], { replaceItemId: target.itemId, skipAutoRotate: true });
  };

  const updatePreviewItem = (id, patch) => {
    setPreviewItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const next = { ...it, ...patch };
        // If description or type changed and user hasn't manually chosen a person, refresh recommendation
        if (
          (patch.description !== undefined || patch.type !== undefined) &&
          (it.personAutoRecommended || !it.person)
        ) {
          const rec = recommendResponsiblePerson({
            description: next.description,
            type: next.type,
            historyIndex
          });
          next.person = rec.person;
          next.personAutoRecommended = rec.isRecommended;
        }
        return next;
      })
    );
  };

  const handlePersonSelectChange = (id, selectedVal) => {
    if (selectedVal === CUSTOM_PERSON_VALUE) {
      setCustomPersonIds((prev) => ({ ...prev, [id]: true }));
      updatePreviewItem(id, { person: '', personAutoRecommended: false });
      return;
    }
    setCustomPersonIds((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    updatePreviewItem(id, { person: selectedVal, personAutoRecommended: false });
  };

  const handleAddManualPreviewItem = () => {
    const newId = `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setPreviewItems((prev) => [
      ...prev,
      {
        id: newId,
        type: 'expense',
        description: '',
        person: '',
        personAutoRecommended: false,
        riel: 0,
        usd: 0,
        alreadyPaid: false,
        note: '',
        date: getTodayDDMMYYYY()
      }
    ]);
  };

  const removePreviewItem = (id) => {
    setPreviewItems((prev) => prev.filter((it) => it.id !== id));
    setCustomPersonIds((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    setCardCurrencies((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const getCardCurrency = (it) => {
    if (cardCurrencies[it.id]) return cardCurrencies[it.id];
    return Number(it.usd) > 0 && !(Number(it.riel) > 0) ? 'usd' : 'riel';
  };

  const handleSwitchCurrency = (it, targetCur) => {
    const currentCur = getCardCurrency(it);
    if (currentCur === targetCur) return;
    setCardCurrencies((prev) => ({ ...prev, [it.id]: targetCur }));

    const curRiel = Number(it.riel) || 0;
    const curUsd = Number(it.usd) || 0;

    // If only one currency has a value, transfer it cleanly to the newly chosen currency;
    // if BOTH currencies have values, preserve both and just toggle which one is being edited.
    if (targetCur === 'usd' && curUsd === 0 && curRiel > 0) {
      updatePreviewItem(it.id, { riel: 0, usd: curRiel });
    } else if (targetCur === 'riel' && curRiel === 0 && curUsd > 0) {
      updatePreviewItem(it.id, { riel: Math.round(curUsd), usd: 0 });
    }
  };

  const handleCommitSingleItem = (it) => {
    if (!it || isAiBusy) return;
    if (!it.description.trim() && !(Number(it.riel) > 0) && !(Number(it.usd) > 0)) return;
    const { receiptPreviewUrl: _dropUrl, receiptFile: _dropFile, ...rest } = it;
    const formattedItem = {
      ...rest,
      description: formatDescriptionWithPerson(rest.description, rest.person)
    };
    onCommitBatch([formattedItem], { syncToEom });

    const remainingCount = previewItems.filter((p) => p.id !== it.id).length;
    removePreviewItem(it.id);
    if (remainingCount === 0) {
      setRawText('');
    }
    setStatusMsg(`✓ បានបញ្ចូល «${formattedItem.description || 'ខ្ទង់ថ្មី'}» ចូលតារាងរួចហើយ!`);
  };

  const handleSubmitAll = () => {
    const valid = previewItems
      .filter((it) => it.description.trim() || Number(it.riel) > 0 || Number(it.usd) > 0)
      .map(({ receiptPreviewUrl: _dropUrl, receiptFile: _dropFile, ...rest }) => ({
        ...rest,
        description: formatDescriptionWithPerson(rest.description, rest.person)
      }));
    if (valid.length === 0) return;
    onCommitBatch(valid, { syncToEom });
    setRawText('');
    setPreviewItems([]);
    setCustomPersonIds({});
    setCardCurrencies({});
    revokeAllReceiptUrls();
    setStatusMsg('');
    setErrorMsg('');
    onClose();
  };

  const hasGeminiKey = Boolean(apiKey.trim());
  // Dynamic 1-Panel -> 2-Panel: hide right Verification panel when empty & idle!
  const showPreviewPane = previewItems.length > 0 || isAiBusy;

  const totalIncomeRiel = previewItems.reduce(
    (sum, it) => sum + (it.type === 'income' ? Number(it.riel) || 0 : 0),
    0
  );
  const totalExpenseRiel = previewItems.reduce(
    (sum, it) => sum + (it.type === 'expense' ? Number(it.riel) || 0 : 0),
    0
  );
  const totalIncomeUsd = previewItems.reduce(
    (sum, it) => sum + (it.type === 'income' ? Number(it.usd) || 0 : 0),
    0
  );
  const totalExpenseUsd = previewItems.reduce(
    (sum, it) => sum + (it.type === 'expense' ? Number(it.usd) || 0 : 0),
    0
  );

  return (
    <div
      className="oa-qc-backdrop oa-no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isAiBusy) onClose();
      }}
    >
      <div
        className={`oa-qc-modal ${showPreviewPane ? 'oa-qc-modal-split' : 'oa-qc-modal-single'}`}
        role="dialog"
        aria-modal="true"
      >
        <div className="oa-qc-header">
          <div>
            <h3 className="oa-qc-title">📇 ស្កេន — {activeMonthKey}</h3>
            <div className="oa-qc-subtitle">
              វាយកាត់ៗ • Paste ពី Telegram • 🎙️ និយាយខ្មែរ • 📸 ថតបុង
            </div>
          </div>
          <button
            type="button"
            className="oa-qc-close-btn"
            onClick={() => {
              if (isAiBusy) handleCancelAiScan();
              onClose();
            }}
            title="បិទ"
          >
            ✕
          </button>
        </div>

        {/* Mobile-only 2-Tab Switcher (only shown once data exists or AI is scanning) */}
        {showPreviewPane && (
          <div className="oa-qc-mobile-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mobilePanel === 'input'}
              className={`oa-qc-mobile-tab-btn ${mobilePanel === 'input' ? 'oa-is-active' : ''}`}
              onClick={() => setMobilePanel('input')}
            >
              📇 ស្កេន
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
                : `📋 ផ្ទៀងផ្ទាត់ (${toKhmerDigits(previewItems.length)})`}
            </button>
          </div>
        )}

        {/* Dynamic Workspace: 1-Panel when empty & idle -> 2-Panel when data exists or AI scanning */}
        <div
          className={`oa-qc-split-body ${
            showPreviewPane ? `oa-qc-is-dual oa-qc-mobile-show-${mobilePanel}` : 'oa-qc-is-single'
          }`}
        >
          {/* PANEL 1 (LEFT): បញ្ចូលរហ័ស */}
          <section className="oa-qc-pane oa-qc-pane-input">
            {showPreviewPane && (
              <div className="oa-qc-pane-head">
                <span className="oa-qc-pane-title">📇 ស្កេន — {activeMonthKey}</span>
                {(rawText.trim() || previewItems.length > 0) && !isAiBusy && (
                  <button
                    type="button"
                    className="oa-qc-clear-btn"
                    onClick={() => {
                      setRawText('');
                      setPreviewItems([]);
                      setCustomPersonIds({});
                      setCardCurrencies({});
                      revokeAllReceiptUrls();
                      setStatusMsg('');
                      setErrorMsg('');
                    }}
                  >
                    សម្អាត
                  </button>
                )}
              </div>
            )}

            <div className="oa-qc-pane-scroll">
              {/* Action Strip: Voice + Direct Camera Snap + Multi-Receipt Gallery + AI Key */}
              <div className="oa-qc-action-strip">
                <button
                  type="button"
                  disabled={isAiBusy}
                  className={`oa-qc-media-btn ${isRecording ? 'oa-is-recording' : ''} ${
                    isAiBusy ? 'oa-is-locked-busy' : ''
                  }`}
                  onClick={handleToggleVoice}
                  title={isAiBusy ? 'សូមរង់ចាំ AI Scan ចប់សិន' : 'ថតសំឡេងនិយាយខ្មែរ'}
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
                  onClick={handleOpenDirectCamera}
                  title={isAiBusy ? 'សូមរង់ចាំ AI Scan ចប់សិន' : 'បើកកាមេរ៉ាមានស៊ុមតម្រង់ថតបុងភ្លាមៗ'}
                >
                  {isAiBusy ? '🔒 ថតភ្លាមៗ' : '📸 ថតភ្លាមៗ'}
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  style={{ display: 'none' }}
                  onChange={handleReceiptFilesSelected}
                />

                <button
                  type="button"
                  disabled={isAiBusy || isRecording}
                  className={`oa-qc-media-btn oa-qc-gallery-btn ${isAiBusy ? 'oa-is-locked-busy' : ''}`}
                  onClick={() => galleryInputRef.current?.click()}
                  title={isAiBusy ? 'សូមរង់ចាំ AI Scan ចប់សិន' : 'ជ្រើសរើសរូបបុងពីម៉ាស៊ីន (ម្ដងបានច្រើនសន្លឹក)'}
                >
                  {isAiBusy ? '🔒 រើសបុង' : '🖼️ រើសបុង'}
                </button>
                <input
                  ref={galleryInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleReceiptFilesSelected}
                />

                <button
                  type="button"
                  disabled={isAiBusy}
                  className={`oa-qc-key-toggle ${hasGeminiKey ? 'oa-has-key' : ''}`}
                  onClick={() => setShowKeyBox((v) => !v)}
                  title="កំណត់ Gemini API Key សម្រាប់ស្ដាប់ខ្មែរកម្រិតខ្ពស់ និងថតអានបុង"
                >
                  ⚙️ {hasGeminiKey ? 'AI ✓' : 'AI Key'}
                </button>
              </div>

              {showKeyBox && (
                <div className="oa-qc-key-drawer">
                  <div className="oa-qc-key-hint">
                    ដាក់ <strong>Gemini API Key</strong> (ឥតគិតថ្លៃពី Google AI Studio) ដើម្បីបើក{' '}
                    <strong>🎙️ ស្ដាប់ខ្មែរ ~៩៥%</strong> និង <strong>📸 ថតអានបុង</strong> (រក្សាទុកតែលើម៉ាស៊ីនបងប៉ុណ្ណោះ)៖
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

              {/* Spacious Quick-Note Textarea */}
              <div className="oa-qc-input-wrap">
                <textarea
                  ref={textareaRef}
                  rows={showPreviewPane ? 6 : 5}
                  disabled={isAiBusy}
                  className="oa-qc-textarea"
                  placeholder={
                    'វាយកាត់ៗ ១ ជួរ = ១ ខ្ទង់ ឬខណ្ឌដោយក្បៀស , (ឬ Paste ពី Telegram ទាំងដុំ)៖\nសព ឧស មុយ គ្រូវ៉ាន\nខ្សាច់២ឡាន អស់១០០៨៣៤៩ តាថុន'
                  }
                  value={rawText}
                  onChange={(e) => handleTextChange(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleSubmitAll();
                    }
                  }}
                />
              </div>

              {statusMsg && <div className="oa-qc-status-msg">{statusMsg}</div>}
              {errorMsg && <div className="oa-qc-error-msg">⚠️ {errorMsg}</div>}
            </div>

            {/* Mobile shortcut bar at bottom of Input tab to jump to Verification tab */}
            {showPreviewPane && (
              <div className="oa-qc-mobile-next-bar">
                <button
                  type="button"
                  className="oa-btn-primary oa-qc-submit-btn"
                  onClick={() => setMobilePanel('preview')}
                >
                  {isAiBusy
                    ? `⏳ មើលដំណើរការ AI Scan (${scanProgress.percent}%) →`
                    : `📋 ផ្ទៀងផ្ទាត់មុនបញ្ចូល (${toKhmerDigits(previewItems.length)} ខ្ទង់) →`}
                </button>
              </div>
            )}
          </section>

          {/* PANEL 2 (RIGHT): ផ្ទៀងផ្ទាត់មុនបញ្ចូលតារាង (Only visible when data exists OR AI scanning) */}
          {showPreviewPane && (
            <section className="oa-qc-pane oa-qc-pane-preview">
              <div className="oa-qc-pane-head">
                <div className="oa-qc-pane-head-left">
                  <span className="oa-qc-pane-title">
                    📋 ផ្ទៀងផ្ទាត់មុនបញ្ចូលតារាង ({toKhmerDigits(previewItems.length)} ខ្ទង់)
                  </span>
                  {!isAiBusy && (
                    <button
                      type="button"
                      className="oa-qc-add-one-btn"
                      onClick={handleAddManualPreviewItem}
                      title="បន្ថែម ១ ខ្ទង់ថ្មីដោយផ្ទាល់"
                    >
                      + បន្ថែម ១ ខ្ទង់
                    </button>
                  )}
                </div>

                {previewItems.length > 0 && (
                  <div className="oa-qc-summary-pills">
                    {(totalIncomeRiel > 0 || totalIncomeUsd > 0) && (
                      <span className="oa-qc-sum-pill oa-is-income">
                        +{totalIncomeRiel > 0 ? `${totalIncomeRiel.toLocaleString('en-US')}៛` : ''}
                        {totalIncomeRiel > 0 && totalIncomeUsd > 0 ? ' / ' : ''}
                        {totalIncomeUsd > 0 ? `$${totalIncomeUsd.toLocaleString('en-US')}` : ''}
                      </span>
                    )}
                    {(totalExpenseRiel > 0 || totalExpenseUsd > 0) && (
                      <span className="oa-qc-sum-pill oa-is-expense">
                        −{totalExpenseRiel > 0 ? `${totalExpenseRiel.toLocaleString('en-US')}៛` : ''}
                        {totalExpenseRiel > 0 && totalExpenseUsd > 0 ? ' / ' : ''}
                        {totalExpenseUsd > 0 ? `$${totalExpenseUsd.toLocaleString('en-US')}` : ''}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="oa-qc-preview-body-wrap">
                {isAiBusy && (
                  <CircularScanProgress
                    percent={scanProgress.percent}
                    stage={scanProgress.stage}
                    mode={scanProgress.mode}
                    onCancel={handleCancelAiScan}
                  />
                )}

                {!isAiBusy && (() => {
                  const receiptDupMap = new Map();
                  const seenBatch = [];
                  let exactDupCount = 0;

                  previewItems.forEach((it) => {
                    const dupInfo = checkReceiptDuplicateStatus(it, existingEntries, seenBatch);
                    if (dupInfo) {
                      receiptDupMap.set(it.id, dupInfo);
                      exactDupCount += 1;
                    }
                    seenBatch.push(it);
                  });

                  return (
                  <>
                    {exactDupCount > 0 && (
                      <div className="oa-dup-scan-banner oa-dup-is-exact" role="alert">
                        <div className="oa-dup-scan-banner-text">
                          <strong>
                            🔴 រកឃើញបុងជាន់ឈ្មោះ & ទឹកប្រាក់ដូចគ្នា {toKhmerDigits(exactDupCount)} ខ្ទង់!
                          </strong>
                          <span>សូមពិនិត្យប្រអប់ពណ៌ក្រហមខាងក្រោម ដើម្បីកុំឱ្យកត់ត្រាបុងស្ទួន។</span>
                        </div>
                        <button
                          type="button"
                          className="oa-dup-remove-all-btn"
                          onClick={() =>
                            setPreviewItems((prev) => prev.filter((x) => !receiptDupMap.has(x.id)))
                          }
                        >
                          🗑️ លុបជួរជាន់គ្នា ({toKhmerDigits(exactDupCount)})
                        </button>
                      </div>
                    )}

                    <div className="oa-qc-preview-list">
                      {previewItems.map((it, idx) => {
                        const dupInfo = receiptDupMap.get(it.id) || null;
                        const isDup = Boolean(dupInfo);
                        const isKnownInDropdown =
                          !it.person || historyIndex.allPersons.includes(it.person);
                        const showCustomInput =
                          Boolean(customPersonIds[it.id]) || (Boolean(it.person) && !isKnownInDropdown);

                        return (
                          <div
                            key={it.id}
                            className={`oa-qc-preview-card ${isDup ? 'oa-qc-card-dup' : ''}`}
                          >
                            {dupInfo && (
                              <div className="oa-dup-card-badge oa-is-exact">
                                {dupInfo.source === 'existing'
                                  ? '🔴 ជាន់បរិយាយ & ទឹកប្រាក់ដូចបុងដែលមានរួចហើយក្នុងខែនេះ'
                                  : `🔴 ជាន់គ្នាក្នុងការស្កេននេះ — ដូចជួរទី ${toKhmerDigits(dupInfo.rowNumber)} ខាងលើ`}
                              </div>
                            )}
                            <div className="oa-qc-card-main">
                            {/* Left Full-Height Column: Large Receipt Thumbnail (or Item Index) */}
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
                                  title="ចុចដើម្បីពង្រីកមើល បង្វិល 90° ឬស្កេនបុងនេះម្ដងទៀត"
                                >
                                  <img
                                    src={it.receiptPreviewUrl}
                                    alt="បុង"
                                    onError={(e) => {
                                      if (it.receiptFile) {
                                        const freshUrl = URL.createObjectURL(it.receiptFile);
                                        objectUrlsRef.current.push(freshUrl);
                                        e.currentTarget.src = freshUrl;
                                      }
                                    }}
                                  />
                                </button>
                              ) : (
                                <span className="oa-qc-preview-idx">{toKhmerDigits(idx + 1)}</span>
                              )}
                            </div>

                            {/* Center 2-Row Content Column */}
                            <div className="oa-qc-card-right">
                              {/* Row 1: Full-Width Description Input */}
                              <div className="oa-qc-preview-top">
                                <input
                                  type="text"
                                  className="oa-qc-preview-desc"
                                  value={it.description}
                                  placeholder="ឈ្មោះទំនិញ / បរិយាយ..."
                                  onChange={(e) =>
                                    updatePreviewItem(it.id, { description: e.target.value })
                                  }
                                />
                              </div>

                              {/* Row 2: [📤 ចំណាយ] + [👤 អ្នកទទួលបន្ទុក ▾] + [ប្រអប់លេខលុយ 30,000] + [៛ | $] */}
                              {(() => {
                                const activeCur = getCardCurrency(it);
                                const isUsd = activeCur === 'usd';
                                const otherHasValue = isUsd
                                  ? Number(it.riel) > 0
                                  : Number(it.usd) > 0;
                                return (
                                  <div className="oa-qc-compact-meta-row">
                                    <button
                                      type="button"
                                      className={`oa-qc-type-pill ${it.type === 'income' ? 'oa-is-income' : 'oa-is-expense'}`}
                                      onClick={() =>
                                        updatePreviewItem(it.id, {
                                          type: it.type === 'income' ? 'expense' : 'income'
                                        })
                                      }
                                      title="ចុចដើម្បីប្ដូររវាង ចំណូល / ចំណាយ"
                                    >
                                      <span
                                        key={it.type}
                                        className={`oa-qc-type-icon ${
                                          it.type === 'income' ? 'oa-anim-income' : 'oa-anim-expense'
                                        }`}
                                      >
                                        {it.type === 'income' ? '💵' : '💸'}
                                      </span>
                                      <span key={`lbl-${it.type}`} className="oa-qc-type-label">
                                        {it.type === 'income' ? 'ចំណូល' : 'ចំណាយ'}
                                      </span>
                                    </button>

                                    <div className="oa-qc-person-box">
                                      {showCustomInput ? (
                                        <div className="oa-qc-person-custom-wrap">
                                          <input
                                            type="text"
                                            className="oa-qc-person-custom-input"
                                            placeholder="វាយឈ្មោះ..."
                                            value={it.person || ''}
                                            autoFocus
                                            onChange={(e) =>
                                              updatePreviewItem(it.id, {
                                                person: e.target.value,
                                                personAutoRecommended: false
                                              })
                                            }
                                          />
                                          <button
                                            type="button"
                                            className="oa-qc-person-back-btn"
                                            onClick={() => handlePersonSelectChange(it.id, '')}
                                            title="ត្រឡប់ទៅបញ្ជីឈ្មោះ"
                                          >
                                            ▾
                                          </button>
                                        </div>
                                      ) : (
                                        <RoyalPopoverSelect
                                          variant="modal"
                                          tone={it.person ? 'royal' : 'amber'}
                                          columns={1}
                                          menuWidth={244}
                                          className={it.person ? 'oa-qc-has-person' : ''}
                                          value={it.person || ''}
                                          triggerIcon="👤"
                                          triggerLabel={it.person ? `(${it.person})` : 'គ្មាន'}
                                          triggerTitle="អ្នកទទួលបន្ទុក (អាចដូរបាន)"
                                          sectionLabel="ជ្រើសអ្នកទទួលបន្ទុក"
                                          options={[
                                            {
                                              value: '',
                                              icon: '—',
                                              label: 'គ្មាន'
                                            },
                                            ...historyIndex.allPersons.map((pName) => ({
                                              value: pName,
                                              icon: '👤',
                                              label: pName,
                                              hasData: true
                                            }))
                                          ]}
                                          footerAction={{
                                            icon: '✏️',
                                            label: 'វាយឈ្មោះផ្សេង...',
                                            onClick: () =>
                                              handlePersonSelectChange(it.id, CUSTOM_PERSON_VALUE)
                                          }}
                                          onChange={(nextPerson) =>
                                            handlePersonSelectChange(it.id, nextPerson)
                                          }
                                        />
                                      )}

                                      {it.person && it.personAutoRecommended && (
                                        <span
                                          className="oa-qc-rec-badge"
                                          title="ណែនាំដោយស្វ័យប្រវត្តិផ្អែកតាមប្រវត្តិអ្នកទទួលបន្ទុកផ្នែកនេះច្រើនជាងគេ"
                                        >
                                          ✨
                                        </span>
                                      )}
                                    </div>

                                    <div className="oa-qc-money-combo">
                                      {otherHasValue && (
                                        <button
                                          type="button"
                                          className="oa-qc-other-cur-chip"
                                          onClick={() => handleSwitchCurrency(it, isUsd ? 'riel' : 'usd')}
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
                                            updatePreviewItem(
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
                                          onClick={() => handleSwitchCurrency(it, 'riel')}
                                          title="ប្រាក់រៀល (៛)"
                                        >
                                          ៛
                                        </button>
                                        <button
                                          type="button"
                                          className={`oa-qc-cur-btn ${isUsd ? 'oa-is-on' : ''}`}
                                          onClick={() => handleSwitchCurrency(it, 'usd')}
                                          title="ប្រាក់ដុល្លារ ($)"
                                        >
                                          $
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>

                            {/* Right 2-Button Action Column: Top = Commit Single Item [➢] | Bottom = Delete [🗑️] */}
                            <div className="oa-qc-card-del-col">
                              <button
                                type="button"
                                className="oa-qc-preview-send"
                                disabled={
                                  isAiBusy ||
                                  (!it.description.trim() &&
                                    !(Number(it.riel) > 0) &&
                                    !(Number(it.usd) > 0))
                                }
                                onClick={() => handleCommitSingleItem(it)}
                                title="បញ្ចូល ១ ខ្ទង់នេះទៅក្នុងតារាងភ្លាម"
                                aria-label="បញ្ចូល ១ ខ្ទង់នេះទៅក្នុងតារាង"
                              >
                                <SendHorizontal size={14} strokeWidth={2.4} />
                              </button>
                              <button
                                type="button"
                                className="oa-qc-preview-del"
                                onClick={() => removePreviewItem(it.id)}
                                title="លុបខ្ទង់នេះចេញ"
                                aria-label="លុបខ្ទង់នេះចេញ"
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
                <label className="oa-qc-sync-check">
                  <input
                    type="checkbox"
                    checked={syncToEom}
                    onChange={(e) => setSyncToEom(e.target.checked)}
                  />
                  <span>បញ្ជូនចំណាយចូល «ដំណាច់ខែ» ស្វ័យប្រវត្តិផង</span>
                </label>

                <button
                  type="button"
                  className="oa-btn-primary oa-qc-submit-btn"
                  disabled={previewItems.length === 0 || isAiBusy}
                  onClick={handleSubmitAll}
                >
                  ✓ បញ្ចូលទៅក្នុងតារាង ({toKhmerDigits(previewItems.length)} ខ្ទង់)
                </button>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Live In-App Receipt Camera Modal with Portrait Frame Guide + Auto-Crop */}
      <ReceiptCameraModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onCaptureFile={(file) => processReceiptFiles([file])}
        onFallbackNative={() => cameraInputRef.current?.click()}
      />

      {/* Fullscreen Receipt Zoom Lightbox with ↻ Rotate 90° and 🔄 Rescan */}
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
                    title="បង្វិលរូបបុង 90° តាមទ្រនិចនាឡិកា"
                  >
                    {isRotatingZoom ? '⏳...' : '↻ បង្វិល 90°'}
                  </button>
                  <button
                    type="button"
                    className="oa-qc-zoom-action oa-is-rescan"
                    disabled={isRotatingZoom || isAiBusy}
                    onClick={handleRescanZoomedReceipt}
                    title="ឱ្យ AI ស្កេនអានរូបបុងនេះឡើងវិញ"
                  >
                    🔄 ស្កេនម្ដងទៀត
                  </button>
                </>
              )}
              <button
                type="button"
                className="oa-qc-zoom-close"
                onClick={() => setZoomedTarget(null)}
                title="បិទរូបបុង"
              >
                ✕ បិទ
              </button>
            </div>
            <img src={zoomedTarget.url} alt="រូបភាពវិក្កយបត្រ" className="oa-qc-zoom-img" />
          </div>
        </div>
      )}
    </div>
  );
}
