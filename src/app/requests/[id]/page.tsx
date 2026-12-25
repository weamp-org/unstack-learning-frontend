"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { CalendarClockIcon, ExternalLinkIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { BackLink } from "@/components/back-link";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { MediaGallery } from "@/components/media/media-gallery";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { MessagesCard } from "@/components/requests/messages-card";
import { RequestStatusBadge } from "@/components/requests/status-badge";
import { RequireRoles } from "@/components/require-roles";
import { FormRequiredNote, RequiredMark } from "@/components/required-mark";
import {
  SessionDetailsForm,
  type SessionDetailsInput,
} from "@/components/session-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate, formatDateTime } from "@/lib/datetime";
import {
  acceptHelpRequest,
  closeHelpRequest,
  declineHelpRequest,
  defaultSessionTime,
  type FeedbackFormValues,
  feedbackFormSchema,
  getHelpRequest,
  levelSchema,
  MAX_LEVEL_LENGTH,
  requestErrorMessage,
  toDateTimeLocal,
  updateHelpRequest,
  updateHelpSession,
  upsertFeedback,
} from "@/lib/requests";
import { getMyTeachingSubjects } from "@/lib/subjects";
import { errorToast } from "@/lib/toast";
import { fetchCurrentUser, type UserRole } from "@/lib/users";

const editRequestSchema = z.object({
  topic: z
    .string()
    .min(1, "Give your request a topic.")
    .max(120, "Topic must be 120 characters or fewer."),
  level: levelSchema,
  // Optional, matching creation: a request can rely on links or media alone.
  // The backend rejects a blank details value, so an empty field is omitted
  // from the PATCH payload (leaving any existing details unchanged).
  details: z
    .string()
    .trim()
    .max(5000, "Details must be 5000 characters or fewer."),
  links: z
    .array(z.object({ url: z.string().url("Enter a valid URL.") }))
    .max(3, "At most 3 links."),
});

type EditRequestValues = z.infer<typeof editRequestSchema>;

function backLinkFor(role: UserRole | undefined, isOwner: boolean) {
  if (isOwner) return { href: "/requests/me", label: "Back to my requests" };
  if (role === "TEACHER" || role === "ADMIN") {
    return { href: "/teacher/requests", label: "Back to review queue" };
  }
  return { href: "/dashboard", label: "Back to dashboard" };
}

export default function HelpRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RequireRoles roles={["STUDENT", "TEACHER", "ADMIN"]}>
      <Detail params={params} />
    </RequireRoles>
  );
}

