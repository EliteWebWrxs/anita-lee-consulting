#!/usr/bin/env node
// Converts the extracted WordPress content (content/wordpress/) into a Sanity
// NDJSON import file: content/wordpress/sanity-import.ndjson
//
//   node scripts/wordpress/to-sanity.mjs
//   npx sanity dataset import content/wordpress/sanity-import.ndjson <dataset>   (NOT run here)
//
// Built-ins only. Body text is converted Markdown -> Portable Text (richText).
// Images use the `_sanityAsset: "image@file://<abs path>"` convention, so
// `sanity dataset import` uploads the local files from content/wordpress/media/.
//
// ---------------------------------------------------------------------------
// MAPPING (matched against sanity/schemaTypes as of extraction; adjust here)
// ---------------------------------------------------------------------------
// WP page  -> page { title, slug, hideNavigation:false, needsReview, sections[] }
//   Body is split into `textSection` items at every H1/H2: heading = H1/H2 text,
//   body = richText (Portable Text) of everything up to the next H1/H2.
//   richText allows styles normal/h2/h3/h4/blockquote only, so:
//     H3 -> h3, H4 -> h4, H5/H6 (WP "eyebrow" labels) -> normal paragraph.
//   Images inside the body -> accessibleImage { _sanityAsset, alt, caption }.
//   Internal absolute links https://anitaleeconsulting.com/x -> /x .
//   "#popmake-181" links (WP Popup Maker discovery-call popup) are kept as-is:
//     they do nothing on the new site and must be re-pointed to booking.
//   seo: AIOSEO titles/descriptions on the live site are auto-generated
//     (no custom values were set), so `seo` is left empty.
//   Slug "home" is reserved in lib/routes.ts, so the WP home page becomes
//     slug "home-page" and is set as siteSettings.homePage (served at /).
//   Skipped pages: cart, checkout, my-account (WooCommerce system pages,
//     no editor content), privacy-2 and terms-2 (exact duplicates of
//     privacy and terms). privacy/terms are WP boilerplate -> needsReview:true.
// WP post  -> post { title, slug, publishedAt, author, categories, excerpt,
//                    mainImage, body } (the live site has 0 posts)
// WP user  -> author "Anita Lee" { name, slug, image, bio } ; credentials left
//             EMPTY on purpose (schema: only credentials Anita has confirmed).
// WP category -> category { title, slug, description }
// Shop "Customer Reviews" -> testimonial (imported as DRAFTS, permissionToPublish
//             false, sourceType "other"; the live text is verbatim).
// Header/footer/contact -> siteSettings (singleton id "siteSettings").
//   socialLinks: only YouTube has a real URL (returns 200); active:false until
//   Anita confirms. Facebook/Instagram link to "#" on the live site: omitted.
// Not imported (no schema type): WooCommerce products, Popup Maker popups.
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '../../content/wordpress');
const OUT = path.join(ROOT, 'sanity-import.ndjson');
const SITE = 'https://anitaleeconsulting.com';

const SKIP_PAGES = new Set(['cart', 'checkout', 'my-account', 'privacy-2', 'terms-2']);
const NEEDS_REVIEW = new Set(['privacy', 'terms']);
const SLUG_OVERRIDE = { home: 'home-page' };
// Plugin error output captured from the live About page (Instagram Feed plugin
// has no feed configured). Kept in the Markdown record, dropped from the import.
const PLUGIN_NOISE = [/This error message is only visible to WordPress admins/, /Error: No feed with the ID/, /Please go to the Instagram Feed settings/];

// ---------- helpers ----------
let keyCounter = 0;
const key = () => crypto.createHash('sha1').update(String(++keyCounter)).digest('hex').slice(0, 12);

function parseFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n\n?/);
  if (!m) return { data: {}, body: src };
  const data = {};
  let current = null;
  for (const line of m[1].split('\n')) {
    const li = line.match(/^  - (.*)$/);
    if (li && current) { data[current].push(JSON.parse(li[1])); continue; }
    const kv = line.match(/^([A-Za-z0-9_]+):(?: (.*))?$/);
    if (!kv) continue;
    current = kv[1];
    if (kv[2] === undefined) data[current] = [];
    else if (kv[2] === '[]') data[current] = [];
    else { try { data[current] = JSON.parse(kv[2]); } catch { data[current] = kv[2]; } }
  }
  return { data, body: src.slice(m[0].length) };
}

// media lookup: any URL seen on the live site -> local file + alt/caption
const mediaJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'media.json'), 'utf8'));
const mediaByUrl = new Map();
for (const m of mediaJson.used) {
  for (const u of [m.original_url, m.wp_library_url, ...(m.displayed_as || [])].filter(Boolean)) mediaByUrl.set(u, m);
}
function imageField(url, altFromPage, type = 'accessibleImage') {
  const m = mediaByUrl.get(url);
  if (!m || !m.file) return null;
  const alt = (altFromPage || '').trim() || m.alt || '';
  const img = { _type: type, _sanityAsset: `image@file://${path.join(ROOT, m.file)}`, alt };
  if (m.caption) img.caption = m.caption;
  return img;
}

