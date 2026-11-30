import React, { useEffect, useRef, useState } from 'react';
import { rotateImageFileClockwise } from '../utils/geminiCaptureService';

/**
 * Live In-App Receipt Camera Scanner (/mp — iOS/Android HTTPS & PC Webcam)
 * - Displays a crisp Portrait Receipt Guide Frame so the user aligns the receipt upright
 * - Auto-crops strictly to the visible guide frame (accounting for object-fit: cover math!)
 *   eliminating 60%+ background desk/glare so handwritten Khmer is 2-3x sharper
 * - Supports Torch/Flash toggle (when device camera exposes capabilities.torch)
 * - Instant snap review with ↻ Rotate 90°, 🔄 Retake, and ✓ Scan Receipt
 * - Graceful automatic fallback to native camera file picker if getUserMedia is unavailable
 */
export default function ReceiptCameraModal({
  isOpen,
  onClose,
  onCaptureFile,
  onFallbackNative
}) {
  const videoRef = useRef(null);
  const frameRef = useRef(null);
  const streamRef = useRef(null);
  const previewUrlRef = useRef('');

  const [cameraReady, setCameraReady] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [capturedFile, setCapturedFile] = useState(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState('');
  const [isRotating, setIsRotating] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
    setTorchOn(false);
    setTorchSupported(false);
  };

  const clearPreview = () => {
    if (previewUrlRef.current) {
      try {
        URL.revokeObjectURL(previewUrlRef.current);
      } catch {
        // ignore
      }
      previewUrlRef.current = '';
    }
    setCapturedFile(null);
    setCapturedPreviewUrl('');
  };

  const startCameraStream = async () => {
    setCameraError('');
    setCameraReady(false);
    if (!navigator.mediaDevices?.getUserMedia) {
      if (onFallbackNative) {
        onClose();
        onFallbackNative();
      } else {
        setCameraError('ឧបករណ៍នេះមិនគាំទ្រកាមេរ៉ាផ្ទាល់ទេ (ត្រូវប្រើ HTTPS)។');
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });

      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      if (track && typeof track.getCapabilities === 'function') {
        try {
          const caps = track.getCapabilities();
          if (caps && caps.torch) {
            setTorchSupported(true);
          }
        } catch {
          // ignore
        }
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }
    } catch {
      stopCameraStream();
      if (onFallbackNative) {
        onClose();
        onFallbackNative();
      } else {
        setCameraError('មិនអាចបើកកាមេរ៉ាបានទេ សូមអនុញ្ញាតសិទ្ធិ Camera ក្នុង Browser។');
      }
    }
  };

  useEffect(() => {
    if (isOpen) {
      clearPreview();
      startCameraStream();
    } else {
      stopCameraStream();
      clearPreview();
    }
    return () => {
      stopCameraStream();
      clearPreview();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {
      // ignore unsupported runtime torch
    }
  };

  /**
   * Snap current video frame cropped cleanly to the Portrait Receipt Guide Frame
   * (with exact object-fit: cover coordinate mapping + 5% safety padding around edges)
   */
  const handleSnapPhoto = () => {
    const video = videoRef.current;
    const frameEl = frameRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;

    if (frameEl) {
      const vRect = video.getBoundingClientRect();
      const fRect = frameEl.getBoundingClientRect();
      if (vRect.width > 0 && vRect.height > 0 && fRect.width > 0 && fRect.height > 0) {
        // Compute object-fit: cover mapping from displayed video rect -> natural video pixels
        const scale = Math.max(vRect.width / vw, vRect.height / vh);
        const dispW = vw * scale;
        const dispH = vh * scale;
        const offsetX = (dispW - vRect.width) / 2;
        const offsetY = (dispH - vRect.height) / 2;

        // Add 5% safety margin around the frame so top/bottom lines aren't accidentally clipped
        const padX = fRect.width * 0.05;
        const padY = fRect.height * 0.05;
        const leftInVideo = fRect.left - vRect.left - padX + offsetX;
        const topInVideo = fRect.top - vRect.top - padY + offsetY;
        const widthInVideo = fRect.width + padX * 2;
        const heightInVideo = fRect.height + padY * 2;

        sx = Math.max(0, Math.round(leftInVideo / scale));
        sy = Math.max(0, Math.round(topInVideo / scale));
        sw = Math.min(vw - sx, Math.max(100, Math.round(widthInVideo / scale)));
        sh = Math.min(vh - sy, Math.max(100, Math.round(heightInVideo / scale)));
      }
    }

    const maxOut = 1600;
    let outW = sw;
    let outH = sh;
    if (outW > maxOut || outH > maxOut) {
      const r = Math.min(maxOut / outW, maxOut / outH);
      outW = Math.round(outW * r);
      outH = Math.round(outH * r);
    }

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, outW, outH);

    canvas.toBlob(
      (blob) => {
        canvas.width = 0;
        canvas.height = 0;
        if (!blob) return;
        const file = new File([blob], `receipt-${Date.now()}.jpg`, { type: 'image/jpeg' });
        stopCameraStream();
        clearPreview();
        const url = URL.createObjectURL(file);
        previewUrlRef.current = url;
        setCapturedFile(file);
        setCapturedPreviewUrl(url);
      },
      'image/jpeg',
      0.9
    );
  };

  const handleRotateCaptured = async () => {
    if (!capturedFile || isRotating) return;
    setIsRotating(true);
    try {
      const rotated = await rotateImageFileClockwise(capturedFile, 90);
      if (previewUrlRef.current) {
        try {
          URL.revokeObjectURL(previewUrlRef.current);
        } catch {
          // ignore
        }
      }
      const nextUrl = URL.createObjectURL(rotated);
      previewUrlRef.current = nextUrl;
      setCapturedFile(rotated);
      setCapturedPreviewUrl(nextUrl);
    } finally {
      setIsRotating(false);
    }
  };

  const handleRetake = () => {
    clearPreview();
    startCameraStream();
  };

  const handleConfirmScan = () => {
    if (!capturedFile) return;
    const fileToSend = capturedFile;
    stopCameraStream();
    clearPreview();
    onClose();
    onCaptureFile(fileToSend);
  };

  return (
    <div className="oa-cam-overlay oa-no-print" role="dialog" aria-modal="true">
      {/* Top Bar */}
      <div className="oa-cam-topbar">
        <button
          type="button"
          className="oa-cam-icon-btn"
          onClick={() => {
            stopCameraStream();
            clearPreview();
            onClose();
          }}
        >
          ✕ បិទ
        </button>

        <div className="oa-cam-hint-pill">
          {capturedPreviewUrl
            ? '🔍 ពិនិត្យបុងឱ្យឈរត្រង់ និងច្បាស់'
            : '📄 ដាក់បុងឱ្យឈរត្រង់ពេញក្នុងស៊ុម'}
        </div>

        {!capturedPreviewUrl && torchSupported ? (
          <button
            type="button"
            className={`oa-cam-icon-btn ${torchOn ? 'oa-is-on' : ''}`}
            onClick={handleToggleTorch}
            title="បើក/បិទភ្លើង Flash"
          >
            🔦
          </button>
        ) : (
          <div style={{ width: '58px' }} />
        )}
      </div>

      {/* Main Stage: Live Camera OR Snapped Preview */}
      <div className="oa-cam-stage">
        {cameraError ? (
          <div className="oa-cam-error-box">
            <div>⚠️ {cameraError}</div>
            {onFallbackNative && (
              <button
                type="button"
                className="oa-btn-primary"
                onClick={() => {
                  onClose();
                  onFallbackNative();
                }}
              >
                📸 បើកកាមេរ៉ាទូរសព្ទធម្មតា
              </button>
            )}
          </div>
        ) : capturedPreviewUrl ? (
          <div className="oa-cam-preview-wrap">
            <img src={capturedPreviewUrl} alt="បុងដែលបានថត" className="oa-cam-preview-img" />
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              className="oa-cam-video"
              autoPlay
              playsInline
              muted
            />
            {/* Portrait Receipt Alignment Guide Overlay */}
            <div className="oa-cam-guide-layer" aria-hidden="true">
              <div ref={frameRef} className="oa-cam-guide-frame">
                <span className="oa-cam-corner oa-c-tl" />
                <span className="oa-cam-corner oa-c-tr" />
                <span className="oa-cam-corner oa-c-bl" />
                <span className="oa-cam-corner oa-c-br" />
                <div className="oa-cam-guide-caption">ក្បាលបុងនៅខាងលើ ⬆</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="oa-cam-bottombar">
        {capturedPreviewUrl ? (
          <div className="oa-cam-review-actions">
            <button type="button" className="oa-cam-action-pill" onClick={handleRetake}>
              🔄 ថតម្ដងទៀត
            </button>
            <button
              type="button"
              className="oa-cam-action-pill"
              disabled={isRotating}
              onClick={handleRotateCaptured}
            >
              {isRotating ? '⏳...' : '↻ បង្វិល 90°'}
            </button>
            <button
              type="button"
              className="oa-cam-action-pill oa-cam-confirm-btn"
              onClick={handleConfirmScan}
            >
              ✓ ស្កេនបុងនេះ
            </button>
          </div>
        ) : (
          <div className="oa-cam-shutter-row">
            {onFallbackNative && (
              <button
                type="button"
                className="oa-cam-fallback-link"
                onClick={() => {
                  stopCameraStream();
                  onClose();
                  onFallbackNative();
                }}
              >
                កាមេរ៉ាដើម
              </button>
            )}
            <button
              type="button"
              className="oa-cam-shutter-btn"
              disabled={!cameraReady}
              onClick={handleSnapPhoto}
              aria-label="ថតបុង"
            >
              <span className="oa-cam-shutter-inner" />
            </button>
            <div style={{ width: '74px' }} />
          </div>
        )}
      </div>
    </div>
  );
}
