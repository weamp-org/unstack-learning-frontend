import { cn } from "@/lib/utils";

/**
 * A pulsing placeholder block. Use it where a "Loading…" line would be, so
 * the page keeps its shape while data arrives instead of jumping.
 */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}
