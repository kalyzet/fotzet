"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shell/page-header";
import { useUser } from "@/components/shell/user-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { PasswordInput } from "@/components/settings/password-input";
import { BackupSection } from "@/components/settings/backup-section";
import { LanguageSection } from "@/components/settings/language-section";
import { ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import { updateProfile, updatePassword } from "@/lib/profile";
import { updateProfileSchema, updatePasswordSchema } from "@/lib/validations/profile";

export function SettingsForm() {
  const user = useUser();
  const router = useRouter();
  const { t, locale } = useLanguage();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profilePending, setProfilePending] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordPending, setPasswordPending] = useState(false);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (profilePending) return;
    setProfileErrors({});

    const parsed = updateProfileSchema(locale).safeParse({ name, email });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (key && !errors[key]) errors[key] = issue.message;
      }
      setProfileErrors(errors);
      return;
    }

    setProfilePending(true);
    try {
      await updateProfile(parsed.data);
      toast.success(t("settings.profile.saved"));
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        const errors: Record<string, string> = {
          name: error.fieldError("name") ?? "",
          email: error.fieldError("email") ?? "",
        };
        setProfileErrors(errors);
        if (!Object.values(errors).some(Boolean)) toast.error(error.message);
      } else if (error instanceof ApiError && error.status === 403) {
        toast.error(t("errors.csrf"));
      } else {
        toast.error(t("settings.profile.saveFailed"));
      }
    } finally {
      setProfilePending(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordPending) return;
    setPasswordErrors({});

    const parsed = updatePasswordSchema(locale).safeParse({
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: confirmPassword,
    });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (key && !errors[key]) errors[key] = issue.message;
      }
      setPasswordErrors(errors);
      return;
    }

    setPasswordPending(true);
    try {
      await updatePassword(parsed.data);
      toast.success(t("settings.password.saved"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        const errors: Record<string, string> = {
          current_password: error.fieldError("current_password") ?? "",
          password: error.fieldError("password") ?? "",
          password_confirmation: error.fieldError("password_confirmation") ?? "",
        };
        setPasswordErrors(errors);
        if (!Object.values(errors).some(Boolean)) toast.error(error.message);
      } else if (error instanceof ApiError && error.status === 403) {
        toast.error(t("errors.csrf"));
      } else {
        toast.error(t("settings.password.saveFailed"));
      }
    } finally {
      setPasswordPending(false);
    }
  }

  return (
    <>
      <PageHeader
        title={t("settings.title")}
        description={t("settings.description")}
      />

      <div className="w-full space-y-8">
        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <h2 className="text-section font-semibold">{t("settings.profile.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("settings.profile.description")}
            </p>

            <form onSubmit={handleProfileSubmit} noValidate className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">{t("settings.profile.name")}</Label>
                <Input
                  id="profile-name"
                  name="name"
                  className="h-10"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(profileErrors.name)}
                  aria-describedby={profileErrors.name ? "profile-name-error" : undefined}
                />
                {profileErrors.name && (
                  <p id="profile-name-error" className="text-xs text-destructive">
                    {profileErrors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-email">{t("settings.profile.email")}</Label>
                <Input
                  id="profile-email"
                  name="email"
                  type="email"
                  className="h-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(profileErrors.email)}
                  aria-describedby={profileErrors.email ? "profile-email-error" : undefined}
                />
                {profileErrors.email && (
                  <p id="profile-email-error" className="text-xs text-destructive">
                    {profileErrors.email}
                  </p>
                )}
              </div>

              <div className="border-t border-border pt-4">
                <Button type="submit" disabled={profilePending}>
                  {profilePending ? t("common.saving") : t("settings.profile.save")}
                </Button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <h2 className="text-section font-semibold">{t("settings.password.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("settings.password.description")}
            </p>

            <form onSubmit={handlePasswordSubmit} noValidate className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="password-current">{t("settings.password.current")}</Label>
                <PasswordInput
                  id="password-current"
                  name="current_password"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  aria-invalid={Boolean(passwordErrors.current_password)}
                  aria-describedby={
                    passwordErrors.current_password ? "password-current-error" : undefined
                  }
                />
                {passwordErrors.current_password && (
                  <p id="password-current-error" className="text-xs text-destructive">
                    {passwordErrors.current_password}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password-new">{t("settings.password.new")}</Label>
                <PasswordInput
                  id="password-new"
                  name="password"
                  value={newPassword}
                  onChange={setNewPassword}
                  aria-invalid={Boolean(passwordErrors.password)}
                  aria-describedby={passwordErrors.password ? "password-new-error" : undefined}
                />
                {passwordErrors.password ? (
                  <p id="password-new-error" className="text-xs text-destructive">
                    {passwordErrors.password}
                  </p>
                ) : (
                  <p className="text-xs text-text-muted">
                    {t("settings.password.hint")}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password-confirm">{t("settings.password.confirm")}</Label>
                <PasswordInput
                  id="password-confirm"
                  name="password_confirmation"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  aria-invalid={Boolean(passwordErrors.password_confirmation)}
                  aria-describedby={
                    passwordErrors.password_confirmation
                      ? "password-confirm-error"
                      : undefined
                  }
                />
                {passwordErrors.password_confirmation && (
                  <p id="password-confirm-error" className="text-xs text-destructive">
                    {passwordErrors.password_confirmation}
                  </p>
                )}
              </div>

              <div className="border-t border-border pt-4">
                <Button type="submit" disabled={passwordPending}>
                  {passwordPending ? t("common.saving") : t("settings.password.save")}
                </Button>
              </div>
            </form>
          </section>
        </div>

        <Separator />

        <LanguageSection />

        <Separator />

        <BackupSection />
      </div>
    </>
  );
}
