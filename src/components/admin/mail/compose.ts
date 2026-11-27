import type { ComposeAttachment, FolderRole, MailMessage } from './types';

export type ComposeFields = {
  to: string;
  cc: string;
  bcc: string;
  subject: string;
  body: string;
  attachments?: ComposeAttachment[];
};

export function visibleComposeText(value: string) {
  return String(value || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
}

export function isComposeBlank(compose: ComposeFields) {
  return ![compose.to, compose.cc, compose.bcc, compose.subject]
    .some((value) => value.trim()) && !visibleComposeText(compose.body) && !(compose.attachments && compose.attachments.length);
}

export function composeFingerprint(compose: ComposeFields) {
  const attachments = (compose.attachments || [])
    .map((file) => `${file.id || ''}:${file.filename}:${file.size}`)
    .join('|');
  return JSON.stringify([compose.to, compose.cc, compose.bcc, compose.subject, compose.body, attachments]);
}

export function nextUnseen(unseen: number | null, wasSeen: boolean, willBeSeen: boolean) {
  if (unseen == null) return unseen;
  if (wasSeen === willBeSeen) return unseen;
  return Math.max(0, unseen + (willBeSeen ? -1 : 1));
}

export const AUTO_SAVE_MS = 1500;
export const REFRESH_GAP_MS = 3600000;

export function isMailFolder(value: FolderRole | null | undefined): value is FolderRole {
  return value === 'inbox' || value === 'sent' || value === 'archive' || value === 'trash' || value === 'spam';
}

export function withSignature(body: string, signature: string) {
  const html = String(signature || '').trim();
  if (!html || /data-safir-signature/.test(body || '')) return body;
  return `${body || ''}<div data-safir-signature="1">${html}</div>`;
}

export function folderEmptyCopy(role: FolderRole, query = '', drafts = false) {
  if (query.trim()) {
    return { title: 'Bu aramayla eşleşen ileti bulunamadı.', hint: 'Arama filtrelerini temizleyin veya daha genel bir ifade deneyin.', action: 'clear' as const };
  }
  if (drafts) return { title: 'Kayıtlı taslak yok.', hint: 'Yazmaya başladığınız iletiler otomatik kaydedilir.', action: null };
  if (role === 'inbox') return { title: 'Gelen kutunuz temiz.', hint: 'Yeni iletiler geldiğinde burada görünecek.', action: null };
  if (role === 'sent') return { title: 'Gönderilenler boş.', hint: 'Gönderdiğiniz iletiler burada listelenir.', action: null };
  if (role === 'archive') return { title: 'Arşivde ileti yok.', hint: 'Arşivlediğiniz iletiler bu klasörde durur.', action: null };
  if (role === 'spam') return { title: 'Spam klasörü boş.', hint: 'İstenmeyen iletiler burada toplanır.', action: null };
  if (role === 'trash') return { title: 'Çöp kutusunda ileti yok.', hint: 'Sildiğiniz iletileri buradan geri alabilirsiniz.', action: null };
  return { title: 'Bu klasörde ileti yok.', hint: '', action: null };
}

export function folderTitle(role: FolderRole, drafts = false) {
  if (drafts) return 'Taslaklar';
  if (role === 'sent') return 'Gönderilen';
  if (role === 'archive') return 'Arşiv';
  if (role === 'trash') return 'Çöp Kutusu';
  if (role === 'spam') return 'Spam';
  return 'Gelen Kutusu';
}

const GLUED_TLDS = [
  'com.tr', 'org.tr', 'net.tr', 'edu.tr', 'gov.tr', 'bel.tr', 'pol.tr', 'kep.tr', 'tsk.tr', 'bbs.tr',
  'tel.tr', 'name.tr', 'gen.tr', 'web.tr', 'biz.tr', 'info.tr', 'av.tr', 'dr.tr', 'k12.tr', 'tv.tr',
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'ltd.uk', 'plc.uk', 'me.uk', 'net.uk',
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au',
  'co.jp', 'ne.jp', 'or.jp', 'ac.jp', 'go.jp',
  'co.kr', 'or.kr', 'ne.kr',
  'com.br', 'org.br', 'net.br', 'gov.br',
  'com.mx', 'org.mx', 'com.ar', 'com.co', 'com.pe', 'com.cl',
  'co.za', 'org.za', 'com.sa', 'com.ae', 'co.il', 'org.il',
  'com.cn', 'net.cn', 'org.cn', 'com.tw', 'com.hk', 'com.sg', 'com.my', 'co.id', 'co.th', 'com.vn', 'com.ph',
  'co.in', 'net.in', 'org.in', 'ac.in', 'gov.in',
  'com.eg', 'com.ng', 'co.ke', 'com.pk', 'com.ua', 'com.pl', 'com.de', 'co.nz', 'co.at', 'co.ch',
  'solutions', 'consulting', 'management', 'technology', 'industries', 'marketing', 'ventures', 'partners',
  'services', 'holdings', 'engineering', 'logistics', 'education', 'community', 'company', 'digital',
  'network', 'systems', 'support', 'academy', 'capital', 'express', 'finance', 'gallery', 'global',
  'hosting', 'agency', 'center', 'design', 'domain', 'energy', 'events', 'export', 'group', 'health',
  'online', 'import', 'market', 'media', 'mobile', 'studio', 'travel', 'tours', 'works', 'world',
  'cloud', 'email', 'games', 'house', 'legal', 'local', 'money', 'press', 'space', 'store', 'today',
  'tools', 'video', 'watch', 'hotel', 'realty', 'auto', 'cars', 'blog', 'club', 'coop', 'info', 'life',
  'link', 'live', 'mail', 'name', 'news', 'plus', 'shop', 'site', 'team', 'tech', 'wiki', 'work', 'zone',
  'aero', 'app', 'art', 'biz', 'bio', 'com', 'dev', 'edu', 'eco', 'gov', 'inc', 'int', 'law', 'ltd',
  'mil', 'net', 'org', 'one', 'pro', 'tax', 'top', 'vip', 'win', 'xyz',
  'ae', 'ai', 'ar', 'at', 'au', 'az', 'ba', 'be', 'bg', 'bh', 'br', 'by', 'ca', 'cc', 'ch', 'cl', 'cn',
  'co', 'cy', 'cz', 'de', 'dk', 'dz', 'ec', 'ee', 'eg', 'es', 'eu', 'fi', 'fr', 'ge', 'gr', 'hk', 'hr',
  'hu', 'id', 'ie', 'il', 'in', 'io', 'iq', 'ir', 'is', 'it', 'jo', 'jp', 'ke', 'kg', 'kr', 'kw', 'kz',
  'lb', 'lt', 'lu', 'lv', 'ly', 'ma', 'md', 'me', 'mk', 'mt', 'mx', 'my', 'ng', 'nl', 'no', 'nu', 'nz',
  'om', 'pe', 'ph', 'pk', 'pl', 'ps', 'pt', 'qa', 'ro', 'rs', 'ru', 'sa', 'se', 'sg', 'si', 'sk', 'su',
  'tn', 'tr', 'tv', 'tw', 'ua', 'uk', 'us', 'uz', 'vn', 'ws', 'za',
];

const GLUED_TLD_PATTERN = [...new Set(GLUED_TLDS)]
  .sort((a, b) => b.length - a.length)
  .map((tld) => tld.replace(/\./g, '\\.'))
  .join('|');

const GLUED_EMAIL_RE = new RegExp(
  `^([^\\s@<>]+@[\\p{L}0-9-]+(?:\\.[\\p{L}0-9-]+)*?\\.(?:${GLUED_TLD_PATTERN}))([\\p{L}0-9_+'-]+(?:\\.[\\p{L}0-9_+'-]+)*@.+)$`,
  'iu',
);

const INVISIBLE_UNICODE_RE = /[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g;
const UNICODE_SPACE_RE = /[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g;

/** Remove zero-width/bidi characters and normalize Unicode spaces. */
export function cleanRecipientText(value: string): string {
  return String(value || '')
    .replace(INVISIBLE_UNICODE_RE, '')
    .replace(UNICODE_SPACE_RE, ' ');
}

/** Strict client-side email validation supporting ASCII, punycode and Unicode IDN labels. */
export function isValidRecipientEmail(email: string): boolean {
  const value = String(email || '').trim();
  if (!value || value.length > 254) return false;
  const at = value.lastIndexOf('@');
  if (at < 1 || at !== value.indexOf('@')) return false;
  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  if (local.length > 64 || !/^[^\s@<>(),;:\\[\]"]+$/.test(local)) return false;
  if (!domain || domain.length > 253 || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return false;
  }
  const labels = domain.split('.');
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (!/^[\p{L}0-9](?:[\p{L}0-9-]{0,61}[\p{L}0-9])?$/u.test(label)) return false;
  }
  const tld = labels[labels.length - 1];
  return tld.length >= 2 && !/^\d+$/.test(tld);
}

function findMatchingParenEnd(text: string, openIndex: number): number {
  let depth = 1;
  let j = openIndex + 1;
  let quote = '';
  while (j < text.length && depth > 0) {
    const ch = text[j];
    if (quote) {
      if (ch === '\\' && j + 1 < text.length) { j += 2; continue; }
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === '“') {
      quote = ch === '“' ? '”' : '"';
    } else if (ch === '(') {
      depth += 1;
    } else if (ch === ')') {
      depth -= 1;
    }
    j += 1;
  }
  return depth === 0 ? j : -1;
}

function unwrapOuterPair(str: string, pairs: Array<[string, string]>): string {
  let current = String(str || '').trim();
  let changed = true;
  while (changed && current.length >= 2) {
    changed = false;
    for (const [open, close] of pairs) {
      if (!current.startsWith(open) || !current.endsWith(close)) continue;
      const inner = current.slice(open.length, current.length - close.length);
      let closedEarly = false;
      if (open === close) {
        for (let i = 0; i < inner.length; i += 1) {
          if (inner[i] === '\\') { i += 1; continue; }
          if (inner[i] === open) { closedEarly = true; break; }
        }
      } else {
        let depth = 1;
        for (let i = 0; i < inner.length; i += 1) {
          if (inner[i] === open) depth += 1;
          else if (inner[i] === close) {
            depth -= 1;
            if (depth === 0) { closedEarly = true; break; }
          }
        }
        if (depth !== 1) closedEarly = true;
      }
      if (!closedEarly) {
        current = inner.trim();
        changed = true;
        break;
      }
    }
  }
  return current;
}

function stripNonEmailComments(text: string): string {
  let out = '';
  let i = 0;
  let quote = '';
  while (i < text.length) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\' && i + 1 < text.length) {
        out += ch + text[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) quote = '';
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '"') { quote = '"'; out += ch; i += 1; continue; }
    if (ch === '“') { quote = '”'; out += ch; i += 1; continue; }
    if (ch === '(') {
      const end = findMatchingParenEnd(text, i);
      if (end > i) {
        const body = text.slice(i + 1, end - 1);
        if (!body.includes('@') && !body.includes('<') && !body.includes('>')) {
          out += ' ';
          i = end;
          continue;
        }
      }
    }
    out += ch;
    i += 1;
  }
  return out;
}

function findAngleSpans(text: string): Array<{ start: number; end: number; content: string }> {
  const spans: Array<{ start: number; end: number; content: string }> = [];
  let quote = '';
  let depth = 0;
  let start = -1;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\' && i + 1 < text.length) { i += 1; continue; }
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"') { quote = '"'; continue; }
    if (ch === '“') { quote = '”'; continue; }
    if (ch === '<') {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === '>' && depth > 0) {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        spans.push({ start, end: i, content: text.slice(start + 1, i) });
        start = -1;
      }
    }
  }
  return spans;
}

