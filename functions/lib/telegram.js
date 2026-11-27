const crypto = require('crypto');
const admin = require('./firestore-db').withDatabase(require('firebase-admin'));
const { publicError } = require('./errors');
const { resolveAccount, grantPermissions, listAuthorized } = require('./access');
const { listNewInboxMessages, latestInboxUid, inboxPreview, readMessage } = require('./imap-mail');

const db = () => admin.firestore();
const SUBSCRIPTIONS = 'telegramSubscriptions';
const TOKENS = 'telegramLinkTokens';
const DELIVERIES = 'telegramDeliveries';
const ACTIONS = 'telegramActions';
const DIGESTS = 'telegramDigestIndex';
const DRAFTS = 'telegramDrafts';
const ACTION_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const TOKEN_TTL_MS = 10 * 60 * 1000;
const MAX_BATCH = 8;
const SCAN_CONCURRENCY = 2;
const LOCK_MS = 4 * 60 * 1000;
const ERROR_NOTIFY_MS = 24 * 60 * 60 * 1000;
const IMAP_FAIL_LIMIT = 5;
const MAX_DIGEST_LENGTH = 4096;
const WEBHOOK_CACHE_MS = 5 * 60 * 1000;
let webhookRegistration = null;

function hash(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function tokenValue() {
  return crypto.randomBytes(16).toString('hex');
}

function webhookSecretFromToken(token) {
  return crypto.createHmac('sha256', String(token || '')).update('safirmail.telegram.webhook.v1').digest('hex').slice(0, 48);
}

function webhookUrl() {
  if (process.env.TELEGRAM_WEBHOOK_URL) return String(process.env.TELEGRAM_WEBHOOK_URL).trim();
  const project = process.env.GCLOUD_PROJECT || process.env.GCP_PROJECT || process.env.GCLOUD_PROJECT_ID || 'benimyaverim-tr';
  return `https://europe-west1-${project}.cloudfunctions.net/telegramWebhook`;
}

function subscriptionId(uid, accountId) {
  return `${uid}_${accountId}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120);
}

function subscriptionRef(uid, accountId) {
  return db().collection(SUBSCRIPTIONS).doc(subscriptionId(uid, accountId));
}

function deliveryId(subId, uid, messageId) {
  return hash(`${subId}|inbox|${uid}|${messageId || ''}`).slice(0, 40);
}

function publicSubscription(data = {}) {
  const errors = Number(data.consecutiveErrors || 0);
  return {
    accountId: String(data.accountId || ''),
    enabled: data.enabled !== false,
    linked: Boolean(data.chatId),
    chatType: data.chatType || null,
    username: data.username || null,
    lastCheckedAt: data.lastCheckedAt && data.lastCheckedAt.toDate ? data.lastCheckedAt.toDate().toISOString() : null,
    lastSuccessAt: data.lastSuccessAt && data.lastSuccessAt.toDate ? data.lastSuccessAt.toDate().toISOString() : null,
    lastError: String(data.lastError || '').slice(0, 180),
    needsCheck: errors >= IMAP_FAIL_LIMIT,
  };
}

async function listSubscriptions(uid) {
  const snap = await db().collection(SUBSCRIPTIONS).where('uid', '==', uid).limit(50).get();
  return snap.docs.map((doc) => publicSubscription(doc.data()));
}

async function createLink(uid, accountId, botToken) {
  const targetId = String(accountId || '').trim();
  const isAll = !targetId || targetId === 'all';
  if (isAll) {
    const accounts = await listAuthorized(uid);
    if (!accounts.length) throw publicError(404, 'Posta hesabı bulunamadı.');
  } else {
    const account = await resolveAccount(targetId);
    if (!account) throw publicError(404, 'Posta hesabı bulunamadı.');
  }
  const username = String(process.env.TELEGRAM_BOT_USERNAME || '').trim().replace(/^@/, '');
  if (!username) throw publicError(503, 'Telegram bot adı henüz ayarlanmamış.');
  const token = String(botToken || '').trim();
  if (!token) throw publicError(503, 'Telegram bot henüz yapılandırılmamış.');
  await ensureWebhook(token);
  const raw = tokenValue();
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  await db().collection(TOKENS).doc(hash(raw)).set({
    uid,
    accountId: isAll ? 'all' : targetId,
    hashedCode: hash(raw),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: admin.firestore.Timestamp.fromMillis(expiresAt),
  });
  return {
    accountId: isAll ? 'all' : targetId,
    url: `https://t.me/${encodeURIComponent(username)}?start=${encodeURIComponent(raw)}`,
    expiresAt: new Date(expiresAt).toISOString(),
  };
}

