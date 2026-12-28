import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

/**
 * Public pages only. `/contributors` is intentionally excluded: it is a
 * repository-history page marked `noindex`. `lastModified` is omitted because
 * the app has no per-page modification timestamp, and a build-time date would
 * claim changes that did not happen.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/subjects`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
