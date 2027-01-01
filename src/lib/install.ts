export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) listener();
}

export const INSTALL_DISMISS_KEY = "install-prompt-dismissed";

/**
 * Start capturing the browser's install prompt. Call once on the client from
 * the root layout: the event can fire on any page, long before the user opens
 * the header menu or Settings where the install affordances live.
 */
export function initInstallCapture(): void {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  window.addEventListener("beforeinstallprompt", (event) => {
    // Suppress the browser's mini-infobar; install is offered in the header
    // and in Settings instead.
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    emitChange();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    emitChange();
  });

  // `appinstalled` is not the only way into standalone mode (a tab can be
  // opened while the installed app is already running), so watch the display
  // mode directly to keep `isStandalone()` subscribers current.
  window
    .matchMedia("(display-mode: standalone)")
    .addEventListener("change", emitChange);
}

export function subscribeInstallPrompt(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function canPromptInstall(): boolean {
  return deferredPrompt !== null;
}

export async function promptInstall(): Promise<
  "accepted" | "dismissed" | "unavailable"
> {
  const event = deferredPrompt;
  if (!event) return "unavailable";
  await event.prompt();
  const { outcome } = await event.userChoice;
  // A prompt can only be shown once per captured event.
  deferredPrompt = null;
  emitChange();
  return outcome;
}

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const iosStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
    true;
  if (iosStandalone) return true;
  // `display-mode` follows the top-level browsing context, so an iframe
  // inside an app-like preview host (mobile-mockup extensions, embedded
  // previews) reports standalone even though nothing is installed here. A
  // real installed PWA is always top-level, so only trust it there.
  if (!isTopLevel()) return false;
  return window.matchMedia("(display-mode: standalone)").matches;
}

function isTopLevel(): boolean {
  try {
    return window.self === window.top;
  } catch {
    // A cross-origin parent can make `top` unreadable; that is nested anyway.
    return false;
  }
}

export function isIos(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  // iPadOS reports a desktop Mac UA; touch points tell it apart from a Mac.
  return (
    /iphone|ipad|ipod/i.test(ua) ||
    (ua.includes("Macintosh") && window.navigator.maxTouchPoints > 1)
  );
}

/**
 * Shared by the Settings card and the dashboard card: "Not now" in either
 * place hides both. Storage can throw in private mode, so a blocked read
 * counts as not dismissed.
 */
export function isInstallDismissed(): boolean {
  try {
    return window.localStorage.getItem(INSTALL_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissInstall(): void {
  try {
    window.localStorage.setItem(INSTALL_DISMISS_KEY, "1");
  } catch {
    // Storage can be blocked (private mode); the caller keeps its own state.
  }
}
