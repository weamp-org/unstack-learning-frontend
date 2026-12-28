/**
 * Register the app service worker. Production only: in dev, Next's chunks
 * change on every edit and a worker would only get in the way. Push setup
 * registers the worker on demand in every environment (see `lib/push.ts`).
 */
export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (process.env.NODE_ENV !== "production") return;

  navigator.serviceWorker
    .register("/sw.js", { scope: "/", updateViaCache: "none" })
    .catch((error) => {
      console.error("Service worker registration failed", error);
    });
}
