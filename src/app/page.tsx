import type { Metadata } from "next";

import { ClosingCtaSection } from "@/components/closing-cta";
import { HeroSection } from "@/components/hero-section";
import { HowItWorksSection } from "@/components/how-it-works";
import { SupportedSubjectsSection } from "@/components/supported-subjects";
import { publicPageMetadata } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, WEAMP_URL } from "@/lib/site";

const HOME_TITLE = `${SITE_NAME} — Free one-on-one academic help`;
const HOME_DESCRIPTION =
  "Stuck on a subject? Pick it, describe the problem, and a teacher will meet you live to work through it. Free, one-on-one, and online.";

export const metadata: Metadata = publicPageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      parentOrganization: {
        "@type": "Organization",
        name: "WeAMP",
        url: WEAMP_URL,
      },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // Biome's XSS rule does not distinguish JSON-LD; the payload is a
        // module-level constant with no user input.
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <HeroSection />
      <SupportedSubjectsSection />
      <HowItWorksSection />
      <ClosingCtaSection />
    </>
  );
}
