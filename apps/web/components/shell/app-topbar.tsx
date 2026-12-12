"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { cn } from "cn";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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
import { navLabel } from "@/lib/navigation";

interface AppTopbarProps {
  user: User;
  actions?: ReactNode;
  onLogout: () => void;
}

function useCrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  return segments.map((segment, index) => ({
    label: navLabel(segment),
    href: `/${segments.slice(0, index + 1).join("/")}`,
    isLast: index === segments.length - 1,
  }));
}

export function AppTopbar({ user, actions, onLogout }: AppTopbarProps) {
  const crumbs = useCrumbs();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-[var(--z-topbar)] flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-7">
      <nav aria-label="Breadcrumb" className="min-w-0">
        <Breadcrumb>
          <BreadcrumbList>
            {crumbs.map((crumb, index) => (
              <Fragment key={crumb.href}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {crumb.isLast ? (
                    <BreadcrumbPage className="font-medium text-foreground">
                      {crumb.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href={crumb.href} />}>{crumb.label}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        {actions}
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Menu akun"
            className={cn(
              "flex items-center gap-1.5 rounded-full p-1 transition-colors duration-150",
              "hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-ring",
            )}
          >
            <Avatar>
              <AvatarFallback className="bg-surface-elevated text-xs font-semibold text-primary">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <ChevronDown aria-hidden className="h-3.5 w-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <span className="block truncate text-sm font-medium">{user.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => router.push("/settings")}
              className="gap-2"
            >
              <Settings aria-hidden className="h-4 w-4" />
              Pengaturan
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onLogout}
              className="gap-2 text-destructive focus:text-destructive"
            >
              <LogOut aria-hidden className="h-4 w-4" />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
