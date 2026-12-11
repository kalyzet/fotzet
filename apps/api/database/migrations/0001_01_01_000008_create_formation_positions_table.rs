use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("formation_positions", |table| {
            table.id();
            table.foreign_id("formation_id").constrained().cascade_on_delete();
            table
                .foreign_id("player_id")
                .nullable()
                .constrained()
                .null_on_delete();
            table.string("position_code").length(10);
            table.double("x");
            table.double("y");
            table.timestamps();
            table.index("formation_id");
            table.index("player_id");
        })
        .await
}
