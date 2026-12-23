'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Search, Filter, Users, ArrowRightLeft, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { PlayerTable, type PlayerSort } from '@/components/players/player-table';
import { PlayerGroupList, type PlayerGroup } from '@/components/players/player-group-list';
import { PlayerFormDialog } from '@/components/players/player-form-dialog';
import { PlayerDetailSheet } from '@/components/players/player-detail-sheet';
import { PlayerTableSkeleton } from '@/components/players/player-table-skeleton';
import { TransferDialog } from '@/components/players/transfer-dialog';
import { ExportPlayersDialog } from '@/components/players/export-players-dialog';
import { POSITIONS, resolveAge, type Player } from '@/lib/types/player';
import { useT } from '@/lib/i18n/language-context';
import type { TransferPlayerSchema } from '@/lib/validations/player';
import { getPlayers, createPlayer, updatePlayer, deletePlayer, transferPlayer as transferPlayerAPI } from '@/lib/api/players';
import { ApiError } from '@/lib/api';
import { fetchClubs, type Club } from '@/lib/clubs';
import type { CreatePlayerSchema } from '@/lib/validations/player';

export function PlayersContent() {
  const t = useT();
  const [players, setPlayers] = useState<Player[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState<string>('all');
  // Urutan tabel; berlaku untuk semua grup (dikirim ke tiap PlayerTable).
  const [sort, setSort] = useState<PlayerSort>('name-asc');
  // Kunci grup yang sedang terbuka (accordion); default semua tertutup.
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set());

  // Form dialog state
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Detail sheet state
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  // Transfer dialog state
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferPlayer, setTransferPlayer] = useState<Player | null>(null);
  const [isTransferring, setIsTransferring] = useState(false);

  // Export dialog state
  const [exportOpen, setExportOpen] = useState(false);

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPlayers = useCallback(() => {
    getPlayers()
      .then((data) => {
        setPlayers(data);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Failed to load players:', error);
        toast.error(t('players.loadFailed'), {
          description: error instanceof Error ? error.message : t('common.retry'),
        });
        setIsLoading(false);
      });
  }, [t]);

  const loadClubs = useCallback(() => {
    fetchClubs()
      .then((data) => setClubs(data))
      .catch(() => setClubs([]));
  }, []);

  // Fetch players & clubs on mount
  useEffect(() => {
    loadPlayers();
    loadClubs();
  }, [loadPlayers, loadClubs]);

  // Filter, search, dan sort — hasilnya dipakai grouping di bawah.
  const filteredPlayers = useMemo(() => {
    const result = players.filter((player) => {
      const matchesSearch = player.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesPosition =
        positionFilter === 'all' || player.primary_position === positionFilter;
      return matchesSearch && matchesPosition;
    });
    result.sort((a, b) => {
      switch (sort) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'age-asc':
        case 'age-desc': {
          const ageA = resolveAge(a);
          const ageB = resolveAge(b);
          // Tanpa umur (tanggal lahir & umur kunci kosong) selalu di bawah.
          if (ageA == null && ageB == null) return 0;
          if (ageA == null) return 1;
          if (ageB == null) return -1;
          return sort === 'age-asc' ? ageA - ageB : ageB - ageA;
        }
      }
    });
    return result;
  }, [players, searchQuery, positionFilter, sort]);

  // Kelompokkan pemain terfilter: Free Agent di paling atas, lalu per klub (A–Z).
  const groupedPlayers = useMemo<PlayerGroup[]>(() => {
    const free: Player[] = [];
    const byClub = new Map<number, Player[]>();
    for (const player of filteredPlayers) {
      if (player.club_id == null) {
        free.push(player);
        continue;
      }
      const list = byClub.get(player.club_id);
      if (list) list.push(player);
      else byClub.set(player.club_id, [player]);
    }

    const groups: PlayerGroup[] = [];
    if (free.length > 0) {
      groups.push({
        key: 'free',
        label: t('status.free'),
        players: free,
        logoPath: null,
        isFree: true,
      });
    }
    const clubGroups: PlayerGroup[] = [...byClub.entries()].map(([clubId, list]) => {
      const club = clubs.find((c) => c.id === clubId);
      return {
        key: `club:${clubId}`,
        label: club?.name ?? t('players.groupClubFallback', { id: clubId }),
        players: list,
        logoPath: club?.logo_path ?? null,
        isFree: false,
      };
    });
    clubGroups.sort((a, b) => a.label.localeCompare(b.label));
    return [...groups, ...clubGroups];
  }, [filteredPlayers, clubs, t]);

  const toggleGroup = useCallback((key: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const handleAddPlayer = () => {
    setEditingPlayer(null);
    setFormOpen(true);
  };

  const handleEditPlayer = (player: Player) => {
    setEditingPlayer(player);
    setFormOpen(true);
  };

  const handleDeletePlayer = (player: Player) => {
    setPlayerToDelete(player);
    setDeleteDialogOpen(true);
  };

  const handleRowClick = (player: Player) => {
    setSelectedPlayer(player);
    setDetailOpen(true);
  };

  const handleEditFromDetail = () => {
    if (selectedPlayer) {
      setDetailOpen(false);
      setEditingPlayer(selectedPlayer);
      setFormOpen(true);
    }
  };

  const handleTransferFromDetail = () => {
    if (selectedPlayer) {
      setDetailOpen(false);
      setTransferPlayer(selectedPlayer);
      setTransferOpen(true);
    }
  };

  const handleToolbarTransfer = () => {
    setTransferPlayer(null);
    setTransferOpen(true);
  };

  const handleTransferSubmit = async (playerId: number, data: TransferPlayerSchema) => {
    try {
      setIsTransferring(true);
      // Klub asal diturunkan backend; form hanya mengirim tujuan. 0 pada form
      // = Free Agent; API memakai null untuk tanpa klub.
      await transferPlayerAPI(playerId, {
        ...data,
        to_club_id: data.to_club_id === 0 ? null : data.to_club_id,
      });
      toast.success(t('players.transferred'), {
        description: t('players.transferredDesc'),
      });
      loadPlayers();
      setTransferOpen(false);
      setTransferPlayer(null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        throw error;
      }
      console.error('Failed to transfer player:', error);
      toast.error(t('players.transferFailed'), {
        description: error instanceof Error ? error.message : t('common.retry'),
      });
      throw error;
    } finally {
      setIsTransferring(false);
    }
  };

  const handleFormSubmit = async (data: CreatePlayerSchema) => {
    try {
      setIsSubmitting(true);
      if (editingPlayer) {
        const updated = await updatePlayer(editingPlayer.id, data);
        toast.success(t('players.updated'), {
          description: t('players.updatedDesc', { name: updated.name }),
        });
      } else {
        const created = await createPlayer(data);
        toast.success(t('players.created'), {
          description: t('players.createdDesc', { name: created.name }),
        });
        // Pemain baru otomatis Free Agent — buka grupnya supaya langsung terlihat.
        setOpenGroups((prev) => new Set(prev).add('free'));
      }
      loadPlayers();
      setFormOpen(false);
      setEditingPlayer(null);
    } catch (error) {
      console.error('Failed to save player:', error);
      toast.error(t('players.saveFailed'), {
        description: error instanceof Error ? error.message : t('common.retry'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!playerToDelete) return;

    try {
      setIsDeleting(true);
      await deletePlayer(playerToDelete.id);
      toast.success(t('players.deleted'), {
        description: t('players.deletedDesc', { name: playerToDelete.name }),
      });
      loadPlayers();
      setDeleteDialogOpen(false);
      setPlayerToDelete(null);
    } catch (error) {
      console.error('Failed to delete player:', error);
      toast.error(t('players.deleteFailed'), {
        description: error instanceof Error ? error.message : t('common.retry'),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const showEmptyState = !isLoading && players.length === 0;
  const showTable = !isLoading && players.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('players.title')}
        description={t('players.description')}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setExportOpen(true)}>
              <Download className="h-4 w-4" />
              {t('players.export')}
            </Button>
            <Button onClick={handleAddPlayer}>
              <Plus className="h-4 w-4" />
              {t('players.form.saveAdd')}
            </Button>
          </div>
        }
      />

      {/* Toolbar */}
      {showTable && (
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('players.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select value={positionFilter} onValueChange={(value) => setPositionFilter(value || 'all')}>
            <SelectTrigger className="w-45">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder={t('players.filterPosition')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('players.allPositions')}</SelectItem>
              {POSITIONS.map((pos) => (
                <SelectItem key={pos.value} value={pos.value}>
                  {t(pos.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            className="ml-auto"
            onClick={handleToolbarTransfer}
            disabled={players.length === 0}
          >
            <ArrowRightLeft className="h-4 w-4" />
            {t('players.transfer')}
          </Button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && <PlayerTableSkeleton />}

      {/* Empty State */}
      {showEmptyState && (
        <EmptyState
          icon={<Users className="h-12 w-12" />}
          title={t('empty.noPlayersTitle')}
          description={t('players.emptyDesc')}
          action={
            <Button onClick={handleAddPlayer}>
              <Plus className="h-4 w-4" />
              {t('players.form.saveAdd')}
            </Button>
          }
        />
      )}

      {/* Player Groups (Free Agent + per klub) */}
      {showTable && filteredPlayers.length > 0 && (
        <PlayerGroupList
          groups={groupedPlayers}
          openKeys={openGroups}
          onToggle={toggleGroup}
          onEdit={handleEditPlayer}
          onDelete={handleDeletePlayer}
          onRowClick={handleRowClick}
          sort={sort}
          onSortChange={setSort}
        />
      )}

      {/* Filter menghasilkan nol pemain — pesan kosong seperti tabel tunggal dulu */}
      {showTable && filteredPlayers.length === 0 && (
        <PlayerTable
          players={[]}
          onEdit={handleEditPlayer}
          onDelete={handleDeletePlayer}
          onRowClick={handleRowClick}
          sort={sort}
          onSortChange={setSort}
        />
      )}

      {/* Player Form Dialog */}
      <PlayerFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleFormSubmit}
        player={editingPlayer}
        isLoading={isSubmitting}
      />

      {/* Player Detail Sheet */}
      <PlayerDetailSheet
        player={selectedPlayer}
        clubs={clubs}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={handleEditFromDetail}
        onTransfer={handleTransferFromDetail}
      />

      {/* Transfer Dialog */}
      <TransferDialog
        player={transferPlayer}
        players={players}
        open={transferOpen}
        onOpenChange={setTransferOpen}
        onSubmit={handleTransferSubmit}
        isLoading={isTransferring}
        clubs={clubs}
      />

      {/* Export Dialog — cakupan selalu data mentah (tanpa filter tabel) */}
      <ExportPlayersDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        players={players}
        clubs={clubs}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('players.delete.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('players.delete.desc', { name: playerToDelete?.name ?? '' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-danger hover:bg-danger/90"
            >
              {isDeleting ? t('players.delete.deleting') : t('players.delete.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
