import { WEAMP_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The WeAMP wordmark, linked to the parent project. It is the only link that
 * leaves the site, so it opens in a new tab and says so for screen readers.
 */
export function WeampLink({ className }: { className?: string }) {
  return (
    <a
      href={WEAMP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("font-weamp font-normal", className)}
    >
      WeAMP
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  );
}
