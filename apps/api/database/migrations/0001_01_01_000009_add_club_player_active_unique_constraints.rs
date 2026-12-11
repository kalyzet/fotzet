use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    // Satu pemain hanya boleh punya satu keanggotaan klub aktif.
    tx.query(
        "CREATE UNIQUE INDEX club_players_player_id_active_unique \
         ON club_players (player_id) WHERE status = 'active'",
    )
    .statement()
    .await?;

    // Nomor punggung tidak boleh duplikat dalam satu skuad aktif.
    tx.query(
        "CREATE UNIQUE INDEX club_players_club_id_jersey_number_active_unique \
         ON club_players (club_id, jersey_number) \
         WHERE status = 'active' AND jersey_number IS NOT NULL",
    )
    .statement()
    .await?;

    Ok(())
}
