const { createHash, randomBytes } = require('node:crypto');
const express = require('express');
const multer = require('multer');
const admin = require('./firestore-db').withDatabase(require('firebase-admin'));
const { publicError, toClient } = require('./errors');
const { allow, clientIp } = require('./rate');
const { listMessages, inboxPreview, readMessage, readAttachment, setSeen, setFlagged, deleteMessage, moveMessage, applyBulk, readRawMessage, listAllFolders, createCustomFolder, searchAcrossAccounts } = require('./imap-mail');
const { deliver } = require('./smtp-mail');
const { notifyPublicLead } = require('./lead-notify');
const { upsertUser, maybeBootstrap, listAuthorized, listAuthorizedWithSecrets, requireAccount, canCreateMailbox, assertActiveStaffUser, requireAdmin } = require('./access');
const { getAdminOverview, inviteUser, acceptInvitations, setUserAccess } = require('./admin-management');
const { createMailbox, updateMailboxName, testMailboxConnection, setMailboxEnabled, removeMailboxAccess } = require('./create-mailbox');
const { readSettings, writeSettings, rememberRecipients, rememberMessagesContacts, sortAccounts } = require('./settings');
const { allowShared } = require('./rate-store');
const { createLink, listSubscriptions, syncUserTelegramSubscriptions, setSubscriptionEnabled, unlinkSubscription, sendTestNotification } = require('./telegram');
const {
  cleanFilename,
  cleanContentType,
  attachmentId,
  stageAttachment,
  getStagedAttachments,
  deleteStagedAttachment,
} = require('./attachments');
const {
  generateTrackingId,
  TRANSPARENT_PIXEL_GIF,
  createTrackingRecord,
  recordOpen,
  getTrackingSummary,
} = require('./tracking');
const {
  getMailboxQuota,
  bulkArchive,
  archiveSingleMessageDirect,
  listArchivedMessages,
  readArchivedMessage,
  readArchivedAttachment,
  setArchivedSeen,
  setArchivedFlagged,
  restoreArchivedToInbox,
} = require('./mail-archive');
const {
  analyzeEmailWithGrok,
  updateAiDraftStatus,
  listFollowUpQueue,
  saveCorporateProfile,
  deleteCorporateProfile,
  getAiSystemStatus,
  updateAiSystemSettings,
  generateQuickReplies,
  findUnansweredQuotes,
  generateQuoteFollowUpDraft,
  composeAssistWithAi,
} = require('./grok-ai');
const {
  listScheduledEmails,
  scheduleEmails,
  cancelScheduledEmail,
  sendScheduledEmailNow,
} = require('./scheduled-mail');

const ALLOWED_ORIGINS = new Set([
  'https://www.stilasansor.com.tr',
  'https://stilasansor.com.tr',
  'https://stilasansor.web.app',
  'https://stilasansor.firebaseapp.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

function isMailFolder(value) {
  return value === 'inbox' || value === 'sent' || value === 'archive' || value === 'trash' || value === 'spam';
}

function bulkActionOf(value) {
  const action = String(value || '');
  if (!['seen', 'unseen', 'star', 'unstar', 'delete', 'move', 'empty'].includes(action)) {
    throw publicError(400, 'İşlem geçersiz.');
  }
  return action;
}

function draftTime(value) {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Date.parse(value) || 0;
  if (value instanceof Date) return value.getTime();
  if (typeof value.toDate === 'function') {
    try { return value.toDate().getTime() || 0; } catch { return 0; }
  }
  return 0;
}

function roleOf(value) {
  const role = String(value || 'inbox');
  if (!isMailFolder(role)) throw publicError(400, 'Klasör geçersiz.');
  return role;
}

function uidOf(value) {
  const uid = Number(value);
  if (!Number.isInteger(uid) || uid <= 0 || uid > 4294967295) throw publicError(404, 'İleti bulunamadı.');
  return uid;
}

function cursorOf(value) {
  if (value == null || value === '') return null;
  const uid = Number(value);
  if (!Number.isInteger(uid) || uid <= 0) throw publicError(400, 'Sayfa geçersiz.');
  return uid;
}

function queryOf(value) {
  const query = String(value || '').replace(/[\r\n\0]/g, '').trim();
  if (!query) return '';
  if (query.length < 2 || query.length > 160) throw publicError(400, 'Arama ifadesi geçersiz.');
  return query;
}

function draftIdOf(value) {
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(String(value || ''))) throw publicError(400, 'Taslak geçersiz.');
  return String(value);
}

function textField(value, max) {
  return String(value || '').replace(/[\r\n]/g, ' ').trim().slice(0, max);
}

function sourceAttachmentOf(item) {
  const source = item && item.source;
  if (!source || source.folder == null) return null;
  const index = Number(source.index);
  if (!Number.isInteger(index) || index < 0) throw publicError(400, 'Ek bilgisi geçersiz.');
  return {
    filename: cleanFilename(item.filename),
    contentType: cleanContentType(item.contentType),
    size: Number(item.size) || 0,
    source: {
      folder: roleOf(source.folder),
      uid: uidOf(source.uid),
      index,
      ...(source.accountId ? { accountId: String(source.accountId) } : {}),
    },
  };
}

function draftAttachmentsOf(value) {
  if (value == null || value === '') return [];
  if (!Array.isArray(value)) throw publicError(400, 'Ek bilgisi geçersiz.');
  return value.map((item) => {
    const sourced = sourceAttachmentOf(item);
    if (sourced) return sourced;
    return {
      id: attachmentId(item),
      filename: cleanFilename(item && item.filename),
      contentType: cleanContentType(item && item.contentType),
      size: Number(item && item.size) || 0,
    };
  });
}

async function resolveSendAttachments(account, uid, listed) {
  const staged = listed.filter((item) => item.id);
  const sourced = listed.filter((item) => item.source);
  const files = [];
  if (staged.length) {
    files.push(...await getStagedAttachments({ uid, accountId: account.id, ids: staged.map((item) => item.id) }));
  }
  for (const item of sourced) {
    const sourceAccId = item.source && item.source.accountId;
    const targetAccount = (sourceAccId && sourceAccId !== account.id)
      ? await requireAccount(uid, sourceAccId, 'read')
      : account;
    let file;
    if (item.source.folder === 'archive') {
      try {
        file = await readArchivedAttachment(targetAccount.id, item.source.uid, item.source.index);
      } catch {
        file = await readAttachment(targetAccount, {
          role: item.source.folder,
          uid: item.source.uid,
          index: item.source.index,
        });
      }
    } else {
      file = await readAttachment(targetAccount, {
        role: item.source.folder,
        uid: item.source.uid,
        index: item.source.index,
      });
    }
    files.push({
      filename: item.filename || file.filename,
      contentType: file.contentType,
      content: Buffer.isBuffer(file && file.content) ? file.content : Buffer.from(file.content),
    });
  }
  return files;
}

const receiveFile = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fields: 4, fileSize: 8 * 1024 * 1024 },
  defParamCharset: 'utf8',
  streamHandler(req, parser) {
    // Firebase Functions has already consumed the stream and kept its bytes here.
    if (Buffer.isBuffer(req.rawBody)) parser.end(req.rawBody);
    else req.pipe(parser);
  },
}).single('file');

