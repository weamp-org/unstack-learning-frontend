"use client";

import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { LibraryIcon, ListOrderedIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { HeaderMenu } from "@/components/header-menu";
import { LogoMark } from "@/components/logo-mark";
import { NavSheet, NavSheetLink } from "@/components/nav-sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { fetchCurrentUser } from "@/lib/users";

/**
 * One of the two destinations a signed-out visitor gets on desktop. Kept
 * separate from the drawer's rows: those need 44px of height on a phone,
 * these sit in a header that already has room.
 */
function HeaderNavLink({
  href,
  active,
  children,
}: {
  href: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="inline-flex min-h-11 items-center rounded-md px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:text-foreground"
    >
      {children}
    </Link>
  );
}

export function SiteHeader() {
  const { isSignedIn } = useUser();
  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: fetchCurrentUser,
    enabled: isSignedIn === true,
    retry: false,
  });
  const role = meQuery.data?.role;
  const pathname = usePathname();
  // Teachers and admins live in the review queue; students live in the
  // request flow. One primary CTA per role keeps the header to a single
  // filled word either way.
  const isTeacherLike = role === "TEACHER" || role === "ADMIN";

  // On the landing page the wordmark link would navigate to the page it is
  // already on (a no-op), so scroll to the very top instead. Anywhere else
  // it stays a plain navigation to "/". Smoothness comes from the global
  // `scroll-behavior`, which also respects reduced motion.
  function handleWordmarkClick(event: React.MouseEvent) {
    if (pathname === "/") {
      event.preventDefault();
      // The anchor click left its hash behind; drop it without navigating
      // so a copy of the URL doesn't point mid-page.
      window.history.replaceState(null, "", "/");
      window.scrollTo({ top: 0 });
    }
  }

  return (
    // `sticky` rather than `fixed`: it stays in flow and occupies its own
    // space, so nothing downstream needs padding to clear it. The surface is
    // translucent so content scrolling underneath stays legible without a
    // hard edge.
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      {/* Same width and gutters as PageShell and the footer, so the left
          edges line up. */}
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* `shrink-0` and `whitespace-nowrap` stop the wordmark being squeezed
            onto two lines when the controls beside it need the room. Below
            `sm` it shortens to "Unstack" so a 320px screen still fits the
            primary CTA and the menu button beside it. */}
        <Link
          href="/"
          onClick={handleWordmarkClick}
          className="flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-md font-heading text-base tracking-wide outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-lg"
        >
          {/*
            Decorative: the wordmark text beside it already names the site, so
            the mark carries aria-hidden rather than repeating "Unstack
            Learning" to a screen reader twice. It inherits `currentColor`, so
            it reads in both light and dark mode without an invert filter.
          */}
          <LogoMark className="size-6 shrink-0" />
          <span className="sm:hidden">Unstack</span>
          <span className="hidden sm:inline">Unstack Learning</span>
        </Link>

        {/*
          Signed out only: the two things a visitor comes to find before
          creating an account. Signed in, the same destinations live in the
          menu, which knows the reader's role.
        */}
        <Show when="signed-out">
          <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
            <HeaderNavLink href="/subjects" active={pathname === "/subjects"}>
              Subjects
            </HeaderNavLink>
            <HeaderNavLink href="/#how-it-works">How it works</HeaderNavLink>
          </nav>
        </Show>

        <div className="ml-auto flex items-center gap-2">
          {/*
            Signed out only. A signed-in header carries the primary CTA, the
            disclosure and the avatar — two controls besides the primary — and
            on a phone that is the difference between the wordmark fitting and
            wrapping. Appearance lives in settings once you are signed in.
          */}
          <Show when="signed-out">
            {/* Below `sm` it moves into the drawer, where there is room for
                the label beside it. */}
            <ThemeToggle className="hidden sm:inline-flex" />

            {/*
              Clerk renders its own unstyled button by default, which is what
              let these wrap onto two lines on narrow screens. Passing our
              Button as the child gives them the header's sizing and stops the
              wrap.
            */}
            <SignInButton mode="modal" forceRedirectUrl="/dashboard">
              <Button
                size="sm"
                variant="outline"
                className="hidden sm:inline-flex"
              >
                Sign in
              </Button>
            </SignInButton>

            {/* The one filled control in a signed-out header, so it is the one
                that stays on a phone. Sign in is a tap away in the drawer. */}
            <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
              <Button size="sm">Sign up</Button>
            </SignUpButton>

            <div className="sm:hidden">
              <NavSheet triggerLabel="Menu" title="Menu">
                {({ close }) => (
                  <nav aria-label="Site" className="flex flex-1 flex-col gap-1">
                    <NavSheetLink
                      href="/subjects"
                      active={pathname === "/subjects"}
                      onClick={close}
                    >
                      <LibraryIcon aria-hidden="true" />
                      Subjects
                    </NavSheetLink>
                    <NavSheetLink href="/#how-it-works" onClick={close}>
                      <ListOrderedIcon aria-hidden="true" />
                      How it works
                    </NavSheetLink>

                    <div className="mt-auto flex flex-col gap-2 border-t border-border pt-3">
                      <SignInButton mode="modal" forceRedirectUrl="/dashboard">
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={close}
                        >
                          Sign in
                        </Button>
                      </SignInButton>

                      <div className="flex items-center justify-between gap-2 px-2.5">
                        <span className="text-sm text-muted-foreground">
                          Appearance
                        </span>
                        <ThemeToggle />
                      </div>
                    </div>
                  </nav>
                )}
              </NavSheet>
            </div>
          </Show>

          <Show when="signed-in">
            <Button asChild size="sm">
              {isTeacherLike ? (
                <Link href="/teacher/requests">
                  <span className="hidden sm:inline">Review queue</span>
                  <span className="sm:hidden">Review</span>
                </Link>
              ) : (
                <Link href="/requests/new">
                  <span className="hidden sm:inline">Request help</span>
                  <span className="sm:hidden">Request</span>
                </Link>
              )}
            </Button>

            <HeaderMenu />

            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}
