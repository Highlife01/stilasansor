const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { readFileSync } = fs;
const path = require('node:path');
const http = require('node:http');
const { createRequire } = require('node:module');

const { buildLeadNotificationEmail, notifyPublicLead } = require('../lib/lead-notify');

function loadWithMocks(relativePath, mocks) {
  const filename = path.resolve(__dirname, relativePath);
  const realRequire = createRequire(filename);
  const mod = { exports: {} };
  const localRequire = (name) => (Object.hasOwn(mocks, name) ? mocks[name] : realRequire(name));
  const execute = new Function('require', 'module', 'exports', '__filename', '__dirname', 'process', readFileSync(filename, 'utf8'));
  execute(localRequire, mod, mod.exports, filename, path.dirname(filename), process);
  return mod.exports;
}

function startTestServer(notifyMock) {
  const writtenDocs = [];
  const fakeStore = {
    collection(name) {
      return {
        doc(id) {
          return {
            async set(data) {
              writtenDocs.push({ collection: name, id, data });
            },
          };
        },
      };
    },
  };
  const { createApp } = loadWithMocks('../lib/create-app.js', {
    './firestore-db': {
      withDatabase: () => ({ firestore: () => fakeStore }),
    },
  });

  const app = createApp({
    notifyPublicLead: notifyMock,
  });
  const server = http.createServer(app);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        writtenDocs,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

test('buildLeadNotificationEmail escapes HTML payloads and preserves valid replyTo', () => {
  const mail = buildLeadNotificationEmail({
    refId: 'STL-2026-ABCD1234',
    kind: 'contact',
    customerName: '<script>alert(1)</script>Ali Bey',
    phone: '05446751651',
    email: 'musteri@firma.com',
    city: 'Adana - Çukurova',
    leadSource: 'İletişim Formu',
    productType: 'Asansör Keşif',
    siteName: '<b>Blok A</b>',
    dimensions: '8 Durak',
    notes: '<img src=x onerror=alert(2)>',
    trackingPin: 'A1B2C3',
    dateStr: '27.11.2026 22:00',
  });

  assert.equal(mail.replyTo, 'musteri@firma.com');
  assert.ok(!mail.html.includes('<script>'));
  assert.ok(!mail.html.includes('<img src=x'));
  assert.ok(mail.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;Ali Bey'));
  assert.ok(mail.html.includes('&lt;img src=x onerror=alert(2)&gt;'));
});

test('notifyPublicLead sends to configured info mailbox and swallows SMTP errors cleanly', async () => {
  const calls = [];
  const env = {
    NATRO_IMAP_HOST: 'mail.kurumsaleposta.com',
    NATRO_SMTP_HOST: 'mail.kurumsaleposta.com',
    NATRO_IMAP_PORT: '993',
    NATRO_SMTP_PORT: '465',
    NATRO_MAIL_01_USER: 'info@stilasansor.com.tr',
    NATRO_MAIL_01_PASS: 'secret-pass',
    NATRO_MAIL_01_NAME: 'Stil Asansor',
  };

  const ok = await notifyPublicLead({
    store: null,
    env,
    lead: {
      refId: 'STL-2026-11112222',
      kind: 'quote',
      customerName: 'Mehmet Yılmaz',
      phone: '05321112233',
      email: 'invalid-email',
      city: 'Mersin',
      leadSource: 'Hesaplama',
      productType: 'Yolcu Asansörü',
      dimensions: '10 Durak',
      notes: 'Keşif rica olunur',
      trackingPin: 'XYZ789',
      dateStr: '27.11.2026 22:05',
    },
    sendFn: async (account, payload) => {
      calls.push({ accountEmail: account.email, payload });
      return { ok: true, accepted: [payload.to] };
    },
  });

  assert.equal(ok.sent, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].accountEmail, 'info@stilasansor.com.tr');
  assert.equal(calls[0].payload.to, 'info@stilasansor.com.tr');
  assert.equal(calls[0].payload.replyTo, undefined);

  const failing = await notifyPublicLead({
    store: null,
    env,
    lead: {
      refId: 'STL-2026-33334444',
      kind: 'contact',
      customerName: 'Ayşe Demir',
      phone: '05324445566',
      email: '',
      city: 'Adana',
      leadSource: 'İletişim',
      productType: 'Bakım',
      dimensions: '5 Durak',
      notes: '',
      trackingPin: 'QWE123',
      dateStr: '27.11.2026 22:06',
    },
    sendFn: async () => {
      const err = new Error('SMTP down');
      err.code = 'ECONNREFUSED';
      throw err;
    },
  });

  assert.equal(failing.sent, false);
});

test('POST /api/public-lead saves lead and triggers email notification without failing on mail hiccup', async () => {
  const notified = [];
  const srv = await startTestServer(async ({ lead }) => {
    notified.push(lead);
    return { sent: true };
  });

  try {
    const res = await fetch(`${srv.baseUrl}/api/public-lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'contact',
        customerName: 'Test Müşteri',
        phone: '05446751651',
        email: 'customer@example.com',
        city: 'Adana - Çukurova',
        message: 'Teklif rica ediyoruz',
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.mailNotified, true);
    assert.equal(srv.writtenDocs.length, 3);
    assert.equal(srv.writtenDocs.some((d) => d.collection === 'stilasansor_public_leads'), true);
    assert.equal(srv.writtenDocs.some((d) => d.collection === 'stilasansor_messages'), true);
    assert.equal(srv.writtenDocs.some((d) => d.collection === 'stilasansor_order_tracking' && d.id.startsWith('ORDER_')), true);
    assert.equal(notified.length, 1);
    assert.equal(notified[0].customerName, 'Test Müşteri');
    assert.equal(notified[0].email, 'customer@example.com');

    const fastRes = await fetch(`${srv.baseUrl}/api/public-lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Bot Deneme',
        phone: '05446751651',
        formElapsedMs: 100,
      }),
    });
    assert.equal(fastRes.status, 400);
  } finally {
    await srv.close();
  }
});

test('stilasansorSubmitPublicLead binds configuredMailSecrets for SMTP alerts', () => {
  const indexSrc = readFileSync(path.resolve(__dirname, '../index.js'), 'utf8');
  assert.match(indexSrc, /exports\.stilasansorSubmitPublicLead[\s\S]*secrets:\s*\[\.\.\.configuredMailSecrets\(\)\]/);
});
