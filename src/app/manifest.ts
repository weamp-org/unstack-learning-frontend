import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Unstack Learning",
    short_name: "Unstack",
    description:
      "Unstack Learning — free academic help. Get unstuck, build understanding, and keep learning.",
    lang: "en",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["education"],
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Request help",
        short_name: "Request",
        url: "/requests/new",
      },
      {
        name: "My requests",
        short_name: "Requests",
        url: "/requests/me",
      },
      {
        name: "Notifications",
        url: "/notifications",
      },
    ],
  };
}
