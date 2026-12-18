// toggle:sentry:file
use std::error::Error;

use laravel::config::{Config, Env};
use laravel::errors::Errors;
use sentry::types::Dsn;

pub(crate) struct Sentry {
    public_dsn: String,
    dsn: Dsn,
}

impl Sentry {
    pub(crate) fn public_dsn(&self) -> &str {
        &self.public_dsn
    }
}

pub(crate) fn configure(config: &mut Config, env: &Env) {
    if let Some(raw) = env.get::<String>("SENTRY_DSN")
        && let Ok(dsn) = raw.parse::<Dsn>()
        && dsn.secret_key().is_none()
    {
        let public_dsn = dsn.to_string().replacen(":@", "@", 1);
        config.set(Sentry { public_dsn, dsn });
    }
}

pub(crate) fn register_reporter(errors: &mut Errors, config: &Config) {
    let Some(sentry) = config.get::<Sentry>() else {
        return;
    };

    let client = sentry::Client::from(sentry::apply_defaults(sentry.dsn.clone().into()));

    errors.report_all(move |error| {
        let boxed: Box<dyn Error + Send + Sync> = error.clone().into();
        let mut event = sentry::event_from_error(boxed.as_ref());
        if let Some(exception) = event.exception.values.last_mut() {
            exception.ty = error.type_name().to_owned();
        }
        client.capture_event(event, None);
    });
}
