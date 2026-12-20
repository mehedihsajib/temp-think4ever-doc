"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { Search, CornerDownLeft, Loader2, FileText } from "lucide-react";

// Pagefind's search index is created after `next build` (see "postbuild" in
// package.json) and served from /docs/pagefind/. For `next dev`, copy it into
// public/ with `npm run search:dev` after a build.
const BASE_PATH = "/docs";
const PAGEFIND_URL = `${BASE_PATH}/pagefind/pagefind.js`;
const OPEN_EVENT = "docsearch:open";

type PagefindResult = {
  url: string;
  meta: { title?: string };
  excerpt: string;
};

type Pagefind = {
  options: (o: Record<string, unknown>) => Promise<void>;
  debouncedSearch: (
    q: string,
    o?: Record<string, unknown>,
    ms?: number,
  ) => Promise<{ results: { data: () => Promise<PagefindResult> }[] } | null>;
};

let pagefindPromise: Promise<Pagefind | null> | null = null;

function loadPagefind(): Promise<Pagefind | null> {
  if (!pagefindPromise) {
    pagefindPromise = import(/* webpackIgnore: true */ PAGEFIND_URL)
      .then(async (pf: Pagefind) => {
        await pf.options({ baseUrl: `${BASE_PATH}/`, excerptLength: 24 });
        return pf;
      })
      .catch(() => {
        pagefindPromise = null; // allow a retry later
        return null;
      });
  }
  return pagefindPromise;
}

// Pagefind URLs already include /docs; the router adds the base path itself.
function toRoute(url: string): string {
  return url.startsWith(`${BASE_PATH}/`) ? url.slice(BASE_PATH.length) : url;
}

/** Opens the search dialog from anywhere (e.g. a button). */
export function openDocSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const noSubscribe = () => () => {};
const clientShortcut = () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K");
const serverShortcut = () => "Ctrl K";

/** The button that opens search. */
export function SearchTrigger({ className = "" }: { className?: string }) {
  const shortcut = useSyncExternalStore(noSubscribe, clientShortcut, serverShortcut);

  return (
    <button
      type="button"
      onClick={openDocSearch}
      aria-label="Search documentation"
      className={`group flex w-full items-center gap-2 rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-white/[0.03] px-2.5 py-1.5 text-[13px] text-slate-500 dark:text-neutral-400 shadow-xs transition-colors hover:border-slate-300 hover:text-slate-700 dark:hover:border-neutral-700 dark:hover:text-neutral-200 cursor-pointer ${className}`}
    >
      <Search className="h-4 w-4 shrink-0 text-slate-400 dark:text-neutral-500" />
      <span className="flex-1 text-left">Search docs…</span>
      <kbd className="hidden sm:inline-flex items-center rounded border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-white/[0.05] px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-500 dark:text-neutral-400">
        {shortcut}
      </kbd>
    </button>
  );
}

/** The search dialog. Mount once; opens with ⌘K / Ctrl+K or SearchTrigger. */
export function DocSearchDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PagefindResult[]>([]);
  const [resultsFor, setResultsFor] = useState(""); // the query `results` answer
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "unavailable">("idle");
  const [active, setActive] = useState(0);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  const listRef = useRef<HTMLUListElement>(null);

  // Open the dialog and load the index the first time.
  const show = useCallback(() => {
    setOpen(true);
    setStatus((s) => (s === "ready" ? s : "loading"));
    loadPagefind().then((pf) => setStatus(pf ? "ready" : "unavailable"));
  }, []);

  const onOpenChange = useCallback(
    (o: boolean) => {
      if (o) {
        show();
        return;
      }
      setOpen(false);
      setQuery("");
      setResults([]);
      setResultsFor("");
    },
    [show],
  );

  // Keyboard shortcut and open requests from triggers.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!openRef.current);
      }
    };
    const onOpen = () => show();
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, [show, onOpenChange]);

  // Run the search as the query changes.
  useEffect(() => {
    if (status !== "ready") return;
    const q = query.trim();
    if (!q) return;
    let cancelled = false;
    loadPagefind().then(async (pf) => {
      if (!pf) return;
      const search = await pf.debouncedSearch(q, {}, 200);
      if (!search || cancelled) return; // a newer search replaced this one
      const data = await Promise.all(search.results.slice(0, 8).map((r) => r.data()));
      if (!cancelled) {
        setResults(data);
        setResultsFor(q);
        setActive(0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [query, status]);

  const go = useCallback(
    (r: PagefindResult) => {
      onOpenChange(false);
      router.push(toRoute(r.url));
    },
    [router, onOpenChange],
  );

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!q || !results.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = results.length;
      const next = (active + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
      setActive(next);
      listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  };

  const q = query.trim();
  const shown = q ? results : [];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-slate-900/30 dark:bg-black/50 backdrop-blur-xs transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          aria-label="Search documentation"
          className="fixed left-1/2 top-[12vh] z-[60] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#141517] shadow-2xl transition duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 data-starting-style:scale-[0.98]"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-neutral-800 px-4">
            <Search className="h-4 w-4 shrink-0 text-slate-400 dark:text-neutral-500" />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="Search the documentation"
              aria-label="Search the documentation"
              className="h-12 flex-1 bg-transparent text-sm text-slate-900 dark:text-neutral-100 placeholder:text-slate-400 dark:placeholder:text-neutral-500 outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {status === "loading" && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
            <Dialog.Close className="rounded border border-slate-200 dark:border-neutral-700 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 dark:text-neutral-400 hover:text-slate-700 dark:hover:text-neutral-200 cursor-pointer">
              Esc
            </Dialog.Close>
          </div>

          <div className="max-h-[60vh] overflow-y-auto">
            {status === "unavailable" && (
              <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-neutral-400">
                {process.env.NODE_ENV === "development"
                  ? "No search index in dev. Run npm run build, then npm run search:dev."
                  : "Search isn\u2019t available right now."}
              </p>
            )}
            {status === "ready" && q && resultsFor === q && shown.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-neutral-400">
                No results for &ldquo;{q}&rdquo;
              </p>
            )}
            {shown.length > 0 && (
              <ul ref={listRef} role="listbox" className="m-0 list-none p-2">
                {shown.map((r, i) => (
                  <li key={r.url} role="option" aria-selected={i === active} className="m-0 list-none p-0">
                    <button
                      type="button"
                      onClick={() => go(r)}
                      onMouseMove={() => setActive(i)}
                      className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left cursor-pointer ${
                        i === active ? "bg-blue-50 dark:bg-white/[0.08]" : ""
                      }`}
                    >
                      <FileText
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          i === active ? "text-[#1D63E0] dark:text-blue-400" : "text-slate-400 dark:text-neutral-500"
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate text-sm font-semibold ${
                            i === active ? "text-[#1D63E0] dark:text-blue-400" : "text-slate-800 dark:text-neutral-100"
                          }`}
                        >
                          {r.meta.title || toRoute(r.url)}
                        </span>
                        <span
                          className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-slate-500 dark:text-neutral-400 [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-slate-800 dark:[&_mark]:text-neutral-100"
                          // Pagefind escapes the page text and only adds <mark> tags.
                          dangerouslySetInnerHTML={{ __html: r.excerpt }}
                        />
                      </span>
                      {i === active && (
                        <CornerDownLeft className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-neutral-500" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
