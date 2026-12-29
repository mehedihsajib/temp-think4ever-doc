"use client";

import { useEffect, useState } from "react";
import {
  CONSENT_OPEN_EVENT,
  type Consent,
  clearAnalyticsData,
  loadAnalytics,
  readConsent,
  saveConsent,
} from "@/lib/consent";

// Same copy as the main site (dictionaries/en.json, cookieConsent). The docs are English only.
const TEXT = {
  text: "We use analytics cookies to learn which pages help visitors. Allow them?",
  accept: "Accept",
  decline: "Decline",
  link: "Privacy Policy",
};

type PostHogWindow = Window & {
  posthog?: { set_config?: (config: { disable_persistence: boolean }) => void };
};

// Asks before analytics runs. Analytics never loads until the visitor says yes.
export function ConsentBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const consent = readConsent();
    if (consent === "granted") loadAnalytics();
    const reopen = () => setOpen(true);
    // Deferred so the banner never renders during hydration.
    const timer = consent === null ? setTimeout(reopen, 0) : undefined;
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
    };
  }, []);

  if (!open) return null;

  const choose = (value: Consent) => {
    const hadGranted = readConsent() === "granted";
    saveConsent(value);
    setOpen(false);
    if (value === "granted") {
      loadAnalytics();
      return;
    }
    if (hadGranted) {
      // PostHog rewrites its cookie when the page unloads, so stop it first.
      (window as PostHogWindow).posthog?.set_config?.({ disable_persistence: true });
      clearAnalyticsData();
      location.reload();
    }
  };

  // Same floating white card as the main site.
  return (
    <div
      role="region"
      aria-label={TEXT.text}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-start shadow-[0_12px_32px_rgba(11,27,58,0.18)] md:flex-row md:items-center md:gap-5 md:p-5"
    >
      <p className="m-0 flex-1 text-sm leading-snug text-slate-700">
        {TEXT.text}{" "}
        <a
          href="https://think4ever.com/privacy-policy/"
          className="font-semibold text-[#093cad] underline-offset-4 hover:underline"
        >
          {TEXT.link}
        </a>
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="flex-1 md:flex-none inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition-all hover:bg-slate-50 cursor-pointer"
        >
          {TEXT.decline}
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          className="flex-1 md:flex-none inline-flex items-center justify-center rounded-full border border-transparent bg-[#093cad] px-6 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#093cad]/20 transition-all hover:bg-[#093cad]/90 hover:shadow-md hover:shadow-[#093cad]/30 cursor-pointer"
        >
          {TEXT.accept}
        </button>
      </div>
    </div>
  );
}
