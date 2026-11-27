function configuredMailSecrets(env = process.env) {
  // Encrypts mailbox passwords stored in Firestore (see secret-box.js).
  const secrets = ['MAIL_CREDENTIAL_KEY'];
  for (let i = 1; i <= 25; i += 1) {
    const nn = String(i).padStart(2, '0');
    const email = String(env[`NATRO_MAIL_${nn}_USER`] || '').trim();
    if (!email || /\s/.test(email) || !email.includes('@')) continue;
    secrets.push(`NATRO_MAIL_${nn}_PASS`);
  }
  return secrets;
}

module.exports = { configuredMailSecrets };
