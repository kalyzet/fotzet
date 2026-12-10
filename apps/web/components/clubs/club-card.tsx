import Link from "next/link";
import { Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate, logoUrl, type Club } from "@/lib/clubs";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ClubCard({ club }: { club: Club }) {
  const logo = logoUrl(club.logo_path);

  return (
    <Link
      href={`/clubs/${club.id}`}
      className="group flex flex-col rounded-2xl bg-card p-5 ring-1 ring-foreground/10 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-elevated focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="flex items-start gap-3.5">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo}
            alt={`Logo ${club.name}`}
            className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-foreground/10"
          />
        ) : (
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-hover text-sm font-semibold text-primary"
          >
            {initials(club.name)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-card-title font-semibold group-hover:text-primary">
              {club.name}
            </h3>
          </div>
          <Badge variant="outline" className="mt-1.5">
            {club.category}
          </Badge>
        </div>
      </div>

      {club.description && (
        <p className="mt-3.5 line-clamp-2 text-sm text-muted-foreground">
          {club.description}
        </p>
      )}

      <p className="mt-4 border-t border-border pt-3 text-xs text-text-muted">
        Diperbarui {formatDate(club.updated_at)}
      </p>
    </Link>
  );
}

export function ClubCardSkeleton() {
  return (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10" aria-hidden>
      <div className="flex items-start gap-3.5">
        <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-surface-hover" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-2/3 animate-pulse rounded bg-surface-hover" />
          <div className="h-5 w-24 animate-pulse rounded-full bg-surface-hover" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-4 w-full animate-pulse rounded bg-surface-hover" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-surface-hover" />
      </div>
      <div className="mt-4 h-px animate-pulse bg-surface-hover" />
      <div className="mt-3 h-3 w-32 animate-pulse rounded bg-surface-hover" />
    </div>
  );
}

export function ClubPlaceholderIcon() {
  return <Shield aria-hidden className="h-5 w-5" />;
}
