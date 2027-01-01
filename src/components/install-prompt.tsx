"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useInstallState } from "@/hooks/use-install-state";
import {
  dismissInstall,
  isInstallDismissed,
  promptInstall,
} from "@/lib/install";
import { IOS_INSTALL_HINT } from "@/lib/install-guide";

/**
 * Install affordance for Settings. Chromium browsers get a native install
 * button (from the captured `beforeinstallprompt` event); iOS gets the Share
 * menu instructions, since Safari has no install prompt API. Other browsers
 * find the install steps in the header's guide dialog.
 */
export function InstallPrompt() {
  const { clientReady, canPrompt, ios, standalone } = useInstallState();
  const [dismissed, setDismissed] = useState(true);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    setDismissed(isInstallDismissed());
  }, []);

  if (!clientReady || standalone || dismissed) return null;

  function dismiss() {
    dismissInstall();
    setDismissed(true);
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

  if (canPrompt) {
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
            On iPhone and iPad: {IOS_INSTALL_HINT}. Installing also lets you
            turn on push notifications.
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
