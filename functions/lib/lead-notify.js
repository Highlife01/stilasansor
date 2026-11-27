const { accountsFromEnv, accountFromRecord } = require('./accounts');
const { readStoredPassword } = require('./secret-box');
const { isStrictEmail } = require('./email-address');
const { sendNotification } = require('./smtp-mail');

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Resolve the primary enabled SMTP account from env or encrypted Firestore records.
 */
async function resolveNotificationAccount(store, env = process.env) {
  const fromEnv = accountsFromEnv(env);
  if (fromEnv.length > 0) {
    return fromEnv.find((acc) => acc.email.toLowerCase() === 'info@stilasansor.com.tr') || fromEnv[0];
  }
  if (!store || typeof store.collection !== 'function') return null;
  try {
    const snap = await store.collection('mailAccounts').where('enabled', '==', true).limit(3).get();
    for (const doc of snap.docs || []) {
      const secretSnap = await store.collection('mailSecrets').doc(doc.id).get();
      const rawPassword = secretSnap.exists ? secretSnap.get('password') : '';
      const password = readStoredPassword(rawPassword);
      const account = accountFromRecord(doc.id, doc.data(), password);
      if (account) return account;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Build an HTML-escaped notification email for a new website contact or quote request.
 */
function buildLeadNotificationEmail(lead) {
  const isQuote = lead.kind === 'quote';
  const kindLabel = isQuote ? 'Keşif / Teklif Talebi' : 'İletişim Formu Mesajı';
  const safeReplyTo = lead.email && isStrictEmail(lead.email) ? lead.email.trim() : undefined;
  const rows = [
    ['Talep Türü', kindLabel],
    ['Referans No', lead.refId],
    ['Takip PIN', lead.trackingPin],
    ['Tarih', lead.dateStr],
    ['Ad / Firma', lead.customerName],
    ['Telefon', lead.phone],
    ['E-posta', lead.email || '-'],
    ['Şehir / Bölge', lead.city],
    ['Kaynak', lead.leadSource],
    ['Kategori / Hizmet', lead.productType || lead.glassType],
    ['Özet / Teknik Bilgi', lead.siteName || lead.dimensions],
    ['Notlar', lead.notes || '-'],
  ];

  const subject = `[Web ${isQuote ? 'Teklif' : 'İletişim'}] ${lead.customerName} (${lead.city}) - ${lead.refId}`;
  const text = rows.map(([label, val]) => `${label}: ${val || '-'}`).join('\n');
  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;background:#f8fafc;font-weight:600;width:180px;">${escapeHtml(label)}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;">${escapeHtml(val || '-')}</td></tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;max-width:640px;margin:0 auto;">
      <h2 style="margin:0 0 12px;color:#0369a1;">Stil Asansör — Yeni ${escapeHtml(kindLabel)}</h2>
      <p style="margin:0 0 14px;font-size:14px;color:#334155;">Web siteniz üzerinden yeni bir müşteri talebi alındı ve yönetim paneline kaydedildi.</p>
      <table style="border-collapse:collapse;width:100%;font-size:13px;">${htmlRows}</table>
    </div>
  `.trim();

  return {
    subject,
    text,
    html,
    replyTo: safeReplyTo,
  };
}

/**
 * Dispatch the lead notification without failing the caller's Firestore lead save on SMTP errors.
 */
async function notifyPublicLead({ store, lead, sendFn = sendNotification, env = process.env, timeoutMs = 8000 }) {
  try {
    const account = await resolveNotificationAccount(store, env);
    if (!account) return { sent: false, reason: 'no_account' };
    const to = String(env.PUBLIC_LEAD_NOTIFY_TO || account.email || 'info@stilasansor.com.tr').trim();
    const message = buildLeadNotificationEmail(lead);
    let timer;
    try {
      const outcome = await Promise.race([
        sendFn(account, { to, ...message }),
        new Promise((_, reject) => {
          timer = setTimeout(() => {
            const err = new Error('SMTP notification timeout');
            err.code = 'ETIMEDOUT';
            reject(err);
          }, timeoutMs);
        }),
      ]);
      return { sent: Boolean(outcome && outcome.ok) };
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    console.error(JSON.stringify({ event: 'public_lead_email_error', code: (err && err.code) || 'ERR' }));
    return { sent: false };
  }
}

module.exports = {
  escapeHtml,
  resolveNotificationAccount,
  buildLeadNotificationEmail,
  notifyPublicLead,
};
