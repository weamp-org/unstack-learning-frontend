"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import {
  BellIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  ClipboardListIcon,
  DownloadIcon,
  HandHelpingIcon,
  HouseIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  type LucideIcon,
  MenuIcon,
  SettingsIcon,
  ShapesIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { InstallGuideDialog } from "@/components/install-guide-dialog";
import { NavSheet, NavSheetButton, NavSheetLink } from "@/components/nav-sheet";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInstallAction } from "@/hooks/use-install-action";
import { useInstallState } from "@/hooks/use-install-state";
import { unreadNotificationsCount } from "@/lib/notifications";
import { fetchCurrentUser } from "@/lib/users";

type NavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

const NOTIFICATIONS_HREF = "/notifications";

const LEARN_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", Icon: HouseIcon },
  { href: NOTIFICATIONS_HREF, label: "Notifications", Icon: BellIcon },
  { href: "/subjects", label: "Browse subjects", Icon: LibraryIcon },
  { href: "/requests/new", label: "Request help", Icon: HandHelpingIcon },
  { href: "/requests/me", label: "My requests", Icon: InboxIcon },
];

const TEACH_ITEMS: NavItem[] = [
  { href: "/teacher/requests", label: "Review queue", Icon: ClipboardListIcon },
  { href: "/teacher/subjects", label: "Your subjects", Icon: BookOpenIcon },
  {
    href: "/teacher/availability",
    label: "Your availability",
    Icon: CalendarDaysIcon,
  },
];

const ADMIN_ITEMS: NavItem[] = [
  { href: "/admin/overview", label: "Overview", Icon: LayoutDashboardIcon },
  { href: "/admin/subjects", label: "Manage subjects", Icon: ShapesIcon },
  { href: "/admin/users", label: "Manage users", Icon: UsersIcon },
];

const SETTINGS_ITEM: NavItem = {
  href: "/settings",
  label: "Settings",
  Icon: SettingsIcon,
};

/**
 * The bell used to live beside the nav as its own header button and the header
 * ran out of room on narrow screens. The count moves in here: the trigger
 * carries the dot and the Notifications row carries the number.
 */
function UnreadBadge({ unread }: { unread: number }) {
  return (
    <span
      aria-hidden="true"
      // The item's focus descendant rule repaints every child in
      // accent-foreground; keep the badge's own contrast.
      className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground!"
    >
      {unread > 99 ? "99+" : unread}
    </span>
  );
}

function DropdownGroup({
  label,
  items,
  pathname,
  unread,
}: {
  label: string;
  items: NavItem[];
  pathname: string;
  unread: number;
}) {
  return (
    <>
      <DropdownMenuLabel>{label}</DropdownMenuLabel>

      {items.map(({ href, label: itemLabel, Icon }) => (
        <DropdownMenuItem key={href} asChild>
          <Link
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="aria-[current=page]:font-medium"
          >
            <Icon aria-hidden="true" />
            {itemLabel}
            {href === NOTIFICATIONS_HREF && unread > 0 ? (
              <UnreadBadge unread={unread} />
            ) : null}
          </Link>
        </DropdownMenuItem>
      ))}
    </>
  );
}

function SheetGroup({
  label,
  items,
  pathname,
  unread,
  onSelect,
}: {
  label: string;
  items: NavItem[];
  pathname: string;
  unread: number;
  onSelect: () => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="px-2.5 text-xs font-medium text-muted-foreground">
        {label}
      </h2>

      {items.map(({ href, label: itemLabel, Icon }) => (
        <NavSheetLink
          key={href}
          href={href}
          active={pathname === href}
          onClick={onSelect}
        >
          <Icon aria-hidden="true" />
          {itemLabel}
          {href === NOTIFICATIONS_HREF && unread > 0 ? (
            <UnreadBadge unread={unread} />
          ) : null}
        </NavSheetLink>
      ))}
    </div>
  );
}

/**
 * The signed-in header's secondary destinations, behind one button.
 *
 * Follows Worth Knowing's header-menu pattern: the primary CTA stands alone
 * as the only filled control, and everything else lives here ordered by how
 * often it is reached for. Role-gated items omit themselves rather than
 * rendering disabled, because a greyed-out item reads as "not allowed" and
 * invites the reader to work out why.
 *
 * Both presentations read the same lists, so the dropdown on `sm` and up and
 * the drawer below it cannot drift apart. Only one of them is ever visible,
 * so the other never reaches the accessibility tree.
 */
