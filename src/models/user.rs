use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::model;
use laravel::time::Timestamp;

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: i64,
    pub email: String,
    #[serde(skip)]
    pub password: Option<PasswordHash>,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    #[default]
    #[serde(skip)]
    pub session_version: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
// toggle:passkeys:start

impl laravel_passkey::PasskeyAuthenticatable for User {}
// toggle:passkeys:end
