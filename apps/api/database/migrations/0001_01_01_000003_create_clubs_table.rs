use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("clubs", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("slug").unique();
            table.string("logo_path").nullable();
            table.string("category").length(100);
            table.string("country").length(100).nullable();
            table.text("description").nullable();
            table.small_integer("founded_year").nullable();
            table.timestamps();
            table.soft_deletes();
        })
        .await
}
