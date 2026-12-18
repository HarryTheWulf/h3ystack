pub struct HandleInertiaRequests;

impl laravel::inertia::Middleware for HandleInertiaRequests {
    async fn share(
        &self,
        _request: &laravel::http::Request,
    ) -> laravel::Result<laravel::inertia::Props> {
        let props = laravel::inertia::Props::new();
        // toggle:sentry:start
        let props = match laravel::config().get::<crate::sentry::Sentry>() {
            Some(sentry) => props.with("sentryDsn", sentry.public_dsn().to_owned()),
            None => props,
        };
        // toggle:sentry:end
        Ok(props)
    }
}
