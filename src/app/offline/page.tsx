import type { Metadata } from "next";
import Link from "next/link";

import { OfflineRetryButton } from "@/components/offline-retry-button";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
};

/**
 * Served by the service worker when a navigation fails offline (see
 * `public/sw.js`). Keep it self-contained: it is precached as static HTML.
 */
export default function OfflinePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">You&rsquo;re offline</h1>
      <p className="max-w-md text-muted-foreground">
        Unstack Learning needs a connection to load requests, subjects, and
        messages. Check your connection and try again.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <OfflineRetryButton />
        <Button asChild variant="outline">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}
