import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { docsPageJsonLd, serializeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Think4Ever - Customer Onboarding",
  description: "Complete step-by-step customer onboarding guide for Think4Ever platform.",
  alternates: { canonical: "https://think4ever.com/docs/onboarding/" },
  openGraph: {
    title: "Think4Ever - Customer Onboarding",
    description: "Complete step-by-step customer onboarding guide for Think4Ever platform.",
    url: "https://think4ever.com/docs/onboarding/",
    siteName: "Think4Ever Documentation",
    images: [
      {
        url: "https://think4ever.com/docs/images/og-image.jpg",
        width: 1080,
        height: 1081,
        alt: "Think4Ever - Customer Onboarding",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Think4Ever - Customer Onboarding",
    description: "Complete step-by-step customer onboarding guide for Think4Ever platform.",
    images: ["https://think4ever.com/docs/images/og-image.jpg"],
  },
};

// Same structured data (TechArticle + BreadcrumbList) as the MDX docs pages (QA L25).
// It is an invisible <script>, so the page looks the same.
const jsonLd = docsPageJsonLd({
  path: "/onboarding",
  name: "Customer Onboarding",
  description: "Complete step-by-step customer onboarding guide for Think4Ever platform.",
  // Onboarding is not in a sidebar, so the default trail would wrongly add "Think4Ever Designer".
  crumbs: [{ label: "Customer Onboarding" }],
});

export default function OnboardingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <OnboardingFlow />
    </>
  );
}