function normalizeBareCandidate(rawCandidate: string): string {
  let c = unwrapOuterPair(rawCandidate, [
    ['"', '"'], ["'", "'"], ['“', '”'], ['‘', '’'],
    ['<', '>'], ['(', ')'], ['[', ']'],
  ]);
  if (/^mailto:(?:\/\/)?/i.test(c)) {
    c = c.replace(/^mailto:(?:\/\/)?/i, '').replace(/\?.*$/, '').trim();
    c = unwrapOuterPair(c, [['"', '"'], ["'", "'"], ['<', '>']]);
  }
  c = c.trim();
  if (c.startsWith('<') && !c.slice(1).includes('<') && !c.includes('>')) {
    c = c.slice(1).trim();
  } else if (c.endsWith('>') && !c.slice(0, -1).includes('>') && !c.includes('<')) {
    c = c.slice(0, -1).trim();
  }
  const strippedPunct = c.replace(/[.:]+$/, '');
  if (strippedPunct !== c && !/\.\./.test(strippedPunct) && isValidRecipientEmail(strippedPunct)) {
    c = strippedPunct;
  }
  return c.trim();
}

function repairUnclosedRecipientText(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return s;
  if (s.includes('<') && !s.includes('>')) {
    const lt = s.lastIndexOf('<');
    if (s.slice(lt + 1).includes('@')) {
      return `${s}>`;
    }
  }
  return s;
}

