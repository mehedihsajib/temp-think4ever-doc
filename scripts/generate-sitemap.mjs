#!/usr/bin/env node
// Writes out/sitemap.xml (served at https://think4ever.com/docs/sitemap.xml)
// after `next build`. Runs from the "postbuild" script in package.json.
//
// Which pages: every built page whose <link rel="canonical"> points to itself.
// Left out: pages with a noindex robots tag, MDX pages hidden from the sidebar,
// and anything whose canonical points elsewhere (/docs/ itself -> /introduction/,
// 404 pages, redirects).
//
// <lastmod>: the date of the last git commit that changed the page's own
// source files (its .mdx file, plus images only that page uses). Commits that
// touch most pages at once are skipped; see MASS_CHANGE_SHARE below.
//
// No dependencies: Node built-ins and the git command line only.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const CONTENT_DIR = "src/content";
const SITE = "https://think4ever.com/docs";

// A commit that changes more than this share of all sitemap pages is a
// site-wide edit (menu, header, footer, shared include, mass reformat), not a
// content change, so it does not count as a page's last change.
// 0.25 = more than a quarter of the pages (about 20 of 83). In this repo the
// mechanical sweeps (initial page import, .png -> .webp image links, heading
// markup) each touched 24-32 pages, while the largest real content edit (a
// spelling pass) touched 18. "More than half" would miss every sweep.
const MASS_CHANGE_SHARE = 0.25;

// Pages that are not built from src/content/*.mdx: their own source files.
// Shared layout files do not belong here.
const EXTRA_SOURCES = {
  "onboarding/": ["src/app/onboarding", "src/components/onboarding"],
};

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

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

function sourcesFor(relPath) {
  if (EXTRA_SOURCES[relPath]) return { main: EXTRA_SOURCES[relPath], images: [] };
  const slug = relPath.replace(/\/$/, "");
  const candidates = [`${CONTENT_DIR}/${slug}.mdx`, `${CONTENT_DIR}/designer/${slug}.mdx`];
  const mdx = candidates.find((file) => fs.existsSync(path.join(ROOT, file)));
  if (!mdx) return null;
  const text = fs.readFileSync(path.join(ROOT, mdx), "utf8");
  const images = new Set();
  for (const match of text.matchAll(/["(](\/images\/[^")\s#?]+)/g)) {
    const file = `public${match[1]}`;
    if (fs.existsSync(path.join(ROOT, file))) images.add(file);
  }
  return { main: [mdx], images: [...images] };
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
  const sources = reason ? null : sourcesFor(relPath);
  if (!reason && !sources) reason = "no source file found";
  if (!reason && !EXTRA_SOURCES[relPath] && !info.listed) reason = "hidden from the sidebar";
  if (reason) skipped.push(`${url} (${reason})`);
  else pages.push({ url, relPath, ...sources });
}
if (pages.length === 0) fail("no pages found in out/. Run `next build` first.");

// Images used by more than one page are shared, so they do not count.
const imageUse = new Map();
for (const page of pages) for (const img of page.images) imageUse.set(img, (imageUse.get(img) ?? 0) + 1);
for (const page of pages) page.files = [...page.main, ...page.images.filter((img) => imageUse.get(img) === 1)];

// ---------------------------------------------------------------- git dates

try {
  git(["rev-parse", "--git-dir"]);
} catch {
  fail("git history is needed for page dates, but this is not a git checkout.");
}
if (git(["rev-parse", "--is-shallow-repository"]).trim() === "true") {
  fail("shallow git clone: page dates would be wrong. Fetch the full history (git fetch --unshallow).");
}

const pathspecs = [...new Set(pages.flatMap((page) => page.files))];
const fileToPage = new Map();
const isUnder = (file, spec) => file === spec || file.startsWith(`${spec}/`);
function pageOf(file) {
  if (fileToPage.has(file)) return fileToPage.get(file);
  const page = pages.find((p) => p.files.some((spec) => isUnder(file, spec)));
  fileToPage.set(file, page ?? null);
  return page ?? null;
}

// Newest first. --no-renames: a renamed file counts as changed in that commit.
const log = git(["log", "--no-renames", "--name-only", "--format=@@%H %cs", "HEAD", "--", ...pathspecs]);
const commits = [];
for (const block of log.split("@@").filter(Boolean)) {
  const [head, ...files] = block.trim().split("\n");
  const [hash, date] = head.split(" ");
  commits.push({ hash, date, pages: new Set(files.map(pageOf).filter(Boolean)) });
}

const massLimit = pages.length * MASS_CHANGE_SHARE;
const massCommits = commits.filter((commit) => commit.pages.size > massLimit);
const headDate = git(["log", "-1", "--format=%cs", "HEAD"]).trim();

const warnings = [];
for (const page of pages) {
  const touching = commits.filter((commit) => commit.pages.has(page));
  const counted = touching.find((commit) => commit.pages.size <= massLimit);
  if (counted) {
    page.lastmod = counted.date;
  } else if (touching.length) {
    page.lastmod = touching[touching.length - 1].date;
    warnings.push(`${page.url}: only changed in site-wide commits; using its first commit date ${page.lastmod}`);
  } else {
    page.lastmod = headDate;
    warnings.push(`${page.url}: no git history (not committed yet?); using the latest commit date ${headDate}`);
  }
}

const dirty = git(["status", "--porcelain", "--", ...pathspecs]).split("\n").filter(Boolean);
if (dirty.length) {
  warnings.push(`${dirty.length} page file(s) have uncommitted changes; their dates come from the last commit. Commit before deploying.`);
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
console.log(`sitemap: ignored ${massCommits.length} site-wide commit(s) (more than ${MASS_CHANGE_SHARE * 100}% of pages).`);
if (process.env.SITEMAP_VERBOSE) for (const line of skipped) console.log(`sitemap: left out ${line}`);
for (const line of warnings) console.warn(`sitemap: warning: ${line}`);
