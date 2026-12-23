'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRightLeft } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { transferPlayerSchema, type TransferPlayerSchema } from '@/lib/validations/player';
import { useLanguage } from '@/lib/i18n/language-context';
import type { Player } from '@/lib/types/player';
import { ApiError } from '@/lib/api';
import { toast } from 'sonner';

interface Club {
  id: number;
  name: string;
}

interface TransferDialogProps {
  player: Player | null;
  players?: Player[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (playerId: number, data: TransferPlayerSchema) => Promise<void>;
  isLoading?: boolean;
  clubs?: Club[];
}

export function TransferDialog({
  player,
  players = [],
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  clubs = [],
}: TransferDialogProps) {
  const [pickedPlayerId, setPickedPlayerId] = useState('');
  const { locale, t } = useLanguage();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    setValue,
    control,
    reset,
  } = useForm<TransferPlayerSchema>({
    resolver: zodResolver(transferPlayerSchema(locale)),
    defaultValues: {
      to_club_id: null,
      jersey_number: undefined,
      notes: '',
    },
  });

  const selectedToClub = useWatch({ control, name: 'to_club_id' });

  // Base UI Select membaca label trigger dari prop `items`, bukan dari children
  // SelectItem — tanpa ini, trigger menampilkan value mentah (ID).
  const playerItems = players.map((option) => ({
    value: String(option.id),
    label: option.name,
  }));
  const clubItems = [
    { value: '0', label: t('status.free') },
    ...clubs.map((club) => ({ value: String(club.id), label: club.name })),
  ];

  // Klub asal otomatis dari keanggotaan aktif pemain terpilih.
  const pickedPlayer = pickedPlayerId
    ? players.find((option) => option.id === Number(pickedPlayerId)) ?? null
    : null;
  const activePlayer = player ?? pickedPlayer;
  const fromClubId = activePlayer?.club_id ?? null;
  const fromClubLabel = !activePlayer
    ? t('players.transfer.pickFirst')
    : fromClubId != null
      ? clubs.find((club) => club.id === fromClubId)?.name ??
        t('players.groupClubFallback', { id: fromClubId })
      : t('status.free');

  // Reset form when dialog opens/closes — disesuaikan saat render (pola
  // "adjusting state during render") alih-alih useEffect, agar memenuhi
  // react-hooks/set-state-in-effect; perilaku identik dengan versi lama.
  const [prevOpen, setPrevOpen] = useState<boolean | undefined>(undefined);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) {
      reset();
      setPickedPlayerId('');
    }
  }

  const targetPlayerId = player?.id ?? (pickedPlayerId ? Number(pickedPlayerId) : 0);

  const onFormSubmit = async (data: TransferPlayerSchema) => {
    if (!targetPlayerId) return;
    try {
      await onSubmit(targetPlayerId, data);
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        if (error.body?.errors) {
          for (const [field, messages] of Object.entries(error.body.errors)) {
            if (messages?.[0]) {
              setError(field as keyof TransferPlayerSchema, {
                type: 'server',
                message: messages[0],
              });
            }
          }
        }
        if (error.body?.message && (!error.body?.errors || Object.keys(error.body.errors).length === 0)) {
          toast.error(t('players.transferFailed'), {
            description: error.body.message,
          });
        }
      } else if (error instanceof Error) {
        toast.error(t('players.transferFailed'), {
          description: error.message,
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="default">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5" />
              {t('players.transfer.title')}
            </div>
          </DialogTitle>
          <DialogDescription>
            {t('players.transfer.description', {
              name: player?.name ?? t('players.transfer.playerLabel'),
            })}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Player picker — hanya saat dibuka tanpa pemain terpilih */}
          {!player && (
            <div className="space-y-2">
              <Label>
                {t('players.transfer.playerLabel')} <span className="text-danger">*</span>
              </Label>
              <Select
                value={pickedPlayerId || null}
                onValueChange={(value) => setPickedPlayerId(value ?? '')}
                items={playerItems}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('validation.choosePlayer')} />
                </SelectTrigger>
                <SelectContent>
                  {players.map((option) => (
                    <SelectItem key={option.id} value={option.id.toString()}>
                      {option.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* From Club — otomatis dari klub aktif pemain terpilih */}
          <div className="space-y-2">
            <Label>{t('players.transfer.fromClub')}</Label>
            <div className="flex h-9 items-center rounded-md border border-input bg-muted/40 px-3 text-sm text-muted-foreground">
              {fromClubLabel}
            </div>
          </div>

          {/* To Club */}
          <div className="space-y-2">
            <Label>
              {t('players.transfer.toClub')} <span className="text-danger">*</span>
            </Label>
            <Select
              value={selectedToClub?.toString() || null}
              onValueChange={(value) =>
                setValue('to_club_id', value != null ? parseInt(value) : null)
              }
              items={clubItems}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('players.transfer.selectDest')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0" disabled={!activePlayer || fromClubId === null}>
                  {t('status.free')}
                </SelectItem>
                {clubs.map((club) => (
                  <SelectItem 
                    key={club.id} 
                    value={club.id.toString()}
                    disabled={club.id === fromClubId}
                  >
                    {club.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.to_club_id && (
              <p className="text-xs text-danger">{errors.to_club_id.message}</p>
            )}
          </div>

          {/* Jersey Number — hanya relevan bila memilih klub tujuan */}
          {(selectedToClub ?? 0) > 0 && (
            <div className="space-y-2">
              <Label htmlFor="jersey_number">{t('players.transfer.jersey')}</Label>
              <Input
                id="jersey_number"
                type="number"
                min="1"
                max="99"
                {...register('jersey_number', {
                  setValueAs: (v) => (v === '' ? undefined : Number(v)),
                })}
                placeholder="e.g. 10"
              />
              {errors.jersey_number && (
                <p className="text-xs text-danger">{errors.jersey_number.message}</p>
              )}
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">{t('players.transfer.notes')}</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder={t('players.transfer.notesPlaceholder')}
              rows={3}
            />
            {errors.notes && (
              <p className="text-xs text-danger">{errors.notes.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={isLoading || targetPlayerId === 0}>
              {isLoading ? t('players.transfer.transferring') : t('players.transfer.confirm')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
