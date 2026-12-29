import React from "react";
import Link from "next/link";
import { footerNav } from "@/config/navigation";
import { CookieSettingsButton } from "@/components/layout/CookieSettingsButton";

// Store icons copied from the main site (StoreButtons.jsx).
function StoreIcon({ store }: { store: string }) {
  if (store === "microsoft") {
    return (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="10.5" height="10.5" fill="#f25022" />
        <rect x="12.5" y="1" width="10.5" height="10.5" fill="#7fba00" />
        <rect x="1" y="12.5" width="10.5" height="10.5" fill="#00a4ef" />
        <rect x="12.5" y="12.5" width="10.5" height="10.5" fill="#ffb900" />
      </svg>
    );
  }
  if (store === "google") {
    return (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 26" aria-hidden="true">
        <path d="M1.2.6 13.4 12.8 1.2 25c-.4-.3-.7-.8-.7-1.4V2c0-.6.3-1.1.7-1.4Z" fill="#00d2ff" />
        <path d="m17.5 8.7-4.1 4.1 4.1 4.1 4.6-2.6c1.3-.8 1.3-2.2 0-3l-4.6-2.6Z" fill="#ffd400" />
        <path d="M13.4 12.8 1.2 25c.5.4 1.2.4 1.9 0l14.4-8.1-4.1-4.1Z" fill="#ff3a44" />
        <path d="M13.4 12.8 17.5 8.7 3.1.6C2.4.2 1.7.2 1.2.6l12.2 12.2Z" fill="#00f076" />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.6c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.09-2.01-3.76-2.04-1.6-.16-3.12.94-3.93.94-.81 0-2.06-.92-3.39-.89-1.74.03-3.35 1.01-4.25 2.57-1.81 3.14-.46 7.78 1.3 10.33.86 1.25 1.89 2.65 3.24 2.6 1.3-.05 1.79-.84 3.36-.84 1.57 0 2.01.84 3.38.82 1.4-.03 2.28-1.27 3.14-2.52.99-1.45 1.4-2.85 1.42-2.92-.03-.01-2.72-1.04-2.75-4.14ZM13.8 5c.72-.87 1.2-2.08 1.07-3.28-1.03.04-2.28.69-3.02 1.55-.66.77-1.24 2-1.09 3.18 1.15.09 2.32-.58 3.04-1.45Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-slate-50 dark:bg-[#090A0B] border-t border-slate-200 dark:border-neutral-800 pt-16 pb-8 font-sans transition-colors duration-200">
      {/* Decorative Gradient Line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-blue/60 to-transparent" />

      {/* Decorative Blobs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[300px] rounded-full bg-brand-blue/5 dark:bg-brand-blue/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[200px] rounded-full bg-brand-blue/5 dark:bg-brand-blue/10 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="flex flex-col items-start gap-5 md:col-span-4 lg:col-span-5">
            <Link href="https://think4ever.com/" className="inline-block">
              {/* Light mode: dark footer logo */}
              <img
                src="/docs/images/think4ever-logo-footer.webp"
                loading="lazy"
                alt="Think4Ever"
                className="h-10 w-auto object-contain mb-1 dark:hidden"
              />
              {/* Dark mode: light logo (same as header) */}
              <img
                src="/docs/images/think4ever-logo.webp"
                loading="lazy"
                alt="Think4Ever"
                className="max-w-[200px] object-contain mb-1 hidden dark:block"
              />
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-neutral-400 max-w-sm">
              {footerNav.brand.description}
            </p>
            <div className="flex items-center gap-3 mt-1">
              {footerNav.brand.socials.map((social, idx) => (
                <Link
                  key={idx}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 dark:border-neutral-800 bg-slate-50 dark:bg-white/[0.04] text-slate-500 dark:text-neutral-400 transition-all duration-300 hover:border-brand-blue dark:hover:border-blue-400 hover:bg-brand-blue/10 dark:hover:bg-blue-500/10 hover:text-brand-blue dark:hover:text-blue-400"
                >
                  {social.icon === "youtube" && (
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  )}
                  {social.icon === "linkedin" && (
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  )}
                </Link>
              ))}
            </div>

            {/* App store badges (same as the main site footer) */}
            <div className="mt-2 w-full">
              <p className="mb-3 text-xs font-semibold text-slate-600 dark:text-neutral-400">
                {footerNav.installApp}
              </p>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {footerNav.apps.map((app) => (
                  <li key={app.key} className="m-0 p-0">
                    <a
                      href={app.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#093CAD] pe-3.5 ps-3 text-white transition-colors hover:bg-[#0B4BD6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]"
                    >
                      <StoreIcon store={app.key} />
                      <span className="text-start leading-tight">
                        <small className="block text-[9px] font-medium uppercase tracking-wide text-white/70">
                          {app.small}
                        </small>
                        <b className="block whitespace-nowrap text-[13px] font-bold">
                          {app.name}
                        </b>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Links Grid */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8 lg:col-span-7">
            {footerNav.groups.map((group, idx) => (
              <div key={idx} className="flex flex-col gap-3 text-sm">
                <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-neutral-200">
                  {group.title}
                </h2>
                {group.links.map((link, linkIdx) => (
                  <Link
                    key={linkIdx}
                    href={link.href}
                    className="text-slate-600 dark:text-neutral-400 transition-colors duration-200 hover:text-blue-600 dark:hover:text-white"
                  >
                    {link.title}
                  </Link>
                ))}
                {group.title === "Legal & Privacy" && (
                  <CookieSettingsButton className="cursor-pointer p-0 text-start text-sm text-slate-600 dark:text-neutral-400 transition-colors duration-200 hover:text-blue-600 dark:hover:text-white" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-slate-200 dark:border-white/[0.08] pt-8 md:flex-row">
          <div className="text-xs text-slate-500 dark:text-neutral-500 max-md:text-center">
            <p className="m-0 font-medium">{footerNav.copyright}</p>
            <p className="m-0 mt-1">{footerNav.trademark}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] px-4 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-blue dark:bg-blue-400 animate-pulse" />
            <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
              Think4Ever Global Inc.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
