import { z } from "zod";

export const clubSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama club wajib diisi.")
    .max(255, "Nama club maksimal 255 karakter."),
  category: z
    .string()
    .trim()
    .min(1, "Kategori wajib diisi.")
    .max(100, "Kategori maksimal 100 karakter."),
  country: z.string().trim().max(100, "Negara maksimal 100 karakter."),
  description: z.string().trim().max(1000, "Deskripsi maksimal 1000 karakter."),
  founded_year: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        (/^\d{4}$/.test(value) && Number(value) >= 1800 && Number(value) <= 2100),
      "Tahun berdiri harus antara 1800 dan 2100.",
    ),
});

export type ClubForm = z.infer<typeof clubSchema>;
