use laravel::http::Request;
use laravel::validation::InvalidInput;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Locale {
    Id,
    En,
}

impl Locale {
    pub fn from_accept_language(value: Option<&str>) -> Self {
        let Some(value) = value else {
            return Locale::Id;
        };

        for part in value.split(',') {
            let tag = part.split(';').next().unwrap_or("").trim();
            let base = tag.split(['-', '_']).next().unwrap_or("");
            if base.eq_ignore_ascii_case("en") {
                return Locale::En;
            }
            if base.eq_ignore_ascii_case("id") || base.eq_ignore_ascii_case("in") {
                return Locale::Id;
            }
        }

        Locale::Id
    }

    pub fn from_request(request: &Request) -> Self {
        Self::from_accept_language(request.header("accept-language"))
    }
}

fn template(key: &str, locale: Locale) -> Option<&'static str> {
    let (id, en) = match key {
        "auth.email_not_registered" => ("Email tidak terdaftar.", "Email is not registered."),
        "auth.password_incorrect" => ("Password salah.", "Password is incorrect."),
        "squads.player_not_found" => ("Pemain tidak ditemukan", "Player not found"),
        "squads.player_registered_elsewhere" => (
            "Pemain sudah terdaftar di klub lain",
            "Player is already registered at another club",
        ),
        "squads.jersey_taken" => (
            "Nomor punggung {number} sudah digunakan",
            "Jersey number {number} is already taken",
        ),
        "squads.duplicate_entries" => (
            "Terdapat pemain ganda dalam daftar",
            "The list contains duplicate players",
        ),
        "squads.non_member_entries" => (
            "Terdapat pemain yang bukan anggota skuad",
            "The list contains players who are not squad members",
        ),
        "squads.jersey_duplicate" => (
            "Nomor punggung {number} duplikat di skuad",
            "Jersey number {number} is duplicated in the squad",
        ),
        "squads.captain_order_duplicate" => (
            "Peringkat kapten {order} dipilih untuk lebih dari satu pemain",
            "Captain order {order} is assigned to more than one player",
        ),
        "transfers.both_free_agent" => (
            "Klub asal dan tujuan tidak boleh sama-sama Free Agent",
            "Source and destination clubs cannot both be Free Agent",
        ),
        "transfers.same_club" => (
            "Klub asal dan tujuan tidak boleh sama",
            "Source and destination clubs cannot be the same",
        ),
        "transfers.destination_not_found" => ("Klub tujuan tidak ditemukan", "Destination club not found"),
        "transfers.jersey_taken" => (
            "Nomor punggung {number} sudah digunakan di klub tujuan",
            "Jersey number {number} is already taken at the destination club",
        ),
        "backup.confirm_mismatch" => ("Nama file tidak cocok", "File name does not match"),
        "validation.required" => ("{attribute} wajib diisi.", "The {attribute} field is required."),
        "validation.email" => (
            "{attribute} harus berupa alamat email yang valid.",
            "The {attribute} field must be a valid email address.",
        ),
        "validation.max_length" => (
            "{attribute} tidak boleh lebih dari {max} karakter.",
            "The {attribute} field must not be greater than {max} characters.",
        ),
        "validation.min_length" => (
            "{attribute} minimal {min} karakter.",
            "The {attribute} field must be at least {min} characters.",
        ),
        "validation.min_value" => (
            "{attribute} minimal {min}.",
            "The {attribute} field must be at least {min}.",
        ),
        "validation.max_value" => (
            "{attribute} tidak boleh lebih dari {max}.",
            "The {attribute} field must not be greater than {max}.",
        ),
        "validation.selected" => (
            "Pilihan {attribute} tidak valid.",
            "The selected {attribute} is invalid.",
        ),
        "validation.current_password" => ("Password lama salah.", "The password is incorrect."),
        "validation.confirmed" => (
            "Konfirmasi {attribute} tidak cocok.",
            "The {attribute} field confirmation does not match.",
        ),
        "validation.image" => (
            "{attribute} harus berupa gambar.",
            "The {attribute} field must be an image.",
        ),
        "validation.max_kilobytes" => (
            "{attribute} tidak boleh lebih dari {max} kilobyte.",
            "The {attribute} field must not be greater than {max} kilobytes.",
        ),
        "validation.date" => (
            "{attribute} harus berupa tanggal yang valid.",
            "The {attribute} field must be a valid date.",
        ),
        "validation.string" => (
            "{attribute} harus berupa teks.",
            "The {attribute} field must be a string.",
        ),
        "validation.integer" => (
            "{attribute} harus berupa bilangan bulat.",
            "The {attribute} field must be an integer.",
        ),
        "validation.numeric" => (
            "{attribute} harus berupa angka.",
            "The {attribute} field must be a number.",
        ),
        "validation.boolean" => (
            "{attribute} harus true atau false.",
            "The {attribute} field must be true or false.",
        ),
        "validation.array" => (
            "{attribute} harus berupa array.",
            "The {attribute} field must be an array.",
        ),
        "validation.list" => (
            "{attribute} harus berupa daftar.",
            "The {attribute} field must be a list.",
        ),
        "validation.invalid" => ("{attribute} tidak valid.", "The {attribute} field is invalid."),
        "validation.password_letters" => (
            "{attribute} harus memuat minimal satu huruf.",
            "The {attribute} field must contain at least one letter.",
        ),
        "validation.password_mixed_case" => (
            "{attribute} harus memuat minimal satu huruf besar dan satu huruf kecil.",
            "The {attribute} field must contain at least one uppercase and one lowercase letter.",
        ),
        "validation.password_numbers" => (
            "{attribute} harus memuat minimal satu angka.",
            "The {attribute} field must contain at least one number.",
        ),
        "validation.password_symbols" => (
            "{attribute} harus memuat minimal satu simbol.",
            "The {attribute} field must contain at least one symbol.",
        ),
        "validation.summary_more_one" => ("{message} (dan 1 error lainnya)", "{message} (and 1 more error)"),
        "validation.summary_more_n" => (
            "{message} (dan {count} error lainnya)",
            "{message} (and {count} more errors)",
        ),
        "validation.given_data_invalid" => ("Data yang diberikan tidak valid.", "The given data was invalid."),
        "errors.csrf_mismatch" => ("Token CSRF tidak cocok.", "CSRF token mismatch."),
        "errors.too_many_attempts" => (
            "Terlalu banyak percobaan. Coba lagi dalam {seconds} detik.",
            "Too many attempts. Try again in {seconds} seconds.",
        ),
        _ => return None,
    };

    Some(match locale {
        Locale::Id => id,
        Locale::En => en,
    })
}

