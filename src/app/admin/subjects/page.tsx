"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AdminOnly } from "@/components/admin-only";
import { BackLink } from "@/components/back-link";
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
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-8">
      <BackLink href="/admin/overview">Back to overview</BackLink>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Manage subjects</h1>
        <Button onClick={openCreate}>New subject</Button>
      </div>
      <div className="flex gap-2">
        {(["all", "active", "inactive"] as const).map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            {status[0]?.toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>

      {subjectsQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Loading subjects…</p>
      ) : subjectsQuery.isError ? (
        <div className="flex flex-col items-start gap-2">
          <p className="text-sm text-muted-foreground">
            Couldn&apos;t load subjects.
          </p>
          <Button variant="outline" onClick={() => subjectsQuery.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <SubjectList
          subjects={subjectsQuery.data.filter((subject) =>
            statusFilter === "all"
              ? true
              : statusFilter === "active"
                ? subject.isActive
                : !subject.isActive,
          )}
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
              Nothing requested yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {wishesQuery.data.map((wish) => (
                <li
                  key={wish.name}
                  className="flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <span>
                    <span className="font-medium">{wish.name}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      · {wish.count} request{wish.count === 1 ? "" : "s"} · last{" "}
                      {formatDate(wish.latestAt)}
                    </span>
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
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
    </div>
  );
}

function SubjectList({
  subjects,
  onEdit,
  onToggle,
  toggleDisabled,
  onDelete,
}: {
  subjects: Subject[];
  onEdit: (subject: Subject) => void;
  onToggle: (subject: Subject) => void;
  toggleDisabled: boolean;
  onDelete: (subject: Subject) => void;
}) {
  if (subjects.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No subjects match this filter.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {subjects.map((subject) => (
        <li key={subject.id}>
          <Card>
            <CardHeader>
              <CardTitle>
                {subject.name}
                {subject.isActive ? null : " (inactive)"}
              </CardTitle>
              {subject.description ? (
                <CardDescription>{subject.description}</CardDescription>
              ) : null}
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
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
