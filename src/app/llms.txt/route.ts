import {
  docsSidebarNav,
  devSidebarNav,
  portalSidebarNav,
  type SidebarGroup,
  type SidebarItem,
} from "@/config/navigation";
import { pageMetaFor } from "@/lib/page-meta";

// /docs/llms.txt: an index of the documentation for AI assistants
// (format: https://llmstxt.org). Generated at build time from the sidebar
// menus and each page's own description, so it never goes stale.
export const dynamic = "force-static";

const DOCS_URL = "https://think4ever.com/docs";

const GUIDES: { name: string; nav: SidebarGroup[] }[] = [
  { name: "Designer", nav: docsSidebarNav },
  { name: "Developer", nav: devSidebarNav },
  { name: "Portal", nav: portalSidebarNav },
];

function flatten(items: SidebarItem[]): SidebarItem[] {
  return items.flatMap((item) => [item, ...flatten(item.items ?? [])]);
}

function linkLine(item: SidebarItem): string {
  const slug = item.href.replace(/^\/+|\/+$/g, "").split("/");
  const { description } = pageMetaFor(slug);
  return `- [${item.title}](${DOCS_URL}/${slug.join("/")}/): ${description}`;
}

function buildLlmsTxt(): string {
  const lines: string[] = [
    "# Think4Ever Documentation",
    "",
    // Product summary kept in line with think4ever.com/llms.txt (pricing left out on purpose).
    "> Think4Ever turns an idea or an existing codebase into a living blueprint: architecture, workflows, dependencies and business rules that people review and AI coding agents follow.",
    "",
    "Works with Claude Code, Codex, Grok Build (formerly Cursor) and other MCP-compatible coding agents through Think MCP.",
    "",
    "This is the official documentation, in three guides: Designer, Developer and Portal.",
    "",
  ];
  const seen = new Set<string>();

  for (const guide of GUIDES) {
    for (const group of guide.nav) {
      const items = flatten(group.items).filter((item) => {
        if (!item.href.startsWith("/") || seen.has(item.href)) return false;
        seen.add(item.href);
        return true;
      });
      if (items.length === 0) continue;
      const heading = group.title ? `${guide.name}: ${group.title}` : guide.name;
      lines.push(`## ${heading}`, "", ...items.map(linkLine), "");
    }
  }

  lines.push(
    "## Optional",
    "",
    "- [Think4Ever website](https://think4ever.com/): Product overview, pricing and sign-up.",
    "",
  );
  return lines.join("\n");
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