async function setSubscriptionEnabled(uid, accountId, enabled) {
  const ref = subscriptionRef(uid, accountId);
  const snap = await ref.get();
  if (!snap.exists || snap.get('uid') !== uid) throw publicError(404, 'Telegram bağlantısı bulunamadı.');
  await ref.set({ enabled: Boolean(enabled), updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
  return publicSubscription({ ...snap.data(), enabled: Boolean(enabled) });
}

async function unlinkSubscription(uid, accountId) {
  const ref = subscriptionRef(uid, accountId);
  const snap = await ref.get();
  if (!snap.exists || snap.get('uid') !== uid) return { ok: true };
  await ref.delete();
  return { ok: true };
}

async function baselineLastUid(uid, accountId, { chatId } = {}) {
  if (!(await userCanRead(uid, accountId))) return 0;
  const account = await resolveAccount(accountId);
  if (!account) return 0;
  const lastUid = await latestInboxUid(account);
  const ref = subscriptionRef(uid, accountId);
  return db().runTransaction(async (transaction) => {
    const [subscription, access] = await Promise.all([
      transaction.get(ref),
      transaction.get(db().collection('userMailAccess').doc(uid).collection('accounts').doc(accountId)),
    ]);
    if (!subscription.exists || !canReadAccess(access)) return 0;
    const current = subscription.data();
    if (chatId != null && String(current.chatId) !== String(chatId)) return 0;
    // A scan or a newer link may already have initialized this mailbox.
    if (current.baselineInitialized === true || Number(current.lastUid || 0) > 0) return Number(current.lastUid || 0);
    transaction.set(ref, {
      lastUid,
      baselineInitialized: true,
      lastError: '',
      consecutiveErrors: 0,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    return lastUid;
  });
}

async function syncUserTelegramSubscriptions(uid, accountIds, { chatId } = {}) {
  if (!uid) return [];
  const snap = await db().collection(SUBSCRIPTIONS).where('uid', '==', uid).limit(50).get();
  const existing = snap.docs.map((doc) => ({ id: doc.id, ref: doc.ref, ...doc.data() }));
  const linked = existing.find((row) => row.chatId && (chatId == null || String(row.chatId) === String(chatId)));
  if (!linked) return existing.map((row) => publicSubscription(row));
  const ids = Array.isArray(accountIds)
    ? accountIds.filter(Boolean)
    : (await listAuthorized(uid)).filter((item) => item && item.enabled !== false).map((item) => item.id);
  const known = new Set(existing.filter((row) => row.chatId).map((row) => row.accountId));
  const missing = ids.filter((id) => !known.has(id));
  for (const accountId of missing) {
    if (!(await userCanRead(uid, accountId))) continue;
    const ref = subscriptionRef(uid, accountId);
    await ref.set({
      uid,
      accountId,
      chatId: String(linked.chatId),
      chatType: String(linked.chatType || 'private'),
      username: linked.username ? String(linked.username) : null,
      enabled: true,
      folders: ['inbox'],
      onlyUnread: false,
      includePreview: false,
      lastUid: 0,
      baselineInitialized: false,
      lastMessageId: '',
      consecutiveErrors: 0,
      linkedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastError: '',
    }, { merge: true });
    try { await baselineLastUid(uid, accountId, { chatId: linked.chatId }); } catch { /* sonraki tarama tabanı yazar */ }
  }
  if (!missing.length) return existing.map((row) => publicSubscription(row));
  const updated = await db().collection(SUBSCRIPTIONS).where('uid', '==', uid).limit(50).get();
  return updated.docs.map((doc) => publicSubscription(doc.data()));
}

async function bindStartToken(rawToken, chat) {
  const value = String(rawToken || '').trim();
  if (!/^[A-Za-z0-9_-]{16,80}$/.test(value)) return { ok: false, reason: 'invalid' };
  const tokenRef = db().collection(TOKENS).doc(hash(value));
  const snap = await tokenRef.get();
  if (!snap.exists || !snap.get('expiresAt') || snap.get('expiresAt').toMillis() < Date.now()) {
    return { ok: false, reason: 'expired' };
  }
  const tokenData = snap.data();
  const candidates = (!tokenData.accountId || tokenData.accountId === 'all')
    ? (await listAuthorized(tokenData.uid)).map((item) => item.id)
    : [tokenData.accountId];
  const readable = await Promise.all(candidates.map((id) => userCanRead(tokenData.uid, id)));
  const targetAccounts = candidates.filter((_, index) => readable[index]);
  if (!targetAccounts.length) return { ok: false, reason: 'expired' };
  const result = await db().runTransaction(async (transaction) => {
    const token = await transaction.get(tokenRef);
    if (!token.exists || !token.get('expiresAt') || token.get('expiresAt').toMillis() < Date.now()) return;
    const candidates = targetAccounts.map((accountId) => ({ accountId, ref: subscriptionRef(tokenData.uid, accountId) }));
    const access = await Promise.all(candidates.map((item) => transaction.get(
      db().collection('userMailAccess').doc(tokenData.uid).collection('accounts').doc(item.accountId),
    )));
    const refs = candidates.filter((_, index) => canReadAccess(access[index]));
    if (!refs.length) return;
    const priors = await Promise.all(refs.map((item) => transaction.get(item.ref)));
    const unseeded = [];
    refs.forEach((item, index) => {
      const existing = priors[index];
      const prior = existing && existing.exists ? existing.data() : {};
      const seeded = prior.baselineInitialized === true || Number(prior.lastUid || 0) > 0;
      if (!seeded) unseeded.push(item.accountId);
      transaction.set(item.ref, {
        uid: tokenData.uid,
        accountId: item.accountId,
        chatId: String(chat.id),
        chatType: String(chat.type || 'private'),
        username: chat.username ? String(chat.username) : null,
        enabled: true,
        folders: ['inbox'],
        onlyUnread: false,
        includePreview: false,
        lastUid: Number(prior.lastUid || 0),
        baselineInitialized: seeded,
        lastMessageId: prior.lastMessageId || '',
        consecutiveErrors: 0,
        linkedAt: prior.linkedAt || admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        lastError: '',
      }, { merge: true });
    });
    transaction.delete(tokenRef);
    return { uid: tokenData.uid, accountId: tokenData.accountId, count: refs.length, unseeded };
  });
  if (!result) return { ok: false, reason: 'expired' };
  for (const accountId of result.unseeded) {
    try { await baselineLastUid(tokenData.uid, accountId, { chatId: chat.id }); } catch { /* sonraki tarama tabanı yazar */ }
  }
  return { ok: true, uid: result.uid, accountId: result.accountId, count: result.count };
}

function telegramUrl(token, method) {
  return `https://api.telegram.org/bot${encodeURIComponent(token)}/${method}`;
}

async function telegramCall(token, method, body) {
  const response = await fetch(telegramUrl(token, method), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok !== true) {
    const error = new Error(String(data.description || `Telegram ${method} başarısız.`));
    error.telegramCode = Number(data.error_code || response.status);
    error.retryAfter = Number(data.parameters && data.parameters.retry_after) || 0;
    throw error;
  }
  return data.result;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, Math.min(ms, 25000))));
}

async function telegramCallRetry(token, method, body) {
  try {
    return await telegramCall(token, method, body);
  } catch (error) {
    const code = Number(error && error.telegramCode) || 0;
    if (code === 429) {
      await sleep(((Number(error.retryAfter) || 1) * 1000) + 200);
      return telegramCall(token, method, body);
    }
    if (code >= 500 || code === 0) {
      await sleep(800);
      return telegramCall(token, method, body);
    }
    throw error;
  }
}

async function ensureWebhook(token) {
  const botToken = String(token || '').trim();
  if (!botToken) throw publicError(503, 'Telegram bot henüz yapılandırılmamış.');
  const secret = webhookSecretFromToken(botToken);
  const url = webhookUrl();
  const key = hash(`${botToken}|${url}|message,callback_query`);
  if (webhookRegistration && webhookRegistration.key === key
    && (webhookRegistration.pending || webhookRegistration.expiresAt > Date.now())) {
    return webhookRegistration.result;
  }
  const registration = { key, pending: true, expiresAt: 0, result: null };
  webhookRegistration = registration;
  registration.result = telegramCall(botToken, 'setWebhook', {
    url,
    secret_token: secret,
    allowed_updates: ['message', 'callback_query'],
    drop_pending_updates: false,
    max_connections: 2,
  }).then(() => {
    registration.pending = false;
    registration.expiresAt = Date.now() + WEBHOOK_CACHE_MS;
    return { ok: true, url };
  }).catch((error) => {
    if (webhookRegistration === registration) webhookRegistration = null;
    throw error;
  });
  return registration.result;
}

function escapeHtml(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function digestField(value, limit) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  const shortened = text.length > limit ? `${text.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, '')}…` : text;
  return escapeHtml(shortened);
}

function formatDigest(groups) {
  return buildDigest(groups).text;
}

function buildDigest(groups) {
  const total = groups.reduce((sum, item) => sum + item.messages.length, 0);
  const lines = ['<b>Safir Mail özeti</b>', '', `Son kontrolden bu yana <b>${total}</b> yeni e-posta geldi.`];
  const entries = [];
  let shown = 0;
  let numbered = false;
  entries: for (const group of groups) {
    for (const message of group.messages) {
      if (shown >= MAX_BATCH) break;
      const messageUid = Number(message.uid);
      const hasUid = Number.isInteger(messageUid) && messageUid > 0;
      const entry = [
        '',
        `<b>${shown + 1}. ${digestField(message.subject || '(Konu yok)', 180)}</b>`,
        `   Gönderen: ${digestField(message.fromEmail || message.from || 'Bilinmeyen', 120)}`,
        `   Hesap: ${digestField(group.accountEmail, 120)}`,
        `   Tarih: ${escapeHtml(formatWhen(message.date))}`,
      ];
      if (hasUid) entry.push(`   No: #${messageUid}`);
      // Reserve room for the remaining-message count and the button hint.
      if ([...lines, ...entry].join('\n').length > MAX_DIGEST_LENGTH - 160) break entries;
      lines.push(...entry);
      shown += 1;
      if (hasUid) {
        numbered = true;
        if (group.accountId && group.ownerUid) {
          entries.push({
            ownerUid: group.ownerUid,
            accountId: group.accountId,
            messageUid,
          });
        }
      }
    }
  }
  if (total > shown) lines.push('', `… ve ${total - shown} ileti daha. Safir Mail’den açabilirsiniz.`);
  const footer = 'Oku, Analiz ve Gönder düğmeleri bu iletiler içindir.';
  if (numbered && [...lines, '', footer].join('\n').length <= MAX_DIGEST_LENGTH) {
    lines.push('', footer);
  }
  return { text: lines.join('\n'), entries };
}

function foldCommand(text) {
  return String(text || '').trim().toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function parseOperatorText(text) {
  const original = String(text || '').trim();
  const folded = foldCommand(original);
  if (!folded || folded.startsWith('/')) return null;
  if (/^(?:bu\s+)?taslagi\s+gonder(?:in|elim)?\.?$/.test(folded) || /^taslagi\s+yolla\.?$/.test(folded)) {
    return { type: 'send-draft' };
  }
  if (/^(?:son|en son)\s+(?:mail|e-?posta|ileti|mesaj)i?\s+(?:oku|ac|goster)\.?$/.test(folded)) {
    return { type: 'read', messageUid: 0 };
  }
  if (/^(?:son|en son)\s+(?:mail|e-?posta|ileti|mesaj)i?\s+analiz(?:\s+et)?\.?$/.test(folded)) {
    return { type: 'analyze', messageUid: 0 };
  }
  let match = folded.match(/^(?:#)?(\d{1,12})\s+(?:oku|ac|goster)\.?$/);
  if (match) return { type: 'read', messageUid: Number(match[1]) };
  match = folded.match(/^(?:oku|ac|goster)\s+(?:#)?(\d{1,12})\.?$/);
  if (match) return { type: 'read', messageUid: Number(match[1]) };
  match = folded.match(/^(?:#)?(\d{1,12})\s+analiz(?:\s+et)?\.?$/);
  if (match) return { type: 'analyze', messageUid: Number(match[1]) };
  match = folded.match(/^analiz(?:\s+et)?\s+(?:#)?(\d{1,12})\.?$/);
  if (match) return { type: 'analyze', messageUid: Number(match[1]) };
  match = original.match(/^(\S+@\S+)\s+#?(\d{1,12})\s+analiz(?:\s+et)?\.?$/i);
  if (match) return { type: 'analyze', hint: match[1], messageUid: Number(match[2]) };
  match = original.match(/^(\S+@\S+)\s+#?(\d{1,12})\s+(?:oku|aç|ac)\.?$/i);
  if (match) return { type: 'read', hint: match[1], messageUid: Number(match[2]) };
  return null;
}

function parseGrokArgs(argText) {
  const text = String(argText || '').trim();
  if (!text) return { messageUid: 0 };
  const hinted = text.match(/^(\S+)\s+#?(\d+)$/);
  if (hinted && !/^\d+$/.test(hinted[1])) return { hint: hinted[1], messageUid: Number(hinted[2]) };
  const only = text.match(/^#?(\d+)$/);
  if (only) return { messageUid: Number(only[1]) };
  return { messageUid: 0 };
}

function resolveDigestAccount(linked, items, messageUid) {
  const uid = Number(messageUid);
  if (!uid || !Array.isArray(items)) return null;
  for (let index = items.length - 1; index >= 0; index -= 1) {
    const item = items[index];
    if (!item || Number(item.messageUid) !== uid) continue;
    const found = (linked || []).find((entry) => entry.accountId === item.accountId);
    if (found) return found;
  }
  return null;
}

function matchLinkedAccount(linked, hint) {
  const needle = String(hint || '').trim();
  if (!needle) return null;
  const folded = needle.toLocaleLowerCase('tr-TR');
  return (linked || []).find((item) => item.accountId === needle
    || String(item.account.email || '').toLocaleLowerCase('tr-TR') === folded
    || String(item.account.email || '').toLocaleLowerCase('tr-TR').includes(folded)) || null;
}

function digestDocId(chatId) {
  return `c_${String(chatId)}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120);
}

function draftDocId(chatId, accountId, messageUid) {
  return `d_${chatId}_${accountId}_${messageUid}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 400);
}

function latestDraftDocId(chatId) {
  return `latest_${String(chatId)}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 160);
}

function actionExpired(data) {
  const expires = data && data.expiresAt && data.expiresAt.toMillis ? data.expiresAt.toMillis() : 0;
  return !expires || expires < Date.now();
}

async function loadDigestItems(chatId) {
  try {
    const snap = await db().collection(DIGESTS).doc(digestDocId(chatId)).get();
    if (!snap.exists) return [];
    const items = snap.get('items');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

async function lastDigestItem(chatId) {
  const items = await loadDigestItems(chatId);
  return items.length ? items[items.length - 1] : null;
}

async function chooseAccount(linked, { accountId, hint, messageUid, chatId } = {}) {
  if (accountId) return (linked || []).find((item) => item.accountId === accountId) || null;
  if (hint) return matchLinkedAccount(linked, hint);
  if (messageUid && chatId) {
    const indexed = resolveDigestAccount(linked, await loadDigestItems(chatId), messageUid);
    if (indexed) return indexed;
  }
  return (linked && linked[0]) || null;
}

async function createActionKeyboard(chatId, entries, { replaceIndex = false } = {}) {
  const source = (entries || []).filter((entry) => entry && entry.accountId && entry.ownerUid && Number(entry.messageUid) > 0).slice(0, MAX_BATCH);
  if (!source.length) return null;
  const expiresAt = admin.firestore.Timestamp.fromMillis(Date.now() + ACTION_TTL_MS);
  const rows = [];
  const indexItems = source.map((entry) => ({
    ownerUid: entry.ownerUid,
    accountId: entry.accountId,
    messageUid: Number(entry.messageUid),
  }));
  let items = indexItems;
  if (!replaceIndex) {
    const existing = await loadDigestItems(chatId);
    const keys = new Set(indexItems.map((item) => `${item.accountId}:${item.messageUid}`));
    items = [...existing.filter((item) => item && !keys.has(`${item.accountId}:${item.messageUid}`)), ...indexItems].slice(-20);
  }
  const batch = db().batch();
  for (const entry of source) {
    const ids = { o: tokenValue().slice(0, 12), a: tokenValue().slice(0, 12), g: tokenValue().slice(0, 12) };
    const base = {
      chatId: String(chatId),
      ownerUid: entry.ownerUid,
      accountId: entry.accountId,
      messageUid: Number(entry.messageUid),
      expiresAt,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    batch.set(db().collection(ACTIONS).doc(ids.o), { ...base, op: 'o' });
    batch.set(db().collection(ACTIONS).doc(ids.a), { ...base, op: 'a' });
    const sendDoc = { ...base, op: 'g' };
    if (entry.draft) sendDoc.draft = String(entry.draft).slice(0, 8000);
    if (entry.organizationId) sendDoc.organizationId = String(entry.organizationId);
    if (entry.analysisId) sendDoc.analysisId = String(entry.analysisId);
    batch.set(db().collection(ACTIONS).doc(ids.g), sendDoc);
    rows.push([
      { text: `Oku #${entry.messageUid}`, callback_data: `t:o:${ids.o}` },
      { text: 'Analiz', callback_data: `t:a:${ids.a}` },
      { text: 'Gönder', callback_data: `t:g:${ids.g}` },
    ]);
  }
  batch.set(db().collection(DIGESTS).doc(digestDocId(chatId)), {
    chatId: String(chatId),
    items,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
  await batch.commit();
  return { inline_keyboard: rows };
}

async function safeKeyboard(chatId, entries, options) {
  try {
    return await createActionKeyboard(chatId, entries, options);
  } catch {
    return null;
  }
}

async function loadAction(id, op, chatId) {
  const snap = await db().collection(ACTIONS).doc(id).get();
  if (!snap.exists) return null;
  const data = snap.data() || {};
  if (data.op !== op || String(data.chatId) !== String(chatId) || actionExpired(data)) return null;
  return { id, ...data };
}

async function saveDraft(chatId, record) {
  const payload = {
    chatId: String(chatId),
    ownerUid: record.ownerUid,
    accountId: record.accountId,
    messageUid: Number(record.messageUid),
    draft: String(record.draft || '').slice(0, 8000),
    organizationId: record.organizationId || '',
    analysisId: record.analysisId || '',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  const specific = db().collection(DRAFTS).doc(draftDocId(chatId, record.accountId, record.messageUid));
  const latest = db().collection(DRAFTS).doc(latestDraftDocId(chatId));
  await specific.set(payload);
  await latest.set(payload);
}

async function readDraftDoc(id) {
  try {
    const snap = await db().collection(DRAFTS).doc(id).get();
    if (!snap.exists) return null;
    return snap.data() || null;
  } catch {
    return null;
  }
}

async function markDraftSent(chatId, accountId, messageUid) {
  const patch = { sentAt: admin.firestore.FieldValue.serverTimestamp(), draft: '' };
  const specific = db().collection(DRAFTS).doc(draftDocId(chatId, accountId, messageUid));
  await specific.set(patch, { merge: true });
  const latestId = latestDraftDocId(chatId);
  const latest = await readDraftDoc(latestId);
  if (latest && latest.accountId === accountId && Number(latest.messageUid) === Number(messageUid)) {
    await db().collection(DRAFTS).doc(latestId).set(patch, { merge: true });
  }
}

function canReadAccess(access) {
  if (!access.exists) return false;
  const permissions = grantPermissions(access.data());
  return permissions.read === true || permissions.manage === true;
}

async function userCanRead(uid, accountId) {
  const access = await db().collection('userMailAccess').doc(uid).collection('accounts').doc(accountId).get();
  if (!access.exists) return false;
  const permissions = grantPermissions(access.data());
  return permissions.read === true || permissions.manage === true;
}

async function userCanSend(uid, accountId) {
  const access = await db().collection('userMailAccess').doc(uid).collection('accounts').doc(accountId).get();
  if (!access.exists) return false;
  const permissions = grantPermissions(access.data());
  return permissions.send === true || permissions.manage === true;
}

function stripHtmlForTelegram(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function resolveTelegramAccounts(docs) {
  const resolved = await Promise.all((docs || []).map(async (doc) => {
    const data = doc && doc.data ? doc.data() : doc;
    if (!data || !data.uid || !data.accountId) return null;
    const account = await resolveAccount(data.accountId);
    if (!account || account.enabled === false) return null;
    return { uid: data.uid, accountId: data.accountId, account };
  }));
  return resolved.filter(Boolean);
}

async function handleReadCommand(token, chatId, docs, argText, forced = {}) {
  if (!docs.length) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: 'Henüz bağlı posta hesabı yok. Safir Mail ayarlarından bağlantı oluşturun.',
    });
    return;
  }
  const linked = await resolveTelegramAccounts(docs);
  if (!linked.length) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Aktif posta hesabı bulunamadı.' });
    return;
  }
  const parts = String(argText || '').trim().split(/\s+/).filter(Boolean);
  let hint = forced.hint || '';
  let uidNum = Number(forced.messageUid || 0);

  if (!forced.accountId && !forced.messageUid) {
    if (parts.length >= 2) {
      hint = hint || parts[0];
      uidNum = Number(parts[1]) || 0;
    } else if (parts.length === 1) {
      if (/^\d+$/.test(parts[0])) uidNum = Number(parts[0]);
      else hint = hint || parts[0];
    }
  }
  const targetEntry = await chooseAccount(linked, {
    accountId: forced.accountId,
    hint,
    messageUid: uidNum,
    chatId,
  });
  if (!targetEntry) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabı bu sohbete bağlı değil.' });
    return;
  }

  if (!(await userCanRead(targetEntry.uid, targetEntry.accountId))) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabını okuma yetkiniz yok.' });
    return;
  }

  try {
    if (!uidNum && typeof inboxPreview === 'function') {
      const prev = await inboxPreview(targetEntry.account, { limit: 1 });
      uidNum = prev && prev.messages && prev.messages[0] ? prev.messages[0].uid : 0;
    }
    if (!uidNum || typeof readMessage !== 'function') {
      await telegramCall(token, 'sendMessage', {
        chat_id: chatId,
        text: 'Okunacak ileti bulunamadı. Önce /son yazarak son gelen maillerin numaralarını görebilirsiniz.',
      });
      return;
    }
    const msg = await readMessage(targetEntry.account, { role: 'inbox', uid: uidNum });
    const bodyText = stripHtmlForTelegram(msg.html || '').slice(0, 2800) || '(İçerik boş)';
    const lines = [
      `📧 <b>${digestField(msg.subject || '(Konu yok)', 200)}</b>`,
      `<b>Gönderen:</b> ${digestField(msg.from || msg.fromEmail || 'Bilinmeyen', 140)} (${digestField(msg.fromEmail || '', 120)})`,
      `<b>Hesap:</b> ${digestField(targetEntry.account.email, 120)} · <b>No:</b> #${msg.uid}`,
      `<b>Tarih:</b> ${escapeHtml(formatWhen(msg.date))}`,
      '',
      escapeHtml(bodyText),
      '',
      `🤖 <b>OpenAI Analizi &amp; Yanıt Taslağı için:</b> Analiz düğmesi veya <code>/analiz ${msg.uid}</code>`,
      `↩️ <b>Kendi metninizle yanıt:</b> <code>/yanitla ${msg.uid} Merhaba, iletiniz alındı.</code>`,
    ];
    const replyMarkup = await safeKeyboard(chatId, [{
      ownerUid: targetEntry.uid,
      accountId: targetEntry.accountId,
      messageUid: msg.uid,
    }]);
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: lines.join('\n').slice(0, 4090),
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    });
  } catch (err) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: `İleti okunamadı: ${String((err && err.message) || 'Bağlantı hatası').slice(0, 160)}`,
    });
  }
}

async function handleGrokCommand(token, chatId, docs, argText, forced = {}) {
  if (!docs.length) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: 'Henüz bağlı posta hesabı yok. Safir Mail ayarlarından bağlantı oluşturun.',
    });
    return;
  }
  const linked = await resolveTelegramAccounts(docs);
  if (!linked.length) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Aktif posta hesabı bulunamadı.' });
    return;
  }
  const parsed = parseGrokArgs(argText);
  let messageUid = Number(forced.messageUid || parsed.messageUid || 0);
  const targetEntry = await chooseAccount(linked, {
    accountId: forced.accountId,
    hint: forced.hint || parsed.hint,
    messageUid,
    chatId,
  });
  if (!targetEntry) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabı bu sohbete bağlı değil.' });
    return;
  }
  if (!(await userCanRead(targetEntry.uid, targetEntry.accountId))) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabını okuma yetkiniz yok.' });
    return;
  }
  try {
    if (!messageUid && typeof inboxPreview === 'function') {
      const prev = await inboxPreview(targetEntry.account, { limit: 1 });
      messageUid = prev && prev.messages && prev.messages[0] ? prev.messages[0].uid : 0;
    }
    if (!messageUid) {
      await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Analiz edilecek ileti numarası bulunamadı. Örnek: /analiz 125' });
      return;
    }
    const { analyzeEmailWithGrok } = require('./grok-ai');
    const analysis = await analyzeEmailWithGrok({
      uid: targetEntry.uid,
      account: targetEntry.account,
      folder: 'inbox',
      messageUid,
    });
    const draftText = String(analysis.drafts && analysis.drafts.professional || '').slice(0, 8000);
    const lines = [
      `🤖 <b>OpenAI Analizi · ${escapeHtml(analysis.organizationName)} · ${escapeHtml(targetEntry.account.email)}</b>`,
      `<b>Kategori:</b> ${escapeHtml(analysis.categoryLabel)} · <b>Dil:</b> ${escapeHtml(analysis.languageLabel)}`,
      `<b>Özet:</b> ${escapeHtml(analysis.summary)}`,
    ];
    if (analysis.aiWarning) lines.push(`<b>Not:</b> ${escapeHtml(analysis.aiWarning)}`);
    if (analysis.missingInformation && analysis.missingInformation.length) {
      lines.push(`<b>Eksik Bilgiler:</b> ${escapeHtml(analysis.missingInformation.join(', '))}`);
    }
    if (analysis.riskFlags && analysis.riskFlags.length) {
      lines.push(`⚠️ <b>Risk Uyarısı:</b> ${escapeHtml(analysis.riskFlags.join(' | '))}`);
    }
    lines.push(
      '',
      '📝 <b>Önerilen Profesyonel Yanıt Taslağı:</b>',
      `<code>${escapeHtml(draftText.slice(0, 1800))}</code>`,
      '',
      'Gönder düğmesi bu taslağı yollar. Kendi metniniz için:',
      `<code>/yanitla ${messageUid} mesajınız</code>`,
    );
    if (draftText) {
      try {
        await saveDraft(chatId, {
          ownerUid: targetEntry.uid,
          accountId: targetEntry.accountId,
          messageUid,
          draft: draftText,
          organizationId: analysis.organizationId,
          analysisId: analysis.analysisId,
        });
      } catch { /* taslak kaydı analiz mesajını engellemez */ }
    }
    const replyMarkup = await safeKeyboard(chatId, [{
      ownerUid: targetEntry.uid,
      accountId: targetEntry.accountId,
      messageUid,
      draft: draftText,
      organizationId: analysis.organizationId,
      analysisId: analysis.analysisId,
    }]);
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: lines.join('\n').slice(0, 4090),
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    });
  } catch (err) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: `OpenAI analizi yapılamadı: ${String((err && err.message) || 'Hata').slice(0, 160)}`,
    });
  }
}

