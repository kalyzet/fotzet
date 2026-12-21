"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Database, LogOut, Settings } from "lucide-react";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { initials, type User } from "@/lib/auth";
import { useT } from "@/lib/i18n/language-context";
import { clubNav, globalNav, type NavItem } from "@/lib/navigation";

interface AppSidebarProps {
  user: User;
  onLogout: () => void;
}

export function AppSidebar({ user, onLogout }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const clubMatch = pathname.match(/^\/clubs\/(\d+)/);
  const activeClubId = clubMatch ? Number(clubMatch[1]) : null;

  return (
    <aside className="sticky top-0 z-[var(--z-sidebar)] flex h-screen w-[76px] shrink-0 flex-col items-center gap-1 rounded-2xl bg-card py-4 shadow-elevated ring-1 ring-foreground/10">
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("sidebar.accountMenu")}
          className="group relative mb-4 flex h-10 w-10 items-center justify-center transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Image src="/icon.png" alt="Fotzet" width={32} height={32} unoptimized className="h-8 w-8 object-contain" />
          <Tooltip>{t("sidebar.accountWithName", { name: user.name })}</Tooltip>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" className="min-w-[220px] w-auto">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex items-center justify-between gap-3 font-normal py-2.5">
              <div className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{user.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-xs font-semibold text-primary ring-1 ring-border">
                {initials(user.name)}
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => router.push("/settings")}
            className="gap-2"
          >
            <Settings aria-hidden className="h-4 w-4" />
            {t("sidebar.settings")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => router.push("/database")}
            className="gap-2"
          >
            <Database aria-hidden className="h-4 w-4" />
            {t("sidebar.database")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onLogout}
            className="gap-2 text-destructive focus:text-destructive"
          >
            <LogOut aria-hidden className="h-4 w-4" />
            {t("sidebar.logout")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <nav className="flex flex-1 flex-col items-center gap-1" aria-label={t("sidebar.mainNavAria")}>
        <p className="sr-only">Global Workspace</p>
        {globalNav.map((item) => {
          const active =
            item.href === "/clubs"
              ? pathname === item.href || pathname.startsWith(`${item.href}/`)
              : pathname === item.href;
          return <NavItemLink key={item.href} item={item} active={active} />;
        })}

        {activeClubId !== null && (
          <>
            <p className="sr-only">Club Workspace</p>
            {clubNav(activeClubId).map((item) => (
              <NavItemLink key={item.href} item={item} active={pathname === item.href} />
            ))}
          </>
        )}
      </nav>
    </aside>
  );
}

function NavItemLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={item.label}
      className={cn(
        "group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring",
        active
          ? "bg-surface-hover text-primary"
          : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
      )}
    >
      <item.icon aria-hidden className="h-5 w-5 shrink-0" />
      <Tooltip>{item.label}</Tooltip>
    </Link>
  );
}

function Tooltip({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 invisible -translate-y-1/2 opacity-0 rounded-md bg-popover px-2.5 py-1 text-xs font-medium whitespace-nowrap text-popover-foreground shadow-md ring-1 ring-foreground/10 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}
