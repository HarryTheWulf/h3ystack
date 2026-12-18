use laravel::Application;
use laravel::config::mail::MailerConfig;
use laravel::foundation::ApplicationBuilder;
use laravel::head::Head;
use laravel::inertia;
use laravel::model;
// toggle:passkeys:start
use laravel_passkey::{PasskeysConfig, PasskeysServiceProvider};
// toggle:passkeys:end

use crate::console::Serve;
use crate::http::middleware::{HandleInertiaRequests, check_session_version};
use crate::mail::{SmtpConfig, SmtpTransport};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        // toggle:sentry:start
        .with_config(crate::sentry::configure)
        .with_errors(crate::sentry::register_reporter)
        // toggle:sentry:end
        // toggle:s3:start
        .with_config(crate::storage::configure)
        // toggle:s3:end
        .with_migrations(migrations())
        // toggle:passkeys:start
        .with_providers(|providers| {
            providers.add(PasskeysServiceProvider::<User>::new().ignore_routes());
        })
        // toggle:passkeys:end
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_config(|config, env| {
            // toggle:passkeys:start
            config.section_mut::<PasskeysConfig>().redirect = "/dashboard".into();
            // toggle:passkeys:end
            config.set(SmtpConfig {
                host: env.get("MAIL_HOST").unwrap_or_else(|| "127.0.0.1".into()),
                port: env.get("MAIL_PORT").unwrap_or(1025),
                username: env.get("MAIL_USERNAME"),
                password: env.get("MAIL_PASSWORD"),
                encryption: env.get("MAIL_ENCRYPTION").unwrap_or_else(|| "none".into()),
            });
            config.mail.add_mailer("smtp", MailerConfig::custom("smtp"));
        })
        .with_services(|app| {
            app.mail().extend("smtp", async |app, _| {
                SmtpTransport::new(app.config().section::<SmtpConfig>())
            });
        })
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
                web.append(check_session_version);
                web.append(inertia::middleware(HandleInertiaRequests));
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
