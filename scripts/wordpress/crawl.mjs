// Read-only crawl: records HTTP status (no redirect following) for every known URL
// and saves rendered HTML for pages/products. GET only, sequential, delayed.
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://anitaleeconsulting.com';
const UA = 'Mozilla/5.0 (compatible; site-migration-audit/1.0)';
const RAW = path.resolve(import.meta.dirname, '../../content/wordpress/raw');
const HTML = path.join(RAW, 'html');
fs.mkdirSync(HTML, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (f) => (fs.existsSync(path.join(RAW, f)) ? JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')) : []);

const urls = new Map(); // url -> source
const add = (u, src) => { if (u && !urls.has(u)) urls.set(u, src); };

for (const f of fs.readdirSync(HTML).filter((f) => f.endsWith('-sitemap.xml'))) {
  const xml = fs.readFileSync(path.join(HTML, f), 'utf8');
  for (const m of xml.matchAll(/<loc><!\[CDATA\[([^\]]+)\]\]><\/loc>/g)) add(m[1], `sitemap:${f}`);
}
for (const p of readJson('pages.json')) add(p.link, 'api:pages');
for (const p of readJson('posts.json')) add(p.link, 'api:posts');
for (const p of readJson('product.json')) add(p.link, 'api:product');
for (const c of readJson('categories.json')) add(c.link, 'api:categories');
for (const c of readJson('tags.json')) add(c.link, 'api:tags');
for (const c of readJson('product_cat.json')) add(c.link, 'api:product_cat');
for (const c of readJson('product_tag.json')) add(c.link, 'api:product_tag');
for (const u of readJson('users.json')) add(u.link, 'api:users');
for (const p of readJson('popups.json')) add(p.link, 'api:popups');
for (const m of readJson('media.json')) add(m.link, 'api:media (attachment page)');
for (const extra of ['/home/', '/home', '/blog/', '/feed/', '/comments/feed/', '/events/', '/clinician-to-ceo/', '/sample-page/', '/hello-world/', '/wp-login.php', '/?s=test', '/sitemap.rss'])
  add(BASE + extra, 'probe');

const results = [];
for (const [url, source] of urls) {
  let status, location = null, saved = null;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'manual' });
    status = res.status;
    location = res.headers.get('location');
    const body = await res.text();
    const isContent = /api:pages|api:product$|sitemap:page|sitemap:product-|probe/.test(source) && status === 200 && !url.includes('wp-login');
    if (isContent) {
      const name = (new URL(url).pathname.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'index') + '.html';
      fs.writeFileSync(path.join(HTML, name), body);
      saved = `raw/html/${name}`;
    }
  } catch (e) { status = `error: ${e.message}`; }
  results.push({ url, source, status, location, saved });
  console.log(status, url, location || '');
  await sleep(700);
}
fs.writeFileSync(path.join(RAW, 'url-status.json'), JSON.stringify(results, null, 2));
