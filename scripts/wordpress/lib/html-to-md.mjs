// Minimal, dependency-free HTML -> Markdown converter tuned for WordPress block
// editor (Gutenberg + DesignSetGo) output. Keeps headings, paragraphs, lists,
// links, bold/italic, images (incl. cover background images), blockquotes,
// embeds (as links) and notes forms. Layout wrappers are dropped.

const NAMED = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
  hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', copy: '©', reg: '®',
  trade: '™', middot: '·', bull: '•', times: '×', eacute: 'é', laquo: '«', raquo: '»',
};
export function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
}

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? decodeEntities(m[2] ?? m[3] ?? m[4] ?? '') : null;
};

const BLOCK = new Set(['p', 'div', 'section', 'article', 'header', 'footer', 'main', 'aside', 'nav',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'figure', 'figcaption', 'blockquote',
  'table', 'tr', 'td', 'th', 'thead', 'tbody', 'hr', 'pre', 'details', 'summary', 'dl', 'dt', 'dd']);

/**
 * @param {string} html
 * @param {{base?: string}} opts
 * @returns {{markdown: string, images: Array<{src:string, alt:string, kind:string, wpId:number|null, width:number|null, height:number|null, srcset:string|null}>, links: Array<{href:string,text:string}>, forms: string[]}}
 */