async function handleListRecentCommand(token, chatId, docs) {
  if (!docs.length) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: 'Henüz bağlı posta hesabı yok. Safir Mail ayarlarından bağlantı oluşturun.',
    });
    return;
  }
  const linked = await resolveTelegramAccounts(docs);
  if (!linked.length || typeof inboxPreview !== 'function') {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Aktif posta hesabı bulunamadı.' });
    return;
  }
  const lines = ['📬 <b>Son Gelen E-postalar</b>'];
  const buttonEntries = [];
  const accountSections = await Promise.all(linked.slice(0, 5).map(async (item) => {
    if (!(await userCanRead(item.uid, item.accountId))) return null;
    try {
      const prev = await inboxPreview(item.account, { limit: 4 });
      return { item, prev };
    } catch {
      return { item, error: true };
    }
  }));
  for (const section of accountSections) {
    if (!section) continue;
    const { item, prev, error } = section;
    if (error) {
      lines.push('', `<b>${digestField(item.account.email, 100)}:</b> Bağlantı kurulamadı.`);
      continue;
    }
    lines.push('', `<b>Hesap: ${digestField(item.account.email, 100)}</b> (Okunmamış: ${prev.unseen ?? 0})`);
    for (const m of (prev.messages || []).slice(0, 4)) {
      const flag = m.seen ? '✉️' : '🔵';
      lines.push(`${flag} <b>#${m.uid}</b> — ${digestField(m.subject || '(Konu yok)', 90)} <i>(${digestField(m.fromEmail || m.from, 60)})</i>`);
      if (buttonEntries.length < MAX_BATCH && Number(m.uid) > 0) {
        buttonEntries.push({ ownerUid: item.uid, accountId: item.accountId, messageUid: Number(m.uid) });
      }
    }
  }
  lines.push(
    '',
    'Oku, Analiz ve Gönder düğmelerini kullanın.',
    'Düz yazı: <code>son maili oku</code>, <code>125 analiz</code>, <code>bu taslağı gönder</code>',
    '↩️ <b>Kendi metninizle yanıt:</b> <code>/yanitla NUMARA Mesajınız</code>',
    '📤 <b>Yeni mail:</b> <code>/gonder alici@firma.com | Konu | Mesaj</code>',
  );
  const replyMarkup = await safeKeyboard(chatId, buttonEntries, { replaceIndex: true });
  await telegramCall(token, 'sendMessage', {
    chat_id: chatId,
    parse_mode: 'HTML',
    text: lines.join('\n').slice(0, 4090),
    ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
  });
}

