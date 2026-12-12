'use client';

import { useEffect, useRef, useState } from 'react';
import { Calendar, Ruler, Weight, Footprints, MapPin, ArrowRightLeft, History, Globe, Shield, Hash } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PlayerAvatar } from './player-avatar';
import type { Player, PlayerTransfer } from '@/lib/types/player';
import { POSITIONS, parseSecondaryPositions } from '@/lib/types/player';
import type { Club } from '@/lib/clubs';
import { getPlayerTransferHistory } from '@/lib/api/players';

interface PlayerDetailSheetProps {
  player: Player | null;
  clubs?: Club[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: () => void;
  onTransfer?: () => void;
}

export function PlayerDetailSheet({
  player,
  clubs = [],
  open,
  onOpenChange,
  onEdit,
  onTransfer,
}: PlayerDetailSheetProps) {
  const [history, setHistory] = useState<{ playerId: number; rows: PlayerTransfer[] } | null>(
    null
  );
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !player) return;
    // Reset scroll to top when sheet opens
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    getPlayerTransferHistory(player.id)
      .then((rows) => setHistory({ playerId: player.id, rows }))
      .catch(() => setHistory({ playerId: player.id, rows: [] }));
  }, [open, player]);

  if (!player) return null;

  const historyRows = history && history.playerId === player.id ? history.rows : null;

  const clubName = (clubId: number | null) => {
    if (!clubId) return 'Tanpa klub';
    return clubs.find((club) => club.id === clubId)?.name ?? `Klub #${clubId}`;
  };

  const getPositionLabel = (value: string) => {
    return POSITIONS.find((p) => p.value === value)?.label || value;
  };

  const calculateAge = (dateOfBirth: string | null) => {
    if (!dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const age = calculateAge(player.date_of_birth);
  const secondaryPositions = parseSecondaryPositions(player.secondary_positions);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col h-full w-full sm:max-w-lg p-6">
        <SheetHeader className="shrink-0 pb-2">
          <SheetTitle>Detail Pemain</SheetTitle>
          <SheetDescription>Informasi lengkap pemain dan keanggotaan</SheetDescription>
        </SheetHeader>

        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-6 pr-1">
          {/* Header Profile */}
          <div className="flex items-start gap-4 pt-2">
            <PlayerAvatar
              name={player.name}
              photoPath={player.photo_path}
              size="lg"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-2xl font-semibold text-foreground truncate">{player.name}</h3>
                {player.jersey_number !== undefined && player.jersey_number !== null && (
                  <Badge variant="outline" className="font-mono text-xs">
                    #{player.jersey_number}
                  </Badge>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="font-mono text-sm">
                  {player.primary_position}
                </Badge>
                {age !== null && (
                  <Badge variant="outline" className="text-xs">
                    {age} Tahun
                  </Badge>
                )}
                {player.status && (
                  <Badge variant={player.status === 'active' ? 'default' : 'outline'} className="text-xs">
                    {player.status === 'active' ? 'Aktif di Klub' : 'Free Agent'}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Posisi & Informasi Demografis */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Posisi &amp; Identitas</h4>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">Posisi Utama:</span>
                <span className="text-sm font-semibold text-foreground">
                  {getPositionLabel(player.primary_position)} ({player.primary_position})
                </span>
              </div>

              {secondaryPositions.length > 0 && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <span className="text-sm font-medium text-muted-foreground">Posisi Lainnya:</span>
                  <div className="flex flex-wrap gap-1">
                    {secondaryPositions.map((pos) => (
                      <Badge key={pos} variant="outline" className="text-xs">
                        {getPositionLabel(pos)} ({pos})
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {player.nationality && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Negara Asal / Nationality:</span>
                  <span className="text-sm font-medium text-foreground">{player.nationality}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Fisik & Usia */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Atribut Fisik &amp; Usia</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Tanggal Lahir</p>
                  <p className="text-sm font-medium">{formatDate(player.date_of_birth)}</p>
                  {age !== null && <p className="text-xs text-muted-foreground">({age} tahun)</p>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Footprints className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Kaki Dominan</p>
                  <p className="text-sm font-medium capitalize">{player.preferred_foot || '-'}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Tinggi Badan</p>
                  <p className="text-sm font-medium">{player.height_cm ? `${player.height_cm} cm` : '-'}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Weight className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Berat Badan</p>
                  <p className="text-sm font-medium">{player.weight_kg ? `${player.weight_kg} kg` : '-'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Atribut Kustom (JSON) */}
          {player.attributes && Object.keys(player.attributes).length > 0 && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Atribut Tambahan</h4>
                <div className="space-y-2 rounded-xl bg-surface p-3 ring-1 ring-border">
                  {Object.entries(player.attributes).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="text-muted-foreground capitalize">{key.replace(/_/g, ' ')}:</span>
                      <span className="font-medium">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Riwayat Transfer */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <History className="h-4 w-4" />
              Riwayat Transfer
            </h4>
            {historyRows === null ? (
              <p className="text-sm text-muted-foreground">Memuat riwayat...</p>
            ) : historyRows.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada catatan transfer</p>
            ) : (
              <div className="space-y-3">
                {historyRows.map((transfer) => (
                  <div key={transfer.id} className="rounded-xl border border-border bg-surface p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground">
                        {clubName(transfer.from_club_id)} → {clubName(transfer.to_club_id)}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDate(transfer.transferred_at)}</span>
                    </div>
                    {transfer.notes && <p className="mt-1 text-xs text-muted-foreground">{transfer.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Waktu Pembuatan */}
          <div className="text-xs text-muted-foreground space-y-0.5">
            <p>Dibuat: {formatDate(player.created_at)}</p>
            <p>Diperbarui: {formatDate(player.updated_at)}</p>
          </div>
        </div>

        {/* Action Footer */}
        <div className="shrink-0 flex gap-2 pt-4 border-t border-border mt-auto">
          {onEdit && (
            <Button onClick={onEdit} className="flex-1">
              Edit Pemain
            </Button>
          )}
          {onTransfer && (
            <Button onClick={onTransfer} variant="outline" className="flex-1">
              <ArrowRightLeft className="h-4 w-4" />
              Transfer
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
