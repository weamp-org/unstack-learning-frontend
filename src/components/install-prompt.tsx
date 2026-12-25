"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  canPromptInstall,
  isIos,
  isStandalone,
  promptInstall,
  subscribeInstallPrompt,
} from "@/lib/install";

const DISMISS_KEY = "install-prompt-dismissed";

/**
 * Install affordance for Settings. Chromium browsers get a native install
 * button (from the captured `beforeinstallprompt` event); iOS gets the Share
 * menu instructions, since Safari has no install prompt API.
 */
export function InstallPrompt() {
  const canInstall = useSyncExternalStore(
    subscribeInstallPrompt,
    canPromptInstall,
    () => false,
  );
  const [clientReady, setClientReady] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    setClientReady(true);
    setStandalone(isStandalone());
    setIos(isIos());
    try {
      setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }

    const media = window.matchMedia("(display-mode: standalone)");
    const onChange = () => setStandalone(isStandalone());
    media.addEventListener("change", onChange);
    window.addEventListener("appinstalled", onChange);
    return () => {
      media.removeEventListener("change", onChange);
      window.removeEventListener("appinstalled", onChange);
    };
  }, []);

  function dismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Storage can be blocked (private mode); dismissal still holds this visit.
    }
  }

  async function install() {
    setInstalling(true);
    try {
      const outcome = await promptInstall();
      if (outcome === "accepted") {
        toast.success("Installing Unstack Learning.");
      } else if (outcome === "dismissed") {
        toast.message("No problem — you can install any time from here.");
      }
    } catch (error) {
      console.error("Install prompt failed", error);
      toast.error("Couldn't open the install prompt.");
    } finally {
      setInstalling(false);
    }
  }

  if (!clientReady || standalone || dismissed) return null;

  if (canInstall) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold tracking-tight">
            Install app
          </CardTitle>
          <CardDescription>
            Add Unstack Learning to this device for a full-screen app with its
            own icon.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            disabled={installing}
            onClick={() => void install()}
          >
            {installing ? "Opening…" : "Install app"}
          </Button>
          <Button variant="ghost" size="sm" onClick={dismiss}>
            Not now
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (ios) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold tracking-tight">
            Install app
          </CardTitle>
          <CardDescription>
            On iPhone and iPad: tap the Share button, then{" "}
            <strong>Add to Home Screen</strong>. Installing also lets you turn
            on push notifications.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={dismiss}>
            Not now
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
}
