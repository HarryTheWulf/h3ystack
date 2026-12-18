// @toggle-file s3

use laravel::config::filesystems::S3Disk;
use laravel::config::{Config, Env};

pub fn configure(config: &mut Config, env: &Env) {
    if let Some(bucket) = env.get::<String>("S3_BUCKET") {
        let mut disk = S3Disk::new(
            bucket,
            env.get::<String>("S3_REGION")
                .unwrap_or_else(|| "us-east-1".into()),
        )
        .credentials(
            env.require::<String>("S3_ACCESS_KEY_ID"),
            env.require::<String>("S3_SECRET_ACCESS_KEY"),
        );
        disk.endpoint = env.get("S3_ENDPOINT");
        disk.path_style = env.get("S3_PATH_STYLE").unwrap_or(false);
        config.filesystems.add_disk("s3", disk);
    }
}
