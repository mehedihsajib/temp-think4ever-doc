import fs from "fs";
import path from "path";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import remarkGfm from "remark-gfm";
import {
  docsSidebarNav,
  devSidebarNav,
  portalSidebarNav,
  type SidebarItem,
} from "@/config/navigation";

interface DocsPageProps {
  params: Promise<{
    slug?: string[];
  }>;
}

function textContent(node: any): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(textContent).join("");
  if (node && typeof node === "object" && node.props && node.props.children) {
    return textContent(node.props.children);
  }
  return "";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

import { DocImage } from "@/components/ui/DocImage";
import { Callout } from "@/components/ui/Callout";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { YouTube } from "@/components/ui/YouTube";
import { DocNavButton } from "@/components/ui/DocNavButton";
import { getWebpDimensions } from "@/lib/image-dimensions";
import { docsPageJsonLd, serializeJsonLd, OG_IMAGE_URL } from "@/lib/structured-data";
import { pageDescriptions } from "@/config/page-descriptions";

// Passes the real pixel size of WebP images to DocImage (read at build time).
function DocImageWithSize(props: any) {
  return <DocImage {...props} {...getWebpDimensions(props.src)} />;
}

const components = {
  h1: ({ children, ...props }: any) => {
    const id = slugify(textContent(children));
    return (
      <h1 id={id} className="scroll-mt-24" {...props}>
        {children}
      </h1>
    );
  },
  h2: ({ children, ...props }: any) => {
    const id = slugify(textContent(children));
    return (
      <h2 id={id} className="scroll-mt-24" {...props}>
        {children}
      </h2>
    );
  },
  h3: ({ children, ...props }: any) => {
    const id = slugify(textContent(children));
    return (
      <h3 id={id} className="scroll-mt-24" {...props}>
        {children}
      </h3>
    );
  },
  img: DocImageWithSize,
  DocImage: DocImageWithSize,
  Image: DocImageWithSize,
  Callout,
  Note: (props: any) => <Callout type="note" {...props} />,
  Important: (props: any) => <Callout type="important" {...props} />,
  Warning: (props: any) => <Callout type="warning" {...props} />,
  Tip: (props: any) => <Callout type="tip" {...props} />,
  YouTube,
  DocNavButton,
  DocNav: DocNavButton,
  pre: CodeBlock,
  code: ({ children, className, ...props }: any) => {
    if (className?.includes("language-")) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-neutral-200 font-mono text-[13px] font-medium border border-slate-200/80 dark:border-white/[0.08]"
        {...props}
      >
        {children}
      </code>
    );
  },
  table: ({ children, ...props }: any) => (
    <div className="my-6 w-full overflow-x-auto rounded-xl border border-slate-200 dark:border-white/[0.08] shadow-xs">
      <table
        className="mt-0 mb-0 w-full text-left text-sm border-collapse"
        {...props}
      >
        {children}
      </table>
    </div>
  ),
  thead: ({ children, ...props }: any) => (
    <thead
      className="bg-slate-50/90 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-neutral-300"
      {...props}
    >
      {children}
    </thead>
  ),
  th: ({ children, ...props }: any) => (
    <th className="px-5 py-3 font-semibold text-slate-700 dark:text-neutral-200" {...props}>
      {children}
    </th>
  ),
  td: ({ children, ...props }: any) => (
    <td
      className="px-5 py-3.5 border-b border-slate-100 dark:border-white/[0.06] text-slate-600 dark:text-neutral-300 align-top text-sm leading-relaxed"
      {...props}
    >
      {children}
    </td>
  ),
  tr: ({ children, ...props }: any) => (
    <tr
      className="hover:bg-slate-50/60 dark:hover:bg-white/[0.03] transition-colors last:border-b-0"
      {...props}
    >
      {children}
    </tr>
  ),
  strong: ({ children, className, style, ...props }: any) => (
    <strong className={className} style={style} {...props}>
      {children}
    </strong>
  ),
  span: ({ children, className, style, ...props }: any) => (
    <span className={className} style={style} {...props}>
      {children}
    </span>
  ),
  blockquote: ({ children, ...props }: any) => {
    const text = textContent(children).trim();
    if (text.startsWith("[!NOTE]") || text.toLowerCase().startsWith("note:")) {
      return <Callout type="note">{children}</Callout>;
    }
    if (
      text.startsWith("[!WARNING]") ||
      text.toLowerCase().startsWith("warning:")
    ) {
      return <Callout type="warning">{children}</Callout>;
    }
    if (
      text.startsWith("[!IMPORTANT]") ||
      text.toLowerCase().startsWith("important:")
    ) {
      return <Callout type="important">{children}</Callout>;
    }
    if (text.startsWith("[!TIP]") || text.toLowerCase().startsWith("tip:")) {
      return <Callout type="tip">{children}</Callout>;
    }
    return (
      <blockquote
        className="my-4 border-l-4 border-slate-300 dark:border-white/[0.15] pl-4 italic text-slate-600 dark:text-neutral-300"
        {...props}
      >
        {children}
      </blockquote>
    );
  },
};