async function handleSendDraft(token, chatId, docs, action) {
  const linked = await resolveTelegramAccounts(docs);
  if (!linked.length) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bağlı posta hesabı bulunamadı.' });
    return;
  }
  let accountId = action && action.accountId;
  let messageUid = action && action.messageUid;
  let ownerUid = action && action.ownerUid;
  let draft = action && action.draft;
  let organizationId = action && action.organizationId;
  let analysisId = action && action.analysisId;
  if (action && action.sentAt) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu taslak zaten gönderildi.' });
    return;
  }
  if (accountId && messageUid) {
    const saved = await readDraftDoc(draftDocId(chatId, accountId, messageUid));
    if (saved && saved.sentAt) {
      await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu taslak zaten gönderildi.' });
      return;
    }
    if (!draft && saved && saved.draft) {
      draft = saved.draft;
      organizationId = saved.organizationId;
      analysisId = saved.analysisId;
      ownerUid = ownerUid || saved.ownerUid;
    }
  }
  if (!action) {
    const saved = await readDraftDoc(latestDraftDocId(chatId));
    if (saved && saved.sentAt) {
      await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Son taslak zaten gönderildi. Yeni bir analiz üretin.' });
      return;
    }
    if (saved && saved.draft) {
      draft = saved.draft;
      accountId = saved.accountId;
      messageUid = saved.messageUid;
      ownerUid = saved.ownerUid;
      organizationId = saved.organizationId;
      analysisId = saved.analysisId;
    }
  }
  if (!draft || !accountId || !messageUid) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: 'Bu ileti için hazır taslak yok. Önce Analiz düğmesine basın; Gönder yalnızca o taslağı yollar.',
    });
    return;
  }
  const targetEntry = linked.find((item) => item.accountId === accountId && (!ownerUid || item.uid === ownerUid)) || null;
  if (!targetEntry) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabı bu sohbete bağlı değil.' });
    return;
  }
  if (!(await userCanSend(targetEntry.uid, targetEntry.accountId))) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabından e-posta gönderme yetkiniz yok.' });
    return;
  }
  try {
    const { deliver } = require('./smtp-mail');
    const original = await readMessage(targetEntry.account, { role: 'inbox', uid: Number(messageUid) });
    const toAddr = original.fromEmail || original.from;
    const rawSubj = original.subject || '';
    const replySubj = /^re:/i.test(rawSubj) ? rawSubj : `Re: ${rawSubj}`;
    const result = await deliver(targetEntry.account, {
      mode: 'reply',
      role: 'inbox',
      uid: Number(messageUid),
      to: toAddr,
      cc: '',
      bcc: '',
      subject: replySubj,
      body: String(draft).trim(),
      htmlBody: '',
      attachments: [],
    });
    if (action && action.id) {
      await db().collection(ACTIONS).doc(action.id).set({
        sentAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    }
    await markDraftSent(chatId, accountId, messageUid);
    try {
      if (analysisId) {
        const { updateAiDraftStatus } = require('./grok-ai');
        await updateAiDraftStatus({
          uid: targetEntry.uid,
          organizationId,
          analysisId,
          status: 'sent',
          editedDraft: String(draft),
        });
      }
    } catch { /* gönderim kaydı analizi durdurmaz */ }
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `✅ <b>Taslak gönderildi.</b>\n<b>Gönderen:</b> ${escapeHtml(targetEntry.account.email)}\n<b>Alıcı:</b> ${escapeHtml((result.accepted || []).join(', '))}\n<b>Konu:</b> ${escapeHtml(replySubj)}`,
    });
  } catch (err) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: `Taslak gönderilemedi: ${String((err && err.message) || 'SMTP hatası').slice(0, 180)}`,
    });
  }
}

