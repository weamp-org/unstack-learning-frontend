"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminOnly } from "@/components/admin-only";
import { BackLink } from "@/components/back-link";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserAvatar } from "@/components/user-avatar";
import { errorToast } from "@/lib/toast";
import {
  fetchCurrentUser,
  listUsers,
  type ManagedUser,
  USER_ROLES,
  type UserRole,
  updateUserRole,
  userErrorMessage,
} from "@/lib/users";

export default function AdminUsersPage() {
  return (
    <AdminOnly>
      <UsersManager />
    </AdminOnly>
  );
}

function UsersManager() {
  const queryClient = useQueryClient();
  const [draftQ, setDraftQ] = useState("");
  const [q, setQ] = useState("");
  const [role, setRole] = useState<"" | UserRole>("");

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: fetchCurrentUser,
  });

  const usersQuery = useQuery({
    queryKey: ["users", "admin", q, role],
    queryFn: () =>
      listUsers({
        ...(q ? { q } : {}),
        ...(role ? { role } : {}),
      }),
    retry: false,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      updateUserRole(id, role),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(`${user.name} is now ${user.role}.`);
    },
    onError: (error) =>
      errorToast(userErrorMessage(error, "Could not update role.")),
  });

  return (
    <PageShell>
      <BackLink href="/admin/overview">Back to overview</BackLink>
      <PageHeader
        eyebrow="Admin"
        title="Manage users"
        description="Search people and update their roles."
      />

      <form
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          setQ(draftQ.trim());
        }}
      >
        <Input
          value={draftQ}
          onChange={(event) => setDraftQ(event.target.value)}
          placeholder="Search by name or email"
          aria-label="Search users"
          className="min-w-0 flex-1"
        />
        <Button type="submit" variant="outline" className="shrink-0">
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [{ value: "", label: "All roles" }] as {
            value: "" | UserRole;
            label: string;
          }[]
        )
          .concat(
            USER_ROLES.map((value) => ({
              value,
              label: value[0] + value.slice(1).toLowerCase(),
            })),
          )
          .map((option) => (
            <Button
              key={option.value || "all"}
              variant={role === option.value ? "default" : "outline"}
              size="sm"
              aria-pressed={role === option.value}
              onClick={() => setRole(option.value)}
            >
              {option.label}
            </Button>
          ))}
      </div>

      {usersQuery.isPending ? (
        <LoadingState label="Loading users…" rows={3} />
      ) : usersQuery.isError ? (
        <ErrorState
          title="Couldn't load users"
          description="Check your connection and try again."
          action={
            <Button variant="outline" onClick={() => usersQuery.refetch()}>
              Try again
            </Button>
          }
        />
      ) : usersQuery.data.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users found"
          description="Try a different search or role filter."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDraftQ("");
                setQ("");
                setRole("");
              }}
            >
              Clear search and filters
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {usersQuery.data.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isSelf={user.id === meQuery.data?.id}
              disabled={updateMutation.isPending}
              onRoleChange={(nextRole) =>
                updateMutation.mutate({ id: user.id, role: nextRole })
              }
            />
          ))}
        </ul>
      )}
    </PageShell>
  );
}

function UserRow({
  user,
  isSelf,
  disabled,
  onRoleChange,
}: {
  user: ManagedUser;
  isSelf: boolean;
  disabled: boolean;
  onRoleChange: (role: UserRole) => void;
}) {
  return (
    <li>
      <Card>
        <CardHeader className="flex flex-row items-center gap-3">
          <UserAvatar name={user.name} className="size-10 text-sm" />
          <div className="min-w-0 space-y-0.5">
            <CardTitle className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="break-words">{user.name}</span>
              {isSelf ? (
                <span className="inline-flex shrink-0 items-center rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  You
                </span>
              ) : null}
            </CardTitle>
            <CardDescription className="break-all">
              {user.email}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-1.5 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <label
              htmlFor={`user-role-${user.id}`}
              className="text-muted-foreground"
            >
              Role
            </label>
            <Select
              value={user.role}
              disabled={disabled || isSelf}
              onValueChange={(value) => onRoleChange(value as UserRole)}
            >
              <SelectTrigger
                id={`user-role-${user.id}`}
                size="sm"
                aria-label="Role"
                title={
                  isSelf ? "You cannot change your own role" : "Change role"
                }
                className="w-full sm:w-36"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {USER_ROLES.map((value) => (
                  <SelectItem key={value} value={value}>
                    {value[0] + value.slice(1).toLowerCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </li>
  );
}