export function HeaderMenu() {
  const { isSignedIn } = useUser();
  const pathname = usePathname();
  const { clientReady, standalone } = useInstallState();
  const { guideOpen, setGuideOpen, installing, startInstall } =
    useInstallAction();

  // Same ["me"] key the pages use, so this shares the cache instead of
  // firing its own copy of GET /users/me.
  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: fetchCurrentUser,
    enabled: isSignedIn === true,
    retry: false,
  });
  const role = meQuery.data?.role;
  const isTeacherLike = role === "TEACHER" || role === "ADMIN";
  const isAdmin = role === "ADMIN";

  // No tight poll — freshness comes from refetch on window focus plus
  // invalidation after read actions; the interval is only a backstop.
  const { data: unread = 0 } = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: unreadNotificationsCount,
    enabled: isSignedIn === true,
    refetchInterval: 5 * 60_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const triggerLabel =
    unread > 0 ? `Menu, ${unread} unread notifications` : "Menu";

  return (
    <>
      <div className="hidden sm:block">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={triggerLabel}
            >
              <MenuIcon aria-hidden="true" />
              {unread > 0 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary"
                />
              ) : null}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="min-w-56">
            <DropdownGroup
              label="Learn"
              items={LEARN_ITEMS}
              pathname={pathname}
              unread={unread}
            />

            {isTeacherLike ? (
              <>
                <DropdownMenuSeparator />
                <DropdownGroup
                  label="Teach"
                  items={TEACH_ITEMS}
                  pathname={pathname}
                  unread={unread}
                />
              </>
            ) : null}

            {isAdmin ? (
              <>
                <DropdownMenuSeparator />
                <DropdownGroup
                  label="Admin"
                  items={ADMIN_ITEMS}
                  pathname={pathname}
                  unread={unread}
                />
              </>
            ) : null}

            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <Link
                href={SETTINGS_ITEM.href}
                aria-current={
                  pathname === SETTINGS_ITEM.href ? "page" : undefined
                }
                className="aria-[current=page]:font-medium"
              >
                <SettingsIcon aria-hidden="true" />
                {SETTINGS_ITEM.label}
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="sm:hidden">
        <NavSheet triggerLabel={triggerLabel} title="Menu" unread={unread}>
          {({ close }) => (
            <nav aria-label="Main" className="flex flex-1 flex-col gap-5">
              <SheetGroup
                label="Learn"
                items={LEARN_ITEMS}
                pathname={pathname}
                unread={unread}
                onSelect={close}
              />

              {isTeacherLike ? (
                <SheetGroup
                  label="Teach"
                  items={TEACH_ITEMS}
                  pathname={pathname}
                  unread={unread}
                  onSelect={close}
                />
              ) : null}

              {isAdmin ? (
                <SheetGroup
                  label="Admin"
                  items={ADMIN_ITEMS}
                  pathname={pathname}
                  unread={unread}
                  onSelect={close}
                />
              ) : null}

              {/* Pinned to the bottom: the install row plus the one
                  destination that is about the account rather than the work. */}
              <div className="mt-auto flex flex-col gap-1 border-t border-border pt-2">
                {clientReady && !standalone ? (
                  // The sheet is the phone nav; this labeled row is the
                  // install entry point on every phone width, including below
                  // 360px where the header's install icon is hidden. Closing
                  // the sheet first lets the guide dialog mount cleanly.
                  <NavSheetButton
                    disabled={installing}
                    onClick={() => {
                      close();
                      void startInstall();
                    }}
                  >
                    <DownloadIcon aria-hidden="true" />
                    Install app
                  </NavSheetButton>
                ) : null}

                <NavSheetLink
                  href={SETTINGS_ITEM.href}
                  active={pathname === SETTINGS_ITEM.href}
                  onClick={close}
                >
                  <SettingsIcon aria-hidden="true" />
                  {SETTINGS_ITEM.label}
                </NavSheetLink>
              </div>
            </nav>
          )}
        </NavSheet>
      </div>

      {/* Outside the sheet so it survives the sheet unmounting when the row
          closes the drawer and opens the guide. */}
      <InstallGuideDialog open={guideOpen} onOpenChange={setGuideOpen} />
    </>
  );
}
