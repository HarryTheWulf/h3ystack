// @toggle-file s3

use laravel::config::app::Environment;
use laravel::{storage, str};

pub async fn round_trip() -> laravel::Result<String> {
    if !matches!(
        laravel::config().app.env,
        Environment::Local | Environment::Testing
    ) {
        laravel::abort!(404);
    }

    let disk = storage::disk("s3")?;
    let path = format!("examples/{}.txt", str::ulid());
    disk.put(&path, "Hello from h3ystack!\n").await?;
    let contents = disk.get(&path).await;
    let deleted = disk.delete(&path).await;
    let contents = contents?;
    deleted?;
    Ok(String::from_utf8(contents.to_vec())?)
}
