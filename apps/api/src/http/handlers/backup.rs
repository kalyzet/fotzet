use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use laravel::config::database::Source;
use laravel::db::DatabaseManager;
use laravel::http::{Created, File, NoContent};
use laravel::prelude::*;
use laravel::validation::{ValidRequest, invalid};
use serde::Serialize;
use serde_json::{Value, json};
use tokio::process::Command;

use crate::i18n::{Locale, t};

#[derive(Serialize)]
pub struct BackupEntry {
    pub name: String,
    pub size: u64,
    pub created_at: i64,
}

#[laravel::input]
#[validate(authenticated)]
pub struct RestoreBackup {
    #[validate(required)]
    pub confirm: String,
}

fn backup_dir() -> PathBuf {
    laravel::config().app.storage_path("backups")
}

fn is_valid_filename(name: &str) -> bool {
    name.len() <= 120
        && name.ends_with(".sql")
        && !name.contains("..")
        && name
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.'))
}

fn resolve(name: &str) -> laravel::Result<PathBuf> {
    if !is_valid_filename(name) {
        return Err(laravel::abort(404));
    }

    Ok(backup_dir().join(name))
}

fn find_pg_tool(tool: &str) -> Option<PathBuf> {
    let file = if cfg!(windows) {
        format!("{tool}.exe")
    } else {
        tool.to_owned()
    };

    if let Ok(dir) = std::env::var("PG_BIN") {
        let candidate = PathBuf::from(dir).join(&file);
        if candidate.is_file() {
            return Some(candidate);
        }
    }

    if let Some(paths) = std::env::var_os("PATH") {
        for dir in std::env::split_paths(&paths) {
            let candidate = dir.join(&file);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    let program_files = std::env::var("ProgramFiles").ok()?;
    let base = PathBuf::from(program_files).join("PostgreSQL");
    let entries = std::fs::read_dir(base).ok()?;
    let mut versions: Vec<PathBuf> = entries.flatten().map(|entry| entry.path()).collect();
    versions.sort();
    versions.reverse();

    for version in versions {
        let candidate = version.join("bin").join(&file);
        if candidate.is_file() {
            return Some(candidate);
        }
    }

    None
}

fn pg_tool_or_abort(tool: &str) -> laravel::Result<PathBuf> {
    find_pg_tool(tool).ok_or_else(|| {
        laravel::abort_with(
            500,
            format!("{tool} tidak ditemukan. Set env PG_BIN atau tambahkan folder bin PostgreSQL ke PATH."),
        )
    })
}

fn database_url(database: &DatabaseManager) -> laravel::Result<String> {
    let name = database.default_connection_name();
    let config = database.configuration(&name)?;

    match config.source {
        Source::Url(url) => Ok(url),
        Source::Postgres(options) => {
            let database = options.database.as_deref().ok_or_else(|| {
                laravel::abort_with(500, "Koneksi PostgreSQL tidak menentukan nama database.")
            })?;
            let password = options
                .password
                .as_deref()
                .map(|password| format!(":{password}"))
                .unwrap_or_default();
            Ok(format!(
                "postgres://{}{}@{}:{}/{}?sslmode={}",
                options.username,
                password,
                options.host,
                options.port,
                database,
                options.ssl_mode.as_str(),
            ))
        }
        _ => Err(laravel::abort_with(
            500,
            "Backup hanya mendukung koneksi database PostgreSQL.",
        )),
    }
}

fn unix_seconds(time: std::io::Result<SystemTime>) -> i64 {
    time.ok()
        .and_then(|time| time.duration_since(UNIX_EPOCH).ok())
        .map(|duration| duration.as_secs() as i64)
        .unwrap_or(0)
}

fn unique_suffix() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_nanos() % 1_000_000_000)
        .unwrap_or(0)
}

fn new_backup_name(prefix: &str) -> String {
    let stamp = laravel::now().format("%Y%m%d-%H%M%S");
    format!("{prefix}-{stamp}-{}.sql", unique_suffix())
}

