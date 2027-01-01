"use client";

import { DownloadIcon } from "lucide-react";

import { InstallGuideDialog } from "@/components/install-guide-dialog";
import { Button } from "@/components/ui/button";
import { useInstallAction } from "@/hooks/use-install-action";
import { useInstallState } from "@/hooks/use-install-state";
import { cn } from "@/lib/utils";

/**
 * The header's install affordance. It stays visible on every page until the
 * app is installed, because the browser's own install UI is unreliable: the
 * one-tap prompt only appears once Chrome's engagement heuristics pass, and
 * iOS and Firefox never offer it. Where the prompt is unavailable, a click
 * opens `InstallGuideDialog` with the browser's manual steps instead.
 */
export function InstallHeaderButton({ className }: { className?: string }) {
  const { clientReady, standalone } = useInstallState();
  const { guideOpen, setGuideOpen, installing, startInstall } =
    useInstallAction();

  if (!clientReady || standalone) return null;

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className={cn(className)}
        disabled={installing}
        aria-label="Install app"
        title="Install app"
        onClick={() => void startInstall()}
      >
        <DownloadIcon aria-hidden="true" className="size-4" />
      </Button>
      <InstallGuideDialog open={guideOpen} onOpenChange={setGuideOpen} />
    </>
  );
}
