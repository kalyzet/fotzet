"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { useLanguage, type MessageKey } from "@/lib/i18n/language-context";
import { LOCALES, type Locale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/translate";
import { id as idDict } from "@/lib/i18n/dictionaries/id";
import { en as enDict } from "@/lib/i18n/dictionaries/en";
import { updateLocale } from "@/lib/profile";

const LABELS: Record<Locale, MessageKey> = {
  id: "settings.language.id",
  en: "settings.language.en",
};

function dictFor(locale: Locale) {
  return locale === "id" ? idDict : enDict;
}

export function LanguageSection() {
  const { locale, setLocale, t } = useLanguage();
  const [draft, setDraft] = useState<Locale>(locale);
  const [prevLocale, setPrevLocale] = useState(locale);
  const [pending, setPending] = useState(false);

  // Render-adjustment: samakan draft bila locale berubah dari luar (adopsi akun).
  if (prevLocale !== locale) {
    setPrevLocale(locale);
    setDraft(locale);
  }

  async function handleSave() {
    if (pending || draft === locale) return;
    setPending(true);
    try {
      await updateLocale(draft);
      // Ganti seluruh UI hanya setelah tersimpan.
      setLocale(draft);
      toast.success(translate(dictFor(draft), "settings.language.saved"));
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        toast.error(error.fieldError("locale") ?? translate(dictFor(draft), "settings.language.saveFailed"));
      } else if (error instanceof ApiError && error.status === 403) {
        toast.error(translate(dictFor(draft), "errors.csrf"));
      } else {
        toast.error(translate(dictFor(draft), "settings.language.saveFailed"));
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
      <h2 className="text-section font-semibold">{t("settings.language.title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("settings.language.description")}</p>

      <div className="mt-5 flex flex-col gap-3" role="radiogroup" aria-label={t("settings.language.title")}>
        {LOCALES.map((value) => (
          <label
            key={value}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
              draft === value
                ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                : "border-border hover:border-foreground/25"
            }`}
          >
            <input
              type="radio"
              name="locale"
              value={value}
              checked={draft === value}
              onChange={() => setDraft(value)}
              className="size-4 accent-primary"
            />
            <span className="text-sm font-medium">{t(LABELS[value])}</span>
          </label>
        ))}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <Button type="button" onClick={handleSave} disabled={pending || draft === locale}>
          {pending ? t("common.saving") : t("common.save")}
        </Button>
      </div>
    </section>
  );
}
