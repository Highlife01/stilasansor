const { domainToASCII } = require('node:url');
const { publicError } = require('./errors');

// Longest-first ordering ensures compound/long TLDs (e.g. .com.tr, .kep.tr, .company) match before short prefixes (.co, .com).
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

/** Strip zero-width/bidi artifacts and normalize non-breaking spaces. */
function cleanAddressText(value) {
  return String(value || '')
    .replace(INVISIBLE_UNICODE_RE, '')
    .replace(UNICODE_SPACE_RE, ' ');
}

/** Validate local-part syntax and dotted ASCII/IDN DNS domain labels. */
function isStrictEmail(email) {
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
  const asciiDomain = /[^\x00-\x7F]/.test(domain) ? domainToASCII(domain) : domain;
  if (!asciiDomain || asciiDomain.length > 253) return false;
  const labels = asciiDomain.split('.');
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label)) return false;
  }
  const tld = labels[labels.length - 1];
  return tld.length >= 2 && !/^\d+$/.test(tld);
}

/** Split missing-space emails glued together (e.g. a@b.comc@d.com). */
function splitGluedEmails(token) {
  let current = token;
  const out = [];
  while ((current.match(/@/g) || []).length > 1) {
    const match = current.match(GLUED_EMAIL_RE);
    if (!match) break;
    out.push(match[1]);
    current = match[2];
  }
  out.push(current);
  return out;
}