function matchTrailingEmailWrapper(s: string): { prefix: string; email: string } | null {
  const repaired = repairUnclosedRecipientText(s);
  const spans = findAngleSpans(repaired);
  const emailSpans = spans.filter((span) => span.content.includes('@'));
  if (emailSpans.length > 0) {
    const lastSpan = emailSpans[emailSpans.length - 1];
    const after = stripNonEmailComments(repaired.slice(lastSpan.end + 1)).trim();
    if (!after) {
      const prefix = repaired.slice(0, lastSpan.start);
      let strippedPrefix = '';
      let idx = 0;
      for (const span of spans) {
        if (span.end >= lastSpan.start) break;
        strippedPrefix += prefix.slice(idx, span.start);
        idx = span.end + 1;
      }
      strippedPrefix += prefix.slice(idx);
      if (!/[<>]/.test(strippedPrefix)) {
        const email = normalizeBareCandidate(lastSpan.content);
        if (email) return { prefix: prefix.trim(), email };
      }
    }
    return null;
  }

  if (!/[<>]/.test(repaired)) {
    if (repaired.endsWith(')')) {
      let depth = 0;
      let openIdx = -1;
      for (let i = repaired.length - 1; i >= 0; i -= 1) {
        if (repaired[i] === ')') depth += 1;
        else if (repaired[i] === '(') {
          depth -= 1;
          if (depth === 0) { openIdx = i; break; }
        }
      }
      if (openIdx > 0) {
        const inner = normalizeBareCandidate(repaired.slice(openIdx + 1, -1));
        const prefix = repaired.slice(0, openIdx).trim();
        if (isValidRecipientEmail(inner) && prefix && !prefix.includes('@')) {
          return { prefix, email: inner };
        }
      }
    }
    const labelMatch = repaired.match(/^([^@()]+?)(?:\s*:\s+|\s+[-–—]\s+)(\S+@\S+)$/);
    if (labelMatch && !/^mailto$/i.test(labelMatch[1].trim())) {
      const email = normalizeBareCandidate(labelMatch[2]);
      if (isValidRecipientEmail(email)) {
        return { prefix: labelMatch[1].trim(), email };
      }
    }
  }
  return null;
}

