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
import { Input } from "@/components/ui/input";
import { errorToast } from "@/lib/toast";
import {
  fetchCurrentUser,
  type LearnerDetailsValues,
  learnerDetailsSchema,
  MAX_SCHOOL_LENGTH,
  updateMyProfile,
  userErrorMessage,
} from "@/lib/users";

export function LearnerDetailsForm() {
  const queryClient = useQueryClient();
  const meQuery = useQuery({ queryKey: ["me"], queryFn: fetchCurrentUser });
  const me = meQuery.data;

  const form = useForm<LearnerDetailsValues>({
    resolver: zodResolver(learnerDetailsSchema),
    defaultValues: { school: "" },
  });
  const { reset } = form;

  useEffect(() => {
    if (me) reset({ school: me.school ?? "" });
  }, [me, reset]);

  const mutation = useMutation({
    mutationFn: (values: LearnerDetailsValues) =>
      updateMyProfile({ school: values.school }),
    onSuccess: () => {
      toast.success("Learner details saved.");
      // Requests the teacher views include the learner's school.
      queryClient.invalidateQueries({ queryKey: ["me"] });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
    onError: (error) =>
      errorToast(
        userErrorMessage(error, "Could not save your learner details."),
      ),
  });

  // Only learners have learner details to set.
  if (me?.role !== "STUDENT") return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-semibold tracking-tight">
          Learner details
        </CardTitle>
        <CardDescription>
          Your school is shown only to the teacher who accepts your request, and
          helps admin see which schools we serve. Leave it blank to keep it
          private.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="flex flex-col gap-4"
          >
            <Controller
              name="school"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="learner-school">School</FieldLabel>
                  <Input
                    {...field}
                    id="learner-school"
                    maxLength={MAX_SCHOOL_LENGTH}
                    placeholder="e.g. Achimota School"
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
              {mutation.isPending ? "Saving…" : "Save details"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
