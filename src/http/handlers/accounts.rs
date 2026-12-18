use laravel::auth::{Auth, Authenticated};
use laravel::http::{Method, Query, Redirect, Request};
use laravel::inertia::{self, Inertia, Page};
use laravel::mail::{self, Message};
use laravel::model::create;
use laravel::rate_limit::{self, Limit};
use laravel::routing::Params;
use laravel::validation::ValidRequest;
use laravel::{db, str};
use schemars::JsonSchema;
use serde::Serialize;
use sha2::{Digest, Sha256};

use crate::http::middleware::SESSION_VERSION;
use crate::models::User;
// toggle:passkeys:start
use super::passkeys::PasskeySummary;
use laravel_passkey::PasskeyAuthenticatable;
// toggle:passkeys:end

const LINK_LIFETIME_SECONDS: i64 = 5 * 60;
const TOKEN_LENGTH: usize = 40;

#[derive(Serialize, JsonSchema, typegen::Page)]
#[page("SignIn")]
pub struct SignInProps {
    expired: bool,
}

#[derive(Serialize, JsonSchema, typegen::Page)]
#[page("CheckYourEmail")]
pub struct CheckYourEmailProps {}

#[derive(Serialize, JsonSchema, typegen::Page)]
#[page("Dashboard")]
pub struct DashboardProps {
    email: String,
}

#[derive(Serialize, JsonSchema, typegen::Page)]
#[page("Account")]
pub struct AccountProps {
    email: String,
    // toggle:passkeys:start
    passkeys: Vec<PasskeySummary>,
    // toggle:passkeys:end
}

#[laravel::query]
pub struct SignInQuery {
    #[default]
    expired: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct EmailLink {
    #[transform(lowercase)]
    #[validate(required, email, max_length(254))]
    email: String,
}

#[laravel::auth::page(login)]
pub async fn sign_in(Query(query): Query<SignInQuery>) -> Page {
    inertia::render(
        <SignInProps as typegen::Page>::COMPONENT,
        SignInProps {
            expired: query.expired,
        },
    )
}

pub async fn check_your_email() -> Page {
    inertia::render(
        <CheckYourEmailProps as typegen::Page>::COMPONENT,
        CheckYourEmailProps {},
    )
}

pub async fn request_link(form: ValidRequest<EmailLink>) -> laravel::Result<Redirect> {
    rate_limit::attempt(
        &format!("magic-link:ip:{}", form.request().ip()),
        Limit::per_minute(5),
    )
    .await??;
    rate_limit::attempt(
        &format!("magic-link:email:{}", token_hash(&form.email)),
        Limit::per_hour(3),
    )
    .await??;

    let token = str::random(TOKEN_LENGTH);
    let now = laravel::now().timestamp().as_second();
    db::table("magic_links")
        .filter(db::col("expires_at").le(now))
        .delete()
        .await?;
    db::table("magic_links")
        .insert(db::values! {
            token_hash: token_hash(&token),
            email: form.email.as_str(),
            expires_at: now + LINK_LIFETIME_SECONDS,
        })
        .await?;

    let app = &laravel::config().app;
    let link = format!("{}/sign-in/{}", app.url.trim_end_matches('/'), token);
    mail::mailer("smtp")
        .to(form.email.as_str())
        .send(Message::new().subject(format!("Sign in to {}", app.name)).text(format!(
            "Open this link to sign in or create an account:\n\n{link}\n\nIt works once, within 5 minutes. If you didn't ask to sign in, ignore this email."
        )))
        .await?;

    Ok(Redirect::to("/check-your-email"))
}

pub async fn consume_link(
    auth: Auth<User>,
    Params(token): Params<String>,
    request: Request,
) -> laravel::Result<Redirect> {
    if request.method() == Method::HEAD {
        return Ok(link_redirect("/sign-in"));
    }
    let invalid = || link_redirect("/sign-in?expired=true");
    if token.len() != TOKEN_LENGTH || !token.bytes().all(|byte| byte.is_ascii_alphanumeric()) {
        return Ok(invalid());
    }
    let hash = token_hash(&token);
    let now = laravel::now().timestamp().as_second();
    let Some(link) = db::query!(
        "DELETE FROM magic_links WHERE token_hash = {hash} AND expires_at > {now} RETURNING email"
    )
    .delete_returning()
    .await?
    else {
        return Ok(invalid());
    };
    let email: String = link.try_get("email")?;
    let user = User::first_or_create(User::email.eq(&email), create!(User { .. })).await?;
    auth.login(&user).await?;
    request
        .session()?
        .put(SESSION_VERSION, user.session_version);
    Ok(link_redirect("/dashboard"))
}

fn token_hash(value: &str) -> String {
    hex::encode(Sha256::digest(value.as_bytes()))
}

fn link_redirect(path: &str) -> Redirect {
    Redirect::to(path)
        .with_header("cache-control", "no-store")
        .with_header("referrer-policy", "no-referrer")
}

#[laravel::auth::page(home)]
pub async fn dashboard(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        <DashboardProps as typegen::Page>::COMPONENT,
        DashboardProps { email: user.email },
    )
    .encrypt_history(true)
}

pub async fn account(Authenticated(account_user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        <AccountProps as typegen::Page>::COMPONENT,
        AccountProps {
            // toggle:passkeys:start
            passkeys: account_user
                .passkeys()
                .await?
                .into_iter()
                .map(PasskeySummary::from)
                .collect(),
            // toggle:passkeys:end
            email: account_user.email,
        },
    )
    .encrypt_history(true))
}

pub async fn sign_out(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout_current_device().await?;
    inertia.clear_history();
    Ok(Redirect::to("/sign-in"))
}

pub async fn sign_out_everywhere(
    Authenticated(user): Authenticated<User>,
    auth: Auth<User>,
    inertia: Inertia,
) -> laravel::Result<Redirect> {
    User::query()
        .filter(User::id.eq(user.id))
        .increment(User::session_version, 1)
        .await?;
    sign_out(auth, inertia).await
}
