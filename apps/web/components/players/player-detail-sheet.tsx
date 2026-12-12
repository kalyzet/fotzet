'use client';

import { useEffect, useState } from 'react';
import { Calendar, Ruler, Weight, Footprints, MapPin, ArrowRightLeft, History } from 'lucide-react';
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
import { POSITIONS } from '@/lib/types/player';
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

  useEffect(() => {
    if (!open || !player) return;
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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Player Details</SheetTitle>
          <SheetDescription>Informasi lengkap pemain</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Player Header */}
          <div className="flex items-start gap-4">
            <PlayerAvatar
              name={player.name}
              photoPath={player.photo_path}
              size="lg"
            />
            <div className="flex-1">
              <h3 className="text-2xl font-semibold">{player.name}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge variant="secondary" className="font-mono text-sm">
                  {player.primary_position}
                </Badge>
                {age && (
                  <Badge variant="outline" className="text-sm">
                    {age} tahun
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Position & Nationality Info */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Player Info</h4>
            <div className="space-y-2">
              {player.nationality && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-muted-foreground">Nationality:</span>
                  <span className="text-sm font-medium">{player.nationality}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Primary Position:</span>
                <span className="text-sm">{getPositionLabel(player.primary_position)}</span>
              </div>
              {player.secondary_positions && player.secondary_positions.length > 0 && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <span className="text-sm font-medium">Sub Positions:</span>
                  <div className="flex flex-wrap gap-1">
                    {player.secondary_positions.map((pos) => (
                      <Badge key={pos} variant="outline" className="text-xs">
                        {getPositionLabel(pos)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Physical Info */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Physical</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Date of Birth</p>
                  <p className="text-sm">{formatDate(player.date_of_birth)}</p>
                  {age && <p className="text-xs text-muted-foreground">{age} years old</p>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Footprints className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Preferred Foot</p>
                  <p className="text-sm capitalize">
                    {player.preferred_foot || '-'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Height</p>
                  <p className="text-sm">
                    {player.height_cm ? `${player.height_cm} cm` : '-'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Weight className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Weight</p>
                  <p className="text-sm">
                    {player.weight_kg ? `${player.weight_kg} kg` : '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Custom Attributes */}
          {player.attributes && Object.keys(player.attributes).length > 0 && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3">
                  Custom Attributes
                </h4>
                <div className="space-y-2">
                  {Object.entries(player.attributes).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="text-muted-foreground capitalize">
                        {key.replace(/_/g, ' ')}:
                      </span>
                      <span>{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Transfer History */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <History className="h-4 w-4" />
              Transfer History
            </h4>
            {historyRows === null ? (
              <p className="text-sm text-muted-foreground">Memuat riwayat...</p>
            ) : historyRows.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada transfer</p>
            ) : (
              <div className="space-y-3">
                {historyRows.map((transfer) => (
                  <div
                    key={transfer.id}
                    className="rounded-lg border border-border p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">
                        {clubName(transfer.from_club_id)} → {clubName(transfer.to_club_id)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(transfer.transferred_at)}
                      </span>
                    </div>
                    {transfer.notes && (
                      <p className="mt-1 text-xs text-muted-foreground">{transfer.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Timestamps */}
          <div className="text-xs text-muted-foreground">
            <p>Created: {formatDate(player.created_at)}</p>
            <p>Last updated: {formatDate(player.updated_at)}</p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            {onEdit && (
              <Button onClick={onEdit} className="flex-1">
                Edit Player
              </Button>
            )}
            {onTransfer && (
              <Button onClick={onTransfer} variant="outline" className="flex-1">
                <ArrowRightLeft className="h-4 w-4" />
                Transfer
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
