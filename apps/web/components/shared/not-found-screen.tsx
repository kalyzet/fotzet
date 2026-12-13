"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AmbientBackground } from "@/components/shared/ambient-background";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchMe, type User } from "@/lib/auth";

export function NotFoundScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    fetchMe().then((me) => {
      if (alive) setUser(me);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-background p-6">
      <AmbientBackground />
      <Card className="relative z-10 w-full max-w-[400px] rounded-2xl shadow-elevated">
        <CardHeader className="items-center text-center">
          <span
            aria-hidden
            className="mb-2 flex h-14 w-14 items-center justify-center"
          >
            <Image
              src="/icon.png"
              alt="Fotzet"
              width={48}
              height={48}
              unoptimized
              className="h-12 w-12 object-contain"
            />
          </span>
          <p className="text-page font-semibold text-primary">404</p>
          <CardTitle className="text-section font-semibold">
            Halaman tidak ditemukan
          </CardTitle>
          <CardDescription>
            Sepertinya link yang Anda buka salah atau halaman sudah tidak ada.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user === undefined ? (
            <p className="text-center text-sm text-muted-foreground" role="status">
              Memuat…
            </p>
          ) : (
            <div className="space-y-2">
              <Button
                render={<Link href={user ? "/dashboard" : "/login"} />}
                className="h-10 w-full"
              >
                {user ? "Ke Dashboard" : "Masuk"}
              </Button>
              <Button
                variant="outline"
                className="h-10 w-full"
                onClick={() => router.back()}
              >
                Kembali
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
