// toggle:passkeys:file
#[path = "passkeys/authenticator.rs"]
mod authenticator;

use authenticator::Authenticator;
use laravel::mail::{self, Message};
use laravel::testing::prelude::*;
use serde_json::json;

#[laravel::test]
async fn a_registered_passkey_signs_in_and_can_be_removed(app: Application) {
    let email = "passkeys@example.com";
    let mail = mail::fake();
    app.post("/sign-in")
        .form([("email", email)])
        .await
        .assert_redirect_to("/check-your-email");
    let messages = mail.sent::<Message>();
    let link = messages[0]
        .text()
        .unwrap()
        .lines()
        .find(|line| line.starts_with("http"))
        .expect("email should include a sign-in link");
    let sign_in = app.get(link).await;
    sign_in.assert_redirect_to("/dashboard");

    let mut authenticator = Authenticator::default();
    let registration = app
        .get("/user/passkeys/options")
        .with_cookies_from(&sign_in)
        .await;
    registration.assert_ok();
    let passkey = authenticator.register(&registration.json()["options"]);
    let registered = app
        .post("/user/passkeys")
        .with_cookies_from(&registration)
        .json(json!({ "name": "Work laptop", "credential": passkey }))
        .await;
    registered
        .assert_ok()
        .assert_json(json!({ "status": "passkey-registered" }));
    let id = registered.json()["id"]
        .as_str()
        .expect("a passkey ID")
        .to_owned();
    app.get("/account")
        .with_cookies_from(&registered)
        .await
        .assert_ok()
        .assert_inertia()
        .equals("passkeys", json!([{ "name": "Work laptop", "id": id }]));

    app.post("/sign-out-everywhere")
        .with_cookies_from(&registered)
        .await
        .assert_redirect_to("/sign-in");
    let options = app.get("/passkeys/login/options").await;
    options.assert_ok();
    let assertion = authenticator.sign(&options.json()["options"]);
    let authenticated = app
        .post("/passkeys/login")
        .with_cookies_from(&options)
        .json(json!({ "credential": assertion }))
        .await;
    authenticated
        .assert_ok()
        .assert_json_path("redirect", laravel::url::to("/dashboard"));
    app.get("/dashboard")
        .with_cookies_from(&authenticated)
        .await
        .assert_ok()
        .assert_inertia()
        .equals("email", email);

    app.delete(format!("/user/passkeys/{id}"))
        .with_cookies_from(&authenticated)
        .header("accept", "application/json")
        .await
        .assert_ok()
        .assert_json(json!({ "status": "passkey-deleted" }));
    app.get("/account")
        .with_cookies_from(&authenticated)
        .await
        .assert_ok()
        .assert_inertia()
        .equals("passkeys", json!([]));
}
