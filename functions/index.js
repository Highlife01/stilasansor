const { loadEnv } = require('./lib/load-env');
const { onRequest } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const admin = require('firebase-admin');
const { configuredMailSecrets } = require('./lib/mail-secrets');

loadEnv();
// Safir Mail data lives in its own Firestore database, not the shared (default) one.
process.env.FIRESTORE_DATABASE_ID = process.env.FIRESTORE_DATABASE_ID || 'stilasansor';
console.log('stilasansor-api boot', {
  port: process.env.PORT || '',
  target: process.env.FUNCTION_TARGET || '',
  service: process.env.K_SERVICE || '',
});

if (!admin.apps.length) {
  admin.initializeApp();
}

const { createApp } = require('./lib/create-app');
const { handleWebhook, scanAndNotify, ensureWebhook, webhookSecretFromToken } = require('./lib/telegram');
const telegramBotToken = defineSecret('TELEGRAM_BOT_TOKEN');
const getTelegramBotToken = () => {
  try {
    const raw = telegramBotToken.value() || process.env.TELEGRAM_BOT_TOKEN || '';
    return raw === 'unconfigured' ? '' : raw;
  } catch {
    const raw = process.env.TELEGRAM_BOT_TOKEN || '';
    return raw === 'unconfigured' ? '' : raw;
  }
};
const app = createApp({ getTelegramBotToken });

exports.mailApi = onRequest({
  region: 'europe-west1',
  memory: '512MiB',
  cpu: 1,
  timeoutSeconds: 120,
  minInstances: 0,
  maxInstances: 1,
  concurrency: 20,
  invoker: 'public',
  cors: false,
  secrets: [...configuredMailSecrets(), telegramBotToken],
}, app);

exports.stilasansorSubmitPublicLead = onRequest({
  region: 'europe-west1',
  memory: '256MiB',
  cpu: 1,
  timeoutSeconds: 30,
  invoker: 'public',
  cors: true,
  secrets: [...configuredMailSecrets()],
}, (req, res) => {
  req.url = '/api/public-lead';
  return app(req, res);
});

exports.telegramWebhook = onRequest({
  region: 'europe-west1',
  memory: '256MiB',
  cpu: 1,
  timeoutSeconds: 120,
  maxInstances: 2,
  invoker: 'public',
  // /start seeds the inbox and /test scans mail, so both need mailbox secrets.
  secrets: [...configuredMailSecrets(), telegramBotToken],
}, async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
  const token = getTelegramBotToken();
  if (!token || !token.includes(':')) return res.status(503).send('Telegram bot unconfigured');
  const expected = webhookSecretFromToken(token);
  const received = String(req.get('x-telegram-bot-api-secret-token') || '');
  if (!expected || !received || received !== expected) return res.status(401).send('Unauthorized');
  try {
    await handleWebhook(token, req.body || {});
    return res.json({ ok: true });
  } catch (error) {
    logger.error('telegram_webhook_error', { code: (error && error.telegramCode) || (error && error.code) || 'ERR' });
    return res.json({ ok: true });
  }
});

exports.telegramMailScan = onSchedule({
  schedule: '0 * * * *',
  timeZone: 'Europe/Istanbul',
  region: 'europe-west1',
  memory: '256MiB',
  cpu: 1,
  timeoutSeconds: 120,
  minInstances: 0,
  maxInstances: 1,
  retryConfig: { retryCount: 1, maxRetrySeconds: 60 },
  secrets: [...configuredMailSecrets(), telegramBotToken],
}, async () => {
  const token = getTelegramBotToken();
  if (!token || !token.includes(':')) {
    logger.info('telegram_scan_skipped_unconfigured');
    return;
  }
  try {
    await ensureWebhook(token);
  } catch (error) {
    logger.warn('telegram_webhook_register_failed', { code: (error && error.telegramCode) || (error && error.code) || 'ERR' });
  }
  const result = await scanAndNotify(token);
  logger.info('telegram_scan_complete', result);
});

if (require.main === module && !process.env.FUNCTION_TARGET && !process.env.K_SERVICE) {
  const port = Number(process.env.PORT || 8787);
  app.listen(port, '127.0.0.1', () => {
    console.log(`Safir Mail API http://127.0.0.1:${port}`);
  });
}
