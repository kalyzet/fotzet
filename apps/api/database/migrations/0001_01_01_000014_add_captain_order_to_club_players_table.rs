use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE club_players ADD COLUMN captain_order SMALLINT")
        .statement()
        .await?;

    // Satu peringkat kapten hanya boleh dipegang satu pemain aktif per klub.
    tx.query(
        "CREATE UNIQUE INDEX club_players_club_id_captain_order_active_unique \
         ON club_players (club_id, captain_order) \
         WHERE status = 'active' AND captain_order IS NOT NULL",
    )
    .statement()
    .await?;

    Ok(())
}
