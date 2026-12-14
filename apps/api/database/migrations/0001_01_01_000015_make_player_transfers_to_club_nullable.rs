use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    // Transfer ke Free Agent: pemain keluar klub tanpa klub tujuan.
    tx.query("ALTER TABLE player_transfers ALTER COLUMN to_club_id DROP NOT NULL")
        .statement()
        .await?;

    Ok(())
}