export function htmlToMarkdown(html, opts = {}) {
  const base = opts.base || '';
  const images = [];
  const links = [];
  const forms = [];

  // Pre-clean
  html = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<form\b[\s\S]*?<\/form>/gi, (f) => {
      const labels = [...f.matchAll(/<label[^>]*>([\s\S]*?)<\/label>/gi)]
        .map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      const id = (f.match(/wpforms-form-(\d+)|id="([^"]+)"/) || []).slice(1).find(Boolean) || '';
      const submit = (f.match(/<button[^>]*type="submit"[^>]*>([\s\S]*?)<\/button>/i) || [])[1];
      const note = `[FORM${id ? ' ' + id : ''}: fields = ${labels.join(' | ') || 'unknown'}${submit ? `; submit = "${decodeEntities(submit.replace(/<[^>]+>/g, '')).trim()}"` : ''}]`;
      forms.push(note);
      return `<p>${note.replace(/</g, '&lt;')}</p>`;
    });

  const abs = (u) => {
    if (!u) return u;
    if (u.startsWith('//')) return 'https:' + u;
    if (u.startsWith('/') && base) return base.replace(/\/$/, '') + u;
    return u;
  };

  const blocks = []; // {prefix, text}
  let buf = '';
  const listStack = []; // {type:'ul'|'ol', n}
  let quoteDepth = 0;
  let pre = false;
  let currentBlockTag = 'p';
  const inlineStack = []; // {tag, start, href}

  const flush = () => {
    let text = buf.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
    buf = '';
    if (!text) return;
    let prefix = '';
    const h = currentBlockTag.match(/^h([1-6])$/);
    if (h) { prefix = '#'.repeat(Number(h[1])) + ' '; text = text.replace(/\n/g, ' '); }
    else if (currentBlockTag === 'li' && listStack.length) {
      const l = listStack[listStack.length - 1];
      const indent = '  '.repeat(listStack.length - 1);
      prefix = indent + (l.type === 'ol' ? `${++l.n}. ` : '- ');
      text = text.replace(/\n/g, '\n' + indent + '  ');
    } else if (currentBlockTag === 'figcaption') { text = `*${text}*`; }
    else if (currentBlockTag === 'li-cont') { prefix = '  '.repeat(listStack.length); }
    if (quoteDepth) { prefix = '> '.repeat(quoteDepth) + prefix; text = text.replace(/\n/g, '\n' + '> '.repeat(quoteDepth)); }
    blocks.push({ text: prefix + text, tight: currentBlockTag === 'li' || currentBlockTag === 'li-cont' });
    if (currentBlockTag === 'li') currentBlockTag = 'li-cont';
  };

  const addImage = (src, alt, kind, tag) => {
    src = abs(src);
    const cls = tag ? attr(tag, 'class') || '' : '';
    const idm = cls.match(/wp-image-(\d+)/);
    images.push({
      src, alt: alt ?? '', kind,
      wpId: idm ? Number(idm[1]) : null,
      width: tag && attr(tag, 'width') ? Number(attr(tag, 'width')) : null,
      height: tag && attr(tag, 'height') ? Number(attr(tag, 'height')) : null,
      srcset: tag ? attr(tag, 'srcset') : null,
    });
    return `![${(alt || '').replace(/[\[\]]/g, '')}](${src})`;
  };

  const re = /<\/?([a-zA-Z0-9-]+)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[3] !== undefined) {
      let t = decodeEntities(m[3]);
      if (!pre) t = t.replace(/\s+/g, ' ');
      if (buf === '' || /\s$/.test(buf)) t = t.replace(/^ /, '');
      buf += t;
      continue;
    }
    const full = m[0];
    const tag = m[1].toLowerCase();
    const closing = full.startsWith('</');

    // background images on any element (cover blocks)
    if (!closing) {
      const style = attr(full, 'style') || '';
      const bg = style.match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/i);
      if (bg) { flush(); blocks.push({ text: addImage(bg[1], '', 'background', full) + ' <!-- background image -->' }); }
    }

    if (BLOCK.has(tag)) {
      if (tag === 'hr' && !closing) { flush(); blocks.push({ text: '---' }); continue; }
      if (tag === 'ul' || tag === 'ol') {
        flush();
        if (!closing) listStack.push({ type: tag, n: 0 }); else listStack.pop();
        currentBlockTag = listStack.length ? 'li-cont' : 'p';
        continue;
      }
      if (tag === 'blockquote') { flush(); quoteDepth += closing ? -1 : 1; currentBlockTag = 'p'; continue; }
      if (tag === 'pre') { flush(); pre = !closing; if (closing) { /* nothing */ } continue; }
      flush();
      if (!closing) {
        if (/^h[1-6]$/.test(tag) || tag === 'li' || tag === 'figcaption') currentBlockTag = tag;
        else if (!(currentBlockTag === 'li-cont' && listStack.length)) currentBlockTag = 'p';
      } else {
        currentBlockTag = listStack.length ? 'li-cont' : 'p';
      }
      continue;
    }

    switch (tag) {
      case 'br': if (!closing) buf += '\n'; break;
      case 'strong': case 'b':
        if (!closing) inlineStack.push({ tag: 'strong', start: buf.length });
        else closeInline('strong', (t) => (t.trim() ? `**${t.trim()}**${/\s$/.test(t) ? ' ' : ''}` : t));
        break;
      case 'em': case 'i':
        if (!closing) inlineStack.push({ tag: 'em', start: buf.length });
        else closeInline('em', (t) => (t.trim() ? `*${t.trim()}*${/\s$/.test(t) ? ' ' : ''}` : t));
        break;
      case 'a':
        if (!closing) inlineStack.push({ tag: 'a', start: buf.length, href: abs(attr(full, 'href')) });
        else closeInline('a', (t, ent) => {
          const text = t.trim();
          if (!ent.href || ent.href === '#') { links.push({ href: ent.href || '', text }); return text ? `[${text}](${ent.href || '#'})` : ''; }
          links.push({ href: ent.href, text });
          return `[${text || ent.href}](${ent.href})`;
        });
        break;
      case 'img':
        if (!closing) {
          if (/emoji/.test(attr(full, 'class') || '')) { buf += attr(full, 'alt') || ''; break; }
          buf += addImage(attr(full, 'src'), attr(full, 'alt'), 'img', full);
        }
        break;
      case 'iframe':
        if (!closing) { const s = abs(attr(full, 'src')); buf += `[Embedded: ${attr(full, 'title') || s}](${s})`; }
        break;
      case 'video': case 'source': case 'audio':
        if (!closing && attr(full, 'src')) { const s = abs(attr(full, 'src')); buf += `[Video: ${s.split('/').pop()}](${s})`; }
        break;
      default: break;
    }
  }
  flush();

  function closeInline(t, wrap) {
    for (let i = inlineStack.length - 1; i >= 0; i--) {
      if (inlineStack[i].tag === t) {
        const ent = inlineStack.splice(i, 1)[0];
        const inner = buf.slice(ent.start);
        buf = buf.slice(0, ent.start) + wrap(inner, ent);
        return;
      }
    }
  }

  // join: list items tight, others separated by blank line
  let md = '';
  blocks.forEach((b, i) => {
    if (i === 0) { md = b.text; return; }
    md += (b.tight && blocks[i - 1].tight ? '\n' : '\n\n') + b.text;
  });
  md = md.replace(/\n{3,}/g, '\n\n').trim() + '\n';
  return { markdown: md, images, links, forms };
}
