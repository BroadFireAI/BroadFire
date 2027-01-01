import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import type { Plugin } from 'vite';
import studies from './studies.json';

const origin = 'https://broadfire.onrender.com/';
const name = 'BroadFire AI Lab';
const aliases = ['BroadFire Lab', 'BroadFire AI', 'BroadFire'];
const pages: Record<string, string> = {
  'index.html': name,
  'research/index.html': 'Research',
  'world-models/index.html': 'World models',
  'about/index.html': 'About',
};
export const inputs = Object.keys(pages);
const partial = (file: string) =>
  readFileSync(new URL('./' + file + '.html', import.meta.url), 'utf8');
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function head(url: string, label: string, title: string, description: string) {
  const publisher = { '@id': origin + '#lab' };
  const site = { '@id': origin + '#website' };
  const graph = [
    {
      ...publisher,
      '@type': 'ResearchOrganization',
      name,
      alternateName: aliases,
      url: origin,
      logo: origin + 'icon.svg',
      sameAs: [
        'https://github.com/BroadFireAI',
        'https://x.com/BroadFireLab',
        'https://www.youtube.com/@BroadFire',
      ],
      founder: {
        '@type': 'Person',
        name: 'Divyansh Goyal',
        url: 'https://divingdiv.github.io/',
        sameAs: ['https://github.com/divingdiv'],
      },
    },
    {
      ...site,
      '@type': 'WebSite',
      name,
      alternateName: aliases,
      url: origin,
      publisher,
      inLanguage: 'en',
    },
    {
      '@type': label === 'About' ? 'AboutPage' : 'WebPage',
      '@id': url + '#page',
      url,
      name: title,
      description,
      isPartOf: site,
      publisher,
      inLanguage: 'en',
      ...(url === origin || label === 'About' ? { about: publisher } : {}),
      ...(url === origin
        ? {}
        : {
            breadcrumb: {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name, item: origin },
                { '@type': 'ListItem', position: 2, name: label, item: url },
              ],
            },
          }),
    },
  ];
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll(
    '<',
    '\\u003c'
  );
  return (
    partial('head') +
    `
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${name}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}clouds.jpg">
<meta property="og:image:alt" content="BroadFire’s flame mascot in a sunset sky above the clouds">
<script type="application/ld+json">${schema}</script>`
  );
}

function header(path: string) {
  const home = path === '/';
  const html = partial('header').replace('<!--PLAYER-->', home ? partial('player') : '');
  if (home) return html;
  return html
    .replaceAll('href="#home"', 'href="/"')
    .replace('href="#research"', 'href="/research/"')
    .replace('href="#experiments">experiments', 'href="/world-models/">world models')
    .replace('href="#about"', 'href="/about/"')
    .replace(`href="${path}"`, `href="${path}" aria-current="page"`);
}

// Render from the same data that drives the interactive maze.
function study(item: (typeof studies)[number], initial: boolean) {
  const id = (value: string) => (initial ? ` id="${value}"` : '');
  return `<h3${id('question')}>${escape(item.title)}</h3>
    <p${id('idea')}>${escape(item.idea)}</p>
    <p${id('test')}>${escape(item.test)}</p>
    <a${id('paper')} href="${escape(item.url)}">${escape(item.read)}&nbsp;↗</a>`;
}

export function labPages(): Plugin {
  return {
    name: 'broadfire-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const file = relative(process.cwd(), context.filename).replaceAll('\\', '/');
        const label = pages[file];
        if (!label) return html;
        const path = '/' + file.replace(/index\.html$/, '');
        const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
        const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
        if (!title || !description) throw new Error('Missing page metadata in ' + file);
        return html
          .replace('<!--LAB_HEAD-->', head(new URL(path, origin).href, label, title, description))
          .replace('<!--LAB_HEADER-->', header(path))
          .replace('<!--LAB_FOOTER-->', partial('footer'))
          .replace('<!--INITIAL_STUDY-->', study(studies[0], true))
          .replace(
            '<!--ALL_STUDIES-->',
            studies
              .map(
                (item, i) =>
                  `<h2><i class="friend ${['book', 'glass', 'blocks'][i]}" aria-hidden="true"></i>${escape(item.topic)}</h2>${study(item, false)}`
              )
              .join('\n')
          );
      },
    },
  };
}
