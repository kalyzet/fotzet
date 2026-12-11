use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tactical_scenarios", |table| {
            table.id();
            table.foreign_id("tactic_id").constrained().cascade_on_delete();
            table.string("name");
            table.integer("sort_order").default(0);
            table.timestamps();
            table.index("tactic_id");
        })
        .await
}
