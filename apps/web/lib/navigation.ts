import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Shield, Users } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** Global Workspace — DESIGN.md §4 */
export const globalNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Clubs", href: "/clubs", icon: Shield },
  { label: "Players", href: "/players", icon: Users },
];

/** Club Workspace — DESIGN.md §4 (item lain menyusul pada fase berikutnya) */
export function clubNav(clubId: number): NavItem[] {
  return [{ label: "Overview", href: `/clubs/${clubId}`, icon: LayoutDashboard }];
}

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  clubs: "Clubs",
  players: "Players",
  formations: "Formations",
  tactics: "Tactics",
};

export function navLabel(segment: string): string {
  return SEGMENT_LABELS[segment] ?? segment;
}
