'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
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
import type { Player } from '@/lib/types/player';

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

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<TransferPlayerSchema>({
    resolver: zodResolver(transferPlayerSchema),
    defaultValues: {
      from_club_id: 0,
      to_club_id: 0,
      jersey_number: undefined,
      notes: '',
    },
  });

  const selectedFromClub = watch('from_club_id');
  const selectedToClub = watch('to_club_id');

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open, reset]);

  const targetPlayerId = player?.id ?? (pickedPlayerId ? Number(pickedPlayerId) : 0);

  const onFormSubmit = async (data: TransferPlayerSchema) => {
    if (!targetPlayerId) return;
    await onSubmit(targetPlayerId, data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="default">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5" />
              Transfer Player
            </div>
          </DialogTitle>
          <DialogDescription>
            Transfer {player?.name ?? 'pemain'} ke klub lain
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Player picker — hanya saat dibuka tanpa pemain terpilih */}
          {!player && (
            <div className="space-y-2">
              <Label>
                Player <span className="text-danger">*</span>
              </Label>
              <Select
                value={pickedPlayerId || undefined}
                onValueChange={(value) => setPickedPlayerId(value ?? '')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih pemain" />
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

          {/* From Club */}
          <div className="space-y-2">
            <Label>
              From Club <span className="text-danger">*</span>
            </Label>
            <Select
              value={selectedFromClub?.toString() || undefined}
              onValueChange={(value) => setValue('from_club_id', parseInt(value || '0'))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select source club" />
              </SelectTrigger>
              <SelectContent>
                {clubs.map((club) => (
                  <SelectItem key={club.id} value={club.id.toString()}>
                    {club.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.from_club_id && (
              <p className="text-xs text-danger">{errors.from_club_id.message}</p>
            )}
          </div>

          {/* To Club */}
          <div className="space-y-2">
            <Label>
              To Club <span className="text-danger">*</span>
            </Label>
            <Select
              value={selectedToClub?.toString() || undefined}
              onValueChange={(value) => setValue('to_club_id', parseInt(value || '0'))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select destination club" />
              </SelectTrigger>
              <SelectContent>
                {clubs.map((club) => (
                  <SelectItem 
                    key={club.id} 
                    value={club.id.toString()}
                    disabled={club.id === selectedFromClub}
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

          {/* Jersey Number */}
          <div className="space-y-2">
            <Label htmlFor="jersey_number">Jersey Number (optional)</Label>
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

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Add transfer notes..."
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
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || targetPlayerId === 0}>
              {isLoading ? 'Transferring...' : 'Confirm Transfer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
