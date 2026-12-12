use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE players ADD COLUMN nationality VARCHAR(100)")
        .statement()
        .await?;

    Ok(())
}
