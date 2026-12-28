"use client";

import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { ShieldAlertIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { fetchCurrentUser, type UserRole } from "@/lib/users";

const ROLE_LABELS: Record<UserRole, string> = {
  STUDENT: "students",
  TEACHER: "teachers",
  ADMIN: "admins",
};

export function RequireRoles({
  roles,
  children,
}: {
  roles: UserRole[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: fetchCurrentUser,
    retry: false,
  });

  if (meQuery.isPending) {
    return (
      <PageShell width="narrow" className="justify-center">
        <LoadingState label="Loading…" />
      </PageShell>
    );
  }

  const isSignedOut =
    meQuery.isError &&
    isAxiosError(meQuery.error) &&
    meQuery.error.response?.status === 401;

  const allowed =
    meQuery.data !== undefined && roles.includes(meQuery.data.role);

  if (!allowed) {
    const who = roles.map((role) => ROLE_LABELS[role]).join(" or ");
    return (
      <PageShell width="narrow" className="justify-center">
        <EmptyState
          icon={ShieldAlertIcon}
          title={isSignedOut ? "Sign in required" : "Restricted"}
          description={
            isSignedOut
              ? "Sign in to continue."
              : `This page is only for ${who}.`
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {isSignedOut ? (
                <>
                  <SignInButton mode="modal" forceRedirectUrl={pathname}>
                    <Button>Sign in</Button>
                  </SignInButton>
                  <SignUpButton mode="modal" forceRedirectUrl={pathname}>
                    <Button variant="outline">Sign up</Button>
                  </SignUpButton>
                </>
              ) : null}
              <Button asChild variant={isSignedOut ? "ghost" : "default"}>
                <Link href="/">Go home</Link>
              </Button>
              {meQuery.isError && !isSignedOut ? (
                <Button variant="outline" onClick={() => meQuery.refetch()}>
                  Try again
                </Button>
              ) : null}
            </div>
          }
        />
      </PageShell>
    );
  }

  return <>{children}</>;
}
