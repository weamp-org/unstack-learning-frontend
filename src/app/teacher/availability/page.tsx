"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClockIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BackLink } from "@/components/back-link";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { RequireRoles } from "@/components/require-roles";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type AvailabilityWindowInput,
  availabilityErrorMessage,
  createOverride,
  deleteOverride,
  formatDuration,
  isValidTime,
  listMyAvailability,
  listMyOverrides,
  minutesBetween,
  overrideErrorMessage,
  replaceMyAvailability,
  WEEKDAYS,
} from "@/lib/availability";
import { formatWeekdayDate } from "@/lib/datetime";
import { errorToast } from "@/lib/toast";

const MINE_KEY = ["availability", "mine"];

interface DraftWindow {
  key: string;
  id: string | null;
  start: string;
  end: string;
}

type DraftWeek = Record<number, DraftWindow[]>;

function sameWindows(a: DraftWindow[], b: DraftWindow[]): boolean {
  if (a.length !== b.length) return false;
  const byId = new Map(b.map((window) => [window.id, window]));
  return a.every((window) => {
    const other = byId.get(window.id);
    return (
      other !== undefined &&
      other.start === window.start &&
      other.end === window.end
    );
  });
}

/**
 * Client-side guard before the atomic replace. The backend validates the same
 * rules, but catching them here keeps invalid drafts from round-tripping and
 * names the day and window that need attention.
 */
function validateDraft(draft: DraftWeek): string | null {
  for (const day of WEEKDAYS) {
    const ranges: { start: string; end: string }[] = [];
    for (const window of draft[day.value]) {
      if (!window.start || !window.end) {
        return `${day.label}: add both a start and end time.`;
      }
      if (!isValidTime(window.start) || !isValidTime(window.end)) {
        return `${day.label}: use 24-hour HH:MM times.`;
      }
      if (window.end <= window.start) {
        return `${day.label}: end time must be after start time.`;
      }
      ranges.push({ start: window.start, end: window.end });
    }
    ranges.sort((a, b) => a.start.localeCompare(b.start));
    let maxEnd = "";
    let maxWindow: { start: string; end: string } | null = null;
    for (const range of ranges) {
      if (maxEnd && range.start < maxEnd && maxWindow) {
        return `${day.label}: ${maxWindow.start}–${maxWindow.end} overlaps ${range.start}–${range.end}.`;
      }
      if (range.end > maxEnd) {
        maxEnd = range.end;
        maxWindow = range;
      }
    }
  }
  return null;
}

export default function TeacherAvailabilityPage() {
  return (
    <RequireRoles roles={["TEACHER", "ADMIN"]}>
      <AvailabilityManager />
    </RequireRoles>
  );
}

