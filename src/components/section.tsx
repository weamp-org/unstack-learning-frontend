import { cn } from "@/lib/utils";

type SectionProps = {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

/**
 * A titled block inside a page. Keeps the gap between a heading and its
 * content the same everywhere, so pages read as a rhythm rather than a pile
 * of cards.
 */
export function Section({
  title,
  description,
  actions,
  children,
  className,
}: SectionProps) {
  return (
    <section data-slot="section" className={cn("space-y-4", className)}>
      {title || description || actions ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-1">
            {title ? (
              <h2 className="font-heading text-lg font-semibold tracking-tight">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="max-w-prose text-sm text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>

          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}

      {children}
    </section>
  );
}
