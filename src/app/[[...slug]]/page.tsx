import fs from "fs";
import path from "path";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import remarkGfm from "remark-gfm";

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

// Gives each heading on a page a unique id. The first heading keeps the plain
// slug; repeats get -2, -3, ... (like GitHub), so links to a repeated heading
// open the right one (QA L26). One allocator per page render.
function makeIdAllocator() {
  const seen = new Map<string, number>();
  return (base: string): string => {
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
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
import { getWebpDimensions, getResponsiveWidths } from "@/lib/image-dimensions";
import { docsPageJsonLd, serializeJsonLd, OG_IMAGE_URL } from "@/lib/structured-data";
import { pageMetaFor } from "@/lib/page-meta";

// Passes the real pixel size of WebP images to DocImage (read at build time).
function DocImageWithSize(props: any) {
  return (
    <DocImage
      {...props}
      {...getWebpDimensions(props.src)}
      responsiveWidths={getResponsiveWidths(props.src)}
    />
  );
}

// Built per page so each page numbers its own repeated heading ids.
function makeComponents() {
  const uniqueId = makeIdAllocator();
  return {
  h1: ({ children, ...props }: any) => {
    const id = uniqueId(slugify(textContent(children)));
    return (
      <h1 id={id} className="scroll-mt-24" {...props}>
        {children}
      </h1>
    );
  },
  h2: ({ children, ...props }: any) => {
    const id = uniqueId(slugify(textContent(children)));
    return (
      <h2 id={id} className="scroll-mt-24" {...props}>
        {children}
      </h2>
    );
  },
  h3: ({ children, ...props }: any) => {
    const id = uniqueId(slugify(textContent(children)));
    return (
      <h3 id={id} className="scroll-mt-24" {...props}>
        {children}
      </h3>
    );
  },
  // <SubHeading> keeps the heading order correct (h1 > h2 > h3) without changing
  // the look: an h2 styled like an h3, or with level="3" an h3 styled like an h4
  // (see heading-levels.css). It gets an id like a Markdown heading, so #links
  // keep working, and it is not listed in "On this page".
  SubHeading: ({ level = 2, children }: { level?: number | string; children?: React.ReactNode }) => {
    const isH3 = String(level) === "3";
    const Tag = isH3 ? "h3" : "h2";
    const look = isH3 ? "hl-as-h4" : "hl-as-h3";
    const id = uniqueId(slugify(textContent(children)));
    return (
      <Tag id={id} className={`scroll-mt-24 ${look}`}>
        {children}
      </Tag>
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
}

import { OnThisPage, HeadingItem } from "@/components/layout/OnThisPage";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { PrevNextNav } from "@/components/layout/PrevNextNav";
import { prevNextFor, isListedPage } from "@/lib/doc-sequence";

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

  // Extract top-level (##) headings from the MDX source for the SSR table of
  // contents. Ids are numbered exactly like the heading components do, so every
  // h1-h3 and <SubHeading> is counted in order (code blocks are skipped).
  const headings: HeadingItem[] = [];
  const tocId = makeIdAllocator();
  let inCode = false;
  for (const line of source.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const md = line.match(/^(#{1,3})\s+(.*)$/);
    const sub = line.match(/<SubHeading\b[^>]*>(.*?)<\/SubHeading>/);
    if (!md && !sub) continue;
    const rawTitle = (md ? md[2] : sub![1])
      .replace(/&amp;/g, "&")
      .replace(/[*_`]/g, "")
      .trim();
    const id = tocId(slugify(rawTitle));
    if (md && md[1] === "##") {
      headings.push({ id, title: rawTitle, level: 2 });
    }
  }

  const currentPath = `/${slug.join("/")}`;
  const meta = pageMetaFor(slug);
  // Prev/next in sidebar order. Pages with their own "Next" button keep it,
  // so only the previous link is added there.
  const { prev, next } = prevNextFor(currentPath);
  const hasOwnNextButton = /<DocNav(Button)?\b/.test(source);
  // Search skips the root copy of Introduction and hidden pages.
  const searchable = !!resolvedParams.slug?.length && isListedPage(currentPath);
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
        <div data-pagefind-body={searchable ? "" : undefined}>
          <MDXRemote
            source={source}
            components={makeComponents()}
            options={{
              mdxOptions: {
                remarkPlugins: [remarkGfm],
              },
            }}
          />
        </div>
        <PrevNextNav prev={prev} next={hasOwnNextButton ? undefined : next} />
      </div>
      <OnThisPage initialHeadings={headings} />
    </div>
  );
}

// Pages that stay reachable by link but are kept out of search engines.
const NOINDEX_PAGES = new Set([
  "ecosystem_integration",
  "portal/buy_more_credits",
  "dev/testing_application",
]);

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
    ...(NOINDEX_PAGES.has(slug.join("/")) && {
      robots: { index: false, follow: true },
    }),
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
