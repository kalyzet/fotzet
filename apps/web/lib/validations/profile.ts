import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(255, "Nama maksimal 255 karakter."),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid.")
    .max(255, "Email maksimal 255 karakter."),
});

export type UpdateProfileForm = z.infer<typeof updateProfileSchema>;

export const updatePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Password saat ini wajib diisi."),
    password: z
      .string()
      .min(8, "Password minimal 8 karakter.")
      .regex(/[a-zA-Z]/, "Password harus mengandung minimal satu huruf.")
      .regex(/[0-9]/, "Password harus mengandung minimal satu angka."),
    password_confirmation: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Konfirmasi password tidak cocok.",
    path: ["password_confirmation"],
  });

export type UpdatePasswordForm = z.infer<typeof updatePasswordSchema>;
