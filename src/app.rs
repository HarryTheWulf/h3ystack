use laravel::Application;
use laravel::config::mail::MailerConfig;
use laravel::foundation::ApplicationBuilder;
use laravel::head::Head;
use laravel::inertia;
use laravel::model;

use crate::console::Serve;
use crate::http::middleware::{HandleInertiaRequests, check_session_version};
use crate::mail::{SmtpConfig, SmtpTransport};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_config(|config, env| {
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
