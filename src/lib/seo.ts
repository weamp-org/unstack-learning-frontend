import type { Metadata } from "next";

import { SITE_NAME } from "@/lib/site";

/**
 * Metadata for an indexable public page: its own title/description plus the
 * matching canonical URL, Open Graph, and Twitter fields.
 *
 * Next.js replaces the parent's `openGraph`/`twitter` objects wholesale when a
 * child defines its own, and inherits them unchanged when it doesn't — either
 * way, public pages need to state these explicitly or shared links fall back
 * to the site defaults.
 */
export function publicPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  /** Root-relative path, e.g. `/subjects`. */
  path: string;
  /** Use the title verbatim instead of `"<title> | <site>"`. */
  absoluteTitle?: boolean;
}): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
      title: socialTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}
