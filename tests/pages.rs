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
// toggle:umami:start

fn analytics_app(vars: &[(&str, &str)]) -> Application {
    let env = laravel::config::Env::from_iter(
        [
            ("APP_ENV", "testing"),
            ("APP_BASE_PATH", env!("CARGO_MANIFEST_DIR")),
            ("INERTIA_SSR", "false"),
            ("SESSION_DRIVER", "memory"),
        ]
        .into_iter()
        .chain(vars.iter().copied()),
    );

    app::configure()
        .replace_env(env)
        .with_env(
            "APP_KEY",
            laravel::crypt::Encrypter::generate_key(laravel::crypt::Cipher::Aes256Cbc),
        )
        .create()
}

#[tokio::test]
async fn home_renders_umami_when_both_settings_are_set() {
    analytics_app(&[
        ("UMAMI_URL", "tracking-script.js"),
        ("UMAMI_WEBSITE_ID", "test-website"),
    ])
    .get("/")
    .await
    .assert_ok()
    .assert_see_html(
        r#"<script defer src="tracking-script.js" data-website-id="test-website"></script>"#,
    );
}

#[tokio::test]
async fn home_omits_umami_without_a_website_id() {
    analytics_app(&[("UMAMI_URL", "tracking-script.js")])
        .get("/")
        .await
        .assert_ok()
        .assert_dont_see_html("tracking-script.js")
        .assert_dont_see_html("data-website-id=");
}

#[tokio::test]
async fn home_omits_umami_without_a_script_url() {
    analytics_app(&[("UMAMI_WEBSITE_ID", "test-website")])
        .get("/")
        .await
        .assert_ok()
        .assert_dont_see_html("data-website-id=");
}

#[tokio::test]
async fn home_omits_umami_with_neither_setting() {
    analytics_app(&[])
        .get("/")
        .await
        .assert_ok()
        .assert_dont_see_html("data-website-id=");
}

#[tokio::test]
async fn home_omits_umami_when_both_settings_are_empty() {
    analytics_app(&[("UMAMI_URL", ""), ("UMAMI_WEBSITE_ID", "")])
        .get("/")
        .await
        .assert_ok()
        .assert_dont_see_html("data-website-id=");
}
// toggle:umami:end
