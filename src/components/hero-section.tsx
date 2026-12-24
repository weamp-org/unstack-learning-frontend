import Image from "next/image";
import Link from "next/link";

import { GetUnstuckButton } from "@/components/get-unstuck-button";
import { Button } from "@/components/ui/button";
import { SITE_TAGLINE } from "@/lib/site";

export function HeroSection() {
  return (
    // Same width and gutters as the header, footer and PageShell, so the left
    // edge lines up. The two-column split waits for `lg`: at tablet width the
    // headline needs the full measure to break cleanly.
    <section className="mx-auto grid w-full max-w-5xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:px-8">
      <div className="flex flex-col items-start gap-6">
        <p className="flex items-center gap-2.5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          <span
            aria-hidden="true"
            className="h-0.5 w-5 rounded-full bg-primary/60"
          />
          {SITE_TAGLINE}
        </p>

        <h1 className="font-heading text-3xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          Get{" "}
          <span className="text-primary underline decoration-primary/40 decoration-2 underline-offset-[6px]">
            free
          </span>
          , <span className="whitespace-nowrap">one-on-one</span> academic help
          from a real teacher.
        </h1>

        <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
          Pick a subject, tell us where you&apos;re stuck, and a teacher will
          review your request and meet you live to work through it. You will
          leave understanding it, not just answering it.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <GetUnstuckButton />
          <Button asChild size="lg" variant="outline">
            <Link href="#how-it-works">How it works</Link>
          </Button>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none">
        {/* The illustration is transparent, so a tinted panel behind it reads as
            part of the drawing rather than a box around it. It bleeds past the
            image box so the drawing's own margins clear the panel edge. */}
        <div
          aria-hidden="true"
          className="absolute -inset-x-2 -inset-y-3 rounded-3xl bg-primary/5 ring-1 ring-primary/15 dark:bg-primary/10"
        />
        <Image
          src="/hero-from-confusion-to-clarity.png"
          alt="Illustration of a learner going from confusion to clarity with books and a laptop"
          width={1536}
          height={1024}
          priority
          sizes="(max-width: 639px) min(100vw, 24rem), (max-width: 1023px) 28rem, 26rem"
          className="relative h-auto w-full"
        />
      </div>
    </section>
  );
}