pub fn t(key: &str, locale: Locale) -> &str {
    template(key, locale).unwrap_or(key)
}

pub fn tf(key: &str, locale: Locale, params: &[(&str, &str)]) -> String {
    let mut text = t(key, locale).to_owned();
    for (name, value) in params {
        text = text.replace(&format!("{{{name}}}"), value);
    }
    text
}

const LABELS: &[(&str, &str, &str)] = &[
    ("name", "nama", "name"),
    ("email", "email", "email"),
    ("password", "password", "password"),
    ("password_confirmation", "konfirmasi password", "password confirmation"),
    ("current_password", "password saat ini", "current password"),
    ("locale", "bahasa", "language"),
    ("confirm", "nama file", "file name"),
    ("remember", "ingat saya", "remember me"),
    ("category", "kategori", "category"),
    ("country", "negara", "country"),
    ("description", "deskripsi", "description"),
    ("founded_year", "tahun berdiri", "founded year"),
    ("logo", "logo", "logo"),
    ("limit", "batas", "limit"),
    ("formation_code", "kode formasi", "formation code"),
    ("is_default", "bawaan", "default"),
    ("player_id", "pemain", "player"),
    ("jersey_number", "nomor punggung", "jersey number"),
    ("captain_order", "peringkat kapten", "captain order"),
    ("entries", "daftar pemain", "entries"),
    ("to_club_id", "klub tujuan", "destination club"),
    ("notes", "catatan", "notes"),
    ("document_json", "dokumen taktik", "tactic document"),
    ("sort_order", "urutan", "sort order"),
    ("photo", "foto", "photo"),
    ("primary_position", "posisi utama", "primary position"),
    ("secondary_positions", "posisi cadangan", "secondary positions"),
    ("position", "posisi", "position"),
    ("positions", "posisi", "positions"),
    ("position_code", "posisi", "position code"),
    ("date_of_birth", "tanggal lahir", "date of birth"),
    ("height_cm", "tinggi (cm)", "height (cm)"),
    ("weight_kg", "berat (kg)", "weight (kg)"),
    ("nationality", "kebangsaan", "nationality"),
    ("preferred_foot", "kaki dominan", "preferred foot"),
    ("attributes", "atribut", "attributes"),
];

