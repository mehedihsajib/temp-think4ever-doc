#!/usr/bin/env node
// Works out two dates for every docs page from git history and writes them to
// src/generated/page-dates.json (not committed). Runs from "prebuild", so the
// file is ready before `next build`.
//
//   published  the first commit of the page, counting its earlier copies:
//              the old HTML page it replaced (from the 301 redirects in
//              public/.htaccess) and older .mdx paths (designer/, - or _).
//   modified   the last commit that changed the page's own source files (its
//              .mdx file, plus images only that page uses). Commits that touch
//              most pages at once are skipped; see MASS_CHANGE_SHARE.
//
// Used by the page JSON-LD (datePublished, dateModified) and by the sitemap
// (<lastmod> = modified), so both always agree.
//
// No dependencies: Node built-ins and the git command line only.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = "src/content";
const OUTPUT = "src/generated/page-dates.json";

// A commit that changes more than this share of all pages is a site-wide edit
// (menu, shared include, mass reformat), not a content change, so it does not
// count as a page's last change. 0.25 = more than a quarter of the pages. In
// this repo the mechanical sweeps (page import, .png -> .webp image links,
// heading markup) each touched 24-32 pages, while the largest real content
// edit (a spelling pass) touched 18. "More than half" would miss every sweep.
const MASS_CHANGE_SHARE = 0.25;

// Pages that are not built from src/content/*.mdx: their own source files.
// Shared layout files do not belong here.
const EXTRA_SOURCES = {
  onboarding: ["src/app/onboarding", "src/components/onboarding"],
};

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function fail(message) {
  console.error(`page-dates: ${message}`);
  process.exit(1);
}

// ---------------------------------------------------------------- pages

// Every .mdx page, keyed by its docs path ("introduction", "dev/terminal").
// A page in designer/ is served at the top level (see the [[...slug]] route),
// so a top-level file wins over a designer/ file with the same name.
function mdxPages() {
  const pages = new Map();
  const scan = (dir) => {
    for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) scan(rel);
      else if (entry.name.endsWith(".mdx")) {
        let slug = rel.slice(CONTENT_DIR.length + 1, -".mdx".length);
        const fromDesigner = slug.startsWith("designer/");
        if (fromDesigner) slug = slug.slice("designer/".length);
        if (fromDesigner && pages.has(slug)) continue;
        pages.set(slug, rel);
      }
    }
  };
  scan(CONTENT_DIR);
  return pages;
}

function imagesIn(file) {
  const text = fs.readFileSync(path.join(ROOT, file), "utf8");
  const images = new Set();
  for (const match of text.matchAll(/["(](\/images\/[^")\s#?]+)/g)) {
    const img = `public${match[1]}`;
    if (fs.existsSync(path.join(ROOT, img))) images.add(img);
  }
  return [...images];
}

// Old HTML addresses of each page, from the 301 redirects in public/.htaccess
// (e.g. /docs/manual_concept.html -> /docs/concept/). In the old site those
// files sat at the repo root under the same names.
function oldHtmlNames() {
  const names = new Map();
  const file = path.join(ROOT, "public/.htaccess");
  if (!fs.existsSync(file)) return names;
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(/^\s*Redirect\s+301\s+\/docs\/(\S+\.html)\s+https:\/\/think4ever\.com\/docs\/(\S+?)\/?\s*$/gm)) {
    const [, oldPath, slug] = m;
    if (!names.has(slug)) names.set(slug, []);
    names.get(slug).push(oldPath);
  }
  return names;
}

// Date of the first commit in which an old HTML file was a Think4Ever page.
// The repo began from a template, so some old files started as unrelated
// sample pages (e.g. manual_introduction.html was "Consumer Wallet Docs" for
// two days) and only count once they hold Think4Ever content.
function firstThink4EverVersion(file) {
  const versions = git(["log", "--reverse", "--format=%H %cs", "HEAD", "--", file]).split("\n").filter(Boolean);
  for (const line of versions) {
    const [hash, date] = line.split(" ");
    let content;
    try {
      content = git(["show", `${hash}:${file}`]);
    } catch {
      continue; // deleted in this commit
    }
    if (/think4ever/i.test(content)) return date;
  }
  return null;
}

// Earlier paths of a page: designer/ copy and - / _ spellings of the name.
function earlierMdxPaths(slug) {
  const dir = slug.includes("/") ? slug.slice(0, slug.lastIndexOf("/") + 1) : "";
  const base = slug.slice(dir.length);
  const spellings = new Set([base, base.replace(/_/g, "-"), base.replace(/-/g, "_")]);
  const paths = [];
  for (const name of spellings) {
    paths.push(`${CONTENT_DIR}/${dir}${name}.mdx`);
    if (!dir) paths.push(`${CONTENT_DIR}/designer/${name}.mdx`);
  }
  return paths;
}