async function handleReplyCommand(token, chatId, docs, argText) {
  const match = String(argText || '').trim().match(/^(?:([^\s]+)\s+)?(\d+)\s+([\s\S]+)$/);
  if (!match) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: 'Kullanım: /yanitla <İletiNo> <Mesajınız>\nÖrnek: /yanitla 125 Merhaba, teklifinizi onaylıyoruz.',
    });
    return;
  }
  const linked = await resolveTelegramAccounts(docs);
  if (!linked.length) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bağlı posta hesabı bulunamadı.' });
    return;
  }
  const [, accHint, uidRaw, bodyText] = match;
  const uidNum = Number(uidRaw);
  const targetEntry = await chooseAccount(linked, {
    hint: accHint,
    messageUid: uidNum,
    chatId,
  });
  if (!targetEntry) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabı bu sohbete bağlı değil.' });
    return;
  }
  if (!(await userCanSend(targetEntry.uid, targetEntry.accountId))) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabından e-posta gönderme yetkiniz yok.' });
    return;
  }
  try {
    const { deliver } = require('./smtp-mail');
    const original = await readMessage(targetEntry.account, { role: 'inbox', uid: uidNum });
    const toAddr = original.fromEmail || original.from;
    const rawSubj = original.subject || '';
    const replySubj = /^re:/i.test(rawSubj) ? rawSubj : `Re: ${rawSubj}`;
    const result = await deliver(targetEntry.account, {
      mode: 'reply',
      role: 'inbox',
      uid: uidNum,
      to: toAddr,
      cc: '',
      bcc: '',
      subject: replySubj,
      body: bodyText.trim(),
      htmlBody: '',
      attachments: [],
    });
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `✅ <b>Yanıtınız gönderildi!</b>\n<b>Gönderen:</b> ${escapeHtml(targetEntry.account.email)}\n<b>Alıcı:</b> ${escapeHtml(result.accepted.join(', '))}\n<b>Konu:</b> ${escapeHtml(replySubj)}`,
    });
  } catch (err) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: `Yanıt gönderilemedi: ${String((err && err.message) || 'SMTP hatası').slice(0, 180)}`,
    });
  }
}

