import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { SearchTrigger } from "@/components/search/DocSearch";

// Custom 404 page (QA M29). With output: "export" Next.js writes this page to
// out/404.html inside the normal docs layout (logo, menu, sidebar, search).
// The web server must be set to show /docs/404.html for unknown addresses.
export const metadata: Metadata = {
  title: "Page not found | Think4Ever Documentation",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="not-prose flex min-h-[60vh] items-center justify-center py-12 sm:py-20">
      <div className="mx-auto flex w-full max-w-lg flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-brand-blue shadow-inner dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-400">
          <FileQuestion className="h-8 w-8" aria-hidden="true" />
        </div>

        {/* A div, not a p: the global ".prose p" size rule would shrink it */}
        <div
          aria-hidden="true"
          className="mt-8 text-7xl leading-none font-extrabold tracking-tight text-brand-blue sm:text-8xl dark:text-blue-400"
        >
          404
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
          Page not found
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-neutral-400">
          The page you are looking for does not exist or has moved. Try searching the
          documentation, or head back to the start.
        </p>

        {/* On phones the layout already shows a search box above the content */}
        <div className="mt-8 hidden w-full max-w-sm md:block">
          <SearchTrigger />
        </div>

        <Link
          href="/introduction/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-blue/90"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Go to the docs home
        </Link>
      </div>
    </div>
  );
}
