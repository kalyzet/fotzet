use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tactics", |table| {
            table.id();
            table.foreign_id("club_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("category").length(100);
            table.text("description").nullable();
            table.timestamps();
            table.index("club_id");
        })
        .await
}