async fn dump_to(url: &str, destination: &Path) -> laravel::Result<()> {
    let pg_dump = pg_tool_or_abort("pg_dump")?;

    let output = Command::new(pg_dump)
        .args(["--clean", "--if-exists", "--no-owner", "--no-privileges"])
        .arg(url)
        .output()
        .await
        .map_err(|error| laravel::abort_with(500, format!("Gagal menjalankan pg_dump: {error}")))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(laravel::abort_with(
            500,
            format!("pg_dump gagal: {}", stderr.trim()),
        ));
    }

    tokio::fs::write(destination, output.stdout)
        .await
        .map_err(|error| laravel::abort_with(500, format!("Gagal menulis file backup: {error}")))?;

    Ok(())
}

async fn entry_for(path: &Path) -> Option<BackupEntry> {
    let name = path.file_name()?.to_str()?.to_owned();
    if !is_valid_filename(&name) {
        return None;
    }

    let metadata = tokio::fs::metadata(path).await.ok()?;
    let created_at = unix_seconds(metadata.modified());

    Some(BackupEntry {
        name,
        size: metadata.len(),
        created_at,
    })
}

pub async fn index() -> laravel::Result<Json<Vec<BackupEntry>>> {
    let mut entries = Vec::new();
    let dir = backup_dir();

    if let Ok(mut read_dir) = tokio::fs::read_dir(&dir).await {
        while let Ok(Some(entry)) = read_dir.next_entry().await {
            let path = entry.path();
            if !path.is_file() {
                continue;
            }
            if let Some(item) = entry_for(&path).await {
                entries.push(item);
            }
        }
    }

    entries.sort_by(|a, b| b.created_at.cmp(&a.created_at).then(b.name.cmp(&a.name)));

    Ok(Json(entries))
}

pub async fn store(database: Inject<DatabaseManager>) -> laravel::Result<Created<BackupEntry>> {
    let url = database_url(&database)?;
    let dir = backup_dir();

    tokio::fs::create_dir_all(&dir)
        .await
        .map_err(|error| laravel::abort_with(500, format!("Gagal membuat folder backup: {error}")))?;

    let name = new_backup_name("backup");
    let destination = dir.join(&name);

    dump_to(&url, &destination).await?;

    let entry = entry_for(&destination)
        .await
        .ok_or_else(|| laravel::abort_with(500, "File backup gagal dibuat."))?;

    Ok(Created(entry))
}

pub async fn download(Params(filename): Params<String>) -> laravel::Result<File> {
    let path = resolve(&filename)?;

    if !path.is_file() {
        return Err(laravel::abort(404));
    }

    Ok(File::download(path).name(filename))
}

pub async fn destroy(Params(filename): Params<String>) -> laravel::Result<NoContent> {
    let path = resolve(&filename)?;

    tokio::fs::remove_file(&path)
        .await
        .map_err(|_| laravel::abort(404))?;

    Ok(NoContent)
}

pub async fn restore(
    Params(filename): Params<String>,
    database: Inject<DatabaseManager>,
    input: ValidRequest<RestoreBackup>,
) -> laravel::Result<Json<Value>> {
    let locale = Locale::from_request(input.request());
    let path = resolve(&filename)?;

    if !path.is_file() {
        return Err(laravel::abort(404));
    }

    if input.confirm != filename {
        invalid!(confirm => t("backup.confirm_mismatch", locale));
    }

    // Lapis pengaman 1: backup otomatis sebelum restore dijalankan.
    let url = database_url(&database)?;
    let dir = backup_dir();
    let pre_restore_name = new_backup_name("backup-pra-restore");
    dump_to(&url, &dir.join(&pre_restore_name)).await?;

    // Lapis pengaman 2: konfirmasi ketik filename sudah divalidasi di atas.
    let psql = pg_tool_or_abort("psql")?;
    let output = Command::new(psql)
        .arg(&url)
        .args(["--file"])
        .arg(&path)
        .args(["--set", "ON_ERROR_STOP=1", "--quiet"])
        .output()
        .await
        .map_err(|error| laravel::abort_with(500, format!("Gagal menjalankan psql: {error}")))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(laravel::abort_with(
            500,
            format!("Restore gagal: {}", stderr.trim()),
        ));
    }

    Ok(Json(json!({
        "status": "restored",
        "restored_from": filename,
        "pre_restore_backup": pre_restore_name,
    })))
}
