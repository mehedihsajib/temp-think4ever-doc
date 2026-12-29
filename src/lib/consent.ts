// Analytics consent (QA M26), same rules as the main site (t4e-marketing-v2 lib/consent.js).
// PostHog (/t4e-analytics.js) loads only after the visitor accepts. Everyone is asked,
// all regions, until Legal says otherwise. /docs/ shares its origin with the main site,
// so the same localStorage key means one choice covers both.
export const CONSENT_KEY = "t4e-consent";
export const CONSENT_OPEN_EVENT = "t4e-consent-open";
// Do not change t4e-analytics.js itself: the main site and the portal share it.
const ANALYTICS_SRC = "/t4e-analytics.js?v=2";
const ANALYTICS_ID = "t4e-analytics-script";

export type Consent = "granted" | "denied";

export function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(value: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage blocked: the choice lasts until the page closes.
  }
}

export function loadAnalytics() {
  if (document.getElementById(ANALYTICS_ID)) return;
  const script = document.createElement("script");
  script.id = ANALYTICS_ID;
  script.src = ANALYTICS_SRC;
  script.async = true;
  document.body.appendChild(script);
}

const isPostHogKey = (name: string) =>
  name.startsWith("ph_") || name.startsWith("_ph") || name.startsWith("__ph_");

// Removes PostHog cookies and storage so a withdrawn choice leaves nothing behind.
export function clearAnalyticsData() {
  const host = location.hostname.split(".").slice(-2).join(".");
  document.cookie.split(";").forEach((entry) => {
    const name = entry.split("=")[0].trim();
    if (!isPostHogKey(name)) return;
    const expired = "=; Max-Age=0; path=/";
    document.cookie = name + expired;
    document.cookie = `${name}${expired}; domain=.${host}`;
  });
  try {
    Object.keys(localStorage)
      .filter(isPostHogKey)
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Nothing to clear.
  }
}
