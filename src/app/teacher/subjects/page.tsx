"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpenIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BackLink } from "@/components/back-link";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { RequireRoles } from "@/components/require-roles";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  getMyTeachingSubjects,
  listSubjects,
  setMyTeachingSubjects,
  subjectErrorMessage,
} from "@/lib/subjects";
import { errorToast } from "@/lib/toast";

const MINE_KEY = ["teaching", "mine"];

function sameSet(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((id) => b.includes(id));
}

export default function TeacherSubjectsPage() {
  return (
    <RequireRoles roles={["TEACHER", "ADMIN"]}>
      <TeachingSubjectsForm />
    </RequireRoles>
  );
}

function TeachingSubjectsForm() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string[] | null>(null);

  const allQuery = useQuery({
    queryKey: ["subjects"],
    queryFn: () => listSubjects(),
    retry: false,
  });
  const mineQuery = useQuery({
    queryKey: MINE_KEY,
    queryFn: getMyTeachingSubjects,
    retry: false,
  });

  const mineIds = (mineQuery.data ?? []).map((row) => row.subjectId);
  const current = selected ?? mineIds;
  const dirty = selected !== null && !sameSet(selected, mineIds);

  const saveMutation = useMutation({
    mutationFn: setMyTeachingSubjects,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MINE_KEY });
      setSelected(null);
      toast.success("Teaching subjects saved.");
    },
    onError: (error) =>
      errorToast(subjectErrorMessage(error, "Could not save subjects.")),
  });

  function toggle(id: string) {
    setSelected((prev) => {
      const base = prev ?? mineIds;
      return base.includes(id)
        ? base.filter((subjectId) => subjectId !== id)
        : [...base, id];
    });
  }

  return (
    <PageShell width="narrow">
      <BackLink href="/dashboard">Back to dashboard</BackLink>
      <PageHeader
        eyebrow="Teaching"
        title="Your subjects"
        description="Choose the subjects you can help learners with."
      />

      {allQuery.isPending || mineQuery.isPending ? (
        <LoadingState label="Loading subjects…" />
      ) : allQuery.isError || mineQuery.isError ? (
        <ErrorState
          description="Couldn't load subjects."
          action={
            <Button
              variant="outline"
              onClick={() => {
                allQuery.refetch();
                mineQuery.refetch();
              }}
            >
              Try again
            </Button>
          }
        />
      ) : (allQuery.data ?? []).length === 0 ? (
        <EmptyState icon={BookOpenIcon} title="No subjects yet" />
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (dirty && selected) saveMutation.mutate(selected);
          }}
        >
          <ul className="flex flex-col gap-3">
            {(allQuery.data ?? []).map((subject) => (
              <li key={subject.id}>
                <Card className="transition-colors hover:bg-muted/40">
                  <CardHeader>
                    <CardTitle className="min-w-0 break-words">
                      <label
                        htmlFor={`subject-${subject.id}`}
                        className="flex min-h-11 cursor-pointer items-center gap-2"
                      >
                        <Checkbox
                          id={`subject-${subject.id}`}
                          checked={current.includes(subject.id)}
                          onCheckedChange={() => toggle(subject.id)}
                        />
                        <span className="min-w-0 break-words">
                          {subject.name}
                        </span>
                      </label>
                    </CardTitle>
                    {subject.description ? (
                      <CardDescription>{subject.description}</CardDescription>
                    ) : null}
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={!dirty || saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : "Save subjects"}
            </Button>
          </div>
        </form>
      )}
    </PageShell>
  );
}
