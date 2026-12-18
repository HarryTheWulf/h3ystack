use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("magic_links", |table| {
            table.string("token_hash").length(64).primary();
            table.string("email");
            table.big_integer("expires_at").index();
        })
        .await
}
