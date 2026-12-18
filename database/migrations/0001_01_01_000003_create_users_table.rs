use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("users", |table| {
            table.id();
            table.string("email").unique();
            table.string("password").nullable();
            table.remember_token();
            table.big_integer("session_version").default(0);
            table.timestamps();
        })
        .await
}
