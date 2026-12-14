import { z } from 'zod';

export const createPlayerSchema = z.object({
  name: z.string().min(1, 'Nama pemain wajib diisi').max(255),
  primary_position: z.string().min(1, 'Posisi utama wajib dipilih'),
  nationality: z.string().max(100).optional(),
  photo: z.instanceof(File).optional(),
  date_of_birth: z.string().optional(),
  height_cm: z.number().min(100).max(250).optional(),
  weight_kg: z.number().min(30).max(150).optional(),
  preferred_foot: z.enum(['left', 'right', 'both']).optional(),
  secondary_positions: z.array(z.string()).max(5, 'Maksimal 5 posisi lainnya').optional(),
  attributes: z.record(z.string(), z.unknown()).optional(),
});

export const updatePlayerSchema = createPlayerSchema;

export const addPlayerToSquadSchema = z.object({
  player_id: z.number().min(1, 'Pilih pemain'),
  jersey_number: z.number().min(1).max(99).optional(),
});

// Klub asal diturunkan backend dari keanggotaan aktif pemain — form hanya
// memilih tujuan. Catatan zod v4: refine di level field membuang `null` dari
// output tipe, jadi cek "wajib pilih" dilakukan di level object.
export const transferPlayerSchema = z
  .object({
    // null = belum dipilih, 0 = Free Agent (tanpa klub).
    to_club_id: z.number().min(0).nullable(),
    jersey_number: z.number().min(1).max(99).optional(),
    notes: z.string().max(1000).optional(),
  })
  .refine((data) => data.to_club_id !== null, {
    message: 'Pilih klub tujuan',
    path: ['to_club_id'],
  });

export type CreatePlayerSchema = z.infer<typeof createPlayerSchema>;
export type UpdatePlayerSchema = z.infer<typeof updatePlayerSchema>;
export type AddPlayerToSquadSchema = z.infer<typeof addPlayerToSquadSchema>;
export type TransferPlayerSchema = z.infer<typeof transferPlayerSchema>;
