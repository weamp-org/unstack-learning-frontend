import { InfoIcon } from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const STEPS = [
  {
    number: "01",
    title: "Tell us where you're stuck.",
    description:
      "Pick a subject, add a topic, describe the problem and what you've tried, and attach anything that helps explain it.",
  },
  {
    number: "02",
    title: "A teacher picks it up.",
    description:
      "Teachers who are available are notified first. One accepts and proposes a meeting link and time. You hear about every update.",
  },
  {
    number: "03",
    title: "Work through it live.",
    description:
      "Meet your teacher live and work through it together. Ask questions until it clicks, so you can continue on your own. Afterwards, a quick rating helps teachers improve.",
  },
] as const;

export function HowItWorksSection() {
  return (
    // The header is 64px tall and sticky, so the jump link needs to clear it.
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20"
    >
      <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <p className="flex items-center gap-2.5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          <span
            aria-hidden="true"
            className="h-0.5 w-5 rounded-full bg-primary/60"
          />
          How it works
        </p>
        <h2
          id="how-it-works-heading"
          className="mt-3 font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-4xl"
        >
          Get help in three steps.
        </h2>

        <ol className="mt-10 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {STEPS.map((step, index) => (
            <li key={step.number} className="flex flex-col">
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-semibold text-primary ring-1 ring-primary/20"
                >
                  {step.number}
                </span>
                {/* Desktop-only rhythm: each marker hands off to the next. It
                    stops at the column edge, so the gap reads as a pause
                    rather than a broken line. */}
                {index < STEPS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="hidden flex-1 border-t border-dashed border-border lg:block"
                  />
                ) : null}
              </div>

              <Card className="mt-4 flex-1">
                <CardHeader className="gap-2">
                  <CardTitle className="font-heading text-lg font-semibold">
                    {step.title}
                  </CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ol>

        <p className="mt-8 flex items-start gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground sm:px-5">
          <InfoIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          <span>
            If nobody&apos;s free right away, your request stays open and
            reaches more teachers. You can edit it while it&apos;s open or close
            it anytime.
          </span>
        </p>
      </div>
    </section>
  );
}
