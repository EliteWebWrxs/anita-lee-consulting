// Read-only fetch of the public WordPress REST API for anitaleeconsulting.com.
// GET only, sequential, with a delay. Saves raw JSON to content/wordpress/raw/.
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://anitaleeconsulting.com';
const UA = 'Mozilla/5.0 (compatible; site-migration-audit/1.0)';
const OUT = path.resolve(import.meta.dirname, '../../content/wordpress/raw');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const endpoints = {
  pages: '/wp-json/wp/v2/pages?context=view',
  posts: '/wp-json/wp/v2/posts?context=view',
  media: '/wp-json/wp/v2/media?context=view',
  categories: '/wp-json/wp/v2/categories',
  tags: '/wp-json/wp/v2/tags',
  users: '/wp-json/wp/v2/users',
  types: '/wp-json/wp/v2/types',
  taxonomies: '/wp-json/wp/v2/taxonomies',
  product: '/wp-json/wp/v2/product',
  product_cat: '/wp-json/wp/v2/product_cat',
  product_tag: '/wp-json/wp/v2/product_tag',
  wc_store_products: '/wp-json/wc/store/v1/products',
  popups: '/wp-json/wp/v2/popups',
  comments: '/wp-json/wp/v2/comments',
  menu_items: '/wp-json/wp/v2/menu-items',
  navigation: '/wp-json/wp/v2/navigation',
  blocks: '/wp-json/wp/v2/blocks',
  template_parts: '/wp-json/wp/v2/template-parts',
  font_families: '/wp-json/wp/v2/font-families',
};

const log = [];
for (const [name, ep] of Object.entries(endpoints)) {
  const all = [];
  let page = 1, totalPages = 1, status;
  do {
    const sep = ep.includes('?') ? '&' : '?';
    const url = `${BASE}${ep}${sep}per_page=100&page=${page}`;
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    status = res.status;
    totalPages = Number(res.headers.get('x-wp-totalpages') || 1);
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { _nonJson: text.slice(0, 500) }; }
    if (res.ok && Array.isArray(data)) all.push(...data);
    else if (res.ok) { all.push(data); }
    else { fs.writeFileSync(path.join(OUT, `${name}.error.json`), JSON.stringify({ url, status, body: data }, null, 2)); }
    log.push({ name, url, status, totalPages, count: Array.isArray(data) ? data.length : null });
    console.log(name, page, status, Array.isArray(data) ? data.length : '-');
    page++;
    await sleep(800);
  } while (page <= totalPages && status === 200);
  if (all.length) fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(all, null, 2));
}
fs.writeFileSync(path.join(OUT, '_fetch-log.json'), JSON.stringify(log, null, 2));
