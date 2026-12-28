import { ClockIcon, GiftIcon, UsersIcon, VideoIcon } from "lucide-react";
import { GetUnstuckButton } from "@/components/get-unstuck-button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const FACTS = [
  {
    Icon: GiftIcon,
    label: "Free",
    description: "Always free for learners.",
  },
  {
    Icon: UsersIcon,
    label: "One-on-one",
    description: "Your teacher's full attention.",
  },
  {
    Icon: VideoIcon,
    label: "Online",
    description: "Meet over a link, from anywhere.",
  },
  {
    Icon: ClockIcon,
    label: "Request anytime",
    description: "Send a request whenever. Teachers respond in their hours.",
  },
] as const;

export function ClosingCtaSection() {
  return (
    <section aria-labelledby="ready-heading" className="border-t">
      <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {/* A brand-tinted panel closes the page: the facts sit on it as tiles
            and the last action stays the one filled control on the page. */}
        <div className="rounded-3xl bg-primary/5 px-4 py-10 ring-1 ring-primary/15 sm:px-8 sm:py-14 dark:bg-primary/10">
          <h2
            id="ready-heading"
            className="mx-auto max-w-xl text-center font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-4xl"
          >
            Ready to get unstuck?
          </h2>

          {/* Two columns on phones: four stacked tiles made the finish taller
              than the section above it. */}
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {FACTS.map(({ Icon, label, description }) => (
              <li key={label}>
                <Card className="h-full">
                  <CardHeader className="gap-2">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 sm:size-10">
                      <Icon
                        aria-hidden="true"
                        className="size-4 text-primary sm:size-5"
                      />
                    </span>
                    <CardTitle className="font-heading text-base font-semibold">
                      {label}
                    </CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex justify-center">
            <GetUnstuckButton />
          </div>
        </div>
      </div>
    </section>
  );
}
