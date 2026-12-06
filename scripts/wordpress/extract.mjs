// Converts raw WP REST data (content/wordpress/raw) into clean Markdown files and
// downloads the images actually used. Read-only against the live site (GET only).
//   node scripts/wordpress/extract.mjs            # write markdown + download media
//   node scripts/wordpress/extract.mjs --no-download
import fs from 'node:fs';
import path from 'node:path';
import { htmlToMarkdown, decodeEntities } from './lib/html-to-md.mjs';
import { imageSize } from './lib/image-size.mjs';

const BASE = 'https://anitaleeconsulting.com';
const UA = 'Mozilla/5.0 (compatible; site-migration-audit/1.0)';
const ROOT = path.resolve(import.meta.dirname, '../../content/wordpress');
const RAW = path.join(ROOT, 'raw');
const MEDIA_DIR = path.join(ROOT, 'media');
const DOWNLOAD = !process.argv.includes('--no-download');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (f) => (fs.existsSync(path.join(RAW, f)) ? JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')) : []);
const text = (h) => decodeEntities((h || '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

const pages = readJson('pages.json');
const posts = readJson('posts.json');
const media = readJson('media.json');
const products = readJson('product.json');
const storeProducts = readJson('wc_store_products.json');
const popups = readJson('popups.json');

const BUILDER = 'WordPress block editor (Gutenberg) on Twenty Twenty-Five theme, with DesignSetGo blocks (wp-block-designsetgo-*) and GoDaddy Airo site-designer sections (airo-section-*). No shortcode page builder (no Elementor/Divi/WPBakery shortcodes found).';

// ---------- media lookup ----------
const stripSize = (u) => u.replace(/-\d+x\d+(\.[a-z0-9]+)$/i, '$1');
const mediaById = new Map(media.map((m) => [m.id, m]));
const mediaByUrl = new Map();
for (const m of media) {
  mediaByUrl.set(m.source_url, m);
  if (m.media_details?.original_image) mediaByUrl.set(m.source_url.replace(/[^/]+$/, m.media_details.original_image), m);
  for (const s of Object.values(m.media_details?.sizes || {})) mediaByUrl.set(s.source_url, m);
}
const findMedia = (url, wpId) => (wpId && mediaById.get(wpId)) || mediaByUrl.get(url) || mediaByUrl.get(stripSize(url)) || null;

/** usage registry: key = original URL */
const used = new Map();
function registerImage(img, where) {
  const m = findMedia(img.src, img.wpId);
  let original = img.src;
  if (m) original = m.media_details?.original_image ? m.source_url.replace(/[^/]+$/, m.media_details.original_image) : m.source_url;
  else original = stripSize(img.src);
  const key = original;
  if (!used.has(key)) used.set(key, { original, media: m, uses: [], displayedSrcs: new Set(), altsInPage: new Set() });
  const u = used.get(key);
  u.uses.push(where);
  u.displayedSrcs.add(img.src);
  if (img.alt !== undefined) u.altsInPage.add(img.alt ?? '');
  return u;
}

// ---------- frontmatter ----------
const yaml = (v) => {
  if (v === null || v === undefined || v === '') return '""';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return JSON.stringify(String(v));
};
const fm = (obj) => '---\n' + Object.entries(obj).map(([k, v]) => {
  if (Array.isArray(v)) return `${k}:${v.length ? '\n' + v.map((x) => `  - ${yaml(x)}`).join('\n') : ' []'}`;
  return `${k}: ${yaml(v)}`;
}).join('\n') + '\n---\n\n';

const localName = (url) => {
  const u = new URL(url);
  const rel = u.pathname.replace(/^\/wp-content\/uploads\//, '').replace(/\//g, '_');
  return rel;
};

function seo(item) {
  const j = item.aioseo_head_json || {};
  const md = item.aioseo_meta_data || {};
  return {
    seo_title: j.title || '',
    seo_description: j.description || '',
    seo_description_is_custom: Boolean(md.description),
    seo_canonical: j.canonical_url || '',
    seo_robots: j.robots || '',
    og_image: j['og:image'] || '',
    seo_plugin: 'All in One SEO (AIOSEO) 5.0.6.2',
  };
}

function writeDoc(dir, item, kind, extra = {}) {
  const html = item.content?.rendered || '';
  const { markdown, images, links, forms } = htmlToMarkdown(html, { base: BASE });
  const url = item.link;
  for (const img of images) registerImage(img, `${kind}:${item.slug} (${url})`);
  let featured = '';
  if (item.featured_media) {
    const fmM = mediaById.get(item.featured_media);
    if (fmM) {
      registerImage({ src: fmM.source_url, wpId: fmM.id, alt: undefined }, `${kind}:${item.slug} (featured image)`);
      featured = fmM.source_url;
    } else featured = `missing (media id ${item.featured_media} not public)`;
  }
  const front = {
    original_url: url,
    wp_id: item.id,
    type: kind,
    slug: item.slug,
    title: text(item.title?.rendered),
    date: item.date,
    modified: item.modified,
    status: item.status,
    template: item.template || '',
    parent: item.parent || 0,
    featured_image: featured,
    excerpt: text(item.excerpt?.rendered || ''),
    ...seo(item),
    builder: BUILDER,
    ...extra,
  };
  const body = markdown.trim() ? markdown : '_(No body content in the WordPress editor. This page is rendered by a plugin or template.)_\n';
  const notes = [];
  if (forms.length) notes.push(...forms.map((f) => `- Form found: ${f}`));
  const deadLinks = links.filter((l) => !l.href || l.href === '#');
  if (deadLinks.length) notes.push(`- Placeholder links (href="#"): ${deadLinks.map((l) => l.text || '(no text)').join(', ')}`);
  const file = path.join(ROOT, dir, `${item.slug}.md`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, fm(front) + body + (notes.length ? `\n<!-- extraction notes\n${notes.join('\n')}\n-->\n` : ''));
  return { file, images, links, forms, markdown };
}

const docs = [];
for (const p of pages) docs.push({ kind: 'page', item: p, ...writeDoc('pages', p, 'page') });
for (const p of posts) docs.push({ kind: 'post', item: p, ...writeDoc('posts', p, 'post') });

// Products (WooCommerce) – content from wp/v2/product, price/images from wc/store
for (const p of products) {
  const sp = storeProducts.find((s) => s.id === p.id) || {};
  const price = sp.prices ? `${sp.prices.currency_prefix}${(Number(sp.prices.price) / 10 ** sp.prices.currency_minor_unit).toFixed(sp.prices.currency_minor_unit)}${sp.prices.currency_suffix}` : '';
  for (const im of sp.images || []) registerImage({ src: im.src, wpId: im.id, alt: im.alt }, `product:${p.slug} (${p.link})`);
  docs.push({ kind: 'product', item: p, ...writeDoc('products', p, 'product', {
    price_shown: price,
    regular_price: sp.prices ? sp.prices.regular_price : '',
    sku: sp.sku || '',
    short_description: text(sp.short_description),
    categories: (sp.categories || []).map((c) => c.name),
    tags: (sp.tags || []).map((t) => t.name),
    in_stock: sp.is_in_stock ?? '',
    images: (sp.images || []).map((i) => i.src),
  }) });
}
for (const p of popups) docs.push({ kind: 'popup', item: p, ...writeDoc('popups', p, 'popup') });

// Header/footer template parts (from rendered homepage HTML)
const homeHtml = fs.existsSync(path.join(RAW, 'html/index.html')) ? fs.readFileSync(path.join(RAW, 'html/index.html'), 'utf8') : '';
const header = (homeHtml.match(/<header class="wp-block-template-part">[\s\S]*?<\/header>/) || [''])[0];
const footer = (homeHtml.match(/<footer class="wp-block-template-part">[\s\S]*?<\/footer>/) || [''])[0];
const hf = { header: htmlToMarkdown(header, { base: BASE }), footer: htmlToMarkdown(footer, { base: BASE }) };
for (const img of hf.header.images) registerImage(img, 'site header (all pages)');
for (const img of hf.footer.images) registerImage(img, 'site footer (all pages)');
// favicon / site icon
const icons = [...homeHtml.matchAll(/<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]*>/g)].map((m) => (m[0].match(/href="([^"]+)"/) || [])[1]).filter(Boolean);
for (const ic of new Set(icons.map(stripSize))) registerImage({ src: ic, wpId: null, alt: undefined }, 'site icon / favicon');
fs.mkdirSync(path.join(ROOT, 'site'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'site', 'header-footer.md'),
  `---\nsource: ${BASE}/ (rendered HTML template parts)\nnote: "Header and footer are block template parts shared by every page."\n---\n\n## Header\n\n${hf.header.markdown}\n## Footer\n\n${hf.footer.markdown}`);

// ---------- media classification ----------
function classify(url, m) {
  const f = url.split('/').pop().toLowerCase();
  const cap = text(m?.caption?.rendered || '').toLowerCase();
  if (/logo/.test(f)) return { category: 'logo', confidence: 'filename' };
  if (/placeholder/.test(f)) return { category: 'placeholder (WooCommerce default)', confidence: 'filename' };
  if (/speaks-tumbler|speaks-journal|grieving-with-grace/.test(f)) return { category: 'product photo', confidence: 'filename + attached to product' };
  if (/challenge-ad/.test(f)) return { category: 'promo graphic featuring Anita', confidence: 'filename + alt text' };
  if (/anita|branding|coach|sundresses|empowerment/.test(f)) return { category: 'photo of Anita (or her events)', confidence: /anita|coach|branding/.test(f) ? 'filename' : 'filename suggests her event; unsure if Anita is pictured' };
  if (/^\d+(-\d+)?\.(jpe?g|png|webp)$/.test(f)) return { category: 'stock-looking imagery', confidence: `numeric stock-style filename${cap ? ' + generic stock caption' : ''}` };
  if (/site-?icon|favicon|cropped-/.test(f)) return { category: 'site icon', confidence: 'filename' };
  return { category: 'unsure', confidence: 'no signal in filename' };
}

// ---------- download ----------
async function download(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return { status: 'exists' };
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return { status: res.status };
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  await sleep(600);
  return { status: res.status };
}

fs.mkdirSync(MEDIA_DIR, { recursive: true });
const out = [];
for (const u of used.values()) {
  const m = u.media;
  let file = localName(u.original);
  let dl = { status: 'skipped' };
  let sourceUsed = u.original;
  if (DOWNLOAD) {
    dl = await download(u.original, path.join(MEDIA_DIR, file));
    if (dl.status !== 200 && dl.status !== 'exists' && m) { // fall back to library source_url
      sourceUsed = m.source_url; file = localName(m.source_url);
      dl = await download(m.source_url, path.join(MEDIA_DIR, file));
    }
  }
  const p = path.join(MEDIA_DIR, file);
  const dims = fs.existsSync(p) ? imageSize(fs.readFileSync(p)) : null;
  out.push({
    file: fs.existsSync(p) ? `media/${file}` : null,
    original_url: sourceUsed,
    wp_library_url: m?.source_url || null,
    wp_media_id: m?.id ?? null,
    in_media_library: Boolean(m),
    alt: m ? (m.alt_text || '') : '',
    alt_in_page_html: [...u.altsInPage].filter((a) => a !== undefined),
    alt_missing: !(m?.alt_text), // no alt text in the media library
    alt_missing_in_page_html: [...u.altsInPage].some((a) => !a), // rendered at least once with alt="" (CSS backgrounds count)
    caption: text(m?.caption?.rendered || ''),
    title: text(m?.title?.rendered || ''),
    used_on: [...new Set(u.uses)],
    displayed_as: [...u.displayedSrcs],
    width: dims?.width ?? m?.media_details?.width ?? null,
    height: dims?.height ?? m?.media_details?.height ?? null,
    mime_type: m?.mime_type || dims?.type || null,
    bytes: fs.existsSync(p) ? fs.statSync(p).size : null,
    download_status: dl.status,
    ...classify(u.original, m),
  });
}
// Library items not used anywhere (listed, not downloaded)
const usedIds = new Set(out.map((o) => o.wp_media_id).filter(Boolean));
const unused = media.filter((m) => !usedIds.has(m.id)).map((m) => ({
  file: null,
  original_url: m.media_details?.original_image ? m.source_url.replace(/[^/]+$/, m.media_details.original_image) : m.source_url,
  wp_library_url: m.source_url,
  wp_media_id: m.id,
  alt: m.alt_text || '',
  alt_missing: !m.alt_text,
  caption: text(m.caption?.rendered || ''),
  used_on: [],
  width: m.media_details?.width ?? null,
  height: m.media_details?.height ?? null,
  mime_type: m.mime_type,
  note: 'In the media library but not referenced by any page, post, product, popup, header or footer. Not downloaded.',
  ...classify(m.source_url, m),
}));
fs.writeFileSync(path.join(ROOT, 'media.json'), JSON.stringify({
  generated: new Date().toISOString(),
  note: 'used = images referenced by published content (downloaded to media/). unused_library_items = media library entries not referenced anywhere (not downloaded). Category is a guess from filename/caption/context only.',
  used: out,
  unused_library_items: unused,
}, null, 2));

// summary for inventory building
fs.writeFileSync(path.join(RAW, '_extract-summary.json'), JSON.stringify({
  docs: docs.map((d) => ({ kind: d.kind, slug: d.item.slug, url: d.item.link, file: path.relative(ROOT, d.file), links: d.links, forms: d.forms })),
  header: hf.header, footer: hf.footer, icons,
}, null, 2));
console.log(`docs: ${docs.length}, images used: ${out.length}, unused library: ${unused.length}`);
for (const o of out) console.log(o.download_status, o.file, o.width + 'x' + o.height, o.category);
