#!/usr/bin/env node
// Generates /pseo-sitemap.xml from every .html file in /pseo-pages.
//
// The page list is discovered by scanning the folder, so newly published PSEO
// pages are picked up automatically. <lastmod> is kept as-is for URLs already
// in the sitemap and only moves forward when the publishing tool republishes the
// page ("pseo: publish" commit), so GTM injection, manual edits or rebases never
// change it. New pages get the date of their last publish commit (falls back to
// the file's mtime when the file has no publish commit or git is unavailable).
//
// Usage: node scripts/generate-pseo-sitemap.mjs

import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://globalsdo.com';
const PSEO_DIR = 'pseo-pages';
const OUTPUT_FILE = 'pseo-sitemap.xml';
const MAIN_SITEMAP = 'sitemap.xml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pseoDir = join(root, PSEO_DIR);

const escapeXml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
   .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// W3C datetime in UTC without milliseconds, e.g. 2026-09-23T09:22:45+00:00
const toW3cDate = (date) => date.toISOString().replace(/\.\d{3}Z$/, '+00:00');

// One `git log` pass over the folder's publish commits: the first time a path
// appears is its most recent publish. Author date survives rebases.
// Returns Map<filename, Date>.
function gitLastModified() {
  const dates = new Map();
  let log;
  try {
    log = execFileSync(
      'git',
      ['log', '--grep=^pseo: publish ', '--format=%x00%aI', '--name-only', '--no-renames', '--', PSEO_DIR],
      { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] },
    );
  } catch {
    return dates;
  }
  let current = null;
  for (const line of log.split('\n')) {
    if (line.startsWith('\0')) {
      current = new Date(line.slice(1).trim());
    } else if (line.trim() && current) {
      const name = line.trim().replace(/^"|"$/g, '');
      if (name.startsWith(`${PSEO_DIR}/`)) {
        const file = name.slice(PSEO_DIR.length + 1);
        if (!dates.has(file)) dates.set(file, current);
      }
    }
  }
  return dates;
}

const files = readdirSync(pseoDir, { withFileTypes: true })
  .filter((d) => d.isFile() && !d.name.startsWith('.') && d.name.toLowerCase().endsWith('.html'))
  .map((d) => d.name)
  .sort();

// <lastmod> per <loc> from the current sitemap, kept verbatim.
const existing = new Map();
try {
  const xml = readFileSync(join(root, OUTPUT_FILE), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) existing.set(m[1], m[2]);
} catch {
  // No sitemap yet; every page is new.
}

const gitDates = gitLastModified();
const seen = new Set();
const entries = [];

for (const file of files) {
  const loc = `${SITE_URL}/${PSEO_DIR}/${encodeURIComponent(file)}`;
  if (seen.has(loc)) continue;
  seen.add(loc);
  const kept = existing.get(escapeXml(loc));
  const published = gitDates.get(file);
  const lastmod = kept && !(published > new Date(kept))
    ? kept
    : toW3cDate(published ?? statSync(join(pseoDir, file)).mtime);
  entries.push({ loc, lastmod });
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map((e) => [
    '  <url>',
    `    <loc>${escapeXml(e.loc)}</loc>`,
    `    <lastmod>${e.lastmod}</lastmod>`,
    '  </url>',
  ].join('\n')),
  '</urlset>',
  '',
].join('\n');

writeFileSync(join(root, OUTPUT_FILE), xml);
console.log(`Wrote ${OUTPUT_FILE} with ${entries.length} PSEO URL(s).`);

// PSEO URLs belong only in pseo-sitemap.xml; flag any that leak into the main sitemap.
try {
  const main = readFileSync(join(root, MAIN_SITEMAP), 'utf8');
  const leaked = entries.filter((e) => main.includes(`<loc>${escapeXml(e.loc)}</loc>`));
  if (leaked.length) {
    console.warn(`Warning: ${leaked.length} PSEO URL(s) also listed in ${MAIN_SITEMAP}:`);
    for (const e of leaked) console.warn(`  ${e.loc}`);
  }
} catch {
  // No main sitemap; nothing to check.
}
