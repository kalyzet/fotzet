'use client';

import { ChevronDown, Users } from 'lucide-react';
import { cn } from 'cn';
import { ClubLogo } from '@/components/clubs/club-logo';
import { PlayerTable, type PlayerSort } from './player-table';
import { useT } from '@/lib/i18n/language-context';
import type { Player } from '@/lib/types/player';

export interface PlayerGroup {
  /** Kunci stabil: 'free' untuk Free Agent, 'club:{id}' untuk klub. */
  key: string;
  label: string;
  players: Player[];
  logoPath: string | null;
  isFree: boolean;
}

interface PlayerGroupListProps {
  groups: PlayerGroup[];
  openKeys: ReadonlySet<string>;
  onToggle: (key: string) => void;
  onEdit: (player: Player) => void;
  onDelete: (player: Player) => void;
  onRowClick: (player: Player) => void;
  sort: PlayerSort;
  onSortChange: (sort: PlayerSort) => void;
}

export function PlayerGroupList({
  groups,
  openKeys,
  onToggle,
  onEdit,
  onDelete,
  onRowClick,
  sort,
  onSortChange,
}: PlayerGroupListProps) {
  const t = useT();
  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const open = openKeys.has(group.key);
        return (
          <div key={group.key} className="overflow-hidden rounded-xl border border-border bg-card">
            <button
              type="button"
              onClick={() => onToggle(group.key)}
              aria-expanded={open}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-elevated/50"
            >
              {group.isFree ? (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-primary ring-1 ring-border">
                  <Users className="h-4 w-4" />
                </span>
              ) : (
                <ClubLogo
                  name={group.label}
                  logoPath={group.logoPath}
                  size="sm"
                  className="shrink-0 ring-1 ring-border"
                />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                  {group.label}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {t('clubs.detail.playerCount', { count: group.players.length })}
                </span>
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                  open && 'rotate-180'
                )}
              />
            </button>
            {open && (
              <div className="border-t border-border p-3">
                <PlayerTable
                  players={group.players}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onRowClick={onRowClick}
                  bare
                  sort={sort}
                  onSortChange={onSortChange}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
