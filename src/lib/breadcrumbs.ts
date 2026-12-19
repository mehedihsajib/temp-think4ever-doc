import { docsSidebarNav, devSidebarNav, portalSidebarNav } from "@/config/navigation";
import { normalizePath, isPathActive } from "@/lib/utils";

// Shared by the visible breadcrumb (Breadcrumb.tsx) and the page's
// structured data, so both always show the same trail.
export interface BreadcrumbCrumb {
  label: string;
  href?: string;
}

export function resolveBreadcrumbs(rawPathname: string): BreadcrumbCrumb[] {
  const pathname = normalizePath(rawPathname);
  const crumbs: BreadcrumbCrumb[] = [];

  // Developer Mode
  if (pathname.startsWith("/dev")) {
    crumbs.push({
      label: "Think4Ever Developer",
      href: "/dev/developer_mode",
    });

    // Search devSidebarNav
    for (const group of devSidebarNav) {
      for (const item of group.items) {
        if (isPathActive(pathname, item.href)) {
          crumbs.push({ label: item.title });
          return crumbs;
        }
      }
    }

    // Fallback: format slug
    const filename = pathname.split("/").pop() || "";
    const label = filename
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    crumbs.push({ label });
    return crumbs;
  }

  // Portal Mode
  if (pathname.startsWith("/portal")) {
    crumbs.push({
      label: "Think4Ever Portal",
      href: "/portal/dashboard",
    });

    // Search portalSidebarNav
    for (const group of portalSidebarNav) {
      for (const item of group.items) {
        if (isPathActive(pathname, item.href)) {
          crumbs.push({ label: item.title });
          return crumbs;
        }
      }
    }

    const filename = pathname.split("/").pop() || "";
    const label = filename
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    crumbs.push({ label });
    return crumbs;
  }

  // Designer Mode (Default)
  crumbs.push({ label: "Think4Ever Designer", href: "/introduction" });

  // Search docsSidebarNav
  for (const group of docsSidebarNav) {
    for (const item of group.items) {
      // Check direct match
      if (isPathActive(pathname, item.href)) {
        if (group.title) {
          crumbs.push({ label: group.title });
        }
        crumbs.push({ label: item.title });
        return crumbs;
      }

      // Check nested sub-items (e.g. Create a new Project -> Reverse Engineering)
      if (item.items) {
        for (const subItem of item.items) {
          if (isPathActive(pathname, subItem.href)) {
            if (group.title) {
              crumbs.push({ label: group.title });
            }
            crumbs.push({ label: item.title, href: item.href });
            crumbs.push({ label: subItem.title });
            return crumbs;
          }
        }
      }
    }
  }

  // Fallback for any other doc slug
  const lastPart =
    pathname
      .replace(/^\/?/, "")
      .split("/")
      .pop() || "";
  if (lastPart && lastPart !== "introduction") {
    const label = lastPart
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    crumbs.push({ label });
  }

  return crumbs;
}
