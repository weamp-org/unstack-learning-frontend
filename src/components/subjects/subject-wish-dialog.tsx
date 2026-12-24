"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormRequiredNote, RequiredMark } from "@/components/required-mark";
import { Button } from "@/components/ui/button";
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
import { apiErrorMessage } from "@/lib/api";
import {
  MAX_SUBJECT_WISH_LENGTH,
  type SubjectWishValues,
  subjectWishSchema,
  submitSubjectWish,
} from "@/lib/subjects";
import { errorToast } from "@/lib/toast";

interface SubjectWishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SubjectWishDialog({
  open,
  onOpenChange,
}: SubjectWishDialogProps) {
  const form = useForm<SubjectWishValues>({
    resolver: zodResolver(subjectWishSchema),
    defaultValues: { name: "" },
  });
  const { reset } = form;

  const mutation = useMutation({
    mutationFn: (values: SubjectWishValues) => submitSubjectWish(values.name),
    onSuccess: () => {
      toast.success("Thanks — we've noted that.");
      reset({ name: "" });
      onOpenChange(false);
    },
    onError: (error) =>
      errorToast(apiErrorMessage(error, "Could not send that.")),
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset({ name: "" });
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tell us what you need</DialogTitle>
          <DialogDescription>
            Can&apos;t find your subject? Tell us what you need help with.
            Knowing what learners need helps us decide what to add next.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="flex flex-col gap-4"
          >
            <FormRequiredNote />
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="subject-wish-name">
                    Subject <RequiredMark />
                  </FieldLabel>
                  <Input
                    {...field}
                    id="subject-wish-name"
                    maxLength={MAX_SUBJECT_WISH_LENGTH}
                    placeholder="e.g. Further Mathematics"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Sending…" : "Send"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
