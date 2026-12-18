use laravel::Application;

pub fn create() -> Application {
    crate::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        // toggle:ssr:start
        .with_env("INERTIA_SSR", "false")
        // toggle:ssr:end
        .refresh_database()
        .create()
}
