use laravel::console::{Console, command};
use laravel::db;

#[command("migrate:isolated")]
pub async fn run(console: &mut Console) -> laravel::Result<()> {
    db::transaction(async |lock| {
        lock.query("SELECT pg_advisory_xact_lock(hashtext('h3ystack:migrate'))")
            .statement()
            .await?;

        let status = tokio::process::Command::new(std::env::current_exe()?)
            .args(["migrate", "--force"])
            .status()
            .await?;
        if !status.success() {
            return Err(laravel::Error::msg("migrate --force failed"));
        }

        Ok(())
    })
    .await?;
    console.success("Database migrations are up to date.");
    Ok(())
}
