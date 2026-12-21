"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AmbientBackground } from "@/components/shared/ambient-background";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchMe, type User } from "@/lib/auth";
import { useT } from "@/lib/i18n/language-context";

export function NotFoundScreen() {
  const router = useRouter();
  const t = useT();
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
            {t("notFound.title")}
          </CardTitle>
          <CardDescription>
            {t("notFound.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user === undefined ? (
            <p className="text-center text-sm text-muted-foreground" role="status">
              {t("common.loading")}
            </p>
          ) : (
            <div className="space-y-2">
              <Button
                render={<Link href={user ? "/dashboard" : "/login"} />}
                className="h-10 w-full"
              >
                {user ? t("notFound.toDashboard") : t("notFound.login")}
              </Button>
              <Button
                variant="outline"
                className="h-10 w-full"
                onClick={() => router.back()}
              >
                {t("common.back")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
