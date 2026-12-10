use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("player_transfers", |table| {
            table.id();
            table.foreign_id("player_id").constrained().cascade_on_delete();
            table.big_integer("from_club_id").nullable();
            table.big_integer("to_club_id");
            table.timestamp("transferred_at");
            table.text("notes").nullable();
            table.timestamps();
            
            table.index("player_id");
            table.index("from_club_id");
            table.index("to_club_id");
        })
        .await
}
