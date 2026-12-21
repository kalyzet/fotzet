'use client';

import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, X } from 'lucide-react';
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
import { createPlayerSchema, type CreatePlayerSchema } from '@/lib/validations/player';
import { useLanguage } from '@/lib/i18n/language-context';
import {
  INTERNAL_ATTRIBUTE_KEYS,
  POSITIONS,
  PREFERRED_FOOT,
  parseAttributes,
  parseSecondaryPositions,
  photoUrl,
  type Player,
} from '@/lib/types/player';

interface PlayerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreatePlayerSchema) => Promise<void>;
  player?: Player | null;
  isLoading?: boolean;
}

export function PlayerFormDialog({
  open,
  onOpenChange,
  onSubmit,
  player,
  isLoading = false,
}: PlayerFormDialogProps) {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [ageInput, setAgeInput] = useState<string>('');
  const [ageLocked, setAgeLocked] = useState(false);
  const { locale, t } = useLanguage();
  const isEdit = !!player;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
    reset,
  } = useForm<CreatePlayerSchema>({
    resolver: zodResolver(createPlayerSchema(locale)),
    defaultValues: {
      name: '',
      primary_position: '',
      nationality: '',
      date_of_birth: '',
      height_cm: undefined,
      weight_kg: undefined,
      preferred_foot: undefined,
      secondary_positions: [],
    },
  });

  const selectedPosition = useWatch({ control, name: 'primary_position' });
  const selectedFoot = useWatch({ control, name: 'preferred_foot' });
  const photoFile = useWatch({ control, name: 'photo' });
  const dateOfBirth = useWatch({ control, name: 'date_of_birth' });
  const secondaryPositions = useWatch({ control, name: 'secondary_positions' }) || [];

  // Calculate age when dateOfBirth changes — dilewati saat umur dikunci
  // agar tidak menimpa angka umur yang dikunci manual. Dihitung saat render
  // (pola "adjusting state during render") alih-alih useEffect, agar memenuhi
  // react-hooks/set-state-in-effect; perilaku identik dengan versi lama.
  const [prevDateOfBirth, setPrevDateOfBirth] = useState<typeof dateOfBirth | undefined>(undefined);
  const [prevAgeLocked, setPrevAgeLocked] = useState<boolean | undefined>(undefined);
  if (dateOfBirth !== prevDateOfBirth || ageLocked !== prevAgeLocked) {
    setPrevDateOfBirth(dateOfBirth);
    setPrevAgeLocked(ageLocked);
    if (!ageLocked) {
      if (dateOfBirth) {
        const dob = new Date(dateOfBirth);
        if (!isNaN(dob.getTime())) {
          const today = new Date();
          let age = today.getFullYear() - dob.getFullYear();
          const monthDiff = today.getMonth() - dob.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
            age--;
          }
          setAgeInput(String(age));
        }
      } else {
        setAgeInput('');
      }
    }
  }

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setAgeInput(val);
    // Umur dikunci: angka bebas diubah tanpa mengubah tanggal lahir.
    if (ageLocked) return;
    const ageNum = parseInt(val, 10);
    if (!isNaN(ageNum) && ageNum > 0 && ageNum < 100) {
      const targetYear = new Date().getFullYear() - ageNum;
      setValue('date_of_birth', `${targetYear}-01-01`);
    } else if (val === '') {
      setValue('date_of_birth', '');
    }
  };

  // Reset form when dialog opens/closes or player changes — disesuaikan saat
  // render (pola "adjusting state during render") alih-alih useEffect, agar
  // memenuhi react-hooks/set-state-in-effect; perilaku identik dengan versi lama.
  const [prevOpen, setPrevOpen] = useState<boolean | undefined>(undefined);
  const [prevPlayer, setPrevPlayer] = useState<typeof player>(undefined);
  if (open !== prevOpen || player !== prevPlayer) {
    setPrevOpen(open);
    setPrevPlayer(player);
    if (!open) {
      reset();
      setPhotoPreview(null);
      setAgeInput('');
      setAgeLocked(false);
    } else if (player) {
      // `keepDefaultValues: true` wajib — tanpa itu, reset(values) mengganti
      // defaultValues form sehingga reset() berikutnya (saat tutup) justru
      // mengembalikan data pemain ini, dan Add Player ikut terisi data lama.
      reset(
        {
          name: player.name,
          primary_position: player.primary_position,
          nationality: player.nationality || '',
          date_of_birth: player.date_of_birth || '',
          height_cm: player.height_cm || undefined,
          weight_kg: player.weight_kg || undefined,
          preferred_foot:
            PREFERRED_FOOT.find((foot) => foot.value === player.preferred_foot)?.value,
          secondary_positions: parseSecondaryPositions(player.secondary_positions).filter(
            (p) => p !== player.primary_position
          ),
        },
        { keepDefaultValues: true }
      );
      if (player.photo_path) {
        setPhotoPreview(photoUrl(player.photo_path));
      }
      // Pulihkan status kunci umur dari attributes tersimpan.
      const attrs = parseAttributes(player.attributes);
      const locked = attrs.age_locked === true;
      setAgeLocked(locked);
      if (locked) {
        const manualAge = Number(attrs.manual_age);
        if (Number.isFinite(manualAge)) {
          setAgeInput(String(manualAge));
        }
      }
    } else {
      // Add Player: selalu mulai dari defaultValues kosong.
      reset();
      setPhotoPreview(null);
      setAgeInput('');
      setAgeLocked(false);
    }
  }

  // Handle photo preview
  useEffect(() => {
    if (photoFile && photoFile instanceof File) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(photoFile);
    }
  }, [photoFile]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue('photo', file);
    }
  };

  const removePhoto = () => {
    setValue('photo', undefined);
    setPhotoPreview(null);
  };

  const toggleSecondaryPosition = (posValue: string) => {
    if (posValue === selectedPosition) return;
    const current = [...secondaryPositions];
    const index = current.indexOf(posValue);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      if (current.length >= 5) {
        toast.error(t('players.form.maxSecondary'));
        return;
      }
      current.push(posValue);
    }
    setValue('secondary_positions', current);
  };

  const onFormSubmit = async (data: CreatePlayerSchema) => {
    // Simpan kunci umur ke attributes pemain (tanpa migrasi schema).
    // Salin atribut custom saja: buang key internal (diisi ulang dari form)
    // dan sisa korupsi objek indeks-karakter dari data lama.
    const attributes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(parseAttributes(player?.attributes))) {
      if (/^\d+$/.test(key)) continue;
      if ((INTERNAL_ATTRIBUTE_KEYS as readonly string[]).includes(key)) continue;
      attributes[key] = value;
    }
    const manualAge = parseInt(ageInput, 10);
    if (ageLocked && !isNaN(manualAge) && manualAge > 0) {
      attributes.age_locked = true;
      attributes.manual_age = manualAge;
    }

    await onSubmit({ ...data, attributes });
    if (!isLoading) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? t('players.form.editTitle') : t('players.form.addTitle')}</DialogTitle>
          <DialogDescription>
            {isEdit ? t('players.form.editDesc') : t('players.form.addDesc')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Photo Upload */}
          <div className="space-y-2">
            <Label>{t('players.form.photo')}</Label>
            {photoPreview ? (
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element -- preview FileReader = data: URL (base64), tidak bisa diproses next/image */}
                <img
                  src={photoPreview}
                  alt={t('players.form.photoPreviewAlt')}
                  className="h-32 w-32 rounded-xl object-cover border border-border"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                  onClick={removePhoto}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <label className="flex h-32 w-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-surface hover:bg-surface-hover transition-colors">
                <Upload className="h-6 w-6 text-muted-foreground" />
                <span className="mt-2 text-xs text-muted-foreground">
                  {t('players.form.uploadPhoto')}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
              </label>
            )}
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              {t('players.form.name')} <span className="text-danger">*</span>
            </Label>
            <Input
              id="name"
              {...register('name')}
              placeholder={t('players.form.namePlaceholder')}
            />
            {errors.name && (
              <p className="text-xs text-danger">{errors.name.message}</p>
            )}
          </div>

          {/* Nationality */}
          <div className="space-y-2">
            <Label htmlFor="nationality">{t('players.form.nationality')}</Label>
            <Input
              id="nationality"
              {...register('nationality')}
              placeholder={t('players.form.nationalityPlaceholder')}
            />
            {errors.nationality && (
              <p className="text-xs text-danger">{errors.nationality.message}</p>
            )}
          </div>

          {/* Primary Position */}
          <div className="space-y-2">
            <Label>
              {t('players.form.primaryPosition')} <span className="text-danger">*</span>
            </Label>
            <Select
              value={selectedPosition || ''}
              onValueChange={(value) => {
                const nextPrimary = value || '';
                setValue('primary_position', nextPrimary);
                // Posisi yang dipilih jadi Primary otomatis dilepas dari Sub
                // agar tidak tersimpan di dua field sekaligus.
                if (nextPrimary) {
                  setValue(
                    'secondary_positions',
                    secondaryPositions.filter((p) => p !== nextPrimary)
                  );
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('players.form.selectPosition')} />
              </SelectTrigger>
              <SelectContent>
                {POSITIONS.map((pos) => (
                  <SelectItem key={pos.value} value={pos.value}>
                    {t(pos.labelKey)} ({pos.value})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.primary_position && (
              <p className="text-xs text-danger">{errors.primary_position.message}</p>
            )}
          </div>

          {/* Secondary Positions (Max 5) */}
          <div className="space-y-2">
            <Label>{t('players.form.secondaryLabel')}</Label>
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-3">
              {POSITIONS.map((pos) => {
                const isSelected = secondaryPositions.includes(pos.value);
                const isPrimary = pos.value === selectedPosition;
                return (
                  <button
                    key={pos.value}
                    type="button"
                    disabled={isPrimary}
                    title={isPrimary ? t('players.form.alreadyPrimary') : undefined}
                    onClick={() => toggleSecondaryPosition(pos.value)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      isPrimary
                        ? 'cursor-not-allowed bg-card text-muted-foreground opacity-50 ring-1 ring-border'
                        : isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-card text-muted-foreground hover:text-foreground hover:bg-surface-hover ring-1 ring-border'
                    }`}
                  >
                    {pos.value}
                  </button>
                );
              })}
            </div>
            {errors.secondary_positions && (
              <p className="text-xs text-danger">{errors.secondary_positions.message}</p>
            )}
          </div>

          {/* Date of Birth & Age Input */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date_of_birth">{t('players.form.dob')}</Label>
              <Input id="date_of_birth" type="date" {...register('date_of_birth')} />
              {errors.date_of_birth && (
                <p className="text-xs text-danger">{errors.date_of_birth.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="age">{t('players.form.age')}</Label>
                <label
                  htmlFor="age_locked"
                  className="flex cursor-pointer select-none items-center gap-1.5 text-[11px] text-muted-foreground"
                >
                  <input
                    id="age_locked"
                    type="checkbox"
                    checked={ageLocked}
                    onChange={(e) => setAgeLocked(e.target.checked)}
                    className="h-3.5 w-3.5 accent-primary"
                  />
                  {t('players.form.lockAge')}
                </label>
              </div>
              <Input
                id="age"
                type="number"
                min={1}
                max={99}
                value={ageInput}
                onChange={handleAgeChange}
                placeholder={t('players.form.agePlaceholder')}
              />
              <p className="text-[11px] text-muted-foreground">
                {ageLocked ? t('players.form.ageLockedHint') : t('players.form.ageAutoHint')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Height */}
            <div className="space-y-2">
              <Label htmlFor="height_cm">{t('players.form.height')}</Label>
              <Input
                id="height_cm"
                type="number"
                {...register('height_cm', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })}
                placeholder="180"
              />
              {errors.height_cm && (
                <p className="text-xs text-danger">{errors.height_cm.message}</p>
              )}
            </div>

            {/* Weight */}
            <div className="space-y-2">
              <Label htmlFor="weight_kg">{t('players.form.weight')}</Label>
              <Input
                id="weight_kg"
                type="number"
                {...register('weight_kg', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })}
                placeholder="75"
              />
              {errors.weight_kg && (
                <p className="text-xs text-danger">{errors.weight_kg.message}</p>
              )}
            </div>
          </div>

          {/* Preferred Foot */}
          <div className="space-y-2">
            <Label>{t('players.form.preferredFoot')}</Label>
            <Select
              value={selectedFoot || ''}
              onValueChange={(value) =>
                setValue(
                  'preferred_foot',
                  PREFERRED_FOOT.find((foot) => foot.value === value)?.value
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder={t('players.form.selectFoot')} />
              </SelectTrigger>
              <SelectContent>
                {PREFERRED_FOOT.map((foot) => (
                  <SelectItem key={foot.value} value={foot.value}>
                    {t(foot.labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.preferred_foot && (
              <p className="text-xs text-danger">{errors.preferred_foot.message}</p>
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
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? t('common.saving')
                : isEdit
                  ? t('players.form.saveEdit')
                  : t('players.form.saveAdd')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