// ---------------------------------------------------------------- git

try {
  git(["rev-parse", "--git-dir"]);
} catch {
  fail("git history is needed for page dates, but this is not a git checkout.");
}
if (git(["rev-parse", "--is-shallow-repository"]).trim() === "true") {
  fail("shallow git clone: page dates would be wrong. Fetch the full history (git fetch --unshallow).");
}

const pages = [];
for (const [slug, mdx] of mdxPages()) pages.push({ slug, main: [mdx], images: imagesIn(mdx) });
for (const [slug, sources] of Object.entries(EXTRA_SOURCES)) pages.push({ slug, main: sources, images: [] });

// Images used by more than one page are shared, so they do not count.
const imageUse = new Map();
for (const page of pages) for (const img of page.images) imageUse.set(img, (imageUse.get(img) ?? 0) + 1);
for (const page of pages) page.files = [...page.main, ...page.images.filter((img) => imageUse.get(img) === 1)];

const isUnder = (file, spec) => file === spec || file.startsWith(`${spec}/`);
const fileToPage = new Map();
function pageOf(file) {
  if (fileToPage.has(file)) return fileToPage.get(file);
  const page = pages.find((p) => p.files.some((spec) => isUnder(file, spec)));
  fileToPage.set(file, page ?? null);
  return page ?? null;
}

// Newest first. --no-renames: a renamed file counts as changed in that commit.
const pathspecs = [...new Set(pages.flatMap((page) => page.files))];
const log = git(["log", "--no-renames", "--name-only", "--format=@@%H %cs", "HEAD", "--", ...pathspecs]);
const commits = [];
for (const block of log.split("@@").filter(Boolean)) {
  const [head, ...files] = block.trim().split("\n");
  const [hash, date] = head.split(" ");
  commits.push({ hash, date, pages: new Set(files.map(pageOf).filter(Boolean)) });
}

// First commit date of every path that ever existed (oldest add wins).
const firstSeen = new Map();
const history = git(["log", "--no-renames", "--name-only", "--format=@@%cs", "HEAD"]);
for (const block of history.split("@@").filter(Boolean)) {
  const [date, ...files] = block.trim().split("\n");
  for (const file of files) if (file) firstSeen.set(file, date); // log is newest first
}

const massLimit = pages.length * MASS_CHANGE_SHARE;
const headDate = git(["log", "-1", "--format=%cs", "HEAD"]).trim();
const oldHtml = oldHtmlNames();
const warnings = [];
const result = {};

for (const page of pages.sort((a, b) => (a.slug < b.slug ? -1 : 1))) {
  const touching = commits.filter((commit) => commit.pages.has(page));
  const counted = touching.find((commit) => commit.pages.size <= massLimit);
  let modified;
  if (counted) {
    modified = counted.date;
  } else if (touching.length) {
    modified = touching[touching.length - 1].date;
    warnings.push(`${page.slug}: only changed in site-wide commits; modified = its first commit date ${modified}`);
  } else {
    modified = headDate;
    warnings.push(`${page.slug}: no git history (not committed yet?); using the latest commit date ${headDate}`);
  }

  // Earliest date of the page's current files, earlier .mdx paths and old HTML pages.
  const candidates = [
    ...page.main,
    ...(EXTRA_SOURCES[page.slug] ? [] : earlierMdxPaths(page.slug)),
  ];
  let published = modified;
  for (const [file, date] of firstSeen) {
    if (date < published && candidates.some((spec) => isUnder(file, spec))) published = date;
  }
  for (const file of oldHtml.get(page.slug) ?? []) {
    const date = firstThink4EverVersion(file);
    if (date && date < published) published = date;
  }

  result[page.slug] = { published, modified };
}

const dirty = git(["status", "--porcelain", "--", ...pathspecs]).split("\n").filter(Boolean);
if (dirty.length) {
  warnings.push(`${dirty.length} page file(s) have uncommitted changes; their dates come from the last commit. Commit before deploying.`);
}

fs.mkdirSync(path.join(ROOT, path.dirname(OUTPUT)), { recursive: true });
fs.writeFileSync(path.join(ROOT, OUTPUT), `${JSON.stringify(result, null, 2)}\n`, "utf8");

console.log(`page-dates: wrote ${OUTPUT} for ${pages.length} pages.`);
console.log(`page-dates: ignored ${commits.filter((c) => c.pages.size > massLimit).length} site-wide commit(s) (more than ${MASS_CHANGE_SHARE * 100}% of pages).`);
for (const line of warnings) console.warn(`page-dates: warning: ${line}`);
