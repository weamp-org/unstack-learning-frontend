import { ExternalLinkIcon, FolderGit2Icon } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SITE_NAME } from "@/lib/site";

/**
 * `noindex`, deliberately, and it stays in the footer.
 *
 * This page is about *repository commit history* — two outbound links to
 * GitHub contributor graphs — under a title that reads "Contributors |
 * Unstack Learning". Being linked from everywhere is a reason to be
 * *correct* about what it claims to be, and the honest claim here is "this
 * is a repository page".
 */
export const metadata: Metadata = {
  title: "Contributors",
  description: "The people who have built Unstack Learning.",
  robots: { index: false, follow: true },
};

/**
 * Unstack Learning spans two independently versioned repos, so neither one's
 * own contributor graph is the whole story — someone who only touched the
 * backend would be invisible in the frontend's graph.
 *
 * GitHub owns that data and paginates it correctly, so these point at its
 * pages rather than reproducing the list.
 */
const REPOS = [
  {
    name: "Frontend",
    slug: "unstack-learning-frontend",
    description: "Next.js app: help requests, teacher queues, and sessions.",
  },
  {
    name: "Backend",
    slug: "unstack-learning-backend",
    description: "NestJS API, Prisma, and PostgreSQL.",
  },
] as const;

export default function ContributorsPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Open source"
        title="Contributors"
        description={
          <>
            {SITE_NAME} is built in the open, across two repositories. Everyone
            who has committed to either one is listed by GitHub.
          </>
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2">
        {REPOS.map((repo) => (
          <li key={repo.slug} className="min-w-0">
            <a
              href={`https://github.com/weamp-org/${repo.slug}/graphs/contributors`}
              target="_blank"
              rel="noopener noreferrer"
              className="group block h-full rounded-xl outline-none transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full transition-colors group-hover:border-primary/40">
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FolderGit2Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <CardTitle className="flex items-center gap-1.5 break-words">
                        <span className="min-w-0">
                          {repo.name} contributors
                          <span className="sr-only"> (opens in new tab)</span>
                        </span>
                        <ExternalLinkIcon
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </CardTitle>
                      <CardDescription className="break-words">
                        {repo.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </a>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
