// @toggle-file s3

use laravel::Application;
use laravel::testing::prelude::*;

#[laravel::test]
async fn storage_example_reads_back_the_file_written_to_minio(app: Application) {
    let response = app.post("/examples/storage").await;
    response.assert_ok();
    assert_eq!(response.text(), "Hello from h3ystack!\n");
}
