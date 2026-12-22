'use client';

import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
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
import { Label } from '@/components/ui/label';
import { useT } from '@/lib/i18n/language-context';
import type { Player } from '@/lib/types/player';
import type { Club } from '@/lib/clubs';
import {
  buildExportRows,
  exportCsv,
  exportXlsx,
  scopePlayers,
  type ExportFormat,
  type ExportScope,
} from '@/lib/export-players';

interface ExportPlayersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pemain mentah (tanpa filter/search tabel) — cakupan selalu seluruh data. */
  players: Player[];
  clubs: Club[];
}

const FREE_AGENT_VALUE = 'free';

function errorMessage(error: unknown): string | undefined {
  return error instanceof Error ? error.message : undefined;
}

export function ExportPlayersDialog({
  open,
  onOpenChange,
  players,
  clubs,
}: ExportPlayersDialogProps) {
  const t = useT();
  const [allClubs, setAllClubs] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [format, setFormat] = useState<ExportFormat>('xlsx');
  const [isExporting, setIsExporting] = useState(false);

  // Cakupan valid hanya jika "Semua Tim" atau minimal satu tim/Free Agent dicentang.
  const scope = useMemo<ExportScope | null>(() => {
    if (allClubs) return { kind: 'all' };
    if (selected.size === 0) return null;
    const clubs: Array<number | null> = [];
    for (const value of selected) {
      clubs.push(value === FREE_AGENT_VALUE ? null : Number(value));
    }
    return { kind: 'selection', clubs };
  }, [allClubs, selected]);

  const count = useMemo(
    () => (scope ? scopePlayers(players, scope).length : 0),
    [players, scope]
  );

  const sortedClubs = useMemo(
    () => [...clubs].sort((a, b) => a.name.localeCompare(b.name)),
    [clubs]
  );

  const clubOptions = useMemo(
    () => [
      ...sortedClubs.map((club) => ({ value: String(club.id), label: club.name })),
      { value: FREE_AGENT_VALUE, label: t('status.free') },
    ],
    [sortedClubs, t]
  );

  const canExport = scope !== null && count > 0 && !isExporting;

  const toggleClub = (value: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(value);
      else next.delete(value);
      return next;
    });
  };

  // Reset pilihan setiap kali dialog dibuka (pola render-adjustment tanpa effect).
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setAllClubs(true);
      setSelected(new Set());
      setFormat('xlsx');
    }
    onOpenChange(next);
  };

  const handleExport = async () => {
    if (!scope || count === 0) return;
    setIsExporting(true);
    try {
      const scoped = scopePlayers(players, scope);
      const rows = buildExportRows(scoped, clubs, t);
      if (format === 'csv') {
        exportCsv(rows, t);
      } else {
        await exportXlsx(rows, t);
      }
      toast.success(t('players.export.success'));
      onOpenChange(false);
    } catch (error) {
      console.error('Export failed:', error);
      toast.error(t('players.export.failed'), {
        description: errorMessage(error),
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('players.export.title')}</DialogTitle>
          <DialogDescription>{t('players.export.desc')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Cakupan tim */}
          <div className="space-y-2">
            <Label>{t('players.export.scope')}</Label>
            <label
              htmlFor="export_all_clubs"
              className="flex cursor-pointer select-none items-center gap-2 text-sm"
            >
              <input
                id="export_all_clubs"
                type="checkbox"
                checked={allClubs}
                onChange={(e) => setAllClubs(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              {t('players.export.allClubs')}
            </label>

            {!allClubs && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  {t('players.export.clubPlaceholder')}
                </p>
                <div
                  role="group"
                  aria-label={t('players.export.clubPlaceholder')}
                  className="max-h-44 space-y-1 overflow-y-auto rounded-lg border border-input p-2"
                >
                  {clubOptions.map((item) => (
                    <label
                      key={item.value}
                      htmlFor={`export_club_${item.value}`}
                      className="flex cursor-pointer select-none items-center gap-2 text-sm"
                    >
                      <input
                        id={`export_club_${item.value}`}
                        type="checkbox"
                        checked={selected.has(item.value)}
                        onChange={(e) => toggleClub(item.value, e.target.checked)}
                        className="h-4 w-4 accent-primary"
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Format berkas */}
          <div className="space-y-2">
            <Label>{t('players.export.format')}</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={format === 'xlsx' ? 'default' : 'outline'}
                aria-pressed={format === 'xlsx'}
                onClick={() => setFormat('xlsx')}
              >
                {t('players.export.formatXlsx')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={format === 'csv' ? 'default' : 'outline'}
                aria-pressed={format === 'csv'}
                onClick={() => setFormat('csv')}
              >
                {t('players.export.formatCsv')}
              </Button>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            {t('players.export.summary', { count })}
          </p>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="button" onClick={handleExport} disabled={!canExport}>
            <Download className="h-4 w-4" />
            {t('players.export.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
