import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

// Ephemeral fallback secret for local development if ADMIN_API_SECRET is not configured
const EPHEMERAL_RUNTIME_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const configured = (process.env.ADMIN_API_SECRET || '').trim();
  return configured || EPHEMERAL_RUNTIME_SECRET;
}

export function isAdminSecretConfigured(): boolean {
  return Boolean((process.env.ADMIN_API_SECRET || '').trim());
}

/**
 * Issues a short-lived HMAC-SHA256 admin/developer session token.
 */
export function issueAdminSessionToken(ttlSeconds: number = 43200): string {
  const exp = Math.floor(Date.now() / 1000) + Math.max(60, ttlSeconds);
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${exp}.${nonce}`;
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

/**
 * Verifies an HMAC-SHA256 admin/developer session token in constant time.
 */
export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.trim().split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isInteger(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  if (!nonce || !/^[a-f0-9]{16}$/i.test(nonce) || !/^[a-f0-9]{64}$/i.test(sig)) return false;

  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(`${expStr}.${nonce}`).digest('hex');
  const a = Buffer.from(sig.toLowerCase(), 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Verifies an incoming Express request carries either a valid x-admin-token
 * or the configured x-admin-secret.
 */
export function verifyAdminRequest(req: Request): boolean {
  const configuredSecret = (process.env.ADMIN_API_SECRET || '').trim();
  const tokenHeader = typeof req.headers['x-admin-token'] === 'string' ? req.headers['x-admin-token'] : undefined;
  const tokenQuery = typeof req.query.admin_token === 'string' ? req.query.admin_token : undefined;
  if (verifyAdminSessionToken(tokenHeader || tokenQuery)) {
    return true;
  }

  const secretHeader = typeof req.headers['x-admin-secret'] === 'string' ? req.headers['x-admin-secret'] : undefined;
  const secretQuery = typeof req.query.admin_secret === 'string' ? req.query.admin_secret : undefined;
  const providedSecret = secretHeader || secretQuery;

  if (configuredSecret && providedSecret) {
    const a = Buffer.from(providedSecret, 'utf8');
    const b = Buffer.from(configuredSecret, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  return false;
}

/**
 * Validates the admin passphrase during login.
 * If ADMIN_API_SECRET is set in env, strictly requires constant-time match with it.
 * Otherwise in local dev mode, accepts standard local dev passkeys ('god', 'developer_god')
 * and still issues a signed runtime session token.
 */
export function verifyAdminPasskey(passkey: string): boolean {
  if (typeof passkey !== 'string' || !passkey.trim()) return false;
  const candidate = passkey.trim();
  const configured = (process.env.ADMIN_API_SECRET || '').trim();

  if (configured) {
    const a = Buffer.from(candidate, 'utf8');
    const b = Buffer.from(configured, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  // Local development fallback (no env secret set)
  return candidate === 'god' || candidate === 'developer_god';
}

// ==========================================
// IN-MEMORY SLIDING WINDOW RATE LIMITER
// ==========================================
interface RateLimitBucket {
  timestamps: number[];
}

export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  keyPrefix: string;
  message?: string;
}) {
  const buckets = new Map<string, RateLimitBucket>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.socket.remoteAddress) || 'unknown';
    const key = `${options.keyPrefix}:${clientIp}`;

    // Periodic eviction to prevent unbounded memory growth
    if (buckets.size > 2000) {
      for (const [k, b] of buckets.entries()) {
        b.timestamps = b.timestamps.filter((ts) => now - ts < options.windowMs);
        if (b.timestamps.length === 0) buckets.delete(k);
      }
    }

    const bucket = buckets.get(key) || { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < options.windowMs);

    if (bucket.timestamps.length >= options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((options.windowMs - (now - bucket.timestamps[0])) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        ok: false,
        error:
          options.message ||
          `Превышен лимит запросов (${options.max} за ${Math.round(options.windowMs / 1000)} сек). Повторите через ${retryAfterSec} сек.`,
      });
    }

    bucket.timestamps.push(now);
    buckets.set(key, bucket);
    return next();
  };
}

// ==========================================
// LIGHTWEIGHT SERVER APM & ERROR RING BUFFER
// ==========================================
export interface TelemetryEventRecord {
  timestamp: string;
  category: 'api' | 'datasource' | 'client_error';
  route: string;
  source?: string;
  ok: boolean;
  statusCode?: number;
  latencyMs?: number;
  error?: string;
}

const MAX_TELEMETRY_RECORDS = 300;
const telemetryEvents: TelemetryEventRecord[] = [];

export function recordServerTelemetry(event: Omit<TelemetryEventRecord, 'timestamp'>): void {
  telemetryEvents.unshift({
    ...event,
    timestamp: new Date().toISOString(),
  });
  if (telemetryEvents.length > MAX_TELEMETRY_RECORDS) {
    telemetryEvents.length = MAX_TELEMETRY_RECORDS;
  }
}

export function getApmSnapshot() {
  const totalEvents = telemetryEvents.length;
  const failures = telemetryEvents.filter((e) => !e.ok);
  const latencies = telemetryEvents
    .map((e) => e.latencyMs)
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    .sort((a, b) => a - b);

  const avgLatencyMs =
    latencies.length > 0 ? Math.round(latencies.reduce((acc, v) => acc + v, 0) / latencies.length) : 0;
  const p95LatencyMs =
    latencies.length > 0 ? latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * 0.95))] : 0;

  const bySource: Record<string, { total: number; ok: number; failed: number; avgLatencyMs: number }> = {};
  for (const ev of telemetryEvents) {
    const key = ev.source || ev.route;
    if (!bySource[key]) {
      bySource[key] = { total: 0, ok: 0, failed: 0, avgLatencyMs: 0 };
    }
    bySource[key].total += 1;
    if (ev.ok) bySource[key].ok += 1;
    else bySource[key].failed += 1;
    if (typeof ev.latencyMs === 'number') {
      const prevSum = bySource[key].avgLatencyMs * (bySource[key].total - 1);
      bySource[key].avgLatencyMs = Math.round((prevSum + ev.latencyMs) / bySource[key].total);
    }
  }

  return {
    totalTrackedEvents: totalEvents,
    errorCount: failures.length,
    errorRatePct: totalEvents > 0 ? Number(((failures.length / totalEvents) * 100).toFixed(1)) : 0,
    avgLatencyMs,
    p95LatencyMs,
    bySource,
    recentErrors: failures.slice(0, 20),
  };
}
