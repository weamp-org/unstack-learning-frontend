import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { WeampLink } from "@/components/weamp-link";
import { publicPageMetadata } from "@/lib/seo";

const TITLE = "Terms of Service";
const DESCRIPTION =
  "The ground rules for using Unstack Learning's free academic help.";

export const metadata: Metadata = publicPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/terms",
});

const headingClass =
  "font-heading text-xl font-semibold tracking-tight sm:text-2xl";

export default function TermsPage() {
  return (
    <PageShell width="narrow">
      <PageHeader title={TITLE} description="Last updated: October 21, 2026" />

      <article className="space-y-10">
        <p className="leading-relaxed">
          Unstack Learning is a free academic-help initiative operated by{" "}
          <strong>
            <WeampLink className="text-lg leading-none hover:underline" />
          </strong>
          . By using it, you agree to these starting terms. They will grow as
          the product does.
        </p>

        <section className="space-y-3">
          <h2 className={headingClass}>1. What We Offer</h2>
          <p className="leading-relaxed">
            Learners describe what they are stuck on, and volunteer teachers
            review requests and arrange live sessions to work through them. The
            goal is learner understanding and independence, not answers alone.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className={headingClass}>2. Acceptable Use</h2>
          <ul className="list-disc space-y-1.5 pl-6 leading-relaxed marker:text-muted-foreground">
            <li>Use the service for genuine learning, not misconduct.</li>
            <li>Be respectful to teachers, learners, and moderators.</li>
            <li>
              Do not share harmful, abusive, or unlawful content in requests,
              sessions, or feedback.
            </li>
            <li>Do not misuse notifications or session links.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className={headingClass}>3. Sessions</h2>
          <p className="leading-relaxed">
            Sessions are arranged between learners and teachers using a meeting
            link either side provides. Session availability is set by teachers
            and acceptance is at their discretion.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className={headingClass}>4. Accounts and Roles</h2>
          <p className="leading-relaxed">
            New accounts start as students. Teacher and admin roles are granted
            by existing admins. We may suspend accounts that misuse the service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className={headingClass}>5. Contact</h2>
          <p className="leading-relaxed">
            Questions about these terms: <strong>admin@weamp.org</strong>.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
