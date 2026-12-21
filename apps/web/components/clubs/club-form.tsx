"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { createClub, logoUrl, updateClub, type Club } from "@/lib/clubs";
import { useLanguage } from "@/lib/i18n/language-context";
import { clubSchema } from "@/lib/validations/clubs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const CATEGORY_SUGGESTIONS = ["Amateur", "Semi-Pro", "Professional", "Youth", "Futsal"];

type FieldKey = "name" | "category" | "country" | "description" | "founded_year" | "logo";

interface ClubFormProps {
  club?: Club;
}

export function ClubForm({ club }: ClubFormProps) {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const isEdit = Boolean(club);

  const [name, setName] = useState(club?.name ?? "");
  const [category, setCategory] = useState(club?.category ?? "");
  const [country, setCountry] = useState(club?.country ?? "");
  const [description, setDescription] = useState(club?.description ?? "");
  const [foundedYear, setFoundedYear] = useState(
    club?.founded_year !== null && club?.founded_year !== undefined
      ? String(club.founded_year)
      : "",
  );
  const [logo, setLogo] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError(null);

    const parsed = clubSchema(locale).safeParse({
      name,
      category,
      country,
      description,
      founded_year: foundedYear,
    });
    if (!parsed.success) {
      const errors: Partial<Record<FieldKey, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !errors[key as FieldKey]) {
          errors[key as FieldKey] = issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setPending(true);
    try {
      const input = {
        name: parsed.data.name,
        category: parsed.data.category,
        country: parsed.data.country || null,
        description: parsed.data.description || null,
        founded_year: parsed.data.founded_year ? Number(parsed.data.founded_year) : null,
        logo,
      };
      const saved = isEdit && club ? await updateClub(club.id, input) : await createClub(input);
      router.push(`/clubs/${saved.id}`);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 422) {
          const errors: Partial<Record<FieldKey, string>> = {
            name: error.fieldError("name"),
            category: error.fieldError("category"),
            country: error.fieldError("country"),
            description: error.fieldError("description"),
            founded_year: error.fieldError("founded_year"),
            logo: error.fieldError("logo"),
          };
          setFieldErrors(errors);
          if (!Object.values(errors).some(Boolean)) setFormError(error.message);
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

  const currentLogo = isEdit && club ? logoUrl(club.logo_path) : null;
  const previewLogo = logo ? URL.createObjectURL(logo) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-2xl space-y-5">
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {formError}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="club-name">{t("clubs.form.nameLabel")}</Label>
        <Input
          id="club-name"
          name="name"
          placeholder="FC Atlas"
          className="h-10"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "club-name-error" : undefined}
        />
        {fieldErrors.name && (
          <p id="club-name-error" className="text-xs text-destructive">
            {fieldErrors.name}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="club-category">{t("clubs.form.categoryLabel")}</Label>
        <Input
          id="club-category"
          name="category"
          list="club-category-suggestions"
          placeholder="Amateur"
          className="h-10"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-invalid={Boolean(fieldErrors.category)}
          aria-describedby={fieldErrors.category ? "club-category-error" : undefined}
        />
        <datalist id="club-category-suggestions">
          {CATEGORY_SUGGESTIONS.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
        {fieldErrors.category ? (
          <p id="club-category-error" className="text-xs text-destructive">
            {fieldErrors.category}
          </p>
        ) : (
          <p className="text-xs text-text-muted">
            {t("clubs.form.categoryHint")}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="club-country">{t("clubs.form.countryLabel")}</Label>
          <Input
            id="club-country"
            name="country"
            placeholder="Indonesia"
            className="h-10"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
            aria-invalid={Boolean(fieldErrors.country)}
            aria-describedby={fieldErrors.country ? "club-country-error" : undefined}
          />
          {fieldErrors.country && (
            <p id="club-country-error" className="text-xs text-destructive">
              {fieldErrors.country}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="club-founded-year">{t("clubs.form.foundedLabel")}</Label>
          <Input
            id="club-founded-year"
            name="founded_year"
            inputMode="numeric"
            placeholder="1990"
            className="h-10"
            value={foundedYear}
            onChange={(event) => setFoundedYear(event.target.value)}
            aria-invalid={Boolean(fieldErrors.founded_year)}
            aria-describedby={fieldErrors.founded_year ? "club-founded-year-error" : undefined}
          />
          {fieldErrors.founded_year && (
            <p id="club-founded-year-error" className="text-xs text-destructive">
              {fieldErrors.founded_year}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="club-description">{t("clubs.form.descriptionLabel")}</Label>
        <Textarea
          id="club-description"
          name="description"
          placeholder={t("clubs.form.descriptionPlaceholder")}
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? "club-description-error" : undefined}
        />
        {fieldErrors.description && (
          <p id="club-description-error" className="text-xs text-destructive">
            {fieldErrors.description}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="club-logo">{t("clubs.form.logoLabel")}</Label>
        <div className="flex items-center gap-4">
          {(previewLogo ?? currentLogo) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewLogo ?? currentLogo ?? undefined}
              alt={t("clubs.form.logoPreviewAlt")}
              className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-foreground/10"
            />
          )}
          <Input
            id="club-logo"
            name="logo"
            type="file"
            accept="image/*"
            className="h-10 max-w-md"
            onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
            aria-invalid={Boolean(fieldErrors.logo)}
            aria-describedby={fieldErrors.logo ? "club-logo-error" : undefined}
          />
        </div>
        {fieldErrors.logo ? (
          <p id="club-logo-error" className="text-xs text-destructive">
            {fieldErrors.logo}
          </p>
        ) : (
          <p className="text-xs text-text-muted">{t("clubs.form.logoHint")}</p>
        )}
      </div>

      <div className="flex items-center gap-3 border-t border-border pt-5">
        <Button type="submit" disabled={pending}>
          {pending ? t("common.saving") : isEdit ? t("clubs.form.saveEdit") : t("clubs.form.saveCreate")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={() => router.push(isEdit && club ? `/clubs/${club.id}` : "/clubs")}
        >
          {t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
