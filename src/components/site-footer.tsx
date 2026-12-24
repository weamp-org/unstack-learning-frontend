import Link from "next/link";

import { LogoMark } from "@/components/logo-mark";
import { SITE_NAME, SITE_TAGLINE, WEAMP_URL } from "@/lib/site";

/**
 * The in-app page, which links to each repo's own contributor graph. A link
 * straight to the frontend's graph would omit anyone who only contributed to
 * the backend.
 */
const CONTRIBUTORS_PATH = "/contributors";

const EXPLORE_LINKS = [
  { href: "/subjects", label: "Subjects" },
  { href: "/#how-it-works", label: "How it works" },
  { href: CONTRIBUTORS_PATH, label: "Contributors" },
];

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

const linkClass =
  "text-sm text-muted-foreground transition-colors hover:text-foreground";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      {/* Same width and gutters as the header and PageShell, so the left
          edges line up. */}
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-heading text-lg tracking-wide hover:underline"
            >
              {/* Decorative: the name beside it already says what this is. */}
              <LogoMark className="size-6 shrink-0" />
              {SITE_NAME}
            </Link>

            <p className="mt-2 text-sm text-muted-foreground">{SITE_TAGLINE}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-12">
            <nav aria-label="Explore">
              <h2 className="text-sm font-medium text-foreground">Explore</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {EXPLORE_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={linkClass}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Legal">
              <h2 className="text-sm font-medium text-foreground">Legal</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {LEGAL_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={linkClass}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {SITE_NAME}
          </p>

          <p>
            Built by{" "}
            <a
              href={WEAMP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-weamp text-base font-normal hover:text-foreground"
            >
              WeAMP
              {/* The only link that leaves the site, so the only one to say so. */}
              <span className="sr-only"> (opens in new tab)</span>
            </a>{" "}
            and{" "}
            <Link href={CONTRIBUTORS_PATH} className="hover:text-foreground">
              open-source contributors
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
