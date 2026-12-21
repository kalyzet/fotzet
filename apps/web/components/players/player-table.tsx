'use client';

import { cn } from 'cn';
import { ArrowUpDown, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlayerAvatar } from './player-avatar';
import { useT, type MessageKey } from '@/lib/i18n/language-context';
import { footLabel, type Player } from '@/lib/types/player';
import { resolveAge } from '@/lib/types/player';

export type PlayerSort = 'name-asc' | 'name-desc' | 'age-asc' | 'age-desc';

export const PLAYER_SORT_KEYS: Record<PlayerSort, MessageKey> = {
  'name-asc': 'players.sort.nameAsc',
  'name-desc': 'players.sort.nameDesc',
  'age-asc': 'players.sort.youngest',
  'age-desc': 'players.sort.oldest',
};

interface PlayerTableProps {
  players: Player[];
  onEdit: (player: Player) => void;
  onDelete: (player: Player) => void;
  onRowClick?: (player: Player) => void;
  /** Tanpa bungkus card — dipakai di dalam card grup yang sudah punya chrome. */
  bare?: boolean;
  sort: PlayerSort;
  onSortChange: (sort: PlayerSort) => void;
}

export function PlayerTable({
  players,
  onEdit,
  onDelete,
  onRowClick,
  bare = false,
  sort,
  onSortChange,
}: PlayerTableProps) {
  const t = useT();
  const calculateAge = (player: Player) => resolveAge(player) ?? '-';

  return (
    <div className={bare ? undefined : 'rounded-xl border border-border bg-card'}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('players.col.player')}</TableHead>
            <TableHead>{t('players.col.number')}</TableHead>
            <TableHead>{t('players.col.position')}</TableHead>
            <TableHead>{t('players.col.age')}</TableHead>
            <TableHead>{t('players.col.foot')}</TableHead>
            <TableHead>{t('players.col.status')}</TableHead>
            <TableHead className="w-[130px] text-right">
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'sm' }),
                    'h-7 gap-1.5 px-2 text-xs'
                  )}
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  {t(PLAYER_SORT_KEYS[sort])}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onSortChange('name-asc')}>
                    {t('players.sort.nameAsc')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSortChange('name-desc')}>
                    {t('players.sort.nameDesc')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSortChange('age-asc')}>
                    {t('players.sort.ageAscMenu')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSortChange('age-desc')}>
                    {t('players.sort.ageDescMenu')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {players.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                {t('players.noFound')}
              </TableCell>
            </TableRow>
          ) : (
            players.map((player) => (
              <TableRow
                key={player.id}
                className="cursor-pointer"
                onClick={() => onRowClick?.(player)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <PlayerAvatar
                      name={player.name}
                      photoPath={player.photo_path}
                      size="sm"
                    />
                    <div>
                      <div className="font-medium">{player.name}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-muted-foreground">
                  {player.jersey_number ?? '-'}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="font-mono">
                    {player.primary_position}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {calculateAge(player)}
                </TableCell>
                <TableCell>
                  <span className="text-muted-foreground">
                    {footLabel(player.preferred_foot, t)}
                  </span>
                </TableCell>
                <TableCell>
                  {player.status === 'active' ? (
                    <Badge variant="default">{t('status.active')}</Badge>
                  ) : player.status === 'free' ? (
                    <Badge variant="outline">{t('status.free')}</Badge>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'h-8 w-8')}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">{t('players.openMenu')}</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            onRowClick?.(player);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                          {t('players.viewDetailTitle')}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(player);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                          {t('common.edit')}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(player);
                          }}
                          className="text-danger focus:text-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                          {t('common.delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <button
                      type="button"
                      title={t('players.viewDetailTitle')}
                      aria-label={t('players.viewDetailAria')}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRowClick?.(player);
                      }}
                      className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'h-8 w-8 text-muted-foreground hover:text-foreground')}
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
