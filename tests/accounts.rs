use std::collections::BTreeMap;

use laravel::http::Method;
use laravel::mail::{self, Message};
use laravel::testing::prelude::*;
use laravel::time::ToSpan;

fn link_in_email(text: &str) -> &str {
    text.lines()
        .find(|line| line.starts_with("http"))
        .expect("email should include a sign-in link")
}

async fn request_link(app: &Application, email: &str) {
    app.post("/sign-in")
        .form([("email", email)])
        .await
        .assert_redirect_to("/check-your-email");
}

#[laravel::test]
async fn first_use_of_a_mailed_link_creates_an_account_and_signs_in(app: Application) {
    let mail = mail::fake();
    let email = "new@example.com";

    request_link(&app, email).await;

    app.assert_database_count("users", 0).await;
    mail.assert_sent_times::<Message>(1);
    let messages = mail.sent::<Message>();
    assert!(messages[0].has_to(email));
    let link = link_in_email(messages[0].text().unwrap());

    app.request(Method::HEAD, link)
        .await
        .assert_redirect_to("/sign-in");
    app.assert_database_count("users", 0).await;

    let sign_in = app.get(link).await;
    sign_in.assert_redirect_to("/dashboard");
    app.assert_database_count("users", 1).await;
    let page = app
        .get("/account")
        .with_cookies_from(&sign_in)
        .await
        .assert_ok()
        .assert_inertia();
    page.component("Account").equals("email", email);
    assert!(page.page().encrypt_history);
}

#[laravel::test]
async fn an_existing_account_can_sign_in_with_a_new_email_link(app: Application) {
    let mail = mail::fake();
    let email = "returning@example.com";
    request_link(&app, email).await;
    app.get(link_in_email(mail.sent::<Message>()[0].text().unwrap()))
        .await
        .assert_redirect_to("/dashboard");

    request_link(&app, "Returning@Example.com").await;
    mail.assert_sent_times::<Message>(2);
    let messages = mail.sent::<Message>();
    assert!(messages[1].has_to(email));
    assert_eq!(messages[1].subject(), "Sign in to h3ystack");
    let signed_in = app.get(link_in_email(messages[1].text().unwrap())).await;
    signed_in.assert_redirect_to("/dashboard");
    let page = app
        .get("/dashboard")
        .with_cookies_from(&signed_in)
        .await
        .assert_ok()
        .assert_inertia();
    page.component("Dashboard").equals("email", email);
    assert!(page.page().encrypt_history);
    app.assert_database_count("users", 1).await;
}

#[laravel::test]
async fn used_links_do_not_create_another_session(app: Application) {
    let mail = mail::fake();
    request_link(&app, "used@example.com").await;
    let messages = mail.sent::<Message>();
    let link = link_in_email(messages[0].text().unwrap());
    app.get(link).await.assert_redirect_to("/dashboard");

    let rejected = app.get(link).await;
    rejected.assert_redirect_to("/sign-in?expired=true");
    app.get("/dashboard")
        .with_cookies_from(&rejected)
        .await
        .assert_redirect_to("/sign-in");
}

#[laravel::test]
async fn expired_links_do_not_create_a_user_or_sign_in(app: Application) {
    let mail = mail::fake();
    request_link(&app, "expired@example.com").await;
    app.travel(5.minutes());

    let rejected = app
        .get(link_in_email(mail.sent::<Message>()[0].text().unwrap()))
        .await;
    rejected.assert_redirect_to("/sign-in?expired=true");
    app.get("/account")
        .with_cookies_from(&rejected)
        .await
        .assert_redirect_to("/sign-in");
    app.assert_database_count("users", 0).await;
}

#[laravel::test]
async fn the_recipient_limit_refuses_further_mail_even_with_different_address_case(
    app: Application,
) {
    let mail = mail::fake();
    for _ in 0..3 {
        request_link(&app, "limited@example.com").await;
    }
    app.post("/sign-in")
        .form([("email", "Limited@Example.COM")])
        .await
        .assert_too_many_requests();
    mail.assert_sent_times::<Message>(3);
}

#[laravel::test]
async fn the_ip_limit_refuses_further_mail_even_for_a_new_recipient(app: Application) {
    let mail = mail::fake();
    for number in 0..5 {
        request_link(&app, &format!("recipient{number}@example.com")).await;
    }
    app.post("/sign-in")
        .form([("email", "other@example.com")])
        .await
        .assert_too_many_requests();
    mail.assert_sent_times::<Message>(5);
}

#[laravel::test]
async fn private_pages_redirect_guests_to_sign_in(app: Application) {
    for path in ["/dashboard", "/account"] {
        app.get(path).await.assert_redirect_to("/sign-in");
    }
}

#[laravel::test]
async fn signing_out_locally_leaves_other_sessions_until_sign_out_everywhere(app: Application) {
    let mail = mail::fake();
    let email = "sessions@example.com";
    for _ in 0..3 {
        request_link(&app, email).await;
    }
    let messages = mail.sent::<Message>();
    let first = app.get(link_in_email(messages[0].text().unwrap())).await;
    let second = app.get(link_in_email(messages[1].text().unwrap())).await;
    let third = app.get(link_in_email(messages[2].text().unwrap())).await;
    for session in [&first, &second, &third] {
        session.assert_redirect_to("/dashboard");
        app.get("/account")
            .with_cookies_from(session)
            .await
            .assert_ok();
    }

    app.post("/sign-out")
        .with_cookies_from(&first)
        .await
        .assert_redirect_to("/sign-in");
    app.get("/account")
        .with_cookies_from(&first)
        .await
        .assert_redirect_to("/sign-in");
    app.get("/account")
        .with_cookies_from(&second)
        .await
        .assert_ok();
    app.get("/account")
        .with_cookies_from(&third)
        .await
        .assert_ok();

    app.post("/sign-out-everywhere")
        .with_cookies_from(&second)
        .await
        .assert_redirect_to("/sign-in");
    for session in [&second, &third] {
        app.get("/account")
            .with_cookies_from(session)
            .await
            .assert_redirect_to("/sign-in");
    }
    app.assert_database_has("users", BTreeMap::from([("session_version", 1)]))
        .await;
}
