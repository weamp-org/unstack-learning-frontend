import { cn } from "@/lib/utils";

const widthClass = {
  /** Reading width: forms, detail pages, legal copy. */
  narrow: "max-w-2xl",
  /** App width: matches the header and footer. */
  default: "max-w-5xl",
  /** Data-dense pages: admin tables and dashboards. */
  wide: "max-w-7xl",
} as const;

type PageShellProps = React.ComponentProps<"div"> & {
  width?: keyof typeof widthClass;
};

/**
 * The page wrapper every app page should use.
 *
 * Replaces the fixed `max-w-2xl p-8` shells the pages grew with: those gave
 * phones a 32px gutter on both sides and no vertical rhythm. This one steps
 * the gutter and the section gap with the viewport and keeps every page's
 * left edge lined up with the header's.
 */
export function PageShell({
  width = "default",
  className,
  ...props
}: PageShellProps) {
  return (
    <div
      data-slot="page-shell"
      className={cn(
        "mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8",
        widthClass[width],
        className,
      )}
      {...props}
    />
  );
}
