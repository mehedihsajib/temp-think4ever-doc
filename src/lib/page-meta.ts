import fs from "fs";
import path from "path";
import {
  docsSidebarNav,
  devSidebarNav,
  portalSidebarNav,
  type SidebarItem,
} from "@/config/navigation";
import { pageDescriptions } from "@/config/page-descriptions";

// Page titles and descriptions, shared by each page's <head> metadata,
// its structured data and /docs/llms.txt.

function findSidebarTitle(items: SidebarItem[], href: string): string | null {
  for (const item of items) {
    if (item.href === href) return item.title;
    if (item.items) {
      const found = findSidebarTitle(item.items, href);
      if (found) return found;
    }
  }
  return null;
}

function readPageSource(slug: string[]): string | null {
  for (const base of ["", "designer"]) {
    const file = path.join(process.cwd(), "src/content", base, `${slug.join("/")}.mdx`);
    if (fs.existsSync(file)) return fs.readFileSync(file, "utf-8");
  }
  return null;
}

function cleanText(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&rsquo;|&lsquo;/g, "’")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&[a-z]+;/g, " ")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Meta description: the page's own first paragraph (unchanged wording),
// cut at a word boundary to ~160 characters for search results.
function pageDescriptionFor(source: string): string | null {
  const body = source.replace(/^---[\s\S]*?---\s*/, "");
  const candidates: string[] = [];
  for (const raw of body.split(/\n\s*\n/)) {
    const b = raw.trim();
    if (!b || /^(#|<|!\[|[-*+] |\d+\. |\||```|>|import |export |\{)/.test(b)) continue;
    candidates.push(b);
  }
  // Pages that open with a custom hero keep their intro in a <p> element.
  for (const m of body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)) candidates.push(m[1]);
  // A paragraph marked as the page's lead is its intro, so it goes first.
  const lead = body.match(/<p\b[^>]*className="[^"]*\blead\b[^"]*"[^>]*>([\s\S]*?)<\/p>/);
  if (lead) candidates.unshift(lead[1]);

  for (const c of candidates) {
    let text = cleanText(c);
    if (text.length < 40) continue;
    if (text.length > 160) {
      text = text.slice(0, 157);
      text = text.slice(0, text.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…";
    }
    return text;
  }
  return null;
}

function pageTitleFor(slug: string[]): string | null {
  const href = `/${slug.join("/")}`;
  for (const nav of [docsSidebarNav, devSidebarNav, portalSidebarNav]) {
    for (const group of nav) {
      const found = findSidebarTitle(group.items, href);
      if (found) return found;
    }
  }
  const h1 = readPageSource(slug)?.match(/^#\s+(.+)$/m);
  if (h1) return h1[1].replace(/[*_`]/g, "").trim();
  return null;
}

// Title, description and canonical URL for a docs page (shared by the
// page's <head> metadata and its structured data).
export function pageMetaFor(slug: string[]) {
  let title = "Think4Ever - Designer Documentation";
  if (slug[0] === "dev") title = "Think4Ever - Developer Documentation";
  else if (slug[0] === "portal") title = "Think4Ever - Portal Documentation";

  // Per-page title: the page's sidebar name, else its first "# " heading.
  const pageName = pageTitleFor(slug);
  const section =
    slug[0] === "dev" ? " Developer" : slug[0] === "portal" ? " Portal" : "";
  if (pageName) {
    title = `${pageName} | Think4Ever${section} Documentation`;
    // Search results cut titles at about 60 characters.
    if (title.length > 60) title = `${pageName} | Think4Ever Documentation`;
  }

  const pageUrl = `https://think4ever.com/docs/${slug.join("/")}/`;
  const pageSource = readPageSource(slug);
  const description =
    pageDescriptions[slug.join("/")] ||
    (pageSource && pageDescriptionFor(pageSource)) ||
    (pageName
      ? `${pageName}. Official documentation for Think4Ever Platform.`
      : "Official documentation for Think4Ever Platform.");

  return { title, pageName, description, pageUrl };
}
