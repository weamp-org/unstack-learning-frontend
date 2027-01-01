"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CircleAlertIcon,
  CircleHelpIcon,
  ClipboardListIcon,
  ClockIcon,
  GraduationCapIcon,
  HandHelpingIcon,
  InboxIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { InstallDashboardCard } from "@/components/install-dashboard-card";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { RequestStatusBadge } from "@/components/requests/status-badge";
import { RequireRoles } from "@/components/require-roles";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchAdminStats } from "@/lib/admin-stats";
import { listMyAvailability } from "@/lib/availability";
import { formatDate, formatRelativeDateTime } from "@/lib/datetime";
import {
  type HelpRequest,
  listMyHelpRequests,
  listRequestQueue,
} from "@/lib/requests";
import { getMyTeachingSubjects } from "@/lib/subjects";
import { fetchCurrentUser, type UserRole } from "@/lib/users";

/** One line under the greeting, so each role knows what this page is for. */
const ROLE_DESCRIPTION: Record<UserRole, string> = {
  STUDENT:
    "Your next session, what's still waiting on a teacher, and what you've asked recently.",
  TEACHER:
    "Requests waiting in your queue, your next session, and the subjects you teach.",
  ADMIN:
    "How many learners are waiting right now, and the shortcuts into the full admin views.",
};

/**
 * The signed-in home.
 *
 * Deliberately a triage hub rather than a stats wall: each role gets the one
 * thing that needs attention now, and links out to the full pages for
 * everything else. `/requests/me`, `/teacher/requests` and `/admin/overview`
 * remain the complete views; this page must not grow into a second copy of
 * them.
 */
export default function DashboardPage() {
  return (
    <RequireRoles roles={["STUDENT", "TEACHER", "ADMIN"]}>
      <Dashboard />
    </RequireRoles>
  );
}

function Dashboard() {
  // Same ["me"] key the header uses, so this shares the cache.
  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: fetchCurrentUser,
    retry: false,
  });

  const me = meQuery.data;
  const firstName = me?.name?.trim().split(/\s+/)[0];

  return (
    <PageShell>
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back${firstName ? `, ${firstName}` : ""}.`}
        description={me ? ROLE_DESCRIPTION[me.role] : undefined}
      />

      {/* iOS only, uninstalled and not dismissed; renders nothing elsewhere. */}
      <InstallDashboardCard />

      {meQuery.isPending ? (
        <LoadingState label="Loading your dashboard…" />
      ) : meQuery.isError ? (
        <ErrorState
          description="Couldn't load your account."
          action={
            <Button variant="outline" onClick={() => meQuery.refetch()}>
              Try again
            </Button>
          }
        />
      ) : (
        <>
          {me?.role === "STUDENT" ? <StudentHome /> : null}
          {me?.role === "TEACHER" ? <TeacherHome teacherId={me.id} /> : null}
          {me?.role === "ADMIN" ? <AdminHome /> : null}
        </>
      )}
    </PageShell>
  );
}

function StudentHome() {
  const requestsQuery = useQuery({
    queryKey: ["requests", "mine"],
    queryFn: listMyHelpRequests,
    retry: false,
  });

  if (requestsQuery.isPending)
    return <LoadingState label="Loading your requests…" />;
  if (requestsQuery.isError) {
    return (
      <ErrorState
        description="Couldn't load your requests."
        action={
          <Button variant="outline" onClick={() => requestsQuery.refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  const requests = requestsQuery.data;
  const open = requests.filter((item) => item.status === "OPEN");
  // Prefer a session we can actually join, then any accepted request.
  const nextSession =
    requests.find(
      (item) => item.status === "ACCEPTED" && item.session?.sessionUrl,
    ) ?? requests.find((item) => item.status === "ACCEPTED");

  const recent = [...requests]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  return (
    <>
      {nextSession ? (
        <NextSessionCard request={nextSession} />
      ) : open.length > 0 ? (
        <WaitingOnTeacherCard requests={open} />
      ) : (
        <EmptyState
          icon={CircleHelpIcon}
          title="Nothing in progress"
          description="When something isn't clicking, ask. A teacher will review it and meet you live to work through it."
          action={
            <Button asChild>
              <Link href="/requests/new">Get unstuck</Link>
            </Button>
          }
        />
      )}

      {recent.length > 0 ? (
        <Section
          title="Your requests"
          actions={
            <Link
              href="/requests/me"
              className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
              <ArrowRightIcon aria-hidden="true" className="size-3.5" />
            </Link>
          }
        >
          <ul className="flex flex-col gap-3">
            {recent.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/requests/${item.id}`}
                  className="block rounded-xl outline-none transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Card className="h-full transition-colors hover:bg-muted/40">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="min-w-0 break-words">
                          {item.topic}
                        </CardTitle>
                        <span className="shrink-0">
                          <RequestStatusBadge status={item.status} />
                        </span>
                      </div>
                      <CardDescription>
                        {item.subject.name} · {formatDate(item.createdAt)}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}

