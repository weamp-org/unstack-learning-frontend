"use client";

import { MenuIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { Dialog as DialogPrimitive } from "radix-ui";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type NavSheetProps = {
  /** Accessible name of the trigger button. */
  triggerLabel: string;
  /** Announced as the sheet's title when it opens. */
  title: string;
  /** Draws the unread dot on the trigger. */
  unread?: number;
  className?: string;
  /**
   * `close` lets every destination dismiss the drawer on selection, which a
   * route change alone does not do.
   */
  children: (controls: { close: () => void }) => React.ReactNode;
};

/**
 * The phone navigation drawer: a full-height panel sliding in from the right.
 *
 * It is a Radix Dialog, so focus is trapped inside while it is open, Escape
 * and a tap on the overlay close it, and the page behind it stops scrolling.
 * It deliberately does not reuse `DialogContent`: that primitive carries
 * `data-slot="dialog-content"`, which the mobile bottom-sheet rules in
 * globals.css would turn this drawer into.
 */
export function NavSheet({
  triggerLabel,
  title,
  unread = 0,
  className,
  children,
}: NavSheetProps) {
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback(() => setOpen(false), []);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={triggerLabel}
          className={cn("relative", className)}
        >
          <MenuIcon aria-hidden="true" />
          {unread > 0 ? (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary"
            />
          ) : null}
        </Button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot="nav-sheet-overlay"
          className="fixed inset-0 z-50 bg-black/20 duration-200 supports-backdrop-filter:backdrop-blur-xs data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        />

        <DialogPrimitive.Content
          data-slot="nav-sheet-content"
          // The destinations and their section labels are the content, so the
          // drawer carries no description of its own.
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex h-dvh w-[min(85vw,20rem)] flex-col gap-4 overflow-y-auto overscroll-contain border-l border-border bg-popover pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-4 text-popover-foreground shadow-lg outline-none duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-right data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-right"
        >
          <div className="flex items-center justify-between gap-2">
            <DialogTitle>{title}</DialogTitle>

            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close menu">
                <XIcon aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
          </div>

          {children({ close })}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Shared by links and action buttons so the drawer's rows stay uniform. */
const rowClass =
  "flex min-h-11 items-center gap-2.5 rounded-md px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

type NavSheetLinkProps = React.ComponentProps<typeof Link> & {
  /** Marks the current route for assistive tech and paints the active row. */
  active?: boolean;
};

/**
 * One destination in the drawer. `min-h-11` keeps the row at the 44px touch
 * target the header's own controls get on coarse pointers, which the compact
 * primitives do not reach on their own.
 */
export function NavSheetLink({
  active,
  className,
  ...props
}: NavSheetLinkProps) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        rowClass,
        "aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** An in-drawer action that does not navigate, styled like a nav row. */
export function NavSheetButton({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button type="button" className={cn(rowClass, className)} {...props} />
  );
}