/** Find the closing `)` index+1 matching `text[openIndex] === '('`, or -1 if unbalanced. */
function findMatchingParenEnd(text, openIndex) {
  let depth = 1;
  let j = openIndex + 1;
  let quote = '';
  while (j < text.length && depth > 0) {
    const ch = text[j];
    if (quote) {
      if (ch === '\\' && j + 1 < text.length) {
        j += 2;
        continue;
      }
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

function unwrapOuterPair(str, pairs) {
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

function stripNonEmailComments(text) {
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
        const commentBody = text.slice(i + 1, end - 1);
        if (!commentBody.includes('@') && !commentBody.includes('<') && !commentBody.includes('>')) {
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

function findAngleSpans(text) {
  const spans = [];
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

function normalizeBareCandidate(rawCandidate) {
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
  if (strippedPunct !== c && !/\.\./.test(strippedPunct) && isStrictEmail(strippedPunct)) {
    c = strippedPunct;
  }
  return c.trim();
}

function repairUnclosedAddressText(raw) {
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

function matchTrailingEmailWrapper(s) {
  const repaired = repairUnclosedAddressText(s);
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
        const inner = normalizeBareCandidate(lastSpan.content);
        if (isStrictEmail(inner)) return inner;
      }
    }
    return '';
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
        if (isStrictEmail(inner) && prefix && !prefix.includes('@')) {
          return inner;
        }
      }
    }
    const labelMatch = repaired.match(/^([^@()]+?)(?:\s*:\s+|\s+[-–—]\s+)(\S+@\S+)$/);
    if (labelMatch && !/^mailto$/i.test(labelMatch[1].trim())) {
      const email = normalizeBareCandidate(labelMatch[2]);
      if (isStrictEmail(email)) return email;
    }
  }
  return '';
}

function splitLeadingEmailsForPrefix(trimmed, targetStartIdx, targetEmail) {
  const prefix = trimmed.slice(0, targetStartIdx).trim();
  if (!prefix || /^["'“‘]/.test(prefix)) return null;
  const cleanedPrefix = stripNonEmailComments(prefix).trim();
  const words = cleanedPrefix ? cleanedPrefix.split(/\s+/).filter(Boolean) : [];
  const leading = [];
  let splitAtWord = 0;
  for (let i = 0; i < words.length; i += 1) {
    const pieces = splitGluedEmails(words[i]).map(normalizeBareCandidate);
    const allEmails = pieces.length > 0 && pieces.every(isStrictEmail);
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

/** Extract and validate a single email address from a tokenized recipient entry. */
function extractEmailFromPart(rawPart) {
  let s = cleanAddressText(rawPart).trim();
  if (!s) return '';
  s = unwrapOuterPair(s, [['"', '"'], ["'", "'"], ['“', '”'], ['‘', '’']]);
  s = stripNonEmailComments(s).trim();
  s = unwrapOuterPair(s, [['"', '"'], ["'", "'"], ['“', '”'], ['‘', '’']]);

  const wrappedEmail = matchTrailingEmailWrapper(s);
  if (wrappedEmail) return wrappedEmail;

  const repaired = repairUnclosedAddressText(s);
  const candidate = normalizeBareCandidate(s);
  if (/[<>]/.test(repaired) && (!isStrictEmail(candidate) || /[<>]/.test(candidate))) return '';
  return isStrictEmail(candidate) ? candidate : '';
}

function consumeTrailingComments(str, fromIdx) {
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

function splitTopLevelSegments(raw) {
  const segments = [];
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
  if (buf.trim()) segments.push(buf.trim());
  return segments;
}

function expandSegment(segment) {
  const trimmed = String(segment || '').trim();
  if (!trimmed) return [];

  const unwrapped = unwrapOuterPair(trimmed, [['"', '"'], ['“', '”']]);
  if (unwrapped !== trimmed) {
    if (findAngleSpans(unwrapped).some((span) => span.content.includes('@'))) {
      return expandSegment(unwrapped);
    }
    const innerSegments = splitTopLevelSegments(unwrapped);
    if (innerSegments.length > 1) {
      return innerSegments.flatMap(expandSegment);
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

  const wrappedEmail = matchTrailingEmailWrapper(trimmed);
  if (wrappedEmail) {
    const lastParenStart = trimmed.lastIndexOf('(');
    if (trimmed.endsWith(')') && lastParenStart > 0) {
      const split = splitLeadingEmailsForPrefix(trimmed, lastParenStart, wrappedEmail);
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
    return splitGluedEmails(cleanWord);
  });
}

function tokenizeAddressList(raw) {
  const cleaned = cleanAddressText(raw).trim();
  if (!cleaned) return [];
  return splitTopLevelSegments(cleaned)
    .flatMap(expandSegment)
    .map((part) => part.trim())
    .filter(Boolean);
}

function formatInvalidAddressError(part, fieldLabel) {
  const preview = String(part || '')
    .replace(/[\r\n\0\t]+/g, ' ')
    .trim()
    .slice(0, 60);
  const scope = fieldLabel ? ` (${fieldLabel})` : '';
  return preview ? `Alıcı adresi geçersiz${scope}: "${preview}"` : `Alıcı adresi geçersiz${scope}.`;
}

/** Parse and strictly validate a comma/semicolon/space/glued address list, rejecting header injection. */
function parseAddressList(value, fieldLabel = '') {
  const raw = cleanAddressText(value).trim();
  if (!raw) return [];
  if (/[\r\n\0]/.test(raw)) throw publicError(400, 'Alıcı adresi geçersiz.');
  const parts = tokenizeAddressList(raw);
  if (parts.length > 5000) throw publicError(400, 'Çok fazla alıcı.');
  return parts.map((part) => {
    const email = extractEmailFromPart(part);
    if (!isStrictEmail(email)) throw publicError(400, formatInvalidAddressError(part, fieldLabel));
    return email;
  });
}

/** Normalize an extracted message header email to a strict email string, returning '' for invalid placeholders. */
function normalizeHeaderEmail(raw) {
  return extractEmailFromPart(raw);
}

/** Format envelope address items with proper RFC quoting when display names contain punctuation. */
function formatEnvelopeAddresses(list) {
  return (list || [])
    .filter((item) => item && (item.name || item.address))
    .map((item) => {
      const name = cleanAddressText(item.name || '').replace(/[\r\n\0]+/g, ' ').trim();
      const addr = cleanAddressText(item.address || '').replace(/[\r\n\0]+/g, '').trim();
      if (name && addr) {
        const quotedName = /[,;<>"\\()]/.test(name)
          ? `"${name.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
          : name;
        return `${quotedName} <${addr}>`;
      }
      return addr || name;
    })
    .join(', ');
}

module.exports = {
  isStrictEmail,
  splitGluedEmails,
  tokenizeAddressList,
  extractEmailFromPart,
  parseAddressList,
  normalizeHeaderEmail,
  formatEnvelopeAddresses,
};
