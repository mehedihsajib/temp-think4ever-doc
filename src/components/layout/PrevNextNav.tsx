import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { DocLink } from "@/lib/doc-sequence";

interface PrevNextNavProps {
  prev?: DocLink;
  next?: DocLink;
}

const cardClass =
  "group flex flex-col gap-1 rounded-xl border border-slate-200 dark:border-neutral-800 px-4 py-3 no-underline transition-colors hover:border-[#1D63E0]/40 hover:bg-slate-50/70 dark:hover:border-blue-400/40 dark:hover:bg-white/[0.03]";

// Previous / next links at the foot of a docs page, in sidebar order.
export function PrevNextNav({ prev, next }: PrevNextNavProps) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Previous and next pages"
      data-pagefind-ignore
      className="not-prose mt-10 grid gap-3 sm:grid-cols-2"
    >
      {prev ? (
        <Link href={prev.href} className={cardClass}>
          <span className="text-xs text-slate-500 dark:text-neutral-400">Previous</span>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-[#1D63E0] dark:text-blue-400">
            <ArrowLeft className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5" />
            {prev.title}
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link href={next.href} className={`${cardClass} sm:items-end sm:text-right`}>
          <span className="text-xs text-slate-500 dark:text-neutral-400">Next</span>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-[#1D63E0] dark:text-blue-400">
            {next.title}
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      )}
    </nav>
  );
}
