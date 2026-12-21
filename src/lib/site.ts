export const SITE_NAME = "Unstack Learning";

export const SITE_TAGLINE = "Get unstuck. Keep learning.";

/**
 * Canonical origin of the deployed site. Used for absolute URLs in metadata
 * (canonicals, Open Graph images) and by the sitemap/robots routes. Override
 * with `NEXT_PUBLIC_SITE_URL` for preview or self-hosted deployments.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://unstacklearning.weamp.org"
).replace(/\/+$/, "");

export const SITE_DESCRIPTION = `${SITE_NAME} — free academic help. ${SITE_TAGLINE}`;

/** Outbound link to the parent project. */
export const WEAMP_URL = "https://weamp.org";
