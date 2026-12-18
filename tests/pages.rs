use laravel::Application;
use laravel::testing::prelude::*;

#[laravel::test]
async fn home_serves_inertia_page_props(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .equals("name", "h3ystack");
}

#[laravel::test]
async fn health_reports_the_app_is_ready(app: Application) {
    app.get("/health").await.assert_ok();
}

#[laravel::test]
async fn unknown_pages_return_not_found(app: Application) {
    app.get("/missing").await.assert_not_found();
}
