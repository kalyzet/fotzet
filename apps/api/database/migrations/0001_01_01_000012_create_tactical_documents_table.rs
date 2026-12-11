use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tactical_documents", |table| {
            table.id();
            table.foreign_id("tactical_scenario_id").constrained().cascade_on_delete();
            table.jsonb("document_json");
            table.timestamps();
            table.index("tactical_scenario_id");
        })
        .await
}
