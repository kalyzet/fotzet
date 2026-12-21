"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AmbientBackground } from "@/components/shared/ambient-background";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { UserProvider } from "@/components/shell/user-context";
import { fetchMe, logout, type User } from "@/lib/auth";
import { getCurrentLocale, isLocale } from "@/lib/i18n/locale";
import { useLanguage, useT } from "@/lib/i18n/language-context";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const { setLocale } = useLanguage();
  const t = useT();

  useEffect(() => {
    let alive = true;
    fetchMe().then((me) => {
      if (!alive) return;
      if (!me) {
        router.replace("/login");
        return;
      }
      // Akun menang atas localStorage: adopsi locale per-akun saat sesi dimuat.
      if (isLocale(me.locale) && me.locale !== getCurrentLocale()) {
        setLocale(me.locale);
      }
      setUser(me);
    });
    return () => {
      alive = false;
    };
  }, [router, setLocale]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
    } catch {
      // sesi mungkin sudah berakhir
    }
    router.replace("/login");
    router.refresh();
  }, [router]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background" role="status">
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <UserProvider user={user}>
      <AmbientBackground />
      <div className="relative z-10 flex min-h-screen gap-3 p-3">
        <AppSidebar user={user} onLogout={handleLogout} />
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-surface p-7 shadow-elevated lg:p-8">{children}</main>
      </div>
    </UserProvider>
  );
}
