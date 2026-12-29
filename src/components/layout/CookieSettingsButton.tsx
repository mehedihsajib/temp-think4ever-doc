"use client";

import { CONSENT_OPEN_EVENT } from "@/lib/consent";

// Footer link that shows the analytics consent banner again.
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
      className={className}
    >
      Cookie settings
    </button>
  );
}
