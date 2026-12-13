import type { Metadata } from "next";
import { NotFoundScreen } from "@/components/shared/not-found-screen";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan",
};

export default function NotFoundPage() {
  return <NotFoundScreen />;
}
