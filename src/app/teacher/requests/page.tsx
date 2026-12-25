"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookOpenIcon,
  CalendarCheckIcon,
  ImageIcon,
  InboxIcon,
  MicIcon,
  SearchIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { BackLink } from "@/components/back-link";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { RequestStatusBadge } from "@/components/requests/status-badge";
import { RequireRoles } from "@/components/require-roles";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate, formatRelativeDateTime } from "@/lib/datetime";
import {
  type HelpRequest,
  listMyHelpRequests,
  listRequestQueue,
} from "@/lib/requests";
import { getMyTeachingSubjects } from "@/lib/subjects";
import { fetchCurrentUser } from "@/lib/users";

/** Radix Select cannot use an empty string as an item value. */
const ALL_SUBJECTS = "all";

export default function TeacherRequestQueuePage() {
  return (
    <RequireRoles roles={["TEACHER", "ADMIN"]}>
      <RequestQueue />
    </RequireRoles>
  );
}

function RequestQueue() {
  const [subjectId, setSubjectId] = useState("");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"queue" | "teaching">("queue");

  // Same ["me"] entry RequireRoles filled, so this costs no extra request.
  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: fetchCurrentUser,
    retry: false,
  });
  const isAdmin = meQuery.data?.role === "ADMIN";

  const queueQuery = useQuery({
    queryKey: ["requests", "queue"],
    queryFn: listRequestQueue,
    retry: false,
  });

  // Requests where the caller is the assigned teacher. The same key/detail
  // invalidation as the dashboard and `/requests/me`, so accepting, editing
  // or closing a request refreshes this list too.
  const mineQuery = useQuery({
    queryKey: ["requests", "mine"],
    queryFn: listMyHelpRequests,
    retry: false,
  });

  // Only teachers need their subject list; the queue is already scoped to it
  // server-side, so this is here for the empty state and the scope copy.
  const teachingQuery = useQuery({
    queryKey: ["teaching", "mine"],
    queryFn: getMyTeachingSubjects,
    enabled: isAdmin === false,
    retry: false,
  });

  const subjects = useMemo(
    () => teachingQuery.data ?? [],
    [teachingQuery.data],
  );

  // Filter options come from the queue itself: offering a subject with no rows
  // (an admin's whole catalogue, a teacher's other subjects) only ever yields
  // an empty list and a misleading "no matches".
  const subjectOptions = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const item of queueQuery.data ?? []) {
      const entry = counts.get(item.subjectId);
      if (entry) entry.count += 1;
      else {
        counts.set(item.subjectId, {
          name: item.subject.name,
          count: 1,
        });
      }
    }
    return [...counts.entries()]
      .map(([id, entry]) => ({ id, ...entry }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [queueQuery.data]);

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (queueQuery.data ?? []).filter((item) => {
      if (subjectId && item.subjectId !== subjectId) return false;
      if (!needle) return true;
      const haystack =
        `${item.topic} ${item.details ?? ""} ${item.learner?.name ?? ""}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [queueQuery.data, subjectId, query]);

  const teachingRequests = useMemo(() => {
    const meId = meQuery.data?.id;
    if (!meId) return [];
    return (mineQuery.data ?? []).filter((item) => item.teacherId === meId);
  }, [mineQuery.data, meQuery.data?.id]);

  const queue = queueQuery.data ?? [];
  const hasNoSubjects =
    !isAdmin && teachingQuery.isSuccess && subjects.length === 0;
  const subjectNames = subjects
    .map((row) => row.subject.name)
    .sort((a, b) => a.localeCompare(b));

  function clearFilters() {
    setSubjectId("");
    setQuery("");
  }

  return (
    <PageShell width="narrow">
      <BackLink href="/dashboard">Back to dashboard</BackLink>
      <PageHeader
        eyebrow="Teaching"
        title="Review queue"
        description={
          isAdmin ? (
            "All open requests, oldest first. Teachers only see their own subjects."
          ) : (
            <>
              Open requests in your subjects, longest waiting first.{" "}
              <Link
                href="/teacher/subjects"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Change subjects
              </Link>
            </>
          )
        }
      />

      <fieldset
        className="flex flex-wrap gap-2"
        aria-label="Teaching requests view"
      >
        <Button
          type="button"
          size="sm"
          variant={view === "queue" ? "default" : "outline"}
          aria-pressed={view === "queue"}
          onClick={() => setView("queue")}
        >
          Review queue
          <span className="tabular-nums opacity-70">({queue.length})</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant={view === "teaching" ? "default" : "outline"}
          aria-pressed={view === "teaching"}
          onClick={() => setView("teaching")}
        >
          Your teaching
          <span className="tabular-nums opacity-70">
            ({teachingRequests.length})
          </span>
        </Button>
      </fieldset>

      {view === "teaching" ? (
        <TeachingRequestsList
          query={mineQuery}
          requests={teachingRequests}
          onShowQueue={() => setView("queue")}
        />
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row">
            {subjectOptions.length > 1 ? (
              <Select
                value={subjectId || ALL_SUBJECTS}
                onValueChange={(value) =>
                  setSubjectId(value === ALL_SUBJECTS ? "" : value)
                }
              >
                <SelectTrigger
                  aria-label="Filter by subject"
                  className="w-full sm:w-56"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_SUBJECTS}>
                    All subjects ({queue.length})
                  </SelectItem>
                  {subjectOptions.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.name} ({option.count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search topic, details, learner…"
              aria-label="Search requests"
            />
          </div>

          {queueQuery.isPending ? (
            <LoadingState label="Loading queue…" />
          ) : queueQuery.isError ? (
            <ErrorState
              description="Couldn't load the queue."
              action={
                <Button variant="outline" onClick={() => queueQuery.refetch()}>
                  Try again
                </Button>
              }
            />
          ) : hasNoSubjects ? (
            <EmptyState
              icon={BookOpenIcon}
              title="No subjects picked yet"
              description="You haven't picked subjects yet. Requests only appear for subjects you teach."
              action={
                <Button variant="outline" asChild>
                  <Link href="/teacher/subjects">Choose your subjects</Link>
                </Button>
              }
            />
          ) : queue.length === 0 ? (
            <EmptyState
              icon={InboxIcon}
              title="Queue is clear"
              description={
                isAdmin
                  ? "No open requests right now."
                  : subjectNames.length > 0 && subjectNames.length <= 3
                    ? `Nothing open in ${subjectNames.join(", ")} right now.`
                    : "Nothing open in your subjects right now."
              }
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={SearchIcon}
              title="No requests match these filters"
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/requests/${item.id}`}
                    className="block rounded-xl outline-none transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <Card className="h-full transition-colors hover:bg-muted/40">
                      <CardHeader>
                        <CardTitle className="min-w-0 break-words">
                          {item.topic}
                        </CardTitle>
                        <CardDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span>
                            {item.subject.name} ·{" "}
                            {item.learner?.name ?? "Learner"} ·{" "}
                            {formatDate(item.createdAt)}
                          </span>
                          <AttachmentSummary media={item.media} />
                          {item.hasTeacher === false ? (
                            <span className="inline-flex items-center rounded-full border border-warning/25 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
                              No teacher for this subject
                            </span>
                          ) : null}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-3">
                        {item.details ? (
                          <p className="whitespace-pre-wrap break-words text-sm">
                            {item.details}
                          </p>
                        ) : null}
                        {item.links.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {item.links.map((link) => (
                              <span
                                key={link.id}
                                className="break-all text-sm font-medium underline underline-offset-4"
                              >
                                {link.url}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </CardContent>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </PageShell>
  );
}

function TeachingRequestsList({
  query,
  requests,
  onShowQueue,
}: {
  query: {
    isPending: boolean;
    isError: boolean;
    refetch: () => unknown;
  };
  requests: HelpRequest[];
  onShowQueue: () => void;
}) {
  if (query.isPending) return <LoadingState label="Loading your teaching…" />;
  if (query.isError) {
    return (
      <ErrorState
        description="Couldn't load your accepted requests."
        action={
          <Button variant="outline" onClick={() => void query.refetch()}>
            Try again
          </Button>
        }
      />
    );
  }
  if (requests.length === 0) {
    return (
      <EmptyState
        icon={CalendarCheckIcon}
        title="No accepted requests yet"
        description="When you accept a request, it appears here with its session details so you can get back to it."
        action={
          <Button variant="outline" onClick={onShowQueue}>
            Back to review queue
          </Button>
        }
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {requests.map((item) => (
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
                  {item.subject.name} · {item.learner?.name ?? "Learner"} ·{" "}
                  {formatDate(item.createdAt)}
                  {item.session?.scheduledAt
                    ? ` · ${formatRelativeDateTime(item.session.scheduledAt)}`
                    : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                {item.session?.sessionUrl ? (
                  <span className="font-medium text-primary">
                    Session link added
                  </span>
                ) : null}
                {!item.session?.sessionUrl && !item.session?.scheduledAt ? (
                  <span className="text-muted-foreground">
                    No session details yet — open the request to add a link or
                    time.
                  </span>
                ) : null}
              </CardContent>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function AttachmentSummary({
  media,
}: {
  media: { kind: "IMAGE" | "AUDIO" }[] | undefined;
}) {
  const images = (media ?? []).filter((item) => item.kind === "IMAGE").length;
  const audio = (media ?? []).filter((item) => item.kind === "AUDIO").length;
  if (images === 0 && audio === 0) return null;

  const label = [
    images > 0 ? `${images} photo${images === 1 ? "" : "s"}` : null,
    audio > 0 ? `${audio} voice note${audio === 1 ? "" : "s"}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <span
      className="inline-flex items-center gap-2 text-muted-foreground"
      title={label}
    >
      <span className="sr-only">{label}</span>
      {images > 0 ? (
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          <ImageIcon className="size-3.5" />
          {images}
        </span>
      ) : null}
      {audio > 0 ? (
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          <MicIcon className="size-3.5" />
          {audio}
        </span>
      ) : null}
    </span>
  );
}
