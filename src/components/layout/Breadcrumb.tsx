"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { resolveBreadcrumbs } from "@/lib/breadcrumbs";

export type { BreadcrumbCrumb } from "@/lib/breadcrumbs";

export function Breadcrumb({ customPath }: { customPath?: string }) {
  const currentPath = usePathname();
  const path = customPath || currentPath || "/introduction";
  const crumbs = resolveBreadcrumbs(path);

  return (
    <nav aria-label="Breadcrumb" className="mb-4 select-none">
      <ol
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 list-none m-0 p-0 mt-0"
      >
        {/* Home Root Icon */}
        <li
          className="flex items-center"
        >
          <Link
            href="/"
            className="flex items-center text-slate-400 dark:text-neutral-400 hover:text-blue-600 dark:hover:text-neutral-100 transition-colors cursor-pointer p-0.5 rounded-sm hover:bg-slate-100 dark:hover:bg-white/[0.06]"
            title="Home"
            aria-label="Home"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="sr-only">
              Home
            </span>
          </Link>
        </li>

        {crumbs.map((crumb, idx) => {
          const isLast = idx === crumbs.length - 1;

          return (
            <React.Fragment key={idx}>
              <li
                aria-hidden="true"
                className="flex items-center text-slate-300 dark:text-neutral-600"
              >
                <ChevronRight className="h-3 w-3 stroke-[2]" />
              </li>

              <li
                className="flex items-center min-w-0"
              >
                {isLast ? (
                  <span
                    aria-current="page"
                    className="font-semibold text-[#1D63E0] dark:text-blue-400 truncate"
                  >
                    {crumb.label}
                  </span>
                ) : crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="text-slate-500 dark:text-neutral-400 hover:text-[#1D63E0] dark:hover:text-blue-400 font-medium transition-colors cursor-pointer truncate"
                  >
                    <span>{crumb.label}</span>
                  </Link>
                ) : (
                  <span
                    className="text-slate-500 dark:text-neutral-400 font-medium truncate"
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