pub fn field_label(path: &str, locale: Locale) -> String {
    let leaf = path
        .rsplit('.')
        .find(|part| part.parse::<usize>().is_err())
        .unwrap_or(path);

    if let Some(&(_, id, en)) = LABELS.iter().find(|(label_path, _, _)| *label_path == leaf) {
        return match locale {
            Locale::Id => id,
            Locale::En => en,
        }
        .to_owned();
    }

    if path.split('.').any(|part| part.parse::<usize>().is_ok()) {
        path.to_owned()
    } else {
        path.replace('_', " ")
    }
}

fn classify(message: &str) -> Option<(&'static str, Vec<(&'static str, String)>)> {
    let rest = message.strip_prefix("The ")?;

    if rest == "password is incorrect." {
        return Some(("validation.current_password", vec![]));
    }

    if let Some(attr) = rest
        .strip_suffix(" is invalid.")
        .and_then(|head| head.strip_prefix("selected "))
        && !attr.is_empty()
    {
        return Some(("validation.selected", vec![]));
    }

    for (suffix, mid, key, param) in [
        (
            " characters.",
            " field must be at least ",
            "validation.min_length",
            "min",
        ),
        (
            " characters.",
            " field must not be greater than ",
            "validation.max_length",
            "max",
        ),
        (
            " kilobytes.",
            " field must not be greater than ",
            "validation.max_kilobytes",
            "max",
        ),
    ] {
        if let Some(head) = rest.strip_suffix(suffix)
            && let Some((attr, number)) = head.rsplit_once(mid)
            && !attr.is_empty()
            && !number.is_empty()
            && number.chars().all(|c| c.is_ascii_digit())
        {
            return Some((key, vec![(param, number.to_owned())]));
        }
    }

    for (mid, key, param) in [
        (" field must be at least ", "validation.min_value", "min"),
        (" field must not be greater than ", "validation.max_value", "max"),
    ] {
        if let Some((attr, number)) = rest.rsplit_once(mid)
            && !attr.is_empty()
            && let Some(number) = number.strip_suffix('.')
            && !number.is_empty()
            && number.chars().all(|c| c.is_ascii_digit())
        {
            return Some((key, vec![(param, number.to_owned())]));
        }
    }

    for (suffix, key) in [
        (" field is required.", "validation.required"),
        (" field must be a valid email address.", "validation.email"),
        (" field confirmation does not match.", "validation.confirmed"),
        (" field must be an image.", "validation.image"),
        (" field must be a valid date.", "validation.date"),
        (" field must be a string.", "validation.string"),
        (" field must be an integer.", "validation.integer"),
        (" field must be a number.", "validation.numeric"),
        (" field must be true or false.", "validation.boolean"),
        (" field must be an array.", "validation.array"),
        (" field must be a list.", "validation.list"),
        (
            " field must contain at least one uppercase and one lowercase letter.",
            "validation.password_mixed_case",
        ),
        (
            " field must contain at least one letter.",
            "validation.password_letters",
        ),
        (
            " field must contain at least one number.",
            "validation.password_numbers",
        ),
        (
            " field must contain at least one symbol.",
            "validation.password_symbols",
        ),
        (" field is invalid.", "validation.invalid"),
    ] {
        if let Some(attr) = rest.strip_suffix(suffix)
            && !attr.is_empty()
        {
            return Some((key, vec![]));
        }
    }

    None
}

pub fn localize_message(path: &str, message: &str, locale: Locale) -> String {
    let Some((key, params)) = classify(message) else {
        return message.to_owned();
    };

    let attribute = field_label(path, locale);
    let mut all: Vec<(&str, &str)> = vec![("attribute", attribute.as_str())];
    all.extend(params.iter().map(|(name, value)| (*name, value.as_str())));
    tf(key, locale, &all)
}

