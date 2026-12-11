"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "cn";
import { ChevronsLeft, ChevronsRight, Zap } from "lucide-react";
import { initials, type User } from "@/lib/auth";
import { clubNav, globalNav, type NavItem } from "@/lib/navigation";

export function AppSidebar({ user }: { user: User }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const clubMatch = pathname.match(/^\/clubs\/(\d+)/);
  const activeClubId = clubMatch ? Number(clubMatch[1]) : null;

  return (
    <aside
      className={cn(
        "sticky top-0 z-[var(--z-sidebar)] flex h-screen shrink-0 flex-col border-r border-border bg-background transition-[width] duration-200 ease-fotzet",
        collapsed ? "w-[76px]" : "w-[248px]",
      )}
    >
      <div
        className={cn(
          "flex h-[68px] items-center border-b border-border",
          collapsed ? "justify-center gap-1 px-2" : "justify-between px-4",
        )}
      >
        <Link
          href="/dashboard"
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="Fotzet — Dashboard"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Zap aria-hidden className="h-4 w-4" />
          </span>
          {!collapsed && <span className="truncate text-card-title font-semibold">Fotzet</span>}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Perluas sidebar" : "Perkecil sidebar"}
          className="rounded-md p-1.5 text-muted-foreground transition-colors duration-150 hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {collapsed ? (
            <ChevronsRight aria-hidden className="h-4 w-4" />
          ) : (
            <ChevronsLeft aria-hidden className="h-4 w-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3" aria-label="Navigasi utama">
        <p
          className={cn(
            "mb-2 px-3 text-[11px] font-medium tracking-wider text-text-muted uppercase",
            collapsed && "sr-only",
          )}
        >
          Global Workspace
        </p>
        <ul className="space-y-1">
          {globalNav.map((item) => {
            const active =
              item.href === "/clubs"
                ? pathname === item.href || pathname.startsWith(`${item.href}/`)
                : pathname === item.href;
            return <NavItemLink key={item.href} item={item} active={active} collapsed={collapsed} />;
          })}
        </ul>

        {activeClubId !== null && (
          <>
            <p
              className={cn(
                "mt-5 mb-2 px-3 text-[11px] font-medium tracking-wider text-text-muted uppercase",
                collapsed && "sr-only",
              )}
            >
              Club Workspace
            </p>
            <ul className="space-y-1">
              {clubNav(activeClubId).map((item) => (
                <NavItemLink
                  key={item.href}
                  item={item}
                  active={pathname === item.href}
                  collapsed={collapsed}
                />
              ))}
            </ul>
          </>
        )}
      </nav>

      <div className="border-t border-border p-3">
        <div
          className={cn("flex items-center gap-3 px-2 py-1.5", collapsed && "justify-center px-0")}
          title={collapsed ? `${user.name} — ${user.email}` : undefined}
        >
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-xs font-semibold text-primary"
          >
            {initials(user.name)}
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{user.name}</span>
              <span className="block truncate text-xs text-text-muted">{user.email}</span>
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}

function NavItemLink({
  item,
  active,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
}) {
  return (
    <li>
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        title={collapsed ? item.label : undefined}
        className={cn(
          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring",
          collapsed && "justify-center px-0",
          active
            ? "bg-surface-hover text-primary"
            : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
        )}
      >
        <item.icon aria-hidden className="h-4 w-4 shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    </li>
  );
}
