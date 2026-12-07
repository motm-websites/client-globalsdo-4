#!/usr/bin/env node
// Injects the OpenAI Pixel snippet into the <head> of every site page, right
// after the Google Tag Manager head block (or right after <head> when a page
// has no GTM block), followed by the "lead_created" conversion event hook.
//
// The lead hook fires oaiq("measure", "lead_created", ...) only when a lead is
// actually accepted: a POST to the lead endpoint every site form uses
// (studio.forgegrowth.agency/api/leads) that comes back with an OK status.
// Button clicks, failed validation, error responses and network failures never
// fire it. It observes the request without altering what the form code sees.
//
// Idempotent: each snippet is only added when the page does not already contain
// it. The snippets also guard themselves at runtime (window.oaiq,
// window.__oaiqLeadHook), so neither initialises twice on a page.
//
// Usage: node scripts/inject-openai-pixel.mjs

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PIXEL_ID = 'Lwi678V7eCuE1rNkiXadCb';
const SKIP_DIRS = new Set(['.git', '.github', '.lpb', 'node_modules', 'assets', 'scripts']);

const PIXEL_END = '<!-- End OpenAI Pixel -->';
const PIXEL_SNIPPET = `<!-- OpenAI Pixel -->
<script>!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:"${PIXEL_ID}",debug:true});</script>
${PIXEL_END}`;

// Readable source of the minified hook below:
//   if already installed or no fetch: stop. Wrap window.fetch; call the original
//   and return its promise untouched. If the call is a POST to the lead
//   endpoint, watch that promise on a side branch: when the response is OK,
//   send lead_created once. The same request body succeeding again within 5s
//   (e.g. a double submit) is not counted twice.
const LEAD_MARKER = '<!-- OpenAI Pixel: lead_created event -->';
const LEAD_SNIPPET = `${LEAD_MARKER}
<script>!function(w){if(w.__oaiqLeadHook||typeof w.fetch!=="function")return;w.__oaiqLeadHook=1;var f=w.fetch,re=/^https:\\/\\/studio\\.forgegrowth\\.agency\\/api\\/leads\\/?(?:[?#]|$)/,last={};w.fetch=function(i,o){var p=f.apply(w,arguments);try{var u=typeof i==="string"?i:i&&(i.url||String(i));u=new URL(u,w.location.href).href;var m=String(o&&o.method||i&&i.method||"GET").toUpperCase();if(m==="POST"&&re.test(u)){var k=o&&typeof o.body==="string"?o.body:"";p.then(function(r){if(!r||!r.ok)return;var t=Date.now();if(k&&last.k===k&&t-last.t<5e3)return;last={k:k,t:t};w.oaiq&&w.oaiq("measure","lead_created",{type:"customer_action"})},function(){})}}catch(e){}return p}}(window);</script>
<!-- End OpenAI Pixel: lead_created event -->`;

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
  const hasPixel = original.includes(PIXEL_ID);
  const hasLead = original.includes(LEAD_MARKER);
  if (hasPixel && hasLead) continue;
  const head = /<head(\s[^>]*)?>/i.exec(original);
  const headEnd = original.search(/<\/head>/i);
  // Skips verification stubs like google*.html, which have no document structure.
  if (!head || headEnd < 0) continue;
  const eol = original.includes('\r\n') ? '\r\n' : '\n';

  let at;
  let snippet;
  const pixelEnd = original.indexOf(PIXEL_END, head.index);
  if (hasPixel && pixelEnd >= 0 && pixelEnd < headEnd) {
    // Pixel already present: add only the lead hook, right after it.
    at = pixelEnd + PIXEL_END.length;
    snippet = LEAD_SNIPPET;
  } else if (hasPixel) {
    // Pixel ID present in some other form; add the lead hook at the top of <head>.
    at = head.index + head[0].length;
    snippet = LEAD_SNIPPET;
  } else {
    // Prefer the spot just after the GTM head block, if it sits inside <head>.
    const gtmEnd = original.indexOf('<!-- End Google Tag Manager -->', head.index);
    at = gtmEnd >= 0 && gtmEnd < headEnd
      ? gtmEnd + '<!-- End Google Tag Manager -->'.length
      : head.index + head[0].length;
    snippet = hasLead ? PIXEL_SNIPPET : PIXEL_SNIPPET + '\n' + LEAD_SNIPPET;
  }

  const html = original.slice(0, at) + eol + snippet.replace(/\n/g, eol) + original.slice(at);
  writeFileSync(file, html);
  changed++;
}
console.log(`${changed} page(s) updated with OpenAI Pixel ${PIXEL_ID} / lead_created hook.`);
