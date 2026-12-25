"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { BackLink } from "@/components/back-link";
import { MediaFields } from "@/components/media/media-fields";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { RequireRoles } from "@/components/require-roles";
import { FormRequiredNote, RequiredMark } from "@/components/required-mark";
import { SubjectWishDialog } from "@/components/subjects/subject-wish-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useMediaUploads } from "@/hooks/use-media-uploads";
import {
  createHelpRequest,
  getLastRequestLevel,
  type HelpRequestFormValues,
  helpRequestFormSchema,
  MAX_LEVEL_LENGTH,
  requestErrorMessage,
} from "@/lib/requests";
import { listSubjects } from "@/lib/subjects";
import { errorToast } from "@/lib/toast";

export default function NewHelpRequestPage() {
  return (
    <RequireRoles roles={["STUDENT", "TEACHER", "ADMIN"]}>
      <NewRequestForm />
    </RequireRoles>
  );
}

function NewRequestForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [wishOpen, setWishOpen] = useState(false);

  const subjectsQuery = useQuery({
    queryKey: ["subjects"],
    queryFn: () => listSubjects(),
    retry: false,
  });

  const form = useForm<HelpRequestFormValues>({
    resolver: zodResolver(helpRequestFormSchema),
    defaultValues: {
      subjectId: "",
      topic: "",
      level: "",
      details: "",
      links: [],
    },
  });
  const links = useFieldArray({ control: form.control, name: "links" });
  const media = useMediaUploads();

  // Remember the level from the last request. It's editable like any other
  // field, and if the learner cleared it last time there is nothing to
  // prefill — an older value must not resurface.
  const lastLevelQuery = useQuery({
    queryKey: ["requests", "last-level"],
    queryFn: getLastRequestLevel,
  });
  const lastLevel = lastLevelQuery.data?.level ?? null;
  const [levelPrefilled, setLevelPrefilled] = useState(false);
  const { setValue, getFieldState } = form;
  useEffect(() => {
    if (!lastLevel || getFieldState("level").isDirty) return;
    setValue("level", lastLevel, { shouldDirty: false });
    setLevelPrefilled(true);
  }, [lastLevel, getFieldState, setValue]);

  const createMutation = useMutation({
    mutationFn: createHelpRequest,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["requests"] });
      toast.success("Request sent for review.");
      router.push(`/requests/${created.id}`);
    },
    onError: (error) =>
      errorToast(requestErrorMessage(error, "Could not send request.")),
  });

  return (
    <PageShell width="narrow">
      <BackLink href="/dashboard">Back to dashboard</BackLink>
      <PageHeader
        eyebrow="New request"
        title="Request help"
        description="Add at least one of: a description, a link, a photo, or a voice note."
      />

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((values) => {
            const details = values.details.trim();
            const links = values.links.map((link) => ({ url: link.url }));
            const hasMedia = media.readyIds.length > 0;

            if (!details && links.length === 0 && !hasMedia) {
              form.setError("details", {
                type: "manual",
                message: "Add a description, a link, a photo, or a voice note.",
              });
              return;
            }
            if (media.counts.audio > 0 && !details) {
              form.setError("details", {
                type: "manual",
                message: "Add a short written summary with your voice note.",
              });
              return;
            }

            createMutation.mutate({
              subjectId: values.subjectId,
              topic: values.topic,
              level: values.level || undefined,
              details: details || undefined,
              links,
              mediaIds: media.readyIds,
            });
          })}
          className="flex flex-col gap-4"
        >
          <Card>
            <CardContent className="flex flex-col gap-4">
              <FormRequiredNote />
              <Controller
                name="subjectId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="request-subject">
                      Subject <RequiredMark />
                    </FieldLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={subjectsQuery.isPending}
                    >
                      <SelectTrigger
                        id="request-subject"
                        aria-invalid={fieldState.invalid}
                        className="w-full"
                      >
                        <SelectValue
                          placeholder={
                            subjectsQuery.isPending
                              ? "Loading subjects…"
                              : "Choose a subject"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {(subjectsQuery.data ?? []).map((subject) => (
                          <SelectItem key={subject.id} value={subject.id}>
                            {subject.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                    {subjectsQuery.isError ? (
                      <p className="text-sm text-destructive">
                        Couldn&apos;t load subjects.{" "}
                        <button
                          type="button"
                          className="font-medium underline underline-offset-4"
                          onClick={() => subjectsQuery.refetch()}
                        >
                          Try again
                        </button>
                      </p>
                    ) : null}
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="h-auto self-start px-0 text-muted-foreground"
                      onClick={() => setWishOpen(true)}
                    >
                      Can&apos;t find your subject? Tell us
                    </Button>
                  </Field>
                )}
              />
              <Controller
                name="topic"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="request-topic">
                      Topic <RequiredMark />
                    </FieldLabel>
                    <Input
                      {...field}
                      id="request-topic"
                      placeholder="e.g. Differentiation"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="level"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="request-level">Level</FieldLabel>
                    <Input
                      {...field}
                      id="request-level"
                      maxLength={MAX_LEVEL_LENGTH}
                      placeholder="e.g. SHS 2, university year 1"
                      aria-invalid={fieldState.invalid}
                    />
                    {levelPrefilled && !form.formState.dirtyFields.level ? (
                      <p className="text-xs text-muted-foreground">
                        Prefilled from your last request — update it if
                        it&apos;s changed.
                      </p>
                    ) : null}
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="details"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="request-details">
                      Tell us more
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id="request-details"
                      rows={5}
                      placeholder="What have you tried? Where exactly do you get stuck?"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <MediaFields media={media} />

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
                            aria-label={`Link ${index + 1} URL`}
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

              <Button
                type="submit"
                disabled={createMutation.isPending || media.busy}
              >
                {media.busy
                  ? "Waiting for uploads…"
                  : createMutation.isPending
                    ? "Sending…"
                    : "Send request"}
              </Button>
            </CardContent>
          </Card>
        </form>
      </Form>

      <SubjectWishDialog open={wishOpen} onOpenChange={setWishOpen} />
    </PageShell>
  );
}
