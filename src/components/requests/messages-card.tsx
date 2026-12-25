"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquareIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/datetime";
import { listMessages, requestErrorMessage, sendMessage } from "@/lib/requests";
import { errorToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const MAX_MESSAGE_LENGTH = 2000;
const POLL_INTERVAL_MS = 15_000;

export function MessagesCard({
  requestId,
  meId,
  canPost,
}: {
  requestId: string;
  meId: string;
  /** False for admins, who can read the thread but not post. */
  canPost: boolean;
}) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");

  const messagesQuery = useQuery({
    queryKey: ["requests", requestId, "messages"],
    queryFn: () => listMessages(requestId),
    // No websockets: poll while the tab is visible so a reply shows up
    // without a manual refresh. React Query pauses this in background tabs.
    refetchInterval: POLL_INTERVAL_MS,
    retry: false,
  });

  const sendMutation = useMutation({
    mutationFn: (text: string) => sendMessage(requestId, text),
    onSuccess: () => {
      setBody("");
      queryClient.invalidateQueries({
        queryKey: ["requests", requestId, "messages"],
      });
    },
    onError: (error) =>
      errorToast(requestErrorMessage(error, "Could not send message.")),
  });

  const messages = messagesQuery.data ?? [];
  const trimmed = body.trim();
  const canSend = canPost && trimmed.length > 0 && !sendMutation.isPending;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    sendMutation.mutate(trimmed);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <MessageSquareIcon
              aria-hidden="true"
              className="size-4 text-primary"
            />
          </span>
          <div className="min-w-0 space-y-1">
            <CardTitle>Messages</CardTitle>
            <CardDescription>
              {canPost
                ? "Ask for more context or follow up — you'll both be notified."
                : "Read-only view of the learner–teacher thread."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {messagesQuery.isPending ? (
          <p className="text-sm text-muted-foreground">Loading messages…</p>
        ) : messagesQuery.isError ? (
          <p className="text-sm text-muted-foreground">
            Couldn&apos;t load messages.
          </p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No messages yet.
            {canPost ? " Start the conversation below." : ""}
          </p>
        ) : (
          <ol className="flex flex-col gap-3">
            {messages.map((message) => {
              const isMine = message.authorId === meId;
              return (
                <li
                  key={message.id}
                  className={cn(
                    "flex min-w-0 flex-col gap-1 rounded-lg border px-3 py-2.5",
                    isMine ? "border-primary/25 bg-primary/10" : "bg-muted/40",
                  )}
                >
                  <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {isMine ? "You" : message.author.name}
                    </span>
                    <span>{formatDateTime(message.createdAt)}</span>
                  </p>
                  <p className="text-sm break-words whitespace-pre-wrap">
                    {message.body}
                  </p>
                </li>
              );
            })}
          </ol>
        )}

        {canPost ? (
          <form
            onSubmit={submit}
            className={cn(
              "flex flex-col gap-2",
              messages.length > 0 && "border-t pt-4",
            )}
          >
            <Textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Write a message…"
              aria-label="Message"
              maxLength={MAX_MESSAGE_LENGTH}
              rows={3}
              disabled={sendMutation.isPending}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground tabular-nums">
                {body.length}/{MAX_MESSAGE_LENGTH}
              </span>
              <Button type="submit" disabled={!canSend}>
                {sendMutation.isPending ? "Sending…" : "Send"}
              </Button>
            </div>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
