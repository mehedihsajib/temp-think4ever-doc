#!/usr/bin/env node
// Writes out/sitemap.xml (served at https://think4ever.com/docs/sitemap.xml)
// after `next build`. Runs from the "postbuild" script in package.json.
//
// Which pages: every built page whose <link rel="canonical"> points to itself.
// Left out: pages with a noindex robots tag, MDX pages hidden from the sidebar,
// and anything whose canonical points elsewhere (/docs/ itself -> /introduction/,
// 404 pages, redirects).
//
// <lastmod>: the page's "modified" date from src/generated/page-dates.json,
// written by scripts/page-dates.mjs (see there). The page JSON-LD uses the
// same file for dateModified, so the two always agree.
//
// No dependencies: Node built-ins only.

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const CONTENT_DIR = "src/content";
const SITE = "https://think4ever.com/docs";

// Pages that are not built from src/content/*.mdx (their source files are
// listed in EXTRA_SOURCES in scripts/page-dates.mjs).
const EXTRA_SOURCES = ["onboarding/"];

function fail(message) {
  console.error(`sitemap: ${message}`);
  process.exit(1);
}

// ---------------------------------------------------------------- pages

function builtPages(dir, rel = "") {
  const pages = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith("_") || entry.name === "pagefind") continue;
    const sub = path.join(dir, entry.name);
    const relPath = `${rel}${entry.name}/`;
    if (fs.existsSync(path.join(sub, "index.html"))) pages.push(relPath);
    pages.push(...builtPages(sub, relPath));
  }
  return pages;
}

function pageInfo(relPath) {
  const html = fs.readFileSync(path.join(OUT_DIR, relPath, "index.html"), "utf8");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  const redirect = /http-equiv="refresh"/.test(html);
  // Only MDX pages listed in a sidebar or the header menu get this search
  // attribute (see isListedPage). Match the real attribute: the same name also
  // appears in the page's embedded React data for every page.
  const listed = /<[a-z]+ [^>]*data-pagefind-body=""/.test(html);
  return { canonical, noindex, redirect, listed };
}

// The page's own source: an .mdx file, or one of EXTRA_SOURCES.
function hasSource(relPath) {
  if (EXTRA_SOURCES.includes(relPath)) return true;
  const slug = relPath.replace(/\/$/, "");
  return [`${CONTENT_DIR}/${slug}.mdx`, `${CONTENT_DIR}/designer/${slug}.mdx`].some((file) =>
    fs.existsSync(path.join(ROOT, file)),
  );
}

const pages = [];
const skipped = [];
for (const relPath of builtPages(OUT_DIR).sort()) {
  const info = pageInfo(relPath);
  const url = `${SITE}/${relPath}`;
  let reason = null;
  if (info.canonical !== url) reason = info.canonical ? `canonical is ${info.canonical}` : "no canonical";
  else if (info.redirect) reason = "redirect";
  else if (info.noindex) reason = "noindex";
  if (!reason && !hasSource(relPath)) reason = "no source file found";
  if (!reason && !EXTRA_SOURCES.includes(relPath) && !info.listed) reason = "hidden from the sidebar";
  if (reason) skipped.push(`${url} (${reason})`);
  else pages.push({ url, relPath });
}
if (pages.length === 0) fail("no pages found in out/. Run `next build` first.");

// ---------------------------------------------------------------- dates

const datesFile = path.join(ROOT, "src/generated/page-dates.json");
if (!fs.existsSync(datesFile)) fail("src/generated/page-dates.json is missing. Run `node scripts/page-dates.mjs` first.");
const dates = JSON.parse(fs.readFileSync(datesFile, "utf8"));
for (const page of pages) {
  const key = page.relPath.replace(/\/$/, "");
  if (!dates[key]) fail(`no date for ${page.url} in page-dates.json. Run \`node scripts/page-dates.mjs\` again.`);
  page.lastmod = dates[key].modified;
}

// ---------------------------------------------------------------- write

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
pages.sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0));
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map((p) => `  <url>\n    <loc>${escapeXml(p.url)}</loc>\n    <lastmod>${p.lastmod}</lastmod>\n  </url>`),
  "</urlset>",
  "",
].join("\n");
fs.writeFileSync(path.join(OUT_DIR, "sitemap.xml"), xml, "utf8");

console.log(`sitemap: wrote out/sitemap.xml with ${pages.length} pages.`);
if (process.env.SITEMAP_VERBOSE) for (const line of skipped) console.log(`sitemap: left out ${line}`);
