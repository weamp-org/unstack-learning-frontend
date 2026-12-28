import { ImageResponse } from "next/og";

import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const OG_ALT = `${SITE_NAME} — free one-on-one academic help`;
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const DOMAIN = new URL(SITE_URL).host;

/**
 * Shared social card, used by both `opengraph-image` and `twitter-image`.
 * Uses Satori's default font so the route stays small and needs no asset
 * reads at build time. Colors mirror the light theme's primary token.
 */
export function renderOgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)",
        color: "#0f172a",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 40,
            fontWeight: 700,
            color: "#1447e6",
          }}
        >
          {SITE_NAME}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            fontWeight: 600,
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: "#1447e6",
            color: "#ffffff",
          }}
        >
          Free academic help
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            display: "flex",
            fontSize: 88,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
          }}
        >
          {SITE_TAGLINE}
        </div>
        <div style={{ display: "flex", fontSize: 36, color: "#475569" }}>
          One-on-one academic help from a real teacher, online.
        </div>
      </div>

      <div style={{ display: "flex", fontSize: 28, color: "#64748b" }}>
        {DOMAIN}
      </div>
    </div>,
    { ...OG_SIZE },
  );
}