pub fn localize_invalid(error: &InvalidInput, locale: Locale) -> (String, serde_json::Value) {
    let mut fields = serde_json::Map::new();
    let mut flat: Vec<String> = Vec::new();

    for (path, messages) in error.errors() {
        let localized: Vec<String> = messages
            .iter()
            .map(|message| localize_message(path, message, locale))
            .collect();
        flat.extend(localized.iter().cloned());
        fields.insert(
            path.clone(),
            serde_json::Value::Array(localized.into_iter().map(serde_json::Value::String).collect()),
        );
    }

    let summary = match flat.len() {
        0 => t("validation.given_data_invalid", locale).to_owned(),
        1 => flat[0].clone(),
        more => {
            let count = (more - 1).to_string();
            let key = if more == 2 {
                "validation.summary_more_one"
            } else {
                "validation.summary_more_n"
            };
            tf(key, locale, &[("message", flat[0].as_str()), ("count", &count)])
        }
    };

    (summary, serde_json::Value::Object(fields))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accept_language_picks_the_first_supported_tag() {
        assert_eq!(Locale::from_accept_language(None), Locale::Id);
        assert_eq!(Locale::from_accept_language(Some("en-US,en;q=0.9")), Locale::En);
        assert_eq!(Locale::from_accept_language(Some("id-ID,id;q=0.9")), Locale::Id);
        assert_eq!(Locale::from_accept_language(Some("fr-FR,fr;q=0.9")), Locale::Id);
        assert_eq!(Locale::from_accept_language(Some("fr;q=0.9,en;q=0.8")), Locale::En);
    }

    #[test]
    fn classify_recognizes_rule_messages() {
        assert_eq!(
            classify("The name field is required."),
            Some(("validation.required", vec![]))
        );
        assert_eq!(
            classify("The email field must be a valid email address."),
            Some(("validation.email", vec![]))
        );
        assert_eq!(
            classify("The description field must not be greater than 1000 characters."),
            Some(("validation.max_length", vec![("max", "1000".to_owned())]))
        );
        assert_eq!(
            classify("The password field must be at least 8 characters."),
            Some(("validation.min_length", vec![("min", "8".to_owned())]))
        );
        assert_eq!(
            classify("The founded year field must be at least 1800."),
            Some(("validation.min_value", vec![("min", "1800".to_owned())]))
        );
        assert_eq!(
            classify("The founded year field must not be greater than 2100."),
            Some(("validation.max_value", vec![("max", "2100".to_owned())]))
        );
        assert_eq!(
            classify("The logo field must not be greater than 2048 kilobytes."),
            Some(("validation.max_kilobytes", vec![("max", "2048".to_owned())]))
        );
        assert_eq!(
            classify("The selected locale is invalid."),
            Some(("validation.selected", vec![]))
        );
        assert_eq!(
            classify("The password is incorrect."),
            Some(("validation.current_password", vec![]))
        );
        assert_eq!(
            classify("The password confirmation field confirmation does not match."),
            Some(("validation.confirmed", vec![]))
        );
        assert_eq!(
            classify("The logo field must be an image."),
            Some(("validation.image", vec![]))
        );
        assert_eq!(
            classify("The unknown field is invalid."),
            Some(("validation.invalid", vec![]))
        );
        assert_eq!(classify("Email tidak terdaftar."), None);
    }

    #[test]
    fn localize_message_uses_path_labels() {
        assert_eq!(
            localize_message("name", "The name field is required.", Locale::Id),
            "nama wajib diisi."
        );
        assert_eq!(
            localize_message("name", "The name field is required.", Locale::En),
            "The name field is required."
        );
        assert_eq!(
            localize_message("locale", "The selected locale is invalid.", Locale::Id),
            "Pilihan bahasa tidak valid."
        );
        assert_eq!(
            localize_message(
                "entries.0.jersey_number",
                "The entries.0.jersey_number field must be at least 1.",
                Locale::Id
            ),
            "nomor punggung minimal 1."
        );
        assert_eq!(
            localize_message("email", "Email tidak terdaftar.", Locale::En),
            "Email tidak terdaftar."
        );
    }

    #[test]
    fn localize_invalid_builds_summary_and_fields() {
        let mut error = InvalidInput::new();
        error.add("name", "The name field is required.");
        error.add("email", "The email field is required.");

        let (summary, fields) = localize_invalid(&error, Locale::Id);
        assert_eq!(summary, "nama wajib diisi. (dan 1 error lainnya)");
        assert_eq!(
            fields,
            serde_json::json!({
                "name": ["nama wajib diisi."],
                "email": ["email wajib diisi."]
            })
        );

        let (summary, fields) = localize_invalid(&error, Locale::En);
        assert_eq!(summary, "The name field is required. (and 1 more error)");
        assert_eq!(
            fields,
            serde_json::json!({
                "name": ["The name field is required."],
                "email": ["The email field is required."]
            })
        );
    }
}