function splitLeadingEmailsForPrefix(trimmed: string, targetStartIdx: number, targetEmail: string): string[] | null {
  const prefix = trimmed.slice(0, targetStartIdx).trim();
  if (!prefix || /^["'“‘]/.test(prefix)) return null;
  const cleanedPrefix = stripNonEmailComments(prefix).trim();
  const words = cleanedPrefix ? cleanedPrefix.split(/\s+/).filter(Boolean) : [];
  const leading: string[] = [];
  let splitAtWord = 0;
  for (let i = 0; i < words.length; i += 1) {
    const pieces = splitGluedRecipientToken(words[i]).map(normalizeBareCandidate);
    const allEmails = pieces.length > 0 && pieces.every(isValidRecipientEmail);
    if (!allEmails) break;
    const onlySameTarget = words.length === 1 && pieces.length === 1 && pieces[0].toLowerCase() === targetEmail.toLowerCase();
    if (onlySameTarget) break;
    leading.push(...pieces);
    splitAtWord = i + 1;
  }
  if (leading.length === 0) return null;
  const remainingPrefix = words.slice(splitAtWord).join(' ');
  const remainder = remainingPrefix ? `${remainingPrefix} ${trimmed.slice(targetStartIdx)}` : trimmed.slice(targetStartIdx);
  return [...leading, remainder.trim()];
}

function consumeTrailingComments(str: string, fromIdx: number): number {
  let j = fromIdx;
  while (j < str.length) {
    while (j < str.length && /[ \t]/.test(str[j])) j += 1;
    if (str[j] !== '(') break;
    const end = findMatchingParenEnd(str, j);
    if (end < 0) break;
    const body = str.slice(j + 1, end - 1);
    if (body.includes('@') || body.includes('<') || body.includes('>')) break;
    j = end;
  }
  return j;
}

function splitTopLevelSegments(raw: string, keepEmptyTail = false): string[] {
  const segments: string[] = [];
  let buf = '';
  let quote = '';
  let parenDepth = 0;
  let angleDepth = 0;
  let angleHasAt = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (quote) {
      if (ch === '\\' && i + 1 < raw.length) {
        buf += ch + raw[i + 1];
        i += 1;
        continue;
      }
      if (ch === quote) quote = '';
      buf += ch;
      continue;
    }
    if (ch === '"' && angleDepth === 0) { quote = '"'; buf += ch; continue; }
    if (ch === '“' && angleDepth === 0) { quote = '”'; buf += ch; continue; }
    if (ch === '<') {
      if (angleDepth === 0) angleHasAt = false;
      angleDepth += 1;
      buf += ch;
      continue;
    }
    if (ch === '>' && angleDepth > 0) {
      angleDepth -= 1;
      buf += ch;
      if (angleDepth === 0 && angleHasAt && parenDepth === 0) {
        const afterComments = consumeTrailingComments(raw, i + 1);
        let lookahead = afterComments;
        while (lookahead < raw.length && /[ \t]/.test(raw[lookahead])) lookahead += 1;
        if (lookahead < raw.length && raw[lookahead] !== ',' && raw[lookahead] !== ';') {
          buf += raw.slice(i + 1, afterComments);
          if (buf.trim()) segments.push(buf.trim());
          buf = '';
          i = lookahead - 1;
        }
      }
      continue;
    }
    if (angleDepth > 0) {
      if (angleHasAt && parenDepth === 0 && (ch === ',' || ch === ';')) {
        angleDepth = 0;
        angleHasAt = false;
      } else {
        if (ch === '@') angleHasAt = true;
        buf += ch;
        continue;
      }
    }
    if (ch === '(') { parenDepth += 1; buf += ch; continue; }
    if (ch === ')' && parenDepth > 0) { parenDepth -= 1; buf += ch; continue; }
    if (parenDepth === 0 && (ch === ',' || ch === ';')) {
      if (buf.trim()) segments.push(buf.trim());
      buf = '';
      continue;
    }
    buf += ch;
  }
  if (keepEmptyTail) {
    segments.push(buf);
  } else if (buf.trim()) {
    segments.push(buf.trim());
  }
  return segments;
}

/** Find index of the last top-level comma or semicolon outside quotes, brackets or comments. */
export function findLastTopLevelSeparator(value: string): number {
  const raw = String(value || '');
  let quote = '';
  let parenDepth = 0;
  let angleDepth = 0;
  let angleHasAt = false;
  let last = -1;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (quote) {
      if (ch === '\\' && i + 1 < raw.length) { i += 1; continue; }
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' && angleDepth === 0) { quote = '"'; continue; }
    if (ch === '“' && angleDepth === 0) { quote = '”'; continue; }
    if (ch === '<') { if (angleDepth === 0) angleHasAt = false; angleDepth += 1; continue; }
    if (ch === '>' && angleDepth > 0) { angleDepth -= 1; continue; }
    if (angleDepth > 0) {
      if (angleHasAt && parenDepth === 0 && (ch === ',' || ch === ';')) {
        angleDepth = 0;
        angleHasAt = false;
      } else {
        if (ch === '@') angleHasAt = true;
        continue;
      }
    }
    if (ch === '(') { parenDepth += 1; continue; }
    if (ch === ')' && parenDepth > 0) { parenDepth -= 1; continue; }
    if (parenDepth === 0 && (ch === ',' || ch === ';')) last = i;
  }
  return last;
}

export function splitGluedRecipientToken(token: string): string[] {
  let current = token;
  const out: string[] = [];
  while ((current.match(/@/g) || []).length > 1) {
    const match = current.match(GLUED_EMAIL_RE);
    if (!match) break;
    out.push(match[1]);
    current = match[2];
  }
  out.push(current);
  return out;
}

export type ParsedRecipient = {
  raw: string;
  name: string;
  email: string;
};

export function parseRecipientToken(token: string): ParsedRecipient {
  const cleaned = cleanRecipientText(token).trim();
  if (!cleaned) return { raw: '', name: '', email: '' };

  let s = unwrapOuterPair(cleaned, [['"', '"'], ["'", "'"], ['“', '”'], ['‘', '’']]);
  s = stripNonEmailComments(s).trim();
  s = unwrapOuterPair(s, [['"', '"'], ["'", "'"], ['“', '”'], ['‘', '’']]);

  const wrapped = matchTrailingEmailWrapper(s);
  if (wrapped) {
    const rawName = unwrapOuterPair(wrapped.prefix, [['"', '"'], ["'", "'"], ['“', '”'], ['‘', '’']]);
    const name = wrapped.email && emailKey(rawName) === wrapped.email.toLowerCase() ? '' : rawName;
    return { raw: cleaned, name, email: wrapped.email };
  }

  const repaired = repairUnclosedRecipientText(s);
  const email = normalizeBareCandidate(s);
  if (/[<>]/.test(repaired) && (!isValidRecipientEmail(email) || /[<>]/.test(email))) {
    return { raw: cleaned, name: '', email: s };
  }
  return { raw: cleaned, name: '', email };
}

/** Return normalized email if `token` yields a valid email address, otherwise ''. */
export function extractRecipientEmail(token: string): string {
  const parsed = parseRecipientToken(token);
  return isValidRecipientEmail(parsed.email) ? parsed.email : '';
}

export function emailKey(value: string) {
  const raw = cleanRecipientText(value).trim();
  if (!raw) return '';
  const parsed = parseRecipientToken(raw);
  const email = parsed.email || raw;
  const at = email.lastIndexOf('@');
  if (at < 1) return email.toLowerCase();
  return `${email.slice(0, at).toLowerCase()}@${email.slice(at + 1).toLowerCase()}`;
}

function expandSegmentTokens(segment: string): string[] {
  const trimmed = String(segment || '').trim();
  if (!trimmed) return [];

  const unwrapped = unwrapOuterPair(trimmed, [['"', '"'], ['“', '”']]);
  if (unwrapped !== trimmed) {
    if (findAngleSpans(unwrapped).some((span) => span.content.includes('@'))) {
      return expandSegmentTokens(unwrapped);
    }
    const innerSegments = splitTopLevelSegments(unwrapped);
    if (innerSegments.length > 1) {
      return innerSegments.flatMap(expandSegmentTokens);
    }
  }

  const spans = findAngleSpans(trimmed).filter((span) => span.content.includes('@'));
  if (spans.length > 0) {
    const firstSpan = spans[0];
    const targetEmail = normalizeBareCandidate(firstSpan.content);
    const split = splitLeadingEmailsForPrefix(trimmed, firstSpan.start, targetEmail);
    return split || [trimmed];
  }

  if (/[<>]/.test(trimmed)) return [trimmed];

  const wrapped = matchTrailingEmailWrapper(trimmed);
  if (wrapped) {
    const lastParenStart = trimmed.lastIndexOf('(');
    if (trimmed.endsWith(')') && lastParenStart > 0) {
      const split = splitLeadingEmailsForPrefix(trimmed, lastParenStart, wrapped.email);
      if (split) return split;
    }
    return [trimmed];
  }

  const commentStripped = stripNonEmailComments(trimmed).trim();
  if (!commentStripped) return [trimmed];

  const words = commentStripped.split(/\s+/).filter(Boolean);
  return words.flatMap((word) => {
    const cleanWord = unwrapOuterPair(word, [
      ['"', '"'], ["'", "'"], ['“', '”'], ['‘', '’'], ['(', ')'], ['[', ']'],
    ]);
    if (cleanWord.includes('(') || cleanWord.includes('[')) return [cleanWord];
    return splitGluedRecipientToken(cleanWord);
  });
}

export function parseRecipientTokens(rawStr: string, emailList?: string[]): ParsedRecipient[] {
  if (!rawStr && (!emailList || !emailList.length)) return [];
  const tokens = extractRecipientTokens(rawStr);
  if (!tokens.length && emailList && emailList.length) {
    return emailList.map((em) => ({ raw: em, name: '', email: em }));
  }
  return tokens.map(parseRecipientToken);
}

export function extractRecipientTokens(value: string): string[] {
  const raw = cleanRecipientText(value).replace(/[\r\n\t]+/g, ' ').trim();
  if (!raw) return [];
  return splitTopLevelSegments(raw)
    .flatMap(expandSegmentTokens)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Return any invalid tokens in a recipient field string for pre-send validation feedback. */
export function findInvalidRecipientTokens(value: string): string[] {
  return extractRecipientTokens(value).filter((token) => !extractRecipientEmail(token));
}

export function formatRecipientInput(value: string, trailingSeparator = false): string {
  const tokens = extractRecipientTokens(value);
  if (!tokens.length) return '';
  const joined = tokens.join(', ');
  return trailingSeparator ? `${joined}, ` : joined;
}

/** Append ", " when value ends cleanly with a valid recipient so another email can be typed immediately. */
export function prepareNextRecipientInput(value: string): string {
  const raw = cleanRecipientText(value);
  if (!raw.trim()) return raw;
  if (/(?:,|;|\s)$/.test(raw)) return raw;
  const lastSep = findLastTopLevelSeparator(raw);
  const tail = (lastSep >= 0 ? raw.slice(lastSep + 1) : raw).trim();
  if (!tail || !extractRecipientEmail(tail)) return raw;
  return formatRecipientInput(raw, true);
}

export function autoFormatRecipientChange(nextValue: string, prevValue = ''): string {
  const raw = cleanRecipientText(nextValue);
  if (!raw) return '';
  if (prevValue.endsWith(', ') && raw === prevValue.slice(0, -1)) {
    return raw.slice(0, -1);
  }
  const endsWithDelimiter = /(?:\s+|[;,])$/.test(raw);
  if (endsWithDelimiter) {
    const tokens = extractRecipientTokens(raw);
    if (tokens.length > 0 && extractRecipientEmail(tokens[tokens.length - 1])) {
      return formatRecipientInput(raw, true);
    }
  }
  const normalized = raw.replace(/[\r\n\t]+/g, ' ');
  const rawSegments = splitTopLevelSegments(normalized, true);
  return rawSegments
    .map((segment, idx, arr) => {
      const trimmed = segment.trim();
      const isLast = idx === arr.length - 1;
      if (!isLast) {
        const expanded = expandSegmentTokens(trimmed);
        return expanded.length ? expanded.join(', ') : trimmed;
      }
      if (!trimmed) return '';
      if ((trimmed.match(/@/g) || []).length > 1) {
        const expanded = expandSegmentTokens(trimmed);
        if (expanded.length > 1) return expanded.join(', ');
      }
      return segment.replace(/^\s+/, '');
    })
    .join(', ');
}

function uniqueAddresses(list: string[], skip: Set<string>) {
  const out: string[] = [];
  const seen = new Set(skip);
  for (const item of list) {
    const valid = extractRecipientEmail(item);
    if (!valid) continue;
    const key = emailKey(valid);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(valid);
  }
  return out;
}

export function replyFields(message: Pick<MailMessage, 'fromEmail' | 'subject' | 'toEmails'>, myEmail: string) {
  const validFrom = extractRecipientEmail(message.fromEmail || '');
  const mine = emailKey(myEmail);
  const validToList = (message.toEmails || []).map(extractRecipientEmail).filter(Boolean);
  const to = validFrom && emailKey(validFrom) === mine ? (validToList[0] || '') : (validFrom || validToList[0] || '');
  return { to, cc: '', subject: replySubject(message.subject), showExtra: false };
}

function quoteSubject(subject: string, prefix: 'Re' | 'Fw') {
  const clean = String(subject || '').replace(/[\r\n]+/g, ' ').trim();
  const pattern = prefix === 'Re' ? /^(re|ynt)\s*:/i : /^(fw|fwd|ileti)\s*:/i;
  const quoted = pattern.test(clean) ? clean : `${prefix}: ${clean}`;
  return quoted.slice(0, 500);
}

function replySubject(subject: string) {
  return quoteSubject(subject, 'Re');
}

export function quotedHtml(message: Pick<MailMessage, 'from' | 'fromEmail' | 'to' | 'date' | 'html' | 'subject'>, kind: 'reply' | 'forward') {
  const heading = kind === 'forward' ? '---------- İletilen ileti ----------' : `${message.from || message.fromEmail} yazdı:`;
  const excerpt = String(message.html || '').slice(0, 20000);
  return `<p><br></p><blockquote><p>${heading}</p>${excerpt}</blockquote>`;
}

export function forwardFields(
  message: Pick<MailMessage, 'fromEmail' | 'subject' | 'toEmails' | 'ccEmails' | 'from' | 'to' | 'date' | 'html' | 'uid' | 'attachments' | 'folder' | 'accountId'>,
  folder: FolderRole,
  accountId?: string,
) {
  const targetFolder = message.folder || folder;
  const targetAccountId = message.accountId || accountId;
  return {
    to: '',
    cc: '',
    subject: quoteSubject(message.subject, 'Fw'),
    body: quotedHtml(message, 'forward'),
    showExtra: false,
    attachments: (message.attachments || []).map((file) => ({
      filename: file.filename,
      contentType: file.contentType,
      size: file.size,
      source: {
        folder: targetFolder,
        uid: message.uid,
        index: file.index,
        ...(targetAccountId ? { accountId: targetAccountId } : {}),
      },
    })),
  };
}

export function replyAllFields(message: Pick<MailMessage, 'fromEmail' | 'subject' | 'toEmails' | 'ccEmails'>, myEmail: string) {
  const from = extractRecipientEmail(message.fromEmail || '');
  const mine = emailKey(myEmail);
  const fromKey = emailKey(from);
  const iSent = Boolean(fromKey && fromKey === mine);
  const others = uniqueAddresses([...(message.toEmails || []), ...(message.ccEmails || [])], new Set([mine, iSent ? '' : fromKey].filter(Boolean)));
  const to = iSent ? (others[0] || '') : (from || others[0] || '');
  const cc = uniqueAddresses(others, new Set([emailKey(to)])).join(', ');
  return { to, cc, subject: replySubject(message.subject), showExtra: Boolean(cc) };
}
