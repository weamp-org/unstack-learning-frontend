"use client";

import { useState } from "react";
import { toast } from "sonner";

import { promptInstall } from "@/lib/install";

/**
 * Shared click behaviour for the header install icon and the phone menu's
 * install row: open the browser's one-tap prompt when it was captured, and
 * fall back to the manual guide dialog when there is nothing to prompt with.
 */
export function useInstallAction() {
  const [guideOpen, setGuideOpen] = useState(false);
  const [installing, setInstalling] = useState(false);

  async function startInstall() {
    setInstalling(true);
    try {
      const outcome = await promptInstall();
      if (outcome === "unavailable") {
        // No captured event (iOS, Firefox, or Chrome before its heuristics
        // fire): the guide dialog carries the manual steps instead.
        setGuideOpen(true);
      } else if (outcome === "accepted") {
        toast.success("Installing Unstack Learning.");
      }
    } catch (error) {
      console.error("Install prompt failed", error);
      toast.error("Couldn't open the install prompt.");
    } finally {
      setInstalling(false);
    }
  }

  return { guideOpen, setGuideOpen, installing, startInstall };
}
