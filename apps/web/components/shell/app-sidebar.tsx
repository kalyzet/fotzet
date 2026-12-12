"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap } from "lucide-react";
import { cn } from "cn";
import { clubNav, globalNav, type NavItem } from "@/lib/navigation";

export function AppSidebar() {
  const pathname = usePathname();
  const clubMatch = pathname.match(/^\/clubs\/(\d+)/);
  const activeClubId = clubMatch ? Number(clubMatch[1]) : null;

  return (
    <aside className="sticky top-0 z-[var(--z-sidebar)] flex h-screen w-[76px] shrink-0 flex-col items-center gap-1 rounded-2xl bg-card py-4 shadow-elevated ring-1 ring-foreground/10">
      <Link
        href="/dashboard"
        aria-label="Fotzet — Dashboard"
        className="group relative mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Zap aria-hidden className="h-5 w-5" />
        <Tooltip>Fotzet</Tooltip>
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-1 overflow-y-auto" aria-label="Navigasi utama">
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
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 rounded-md bg-popover px-2.5 py-1 text-xs font-medium whitespace-nowrap text-popover-foreground opacity-0 shadow-md ring-1 ring-foreground/10 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}
