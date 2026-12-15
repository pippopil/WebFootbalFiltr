import crypto from 'crypto';

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationFailure {
  ok: false;
  error: string;
}

export type ValidationOutcome<T> = ValidationResult<T> | ValidationFailure;

const TELEGRAM_BOT_TOKEN_RE = /^\d{5,15}:[A-Za-z0-9_-]{20,64}$/;
const VALID_PARSE_MODES = new Set(['HTML', 'Markdown', 'MarkdownV2']);
const VALID_DATASOURCES = new Set(['flashscore', 'fonbet', '1xbet']);
const VALID_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) return false;
  }
  return true;
}

export function isValidTelegramBotToken(token: unknown): token is string {
  return typeof token === 'string' && TELEGRAM_BOT_TOKEN_RE.test(token.trim());
}

export function safeSecretEquals(provided: string | undefined, expected: string | undefined): boolean {
  if (!expected) return true;
  if (!provided || typeof provided !== 'string') return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function validateAuditLogPayload(body: unknown): ValidationOutcome<Record<string, unknown> & { signalId: string }> {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Некорректный формат тела запроса (ожидается JSON-объект).' };
  }
  const signalId = typeof body.signalId === 'string' ? body.signalId.trim() : '';
  if (!signalId || signalId.length > 160) {
    return { ok: false, error: 'Поле signalId обязательно (1–160 символов).' };
  }
  if (Object.keys(body).length > 60) {
    return { ok: false, error: 'Слишком много полей в объекте аудит-лога.' };
  }
  return { ok: true, data: { ...body, signalId } };
}

export function validateTrialRegistryPayload(body: unknown): ValidationOutcome<{ deviceHash: string; email: string }> {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Некорректный формат тела запроса.' };
  }
  const deviceHash = typeof body.deviceHash === 'string' ? body.deviceHash.trim() : '';
  if (deviceHash.length < 4 || deviceHash.length > 128 || !/^[A-Za-z0-9_.:-]+$/.test(deviceHash)) {
    return { ok: false, error: 'Некорректный deviceHash (4–128 допустимых символов).' };
  }
  const rawEmail = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : 'anonymous';
  return { ok: true, data: { deviceHash, email: rawEmail || 'anonymous' } };
}

export interface ValidatedTelegramSendInput {
  text: string;
  parse_mode: string;
  disable_notification: boolean;
  chat_id?: string | number;
  bot_token?: string;
  match_id?: string;
  rule_id?: string;
  canonical_key?: string;
  force: boolean;
  dedup_mode: string;
  cooldown_seconds: number;
  reply_to_message_id?: number;
}

export function validateTelegramSendPayload(body: unknown): ValidationOutcome<ValidatedTelegramSendInput> {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Некорректный формат тела запроса.' };
  }
  const text = typeof body.text === 'string' ? body.text : '';
  if (!text.trim()) {
    return { ok: false, error: 'Текст сообщения не может быть пустым.' };
  }
  if (text.length > 4096) {
    return { ok: false, error: 'Длина сообщения превышает лимит Telegram (4096 символов).' };
  }

  const parseMode = typeof body.parse_mode === 'string' ? body.parse_mode : 'HTML';
  if (!VALID_PARSE_MODES.has(parseMode)) {
    return { ok: false, error: 'Недопустимый parse_mode (разрешены: HTML, Markdown, MarkdownV2).' };
  }

  let botToken: string | undefined;
  if (body.bot_token !== undefined && body.bot_token !== null && String(body.bot_token).trim() !== '') {
    const rawToken = String(body.bot_token).trim();
    if (!isValidTelegramBotToken(rawToken)) {
      return { ok: false, error: 'Некорректный формат Bot Token.' };
    }
    botToken = rawToken;
  }

  const rawCooldown = Number(body.cooldown_seconds ?? 600);
  const cooldownSeconds = Number.isFinite(rawCooldown)
    ? Math.max(0, Math.min(86400, Math.round(rawCooldown)))
    : 600;

  let replyToMessageId: number | undefined;
  if (body.reply_to_message_id !== undefined && body.reply_to_message_id !== null && body.reply_to_message_id !== '') {
    const parsedReply = Number(body.reply_to_message_id);
    if (!Number.isInteger(parsedReply) || parsedReply <= 0) {
      return { ok: false, error: 'Некорректный reply_to_message_id.' };
    }
    replyToMessageId = parsedReply;
  }

  return {
    ok: true,
    data: {
      text,
      parse_mode: parseMode,
      disable_notification: Boolean(body.disable_notification),
      chat_id:
        typeof body.chat_id === 'string' || typeof body.chat_id === 'number'
          ? body.chat_id
          : undefined,
      bot_token: botToken,
      match_id: typeof body.match_id === 'string' ? body.match_id.slice(0, 128) : undefined,
      rule_id: typeof body.rule_id === 'string' ? body.rule_id.slice(0, 128) : undefined,
      canonical_key: typeof body.canonical_key === 'string' ? body.canonical_key.slice(0, 200) : undefined,
      force: Boolean(body.force),
      dedup_mode: typeof body.dedup_mode === 'string' ? body.dedup_mode.slice(0, 64) : 'once-per-match',
      cooldown_seconds: cooldownSeconds,
      reply_to_message_id: replyToMessageId,
    },
  };
}

