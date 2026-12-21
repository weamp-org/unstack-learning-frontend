import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

/**
 * Signed-in app routes. They are also marked `noindex` in their layouts;
 * disallowing them here keeps crawlers from spending budget on pages that
 * redirect to sign-in.
 */
export const PRIVATE_PATHS = [
  "/dashboard",
  "/settings",
  "/notifications",
  "/requests",
  "/teacher",
  "/admin",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: PRIVATE_PATHS,
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