async function handleSendMailCommand(token, chatId, docs, rawInstruction) {
  const linked = await resolveTelegramAccounts(docs);
  if (!linked.length) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: 'Henüz bağlı posta hesabı yok. Safir Mail ayarlarından bağlantı oluşturun.',
    });
    return;
  }
  let targetEntry = linked[0];
  let instruction = String(rawInstruction || '').trim();

  const senderPrefix = instruction.match(/^([^\s@]+@[^\s@]+)\s*->\s*([\s\S]+)$/);
  if (senderPrefix) {
    const found = linked.find((item) => item.account.email.toLowerCase() === senderPrefix[1].toLowerCase());
    if (found) targetEntry = found;
    instruction = senderPrefix[2].trim();
  }

  let recipientRaw = '';
  let subject = '';
  let body = '';

  if (instruction.includes('|')) {
    const parts = instruction.split('|').map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 3) {
      recipientRaw = parts[0];
      subject = parts[1];
      body = parts.slice(2).join('\n');
    } else if (parts.length === 2) {
      recipientRaw = parts[0];
      body = parts[1];
      subject = body.split(/[.!?\n]/)[0].slice(0, 60) || 'Bilgilendirme';
    }
  } else {
    const clean = instruction.replace(/\s+(?:diye\s+)?(?:mail\s+at|mail\s+gönder|mail\s+gonder|e-posta\s+gönder|gönder|gonder)\.?$/i, '').trim();
    const emailMatch = clean.match(/([^\s@,;<>]+@[^\s@,;<>]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      recipientRaw = emailMatch[1];
      const rest = clean.replace(emailMatch[0], '').replace(/^\s*(?:adresine|kişisine|kisisine|alıcısına)\s*/i, '').trim();
      const sb = rest.match(/^(?:konu|başlık)[:\s]+(.+?)\s+(?:mesaj|içerik|metin)[:\s]+([\s\S]+)$/i);
      if (sb) {
        subject = sb[1].trim();
        body = sb[2].trim();
      } else {
        body = rest;
        subject = body.split(/[.!?\n]/)[0].slice(0, 60) || 'Bilgilendirme';
      }
    }
  }

  if (!recipientRaw || !body) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: [
        '📤 <b>Telegram’dan Mail Gönderme Kullanımı:</b>',
        '',
        '1️⃣ <code>/gonder alici@firma.com | Konu | Mesaj metniniz</code>',
        '2️⃣ <code>/gonder Ahmet Yılmaz | Konu | Mesaj metniniz</code> (Ortak kişi rehberinden bulur)',
        '3️⃣ <code>/gonder satis@sirketim.com -&gt; alici@firma.com | Konu | Mesaj</code> (Belirli hesaptan gönderir)',
      ].join('\n'),
    });
    return;
  }

  let resolvedEmail = recipientRaw;
  if (!resolvedEmail.includes('@')) {
    try {
      const { readSettings } = require('./settings');
      const userSettings = await readSettings(targetEntry.uid);
      const q = recipientRaw.toLocaleLowerCase('tr-TR');
      const matchContact = (userSettings.recent || []).find(
        (c) => (c.name && c.name.toLocaleLowerCase('tr-TR').includes(q))
          || (c.company && c.company.toLocaleLowerCase('tr-TR').includes(q))
          || c.email.toLowerCase().includes(q),
      );
      if (matchContact) {
        resolvedEmail = matchContact.email;
      }
    } catch { /* ignore */ }
  }

  if (!resolvedEmail.includes('@')) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: `"${recipientRaw}" ortak kişi rehberinizde bulunamadı. Lütfen tam e-posta adresini yazın.`,
    });
    return;
  }

  if (!(await userCanSend(targetEntry.uid, targetEntry.accountId))) {
    await telegramCall(token, 'sendMessage', { chat_id: chatId, text: 'Bu posta hesabından e-posta gönderme yetkiniz yok.' });
    return;
  }

  try {
    const { deliver } = require('./smtp-mail');
    const result = await deliver(targetEntry.account, {
      mode: 'new',
      role: 'inbox',
      to: resolvedEmail,
      cc: '',
      bcc: '',
      subject: subject || 'Bilgilendirme',
      body,
      htmlBody: '',
      attachments: [],
    });
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `✅ <b>E-posta başarıyla gönderildi!</b>\n<b>Gönderen:</b> ${escapeHtml(targetEntry.account.email)}\n<b>Alıcı:</b> ${escapeHtml(result.accepted.join(', '))}\n<b>Konu:</b> ${escapeHtml(subject || 'Bilgilendirme')}`,
    });
  } catch (err) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      text: `E-posta gönderilemedi: ${String((err && err.message) || 'SMTP hatası').slice(0, 180)}`,
    });
  }
}

async function userCanRead(uid, accountId) {
  const access = await db().collection('userMailAccess').doc(uid).collection('accounts').doc(accountId).get();
  return canReadAccess(access);
}

async function claimSubscription(ref) {
  const now = admin.firestore.Timestamp.now();
  const until = admin.firestore.Timestamp.fromMillis(Date.now() + LOCK_MS);
  return db().runTransaction(async (transaction) => {
    const snap = await transaction.get(ref);
    if (!snap.exists) return null;
    const data = snap.data();
    if (data.enabled === false || !data.chatId) return null;
    if (data.lockUntil && data.lockUntil.toMillis && data.lockUntil.toMillis() > now.toMillis()) return null;
    transaction.set(ref, { lockUntil: until, lastCheckedAt: now }, { merge: true });
    return data;
  });
}

