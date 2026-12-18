// toggle:passkeys:file
use laravel::auth::Auth;
use laravel::container::Inject;
use laravel::http::{Request, Response};
use laravel_passkey::{Passkey, Passkeys, http};
use schemars::JsonSchema;
use serde::Serialize;

use crate::http::middleware::SESSION_VERSION;
use crate::models::User;

#[derive(Serialize, JsonSchema)]
pub struct PasskeySummary {
    id: String,
    name: String,
}

impl From<Passkey> for PasskeySummary {
    fn from(passkey: Passkey) -> Self {
        Self {
            id: passkey.id.to_string(),
            name: passkey.name,
        }
    }
}

pub async fn login(
    auth: Auth<User>,
    passkeys: Inject<Passkeys<User>>,
    request: Request,
) -> laravel::Result<Response> {
    let session = request.session()?.clone();
    let response = http::login(auth.clone(), passkeys, request).await?;
    if let Some(user) = auth.user().await? {
        session.put(SESSION_VERSION, user.session_version);
    }
    Ok(response)
}
