import { WifiOffIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { OfflineRetryButton } from "@/components/offline-retry-button";
import { PageShell } from "@/components/page-shell";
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
    <PageShell
      width="narrow"
      className="items-center justify-center text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <WifiOffIcon className="size-6" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          You&rsquo;re offline
        </h1>
        <p className="mx-auto max-w-md text-balance text-muted-foreground">
          Unstack Learning needs a connection to load requests, subjects, and
          messages. Check your connection and try again.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <OfflineRetryButton />
        <Button asChild variant="outline">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </PageShell>
  );
}