function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [editSessionOpen, setEditSessionOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: fetchCurrentUser,
    retry: false,
  });
  const requestQuery = useQuery({
    queryKey: ["requests", id],
    queryFn: () => getHelpRequest(id),
    retry: false,
  });

  const role = meQuery.data?.role;
  const teachingQuery = useQuery({
    queryKey: ["teaching", "mine"],
    queryFn: getMyTeachingSubjects,
    enabled: role === "TEACHER" || role === "ADMIN",
    retry: false,
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["requests"] });
  }

  const acceptMutation = useMutation({
    // Accept has no clear semantics for session fields; an empty form field
    // simply omits it so the session starts without a link/time.
    mutationFn: (input: SessionDetailsInput) =>
      acceptHelpRequest(id, {
        sessionUrl: input.sessionUrl ?? undefined,
        scheduledAt: input.scheduledAt ?? undefined,
      }),
    onSuccess: () => {
      invalidate();
      setAcceptOpen(false);
      toast.success("Request accepted.");
    },
    onError: (error) => {
      // 409 means another teacher got there first: nothing failed, so say so
      // as a warning and refresh to show the new state.
      if (isAxiosError(error) && error.response?.status === 409) {
        invalidate();
        setAcceptOpen(false);
        toast.warning("Another teacher already took this request.");
        return;
      }
      errorToast(requestErrorMessage(error, "Could not accept request."));
    },
  });

  const updateSessionMutation = useMutation({
    mutationFn: (input: SessionDetailsInput) => updateHelpSession(id, input),
    onSuccess: () => {
      invalidate();
      setEditSessionOpen(false);
      toast.success("Session updated.");
    },
    onError: (error) =>
      errorToast(requestErrorMessage(error, "Could not update session.")),
  });

  const declineMutation = useMutation({
    mutationFn: () => declineHelpRequest(id),
    onSuccess: () => {
      invalidate();
      setDeclineOpen(false);
      toast.success("Declined. The request stays open for other teachers.");
      router.push("/teacher/requests");
    },
    onError: (error) =>
      errorToast(requestErrorMessage(error, "Could not decline request.")),
  });

  const closeMutation = useMutation({
    mutationFn: () => closeHelpRequest(id),
    onSuccess: () => {
      invalidate();
      setCloseOpen(false);
      toast.success("Request closed.");
    },
    onError: (error) =>
      errorToast(requestErrorMessage(error, "Could not close request.")),
  });

  const editMutation = useMutation({
    mutationFn: (values: EditRequestValues) =>
      updateHelpRequest(id, {
        topic: values.topic,
        // An empty string clears the level server-side.
        level: values.level,
        // Omitting blank details keeps the PATCH valid; backend rejects "".
        details: values.details.trim() || undefined,
        links: values.links,
      }),
    onSuccess: () => {
      invalidate();
      setEditOpen(false);
      toast.success("Request updated.");
    },
    onError: (error) =>
      errorToast(requestErrorMessage(error, "Could not update request.")),
  });

  const feedbackMutation = useMutation({
    mutationFn: (values: FeedbackFormValues) =>
      upsertFeedback(id, {
        rating: values.rating,
        comment: values.comment?.trim() ? values.comment : undefined,
      }),
    onSuccess: () => {
      invalidate();
      setFeedbackOpen(false);
      toast.success("Thanks for the feedback.");
    },
    onError: (error) =>
      errorToast(requestErrorMessage(error, "Could not save feedback.")),
  });

  const errorBack = backLinkFor(role, false);

  if (requestQuery.isPending || meQuery.isPending) {
    return (
      <PageShell>
        <BackLink href="/dashboard">Back to dashboard</BackLink>
        <PageHeader eyebrow="Request" title="Loading request…" />
        <LoadingState label="Loading request…" rows={4} />
      </PageShell>
    );
  }

  if (requestQuery.isError || meQuery.isError) {
    return (
      <PageShell>
        <BackLink href={errorBack.href}>{errorBack.label}</BackLink>
        <PageHeader eyebrow="Request" title="Request unavailable" />
        <ErrorState
          title="Couldn't load this request"
          description="It may not exist or belong to someone else."
          action={
            <Button
              variant="outline"
              onClick={() => {
                requestQuery.refetch();
                meQuery.refetch();
              }}
            >
              Try again
            </Button>
          }
        />
      </PageShell>
    );
  }

  const request = requestQuery.data;
  const me = meQuery.data;
  const isOwner = request.learnerId === me.id;
  const back = backLinkFor(role, isOwner);
  const isAssignedTeacher = request.teacherId === me.id;
  const holdsSubject =
    role === "ADMIN" ||
    (teachingQuery.data ?? []).some(
      (row) => row.subjectId === request.subjectId,
    );
  const canAct =
    !isOwner &&
    request.status === "OPEN" &&
    (role === "ADMIN" || (role === "TEACHER" && holdsSubject));
  const canClose =
    request.status !== "CLOSED" &&
    (isOwner || isAssignedTeacher || role === "ADMIN");
  const canEditSession =
    request.session !== null &&
    request.session !== undefined &&
    (isAssignedTeacher || role === "ADMIN");
  const canEdit = isOwner && request.status === "OPEN";
  const canGiveFeedback = isOwner && request.status !== "OPEN";
  const canViewMessages =
    request.teacherId !== null &&
    (isOwner || isAssignedTeacher || role === "ADMIN");
  const canPostMessages = isOwner || isAssignedTeacher;

  return (
    <PageShell>
      <BackLink href={back.href}>{back.label}</BackLink>

      <PageHeader
        eyebrow={
          <>
            {request.subject.name}
            {request.level ? ` · ${request.level}` : ""}
          </>
        }
        title={request.topic}
        description={
          <>
            Asked {formatDate(request.createdAt)}
            {(isAssignedTeacher || role === "ADMIN") && request.learner?.name
              ? ` by ${request.learner.name}`
              : ""}
            {request.status === "ACCEPTED" && request.teacher?.name
              ? ` · Accepted by ${request.teacher.name}`
              : ""}
          </>
        }
        actions={<RequestStatusBadge status={request.status} />}
      />

      {/*
        Two columns from `lg` up: what was asked on the left, the state of the
        request and everything you can do about it on the right, pinned so the
        actions stay in reach while you read. Below `lg` it is one column in
        the order it always had: request, status and actions, conversation.
      */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-1">
          {request.details ? (
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                  {request.details}
                </p>
              </CardContent>
            </Card>
          ) : null}

          {request.media && request.media.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Photos and voice notes</CardTitle>
              </CardHeader>
              <CardContent>
                <MediaGallery media={request.media} />
              </CardContent>
            </Card>
          ) : null}

          {request.links.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Links</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {request.links.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-2 rounded-sm text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <ExternalLinkIcon
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="min-w-0 break-all">{link.url}</span>
                  </a>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Card>
            <CardHeader>
              <CardTitle>
                {request.status === "OPEN"
                  ? "Awaiting review"
                  : request.status === "ACCEPTED"
                    ? "Accepted"
                    : "Closed"}
              </CardTitle>
              <CardDescription>
                {request.status === "OPEN"
                  ? "Teachers review new requests from the queue. Check back soon."
                  : request.status === "ACCEPTED"
                    ? `Accepted by ${request.teacher?.name ?? "a teacher"}.`
                    : "This request is closed."}
              </CardDescription>
            </CardHeader>
            {request.status === "ACCEPTED" && request.teacher?.bio ? (
              <CardContent>
                <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-3">
                  <UserAvatar
                    name={request.teacher.name}
                    imageUrl={request.teacher.imageUrl}
                    className="size-14 text-lg"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      About {request.teacher.name}
                    </p>
                    <p className="mt-1 text-sm break-words whitespace-pre-line text-muted-foreground">
                      {request.teacher.bio}
                    </p>
                  </div>
                </div>
              </CardContent>
            ) : null}
            {(isAssignedTeacher || role === "ADMIN") &&
            request.learner?.school ? (
              <CardContent>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-sm font-medium">
                    About {request.learner.name}
                  </p>
                  <p className="mt-1 text-sm break-words text-muted-foreground">
                    {request.learner.school}
                  </p>
                </div>
              </CardContent>
            ) : null}
            {request.status === "ACCEPTED" &&
            (request.session?.sessionUrl || request.session?.scheduledAt) ? (
              <CardContent className="flex flex-col gap-3">
                {request.session.sessionUrl ? (
                  <Button asChild className="w-full">
                    <a
                      href={request.session.sessionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Join the session
                    </a>
                  </Button>
                ) : null}
                {request.session.scheduledAt ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarClockIcon
                      aria-hidden="true"
                      className="size-4 shrink-0"
                    />
                    Scheduled for {formatDateTime(request.session.scheduledAt)}
                  </p>
                ) : null}
              </CardContent>
            ) : null}
            {(canAct || canClose || canEditSession || canEdit) && (
              <CardContent className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:flex-col">
                {canAct ? (
                  <>
                    <Button onClick={() => setAcceptOpen(true)}>Accept</Button>
                    <Button
                      variant="outline"
                      onClick={() => setDeclineOpen(true)}
                    >
                      Decline
                    </Button>
                  </>
                ) : null}
                {canEdit ? (
                  <Button variant="outline" onClick={() => setEditOpen(true)}>
                    Edit request
                  </Button>
                ) : null}
                {canEditSession ? (
                  <Button
                    variant="outline"
                    onClick={() => setEditSessionOpen(true)}
                  >
                    Edit session
                  </Button>
                ) : null}
                {canClose ? (
                  <Button
                    variant="destructive"
                    onClick={() => setCloseOpen(true)}
                  >
                    Close request
                  </Button>
                ) : null}
              </CardContent>
            )}
          </Card>
        </aside>

        <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-2">
          {canViewMessages ? (
            <MessagesCard
              requestId={request.id}
              meId={me.id}
              canPost={canPostMessages}
            />
          ) : null}

          {request.feedback ? (
            <Card>
              <CardHeader>
                <CardTitle>Feedback</CardTitle>
                <CardDescription>
                  Rated {request.feedback.rating}/5
                  {request.feedback.comment
                    ? ` — “${request.feedback.comment}”`
                    : ""}
                </CardDescription>
              </CardHeader>
              {canGiveFeedback ? (
                <CardContent>
                  <Button
                    variant="outline"
                    onClick={() => setFeedbackOpen(true)}
                  >
                    Update feedback
                  </Button>
                </CardContent>
              ) : null}
            </Card>
          ) : canGiveFeedback ? (
            <Card>
              <CardHeader>
                <CardTitle>After your session</CardTitle>
                <CardDescription>
                  Share how it went — a rating from 1 to 5 plus an optional
                  note. It helps teachers improve.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" onClick={() => setFeedbackOpen(true)}>
                  Give feedback
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <Dialog open={acceptOpen} onOpenChange={setAcceptOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accept this request?</DialogTitle>
            <DialogDescription>
              Optionally share a meeting link and time now — any platform works,
              links are added by hand. You can also arrange them afterwards. The
              time defaults to 15 minutes from now.
            </DialogDescription>
          </DialogHeader>
          <SessionDetailsForm
            key={acceptOpen ? "open" : "closed"}
            defaultValues={{
              sessionUrl: "",
              scheduledAt: defaultSessionTime(),
            }}
            submitLabel="Accept"
            submitting={acceptMutation.isPending}
            onCancel={() => setAcceptOpen(false)}
            onSubmit={(values) => acceptMutation.mutate(values)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={declineOpen} onOpenChange={setDeclineOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline this request?</DialogTitle>
            <DialogDescription>
              It stays open for the other subject teachers, and you won&apos;t
              see it in your queue again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclineOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={declineMutation.isPending}
              onClick={() => declineMutation.mutate()}
            >
              {declineMutation.isPending ? "Declining…" : "Decline"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={closeOpen} onOpenChange={setCloseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Close this request?</DialogTitle>
            <DialogDescription>
              Closed requests leave every queue. This can&apos;t be undone — if
              you need help again, create a new request.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={closeMutation.isPending}
              onClick={() => closeMutation.mutate()}
            >
              {closeMutation.isPending ? "Closing…" : "Close request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editSessionOpen} onOpenChange={setEditSessionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit session</DialogTitle>
            <DialogDescription>
              Update the meeting link or time. The learner sees the latest
              details on this page.
            </DialogDescription>
          </DialogHeader>
          <SessionDetailsForm
            key={request.session?.updatedAt ?? "new"}
            defaultValues={{
              sessionUrl: request.session?.sessionUrl ?? "",
              scheduledAt: request.session?.scheduledAt
                ? toDateTimeLocal(new Date(request.session.scheduledAt))
                : "",
            }}
            submitLabel="Save session"
            submitting={updateSessionMutation.isPending}
            onCancel={() => setEditSessionOpen(false)}
            onSubmit={(values) => updateSessionMutation.mutate(values)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit request</DialogTitle>
            <DialogDescription>
              Only open requests can be edited. Subject stays the same so
              routing doesn&apos;t change.
            </DialogDescription>
          </DialogHeader>
          <EditRequestForm
            key={request.updatedAt}
            defaultValues={{
              topic: request.topic,
              level: request.level ?? "",
              details: request.details ?? "",
              links: request.links.map((link) => ({ url: link.url })),
            }}
            submitting={editMutation.isPending}
            onCancel={() => setEditOpen(false)}
            onSubmit={(values) => editMutation.mutate(values)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share feedback</DialogTitle>
            <DialogDescription>
              After your session — rate it 1 to 5 and optionally add context.
            </DialogDescription>
          </DialogHeader>
          <FeedbackForm
            key={request.feedback?.updatedAt ?? "new"}
            defaultValues={{
              rating: request.feedback?.rating ?? 5,
              comment: request.feedback?.comment ?? "",
            }}
            submitting={feedbackMutation.isPending}
            onCancel={() => setFeedbackOpen(false)}
            onSubmit={(values) => feedbackMutation.mutate(values)}
          />
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}

function EditRequestForm({
  defaultValues,
  submitting,
  onCancel,
  onSubmit,
}: {
  defaultValues: EditRequestValues;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: EditRequestValues) => void;
}) {
  const form = useForm<EditRequestValues>({
    resolver: zodResolver(editRequestSchema),
    defaultValues,
  });
  const links = useFieldArray({ control: form.control, name: "links" });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <FormRequiredNote />
        <Controller
          name="topic"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>
                Topic <RequiredMark />
              </FieldLabel>
              <Input {...field} aria-invalid={fieldState.invalid} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="level"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Level</FieldLabel>
              <Input
                {...field}
                maxLength={MAX_LEVEL_LENGTH}
                placeholder="e.g. SHS 2, university year 1"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="details"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Tell us more</FieldLabel>
              <Textarea {...field} rows={5} aria-invalid={fieldState.invalid} />
              <p className="text-muted-foreground text-sm">
                Optional — add context if it helps.
              </p>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Links (max 3)</span>
          {links.fields.map((item, index) => (
            <div key={item.id} className="flex gap-2">
              <Controller
                name={`links.${index}.url`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-1 flex-col gap-1">
                    <Input
                      {...field}
                      placeholder="https://…"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </div>
                )}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="shrink-0 text-muted-foreground"
                aria-label="Remove link"
                title="Remove link"
                onClick={() => links.remove(index)}
              >
                <XIcon aria-hidden="true" />
              </Button>
            </div>
          ))}
          {links.fields.length < 3 ? (
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => links.append({ url: "" })}
              >
                Add link
              </Button>
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Save changes"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

function FeedbackForm({
  defaultValues,
  submitting,
  onCancel,
  onSubmit,
}: {
  defaultValues: FeedbackFormValues;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: FeedbackFormValues) => void;
}) {
  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues,
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <FormRequiredNote />
        <Controller
          name="rating"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>
                Rating (1–5) <RequiredMark />
              </FieldLabel>
              <Input
                type="number"
                min={1}
                max={5}
                step={1}
                value={field.value ?? ""}
                onChange={(event) =>
                  field.onChange(
                    event.target.value === ""
                      ? undefined
                      : Number(event.target.value),
                  )
                }
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="comment"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Comment</FieldLabel>
              <Textarea
                {...field}
                value={field.value ?? ""}
                rows={4}
                placeholder="What helped? What could be better?"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Save feedback"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
