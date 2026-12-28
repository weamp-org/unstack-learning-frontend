"use client";

import { useEffect } from "react";

import { initInstallCapture } from "@/lib/install";
import { registerServiceWorker } from "@/lib/pwa";

/**
 * Client-only PWA wiring mounted once in the root layout: registers the
 * service worker (production) and starts capturing the install prompt.
 */
export function PwaBootstrap() {
  useEffect(() => {
    registerServiceWorker();
    initInstallCapture();
  }, []);

  return null;
}