export interface ValidatedTelegramEditInput {
  text: string;
  parse_mode: string;
  chat_id?: string | number;
  bot_token?: string;
  message_id: number;
}

export function validateTelegramEditPayload(body: unknown): ValidationOutcome<ValidatedTelegramEditInput> {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Некорректный формат тела запроса.' };
  }
  const text = typeof body.text === 'string' ? body.text : '';
  if (!text.trim()) {
    return { ok: false, error: 'Текст сообщения не может быть пустым.' };
  }
  if (text.length > 4096) {
    return { ok: false, error: 'Длина сообщения превышает лимит Telegram (4096 символов).' };
  }
  const parseMode = typeof body.parse_mode === 'string' ? body.parse_mode : 'HTML';
  if (!VALID_PARSE_MODES.has(parseMode)) {
    return { ok: false, error: 'Недопустимый parse_mode.' };
  }
  const messageId = Number(body.message_id);
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return { ok: false, error: 'Отсутствует или некорректен message_id для редактирования сообщения.' };
  }
  let botToken: string | undefined;
  if (body.bot_token !== undefined && body.bot_token !== null && String(body.bot_token).trim() !== '') {
    const rawToken = String(body.bot_token).trim();
    if (!isValidTelegramBotToken(rawToken)) {
      return { ok: false, error: 'Некорректный формат Bot Token.' };
    }
    botToken = rawToken;
  }
  return {
    ok: true,
    data: {
      text,
      parse_mode: parseMode,
      chat_id:
        typeof body.chat_id === 'string' || typeof body.chat_id === 'number'
          ? body.chat_id
          : undefined,
      bot_token: botToken,
      message_id: messageId,
    },
  };
}

export function validateDataSourceTestPayload(body: unknown): ValidationOutcome<{ source: 'flashscore' | 'fonbet' | '1xbet' }> {
  if (!isPlainObject(body) || typeof body.source !== 'string' || !VALID_DATASOURCES.has(body.source)) {
    return { ok: false, error: 'Поддерживаются только источники: flashscore, fonbet, 1xbet' };
  }
  return { ok: true, data: { source: body.source as 'flashscore' | 'fonbet' | '1xbet' } };
}

export function validateAiAnalyzeMatchPayload(body: unknown): ValidationOutcome<{
  match: Record<string, any>;
  pressureAnalysis?: Record<string, any>;
  mode: 'eco' | 'pro';
  bypassCache: boolean;
}> {
  if (!isPlainObject(body) || !isPlainObject(body.match)) {
    return { ok: false, error: 'Данные матча не переданы.' };
  }
  const match = body.match as Record<string, any>;
  if (typeof match.homeTeam !== 'string' || !match.homeTeam.trim() || typeof match.awayTeam !== 'string' || !match.awayTeam.trim()) {
    return { ok: false, error: 'В объекте матча должны быть указаны homeTeam и awayTeam.' };
  }
  const mode = body.mode === 'pro' ? 'pro' : 'eco';
  return {
    ok: true,
    data: {
      match,
      pressureAnalysis: isPlainObject(body.pressureAnalysis) ? body.pressureAnalysis : undefined,
      mode,
      bypassCache: Boolean(body.bypassCache),
    },
  };
}