const localHref = (href) => {
  if (!href) return href;
  if (href.startsWith(SITE)) {
    const p = href.slice(SITE.length) || '/';
    return p === '/home' || p === '/home/' ? '/' : p;
  }
  return href;
};

// Inline markdown (**bold**, *em*, [text](href)) -> spans + markDefs
function parseInline(text, markDefs, inherited = []) {
  const spans = [];
  const active = [...inherited];
  let buf = '';
  const push = () => { if (buf) spans.push({ _type: 'span', _key: key(), text: buf, marks: [...active] }); buf = ''; };
  let i = 0;
  while (i < text.length) {
    const rest = text.slice(i);
    const link = rest.match(/^\[((?:[^\]\\]|\\.)*)\]\(([^)\s]*)\)/);
    if (link) {
      push();
      const k = key();
      markDefs.push({ _type: 'link', _key: k, href: localHref(link[2]) });
      spans.push(...parseInline(link[1], markDefs, [...active, k]));
      i += link[0].length; continue;
    }
    if (rest.startsWith('**')) {
      push();
      const idx = active.indexOf('strong');
      if (idx >= 0) active.splice(idx, 1); else active.push('strong');
      i += 2; continue;
    }
    if (rest[0] === '*' && /\S/.test(rest[1] || '') || (rest[0] === '*' && active.includes('em'))) {
      push();
      const idx = active.indexOf('em');
      if (idx >= 0) active.splice(idx, 1); else active.push('em');
      i += 1; continue;
    }
    buf += rest[0]; i++;
  }
  push();
  return spans.length ? spans : [{ _type: 'span', _key: key(), text: '', marks: [] }];
}

function block(text, style = 'normal', extra = {}) {
  const markDefs = [];
  const children = parseInline(text, markDefs);
  return { _type: 'block', _key: key(), style, markDefs, children, ...extra };
}

/** Markdown (subset produced by lib/html-to-md.mjs) -> array of {heading?, body[]} */
function markdownToSections(md) {
  md = md.replace(/<!--[\s\S]*?-->/g, '');
  const chunks = md.split(/\n{2,}/).map((c) => c.trim()).filter(Boolean);
  const sections = [];
  let cur = { heading: undefined, body: [] };
  const startSection = (heading) => {
    if (cur.heading !== undefined || cur.body.length) sections.push(cur);
    cur = { heading, body: [] };
  };
  for (const chunk of chunks) {
    if (chunk === '---') continue;
    if (PLUGIN_NOISE.some((re) => re.test(chunk))) continue;
    const h = chunk.match(/^(#{1,6}) (.*)$/s);
    if (h) {
      const level = h[1].length;
      const t = h[2].replace(/\s+/g, ' ').trim();
      if (level <= 2) { startSection(t.replace(/\*\*/g, '')); continue; }
      if (level === 3 || level === 4) { cur.body.push(block(t, `h${level}`)); continue; }
      cur.body.push(block(t, 'normal')); continue; // h5/h6 eyebrow labels
    }
    const imgOnly = chunk.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
    if (imgOnly) {
      const img = imageField(imgOnly[2], imgOnly[1]);
      if (img) cur.body.push({ _key: key(), ...img });
      continue;
    }
    const lines = chunk.split('\n');
    if (lines.every((l) => /^\s*(- |\d+\. )/.test(l) || /^\s{2,}\S/.test(l))) {
      for (const l of lines) {
        const m = l.match(/^(\s*)(- |\d+\. )(.*)$/);
        if (!m) continue;
        cur.body.push(block(m[3], 'normal', { listItem: m[2] === '- ' ? 'bullet' : 'number', level: m[1].length / 2 + 1 }));
      }
      continue;
    }
    if (lines.every((l) => l.startsWith('>'))) {
      const t = lines.map((l) => l.replace(/^>\s?/, '')).join('\n');
      cur.body.push(block(t, 'blockquote'));
      continue;
    }
    // paragraph possibly containing inline images: split them out
    const parts = chunk.split(/(!\[[^\]]*\]\([^)]+\))/);
    for (const part of parts) {
      const im = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (im) { const img = imageField(im[2], im[1]); if (img) cur.body.push({ _key: key(), ...img }); continue; }
      const t = part.trim();
      if (t) cur.body.push(block(t));
    }
  }
  startSection(undefined);
  return sections;
}

