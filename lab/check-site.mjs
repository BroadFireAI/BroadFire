// Inspect the finished HTML without executing browser scripts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const root = 'https://broadfire.onrender.com/';
const read = (file) => readFileSync('dist/' + file, 'utf8');
const sitemap = new JSDOM(read('sitemap.xml'), { contentType: 'application/xml' }).window.document;
const urls = [...sitemap.querySelectorAll('loc')].map((el) => el.textContent.trim());
const guide = read('llms.txt');
const titles = new Set();
assert(read('robots.txt').includes('Sitemap: ' + root + 'sitemap.xml'));
assert(urls.includes(root));
assert.equal(new Set(urls).size, urls.length);
for (const url of urls) {
  assert(url.startsWith(root) && url.endsWith('/'), url);
  const html = read(url.slice(root.length) + 'index.html');
  const doc = new JSDOM(html, { url }).window.document;
  assert(doc.title && !titles.has(doc.title), url);
  titles.add(doc.title);
  assert.equal(doc.querySelectorAll('h1').length, 1, url);
  assert.equal(doc.querySelector('link[rel="canonical"]')?.href, url);
  assert.equal(doc.querySelector('meta[property="og:url"]')?.content, url);
  assert(doc.querySelector('meta[name="description"]')?.content, url);
  assert(!doc.querySelector('meta[http-equiv="refresh"]'), url);
  assert(!/noindex|none/i.test(doc.querySelector('meta[name="robots"]')?.content), url);
  const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)[
    '@graph'
  ];
  assert(
    graph.some((item) => item['@type'] === 'WebSite' && item.url === root),
    url
  );
  assert(
    graph.some((item) => item['@id'] === url + '#page' && item.url === url),
    url
  );
  assert(guide.includes('(' + url + ')'), 'Update llms.txt for ' + url);
  const links = new Set([...doc.querySelectorAll('a[href]')].map((a) => a.href));
  for (const target of urls) {
    if (target !== url) assert(links.has(target), url + ' should link to ' + target);
  }
}
console.log('Verified static content and discovery links for', urls.length, 'pages');
