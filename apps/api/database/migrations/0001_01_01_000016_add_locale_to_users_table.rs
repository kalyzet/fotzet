use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE users ADD COLUMN locale VARCHAR(5) NOT NULL DEFAULT 'id'")
        .statement()
        .await?;

    Ok(())
}