async function finishSubscription(ref, patch) {
  await ref.set({
    ...patch,
    lockUntil: admin.firestore.FieldValue.delete(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

async function markDelivered(subId, messages) {
  if (!messages.length) return;
  const batch = db().batch();
  const now = admin.firestore.FieldValue.serverTimestamp();
  for (const message of messages.slice(0, 20)) {
    const id = deliveryId(subId, message.uid, message.messageId);
    batch.set(db().collection(DELIVERIES).doc(id), {
      subscriptionId: subId,
      uid: message.uid,
      messageId: message.messageId || '',
      folder: 'inbox',
      status: 'sent',
      sentAt: now,
    }, { merge: true });
  }
  await batch.commit();
}

async function scanSubscription(data, scope = {}) {
  const ref = db().collection(SUBSCRIPTIONS).doc(data.id);
  const claimed = await claimSubscription(ref);
  if (!claimed) return { skipped: true };
  data = { ...claimed, id: data.id };
  try {
    if ((scope.uid && data.uid !== scope.uid)
      || (scope.chatId != null && String(data.chatId) !== String(scope.chatId))) {
      await finishSubscription(ref, {});
      return { skipped: true };
    }
    if (!(await userCanRead(data.uid, data.accountId))) {
      await finishSubscription(ref, { enabled: false, lastError: 'Posta hesabına erişim kaldırıldı.' });
      return { skipped: true };
    }
    const account = await resolveAccount(data.accountId);
    if (!account || account.enabled === false) {
      await finishSubscription(ref, { enabled: false, lastError: 'Posta hesabı artık erişilebilir değil.' });
      return { skipped: true };
    }
    const initialized = data.baselineInitialized === true || Number(data.lastUid || 0) > 0;
    const result = await listNewInboxMessages(account, Number(data.lastUid || 0), { initialized });
    if (result.bootstrapped) {
      await finishSubscription(ref, {
        lastUid: result.lastUid,
        baselineInitialized: true,
        lastError: '',
        consecutiveErrors: 0,
        lastSuccessAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return { skipped: true, bootstrapped: true };
    }
    const messages = result.messages.filter((item) => item.uid > Number(data.lastUid || 0));
    if (!messages.length) {
      await finishSubscription(ref, {
        lastUid: result.lastUid || data.lastUid,
        lastError: '',
        consecutiveErrors: 0,
        lastSuccessAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return { skipped: true };
    }
    return {
      id: data.id,
      ref,
      chatId: data.chatId,
      accountId: data.accountId,
      ownerUid: data.uid,
      accountEmail: account.email,
      messages,
      lastUid: result.lastUid,
      lastMessageId: messages[messages.length - 1].messageId || '',
    };
  } catch (error) {
    const consecutive = Number(data.consecutiveErrors || 0) + 1;
    await finishSubscription(ref, {
      consecutiveErrors: consecutive,
      lastError: consecutive >= IMAP_FAIL_LIMIT
        ? 'Bağlantı kontrolü gerekli'
        : String(error && error.message || 'Posta taraması başarısız.').slice(0, 180),
    });
    return { skipped: true };
  }
}

function shouldNotifyError(row) {
  const last = row.lastUserErrorAt && row.lastUserErrorAt.toMillis ? row.lastUserErrorAt.toMillis() : 0;
  return Date.now() - last > ERROR_NOTIFY_MS;
}

async function applyTelegramFailure(token, chatId, ids, error, rows) {
  const code = Number(error && error.telegramCode) || 0;
  const patch = { lastError: `Telegram: ${String(error.message || 'gönderim başarısız').slice(0, 140)}` };
  if (code === 403) Object.assign(patch, { enabled: false, lastError: 'Telegram botu engellenmiş; bildirimler kapatıldı.' });
  if (code === 401) Object.assign(patch, { lastError: 'Telegram token geçersiz; tarama durduruldu.' });
  await Promise.all(ids.map((id) => db().collection(SUBSCRIPTIONS).doc(id).set({
    ...patch,
    lockUntil: admin.firestore.FieldValue.delete(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true })));
  if ((code === 401 || code === 403) && shouldNotifyError(rows[0] || {})) {
    try {
      if (code !== 403) {
        await telegramCall(token, 'sendMessage', {
          chat_id: chatId,
          text: 'Safir Mail Telegram bildirimi gönderilemedi. Ayarlardan bağlantıyı kontrol edin.',
        });
      }
      await Promise.all(ids.map((id) => db().collection(SUBSCRIPTIONS).doc(id).set({
        lastUserErrorAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true })));
    } catch { /* kullanıcıya hata mesajı da gidemeyebilir */ }
  }
  return { fatal: code === 401 };
}

async function scanAndNotify(token, options = {}) {
  const { uid, chatId } = options;
  // Use one equality filter so scoped tests do not require a composite index.
  const subscriptionsQuery = () => {
    const collection = db().collection(SUBSCRIPTIONS);
    if (uid) return collection.where('uid', '==', uid);
    if (chatId != null) return collection.where('chatId', '==', String(chatId));
    return collection;
  };
  const existingUsers = await subscriptionsQuery().limit(200).get();
  const seenUids = new Set(existingUsers.docs.map((doc) => doc.get('uid')).filter(Boolean));
  if (seenUids.size > 0) {
    await Promise.all(
      [...seenUids].map((targetUid) => syncUserTelegramSubscriptions(targetUid, undefined, { chatId }).catch(() => {}))
    );
  }
  const query = uid || chatId != null ? subscriptionsQuery() : subscriptionsQuery().where('enabled', '==', true);
  const snap = await query.limit(200).get();
  const rows = snap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((row) => row.enabled === true && row.chatId && row.uid && row.accountId
      && (!uid || row.uid === uid) && (chatId == null || String(row.chatId) === String(chatId)));
  const groups = new Map();
  for (let i = 0; i < rows.length; i += SCAN_CONCURRENCY) {
    const batch = await Promise.all(rows.slice(i, i + SCAN_CONCURRENCY).map((row) => scanSubscription(row, { uid, chatId })));
    for (const result of batch) {
      if (!result || result.skipped || !result.chatId || !result.messages || !result.messages.length) continue;
      const group = groups.get(String(result.chatId)) || [];
      group.push(result);
      groups.set(String(result.chatId), group);
    }
  }
  let sent = 0;
  let fatalToken = false;
  for (const [chatId, items] of groups) {
    if (fatalToken) {
      await Promise.all(items.map((item) => finishSubscription(item.ref, {})));
      continue;
    }
    try {
      const digest = buildDigest(items);
      let replyMarkup = null;
      try {
        replyMarkup = await createActionKeyboard(chatId, digest.entries, { replaceIndex: true });
      } catch { /* düğmeler yazılamazsa özet yine gider */ }
      await telegramCallRetry(token, 'sendMessage', {
        chat_id: chatId,
        text: digest.text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      });
      await Promise.all(items.map(async (item) => {
        await markDelivered(item.id, item.messages);
        await finishSubscription(item.ref, {
          lastUid: item.lastUid,
          lastMessageId: item.lastMessageId || '',
          lastError: '',
          consecutiveErrors: 0,
          lastSuccessAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }));
      sent += 1;
    } catch (error) {
      const ids = items.map((item) => item.id);
      const related = rows.filter((row) => String(row.chatId) === String(chatId));
      const outcome = await applyTelegramFailure(token, chatId, ids, error, related);
      if (outcome.fatal) fatalToken = true;
    }
  }
  if (options.notifyIfIdle && sent === 0 && rows.length > 0 && !fatalToken) {
    const chatIds = [...new Set(rows.map((row) => String(row.chatId)))];
    for (const chatId of chatIds) {
      const count = rows.filter((row) => String(row.chatId) === chatId).length;
      try {
        await telegramCallRetry(token, 'sendMessage', {
          chat_id: chatId,
          parse_mode: 'HTML',
          text: `<b>Safir Mail test bildirimi</b>\n\nTelegram bağlantınız çalışıyor.\n<b>İzlenen posta hesabı:</b> ${count}\n<b>Durum:</b> Yeni e-posta özeti gönderilmedi. Posta hesaplarının bağlantı durumunu Safir Mail ayarlarından kontrol edebilirsiniz.`,
        });
        sent += 1;
      } catch { /* devam */ }
    }
  }
  return { checked: rows.length, notifications: sent };
}

async function answerCallback(token, callbackId, text) {
  try {
    await telegramCall(token, 'answerCallbackQuery', {
      callback_query_id: callbackId,
      text: String(text || '').slice(0, 180),
    });
  } catch { /* düğme yanıtı sohbet mesajını engellemez */ }
}

async function handleOperatorText(token, chatId, docs, parsed) {
  if (!parsed) return;
  if (parsed.type === 'send-draft') {
    await handleSendDraft(token, chatId, docs, null);
    return;
  }
  const last = !parsed.messageUid ? await lastDigestItem(chatId) : null;
  const forced = {
    accountId: last && last.accountId,
    hint: parsed.hint,
    messageUid: parsed.messageUid || (last && last.messageUid) || 0,
  };
  if (parsed.type === 'read') await handleReadCommand(token, chatId, docs, '', forced);
  else await handleGrokCommand(token, chatId, docs, '', forced);
}

async function handleCallback(token, callback) {
  const chat = callback && callback.message && callback.message.chat;
  if (!callback || !chat || chat.type !== 'private') {
    if (callback && callback.id) await answerCallback(token, callback.id, 'Bu düğme yalnızca özel sohbette çalışır.');
    return { ok: true };
  }
  const parsed = String(callback.data || '').match(/^t:([oag]):([a-f0-9]{12})$/);
  if (!parsed) {
    await answerCallback(token, callback.id, 'Bu düğme tanınmadı.');
    return { ok: true };
  }
  const action = await loadAction(parsed[2], parsed[1], chat.id);
  if (!action) {
    await answerCallback(token, callback.id, 'Bu düğmenin süresi dolmuş. /son ile yeniden listeleyin.');
    return { ok: true };
  }
  await answerCallback(token, callback.id, parsed[1] === 'a' ? 'Analiz hazırlanıyor' : 'Tamam');
  const query = await db().collection(SUBSCRIPTIONS).where('chatId', '==', String(chat.id)).limit(50).get();
  const forced = { accountId: action.accountId, messageUid: Number(action.messageUid) };
  if (parsed[1] === 'o') await handleReadCommand(token, chat.id, query.docs, '', forced);
  else if (parsed[1] === 'a') await handleGrokCommand(token, chat.id, query.docs, '', forced);
  else await handleSendDraft(token, chat.id, query.docs, action);
  return { ok: true };
}

async function handleWebhook(token, update) {
  if (update && update.callback_query) return handleCallback(token, update.callback_query);
  const message = update && update.message;
  if (!message || !message.chat || message.chat.type !== 'private') return { ok: true };
  const text = String(message.text || '').trim();
  const start = text.match(/^\/start(?:@\S+)?(?:\s+(.+))?$/i);
  if (start) {
    const linked = start[1] ? await bindStartToken(start[1], message.chat) : { ok: false };
    if (linked.ok) {
      await telegramCall(token, 'sendMessage', {
        chat_id: message.chat.id,
        text: `Safir Mail Telegram bildirimleri ${linked.count || 1} posta hesabınız için bağlandı. Bundan sonra gelen yeni e-postalar 30 dakikada bir tek özet olarak gönderilecek. Eski iletiler gönderilmez.`,
      });
    } else {
      await telegramCall(token, 'sendMessage', {
        chat_id: message.chat.id,
        text: start[1]
          ? 'Bağlantı kodu geçersiz veya süresi dolmuş. Safir Mail ayarlarından yeni bağlantı oluşturun.'
          : 'Safir Mail ayarlarından “Tüm hesapları Telegram’a bağla” ile bağlantı oluşturun.',
      });
    }
    return { ok: true };
  }
  const query = await db().collection(SUBSCRIPTIONS).where('chatId', '==', String(message.chat.id)).limit(50).get();
  if (/^\/pause(?:@\S+)?$/i.test(text)) {
    await Promise.all(query.docs.map((doc) => doc.ref.set({ enabled: false, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true })));
    await telegramCall(token, 'sendMessage', { chat_id: message.chat.id, text: 'Safir Mail Telegram bildirimleri duraklatıldı. /resume ile yeniden açabilirsiniz.' });
  } else if (/^\/resume(?:@\S+)?$/i.test(text)) {
    await Promise.all(query.docs.map((doc) => doc.ref.set({ enabled: true, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true })));
    await telegramCall(token, 'sendMessage', { chat_id: message.chat.id, text: 'Safir Mail Telegram bildirimleri devam ediyor.' });
  } else if (/^\/status(?:@\S+)?$/i.test(text)) {
    await telegramCall(token, 'sendMessage', {
      chat_id: message.chat.id,
      text: query.empty
        ? 'Bu Telegram hesabına bağlı Safir Mail hesabı yok.'
        : `Bağlı Safir Mail hesabı: ${query.size}\nDurum: ${query.docs.some((doc) => doc.get('enabled') !== false) ? 'Aktif' : 'Duraklatıldı'}`,
    });
  } else if (/^\/(test|kontrol|tara)(?:@\S+)?$/i.test(text)) {
    if (query.empty) {
      await telegramCall(token, 'sendMessage', {
        chat_id: message.chat.id,
        text: 'Henüz bağlı posta hesabı yok. Safir Mail ayarlarından “Tüm hesapları Telegram’a bağla” ile bağlantı oluşturun.',
      });
      return { ok: true };
    }
    const scanResult = await scanAndNotify(token, { chatId: String(message.chat.id) });
    await telegramCall(token, 'sendMessage', {
      chat_id: message.chat.id,
      text: scanResult.notifications > 0
        ? `Tarama tamamlandı (${scanResult.checked} hesap kontrol edildi, yeni e-posta özeti yukarıda gönderildi).`
        : `Tarama tamamlandı (${scanResult.checked} aktif hesap kontrol edildi). Yeni özet gönderilmedi. Bildirim durumunu /status ile kontrol edebilirsiniz.`,
    });
  } else if (/^\/(son|mailler|liste)(?:@\S+)?$/i.test(text)) {
    await handleListRecentCommand(token, message.chat.id, query.docs);
  } else if (/^\/oku(?:@\S+)?(?:\s+([\s\S]+))?$/i.test(text)) {
    const m = text.match(/^\/oku(?:@\S+)?(?:\s+([\s\S]+))?$/i);
    await handleReadCommand(token, message.chat.id, query.docs, m ? m[1] : '');
  } else if (/^\/(yanitla|cevapla|reply)(?:@\S+)?(?:\s+([\s\S]+))?$/i.test(text)) {
    const m = text.match(/^\/(yanitla|cevapla|reply)(?:@\S+)?(?:\s+([\s\S]+))?$/i);
    await handleReplyCommand(token, message.chat.id, query.docs, m ? m[2] : '');
  } else if (/^\/(gonder|mail|yaz|send)(?:@\S+)?(?:\s+([\s\S]+))?$/i.test(text)) {
    const m = text.match(/^\/(gonder|mail|yaz|send)(?:@\S+)?(?:\s+([\s\S]+))?$/i);
    await handleSendMailCommand(token, message.chat.id, query.docs, m ? m[2] : '');
  } else if (!text.startsWith('/') && /(?:mail\s+at|mail\s+gönder|mail\s+gonder|e-posta\s+gönder)\.?$/i.test(text)) {
    await handleSendMailCommand(token, message.chat.id, query.docs, text);
  } else if (/^\/(grok|analiz|ai)(?:@\S+)?(?:\s+([\s\S]+))?$/i.test(text)) {
    const m = text.match(/^\/(grok|analiz|ai)(?:@\S+)?(?:\s+([\s\S]+))?$/i);
    await handleGrokCommand(token, message.chat.id, query.docs, m ? m[2] : '');
  } else if (/^\/help(?:@\S+)?$/i.test(text)) {
    await telegramCall(token, 'sendMessage', {
      chat_id: message.chat.id,
      text: [
        '/start - Safir Mail ayarlarından oluşturduğunuz bağlantıyla hesapları bağlayın',
        '/test - Bağlı hesapları hemen kontrol et',
        '/status - Bildirim durumunu göster',
        '/pause - Bildirimleri duraklat',
        '/resume - Bildirimleri devam ettir',
        '/son - Son iletileri listele',
        '/oku 125 - İletiyi oku',
        '/analiz 125 - OpenAI analizi ve yanıt taslağı',
        '/yanitla 125 mesajınız - Kendi metninizle yanıtla',
        '/gonder alici@firma.com | Konu | Mesaj - Yeni e-posta',
        'Düz yazı: son maili oku, 125 analiz, bu taslağı gönder',
        'Özet mesajındaki Oku, Analiz ve Gönder düğmeleri aynı işi yapar. Gönder, taslak hazır olmadan e-posta yollamaz.',
        '/help - Yardım',
      ].join('\n'),
    });
  } else {
    const parsed = parseOperatorText(text);
    if (parsed) await handleOperatorText(token, message.chat.id, query.docs, parsed);
  }
  return { ok: true };
}

async function sendTestNotification(uid, botToken) {
  const token = String(botToken || '').trim();
  if (!token) throw publicError(503, 'Telegram bot henüz yapılandırılmamış.');
  await ensureWebhook(token);
  await syncUserTelegramSubscriptions(uid);
  const snap = await db().collection(SUBSCRIPTIONS).where('uid', '==', uid).limit(50).get();
  const chatDoc = snap.docs.find((doc) => doc.get('chatId'));
  if (!chatDoc) {
    throw publicError(400, 'Telegram hesabınız henüz bağlı değil. Safir Mail ayarlarından “Tüm hesapları Telegram’a bağla” ile bağlantı oluşturun.');
  }
  const chatId = String(chatDoc.get('chatId'));
  const scanResult = await scanAndNotify(token, { uid, chatId });
  if (scanResult.notifications === 0) {
    await telegramCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `<b>Safir Mail test bildirimi</b>\n\nTelegram bağlantınız çalışıyor.\n<b>Taranan aktif hesap:</b> ${scanResult.checked}\n<b>Durum:</b> Yeni e-posta özeti gönderilmedi. Posta hesaplarının bağlantı durumunu Safir Mail ayarlarından kontrol edebilirsiniz.`,
    });
  }
  return { ok: true, checked: scanResult.checked, notifications: scanResult.notifications, subscriptions: await listSubscriptions(uid) };
}

module.exports = {
  createLink,
  listSubscriptions,
  syncUserTelegramSubscriptions,
  setSubscriptionEnabled,
  unlinkSubscription,
  sendTestNotification,
  handleWebhook,
  scanAndNotify,
  telegramCall,
  formatDigest,
  parseOperatorText,
  resolveDigestAccount,
  webhookSecretFromToken,
  webhookUrl,
  ensureWebhook,
  tokenValue,
  bindStartToken,
};
