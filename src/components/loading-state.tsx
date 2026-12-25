import { Skeleton } from "@/components/skeleton";
import { cn } from "@/lib/utils";

type LoadingStateProps = {
  /** Announced to screen readers; the skeletons themselves are hidden. */
  label?: string;
  /** Number of content blocks under the heading placeholder. */
  rows?: number;
  className?: string;
};

/**
 * The default in-page loading state: a heading placeholder plus a few content
 * blocks, close enough to the page's real shape that nothing shifts when the
 * data lands.
 */
export function LoadingState({
  label = "Loading…",
  rows = 3,
  className,
}: LoadingStateProps) {
  return (
    <div
      data-slot="loading-state"
      role="status"
      aria-live="polite"
      className={cn("space-y-3", className)}
    >
      <span className="sr-only">{label}</span>
      <Skeleton className="h-5 w-1/3" />
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton
          // biome-ignore lint/suspicious/noArrayIndexKey: placeholders are interchangeable
          key={index}
          className="h-16 w-full"
        />
      ))}
    </div>
  );
}