function createApp(options = {}) {
  const getTelegramBotToken = typeof options.getTelegramBotToken === 'function'
    ? options.getTelegramBotToken
    : () => String(process.env.TELEGRAM_BOT_TOKEN || '');
  const notifyLead = typeof options.notifyPublicLead === 'function'
    ? options.notifyPublicLead
    : notifyPublicLead;
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    const origin = req.get('origin');
    if (origin) {
      if (!ALLOWED_ORIGINS.has(origin)) return res.status(403).json({ error: 'İstek reddedildi' });
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Content-Disposition');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    }
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.path === '/' || req.path === '/api/health') return next();
    if (!allow(`ip:${clientIp(req)}`, 2400, 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla istek. Biraz bekleyin.' });
    }
    return next();
  });

  const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

  async function requireUser(req, res, next) {
    try {
      const header = req.get('authorization') || '';
      const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
      if (!token) return res.status(401).json({ error: 'Oturum geçersiz' });
      const decoded = await admin.auth().verifyIdToken(token);
      const emulator = process.env.FUNCTIONS_EMULATOR === 'true';
      if (!emulator && !decoded.email_verified) {
        return res.status(403).json({ error: 'E-posta adresinizi doğrulayın.' });
      }
      const sendLimit = req.method === 'POST' && req.path.endsWith('/send');
      if (!allow(`uid:${decoded.uid}:${sendLimit ? 'send' : 'api'}`, sendLimit ? 300 : 1800, 60 * 1000)) {
        return res.status(429).json({ error: 'Çok fazla istek. Biraz bekleyin.' });
      }
      const userObj = {
        uid: decoded.uid,
        email: decoded.email || '',
        name: decoded.name || '',
        emailVerified: Boolean(decoded.email_verified),
        mailAdmin: decoded.mailAdmin === true,
        stilasansorRole: typeof decoded.stilasansorRole === 'string' ? decoded.stilasansorRole : '',
      };
      const resolvedStaffRole = await assertActiveStaffUser(userObj);
      if (!userObj.stilasansorRole && resolvedStaffRole) {
        userObj.stilasansorRole = resolvedStaffRole;
      }
      req.user = userObj;
      return next();
    } catch (err) {
      if (err && err.public) return res.status(err.status || 403).json({ error: err.message });
      return res.status(401).json({ error: 'Oturum geçersiz' });
    }
  }

  app.get('/', (_req, res) => {
    res.status(200).send('ok');
  });
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/session', requireUser, wrap(async (req, res) => {
    const settingsRead = readSettings(req.user.uid);
    settingsRead.catch(() => {});
    await Promise.all([upsertUser(req.user), maybeBootstrap(req.user), acceptInvitations(req.user).catch(() => {})]);
    const [accounts, settings] = await Promise.all([listAuthorized(req.user.uid), settingsRead]);
    res.json({
      user: { email: req.user.email, displayName: req.user.name || '' },
      accounts: sortAccounts(accounts, settings),
      settings,
      canAddMailbox: canCreateMailbox(req.user),
    });
  }));

  app.get('/api/accounts', requireUser, wrap(async (req, res) => {
    const [accounts, settings] = await Promise.all([
      listAuthorized(req.user.uid),
      readSettings(req.user.uid),
    ]);
    res.json({ accounts: sortAccounts(accounts, settings) });
  }));

  app.post('/api/accounts', requireUser, wrap(async (req, res) => {
    if (!canCreateMailbox(req.user)) throw publicError(403, 'Posta hesabı eklemek için yönetici yetkisi gerekiyor.');
    if (!allow(`uid:${req.user.uid}:mailbox`, 40, 60 * 60 * 1000)
      || !(await allowShared(`mailbox:${req.user.uid}`, 40, 60 * 60 * 1000))) {
      return res.status(429).json({ error: 'Hesap ekleme sınırı doldu. Bir saat sonra tekrar deneyin.' });
    }
    const account = await createMailbox(req.user, req.body || {});
    try { await syncUserTelegramSubscriptions(req.user.uid); } catch { /* devam */ }
    res.json({ account });
  }));

  app.put('/api/accounts/:accountId', requireUser, wrap(async (req, res) => {
    const body = req.body || {};
    if (body.enabled === true || body.enabled === false) {
      const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
      const updated = await setMailboxEnabled(account, body.enabled);
      return res.json({ account: updated });
    }
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    const updated = await updateMailboxName(account, body.displayName);
    res.json({ account: updated });
  }));

  app.post('/api/accounts/:accountId/test', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'read', { allowDisabled: true });
    if (!allow(`uid:${req.user.uid}:test`, 8, 10 * 60 * 1000)
      || !(await allowShared(`test:${req.user.uid}`, 8, 10 * 60 * 1000))) {
      return res.status(429).json({ error: 'Bağlantı testi sınırı doldu. Biraz bekleyin.' });
    }
    res.json(await testMailboxConnection(account));
  }));

  app.delete('/api/accounts/:accountId', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    res.json(await removeMailboxAccess(req.user, account));
  }));

  app.get('/api/accounts/:accountId/messages', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId);
    const folder = roleOf(req.query.folder);
    if (folder === 'archive') {
      try {
        const archived = await listArchivedMessages(account.id, {
          cursor: req.query.cursor,
          query: req.query.q,
          unseenOnly: req.query.unseen === '1',
          limit: 50,
        });
        const unseenCount = archived.messages.filter((m) => !m.seen).length;
        return res.json({
          messages: archived.messages,
          nextCursor: archived.nextCursor,
          unseen: null,
          folderUnseen: unseenCount,
          inboxUnseen: null,
          total: archived.total,
          isFirebaseArchive: true,
        });
      } catch (err) {
        // IMAP arşiv klasörü denemesine geç
      }
    }
    const data = await listMessages(account, {
      role: folder,
      cursor: cursorOf(req.query.cursor),
      query: queryOf(req.query.q),
      unseenOnly: req.query.unseen === '1',
      fresh: req.query.fresh === '1',
    });
    rememberMessagesContacts(req.user.uid, data && data.messages, account.email, roleOf(req.query.folder) === 'sent').catch(() => undefined);
    res.json(data);
  }));

  app.get('/api/accounts/:accountId/preview', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId);
    const previewData = await inboxPreview(account, {
      limit: Number(req.query.limit) || 4,
      fresh: req.query.fresh === '1',
    });
    rememberMessagesContacts(req.user.uid, previewData && previewData.messages, account.email, false).catch(() => undefined);
    res.json(previewData);
  }));

  app.get('/api/accounts/:accountId/messages/:uid/attachments/:index', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId);
    const index = Number(req.params.index);
    if (!Number.isInteger(index) || index < 0) throw publicError(404, 'Ek bulunamadı.');
    const folder = roleOf(req.query.folder);
    if (folder === 'archive') {
      try {
        const targetId = req.query.archiveId || uidOf(req.params.uid);
        const file = await readArchivedAttachment(account.id, targetId, index);
        const ascii = file.filename.replace(/[^\w.\- ]+/g, '_') || 'ek';
        res.setHeader('Content-Type', file.contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`);
        res.setHeader('Content-Length', file.content.length);
        res.setHeader('Cache-Control', 'private, max-age=86400, immutable');
        return res.send(file.content);
      } catch (err) {
        // IMAP eklenti okumasına geç
      }
    }
    const file = await readAttachment(account, {
      role: folder,
      uid: uidOf(req.params.uid),
      index,
    });
    const content = Buffer.isBuffer(file.content) ? file.content : Buffer.from(file.content);
    const ascii = file.filename.replace(/[^\w.\- ]+/g, '_') || 'ek';
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`);
    res.setHeader('Content-Length', content.length);
    res.setHeader('Cache-Control', 'private, max-age=86400, immutable');
    res.send(content);
  }));

  app.get('/api/accounts/:accountId/messages/:uid', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId);
    const folder = roleOf(req.query.folder);
    if (folder === 'archive') {
      try {
        const targetId = req.query.archiveId || uidOf(req.params.uid);
        const msg = await readArchivedMessage(account.id, targetId);
        rememberMessagesContacts(req.user.uid, [msg], account.email, false).catch(() => undefined);
        return res.json(msg);
      } catch (err) {
        // IMAP ileti okumasına geç
      }
    }
    const message = await readMessage(account, {
      role: folder,
      uid: uidOf(req.params.uid),
      ensureSeen: req.query.markSeen === '1',
    });
    rememberMessagesContacts(req.user.uid, [message], account.email, roleOf(req.query.folder) === 'sent').catch(() => undefined);
    res.json(message);
  }));

  app.get('/api/accounts/:accountId/messages/:uid/raw', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId);
    const folder = roleOf(req.query.folder);
    const uid = uidOf(req.params.uid);
    const rawBuffer = await readRawMessage(account, { role: folder, uid });
    res.setHeader('Content-Type', 'message/rfc822');
    res.setHeader('Content-Disposition', `attachment; filename="message-${uid}.eml"`);
    res.setHeader('Content-Length', rawBuffer.length);
    res.setHeader('Cache-Control', 'private, max-age=86400, immutable');
    res.send(rawBuffer);
  }));

  app.get('/api/accounts/:accountId/folders', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId);
    const folders = await listAllFolders(account);
    res.json({ folders });
  }));

  app.post('/api/accounts/:accountId/folders', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    const name = String(req.body && req.body.name || '').trim();
    if (!name) throw publicError(400, 'Klasör adı gereklidir.');
    const result = await createCustomFolder(account, name);
    res.json(result);
  }));

  app.post('/api/accounts/:accountId/messages/:uid/quick-replies', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'read');
    if (!allow(`uid:${req.user.uid}:grok`, 30, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla AI analiz isteği. Biraz bekleyin.' });
    }
    const folder = roleOf(req.query.folder);
    const uid = uidOf(req.params.uid);
    const message = await readMessage(account, { role: folder, uid });
    const replies = await generateQuickReplies(account, message);
    const list = Array.isArray(replies)
      ? replies
      : [replies?.positive?.body, replies?.inquiry?.body, replies?.decline?.body].filter(Boolean);
    res.json(Array.isArray(replies) ? { replies } : { ...replies, replies: list });
  }));

  app.post('/api/accounts/:accountId/messages/:uid/seen', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    const folder = roleOf(req.body && req.body.folder);
    const seen = !(req.body && req.body.seen === false);
    if (folder === 'archive') {
      await setArchivedSeen(account.id, uidOf(req.params.uid), seen);
      return res.json({ ok: true });
    }
    await setSeen(account, {
      role: folder,
      uid: uidOf(req.params.uid),
      seen,
    });
    res.json({ ok: true });
  }));

  app.post('/api/accounts/:accountId/messages/:uid/delete', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    const folder = roleOf(req.body && req.body.folder);
    if (folder === 'archive') {
      throw publicError(403, 'Firebase arşivindeki iletiler veri kaybını önlemek için silinemez (Salt Okunur Koruma).');
    }
    const result = await deleteMessage(account, {
      role: folder,
      uid: uidOf(req.params.uid),
    });
    res.json({ ok: true, permanent: Boolean(result && result.permanent) });
  }));

  app.post('/api/accounts/:accountId/messages/:uid/flag', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    const folder = roleOf(req.body && req.body.folder);
    const flagged = !(req.body && req.body.flagged === false);
    if (folder === 'archive') {
      await setArchivedFlagged(account.id, uidOf(req.params.uid), flagged);
      return res.json({ ok: true });
    }
    await setFlagged(account, {
      role: folder,
      uid: uidOf(req.params.uid),
      flagged,
    });
    res.json({ ok: true });
  }));

  app.post('/api/accounts/:accountId/messages/:uid/move', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    const sourceFolder = roleOf(req.body && req.body.folder);
    const destination = roleOf(req.body && req.body.destination);
    if (sourceFolder === 'archive') {
      if (destination === 'archive') return res.json({ ok: true });
      await restoreArchivedToInbox(account, uidOf(req.params.uid), destination);
      return res.json({ ok: true, restored: true });
    }
    if (destination === 'archive') {
      const result = await archiveSingleMessageDirect(account, {
        role: sourceFolder,
        uid: uidOf(req.params.uid),
      });
      return res.json({ ok: true, archived: true, result });
    }
    await moveMessage(account, {
      role: sourceFolder,
      uid: uidOf(req.params.uid),
      destination,
    });
    res.json({ ok: true });
  }));

  app.post('/api/accounts/:accountId/messages/bulk', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    const body = req.body || {};
    const folder = roleOf(body.folder);
    const action = bulkActionOf(body.action);
    if (folder === 'archive') {
      if (action === 'delete' || action === 'empty') {
        throw publicError(403, 'Firebase arşivindeki iletiler veri kaybını önlemek için silinemez (Salt Okunur Koruma).');
      }
      const uids = Array.isArray(body.uids) ? body.uids.map(Number).filter((u) => Number.isInteger(u) && u > 0) : [];
      if (action === 'seen' || action === 'unseen') {
        for (const u of uids) await setArchivedSeen(account.id, u, action === 'seen');
        return res.json({ ok: true, count: uids.length });
      }
      if (action === 'star' || action === 'unstar') {
        for (const u of uids) await setArchivedFlagged(account.id, u, action === 'star');
        return res.json({ ok: true, count: uids.length });
      }
      if (action === 'move') {
        const dest = roleOf(body.destination);
        if (dest === 'archive') return res.json({ ok: true, count: 0 });
        for (const u of uids) await restoreArchivedToInbox(account, u, dest);
        return res.json({ ok: true, count: uids.length });
      }
      throw publicError(400, 'İşlem geçersiz.');
    }
    if (action === 'move' && body.destination === 'archive') {
      const result = await bulkArchive(account, {
        role: folder,
        uids: body.uids,
      });
      if (result.archivedCount === 0 && Array.isArray(result.errors) && result.errors.length > 0) {
        throw publicError(502, 'İletiler arşivlenemedi.');
      }
      return res.json({ ok: true, count: result.archivedCount, archived: true, ...result });
    }
    res.json(await applyBulk(account, {
      role: folder,
      uids: body.uids,
      action,
      destination: action === 'move' ? roleOf(body.destination) : undefined,
    }));
  }));

  app.get('/api/accounts/:accountId/quota', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'read');
    res.json(await getMailboxQuota(account));
  }));

  app.post('/api/accounts/:accountId/archive/run', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'manage');
    res.json(await bulkArchive(account, req.body || {}));
  }));

  app.get('/api/accounts/:accountId/archive/messages', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'read');
    res.json(await listArchivedMessages(account.id, req.query || {}));
  }));

  app.get('/api/accounts/:accountId/archive/messages/:archiveId', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'read');
    res.json(await readArchivedMessage(account.id, req.params.archiveId));
  }));

  app.get('/api/accounts/:accountId/archive/messages/:archiveId/attachments/:index', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'read');
    const index = Number(req.params.index);
    if (!Number.isInteger(index) || index < 0) throw publicError(404, 'Ek bulunamadı.');
    const file = await readArchivedAttachment(account.id, req.params.archiveId, index);
    const ascii = file.filename.replace(/[^\w.\- ]+/g, '_') || 'ek';
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`);
    res.send(file.content);
  }));

  app.post('/api/accounts/:accountId/attachments', requireUser, (req, res, next) => {
    receiveFile(req, res, (err) => (err ? next(err) : next()));
  }, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'send');
    const file = req.file;
    if (!file || !file.buffer || !file.buffer.length) throw publicError(400, 'Ek bilgisi geçersiz.');
    const staged = await stageAttachment({
      uid: req.user.uid,
      accountId: account.id,
      filename: file.originalname,
      contentType: file.mimetype,
      content: file.buffer,
    });
    res.json(staged);
  }));

  app.delete('/api/accounts/:accountId/attachments/:id', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'send');
    await deleteStagedAttachment({ uid: req.user.uid, accountId: account.id, id: req.params.id });
    res.json({ ok: true });
  }));

  app.post('/api/accounts/:accountId/send', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'send');
    if (!(await allowShared(`send:${req.user.uid}`, 300, 10 * 60 * 1000))) {
      return res.status(429).json({ error: 'Çok fazla gönderim. Biraz bekleyin.' });
    }
    const body = req.body || {};
    const mode = body.mode === 'reply' ? 'reply' : body.mode === 'forward' ? 'forward' : 'new';
    const listed = draftAttachmentsOf(body.attachments);
    const attachmentAccount = body.attachmentAccountId && String(body.attachmentAccountId) !== account.id
      ? await requireAccount(req.user.uid, String(body.attachmentAccountId), 'send')
      : account;
    const files = listed.length ? await resolveSendAttachments(attachmentAccount, req.user.uid, listed) : [];
    const shouldTrack = Boolean(body.track);
    const trackingId = shouldTrack ? generateTrackingId() : undefined;
    const rawReplyUid = String(body.uid || '').trim();
    const replyUid = mode === 'reply'
      ? (/^arc_[A-Za-z0-9_-]{4,80}$/.test(rawReplyUid) ? rawReplyUid : uidOf(rawReplyUid))
      : undefined;
    const result = await deliver(account, {
      mode,
      role: roleOf(body.folder),
      uid: replyUid,
      to: body.to,
      cc: body.cc,
      bcc: body.bcc,
      subject: body.subject,
      body: body.body,
      htmlBody: body.htmlBody,
      attachments: files,
      trackingId,
    });
    if (result.ok) {
      if (trackingId) {
        await createTrackingRecord({
          trackingId,
          uid: req.user.uid,
          accountId: account.id,
          subject: body.subject,
          recipients: result.accepted || [],
        }).catch(() => undefined);
      }
      await rememberRecipients(req.user.uid, result.accepted).catch(() => undefined);
      if (body.keepAttachments !== true) {
        await Promise.all(listed.filter((file) => file.id).map((file) => deleteStagedAttachment({
          uid: req.user.uid,
          accountId: attachmentAccount.id,
          id: file.id,
        }).catch(() => undefined)));
      }
    }
    res.json(result);
  }));

  app.get('/api/accounts/:accountId/tracking', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'read');
    const summary = await getTrackingSummary(req.user.uid, account.id);
    res.json({ tracking: summary });
  }));

  app.get('/api/track/open/:trackingId.png', wrap(async (req, res) => {
    const trackingId = String(req.params.trackingId || '').replace(/\.png$/, '');
    const userAgent = req.get('user-agent') || '';
    if (trackingId) {
      recordOpen(trackingId, { userAgent }).catch(() => undefined);
    }
    res.setHeader('Content-Type', 'image/gif');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    return res.end(TRANSPARENT_PIXEL_GIF);
  }));

  app.get('/api/drafts', requireUser, wrap(async (req, res) => {
    const accountId = req.query.accountId ? String(req.query.accountId) : '';
    if (accountId) await requireAccount(req.user.uid, accountId);
    let draftQuery = admin.firestore().collection('drafts').doc(req.user.uid).collection('drafts');
    if (accountId) draftQuery = draftQuery.where('accountId', '==', accountId);
    const snap = await draftQuery.limit(80).get();
    const drafts = snap.docs
      .map((doc) => ({ id: doc.id, ...doc.data(), updatedAt: doc.get('updatedAt') && doc.get('updatedAt').toDate ? doc.get('updatedAt').toDate().toISOString() : null }))
      .filter((draft) => !accountId || draft.accountId === accountId)
      .sort((a, b) => draftTime(b.updatedAt) - draftTime(a.updatedAt))
      .slice(0, 40)
      .map((draft) => ({
        id: draft.id,
        accountId: draft.accountId || '',
        to: draft.to || '',
        cc: draft.cc || '',
        bcc: draft.bcc || '',
        subject: draft.subject || '',
        body: draft.body || '',
        attachments: Array.isArray(draft.attachments) ? draft.attachments : [],
        mode: draft.mode === 'forward' ? 'forward' : (draft.replyUid && isMailFolder(draft.replyFolder) ? 'reply' : 'new'),
        replyUid: draft.replyUid && isMailFolder(draft.replyFolder) ? draft.replyUid : null,
        replyFolder: draft.replyUid && isMailFolder(draft.replyFolder) ? draft.replyFolder : null,
        updatedAt: draft.updatedAt,
      }));
    res.json({ drafts });
  }));

  app.put('/api/drafts/:draftId', requireUser, wrap(async (req, res) => {
    const draftId = draftIdOf(req.params.draftId);
    const body = req.body || {};
    const accountId = String(body.accountId || '');
    await requireAccount(req.user.uid, accountId);
    const replyUid = body.replyUid ? uidOf(body.replyUid) : null;
    if (replyUid && !isMailFolder(body.replyFolder)) {
      throw publicError(400, 'Yanıtın kaynak klasörü geçersiz.');
    }
    const record = {
      accountId,
      to: textField(body.to, 250000),
      cc: textField(body.cc, 250000),
      bcc: textField(body.bcc, 250000),
      subject: textField(body.subject, 500),
      body: String(body.body || '').slice(0, 100000),
      attachments: draftAttachmentsOf(body.attachments),
      mode: body.mode === 'forward' ? 'forward' : (replyUid ? 'reply' : 'new'),
      replyUid,
      replyFolder: replyUid ? body.replyFolder : null,
      inReplyTo: '',
      references: '',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    await admin.firestore().collection('drafts').doc(req.user.uid).collection('drafts').doc(draftId).set(record, { merge: true });
    res.json({ ok: true, id: draftId });
  }));

  app.delete('/api/drafts/:draftId', requireUser, wrap(async (req, res) => {
    const draftId = draftIdOf(req.params.draftId);
    await admin.firestore().collection('drafts').doc(req.user.uid).collection('drafts').doc(draftId).delete();
    res.json({ ok: true });
  }));

  app.get('/api/settings', requireUser, wrap(async (req, res) => {
    res.json({ settings: await readSettings(req.user.uid) });
  }));

  app.put('/api/settings', requireUser, wrap(async (req, res) => {
    res.json({ settings: await writeSettings(req.user.uid, req.body || {}) });
  }));

  app.get('/api/telegram/status', requireUser, wrap(async (req, res) => {
    let subscriptions;
    try { subscriptions = await syncUserTelegramSubscriptions(req.user.uid); }
    catch { subscriptions = await listSubscriptions(req.user.uid); }
    res.json({ subscriptions });
  }));

  app.post('/api/telegram/link', requireUser, wrap(async (req, res) => {
    const accountId = String(req.body && req.body.accountId || '').trim();
    if (accountId && accountId !== 'all') {
      await requireAccount(req.user.uid, accountId, 'read');
    }
    res.json(await createLink(req.user.uid, accountId || 'all', getTelegramBotToken()));
  }));

  app.post('/api/telegram/test', requireUser, wrap(async (req, res) => {
    if (!allow(`uid:${req.user.uid}:tgtest`, 6, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla test isteği. Biraz bekleyin.' });
    }
    res.json(await sendTestNotification(req.user.uid, getTelegramBotToken()));
  }));

  app.put('/api/telegram/subscriptions/:accountId', requireUser, wrap(async (req, res) => {
    const accountId = String(req.params.accountId || '');
    await requireAccount(req.user.uid, accountId, 'read');
    const enabled = req.body && req.body.enabled === true;
    res.json({ subscription: await setSubscriptionEnabled(req.user.uid, accountId, enabled) });
  }));

  app.delete('/api/telegram/subscriptions/:accountId', requireUser, wrap(async (req, res) => {
    const accountId = String(req.params.accountId || '');
    await requireAccount(req.user.uid, accountId, 'read');
    res.json(await unlinkSubscription(req.user.uid, accountId));
  }));

  app.get('/api/admin/overview', requireUser, wrap(async (req, res) => {
    res.json(await getAdminOverview(req.user));
  }));

  app.post('/api/admin/invitations', requireUser, wrap(async (req, res) => {
    res.json(await inviteUser(req.user, req.body || {}));
  }));

  app.put('/api/admin/access', requireUser, wrap(async (req, res) => {
    res.json(await setUserAccess(req.user, req.body || {}));
  }));

  app.get('/api/messages/search', requireUser, wrap(async (req, res) => {
    if (!allow(`uid:${req.user.uid}:gsearch`, 20, 5 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla küresel arama isteği. Biraz bekleyin.' });
    }
    const q = queryOf(req.query.q);
    if (!q) throw publicError(400, 'Arama ifadesi en az 2 karakter olmalıdır.');
    const folder = req.query.folder ? roleOf(req.query.folder) : 'inbox';
    const authorized = await listAuthorizedWithSecrets(req.user.uid);
    const result = await searchAcrossAccounts(authorized, {
      role: folder,
      query: q,
      unseenOnly: req.query.unseen === '1',
      limit: Math.min(Math.max(Number(req.query.limit) || 60, 1), 150),
    });
    res.json(result);
  }));

  app.get('/api/scheduled', requireUser, wrap(async (req, res) => {
    const scheduled = await listScheduledEmails(req.user.uid);
    res.json({ scheduled });
  }));

  app.post('/api/scheduled', requireUser, wrap(async (req, res) => {
    if (!allow(`uid:${req.user.uid}:sched`, 30, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla zamanlanmış gönderim isteği. Biraz bekleyin.' });
    }
    res.json(await scheduleEmails(req.user.uid, req.body || {}));
  }));

  app.delete('/api/scheduled/:scheduledId', requireUser, wrap(async (req, res) => {
    res.json(await cancelScheduledEmail(req.user.uid, req.params.scheduledId));
  }));

  app.post('/api/scheduled/:scheduledId/send-now', requireUser, wrap(async (req, res) => {
    if (!allow(`uid:${req.user.uid}:send`, 30, 10 * 60 * 1000)
      || !(await allowShared(`send:${req.user.uid}`, 30, 10 * 60 * 1000))) {
      return res.status(429).json({ error: 'Gönderim sınırı aşıldı. Biraz bekleyin.' });
    }
    res.json(await sendScheduledEmailNow(req.user.uid, req.params.scheduledId));
  }));

  app.post('/api/accounts/:accountId/messages/:uid/analyze', requireUser, wrap(async (req, res) => {
    const account = await requireAccount(req.user.uid, req.params.accountId, 'read');
    if (!allow(`uid:${req.user.uid}:grok`, 30, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla AI analiz isteği. Biraz bekleyin.' });
    }
    const body = req.body || {};
    const analysis = await analyzeEmailWithGrok({
      uid: req.user.uid,
      account,
      folder: roleOf(body.folder),
      messageUid: uidOf(req.params.uid),
      organizationId: body.organizationId ? String(body.organizationId).trim() : undefined,
      forceRefresh: body.forceRefresh === true,
      includeAttachments: body.includeAttachments !== false,
    });
    res.json({ analysis });
  }));

  app.post('/api/ai/compose-assist', requireUser, wrap(async (req, res) => {
    if (!allow(`uid:${req.user.uid}:grok`, 30, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla AI yazım isteği. Biraz bekleyin.' });
    }
    const body = req.body || {};
    const account = body.accountId
      ? await requireAccount(req.user.uid, String(body.accountId), 'send')
      : null;
    const result = await composeAssistWithAi({
      uid: req.user.uid,
      account,
      text: body.text,
      instruction: body.instruction,
      mode: body.mode,
      targetLanguage: body.targetLanguage,
      tone: body.tone,
      subject: body.subject,
      recipient: body.recipient,
      organizationId: body.organizationId ? String(body.organizationId).trim() : undefined,
    });
    res.json(result);
  }));

  app.get('/api/ai/unanswered-quotes', requireUser, wrap(async (req, res) => {
    if (!allow(`uid:${req.user.uid}:quotes`, 15, 5 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla takip tarama isteği. Biraz bekleyin.' });
    }
    const requestedAccountId = req.query.accountId ? String(req.query.accountId).trim() : '';
    if (requestedAccountId) {
      await requireAccount(req.user.uid, requestedAccountId, 'read');
    }
    const authorized = await listAuthorizedWithSecrets(req.user.uid);
    const result = await findUnansweredQuotes(req.user.uid, authorized, {
      minDays: req.query.minDays,
      maxDays: req.query.maxDays,
      accountId: requestedAccountId,
      quotesOnly: req.query.quotesOnly === '1',
    });
    res.json(result);
  }));

  app.post('/api/ai/unanswered-quotes/draft', requireUser, wrap(async (req, res) => {
    if (!allow(`uid:${req.user.uid}:grok`, 30, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla AI taslak isteği. Biraz bekleyin.' });
    }
    const body = req.body || {};
    const account = await requireAccount(req.user.uid, String(body.accountId || ''), 'send');
    const draft = await generateQuoteFollowUpDraft({
      uid: req.user.uid,
      account,
      messageUid: uidOf(body.uid || body.messageUid),
      daysWaiting: body.daysWaiting,
      organizationId: body.organizationId ? String(body.organizationId).trim() : undefined,
    });
    res.json({ draft });
  }));

  app.put('/api/ai/analyses/:analysisId/status', requireUser, wrap(async (req, res) => {
    const body = req.body || {};
    res.json(await updateAiDraftStatus({
      uid: req.user.uid,
      organizationId: body.organizationId,
      analysisId: req.params.analysisId,
      status: body.status,
      editedDraft: body.editedDraft,
    }));
  }));

  app.get('/api/ai/status', requireUser, wrap(async (req, res) => {
    res.json(await getAiSystemStatus(req.user.uid));
  }));

  app.put('/api/ai/settings', requireUser, wrap(async (req, res) => {
    requireAdmin(req.user);
    const body = req.body || {};
    res.json(await updateAiSystemSettings(req.user, body));
  }));

  app.put('/api/ai/profiles', requireUser, wrap(async (req, res) => {
    const profiles = await saveCorporateProfile(req.user.uid, req.body || {});
    res.json({ profiles, profile: profiles[0] || null });
  }));

  app.delete('/api/ai/profiles/:profileId', requireUser, wrap(async (req, res) => {
    const profiles = await deleteCorporateProfile(req.user.uid, req.params.profileId);
    res.json({ profiles });
  }));

  app.get('/api/ai/followups', requireUser, wrap(async (req, res) => {
    const authorized = await listAuthorized(req.user.uid);
    const ids = authorized.map((a) => a.id);
    const followups = await listFollowUpQueue(req.user.uid, ids);
    res.json({ followups, followUps: followups });
  }));

  // Public hardened lead & contact form intake (rate-limited, honeypot/timing protected)
  const LEAD_TOKEN_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const makeLeadToken = (len) => {
    const buf = randomBytes(len);
    let out = '';
    for (let i = 0; i < len; i += 1) out += LEAD_TOKEN_ALPHABET[buf[i] & 31];
    return out;
  };
  const normalizeTrPhone10 = (phone) => {
    const digits = String(phone || '').replace(/\D+/g, '');
    if (digits.length === 12 && digits.startsWith('90')) return digits.slice(2);
    if (digits.length === 13 && digits.startsWith('090')) return digits.slice(3);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    if (digits.length === 10 && !digits.startsWith('0')) return digits;
    return '';
  };
  const trackingSha256 = (val) => createHash('sha256').update(String(val), 'utf8').digest('hex');

  app.post('/api/public-lead', wrap(async (req, res) => {
    const body = req.body || {};
    if (body.website && String(body.website).trim().length > 0) {
      throw publicError(400, 'Güvenlik doğrulaması başarısız.');
    }
    if (typeof body.formElapsedMs === 'number' && Number.isFinite(body.formElapsedMs) && body.formElapsedMs >= 0 && body.formElapsedMs < 800) {
      throw publicError(400, 'Güvenlik doğrulaması: Lütfen formu gözden geçirip tekrar deneyin.');
    }
    const store = admin.firestore();
    if (!allow(`ip:${clientIp(req)}:lead`, 12, 60 * 60 * 1000)) {
      return res.status(429).json({ error: 'Çok fazla talep gönderildi. Lütfen biraz bekleyin.' });
    }
    if (typeof store.runTransaction === 'function' && !(await allowShared(`lead:${clientIp(req)}`, 12, 60 * 60 * 1000))) {
      return res.status(429).json({ error: 'Çok fazla talep gönderildi. Lütfen biraz bekleyin.' });
    }
    const customerName = textField(body.customerName, 100);
    const phone = textField(body.phone, 24);
    if (customerName.length < 2 || phone.replace(/\D+/g, '').length < 10) {
      throw publicError(400, 'Geçerli bir ad/firma adı ve telefon numarası giriniz.');
    }
    const email = textField(body.email, 120);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      throw publicError(400, 'Geçerli bir e-posta adresi giriniz.');
    }
    const year = new Date().getFullYear();
    const refId = `STL-${year}-${makeLeadToken(8)}`;
    const trackingPin = makeLeadToken(6);
    const now = Date.now();
    const dateStr = new Date().toLocaleString('tr-TR', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul',
    });
    const city = textField(body.city || 'Adana', 80);
    const siteName = textField(body.siteName, 160);
    const productType = textField(body.productType || body.glassType || 'Asansör Keşif & Teklif', 140);
    const dimensions = textField(body.dimensions || city, 160);
    const subject = textField(body.subject || `[${city}] ${productType}`, 180);
    const notes = String(body.notes || body.message || '').trim().slice(0, 1200);
    const rawQty = Number(body.totalQty ?? body.totalArea ?? 1);
    const totalQty = Number.isFinite(rawQty) && rawQty > 0 ? Math.min(999, Math.round(rawQty)) : 1;

    const orderDocId = `ORDER_${trackingSha256(`stilasansor-order-pin-v2:${refId}:${trackingPin}`)}`;
    const trackingPayload = {
      orderId: refId,
      status: 'new',
      productionStage: 1,
      qualityHold: false,
      systemCategory: productType.toLowerCase().includes('bakım') || productType.toLowerCase().includes('bakim')
        ? 'Periyodik Bakım & Hızlı Arıza Servisi'
        : productType.toLowerCase().includes('revizyon') || productType.toLowerCase().includes('modernizasyon')
          ? 'Asansör Revizyon & Modernizasyon'
          : productType.toLowerCase().includes('panoramik')
            ? 'Panoramik Cam Asansör'
            : productType.toLowerCase().includes('sedye') || productType.toLowerCase().includes('hastane')
              ? 'Sedye & Hastane Asansörü'
              : productType.toLowerCase().includes('yük') || productType.toLowerCase().includes('yuk')
                ? 'Yük & Araç Asansörü'
                : 'Özel Asansör Projesi',
      date: dateStr,
      updatedAt: now,
    };

    const writes = [
      store.collection('stilasansor_public_leads').doc(refId).set({
        id: refId,
        tenantId: 'stilasansor',
        kind: body.kind === 'quote' ? 'quote' : 'contact',
        customerName,
        phone,
        ...(email ? { email } : {}),
        city,
        ...(siteName ? { siteName } : {}),
        leadSource: textField(body.leadSource || 'İletişim Formu', 80),
        productType,
        specification: textField(body.specification || body.thickness || 'TS EN 81-20', 100),
        dimensions,
        totalQty,
        ...(notes ? { notes } : {}),
        subject,
        trackingPin,
        status: 'new',
        date: dateStr,
        createdAt: now,
      }),
      store.collection('stilasansor_messages').doc(refId).set({
        id: refId,
        tenantId: 'stilasansor',
        assignedToUid: '',
        name: customerName,
        phone,
        ...(email ? { email } : {}),
        city,
        leadSource: textField(body.leadSource || 'İletişim Formu', 80),
        kind: body.kind === 'quote' ? 'quote' : 'contact',
        subject,
        message: [siteName || dimensions, notes].filter(Boolean).join(' — '),
        date: dateStr,
        createdAt: now,
        isRead: false,
      }),
      store.collection('stilasansor_order_tracking').doc(orderDocId).set(trackingPayload),
    ];

    const phone10 = normalizeTrPhone10(phone);
    if (phone10 && typeof store.runTransaction === 'function') {
      const phoneDocId = `PHONE_${trackingSha256(`stilasansor-phone-pin-v2:${phone10}:${trackingPin}`)}`;
      const phoneRef = store.collection('stilasansor_order_tracking').doc(phoneDocId);
      writes.push(
        store.runTransaction(async (tx) => {
          const snap = await tx.get(phoneRef);
          if (!snap.exists) {
            tx.set(phoneRef, {
              kind: 'phone',
              latestOrderId: refId,
              entries: { [refId]: trackingPayload },
              updatedAt: now,
            });
          } else {
            tx.update(phoneRef, {
              latestOrderId: refId,
              [`entries.${refId}`]: trackingPayload,
              updatedAt: now,
            });
          }
        })
      );
    }

    await Promise.all(writes);

    const notifyResult = await notifyLead({
      store,
      lead: {
        refId,
        kind: body.kind === 'quote' ? 'quote' : 'contact',
        customerName,
        phone,
        email,
        city,
        siteName,
        leadSource: textField(body.leadSource || 'İletişim Formu', 80),
        productType,
        dimensions,
        notes,
        trackingPin,
        dateStr,
      },
    });

    res.json({
      ok: true,
      id: refId,
      messageId: refId,
      trackingPin,
      date: dateStr,
      mailNotified: Boolean(notifyResult && notifyResult.sent),
    });
  }));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'İstek bulunamadı' });
  });

  app.use((err, _req, res, _next) => {
    const mapped = toClient(err);
    if (!err || !err.public) {
      console.error(JSON.stringify({ event: 'api_error', code: (err && err.code) || 'ERR', status: mapped.status }));
    }
    res.status(mapped.status).json({ error: mapped.error });
  });

  return app;
}

module.exports = { createApp, roleOf, queryOf };
