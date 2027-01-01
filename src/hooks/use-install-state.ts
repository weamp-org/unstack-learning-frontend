"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import {
  canPromptInstall,
  isIos,
  isStandalone,
  subscribeInstallPrompt,
} from "@/lib/install";

export interface InstallState {
  /**
   * False until after hydration, so components can render nothing while the
   * browser-only state is still unknown.
   */
  clientReady: boolean;
  /** The browser has offered its one-tap install prompt. */
  canPrompt: boolean;
  /** Running as the installed app (home screen / standalone window). */
  standalone: boolean;
  ios: boolean;
}

/**
 * The single reader of install state. `initInstallCapture` in the root layout
 * keeps the underlying store current; every affordance (header icon, Settings
 * card, dashboard card) reads it through this hook instead of wiring its own
 * listeners.
 */
export function useInstallState(): InstallState {
  const [clientReady, setClientReady] = useState(false);
  useEffect(() => setClientReady(true), []);

  // Each snapshot is a stable primitive, so React can compare renders safely.
  const canPrompt = useSyncExternalStore(
    subscribeInstallPrompt,
    canPromptInstall,
    () => false,
  );
  const standalone = useSyncExternalStore(
    subscribeInstallPrompt,
    isStandalone,
    () => false,
  );
  const ios = useSyncExternalStore(subscribeInstallPrompt, isIos, () => false);

  return { clientReady, canPrompt, standalone, ios };
}
