use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::head::Head;
use laravel::routing::Router;

use crate::http::handlers::{accounts, home};
// toggle:passkeys:start
use crate::{http::handlers::passkeys, models::User};
use laravel::http::middleware::Throttle;
use laravel_passkey::http;
// toggle:passkeys:end
// toggle:s3:start
use crate::http::handlers::storage;
// toggle:s3:end

pub fn routes(route: &mut Router) {
    route.get("/", home::show);
    // toggle:s3:start
    route.post("/examples/storage", storage::round_trip);
    // toggle:s3:end
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route
            .get("/sign-in", accounts::sign_in)
            .with_head(Head::new().title("Sign in"));
        route.post("/sign-in", accounts::request_link);
        route.get("/sign-in/{token}", accounts::consume_link);
        route
            .get("/check-your-email", accounts::check_your_email)
            .with_head(Head::new().title("Check your email"));
        // toggle:passkeys:start
        route
            .get("/passkeys/login/options", http::login_options::<User>)
            .middleware(Throttle::per_minute(30).bucket("passkey-options"));
        route
            .post("/passkeys/login", passkeys::login)
            .middleware(Throttle::per_minute(6).bucket("passkey-login"));
        // toggle:passkeys:end
    });
    route.middleware(Authenticate).group(|route| {
        route
            .get("/dashboard", accounts::dashboard)
            .with_head(Head::new().title("Dashboard"));
        route
            .get("/account", accounts::account)
            .with_head(Head::new().title("Account"));
        route.post("/sign-out", accounts::sign_out);
        route.post("/sign-out-everywhere", accounts::sign_out_everywhere);
        // toggle:passkeys:start
        route
            .get("/user/passkeys/options", http::registration_options::<User>)
            .middleware(Throttle::per_minute(6).bucket("passkey-registration"));
        route
            .post("/user/passkeys", http::store::<User>)
            .middleware(Throttle::per_minute(6).bucket("passkey-registration"));
        route
            .delete("/user/passkeys/{passkey}", http::destroy::<User>)
            .middleware(Throttle::per_minute(6).bucket("passkey-removal"));
        // toggle:passkeys:end
    });
}
