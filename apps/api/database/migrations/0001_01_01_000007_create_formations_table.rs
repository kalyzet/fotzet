use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("formations", |table| {
            table.id();
            table.foreign_id("club_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("formation_code").length(20);
            table.text("description").nullable();
            table.boolean("is_default").default(false);
            table.timestamps();
            table.index("club_id");
        })
        .await
}
