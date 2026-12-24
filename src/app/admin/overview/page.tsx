"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect } from "react";

import { AdminOnly } from "@/components/admin-only";
import { BackLink } from "@/components/back-link";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import {
  adminStatsErrorMessage,
  fetchAdminStats,
  formatDuration,
  formatWaitMinutes,
} from "@/lib/admin-stats";
import { formatDate } from "@/lib/datetime";
import { listSubjectWishes } from "@/lib/subjects";
import { errorToast } from "@/lib/toast";

export default function AdminOverviewPage() {
  return (
    <AdminOnly>
      <Overview />
    </AdminOnly>
  );
}

function Overview() {
  const statsQuery = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: fetchAdminStats,
    retry: false,
  });

  // Shares its cache key with the Subjects page, so adding a subject there
  // drops it off this list too.
  const wishesQuery = useQuery({
    queryKey: ["subject-wishes"],
    queryFn: listSubjectWishes,
    retry: false,
  });

  const errorMessage = statsQuery.isError
    ? adminStatsErrorMessage(statsQuery.error, "Couldn't load stats.")
    : null;

  // The page already shows this inline; the toast is a nudge, so fire it from
  // an effect (not during render) and let the shared id collapse repeats.
  useEffect(() => {
    if (errorMessage !== null) errorToast(errorMessage);
  }, [errorMessage]);

  if (statsQuery.isPending) {
    return (
      <PageShell>
        <BackLink href="/dashboard">Back to dashboard</BackLink>
        <PageHeader eyebrow="Admin" title="Overview" />
        <LoadingState label="Loading stats…" rows={4} />
      </PageShell>
    );
  }

  if (statsQuery.isError) {
    return (
      <PageShell>
        <BackLink href="/dashboard">Back to dashboard</BackLink>
        <PageHeader eyebrow="Admin" title="Overview" />
        <ErrorState
          title="Couldn't load stats"
          description={errorMessage}
          action={
            <Button variant="outline" onClick={() => statsQuery.refetch()}>
              Try again
            </Button>
          }
        />
      </PageShell>
    );
  }

  const { overview, responsiveness, bySubject, byTeacher, feedback, schools } =
    statsQuery.data;

  const maxSubjectTotal = Math.max(1, ...bySubject.map((row) => row.total));
  const maxFeedbackCount = Math.max(
    1,
    ...feedback.distribution.map((row) => row.count),
  );

  return (
    <PageShell>
      <BackLink href="/dashboard">Back to dashboard</BackLink>
      <PageHeader
        eyebrow="Admin"
        title="Overview"
        description="Platform totals, how quickly learners get a first response, and where demand is coming from."
      />

      <section
        aria-label="Totals"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        <StatCard label="Total requests" value={String(overview.total)} />
        <StatCard label="Open now" value={String(overview.open)} />
        <StatCard label="Accepted" value={String(overview.accepted)} />
        <StatCard label="Closed" value={String(overview.closed)} />
        <StatCard
          label="Learners helped"
          value={String(overview.learnersHelped)}
        />
        <StatCard
          label="Sessions arranged"
          value={String(overview.sessionsArranged)}
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Responsiveness</CardTitle>
          <CardDescription>
            How long learners wait for a first response.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-3">
          <StatLine
            label="Median time to accept"
            value={formatDuration(responsiveness.medianSecondsToAccept)}
          />
          <StatLine
            label="P90 time to accept"
            value={formatDuration(responsiveness.p90SecondsToAccept)}
          />
          <StatLine
            label="Accepted within 1h"
            value={
              responsiveness.pctAcceptedUnder1h === null
                ? "—"
                : `${Math.round(responsiveness.pctAcceptedUnder1h * 100)}%`
            }
          />
          <StatLine
            label="Stale over 45m"
            value={String(responsiveness.staleOver45m)}
          />
          <StatLine
            label="Unanswered over 24h"
            value={String(responsiveness.unansweredOver24h)}
          />
          <StatLine
            label="Longest waiter now"
            value={formatWaitMinutes(overview.oldestOpenWaitMinutes)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Demand by subject</CardTitle>
          <CardDescription>
            Where requests are coming from. Accepted counts include closed
            requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {bySubject.length === 0 ? (
            <p className="text-sm text-muted-foreground">No requests yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {bySubject.map((row) => (
                <li
                  key={row.subjectId}
                  className="flex flex-col gap-1.5 text-sm"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="min-w-0 font-medium break-words">
                      {row.subjectName}
                    </span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {row.accepted}/{row.total} accepted
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.round((row.total / maxSubjectTotal) * 100)}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Requested by learners</CardTitle>
          <CardDescription>
            Subjects learners asked for that aren&apos;t in the catalog yet.
            Unsupported demand — most requested first.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {wishesQuery.isPending ? (
            <p className="text-sm text-muted-foreground">
              Loading requested subjects…
            </p>
          ) : wishesQuery.isError ? (
            <div className="flex flex-col items-start gap-2">
              <p className="text-sm text-muted-foreground">
                Couldn&apos;t load requested subjects.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => wishesQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : wishesQuery.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing requested yet — learners can tell us from the new-request
              form.
            </p>
          ) : (
            <ul className="divide-y">
              {wishesQuery.data.slice(0, 5).map((wish) => (
                <li
                  key={wish.name}
                  className="flex flex-col gap-0.5 py-2.5 text-sm first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3"
                >
                  <span className="min-w-0 font-medium break-words">
                    {wish.name}
                  </span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {wish.count} request{wish.count === 1 ? "" : "s"} · last{" "}
                    {formatDate(wish.latestAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Button variant="outline" size="sm" asChild className="self-start">
            <Link href="/admin/subjects">Manage subjects</Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Teacher load</CardTitle>
          <CardDescription>
            Accepts, declines, and median response time per teacher.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {byTeacher.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No teacher activity yet.
            </p>
          ) : (
            <ul className="divide-y">
              {byTeacher.map((row) => (
                <li
                  key={row.teacherId}
                  className="flex flex-wrap items-center gap-x-3 gap-y-0.5 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <UserAvatar
                    name={row.teacherName}
                    className="size-9 text-xs"
                  />
                  <span className="min-w-0 flex-1 font-medium break-words">
                    {row.teacherName}
                  </span>
                  <span className="shrink-0 text-right text-muted-foreground tabular-nums max-sm:basis-full max-sm:pl-12 max-sm:text-left">
                    {row.accepts} accepted · {row.declines} declined ·{" "}
                    {formatDuration(row.medianSecondsToAccept)} median
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Learner feedback</CardTitle>
          <CardDescription>
            Ratings learners left after their sessions (1–5).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <StatLine
              label="Feedback coverage"
              value={
                feedback.coverage === null
                  ? "—"
                  : `${Math.round(feedback.coverage * 100)}%`
              }
            />
            <StatLine
              label="Average rating"
              value={
                feedback.averageRating === null
                  ? "—"
                  : feedback.averageRating.toFixed(1)
              }
            />
          </div>
          {feedback.total === 0 ? (
            <p className="text-sm text-muted-foreground">
              No feedback yet. Coverage is the share of accepted + closed
              requests with a rating.
            </p>
          ) : (
            <>
              <ul className="flex flex-col gap-2">
                {feedback.distribution.map((row) => (
                  <li
                    key={row.rating}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span className="w-8 shrink-0 font-medium tabular-nums">
                      {row.rating} ★
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted"
                    >
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.round((row.count / maxFeedbackCount) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {row.count} rating{row.count === 1 ? "" : "s"}
                    </span>
                  </li>
                ))}
              </ul>
              {feedback.recentComments.length > 0 ? (
                <ul className="flex flex-col gap-2 border-t pt-4">
                  {feedback.recentComments.map((item) => (
                    <li
                      key={item.requestId}
                      className="flex flex-col gap-1 rounded-lg bg-muted/40 px-3 py-2.5 text-sm"
                    >
                      <span className="font-medium break-words">
                        {item.rating} ★ · {item.topic} ({item.subjectName})
                      </span>
                      <span className="break-words text-muted-foreground">
                        {item.comment}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Schools</CardTitle>
          <CardDescription>
            Which schools learners come from, based on the optional school on
            their profile. Spelling variants count separately.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <StatLine
              label="Learners with a school set"
              value={String(schools.learnersWithSchool)}
            />
            <StatLine
              label="Learners without one"
              value={String(schools.learnersWithoutSchool)}
            />
          </div>
          {schools.topSchools.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No learner has shared a school yet.
            </p>
          ) : (
            <ul className="divide-y">
              {schools.topSchools.map((row) => (
                <li
                  key={row.name}
                  className="flex items-baseline justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <span className="min-w-0 font-medium break-words">
                    {row.name}
                  </span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {row.count} learner{row.count === 1 ? "" : "s"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </PageShell>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="font-heading text-2xl font-semibold tracking-tight tabular-nums">
          {value}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

function StatLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-heading text-lg font-semibold tracking-tight tabular-nums">
        {value}
      </span>
    </div>
  );
}
