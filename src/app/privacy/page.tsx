import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { WeampLink } from "@/components/weamp-link";
import { publicPageMetadata } from "@/lib/seo";

const TITLE = "Privacy Policy";
const DESCRIPTION =
  "What information Unstack Learning collects, how it is used, and the choices available to you.";

export const metadata: Metadata = publicPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/privacy",
});

const headingClass =
  "font-heading text-xl font-semibold tracking-tight sm:text-2xl";

export default function PrivacyPage() {
  return (
    <PageShell width="narrow">
      <PageHeader title={TITLE} description="Last updated: December 25, 2026" />

      <article className="space-y-10">
        <div className="space-y-3">
          <p className="leading-relaxed">
            Unstack Learning is a free academic-help initiative operated by{" "}
            <strong>
              <WeampLink className="text-lg leading-none hover:underline" />
            </strong>{" "}
            that connects learners with teachers for live help sessions.
          </p>
          <p className="leading-relaxed">
            This is a starting policy covering what we collect today. It will
            grow as the product does.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className={headingClass}>1. Information We Collect</h2>

          <div className="space-y-2">
            <h3 className="font-heading font-semibold tracking-tight">
              Account information
            </h3>
            <p className="leading-relaxed">
              Authentication is handled by <strong>Clerk</strong>. Depending on
              your account, Clerk may process your name, email address, profile
              image, and authentication and session information.
            </p>
            <p className="leading-relaxed">
              Unstack Learning keeps a local user record with your name, email
              address, role (student, teacher, or admin), optional school, and
              account dates.
            </p>
            <p className="leading-relaxed">
              You can optionally add your school to your learner details. It is
              visible only to the teacher assigned to your request and to
              admins; it is never shown publicly.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-heading font-semibold tracking-tight">
              Help requests and sessions
            </h3>
            <p className="leading-relaxed">
              When you request help, we store the subject, topic, details, and
              any links you add, plus the session arrangement (meeting link and
              time), acceptance and closure records, and any feedback you leave.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-heading font-semibold tracking-tight">
              Photos, voice notes, and messages
            </h3>
            <p className="leading-relaxed">
              Photos and voice notes you attach to a request are stored in a
              private Cloudflare R2 bucket. They are served through short-lived
              links and are visible only to the teacher assigned to the request
              and to admins; they are not public.
            </p>
            <p className="leading-relaxed">
              Each request can include a private message thread between the
              learner, the assigned teacher, and admins. Messages are stored
              with the request so both sides can follow up.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-heading font-semibold tracking-tight">
              Notifications
            </h3>
            <p className="leading-relaxed">
              If you turn on push notifications, we store your device&apos;s
              push subscription so we can notify you about new requests,
              acceptances, session updates, and feedback.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className={headingClass}>2. How We Use Information</h2>
          <p className="leading-relaxed">We use information to:</p>
          <ul className="list-disc space-y-1.5 pl-6 leading-relaxed marker:text-muted-foreground">
            <li>Provide and operate Unstack Learning</li>
            <li>Authenticate users and maintain sessions</li>
            <li>Route help requests to suitable teachers</li>
            <li>Arrange and run live help sessions</li>
            <li>Send request, session, and feedback notifications</li>
            <li>Moderate content and keep the service safe</li>
          </ul>
          <p className="leading-relaxed">
            We do not sell your personal information.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className={headingClass}>3. Service Providers</h2>
          <p className="leading-relaxed">
            We rely on third-party providers for authentication (Clerk), hosting
            and infrastructure (Vercel for the frontend, Render for the API,
            Neon for the database), and media storage (Cloudflare R2). They
            process information as needed to provide their services.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className={headingClass}>4. Contact</h2>
          <p className="leading-relaxed">
            For privacy questions or requests concerning your information,
            contact <strong>admin@weamp.org</strong>.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
