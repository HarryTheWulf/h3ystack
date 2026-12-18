use laravel::Application;
use laravel::foundation::ApplicationBuilder;
use laravel::head::Head;
use laravel::inertia;

use crate::console::Serve;
use crate::http::middleware::HandleInertiaRequests;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        // toggle:sentry:start
        .with_config(crate::sentry::configure)
        .with_errors(crate::sentry::register_reporter)
        // toggle:sentry:end
        .with_migrations(migrations())
        .with_commands(|commands, _| {
            commands.add::<Serve>();
        })
        .with_head(|head, config| {
            head.defaults(Head::new().title(&config.app.name));
        })
        .with_routing(|routing, _| {
            routing.web(routes::web::routes).health("/health");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests));
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
