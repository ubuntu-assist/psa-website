// Comment formatting (a small, safe Markdown subset — like Stack Overflow comments).
// Everything is HTML-escaped first; only these constructs become markup:
//   **bold**  *italic* / _italic_  `code`  ```code block```  [text](https://…)
//   bare https:// links  > quote  - list / 1. list   blank line = new paragraph
// Shared by the server (stored HTML) and the browser (live preview).

const ESC = /** @type {Record<string, string>} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' });
const esc = (/** @type {string} */ s) => s.replace(/[&<>"']/g, (c) => ESC[c]);

const LINK_ATTRS = 'target="_blank" rel="nofollow ugc noopener"';

/** inline formatting on an already-escaped line @param {string} s */
function inline(s) {
  /** @type {string[]} */
  const codes = [];
  // protect inline code first
  s = s.replace(/`([^`\n]+)`/g, (_, c) => `\u0000${codes.push(`<code>${c}</code>`) - 1}\u0000`);
  // [text](url) — url already escaped; only http(s)
  s = s.replace(/\[([^\]\n]{1,200})\]\((https?:\/\/[^\s)]{1,500})\)/g, (_, t, u) => `<a href="${u}" ${LINK_ATTRS}>${t}</a>`);
  // bare links (not inside an attribute or an anchor we just made)
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]{2,500})/g, (_, pre, u) => `${pre}<a href="${u}" ${LINK_ATTRS}>${u}</a>`);
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[Number(i)]);
}

/** @param {string} src @returns {string} safe HTML */
export function formatComment(src) {
  const text = String(src || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return '';
  /** @type {string[]} */
  const out = [];
  // split out fenced code blocks
  const parts = text.split(/```(?:[a-z0-9+-]*)\n?([\s\S]*?)```/gi);
  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      out.push(`<pre><code>${esc(part.replace(/\n$/, ''))}</code></pre>`);
      return;
    }
    for (const block of part.split(/\n{2,}/)) {
      const lines = block.split('\n').filter((l) => l.trim() !== '');
      if (!lines.length) continue;
      if (lines.every((l) => /^\s*>\s?/.test(l))) {
        out.push(`<blockquote><p>${lines.map((l) => inline(esc(l.replace(/^\s*>\s?/, '')))).join('<br>')}</p></blockquote>`);
      } else if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
        out.push(`<ul>${lines.map((l) => `<li>${inline(esc(l.replace(/^\s*[-*]\s+/, '')))}</li>`).join('')}</ul>`);
      } else if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
        out.push(`<ol>${lines.map((l) => `<li>${inline(esc(l.replace(/^\s*\d+[.)]\s+/, '')))}</li>`).join('')}</ol>`);
      } else {
        out.push(`<p>${lines.map((l) => inline(esc(l))).join('<br>')}</p>`);
      }
    }
  });
  return out.join('');
}
