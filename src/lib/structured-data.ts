import fs from "fs";
import nodePath from "path";
import { resolveBreadcrumbs, type BreadcrumbCrumb } from "@/lib/breadcrumbs";

type PageDates = Record<string, { published: string; modified: string }>;

/**
 * First-published and last-changed dates per page, worked out from git history
 * by scripts/page-dates.mjs before each build ("prebuild"). Keys are docs paths
 * without slashes, e.g. "dev/terminal". If the file is missing (e.g. `next dev`
 * without a build first), pages are built without dates.
 */
function loadPageDates(): PageDates {
  const file = nodePath.join(process.cwd(), "src/generated/page-dates.json");
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    if (process.env.NODE_ENV === "production") {
      console.warn("structured-data: src/generated/page-dates.json not found; run `npm run build` (not `next build`) to add page dates.");
    }
    return {};
  }
}

const PAGE_DATES = loadPageDates();

const SITE_URL = "https://think4ever.com";
const DOCS_URL = `${SITE_URL}/docs`;

export const OG_IMAGE_URL = `${DOCS_URL}/images/og-image.jpg`;

const ORGANIZATION = {
  "@type": "Organization",
  name: "Think4Ever",
  url: `${SITE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: `${DOCS_URL}/images/think4ever-logo.png`,
  },
};

/** Absolute, canonical (trailing-slash) URL for a docs path such as "/dev/terminal". */
function docsUrl(docsPath: string): string {
  const clean = docsPath.replace(/^\/+|\/+$/g, "");
  return clean ? `${DOCS_URL}/${clean}/` : `${DOCS_URL}/`;
}

interface DocsPageInfo {
  /** Docs path without the /docs prefix, e.g. "/production_hardening". */
  path: string;
  /** Page name, e.g. "Production Hardening". */
  name: string;
  description: string;
  /** Use this trail instead of the sidebar one (for pages outside the sidebars). */
  crumbs?: BreadcrumbCrumb[];
}

/**
 * schema.org data for a docs page: a TechArticle plus a BreadcrumbList that
 * follows the visible breadcrumb. Breadcrumb levels without their own page
 * (sidebar group names) are left out, because every level except the last
 * must link to a page.
 */
export function docsPageJsonLd({ path, name, description, crumbs: customCrumbs }: DocsPageInfo) {
  const url = docsUrl(path);
  const dates = PAGE_DATES[path.replace(/^\/+|\/+$/g, "")];

  const trail: { name: string; url: string }[] = [
    { name: "Think4Ever", url: `${SITE_URL}/` },
  ];
  const crumbs = customCrumbs ?? resolveBreadcrumbs(path);
  crumbs.forEach((crumb, index) => {
    const isLast = index === crumbs.length - 1;
    if (isLast) {
      trail.push({ name: crumb.label, url });
    } else if (crumb.href) {
      trail.push({ name: crumb.label, url: docsUrl(crumb.href) });
    }
  });
  // The section home pages (e.g. Introduction) end on their own section link.
  if (trail[trail.length - 1].url !== url) trail.push({ name, url });
  const uniqueTrail = trail.filter(
    (item, index) => trail.findIndex((other) => other.url === item.url) === index,
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: name,
        description,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        inLanguage: "en",
        image: OG_IMAGE_URL,
        ...(dates && { datePublished: dates.published, dateModified: dates.modified }),
        author: ORGANIZATION,
        publisher: ORGANIZATION,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: uniqueTrail.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      },
    ],
  };
}

/** Safe <script type="application/ld+json"> payload (see Next.js JSON-LD guide). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
