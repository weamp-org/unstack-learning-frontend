import { z } from "zod";

import api, { apiErrorMessage } from "./api";

export type UserRole = "STUDENT" | "TEACHER" | "ADMIN";

export const USER_ROLES: UserRole[] = ["STUDENT", "TEACHER", "ADMIN"];

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Self-written intro shown to learners once the teacher accepts. */
  bio: string | null;
  /** Optional school name, shown only to the teacher assigned to a request. */
  school: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Must match MAX_BIO_LENGTH in the backend's UpdateProfileDto. */
export const MAX_BIO_LENGTH = 300;
/** Must match MAX_SCHOOL_LENGTH in the backend's UpdateProfileDto. */
export const MAX_SCHOOL_LENGTH = 100;

export const learnerDetailsSchema = z.object({
  school: z
    .string()
    .trim()
    .max(
      MAX_SCHOOL_LENGTH,
      `School must be ${MAX_SCHOOL_LENGTH} characters or fewer.`,
    ),
});

export type LearnerDetailsValues = z.infer<typeof learnerDetailsSchema>;

export const teacherIntroSchema = z.object({
  bio: z
    .string()
    .trim()
    .max(
      MAX_BIO_LENGTH,
      `Intro must be ${MAX_BIO_LENGTH} characters or fewer.`,
    ),
});

export type TeacherIntroValues = z.infer<typeof teacherIntroSchema>;

export async function fetchCurrentUser(): Promise<ManagedUser> {
  const { data } = await api.get<ManagedUser>("/users/me");
  return data;
}

export async function listUsers(params?: {
  q?: string;
  role?: UserRole;
}): Promise<ManagedUser[]> {
  const { data } = await api.get<ManagedUser[]>("/users", { params });
  return data;
}

export async function updateMyProfile(input: {
  bio?: string;
  school?: string;
}): Promise<ManagedUser> {
  const { data } = await api.patch<ManagedUser>("/users/me/profile", input);
  return data;
}

export async function updateUserRole(
  id: string,
  role: UserRole,
): Promise<ManagedUser> {
  const { data } = await api.patch<ManagedUser>(`/users/${id}/role`, {
    role,
  });
  return data;
}

export function userErrorMessage(error: unknown, fallback: string): string {
  return apiErrorMessage(error, fallback, { 403: "Only admins can do that." });
}