export function validateAiSynthesizeStrategyPayload(body: unknown): ValidationOutcome<{
  text?: string;
  imageBase64?: string;
  mimeType: string;
}> {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Некорректный формат тела запроса.' };
  }
  const text = typeof body.text === 'string' ? body.text.trim() : undefined;
  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : undefined;

  if (!text && !imageBase64) {
    return { ok: false, error: 'Передайте текст описания или изображение со стратегией.' };
  }
  if (text && text.length > 8000) {
    return { ok: false, error: 'Текстовое описание слишком длинное (максимум 8000 символов).' };
  }
  if (imageBase64 && imageBase64.length > 12_000_000) {
    return { ok: false, error: 'Размер изображения превышает допустимый лимит (12 МБ в base64).' };
  }
  const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'image/png';
  const mimeType = VALID_IMAGE_MIME_TYPES.has(rawMime) ? rawMime : 'image/png';

  return {
    ok: true,
    data: { text, imageBase64, mimeType },
  };
}

export interface VerifiedTelegramWebAppUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

/**
 * Verifies Telegram Web App `initData` signature per official Telegram Mini Apps specification:
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function verifyTelegramWebAppInitData(
  initData: string,
  botToken: string,
  maxAgeSeconds: number = 86400,
  nowUnixSec: number = Math.floor(Date.now() / 1000)
): ValidationOutcome<{ authDate: number; user?: VerifiedTelegramWebAppUser }> {
  if (!initData || typeof initData !== 'string' || initData.length > 8192) {
    return { ok: false, error: 'Отсутствует или повреждена строка initData.' };
  }
  if (!isValidTelegramBotToken(botToken)) {
    return { ok: false, error: 'На сервере не настроен валидный TELEGRAM_BOT_TOKEN.' };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) {
    return { ok: false, error: 'Отсутствует или некорректна подпись hash в initData.' };
  }

  const authDateRaw = params.get('auth_date');
  const authDate = authDateRaw ? Number(authDateRaw) : NaN;
  if (!Number.isInteger(authDate) || authDate <= 0) {
    return { ok: false, error: 'Некорректное поле auth_date в initData.' };
  }
  if (maxAgeSeconds > 0 && nowUnixSec - authDate > maxAgeSeconds) {
    return { ok: false, error: 'Срок действия Telegram Web App initData истёк.' };
  }

  const pairs: string[] = [];
  params.forEach((value, key) => {
    if (key !== 'hash') {
      pairs.push(`${key}=${value}`);
    }
  });
  pairs.sort();
  const dataCheckString = pairs.join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expectedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  const providedBuf = Buffer.from(hash.toLowerCase(), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return { ok: false, error: 'Подпись Telegram Web App initData не прошла проверку.' };
  }

  let parsedUser: VerifiedTelegramWebAppUser | undefined;
  const userJson = params.get('user');
  if (userJson) {
    try {
      const candidate = JSON.parse(userJson);
      if (candidate && typeof candidate.id === 'number') {
        parsedUser = {
          id: candidate.id,
          first_name: typeof candidate.first_name === 'string' ? candidate.first_name : undefined,
          last_name: typeof candidate.last_name === 'string' ? candidate.last_name : undefined,
          username: typeof candidate.username === 'string' ? candidate.username : undefined,
          language_code: typeof candidate.language_code === 'string' ? candidate.language_code : undefined,
        };
      }
    } catch {
      return { ok: false, error: 'Повреждён JSON объекта user внутри initData.' };
    }
  }

  return { ok: true, data: { authDate, user: parsedUser } };
}
