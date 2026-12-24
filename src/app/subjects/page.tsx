"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpenIcon } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listSubjects } from "@/lib/subjects";

export default function SubjectsPage() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["subjects"],
    queryFn: () => listSubjects(),
  });

  return (
    <PageShell>
      <PageHeader
        eyebrow="Browse"
        title="Subjects"
        description="Subjects Unstack Learning can help with. Pick one to request help and meet a teacher on any meeting platform."
        actions={
          <Button asChild>
            <Link href="/requests/new">Request help</Link>
          </Button>
        }
      />

      {isPending ? (
        <LoadingState label="Loading subjects…" />
      ) : isError ? (
        <ErrorState
          title="Couldn't load subjects."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      ) : data.length === 0 ? (
        <EmptyState
          icon={BookOpenIcon}
          title="No subjects yet."
          description="Subjects Unstack Learning can help with will appear here."
          action={
            <Button asChild variant="outline">
              <Link href="/requests/new">Request help</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.map((subject) => (
            <li key={subject.id} className="min-w-0">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="break-words">{subject.name}</CardTitle>
                  {subject.description ? (
                    <CardDescription className="break-words">
                      {subject.description}
                    </CardDescription>
                  ) : null}
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
