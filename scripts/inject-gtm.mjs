#!/usr/bin/env node
// Injects the Google Tag Manager snippets into every site page: the script
// right after <head>, the noscript iframe right after <body>.
//
// PSEO pages are generated outside this repo, so the PSEO sitemap workflow
// runs this after each publish to tag new pages. Idempotent: a snippet is
// only added when the page does not already contain it.
//
// Usage: node scripts/inject-gtm.mjs

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const GTM_ID = 'GTM-KPPN5FQF';
const DIRS = ['.', 'pseo-pages'];

const HEAD_SNIPPET = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');</script>
<!-- End Google Tag Manager -->`;

const BODY_SNIPPET = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

const HEAD_MARKER = `'dataLayer','${GTM_ID}'`;
const BODY_MARKER = `ns.html?id=${GTM_ID}`;

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Inserts snippet on the line after the first match of tagRe (matching the file's EOL).
function insertAfter(html, tagRe, snippet, eol) {
  const m = tagRe.exec(html);
  if (!m) return null;
  const at = m.index + m[0].length;
  return html.slice(0, at) + eol + snippet.replace(/\n/g, eol) + html.slice(at);
}

let changed = 0;
for (const dir of DIRS) {
  for (const d of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (!d.isFile() || !d.name.toLowerCase().endsWith('.html')) continue;
    const file = join(root, dir, d.name);
    const original = readFileSync(file, 'utf8');
    // Skips verification stubs like google*.html, which have no document structure.
    if (!/<head[\s>]/i.test(original) || !/<body[\s>]/i.test(original)) continue;
    const eol = original.includes('\r\n') ? '\r\n' : '\n';
    let html = original;
    // Any other mention of the ID (e.g. "dataLayer","GTM-…" with double quotes) counts as the head tag.
    if (!html.includes(HEAD_MARKER) && !html.replaceAll(BODY_MARKER, '').includes(GTM_ID)) html = insertAfter(html, /<head(\s[^>]*)?>/i, HEAD_SNIPPET, eol);
    if (!html.includes(BODY_MARKER)) html = insertAfter(html, /<body(\s[^>]*)?>/i, BODY_SNIPPET, eol);
    if (html !== original) {
      writeFileSync(file, html);
      changed++;
      console.log(`GTM added: ${join(dir, d.name)}`);
    }
  }
}
console.log(`${changed} page(s) updated with ${GTM_ID}.`);
