import crypto from 'crypto';
import { describe, expect, it } from 'vitest';
import {
  isValidTelegramBotToken,
  safeSecretEquals,
  validateAuditLogPayload,
  validateTrialRegistryPayload,
  validateTelegramSendPayload,
  validateTelegramEditPayload,
  validateDataSourceTestPayload,
  validateAiAnalyzeMatchPayload,
  validateAiSynthesizeStrategyPayload,
  verifyTelegramWebAppInitData,
} from '../server/validation';
import {
  issueAdminSessionToken,
  verifyAdminSessionToken,
  verifyAdminPasskey,
  recordServerTelemetry,
  getApmSnapshot,
} from '../server/security';

const SAMPLE_BOT_TOKEN = '123456789:ABCdefGHIjklMNOpqrsTUVwxyz0123456789';

function buildSignedInitData(
  params: Record<string, string>,
  botToken: string
): string {
  const entries = Object.entries(params).sort(([a], [b]) => a.localeCompare(b));
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join('\n');
  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const hash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  const sp = new URLSearchParams(params);
  sp.set('hash', hash);
  return sp.toString();
}

describe('server/validation', () => {
  it('validates Telegram Bot Token format and blocks path/URL injection', () => {
    expect(isValidTelegramBotToken(SAMPLE_BOT_TOKEN)).toBe(true);
    expect(isValidTelegramBotToken('123456789:ABCdefGHIjklMNOpqrsTUV/getUpdates?x=1')).toBe(false);
    expect(isValidTelegramBotToken('../etc/passwd')).toBe(false);
    expect(isValidTelegramBotToken('')).toBe(false);
  });

  it('compares secrets safely using constant-time equality', () => {
    expect(safeSecretEquals('my-secret-123', 'my-secret-123')).toBe(true);
    expect(safeSecretEquals('my-secret-124', 'my-secret-123')).toBe(false);
    expect(safeSecretEquals(undefined, 'my-secret-123')).toBe(false);
    expect(safeSecretEquals(undefined, undefined)).toBe(true);
  });

  it('validates strategy audit log payloads and rejects prototype keys', () => {
    expect(validateAuditLogPayload({ signalId: 'sig-1', outcome: 'WON' }).ok).toBe(true);
    expect(validateAuditLogPayload({}).ok).toBe(false);
    const malicious = JSON.parse('{"signalId":"sig-1","__proto__":{"polluted":true}}');
    expect(validateAuditLogPayload(malicious).ok).toBe(false);
  });

  it('validates trial registry payloads', () => {
    expect(validateTrialRegistryPayload({ deviceHash: 'dev_abc123', email: 'u@example.com' }).ok).toBe(true);
    expect(validateTrialRegistryPayload({ deviceHash: 'ab' }).ok).toBe(false);
    expect(validateTrialRegistryPayload({ deviceHash: 'bad hash with spaces!' }).ok).toBe(false);
  });

  it('validates Telegram send & edit payloads', () => {
    expect(validateTelegramSendPayload({ text: 'Goal alert', parse_mode: 'HTML' }).ok).toBe(true);
    expect(validateTelegramSendPayload({ text: '' }).ok).toBe(false);
    expect(validateTelegramSendPayload({ text: 'a'.repeat(4097) }).ok).toBe(false);
    expect(validateTelegramSendPayload({ text: 'ok', parse_mode: 'INVALID' }).ok).toBe(false);
    expect(validateTelegramSendPayload({ text: 'ok', bot_token: 'bad/token' }).ok).toBe(false);

    expect(validateTelegramEditPayload({ text: 'Updated', message_id: 42 }).ok).toBe(true);
    expect(validateTelegramEditPayload({ text: 'Updated', message_id: -5 }).ok).toBe(false);
  });

  it('validates data source test & AI request payloads', () => {
    expect(validateDataSourceTestPayload({ source: 'flashscore' }).ok).toBe(true);
    expect(validateDataSourceTestPayload({ source: 'unknown' }).ok).toBe(false);

    expect(
      validateAiAnalyzeMatchPayload({
        match: { homeTeam: 'Arsenal', awayTeam: 'Chelsea' },
        mode: 'pro',
      }).ok
    ).toBe(true);
    expect(validateAiAnalyzeMatchPayload({ match: {} }).ok).toBe(false);

    expect(validateAiSynthesizeStrategyPayload({ text: 'Goals after 70 min' }).ok).toBe(true);
    expect(validateAiSynthesizeStrategyPayload({}).ok).toBe(false);
    expect(validateAiSynthesizeStrategyPayload({ text: 'x'.repeat(8001) }).ok).toBe(false);
  });

  it('verifies valid Telegram Web App initData HMAC-SHA256 signatures and rejects tampered/expired payloads', () => {
    const nowSec = 1_760_000_000;
    const initData = buildSignedInitData(
      {
        auth_date: String(nowSec - 60),
        query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
        user: JSON.stringify({ id: 777001, first_name: 'Alex', username: 'alex_pro' }),
      },
      SAMPLE_BOT_TOKEN
    );

    const valid = verifyTelegramWebAppInitData(initData, SAMPLE_BOT_TOKEN, 3600, nowSec);
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.user?.id).toBe(777001);
      expect(valid.data.user?.username).toBe('alex_pro');
    }

    // Tampered user ID must fail
    const tampered = initData.replace('777001', '777002');
    expect(verifyTelegramWebAppInitData(tampered, SAMPLE_BOT_TOKEN, 3600, nowSec).ok).toBe(false);

    // Expired auth_date must fail
    expect(verifyTelegramWebAppInitData(initData, SAMPLE_BOT_TOKEN, 30, nowSec).ok).toBe(false);
  });

  it('issues and verifies HMAC-SHA256 admin session tokens and enforces ADMIN_API_SECRET', () => {
    const token = issueAdminSessionToken(300);
    expect(verifyAdminSessionToken(token)).toBe(true);
    expect(verifyAdminSessionToken(`${token}tamper`)).toBe(false);
    expect(verifyAdminSessionToken('invalid.token')).toBe(false);

    const prevSecret = process.env.ADMIN_API_SECRET;
    process.env.ADMIN_API_SECRET = 'ultra_secret_2026';
    try {
      expect(verifyAdminPasskey('ultra_secret_2026')).toBe(true);
      expect(verifyAdminPasskey('god')).toBe(false);
      expect(verifyAdminPasskey('my_god_bypass')).toBe(false);
    } finally {
      if (prevSecret === undefined) delete process.env.ADMIN_API_SECRET;
      else process.env.ADMIN_API_SECRET = prevSecret;
    }
  });

  it('records telemetry and computes APM latency and error snapshot', () => {
    recordServerTelemetry({ category: 'datasource', route: '/api/telemetry/feed', source: 'flashscore', ok: true, latencyMs: 120 });
    recordServerTelemetry({ category: 'datasource', route: '/api/telemetry/feed', source: 'flashscore', ok: false, latencyMs: 420, error: 'HTTP 502' });

    const apm = getApmSnapshot();
    expect(apm.totalTrackedEvents).toBeGreaterThanOrEqual(2);
    expect(apm.errorCount).toBeGreaterThanOrEqual(1);
    expect(apm.bySource.flashscore.failed).toBeGreaterThanOrEqual(1);
    expect(apm.p95LatencyMs).toBeGreaterThanOrEqual(120);
  });
});
