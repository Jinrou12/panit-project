import React, { useEffect, useState } from 'react';
import {
  get2BasketSnapshot,
  getGeminiApiKeyPool,
  runFull2BasketHealthCheck,
  subscribeGeminiKeyHealth
} from '../utils/geminiCaptureService';
import { toKhmerDigits } from '../utils/khmerUtils';

const SERVER_HEALTH_CLIENT_TTL_MS = 2 * 60 * 1000;
let cachedServerHealth = null;
let cachedServerHealthAt = 0;
let inflightServerHealth = null;

async function fetchServerKeyHealth(force = false) {
  if (!force && cachedServerHealth && Date.now() - cachedServerHealthAt < SERVER_HEALTH_CLIENT_TTL_MS) {
    return cachedServerHealth;
  }
  if (!force && inflightServerHealth) {
    return inflightServerHealth;
  }
  const req = fetch(force ? '/api/key-health?force=1' : '/api/key-health')
    .then(async (res) => {
      if (!res.ok) return null;
      const data = await res.json();
      if (data && typeof data.totalKeys === 'number') {
        cachedServerHealth = data;
        cachedServerHealthAt = Date.now();
        return data;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      if (inflightServerHealth === req) {
        inflightServerHealth = null;
      }
    });
  if (!force) {
    inflightServerHealth = req;
  }
  return req;
}

/**
 * Compact 2-Basket Health Monitor Bar (ទម្រង់កន្ត្រក ២: 🟢 Healthy Pool 1 vs 🔒 Quarantined Pool 2)
 * Displays live Models & API Keys basket counts + 1-click Auto-Heal Health Check button (PC + Mobile).
 */
export default function Gemini2BasketStatusBar({ apiKeyInput = '' }) {
  const [, setTick] = useState(0);
  const [serverSnapshot, setServerSnapshot] = useState(() => cachedServerHealth);
  const [serverBusy, setServerBusy] = useState(false);

  useEffect(() => subscribeGeminiKeyHealth(() => setTick((t) => t + 1)), []);

  const localPool = getGeminiApiKeyPool(apiKeyInput);
  const localSnap = get2BasketSnapshot(localPool);
  const isServerOnly = localPool.length === 0;

  useEffect(() => {
    if (!isServerOnly) return undefined;
    let active = true;
    if (cachedServerHealth && Date.now() - cachedServerHealthAt < SERVER_HEALTH_CLIENT_TTL_MS) {
      setServerSnapshot(cachedServerHealth);
      return undefined;
    }
    setServerBusy(true);
    fetchServerKeyHealth(false)
      .then((data) => {
        if (active && data) {
          setServerSnapshot(data);
        }
      })
      .finally(() => {
        if (active) setServerBusy(false);
      });
    return () => {
      active = false;
    };
  }, [isServerOnly]);

  const snap = isServerOnly && serverSnapshot ? serverSnapshot : localSnap;
  const busy = isServerOnly ? serverBusy : localSnap.isChecking;

  const handleCheckHealth = async () => {
    if (busy) return;
    if (!isServerOnly) {
      await runFull2BasketHealthCheck(localPool);
      return;
    }
    setServerBusy(true);
    try {
      const data = await fetchServerKeyHealth(true);
      if (data) setServerSnapshot(data);
    } finally {
      setServerBusy(false);
    }
  };

  return (
    <div className="oa-2b-wrap">
      <div className="oa-2b-top-row">
        <div className="oa-2b-pills">
          <span className="oa-2b-pill oa-2b-healthy" title="កន្ត្រក ១ — API Keys កំពុងដំណើរការល្អ (Round-Robin)">
            {isServerOnly && !serverSnapshot && serverBusy
              ? '⏳ កំពុងពិនិត្យ Server Keys...'
              : `🟢 កន្ត្រក ១៖ ${toKhmerDigits(snap.healthyKeys?.length || 0)}/${toKhmerDigits(snap.totalKeys || 0)} Keys`}
          </span>
          {(snap.quarantinedKeys?.length || 0) > 0 && (
            <span className="oa-2b-pill oa-2b-quarantine" title="កន្ត្រក ២ — Keys កំពុងសម្រាក Auto-Heal ស្វ័យប្រវត្តិ">
              🔒 កន្ត្រក ២៖ {toKhmerDigits(snap.quarantinedKeys.length)} Keys
            </span>
          )}
          <span className="oa-2b-pill oa-2b-models" title="កន្ត្រក Model AI ដែលដំណើរការល្អ">
            🤖 {toKhmerDigits(snap.healthyModels?.length || 0)}/{toKhmerDigits(snap.totalModels || 0)} Models
          </span>
        </div>

        <button
          type="button"
          className="oa-2b-check-btn"
          disabled={busy}
          onClick={handleCheckHealth}
          title="ពិនិត្យសុខភាព Model និង API Key ទាំងអស់ រួចបែងចែកកន្ត្រក ១ / កន្ត្រក ២"
        >
          {busy ? '⏳ កំពុងពិនិត្យ...' : '🩺 ពិនិត្យកន្ត្រក ២'}
        </button>
      </div>

      {((snap.healthyKeys?.length || 0) > 0 || (snap.quarantinedKeys?.length || 0) > 0) && (
        <div className="oa-2b-key-chips">
          {(snap.healthyKeys || []).map((k) => (
            <span key={k.id || k.masked} className="oa-2b-chip oa-chip-ok">
              🟢 {k.masked}
              {k.latencyMs > 0 ? ` (${(k.latencyMs / 1000).toFixed(1)}s)` : ''}
            </span>
          ))}
          {(snap.quarantinedKeys || []).map((k) => (
            <span key={k.id || k.masked} className="oa-2b-chip oa-chip-lock">
              🔒 {k.masked}
              {k.statusCode ? ` [${k.statusCode}]` : ''}
              {k.retryInSeconds > 0 ? ` • Heal ${toKhmerDigits(k.retryInSeconds)}s` : ''}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
