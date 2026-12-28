"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { errorToast } from "@/lib/toast";
import {
  fetchCurrentUser,
  MAX_BIO_LENGTH,
  type TeacherIntroValues,
  teacherIntroSchema,
  updateMyProfile,
  userErrorMessage,
} from "@/lib/users";

export function TeacherIntroForm() {
  const queryClient = useQueryClient();
  const meQuery = useQuery({ queryKey: ["me"], queryFn: fetchCurrentUser });
  const me = meQuery.data;

  const form = useForm<TeacherIntroValues>({
    resolver: zodResolver(teacherIntroSchema),
    defaultValues: { bio: "" },
  });
  const { reset } = form;

  useEffect(() => {
    if (me) reset({ bio: me.bio ?? "" });
  }, [me, reset]);

  const mutation = useMutation({
    mutationFn: (values: TeacherIntroValues) =>
      updateMyProfile({ bio: values.bio }),
    onSuccess: () => {
      toast.success("Intro saved.");
      // The accepted-request card reads the teacher from the request cache.
      queryClient.invalidateQueries({ queryKey: ["me"] });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
    onError: (error) =>
      errorToast(userErrorMessage(error, "Could not save your intro.")),
  });

  // Only teachers have an intro to show learners.
  if (!me || me.role === "STUDENT") return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-semibold tracking-tight">
          Teacher intro
        </CardTitle>
        <CardDescription>
          Shown to the learner once you accept their request, so they know who
          they&apos;ll be meeting. Leave it blank to show only your name.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="flex flex-col gap-4"
          >
            <Controller
              name="bio"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="teacher-bio">About you</FieldLabel>
                  <Textarea
                    {...field}
                    id="teacher-bio"
                    rows={3}
                    maxLength={MAX_BIO_LENGTH}
                    placeholder="e.g. I teach calculus and physics, and I like to start from what you already know."
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Button
              type="submit"
              className="self-start"
              disabled={mutation.isPending || !form.formState.isDirty}
            >
              {mutation.isPending ? "Saving…" : "Save intro"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
