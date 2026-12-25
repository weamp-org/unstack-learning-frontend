import { z } from "zod";

import api, { apiErrorMessage } from "./api";
import type { MediaAttachment } from "./media";
import type { Subject } from "./subjects";

export interface HelpLink {
  id: string;
  requestId: string;
  url: string;
}

export interface HelpRequest {
  id: string;
  learnerId: string;
  subjectId: string;
  topic: string;
  /** Optional class/level the learner was in when asking ("SHS 2"). */
  level: string | null;
  details: string | null;
  status: HelpRequestStatus;
  teacherId: string | null;
  createdAt: string;
  updatedAt: string;
  subject: Subject;
  links: HelpLink[];
  /** Signed URLs on detail/mine; queue rows only carry id and kind. */
  media?: MediaAttachment[];
  learner?: { id: string; name: string; school?: string | null };
  teacher?: {
    id: string;
    name: string;
    bio: string | null;
    imageUrl: string | null;
  } | null;
  session?: HelpSession | null;
  feedback?: HelpFeedback | null;
  /** Queue only: false when no teacher has claimed this request's subject. */
  hasTeacher?: boolean;
}

export type HelpRequestStatus = "OPEN" | "ACCEPTED" | "CLOSED";

export interface HelpSession {
  id: string;
  requestId: string;
  sessionUrl: string | null;
  scheduledAt: string | null;
  // Server keeps MANUAL|GOOGLE for history; links are manual until further
  // notice — any meeting platform works.
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface HelpFeedback {
  id: string;
  requestId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HelpRequestMessage {
  id: string;
  requestId: string;
  authorId: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string };
}

const linkSchema = z.object({
  url: z.string().url("Enter a valid URL.").max(2048, "URL is too long."),
});

export const MAX_LEVEL_LENGTH = 60;

export const levelSchema = z
  .string()
  .trim()
  .max(
    MAX_LEVEL_LENGTH,
    `Level must be ${MAX_LEVEL_LENGTH} characters or fewer.`,
  );

export const helpRequestFormSchema = z.object({
  subjectId: z.string().min(1, "Choose a subject."),
  topic: z
    .string()
    .min(1, "Give your request a topic.")
    .max(120, "Topic must be 120 characters or fewer."),
  level: levelSchema,
  // Optional: context can come from links, photos, or a voice note. The form
  // enforces "at least one" and "audio needs a written summary".
  details: z
    .string()
    .trim()
    .max(5000, "Details must be 5000 characters or fewer."),
  links: z.array(linkSchema).max(3, "At most 3 links."),
});

export type HelpRequestFormValues = z.infer<typeof helpRequestFormSchema>;

export interface CreateHelpRequestInput {
  subjectId: string;
  topic: string;
  level?: string;
  details?: string;
  links?: { url: string }[];
  mediaIds?: string[];
}

export async function createHelpRequest(
  input: CreateHelpRequestInput,
): Promise<HelpRequest> {
  const { data } = await api.post<HelpRequest>("/requests", input);
  return data;
}

/** Level from the learner's most recent request, for prefilling the next one. */
export async function getLastRequestLevel(): Promise<{
  level: string | null;
}> {
  const { data } = await api.get<{ level: string | null }>(
    "/requests/me/last-level",
  );
  return data;
}

export async function listMyHelpRequests(): Promise<HelpRequest[]> {
  const { data } = await api.get<HelpRequest[]>("/requests/me");
  return data;
}

export async function getHelpRequest(id: string): Promise<HelpRequest> {
  const { data } = await api.get<HelpRequest>(`/requests/${id}`);
  return data;
}

export async function listRequestQueue(): Promise<HelpRequest[]> {
  const { data } = await api.get<HelpRequest[]>("/requests/queue");
  return data;
}

export async function acceptHelpRequest(
  id: string,
  input?: { sessionUrl?: string; scheduledAt?: string },
): Promise<HelpRequest> {
  const { data } = await api.patch<HelpRequest>(
    `/requests/${id}/accept`,
    input ?? {},
  );
  return data;
}

export async function declineHelpRequest(
  id: string,
): Promise<{ id: string; declined: boolean }> {
  const { data } = await api.patch<{ id: string; declined: boolean }>(
    `/requests/${id}/decline`,
  );
  return data;
}

export async function closeHelpRequest(id: string): Promise<HelpRequest> {
  const { data } = await api.patch<HelpRequest>(`/requests/${id}/close`);
  return data;
}

export async function updateHelpRequest(
  id: string,
  input: {
    topic?: string;
    level?: string;
    details?: string;
    links?: { url: string }[];
  },
): Promise<HelpRequest> {
  const { data } = await api.patch<HelpRequest>(`/requests/${id}`, input);
  return data;
}

export async function upsertFeedback(
  id: string,
  input: { rating: number; comment?: string },
): Promise<HelpFeedback> {
  const { data } = await api.post<HelpFeedback>(
    `/requests/${id}/feedback`,
    input,
  );
  return data;
}

export async function getFeedback(id: string): Promise<HelpFeedback> {
  const { data } = await api.get<HelpFeedback>(`/requests/${id}/feedback`);
  return data;
}

export async function listMessages(id: string): Promise<HelpRequestMessage[]> {
  const { data } = await api.get<HelpRequestMessage[]>(
    `/requests/${id}/messages`,
  );
  return data;
}

export async function sendMessage(
  id: string,
  body: string,
): Promise<HelpRequestMessage> {
  const { data } = await api.post<HelpRequestMessage>(
    `/requests/${id}/messages`,
    { body },
  );
  return data;
}

export const feedbackFormSchema = z.object({
  rating: z
    .number({ message: "Choose a rating." })
    .int()
    .min(1, "Rating must be at least 1.")
    .max(5, "Rating must be at most 5."),
  comment: z
    .string()
    .max(1000, "Comment must be 1000 characters or fewer.")
    .optional(),
});

export type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;

export async function updateHelpSession(
  id: string,
  input: { sessionUrl?: string | null; scheduledAt?: string | null },
): Promise<HelpRequest> {
  const { data } = await api.patch<HelpRequest>(
    `/requests/${id}/session`,
    input,
  );
  return data;
}

/** Default prep buffer between accepting and meeting, in minutes. */
export const SESSION_LEAD_MINUTES = 15;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Format a Date as a browser-local datetime-local input value. */
export function toDateTimeLocal(value: Date): string {
  return (
    `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}` +
    `T${pad(value.getHours())}:${pad(value.getMinutes())}`
  );
}

/** Prefill for the session time: now plus the prep buffer. */
export function defaultSessionTime(from = new Date()): string {
  return toDateTimeLocal(
    new Date(from.getTime() + SESSION_LEAD_MINUTES * 60_000),
  );
}

export function requestErrorMessage(error: unknown, fallback: string): string {
  return apiErrorMessage(error, fallback);
}
