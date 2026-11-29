const admin = require('./firestore-db').withDatabase(require('firebase-admin'));
const { publicError } = require('./errors');
const { getAccount, publicAccount, mailAccountRecord, accountsFromEnv, accountFromRecord, isAccountId, withStoredName } = require('./accounts');
const { readStoredPassword } = require('./secret-box');

function db() {
  return admin.firestore();
}

const SUPER_ADMIN_EMAILS = new Set(['cebrailkara@gmail.com']);
const TENANT_ID = 'stilasansor';

function isVerifiedIdentity(user) {
  if (!user) return false;
  if (process.env.FUNCTIONS_EMULATOR === 'true') return true;
  return user.emailVerified === true;
}

function isAdmin(user) {
  if (!isVerifiedIdentity(user)) return false;
  const email = String(user.email || '').trim().toLowerCase();
  if (user.mailAdmin === true || user.stilasansorRole === 'yonetici') return true;
  if (email && SUPER_ADMIN_EMAILS.has(email)) return true;
  const configured = String(process.env.BOOTSTRAP_ADMIN_EMAIL || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return Boolean(email && configured.includes(email));
}

function requireAdmin(user) {
  if (!isAdmin(user)) throw publicError(403, 'Bu işlem için yönetici yetkisi gerekiyor.');
}

// Adding a mailbox is restricted strictly to verified administrators or
// explicitly allow-listed creator addresses configured in MAILBOX_CREATOR_EMAILS.
function canCreateMailbox(user) {
  if (!isVerifiedIdentity(user)) return false;
  if (isAdmin(user)) return true;
  const email = String(user.email || '').trim().toLowerCase();
  const allowed = String(process.env.MAILBOX_CREATOR_EMAILS || '')
    .split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
  return Boolean(email && allowed.length > 0 && allowed.includes(email));
}

const staffAuthCache = new Map();
const STAFF_AUTH_TTL_MS = 60 * 1000;

function invalidateStaffCache(uid) {
  if (uid) staffAuthCache.delete(uid);
  else staffAuthCache.clear();
}

async function assertActiveStaffUser(user) {
  if (!user || !user.uid || !isVerifiedIdentity(user)) {
    throw publicError(403, 'E-posta adresinizi doğrulayın.');
  }
  const cacheKey = `${user.uid}:${String(user.email || '').toLowerCase()}:${user.stilasansorRole || ''}:${user.mailAdmin === true}`;
  const cached = staffAuthCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    if (!cached.allowed) throw publicError(403, cached.reason || 'Yetkili personel kaydı bulunamadı.');
    return cached.staffRole || user.stilasansorRole || '';
  }

  const [staffSnap, accessSnap] = await Promise.all([
    db().collection('stilasansor_users').doc(user.uid).get().catch(() => null),
    db().collection('userMailAccess').doc(user.uid).collection('accounts').limit(1).get().catch(() => null),
  ]);

  if (staffSnap && staffSnap.exists) {
    const data = staffSnap.data() || {};
    const tenantOk = !data.tenantId || data.tenantId === TENANT_ID;
    const allowed = data.active === true && tenantOk && Boolean(data.role);
    const reason = data.active !== true
      ? 'Personel hesabınız pasif durumda.'
      : !tenantOk
        ? 'Bu oturum farklı bir kuruma aittir.'
        : 'Personel rolü tanımlı değil.';
    staffAuthCache.set(cacheKey, {
      allowed,
      reason,
      staffRole: String(data.role || ''),
      expires: Date.now() + STAFF_AUTH_TTL_MS,
    });
    if (!allowed) throw publicError(403, reason);
    return String(data.role || '');
  }

  const hasMailboxAccess = Boolean(accessSnap && !accessSnap.empty);
  const allowed = Boolean(isAdmin(user) || user.stilasansorRole || hasMailboxAccess);
  const reason = 'Stil Asansör yetkili personel veya posta erişim kaydınız bulunamadı.';
  staffAuthCache.set(cacheKey, {
    allowed,
    reason,
    staffRole: user.stilasansorRole || '',
    expires: Date.now() + STAFF_AUTH_TTL_MS,
  });
  if (!allowed) throw publicError(403, reason);
  return user.stilasansorRole || '';
}

