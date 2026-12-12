'use client';

import { cn } from 'cn';
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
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

interface PlayerTableProps {
  players: Player[];
  onEdit: (player: Player) => void;
  onDelete: (player: Player) => void;
  onRowClick?: (player: Player) => void;
}

export function PlayerTable({ players, onEdit, onDelete, onRowClick }: PlayerTableProps) {
  const calculateAge = (dateOfBirth: string | null) => {
    if (!dateOfBirth) return '-';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Player</TableHead>
            <TableHead>Number</TableHead>
            <TableHead>Position</TableHead>
            <TableHead>Age</TableHead>
            <TableHead>Preferred Foot</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[90px] text-right"></TableHead>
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
                  {calculateAge(player.date_of_birth)}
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