function WaitingOnTeacherCard({ requests }: { requests: HelpRequest[] }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <IconBadge Icon={HandHelpingIcon} />
          <div className="min-w-0 space-y-1">
            <CardTitle>Waiting on a teacher</CardTitle>
            <CardDescription>
              {requests.length === 1
                ? "Your request is open and teachers have been notified."
                : `${requests.length} requests are open and teachers have been notified.`}{" "}
              It stays open until a teacher accepts it or you close it.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2">
          {requests.slice(0, 2).map((item) => (
            <li key={item.id}>
              <Link
                href={`/requests/${item.id}`}
                className="group flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm outline-none transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="min-w-0 break-words font-medium">
                  {item.topic}
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    · {item.subject.name}
                  </span>
                </span>
                <ArrowRightIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function TeacherHome({ teacherId }: { teacherId: string }) {
  const queueQuery = useQuery({
    queryKey: ["requests", "queue"],
    queryFn: listRequestQueue,
    retry: false,
  });
  const mineQuery = useQuery({
    queryKey: ["requests", "mine"],
    queryFn: listMyHelpRequests,
    retry: false,
  });
  const subjectsQuery = useQuery({
    queryKey: ["teaching", "mine"],
    queryFn: getMyTeachingSubjects,
    retry: false,
  });
  const availabilityQuery = useQuery({
    queryKey: ["availability", "mine"],
    queryFn: listMyAvailability,
    retry: false,
  });

  const loading =
    queueQuery.isPending ||
    subjectsQuery.isPending ||
    availabilityQuery.isPending;

  if (loading) return <LoadingState label="Loading your dashboard…" />;

  const queue = queueQuery.data ?? [];
  const subjects = subjectsQuery.data ?? [];
  const availability = availabilityQuery.data ?? [];
  const upcoming =
    (mineQuery.data ?? []).find(
      (item) => item.status === "ACCEPTED" && item.teacherId === teacherId,
    ) ?? null;

  return (
    <>
      {/*
        The most important thing on a teacher's first visit. Notifications are
        filtered by subject server-side, so a teacher with no subjects selected
        gets no requests at all and no explanation of why.
      */}
      {subjects.length === 0 ? (
        <Card className="border border-primary/30">
          <CardHeader>
            <div className="flex items-start gap-3">
              <IconBadge Icon={CircleAlertIcon} />
              <div className="min-w-0 space-y-1">
                <CardTitle>Pick your subjects first</CardTitle>
                <CardDescription>
                  Requests are only sent to teachers who teach that subject.
                  Until you choose yours, nothing will reach you.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full sm:w-auto">
              <Link href="/teacher/subjects">Choose subjects</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <section
        aria-label="Your teaching at a glance"
        className="grid gap-4 sm:grid-cols-2"
      >
        <StatCard
          Icon={ClipboardListIcon}
          label="In your queue"
          value={queue.length}
          hint="Open requests in your subjects"
          href="/teacher/requests"
          action="Review queue"
        />
        <StatCard
          Icon={CalendarCheckIcon}
          label="Your next session"
          value={upcoming ? 1 : 0}
          hint={
            upcoming
              ? `${upcoming.topic} · ${upcoming.subject.name}`
              : "Nothing scheduled right now"
          }
          href={upcoming ? `/requests/${upcoming.id}` : "/teacher/requests"}
          action={upcoming ? "Open session" : "Find a request"}
        />
      </section>

      {upcoming ? <NextSessionCard request={upcoming} /> : null}

      {subjects.length > 0 && availability.length === 0 ? (
        <Card>
          <CardHeader>
            <div className="flex items-start gap-3">
              <IconBadge Icon={ClockIcon} />
              <div className="min-w-0 space-y-1">
                <CardTitle>Set when you&apos;re available</CardTitle>
                <CardDescription>
                  Availability decides who gets notified first. Without windows,
                  you&apos;re notified for every request in your subjects.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild className="w-full sm:w-auto">
              <Link href="/teacher/availability">Add availability</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}

function AdminHome() {
  const statsQuery = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: fetchAdminStats,
    retry: false,
  });

  if (statsQuery.isPending)
    return <LoadingState label="Loading stats…" rows={4} />;
  if (statsQuery.isError) {
    return (
      <ErrorState
        description="Couldn't load stats."
        action={
          <Button variant="outline" onClick={() => statsQuery.refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  const { overview, responsiveness } = statsQuery.data;

  return (
    <>
      <section
        aria-label="Platform totals"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          Icon={InboxIcon}
          label="Open requests"
          value={overview.open}
          hint="Waiting for a teacher"
          href="/teacher/requests"
          action="Review queue"
        />
        <StatCard
          Icon={CircleAlertIcon}
          label="Over 45 minutes"
          value={responsiveness.staleOver45m}
          hint="Open and getting old"
          href="/admin/overview"
          action="See overview"
        />
        <StatCard
          Icon={GraduationCapIcon}
          label="Learners helped"
          value={overview.learnersHelped}
          hint="Accepted at least once"
          href="/admin/users"
          action="Manage users"
        />
        <StatCard
          Icon={UsersIcon}
          label="Sessions arranged"
          value={overview.sessionsArranged}
          hint="With a meeting link or time"
          href="/admin/overview"
          action="See overview"
        />
      </section>

      <Section title="Admin tools">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/admin/overview">Full overview</Link>
          </Button>
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/admin/subjects">Manage subjects</Link>
          </Button>
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/admin/users">Manage users</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}

function NextSessionCard({ request }: { request: HelpRequest }) {
  const session = request.session;

  return (
    <Card className="border border-primary/30">
      <CardHeader>
        <div className="flex items-start gap-3">
          <IconBadge Icon={CalendarCheckIcon} />
          <div className="min-w-0 space-y-1">
            <CardDescription className="text-xs font-medium tracking-wide uppercase">
              Your next session
            </CardDescription>
            <CardTitle className="break-words">{request.topic}</CardTitle>
            <CardDescription>
              {request.subject.name}
              {request.teacher?.name ? ` with ${request.teacher.name}` : ""}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {session?.scheduledAt ? (
          <p className="text-sm font-medium">
            {formatRelativeDateTime(session.scheduledAt)}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Your teacher hasn&apos;t added a time yet. You&apos;ll be notified
            when they do.
          </p>
        )}
        <div className="flex flex-col gap-2 sm:shrink-0 sm:flex-row">
          {session?.sessionUrl ? (
            <Button asChild className="w-full sm:w-auto">
              <a
                href={session.sessionUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Join session
              </a>
            </Button>
          ) : null}
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link href={`/requests/${request.id}`}>View request</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StatCard({
  Icon,
  label,
  value,
  hint,
  href,
  action,
}: {
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: number;
  hint: string;
  href: string;
  action: string;
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <IconBadge Icon={Icon} />
        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
        <p className="font-heading text-3xl font-semibold tracking-tight tabular-nums">
          {value}
        </p>
        <CardDescription>{hint}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          {action}
          <ArrowRightIcon aria-hidden="true" className="size-3.5" />
        </Link>
      </CardContent>
    </Card>
  );
}

/** The one icon treatment on this page, so the cards read as a set. */
function IconBadge({
  Icon,
}: {
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
      <Icon aria-hidden className="size-4 text-primary" />
    </span>
  );
}
