import { LibraryIcon } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Marquee } from "@/components/ui/marquee";
import type { Subject } from "@/lib/subjects";

/**
 * The most subjects the strip ever shows. The catalogue is small and curated
 * (6 at launch), so the full list is fetched and the cap applied here rather
 * than in the API — a backend `take` param only earns its keep if the list
 * ever grows past what fits comfortably in one cached response.
 */
const MAX_VISIBLE_SUBJECTS = 8;

async function getLandingSubjects(): Promise<Subject[] | null> {
  const baseURL =
    process.env.NEXT_PUBLIC_BACKEND_BASE_URL ?? "http://localhost:3000/api/v1";
  try {
    // Bound the render-time fetch so a cold or unreachable backend cannot
    // stall `next build` / ISR for the full platform timeout.
    const response = await fetch(`${baseURL}/subjects`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    return (await response.json()) as Subject[];
  } catch {
    // Backend unreachable or slow: hide the section rather than break the
    // landing page. Wait for a real request so the missing strip isn't baked
    // into the prerendered home page while the backend is down.
    await connection();
    return null;
  }
}

export async function SupportedSubjectsSection() {
  const subjects = await getLandingSubjects();
  if (subjects === null || subjects.length === 0) return null;

  const visible = subjects.slice(0, MAX_VISIBLE_SUBJECTS);
  const subjectLabel = subjects.length === 1 ? "subject" : "subjects";

  return (
    <section
      aria-labelledby="supported-subjects-heading"
      className="border-y bg-muted/50"
    >
      <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2.5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
              <span
                aria-hidden="true"
                className="h-0.5 w-5 rounded-full bg-primary/60"
              />
              Supported subjects
            </p>
            <h2
              id="supported-subjects-heading"
              className="mt-3 font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-4xl"
            >
              Help in the subjects you&apos;re taking.
            </h2>
            <p className="mt-3 max-w-xl text-muted-foreground">
              If it&apos;s listed here, a teacher can meet you on it. Pick one
              and request help.
            </p>
          </div>

          {/* Always offered, not only when the strip truncates: the cards are
              previews, so the full list needs a way in either way. */}
          <Button
            asChild
            variant="outline"
            className="shrink-0 self-start sm:self-end"
          >
            <Link href="/subjects">
              <LibraryIcon aria-hidden="true" />
              Browse all {subjects.length} {subjectLabel}
            </Link>
          </Button>
        </div>

        {/* Negative margins take the strip back out to the band edges, so the
            fade masks the viewport rather than the content column. */}
        <Marquee
          pauseOnHover
          className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        >
          {visible.map((subject) => (
            <Card key={subject.id} className="w-64 shrink-0">
              <CardHeader className="gap-1.5">
                <CardTitle className="font-heading text-base font-semibold">
                  {subject.name}
                </CardTitle>
                {subject.description ? (
                  <CardDescription className="line-clamp-2">
                    {subject.description}
                  </CardDescription>
                ) : null}
              </CardHeader>
            </Card>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
