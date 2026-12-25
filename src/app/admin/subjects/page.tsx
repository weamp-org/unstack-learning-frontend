"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LibraryIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminOnly } from "@/components/admin-only";
import { BackLink } from "@/components/back-link";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { SubjectForm } from "@/components/subjects/subject-form";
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
import { formatDate } from "@/lib/datetime";
import {
  createSubject,
  deleteSubject,
  listSubjects,
  listSubjectWishes,
  type Subject,
  subjectErrorMessage,
  type UpdateSubjectInput,
  updateSubject,
} from "@/lib/subjects";
import { errorToast } from "@/lib/toast";

const ADMIN_SUBJECTS_KEY = ["subjects", "admin"];

export default function AdminSubjectsPage() {
  return (
    <AdminOnly>
      <SubjectsManager />
    </AdminOnly>
  );
}

function SubjectsManager() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  // Prefills the "new subject" dialog when adding from a learner's request.
  const [prefillName, setPrefillName] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  const subjectsQuery = useQuery({
    queryKey: ADMIN_SUBJECTS_KEY,
    queryFn: () => listSubjects(true),
    retry: false,
  });

  const wishesQuery = useQuery({
    queryKey: ["subject-wishes"],
    queryFn: listSubjectWishes,
    retry: false,
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ADMIN_SUBJECTS_KEY });
    // Creating/reactivating a subject hides matching wishes; deactivating one
    // brings them back.
    queryClient.invalidateQueries({ queryKey: ["subject-wishes"] });
  }

  const createMutation = useMutation({
    mutationFn: createSubject,
    onSuccess: () => {
      invalidate();
      setDialogOpen(false);
      toast.success("Subject created.");
    },
    onError: (error) =>
      errorToast(subjectErrorMessage(error, "Could not create subject.")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateSubjectInput }) =>
      updateSubject(id, input),
    onSuccess: () => {
      invalidate();
      setDialogOpen(false);
      setEditing(null);
      toast.success("Subject updated.");
    },
    onError: (error) =>
      errorToast(subjectErrorMessage(error, "Could not update subject.")),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSubject,
    onSuccess: () => {
      invalidate();
      setDeleting(null);
      toast.success("Subject deleted.");
    },
    onError: (error) =>
      errorToast(subjectErrorMessage(error, "Could not delete subject.")),
  });

  function openCreate() {
    setEditing(null);
    setPrefillName(null);
    setDialogOpen(true);
  }

  function openFromWish(name: string) {
    setEditing(null);
    setPrefillName(name);
    setDialogOpen(true);
  }

  function openEdit(subject: Subject) {
    setEditing(subject);
    setDialogOpen(true);
  }

  const submitting = createMutation.isPending || updateMutation.isPending;

  return (
    <PageShell>
      <BackLink href="/admin/overview">Back to overview</BackLink>
      <PageHeader
        eyebrow="Admin"
        title="Manage subjects"
        description="Add or update the subjects learners can request help with."
        actions={<Button onClick={openCreate}>New subject</Button>}
      />
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "active", "inactive"] as const).map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? "default" : "outline"}
            size="sm"
            aria-pressed={statusFilter === status}
            onClick={() => setStatusFilter(status)}
          >
            {status[0]?.toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>

      {subjectsQuery.isPending ? (
        <LoadingState label="Loading subjects…" rows={3} />
      ) : subjectsQuery.isError ? (
        <ErrorState
          title="Couldn't load subjects"
          description="Check your connection and try again."
          action={
            <Button variant="outline" onClick={() => subjectsQuery.refetch()}>
              Try again
            </Button>
          }
        />
      ) : (
        <SubjectList
          subjects={subjectsQuery.data.filter((subject) =>
            statusFilter === "all"
              ? true
              : statusFilter === "active"
                ? subject.isActive
                : !subject.isActive,
          )}
          isFiltered={statusFilter !== "all"}
          onCreate={openCreate}
          onEdit={openEdit}
          onToggle={(subject) =>
            updateMutation.mutate({
              id: subject.id,
              input: { isActive: !subject.isActive },
            })
          }
          toggleDisabled={updateMutation.isPending}
          onDelete={setDeleting}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Requested by learners</CardTitle>
          <CardDescription>
            Subjects learners wanted help with that aren&apos;t in the catalog
            yet. Most requested first.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {wishesQuery.isPending ? (
            <LoadingState label="Loading requested subjects…" rows={1} />
          ) : wishesQuery.isError ? (
            <ErrorState
              title="Couldn't load requested subjects"
              description="Check your connection and try again."
              className="py-6"
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => wishesQuery.refetch()}
                >
                  Try again
                </Button>
              }
            />
          ) : wishesQuery.data.length === 0 ? (
            <EmptyState
              icon={LibraryIcon}
              title="Nothing requested yet"
              description="When learners ask for a subject that isn't in the catalog, it will appear here."
              className="py-6"
            />
          ) : (
            <ul className="divide-y">
              {wishesQuery.data.map((wish) => (
                <li
                  key={wish.name}
                  className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <span className="min-w-0">
                    <span className="font-medium break-words">{wish.name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {" "}
                      · {wish.count} request{wish.count === 1 ? "" : "s"} · last{" "}
                      {formatDate(wish.latestAt)}
                    </span>
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={() => openFromWish(wish.name)}
                  >
                    Add as subject
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setEditing(null);
            setPrefillName(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit subject" : "New subject"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Rename, describe, or toggle this subject. The URL slug never changes."
                : "Add a subject learners can request help with."}
            </DialogDescription>
          </DialogHeader>
          <SubjectForm
            key={editing?.id ?? (prefillName ? `wish-${prefillName}` : "new")}
            defaultValues={
              editing
                ? {
                    name: editing.name,
                    description: editing.description ?? "",
                  }
                : prefillName
                  ? { name: prefillName, description: "" }
                  : undefined
            }
            submitLabel={editing ? "Save changes" : "Create subject"}
            submitting={submitting}
            onSubmit={(values) => {
              if (editing) {
                updateMutation.mutate({ id: editing.id, input: values });
              } else {
                createMutation.mutate(values);
              }
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete subject?</DialogTitle>
            <DialogDescription>
              {deleting
                ? `“${deleting.name}” will be permanently removed.`
                : null}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deleting) deleteMutation.mutate(deleting.id);
              }}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}

function SubjectList({
  subjects,
  isFiltered,
  onCreate,
  onEdit,
  onToggle,
  toggleDisabled,
  onDelete,
}: {
  subjects: Subject[];
  isFiltered: boolean;
  onCreate: () => void;
  onEdit: (subject: Subject) => void;
  onToggle: (subject: Subject) => void;
  toggleDisabled: boolean;
  onDelete: (subject: Subject) => void;
}) {
  if (subjects.length === 0) {
    return (
      <EmptyState
        icon={LibraryIcon}
        title={isFiltered ? "No subjects match this filter" : "No subjects yet"}
        description={
          isFiltered
            ? "Try a different filter, or add a new subject."
            : "Add the first subject learners can request help with."
        }
        action={
          isFiltered ? (
            <Button variant="outline" size="sm" onClick={onCreate}>
              New subject
            </Button>
          ) : (
            <Button size="sm" onClick={onCreate}>
              New subject
            </Button>
          )
        }
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {subjects.map((subject) => (
        <li key={subject.id}>
          <Card>
            <CardHeader>
              <CardTitle className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <span className="break-words">{subject.name}</span>
                {subject.isActive ? null : (
                  <span className="inline-flex shrink-0 items-center rounded-full border border-warning/25 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
                    Inactive
                  </span>
                )}
              </CardTitle>
              {subject.description ? (
                <CardDescription className="break-words">
                  {subject.description}
                </CardDescription>
              ) : null}
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(subject)}
              >
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={toggleDisabled}
                onClick={() => onToggle(subject)}
              >
                {subject.isActive ? "Deactivate" : "Reactivate"}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(subject)}
              >
                Delete
              </Button>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
