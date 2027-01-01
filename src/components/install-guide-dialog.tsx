"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { installGuide } from "@/lib/install-guide";

/**
 * Manual install steps for browsers that have no one-tap prompt (iOS, Firefox,
 * or Chrome before its install event has fired). Opened from the header's
 * install icon when `canPrompt` is false.
 */
export function InstallGuideDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Read the user agent only while open, so closed dialogs compute nothing.
  const guide = open ? installGuide() : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Install Unstack Learning</DialogTitle>
          {guide ? <DialogDescription>{guide.intro}</DialogDescription> : null}
        </DialogHeader>
        {guide && guide.steps.length > 0 ? (
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        ) : null}
        {guide?.note ? (
          <p className="text-sm text-muted-foreground">{guide.note}</p>
        ) : null}
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