import { OnThisPage, HeadingItem } from "@/components/layout/OnThisPage";
import { Breadcrumb } from "@/components/layout/Breadcrumb";

export default async function DocsPage({ params }: DocsPageProps) {
  const resolvedParams = await params;
  let slug = resolvedParams.slug;
  if (!slug || slug.length === 0) {
    slug = ["introduction"];
  }

  // If navigating to /dev -> redirect to /dev/developer_mode
  if (slug.length === 1 && slug[0] === "dev") {
    redirect("/dev/developer_mode");
  }

  // If navigating to /portal -> redirect to /portal/dashboard
  if (slug.length === 1 && slug[0] === "portal") {
    redirect("/portal/dashboard");
  }

  // If navigating to legacy /manual_* -> redirect to /*
  if (slug.length === 1 && slug[0].startsWith("manual_")) {
    redirect(`/${slug[0].replace(/^manual_/, "")}`);
  }

  // Resolve file in src/content
  let filePath = path.join(
    process.cwd(),
    "src/content",
    `${slug.join("/")}.mdx`,
  );

  // Fallback checks for designer / root paths
  if (!fs.existsSync(filePath)) {
    const designerPath = path.join(
      process.cwd(),
      "src/content",
      "designer",
      `${slug.join("/")}.mdx`,
    );
    if (fs.existsSync(designerPath)) {
      filePath = designerPath;
    }
  }

  if (!fs.existsSync(filePath)) {
    notFound();
  }

  const source = fs.readFileSync(filePath, "utf-8");

  // Extract top-level headings directly from MDX source for SSR table of contents
  const headingLines = source.match(/^##\s+(.*)$/gm) || [];
  const headings: HeadingItem[] = headingLines.map((line) => {
    const rawTitle = line
      .replace(/^##\s+/, "")
      .replace(/[*_`]/g, "")
      .trim();
    const id = slugify(rawTitle);
    return {
      id,
      title: rawTitle,
      level: 2,
    };
  });

  const currentPath = `/${slug.join("/")}`;
  const meta = pageMetaFor(slug);
  const jsonLd = docsPageJsonLd({
    path: currentPath,
    name: meta.pageName ?? meta.title,
    description: meta.description,
  });

  return (
    <div className="flex w-full gap-8 items-start">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <div className="min-w-0 flex-1">
        <Breadcrumb customPath={currentPath} />
        <MDXRemote
          source={source}
          components={components}
          options={{
            mdxOptions: {
              remarkPlugins: [remarkGfm],
            },
          }}
        />
      </div>
      <OnThisPage initialHeadings={headings} />
    </div>
  );
}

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
function pageMetaFor(slug: string[]) {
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

export async function generateMetadata({
  params,
}: DocsPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = resolvedParams.slug || ["introduction"];
  const { title, description, pageUrl } = pageMetaFor(slug);

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "Think4Ever Documentation",
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1080,
          height: 1081,
          alt: title,
        },
      ],
      type: "article",
    },
    twitter: {
      // The share image is square, which suits the "summary" card.
      card: "summary",
      title,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}

export function generateStaticParams() {
  const contentDir = path.join(process.cwd(), "src/content");
  const params: { slug: string[] }[] = [];

  function scanDir(dir: string) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDir(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".mdx")) {
        const rel = path.relative(contentDir, fullPath).replace(/\.mdx$/, "");
        params.push({ slug: rel.split(path.sep) });
      }
    }
  }

  scanDir(contentDir);

  // Also include root / (empty slug) which renders introduction
  params.push({ slug: [] });

  // Also include default introduction if not scanned
  if (!params.some((p) => p.slug.join("/") === "introduction")) {
    params.push({ slug: ["introduction"] });
  }

  return params;
}
