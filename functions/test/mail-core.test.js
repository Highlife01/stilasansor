const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const { parseAddressList, isStrictEmail, extractEmailFromPart } = require('../lib/email-address');
const { sanitizeMailHtml } = require('../lib/sanitize-mail');
const { serversForMailbox, accountsFromEnv, publicAccount } = require('../lib/accounts');
const { configuredMailSecrets } = require('../lib/mail-secrets');

function loadWithMocks(relativePath, mocks) {
  const filename = path.resolve(__dirname, relativePath);
  const realRequire = createRequire(filename);
  const mod = { exports: {} };
  const localRequire = (name) => (Object.hasOwn(mocks, name) ? mocks[name] : realRequire(name));
  const execute = new Function('require', 'module', 'exports', '__filename', '__dirname', 'process', fs.readFileSync(filename, 'utf8'));
  execute(localRequire, mod, mod.exports, filename, path.dirname(filename), process);
  return mod.exports;
}

test('email-address splits glued recipients, handles quotes, and rejects header injection', () => {
  assert.deepEqual(
    parseAddressList('info@stilasansor.com.trsatis@stilasansor.com.tr "Ahmet Yılmaz" <ahmet@firma.com>', 'Kime'),
    ['info@stilasansor.com.tr', 'satis@stilasansor.com.tr', 'ahmet@firma.com'],
  );
  assert.equal(isStrictEmail('info@stilasansor.com.tr'), true);
  assert.equal(isStrictEmail('invalid@localhost'), false);
  assert.equal(extractEmailFromPart('Stil Asansör (info@stilasansor.com.tr)'), 'info@stilasansor.com.tr');
  assert.throws(() => parseAddressList('bad@example.com\r\nBcc: evil@attacker.com', 'Kime'));
});

test('sanitizeMailHtml strips scripts and unsafe handlers while keeping safe email structure', () => {
  const cleaned = sanitizeMailHtml('<p onclick="alert(1)">Merhaba</p><script>evil()</script><a href="https://www.stilasansor.com.tr">Site</a>');
  assert.ok(!cleaned.includes('<script>'));
  assert.ok(!cleaned.includes('onclick'));
  assert.ok(cleaned.includes('https://www.stilasansor.com.tr'));
  assert.ok(cleaned.includes('Merhaba'));
});

test('accounts and mail-secrets resolve kurumsal Natro preset and redact passwords', () => {
  assert.deepEqual(serversForMailbox('info@stilasansor.com.tr', 'kurumsal'), {
    imapHost: 'mail.kurumsaleposta.com',
    smtpHost: 'mail.kurumsaleposta.com',
    imapPort: 993,
    smtpPort: 465,
  });
  const env = {
    NATRO_IMAP_HOST: 'mail.kurumsaleposta.com',
    NATRO_SMTP_HOST: 'mail.kurumsaleposta.com',
    NATRO_IMAP_PORT: '993',
    NATRO_SMTP_PORT: '465',
    NATRO_MAIL_01_USER: 'info@stilasansor.com.tr',
    NATRO_MAIL_01_PASS: 'top-secret-password',
    NATRO_MAIL_01_NAME: 'Stil Asansör',
  };
  const list = accountsFromEnv(env);
  assert.equal(list.length, 1);
  const pub = publicAccount(list[0]);
  assert.equal(pub.email, 'info@stilasansor.com.tr');
  assert.equal('password' in pub, false);
  assert.deepEqual(configuredMailSecrets(env), ['MAIL_CREDENTIAL_KEY', 'NATRO_MAIL_01_PASS']);
});

test('sendNotification uses SSRF-pinned host resolution and sets valid replyTo without IMAP append', async () => {
  const calls = { sends: [], appends: [] };
  const smtpMail = loadWithMocks('../lib/smtp-mail.js', {
    nodemailer: {
      createTransport(opts) {
        return {
          async sendMail(mail) {
            calls.sends.push({ opts, mail });
            return { accepted: mail.to, rejected: [] };
          },
          close() {},
        };
      },
    },
    './imap-mail': {
      async resolvePublicHost() { return '94.73.187.200'; },
      async appendSent() { calls.appends.push('called'); },
      async readThread() { return {}; },
      async markAnswered() {},
    },
    './mail-archive': {
      async readArchivedThread() { return {}; },
    },
  });

  const res = await smtpMail.sendNotification(
    {
      id: 'mail-01',
      email: 'info@stilasansor.com.tr',
      displayName: 'Stil Asansör',
      password: 'pass',
      smtpHost: 'mail.kurumsaleposta.com',
      smtpPort: 465,
    },
    {
      to: 'info@stilasansor.com.tr',
      replyTo: 'musteri@firma.com',
      subject: 'Web İletişim',
      text: 'Deneme',
      html: '<p>Deneme</p>',
    },
  );

  assert.equal(res.ok, true);
  assert.equal(calls.sends.length, 1);
  assert.equal(calls.sends[0].mail.replyTo, 'musteri@firma.com');
  assert.equal(calls.appends.length, 0);
});

test('access.js enforces emailVerified before admin/superadmin checks, blocks unauthorized mailbox creation, and keeps secrets in listAuthorizedWithSecrets', async () => {
  const access = loadWithMocks('../lib/access.js', {
    './firestore-db': {
      withDatabase: () => ({
        firestore: () => ({
          collection(col) {
            return {
              doc(id) {
                return {
                  collection() {
                    return {
                      async get() {
                        if (col === 'userMailAccess' && id === 'u1') {
                          return {
                            docs: [
                              {
                                id: 'mail-01',
                                data: () => ({ permissions: { read: true, send: true, manage: false } }),
                              },
                            ],
                          };
                        }
                        return { docs: [] };
                      },
                    };
                  },
                  async get() {
                    if (col === 'mailAccounts' && id === 'mail-01') {
                      return {
                        exists: true,
                        get: () => true,
                        data: () => ({
                          email: 'info@stilasansor.com.tr',
                          imapHost: 'mail.kurumsaleposta.com',
                          smtpHost: 'mail.kurumsaleposta.com',
                          imapPort: 993,
                          smtpPort: 465,
                          displayName: 'Stil',
                          enabled: true,
                        }),
                      };
                    }
                    if (col === 'mailSecrets' && id === 'mail-01') {
                      return { exists: true, get: () => 'top-secret-password' };
                    }
                    return { exists: false };
                  },
                };
              },
            };
          },
        }),
      }),
    },
    'firebase-admin': {},
  });
  assert.equal(access.isAdmin({ email: 'staff@stilasansor.com.tr', stilasansorRole: 'yonetici', emailVerified: true }), true);
  assert.equal(access.isAdmin({ email: 'cebrailkara@gmail.com', emailVerified: false }), false);
  assert.equal(access.isAdmin({ email: 'other@example.com', emailVerified: false }), false);
  assert.equal(access.canCreateMailbox({ uid: 'u9', email: 'stranger@example.com', emailVerified: true }), false);
  assert.equal(access.canCreateMailbox({ uid: 'u1', email: 'staff@stilasansor.com.tr', stilasansorRole: 'yonetici', emailVerified: true }), true);

  const pubList = await access.listAuthorized('u1');
  const secList = await access.listAuthorizedWithSecrets('u1');
  assert.equal(pubList.length, 1);
  assert.equal('password' in pubList[0], false);
  assert.equal(secList.length, 1);
  assert.equal(secList[0].password, 'top-secret-password');
  assert.equal(secList[0].imapHost, 'mail.kurumsaleposta.com');
});
