"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useInstallState } from "@/hooks/use-install-state";
import { dismissInstall, isInstallDismissed } from "@/lib/install";
import { IOS_INSTALL_HINT } from "@/lib/install-guide";

/**
 * iOS has no install prompt API, so this card is the first place an iPhone or
 * iPad user learns how to add the app without going to Settings. It shares
 * the dismissal flag with the Settings card.
 */
export function InstallDashboardCard() {
  const { clientReady, ios, standalone } = useInstallState();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(isInstallDismissed());
  }, []);

  if (!clientReady || standalone || dismissed || !ios) return null;

  function dismiss() {
    dismissInstall();
    setDismissed(true);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-semibold tracking-tight">
          Keep Unstack on your Home Screen
        </CardTitle>
        <CardDescription>
          On iPhone and iPad: {IOS_INSTALL_HINT}. Installing also lets you turn
          on notifications.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="ghost" size="sm" onClick={dismiss}>
          Not now
        </Button>
      </CardContent>
    </Card>
  );
}
