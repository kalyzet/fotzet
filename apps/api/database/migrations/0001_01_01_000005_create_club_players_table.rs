use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("club_players", |table| {
            table.id();
            table.foreign_id("club_id").constrained().cascade_on_delete();
            table.foreign_id("player_id").constrained().cascade_on_delete();
            table.small_integer("jersey_number").nullable();
            table.date("joined_at");
            table.date("left_at").nullable();
            table.string("status").length(20).default("active");
            table.timestamps();
            
            table.index(&["player_id", "status"]);
            table.index(&["club_id", "jersey_number", "status"]);
        })
        .await
}