function AvailabilityManager() {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<DraftWeek | null>(null);

  const windowsQuery = useQuery({
    queryKey: MINE_KEY,
    queryFn: listMyAvailability,
    retry: false,
  });

  const saveMutation = useMutation({
    mutationFn: (windows: AvailabilityWindowInput[]) =>
      replaceMyAvailability(windows),
    onSuccess: async () => {
      // Wait for the fresh windows before dropping the draft; otherwise the
      // UI would briefly fall back to the stale server snapshot.
      await queryClient.invalidateQueries({ queryKey: MINE_KEY });
      setDraft(null);
      toast.success("Availability saved.");
    },
    onError: (error) =>
      errorToast(availabilityErrorMessage(error, "Could not save.")),
  });

  const server: DraftWeek = {};
  for (const day of WEEKDAYS) server[day.value] = [];
  for (const window of windowsQuery.data ?? []) {
    server[window.weekday]?.push({
      key: window.id,
      id: window.id,
      start: window.startTime,
      end: window.endTime,
    });
  }

  const current = draft ?? server;
  const dirty =
    draft !== null &&
    WEEKDAYS.some((day) => !sameWindows(current[day.value], server[day.value]));

  const weekMinutes = WEEKDAYS.reduce(
    (sum, day) =>
      sum +
      current[day.value].reduce(
        (daySum, window) =>
          daySum + (minutesBetween(window.start, window.end) ?? 0),
        0,
      ),
    0,
  );

  function updateRow(
    weekday: number,
    key: string,
    patch: Partial<DraftWindow>,
  ) {
    setDraft((prev) => {
      const base = prev ?? server;
      return {
        ...base,
        [weekday]: base[weekday].map((window) =>
          window.key === key ? { ...window, ...patch } : window,
        ),
      };
    });
  }

  function addRow(weekday: number) {
    setDraft((prev) => {
      const base = prev ?? server;
      return {
        ...base,
        [weekday]: [
          ...base[weekday],
          {
            key:
              typeof crypto !== "undefined" && "randomUUID" in crypto
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random()}`,
            id: null,
            start: "09:00",
            end: "17:00",
          },
        ],
      };
    });
  }

  function removeRow(weekday: number, key: string) {
    setDraft((prev) => {
      const base = prev ?? server;
      return {
        ...base,
        [weekday]: base[weekday].filter((window) => window.key !== key),
      };
    });
  }

  function handleSave() {
    if (draft === null) return;
    const error = validateDraft(draft);
    if (error) {
      errorToast(error);
      return;
    }
    const windows = WEEKDAYS.flatMap((day) =>
      draft[day.value].map((window) => ({
        weekday: day.value,
        startTime: window.start,
        endTime: window.end,
      })),
    );
    saveMutation.mutate(windows);
  }

  return (
    <PageShell width="narrow">
      <BackLink href="/dashboard">Back to dashboard</BackLink>
      <PageHeader
        eyebrow="Teaching"
        title="Your availability"
        description="Set the weekly hours you can help learners. Times are in Africa/Accra."
      />

      <Section title="Weekly schedule">
        {windowsQuery.isPending ? (
          <LoadingState label="Loading availability…" />
        ) : windowsQuery.isError ? (
          <ErrorState
            description="Couldn't load availability."
            action={
              <Button variant="outline" onClick={() => windowsQuery.refetch()}>
                Try again
              </Button>
            }
          />
        ) : (
          <>
            <Card>
              <CardContent>
                <div className="flex flex-col">
                  {WEEKDAYS.map((day) => {
                    const dayMinutes = current[day.value].reduce(
                      (sum, window) =>
                        sum + (minutesBetween(window.start, window.end) ?? 0),
                      0,
                    );
                    return (
                      <div
                        key={day.value}
                        className="flex flex-col gap-2 border-b py-3 last:border-b-0 sm:flex-row sm:gap-4"
                      >
                        <div className="w-full shrink-0 text-sm font-medium sm:w-24 sm:pt-1.5">
                          {day.label}
                          {dayMinutes > 0 ? (
                            <span className="font-normal text-muted-foreground">
                              {" "}
                              · {formatDuration(dayMinutes)}
                            </span>
                          ) : null}
                        </div>
                        <div className="flex flex-1 flex-col gap-2">
                          {current[day.value].length === 0 ? (
                            <span className="pt-1.5 text-sm text-muted-foreground">
                              Closed
                            </span>
                          ) : (
                            current[day.value].map((window) => (
                              <div
                                key={window.key}
                                className="flex flex-wrap items-center gap-2"
                              >
                                <Input
                                  type="time"
                                  value={window.start}
                                  onChange={(event) =>
                                    updateRow(day.value, window.key, {
                                      start: event.target.value,
                                    })
                                  }
                                  aria-label={`${day.label} start`}
                                  className="w-auto"
                                />
                                <span className="text-sm text-muted-foreground">
                                  –
                                </span>
                                <Input
                                  type="time"
                                  value={window.end}
                                  onChange={(event) =>
                                    updateRow(day.value, window.key, {
                                      end: event.target.value,
                                    })
                                  }
                                  aria-label={`${day.label} end`}
                                  className="w-auto"
                                />
                                <WindowDuration
                                  start={window.start}
                                  end={window.end}
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    removeRow(day.value, window.key)
                                  }
                                >
                                  Remove
                                </Button>
                              </div>
                            ))
                          )}
                          <div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => addRow(day.value)}
                            >
                              Add hours
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            <div className="flex flex-wrap items-center gap-3">
              {weekMinutes > 0 ? (
                <p className="text-sm text-muted-foreground">
                  Total {formatDuration(weekMinutes)} / week
                </p>
              ) : null}
              <Button
                disabled={!dirty || saveMutation.isPending}
                onClick={handleSave}
              >
                {saveMutation.isPending ? "Saving…" : "Save availability"}
              </Button>
            </div>
          </>
        )}
      </Section>

      <OverrideExceptions />
    </PageShell>
  );
}

function WindowDuration({ start, end }: { start: string; end: string }) {
  const minutes = minutesBetween(start, end);
  if (minutes === null) return null;
  return (
    <span className="text-sm text-muted-foreground">
      {formatDuration(minutes)}
    </span>
  );
}

function todayLocal(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function formatOverrideDate(date: string): string {
  // Noon anchor avoids the date shifting under the browser timezone.
  return formatWeekdayDate(new Date(`${date}T12:00:00`));
}

function OverrideExceptions() {
  const queryClient = useQueryClient();
  const [date, setDate] = useState(todayLocal());
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("17:00");
  const [kind, setKind] = useState<"AVAILABLE" | "UNAVAILABLE">("UNAVAILABLE");

  const overridesQuery = useQuery({
    queryKey: ["availability", "overrides"],
    queryFn: listMyOverrides,
    retry: false,
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["availability"] });
  }

  const createMutation = useMutation({
    mutationFn: () =>
      createOverride({ date, startTime: start, endTime: end, kind }),
    onSuccess: () => {
      invalidate();
      toast.success("Exception added.");
    },
    onError: (error) =>
      errorToast(overrideErrorMessage(error, "Could not add exception.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteOverride(id),
    onSuccess: () => {
      invalidate();
      toast.success("Exception removed.");
    },
    onError: (error) =>
      errorToast(overrideErrorMessage(error, "Could not remove exception.")),
  });

  return (
    <Section
      title="One-off exceptions"
      description="Busy during normally-open hours, or free outside them? Add a dated exception — it beats the weekly pattern for that day only, and disappears afterwards."
    >
      {overridesQuery.isPending ? (
        <LoadingState label="Loading exceptions…" />
      ) : overridesQuery.isError ? (
        <ErrorState
          description="Couldn't load exceptions."
          action={
            <Button variant="outline" onClick={() => overridesQuery.refetch()}>
              Try again
            </Button>
          }
        />
      ) : overridesQuery.data.length === 0 ? (
        <EmptyState
          icon={ClockIcon}
          title="No exceptions"
          description="Your weekly hours apply every day."
        />
      ) : (
        <div className="flex flex-col">
          {overridesQuery.data.map((override) => (
            <div
              key={override.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b py-2 last:border-b-0"
            >
              <span className="min-w-0 text-sm font-medium break-words">
                {formatOverrideDate(override.date)}
              </span>
              <span className="text-sm text-muted-foreground">
                {override.startTime} – {override.endTime}
              </span>
              <span className="text-sm text-muted-foreground">
                {override.kind === "AVAILABLE" ? "Available" : "Unavailable"}
              </span>
              <WindowDuration
                start={override.startTime}
                end={override.endTime}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteMutation.mutate(override.id)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="date"
          value={date}
          min={todayLocal()}
          onChange={(event) => setDate(event.target.value)}
          aria-label="Exception date"
          className="w-auto"
        />
        <Input
          type="time"
          value={start}
          onChange={(event) => setStart(event.target.value)}
          aria-label="Exception start"
          className="w-auto"
        />
        <span className="text-sm text-muted-foreground">–</span>
        <Input
          type="time"
          value={end}
          onChange={(event) => setEnd(event.target.value)}
          aria-label="Exception end"
          className="w-auto"
        />
        <Select
          value={kind}
          onValueChange={(value) =>
            setKind(value === "AVAILABLE" ? "AVAILABLE" : "UNAVAILABLE")
          }
        >
          <SelectTrigger size="sm" aria-label="Exception kind" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="UNAVAILABLE">Unavailable</SelectItem>
            <SelectItem value="AVAILABLE">Available</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          disabled={createMutation.isPending}
          onClick={() => createMutation.mutate()}
        >
          {createMutation.isPending ? "Adding…" : "Add exception"}
        </Button>
      </div>
    </Section>
  );
}
