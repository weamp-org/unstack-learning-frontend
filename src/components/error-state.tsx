import { TriangleAlertIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type ErrorStateProps = {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Usually a "Try again" button. */
  action?: React.ReactNode;
  className?: string;
};

/**
 * What a page shows when a request failed. Says what happened in plain words
 * and hands back the retry, rather than leaving a bare error string.
 */
export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      data-slot="error-state"
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-10 text-center",
        className,
      )}
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlertIcon className="size-5" aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <h2 className="font-heading text-base font-semibold">{title}</h2>
        {description ? (
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
