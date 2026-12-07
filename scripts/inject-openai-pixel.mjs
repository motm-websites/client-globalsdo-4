#!/usr/bin/env node
// Injects the OpenAI Pixel snippet into the <head> of every site page, right
// after the Google Tag Manager head block (or right after <head> when a page
// has no GTM block).
//
// Idempotent: a page that already contains the pixel ID is left untouched.
// The snippet itself also guards against double initialisation (window.oaiq).
//
// Usage: node scripts/inject-openai-pixel.mjs

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PIXEL_ID = 'Lwi678V7eCuE1rNkiXadCb';
const SKIP_DIRS = new Set(['.git', '.github', '.lpb', 'node_modules', 'assets', 'scripts']);

const SNIPPET = `<!-- OpenAI Pixel -->
<script>!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:"${PIXEL_ID}",debug:true});</script>
<!-- End OpenAI Pixel -->`;

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function* htmlFiles(dir) {
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    if (d.isDirectory()) {
      if (!SKIP_DIRS.has(d.name)) yield* htmlFiles(join(dir, d.name));
    } else if (d.isFile() && d.name.toLowerCase().endsWith('.html')) {
      yield join(dir, d.name);
    }
  }
}

let changed = 0;
for (const file of htmlFiles(root)) {
  const original = readFileSync(file, 'utf8');
  if (original.includes(PIXEL_ID)) continue;
  const head = /<head(\s[^>]*)?>/i.exec(original);
  const headEnd = original.search(/<\/head>/i);
  // Skips verification stubs like google*.html, which have no document structure.
  if (!head || headEnd < 0) continue;
  const eol = original.includes('\r\n') ? '\r\n' : '\n';

  // Prefer the spot just after the GTM head block, if it sits inside <head>.
  const gtmEnd = original.indexOf('<!-- End Google Tag Manager -->', head.index);
  const at = gtmEnd >= 0 && gtmEnd < headEnd
    ? gtmEnd + '<!-- End Google Tag Manager -->'.length
    : head.index + head[0].length;

  const html = original.slice(0, at) + eol + SNIPPET.replace(/\n/g, eol) + original.slice(at);
  writeFileSync(file, html);
  changed++;
}
console.log(`${changed} page(s) updated with OpenAI Pixel ${PIXEL_ID}.`);
