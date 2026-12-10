"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { deleteClub } from "@/lib/clubs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface DeleteClubButtonProps {
  clubId: number;
  clubName: string;
}

export function DeleteClubButton({ clubId, clubName }: DeleteClubButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onConfirm() {
    if (pending) return;
    setError(null);
    setPending(true);
    try {
      await deleteClub(clubId);
      setOpen(false);
      router.push("/clubs");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setError("Keamanan sesi tidak cocok. Muat ulang halaman lalu coba lagi.");
      } else if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Terjadi kesalahan tak terduga. Coba lagi.");
      }
      setPending(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={<Button variant="destructive" size="sm" disabled={pending} />}
      >
        Hapus Club
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus {clubName}?</AlertDialogTitle>
          <AlertDialogDescription>
            Club ini akan dihapus dari daftar Anda. Data lain yang terkait tidak ikut
            terhapus.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm} disabled={pending}>
            {pending ? "Menghapus…" : "Hapus Club"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