function grantPermissions(record) {
  if (!record || record.permissions == null) return { read: true, send: true, manage: false };
  const permissions = record.permissions;
  return {
    read: permissions.read === true,
    send: permissions.send === true,
    manage: permissions.manage === true,
  };
}

const userUpsertCache = new Map();
const UPSERT_TTL_MS = 5 * 60 * 1000;

async function upsertUser(user) {
  const email = user.email || '';
  const displayName = user.name || '';
  const cached = userUpsertCache.get(user.uid);
  const now = Date.now();
  if (cached && now - cached.at < UPSERT_TTL_MS && cached.email === email && cached.displayName === displayName) {
    return;
  }
  const ref = db().collection('mailUsers').doc(user.uid);
  const snap = await ref.get();
  const data = {
    email,
    displayName,
    lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  if (!snap.exists) data.createdAt = admin.firestore.FieldValue.serverTimestamp();
  await ref.set(data, { merge: true });
  userUpsertCache.set(user.uid, { at: now, email, displayName });
}

async function maybeBootstrap(user) {
  const adminEmails = String(process.env.BOOTSTRAP_ADMIN_EMAIL || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (!adminEmails.length || !adminEmails.includes(String(user.email || '').toLowerCase())) return;
  if (process.env.FUNCTIONS_EMULATOR !== 'true' && !user.emailVerified) return;
  const batchWrites = accountsFromEnv(process.env);
  const store = db();
  for (const account of batchWrites) {
    const accountRef = store.collection('mailAccounts').doc(account.id);
    const accessRef = store.collection('userMailAccess').doc(user.uid).collection('accounts').doc(account.id);
    const bootstrapRef = store.collection('mailBootstrap').doc(account.id);
    await store.runTransaction(async (transaction) => {
      const [bootstrap, existingAccount, existingAccess] = await Promise.all([
        transaction.get(bootstrapRef),
        transaction.get(accountRef),
        transaction.get(accessRef),
      ]);
      // Existing accounts may have been disabled or had access revoked unless
      // bootstrap admin still lacks initial access row on a fresh multi-admin setup.
      if (!existingAccount.exists) {
        transaction.create(accountRef, mailAccountRecord(account));
      }
      if (!existingAccess.exists && (!bootstrap.exists || adminEmails.includes(String(user.email || '').toLowerCase()))) {
        transaction.create(accessRef, {
          grantedAt: admin.firestore.FieldValue.serverTimestamp(),
          grantedBy: 'bootstrap',
          permissions: { read: true, send: true, manage: true },
        });
      }
      if (!bootstrap.exists) {
        transaction.create(bootstrapRef, {
          initializedAt: admin.firestore.FieldValue.serverTimestamp(),
          initializedBy: user.uid,
        });
      }
    });
  }
}

function withConnectionMeta(account, meta) {
  if (!account) return null;
  const data = meta && typeof meta.data === 'function' ? meta.data() : meta;
  return {
    ...account,
    enabled: !(data && data.enabled === false),
    lastOkAt: data && data.lastOkAt && data.lastOkAt.toDate ? data.lastOkAt.toDate().toISOString() : null,
    lastError: String((data && data.lastError) || '').slice(0, 180),
  };
}

const ACCOUNT_CACHE_TTL_MS = 60 * 1000;
const ACCESS_CACHE_TTL_MS = 30 * 1000;
const accountCache = new Map();
const accessCache = new Map();

function invalidateAccount(accountId) {
  if (accountId) {
    accountCache.delete(accountId);
  } else {
    accountCache.clear();
  }
}

function invalidateAccess(uid, accountId) {
  if (uid && accountId) {
    accessCache.delete(`${uid}:${accountId}`);
  } else if (uid) {
    for (const key of accessCache.keys()) {
      if (key.startsWith(`${uid}:`)) accessCache.delete(key);
    }
  } else {
    accessCache.clear();
  }
}

async function resolveAccount(accountId, { includeDisabled } = {}) {
  if (!isAccountId(accountId)) return null;
  const now = Date.now();
  const cached = accountCache.get(accountId);
  if (cached && cached.expires > now) {
    if (cached.account.enabled === false && !includeDisabled) return null;
    return cached.account;
  }
  const fromEnv = getAccount(accountId);
  if (fromEnv) {
    const meta = await db().collection('mailAccounts').doc(accountId).get();
    if (meta.exists && meta.get('enabled') === false && !includeDisabled) return null;
    const resolved = withConnectionMeta(withStoredName(fromEnv, meta.exists ? meta.data() : null), meta.exists ? meta : null);
    if (resolved) {
      accountCache.set(accountId, { account: resolved, expires: now + ACCOUNT_CACHE_TTL_MS });
    }
    return resolved;
  }
  const [meta, secret] = await Promise.all([
    db().collection('mailAccounts').doc(accountId).get(),
    db().collection('mailSecrets').doc(accountId).get(),
  ]);
  if (!meta.exists || !secret.exists) return null;
  const resolved = withConnectionMeta(accountFromRecord(accountId, meta.data(), readStoredPassword(secret.get('password'))), meta);
  if (resolved) {
    accountCache.set(accountId, { account: resolved, expires: now + ACCOUNT_CACHE_TTL_MS });
  }
  if (meta.get('enabled') === false && !includeDisabled) return null;
  return resolved;
}

async function listAuthorized(uid, { includeSecrets = false, requireRead = false } = {}) {
  const snap = await db().collection('userMailAccess').doc(uid).collection('accounts').get();
  const rows = await Promise.all(snap.docs.map(async (doc) => {
    const permissions = grantPermissions(doc.data());
    if (requireRead && !permissions.read) return null;
    if (!permissions.read && !permissions.send && !permissions.manage) return null;
    const account = await resolveAccount(doc.id, { includeDisabled: !includeSecrets });
    if (!account) return null;
    return includeSecrets
      ? { ...account, permissions }
      : { ...publicAccount(account), permissions };
  }));
  return rows.filter(Boolean);
}

async function listAuthorizedWithSecrets(uid) {
  return listAuthorized(uid, { includeSecrets: true, requireRead: true });
}

async function requireAccount(uid, accountId, permission = 'read', { allowDisabled } = {}) {
  if (!['read', 'send', 'manage'].includes(permission)) throw publicError(403, 'Bu işlem için yetkiniz yok.');
  const cacheKey = `${uid}:${accountId}`;
  const now = Date.now();
  let permissions;
  const cachedAccess = accessCache.get(cacheKey);
  if (cachedAccess && cachedAccess.expires > now) {
    permissions = cachedAccess.permissions;
  } else {
    const access = await db().collection('userMailAccess').doc(uid).collection('accounts').doc(accountId).get();
    if (!access.exists) throw publicError(403, 'Bu hesaba erişiminiz yok.');
    permissions = grantPermissions(access.data());
    accessCache.set(cacheKey, { permissions, expires: now + ACCESS_CACHE_TTL_MS });
  }
  if (!permissions[permission]) throw publicError(403, 'Bu işlem için yetkiniz yok.');
  const account = await resolveAccount(accountId, { includeDisabled: allowDisabled || permission === 'manage' });
  if (!account) throw publicError(403, 'Bu hesaba erişiminiz yok.');
  if (account.enabled === false && !allowDisabled && permission !== 'manage') {
    throw publicError(403, 'Bu hesap pasif. Ayarlardan etkinleştirin.');
  }
  return account;
}

async function acceptInvitations(user) {
  return require('./admin-management').acceptInvitations(user);
}

module.exports = {
  upsertUser,
  maybeBootstrap,
  listAuthorized,
  listAuthorizedWithSecrets,
  requireAccount,
  resolveAccount,
  invalidateAccount,
  invalidateAccess,
  invalidateStaffCache,
  assertActiveStaffUser,
  isAdmin,
  requireAdmin,
  canCreateMailbox,
  grantPermissions,
  acceptInvitations,
};
