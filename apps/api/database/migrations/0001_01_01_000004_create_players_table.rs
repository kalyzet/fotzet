use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("players", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("photo_path").nullable();
            table.date("date_of_birth").nullable();
            table.small_integer("height_cm").nullable();
            table.small_integer("weight_kg").nullable();
            table.string("preferred_foot").length(20).nullable();
            table.string("primary_position").length(10);
            table.json("secondary_positions").nullable();
            table.json("attributes").nullable();
            table.timestamps();
        })
        .await
}
