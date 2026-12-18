// toggle:sentry:file
use laravel::Application;
use laravel::config::Env;
use laravel::crypt::{Cipher, Encrypter};
use laravel::testing::MakesHttpRequests;

fn app(env: impl IntoIterator<Item = (&'static str, &'static str)>) -> Application {
    app::configure()
        .replace_env(Env::from_iter(env))
        .with_env("APP_BASE_PATH", env!("CARGO_MANIFEST_DIR"))
        .with_env("APP_ENV", "testing")
        .with_env("APP_KEY", Encrypter::generate_key(Cipher::Aes256Cbc))
        .with_env("INERTIA_SSR", "false")
        .with_env("SESSION_DRIVER", "memory")
        .create()
}

#[laravel::test]
async fn shares_the_configured_sentry_dsn() {
    let dsn = "http://public@127.0.0.1:1/1";

    app([("SENTRY_DSN", dsn)])
        .get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("sentryDsn", dsn);
}

#[laravel::test]
async fn shares_the_dsn_without_a_trailing_slash() {
    app([("SENTRY_DSN", "http://public@127.0.0.1:1/1/")])
        .get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("sentryDsn", "http://public@127.0.0.1:1/1");
}

#[laravel::test]
async fn omits_sentry_dsn_when_unset() {
    app([])
        .get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .missing("sentryDsn");
}

#[laravel::test]
async fn does_not_share_a_dsn_with_a_secret_key() {
    app([("SENTRY_DSN", "http://public:example@127.0.0.1:1/1")])
        .get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .missing("sentryDsn");
}
