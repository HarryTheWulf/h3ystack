use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::head::Head;
use laravel::routing::Router;

use crate::http::handlers::{accounts, home};

pub fn routes(route: &mut Router) {
    route.get("/", home::show);
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route
            .get("/sign-in", accounts::sign_in)
            .with_head(Head::new().title("Sign in"));
        route.post("/sign-in", accounts::request_link);
        route.get("/sign-in/{token}", accounts::consume_link);
        route
            .get("/check-your-email", accounts::check_your_email)
            .with_head(Head::new().title("Check your email"));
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
    });
}
