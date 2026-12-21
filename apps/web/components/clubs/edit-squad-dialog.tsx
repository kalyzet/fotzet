'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PlayerAvatar } from '@/components/players/player-avatar';
import { updateSquad, type SquadEntryInput } from '@/lib/api/players';
import type { Player } from '@/lib/types/player';
import { ApiError } from '@/lib/api';
import { useT } from '@/lib/i18n/language-context';

interface EditSquadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clubId: number;
  squad: Player[];
  onSuccess: () => void;
}

interface SquadRowState {
  player_id: number;
  name: string;
  photo_path: string | null;
  primary_position: string;
  jersey_number: string;
  captain_order: string;
}

export function EditSquadDialog({
  open,
  onOpenChange,
  clubId,
  squad,
  onSuccess,
}: EditSquadDialogProps) {
  const [rows, setRows] = useState<SquadRowState[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const t = useT();

  // Reset rows saat dialog dibuka atau squad berubah — pola resmi React
  // "adjusting state during render" (pengganti useEffect yang melanggar
  // react-hooks/set-state-in-effect); perilaku identik dengan versi lama.
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevSquad, setPrevSquad] = useState(squad);
  if (open !== prevOpen || squad !== prevSquad) {
    setPrevOpen(open);
    setPrevSquad(squad);
    if (open) {
      setRows(
        squad.map((p) => ({
          player_id: p.id,
          name: p.name,
          photo_path: p.photo_path,
          primary_position: p.primary_position,
          jersey_number: p.jersey_number !== null && p.jersey_number !== undefined ? String(p.jersey_number) : '',
          captain_order: p.captain_order !== null && p.captain_order !== undefined ? String(p.captain_order) : '0',
        }))
      );
    }
  }

  const updateRow = (playerId: number, field: 'jersey_number' | 'captain_order', value: string) => {
    setRows((prev) =>
      prev.map((r) => (r.player_id === playerId ? { ...r, [field]: value } : r))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation for duplicates
    const jerseys = new Map<number, string>();
    const captains = new Map<number, string>();

    for (const r of rows) {
      if (r.jersey_number.trim() !== '') {
        const j = parseInt(r.jersey_number, 10);
        if (isNaN(j) || j < 1 || j > 99) {
          toast.error(t('clubs.squad.jerseyRange', { name: r.name }));
          return;
        }
        if (jerseys.has(j)) {
          toast.error(t('clubs.squad.jerseyDuplicate', { j, a: r.name, b: jerseys.get(j) ?? '' }));
          return;
        }
        jerseys.set(j, r.name);
      }

      if (r.captain_order !== '0' && r.captain_order !== '') {
        const c = parseInt(r.captain_order, 10);
        if (captains.has(c)) {
          toast.error(t('clubs.squad.captainDuplicate', { c, a: r.name, b: captains.get(c) ?? '' }));
          return;
        }
        captains.set(c, r.name);
      }
    }

    setIsLoading(true);
    try {
      const entries: SquadEntryInput[] = rows.map((r) => ({
        player_id: r.player_id,
        jersey_number: r.jersey_number.trim() === '' ? null : parseInt(r.jersey_number, 10),
        captain_order: r.captain_order === '0' || r.captain_order === '' ? null : parseInt(r.captain_order, 10),
      }));

      await updateSquad(clubId, entries);
      toast.success(t('clubs.squad.saved'));
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError) {
        toast.error(err.message || t('clubs.squad.saveFailed'));
      } else {
        toast.error(t('clubs.squad.unknownError'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{t('clubs.detail.editSquad')}</DialogTitle>
          <DialogDescription>
            {t('clubs.squad.description')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="space-y-3 my-2 overflow-y-auto pr-1 flex-1 max-h-[50vh]">
            {rows.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">{t('clubs.squad.empty')}</p>
            ) : (
              rows.map((row) => (
                <div
                  key={row.player_id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-surface p-3 ring-1 ring-border"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <PlayerAvatar name={row.name} photoPath={row.photo_path} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{row.name}</p>
                      <p className="text-xs text-muted-foreground">{row.primary_position}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-20">
                      <Label htmlFor={`jersey-${row.player_id}`} className="sr-only">
                        {t('clubs.squad.jerseySr')}
                      </Label>
                      <Input
                        id={`jersey-${row.player_id}`}
                        type="number"
                        min="1"
                        max="99"
                        placeholder="No"
                        value={row.jersey_number}
                        onChange={(e) => updateRow(row.player_id, 'jersey_number', e.target.value)}
                        className="h-9 text-center font-mono text-xs"
                      />
                    </div>

                    <div className="w-32">
                      <Label htmlFor={`captain-${row.player_id}`} className="sr-only">
                        {t('clubs.squad.captainSr')}
                      </Label>
                      <Select
                        value={row.captain_order}
                        onValueChange={(val) => updateRow(row.player_id, 'captain_order', val ?? '0')}
                      >
                        <SelectTrigger id={`captain-${row.player_id}`} className="h-9 w-full text-xs">
                          <SelectValue placeholder={t('clubs.squad.rolePlaceholder')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">{t('clubs.squad.captain0')}</SelectItem>
                          <SelectItem value="1">{t('clubs.squad.captain1')}</SelectItem>
                          <SelectItem value="2">{t('clubs.squad.captainN', { n: 2 })}</SelectItem>
                          <SelectItem value="3">{t('clubs.squad.captainN', { n: 3 })}</SelectItem>
                          <SelectItem value="4">{t('clubs.squad.captainN', { n: 4 })}</SelectItem>
                          <SelectItem value="5">{t('clubs.squad.captainN', { n: 5 })}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <DialogFooter className="mt-4 pt-2 border-t border-border">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? t('common.saving') : t('clubs.squad.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