const docs = [];
const readDocs = (dir) => (fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.md')).map((f) => ({ file: f, ...parseFrontmatter(fs.readFileSync(path.join(ROOT, dir, f), 'utf8')) })) : []);

// ---------- author ----------
const aboutMd = fs.readFileSync(path.join(ROOT, 'pages/about.md'), 'utf8');
const bioLine = (aboutMd.match(/^Anita Lee is a speaker[^\n]*$/m) || [])[0];
const authorId = 'wp-author-anita-lee';
const authorImage = imageField(`${SITE}/wp-content/uploads/2026/06/Anita-Lee-1.jpg`, 'Anita Lee portrait');
docs.push({
  _id: authorId,
  _type: 'author',
  name: 'Anita Lee',
  slug: { _type: 'slug', current: 'anita-lee' },
  credentials: [],
  ...(authorImage ? { image: authorImage } : {}),
  ...(bioLine ? { bio: [block(bioLine)] } : {}),
});

// ---------- categories ----------
const cats = JSON.parse(fs.readFileSync(path.join(ROOT, 'raw/categories.json'), 'utf8'));
for (const c of cats) {
  docs.push({ _id: `wp-category-${c.slug}`, _type: 'category', title: c.name, slug: { _type: 'slug', current: c.slug }, ...(c.description ? { description: c.description } : {}) });
}

// ---------- pages ----------
let homeId = null;
for (const { data, body } of readDocs('pages')) {
  if (SKIP_PAGES.has(data.slug)) continue;
  const slug = SLUG_OVERRIDE[data.slug] || data.slug;
  const id = `wp-page-${slug}`;
  if (data.slug === 'home') homeId = id;
  const sections = markdownToSections(body).map((s) => ({
    _type: 'textSection',
    _key: key(),
    ...(s.heading ? { heading: s.heading } : {}),
    body: s.body,
  })).filter((s) => s.heading || s.body.length);
  docs.push({
    _id: id,
    _type: 'page',
    title: data.title,
    slug: { _type: 'slug', current: slug },
    hideNavigation: false,
    sections,
    needsReview: NEEDS_REVIEW.has(data.slug),
  });
}

// ---------- posts (none on the live site at extraction time) ----------
for (const { data, body } of readDocs('posts')) {
  const sections = markdownToSections(body);
  const pt = sections.flatMap((s) => [...(s.heading ? [block(s.heading, 'h2')] : []), ...s.body]);
  const mainImage = data.featured_image && data.featured_image.startsWith('http') ? imageField(data.featured_image, '') : null;
  docs.push({
    _id: `wp-post-${data.slug}`,
    _type: 'post',
    title: data.title,
    slug: { _type: 'slug', current: data.slug },
    publishedAt: new Date(data.date).toISOString(),
    author: { _type: 'reference', _ref: authorId },
    categories: [],
    ...(data.excerpt ? { excerpt: data.excerpt.slice(0, 300) } : {}),
    ...(mainImage ? { mainImage } : {}),
    body: pt,
    needsReview: false,
  });
}

// ---------- testimonials (Shop page "Customer Reviews", verbatim) ----------
const shopMd = fs.readFileSync(path.join(ROOT, 'pages/shop.md'), 'utf8');
const reviewRe = /★★★★★\n\n([\s\S]*?)\n\n!\[[^\]]*\]\([^)]+\)\n\n\*\*([^*]+)\*\*\n\n([^\n]+)/g;
let r; let n = 0;
while ((r = reviewRe.exec(shopMd))) {
  n++;
  const [, quote, title, attribution] = r;
  const via = attribution.match(/^(.*) via (.*)$/);
  docs.push({
    _id: `drafts.wp-testimonial-shop-${n}`,
    _type: 'testimonial',
    quote: quote.trim(),
    personName: via ? via[1].trim() : attribution.trim(),
    permissionToPublish: false,
    sourceType: 'other',
    sourceNotes: `Imported verbatim from ${SITE}/shop/ ("Customer Reviews", 5 stars). Card title on live site: "${title.trim()}". Attribution shown: "${attribution.trim()}".${via ? ` Source named on site: ${via[2].trim()}.` : ''} Live site used the Anita-Lee-1.jpg portrait as the avatar, so no photo is imported. No written permission on file.`,
  });
}

// ---------- site settings ----------
const nav = ['Home|/', 'About|/about', 'Consulting|/consulting', 'Speaking|/speaking', 'Contact|/contact', 'Shop|/shop'];
docs.push({
  _id: 'siteSettings',
  _type: 'siteSettings',
  siteTitle: 'Anita Lee Consulting',
  tagline: 'Align·Build·Create',
  ...(homeId ? { homePage: { _type: 'reference', _ref: homeId } } : {}),
  contactEmail: 'info@anitaleeconsulting.com',
  mainNavigation: nav.map((s) => { const [label, href] = s.split('|'); return { _type: 'link', _key: key(), label, href, openInNewTab: false }; }),
  footerText: 'Align·Build·Create',
  socialLinks: [
    { _type: 'socialLink', _key: key(), platform: 'youtube', url: 'https://www.youtube.com/@anitaleeconsulting', active: false },
    { _type: 'socialLink', _key: key(), platform: 'instagram', url: 'https://www.instagram.com/anitalee_consulting/', active: false },
  ],
});

fs.writeFileSync(OUT, docs.map((d) => JSON.stringify(d)).join('\n') + '\n');
const count = docs.reduce((a, d) => ((a[d._type] = (a[d._type] || 0) + 1), a), {});
const assets = (JSON.stringify(docs).match(/image@file:\/\//g) || []).length;
console.log(`Wrote ${OUT}\n`, count, `\n image asset references: ${assets}`);
