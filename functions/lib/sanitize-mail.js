const sanitizeHtml = require('sanitize-html');

const SAFE_IMAGE_SRC = /^(?:https?:\/\/|data:image\/(?:png|jpe?g|pjpeg|gif|webp|bmp|avif|x-icon|vnd\.microsoft\.icon);base64,)/i;
const SAFE_CSS_URL = /^(?:https?:\/\/|data:image\/(?:png|jpe?g|pjpeg|gif|webp|bmp|avif);base64,)/i;
const DANGEROUS_CSS = /@import\b|expression\s*\(|javascript\s*:|vbscript\s*:|-moz-binding\s*:|behavior\s*:|<\/?style/i;

function sanitizeCssUrls(css, allowRemoteUrl) {
  return String(css || '').replace(/url\(\s*(['"]?)([^)'"\r\n]+)\1\s*\)/gi, (_match, _q, rawUrl) => {
    const clean = String(rawUrl || '').trim();
    if (!SAFE_CSS_URL.test(clean)) return 'none';
    if (!allowRemoteUrl && /^https?:\/\//i.test(clean)) return 'none';
    return `url("${clean.replace(/["'<>\\]/g, '')}")`;
  });
}

function sanitizeInlineCss(rawStyle, { allowRemoteUrl = true } = {}) {
  const src = String(rawStyle || '').trim();
  if (!src) return '';
  const kept = [];
  for (const part of src.split(';')) {
    const decl = part.trim();
    if (!decl || !decl.includes(':')) continue;
    if (DANGEROUS_CSS.test(decl)) continue;
    const colon = decl.indexOf(':');
    const prop = decl.slice(0, colon).trim().toLowerCase();
    let val = decl.slice(colon + 1).trim();
    if (!/^-?[a-z][a-z0-9-]*$/i.test(prop) || !val) continue;
    if (prop === 'position' && /^fixed$/i.test(val)) val = 'relative';
    val = sanitizeCssUrls(val, allowRemoteUrl).replace(/</g, '');
    if (!val || val === 'none' && /url\(/i.test(decl)) continue;
    kept.push(`${prop}: ${val}`);
  }
  return kept.join('; ');
}

function sanitizeStyleBlock(rawCss, { allowRemoteUrl = true } = {}) {
  let css = String(rawCss || '').slice(0, 80000);
  if (!css.trim()) return '';
  css = css
    .replace(/<!--|-->/g, '')
    .replace(/<\/?\s*style[^>]*>/gi, '')
    .replace(/@import\b[^;]*(;|$)/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, 'none')
    .replace(/(?:javascript|vbscript)\s*:[^;}"']*/gi, 'none')
    .replace(/(?:-moz-binding|behavior)\s*:[^;}"']*/gi, '')
    .replace(/position\s*:\s*fixed/gi, 'position: relative')
    .replace(/([^{]*\b(?:html|body)\b[^{]*\{[^}]*?)overflow(?:-y)?\s*:\s*hidden\s*;?/gi, '$1')
    .replace(/</g, '\\3c ');
  return sanitizeCssUrls(css, allowRemoteUrl).trim();
}

function sanitizeSrcset(srcset) {
  return String(srcset || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const parts = entry.split(/\s+/);
      const url = parts[0] || '';
      if (!SAFE_IMAGE_SRC.test(url)) return '';
      return parts.slice(0, 2).join(' ');
    })
    .filter(Boolean)
    .join(', ');
}

function applySafeStyleAttr(attribs) {
  if (!attribs || !attribs.style) return attribs;
  const cleaned = sanitizeInlineCss(attribs.style);
  if (cleaned) attribs.style = cleaned;
  else delete attribs.style;
  return attribs;
}

function sanitizeMailHtml(input) {
  const raw = String(input || '');
  if (!raw.trim()) return '';
  const sanitized = sanitizeHtml(raw, {
    allowVulnerableTags: true,
    allowedTags: [
      'a', 'abbr', 'address', 'article', 'aside', 'b', 'bdi', 'bdo', 'blockquote', 'br',
      'caption', 'center', 'cite', 'code', 'col', 'colgroup', 'dd', 'del', 'details', 'dfn',
      'div', 'dl', 'dt', 'em', 'figcaption', 'figure', 'font', 'footer', 'h1', 'h2', 'h3',
      'h4', 'h5', 'h6', 'header', 'hr', 'i', 'img', 'ins', 'kbd', 'li', 'main', 'mark', 'nav',
      'ol', 'p', 'pre', 'q', 's', 'samp', 'section', 'small', 'span', 'strong', 'style', 'sub',
      'summary', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'time', 'tr', 'tt',
      'u', 'ul', 'var', 'wbr',
    ],
    allowedAttributes: {
      '*': ['style', 'class', 'id', 'dir', 'lang', 'title', 'align', 'valign', 'bgcolor', 'width', 'height', 'role'],
      a: ['href', 'target', 'rel', 'name'],
      img: ['src', 'alt', 'width', 'height', 'srcset', 'border', 'hspace', 'vspace'],
      font: ['color', 'face', 'size'],
      td: ['colspan', 'rowspan', 'align', 'valign', 'width', 'height', 'bgcolor', 'background', 'nowrap'],
      th: ['colspan', 'rowspan', 'align', 'valign', 'width', 'height', 'bgcolor', 'background', 'nowrap', 'scope'],
      table: ['width', 'align', 'border', 'cellpadding', 'cellspacing', 'bgcolor', 'background', 'rules', 'frame'],
      tr: ['align', 'valign', 'bgcolor'],
      tbody: ['align', 'valign'],
      thead: ['align', 'valign'],
      tfoot: ['align', 'valign'],
      col: ['span', 'width', 'align', 'valign'],
      colgroup: ['span', 'width', 'align', 'valign'],
      hr: ['color', 'size', 'width', 'noshade'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
    transformTags: {
      '*': (tagName, attribs) => {
        const next = { ...attribs };
        applySafeStyleAttr(next);
        if (next.background && !SAFE_IMAGE_SRC.test(next.background)) {
          delete next.background;
        }
        return { tagName, attribs: next };
      },
      a: (_tag, attribs) => {
        const href = attribs.href || '';
        const safe = /^(https?:|mailto:)/i.test(href) ? href : undefined;
        const next = { ...attribs, target: '_blank', rel: 'noreferrer noopener' };
        if (safe) next.href = safe;
        else delete next.href;
        applySafeStyleAttr(next);
        return { tagName: 'a', attribs: next };
      },
      img: (_tag, attribs) => {
        const src = attribs.src || '';
        const ok = SAFE_IMAGE_SRC.test(src);
        const next = { ...attribs, alt: attribs.alt || '' };
        if (ok) next.src = src;
        else delete next.src;
        if (attribs.srcset) {
          const safeSet = sanitizeSrcset(attribs.srcset);
          if (safeSet) next.srcset = safeSet;
          else delete next.srcset;
        }
        applySafeStyleAttr(next);
        return { tagName: 'img', attribs: next };
      },
    },
  });

  return sanitized.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_m, cssBody) => {
    const cleaned = sanitizeStyleBlock(cssBody);
    return cleaned ? `<style>${cleaned}</style>` : '';
  });
}

function textToHtml(text) {
  const escaped = String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  if (!escaped.trim()) return '';
  return `<p>${escaped.replace(/\n/g, '<br>')}</p>`;
}

function visibleText(html) {
  if (!html) return '';
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = { sanitizeMailHtml, sanitizeInlineCss, sanitizeStyleBlock, textToHtml, visibleText };
