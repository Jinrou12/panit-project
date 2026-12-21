import { metric } from '@vercel/functions';
import { handleSchedule } from '@vercel/schedules';
import { pingSupabaseKeepAlive } from './_lib/store.js';

/**
 * Private Vercel Schedule Function: Supabase Auto Keep-Alive
 * Runs every 3 days at 03:00 Asia/Phnom_Penh (~80 bytes read-only query) so Supabase Free Plan
 * never auto-pauses after 7 days of inactivity, while consuming < 1 KB/month egress.
 */
export const POST = handleSchedule(async (metadata) => {
  const startedAt = performance.now();
  try {
    const result = await pingSupabaseKeepAlive();
    metric('keepalive.ping', 1, { outcome: result.skipped ? 'skipped' : 'success' });
    metric('keepalive.duration_ms', performance.now() - startedAt, {
      outcome: result.skipped ? 'skipped' : 'success'
    });
    console.log(
      `[keepalive] ${metadata.name} (${metadata.executionId}) -> mode=${result.mode} version=${result.version ?? 0}`
    );
  } catch (error) {
    metric('keepalive.ping', 1, { outcome: 'error' });
    metric('keepalive.duration_ms', performance.now() - startedAt, { outcome: 'error' });
    throw error;
  }
});
