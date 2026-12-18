use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};

use crate::models::User;

pub(crate) const SESSION_VERSION: &str = "session_version";

#[middleware]
pub async fn check_session_version(
    auth: Auth<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    if let Some(user) = auth.user().await?
        && request.session()?.get::<i64>(SESSION_VERSION) != Some(user.session_version)
    {
        auth.logout_current_device().await?;
    }
    Ok(next.run(request).await)
}

// toggle:umami:start
use laravel::view::minijinja::Value;

#[derive(laravel::config::Section)]
struct Umami {
    #[env("UMAMI_URL")]
    url: Option<String>,
    #[env("UMAMI_WEBSITE_ID")]
    website_id: Option<String>,
}

// toggle:umami:end
pub struct HandleInertiaRequests;

impl laravel::inertia::Middleware for HandleInertiaRequests {
    fn root_view(
        &self,
        page: &laravel::inertia::RootPage<'_>,
    ) -> laravel::Result<laravel::view::Html> {
        let view = page.view("app");
        // toggle:umami:start
        let config = laravel::config();
        let umami = config.section::<Umami>();
        let view = view
            .with_value("umami_url", Value::from(umami.url.as_deref()))
            .with_value("umami_website_id", Value::from(umami.website_id.as_deref()));
        // toggle:umami:end
        view.render()
    }
}
