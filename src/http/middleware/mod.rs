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

pub struct HandleInertiaRequests;

impl laravel::inertia::Middleware for HandleInertiaRequests {}
