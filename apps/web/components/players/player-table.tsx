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
import type { Player } from '@/lib/types/player';
import { resolveAge } from '@/lib/types/player';

export type PlayerSort = 'name-asc' | 'name-desc' | 'age-asc' | 'age-desc';

export const PLAYER_SORT_LABELS: Record<PlayerSort, string> = {
  'name-asc': 'Nama A–Z',
  'name-desc': 'Nama Z–A',
  'age-asc': 'Termuda dulu',
  'age-desc': 'Tertua dulu',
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
  const calculateAge = (player: Player) => resolveAge(player) ?? '-';

  return (
    <div className={bare ? undefined : 'rounded-xl border border-border bg-card'}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Player</TableHead>
            <TableHead>Number</TableHead>
            <TableHead>Position</TableHead>
            <TableHead>Age</TableHead>
            <TableHead>Preferred Foot</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[130px] text-right">
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'sm' }),
                    'h-7 gap-1.5 px-2 text-xs'
                  )}
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  {PLAYER_SORT_LABELS[sort]}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onSortChange('name-asc')}>
                    Nama A–Z
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSortChange('name-desc')}>
                    Nama Z–A
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSortChange('age-asc')}>
                    Umur: Termuda → Tertua
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSortChange('age-desc')}>
                    Umur: Tertua → Termuda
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
                Tidak ada pemain ditemukan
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
                  {player.preferred_foot ? (
                    <span className="capitalize text-muted-foreground">
                      {player.preferred_foot}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell>
                  {player.status === 'active' ? (
                    <Badge variant="default">Active</Badge>
                  ) : player.status === 'free' ? (
                    <Badge variant="outline">Free Agent</Badge>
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
                        <span className="sr-only">Open menu</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            onRowClick?.(player);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                          Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(player);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(player);
                          }}
                          className="text-danger focus:text-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <button
                      type="button"
                      title="Lihat Detail"
                      aria-label="Lihat detail pemain"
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
