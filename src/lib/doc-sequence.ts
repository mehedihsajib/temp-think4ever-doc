import {
  docsSidebarNav,
  devSidebarNav,
  portalSidebarNav,
  headerNav,
  type NavItem,
  type SidebarGroup,
} from "@/config/navigation";
import { normalizePath } from "@/lib/utils";

export type DocLink = { title: string; href: string };

// Reading order of one sidebar: each item, then its sub-items.
function flatten(groups: SidebarGroup[]): DocLink[] {
  const list: DocLink[] = [];
  const seen = new Set<string>();
  const add = (title: string, href: string) => {
    const key = normalizePath(href);
    if (!href.startsWith("/") || seen.has(key)) return;
    seen.add(key);
    list.push({ title, href });
  };
  for (const group of groups) {
    for (const item of group.items) {
      add(item.title, item.href);
      for (const sub of item.items ?? []) add(sub.title, sub.href);
    }
  }
  return list;
}

const sequences = [docsSidebarNav, devSidebarNav, portalSidebarNav].map(flatten);

// The numbered guide order of the header "Docs" menu (1 Customer Onboarding,
// 2 Customer Workspace, ...). It links the sidebar sections together.
const guideOrder: DocLink[] = (headerNav.find((i) => i.title === "Docs")?.items ?? [])
  .filter((i): i is NavItem & { href: string } => !!i.href?.startsWith("/"))
  .map((i) => ({ title: i.title, href: i.href }));

function guideStep(path: string, step: -1 | 1): DocLink | undefined {
  const i = guideOrder.findIndex((g) => normalizePath(g.href) === normalizePath(path));
  return i === -1 ? undefined : guideOrder[i + step];
}

/**
 * Previous and next page for a docs path, in the order of the sidebar the
 * page belongs to (Designer, Developer or Portal). At the start or end of a
 * sidebar, it continues along the numbered Docs menu: from the page's own
 * place there, or else from its section's first page.
 */
export function prevNextFor(path: string): { prev?: DocLink; next?: DocLink } {
  const target = normalizePath(path);
  for (const list of sequences) {
    const i = list.findIndex((l) => normalizePath(l.href) === target);
    if (i === -1) continue;
    const sectionStart = list[0].href;
    return {
      prev: list[i - 1] ?? guideStep(path, -1) ?? guideStep(sectionStart, -1),
      next: list[i + 1] ?? guideStep(path, 1) ?? guideStep(sectionStart, 1),
    };
  }
  // Not in a sidebar (e.g. Think MCP): use the Docs menu order alone.
  return { prev: guideStep(path, -1), next: guideStep(path, 1) };
}

function headerHrefs(items: NavItem[]): string[] {
  return items.flatMap((i) => [...(i.href ? [i.href] : []), ...headerHrefs(i.items ?? [])]);
}

const listedPaths = new Set(
  [...sequences.flat().map((l) => l.href), ...headerHrefs(headerNav)]
    .filter((h) => h.startsWith("/"))
    .map(normalizePath),
);

/**
 * Whether a page is listed in a sidebar or the header menu. Hidden pages
 * (linked from nowhere) are not.
 */
export function isListedPage(path: string): boolean {
  return listedPaths.has(normalizePath(path));
}
