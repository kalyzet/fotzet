"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError, warmCsrf } from "@/lib/api";
import { fetchMe, login } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n/language-context";
import { loginSchema } from "@/lib/validations/auth";
import { AmbientBackground } from "@/components/shared/ambient-background";
import { PasswordInput } from "@/components/settings/password-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FieldErrors = { email?: string; password?: string };

export default function LoginPage() {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([fetchMe(), warmCsrf()]).then(([me]) => {
      if (!alive) return;
      if (me) {
        router.replace("/dashboard");
        return;
      }
      setChecking(false);
    });
    return () => {
      alive = false;
    };
  }, [router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError(null);

    const parsed = loginSchema(locale).safeParse({ email, password });
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if ((key === "email" || key === "password") && !errors[key]) {
          errors[key] = issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setPending(true);
    try {
      await login(parsed.data.email, parsed.data.password);
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 422) {
          const errors: FieldErrors = {
            email: error.fieldError("email"),
            password: error.fieldError("password"),
          };
          setFieldErrors(errors);
          if (!errors.email && !errors.password) setFormError(error.message);
        } else if (error.status === 403) {
          setFormError(t("errors.csrf"));
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError(t("errors.unexpected"));
      }
    } finally {
      setPending(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background" role="status">
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-background p-6">
      <AmbientBackground />
      <Card className="relative z-10 w-full max-w-[400px] rounded-2xl shadow-elevated">
        <CardHeader className="items-center text-center">
          <span
            aria-hidden
            className="mb-2 flex h-14 w-14 items-center justify-center"
          >
            <Image src="/icon.png" alt="Fotzet" width={48} height={48} unoptimized className="h-12 w-12 object-contain" />
          </span>
          <CardTitle className="text-section font-semibold">{t("login.title")}</CardTitle>
          <CardDescription>{t("login.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                {formError}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={t("login.emailPlaceholder")}
                className="h-10"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
              />
              {fieldErrors.email && (
                <p id="email-error" className="text-xs text-destructive">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                name="password"
                value={password}
                onChange={setPassword}
                placeholder="••••••••"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "password-error" : undefined}
              />
              {fieldErrors.password && (
                <p id="password-error" className="text-xs text-destructive">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <Button type="submit" className="h-10 w-full" disabled={pending}>
              {pending ? t("login.submitting") : t("login.submit")}
            </Button>
          </form>

          {process.env.NODE_ENV === "development" && (
            <p className="mt-4 text-center text-xs text-text-muted">
              {t("login.demoHint")}
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
