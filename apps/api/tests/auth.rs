use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

async fn seed_user() -> laravel::Result<User> {
    create!(User {
        name: "Taylor",
        email: "taylor@laravel.com",
        locale: "id",
        password: "password",
    })
    .await
}

#[laravel::test]
async fn users_can_log_in_and_read_their_profile(app: Application) -> laravel::Result<()> {
    let user = seed_user().await?;

    let login = app
        .post("/api/v1/auth/login")
        .json(json!({ "email": "taylor@laravel.com", "password": "password" }))
        .await;

    login
        .assert_ok()
        .assert_json_path("email", "taylor@laravel.com")
        .assert_json_missing_path("password")
        .assert_authenticated_as(&user);

    app.get("/api/v1/auth/me")
        .with_cookies_from(&login)
        .await
        .assert_ok()
        .assert_json_path("email", "taylor@laravel.com");

    Ok(())
}

#[laravel::test]
async fn login_rejects_wrong_credentials(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;

    app.post("/api/v1/auth/login")
        .json(json!({ "email": "taylor@laravel.com", "password": "wrong" }))
        .await
        .assert_unprocessable()
        .assert_invalid_messages(&[("password", "Password salah.")])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn login_rejects_unknown_email(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;

    app.post("/api/v1/auth/login")
        .json(json!({ "email": "nobody@example.com", "password": "password" }))
        .await
        .assert_unprocessable()
        .assert_invalid_messages(&[("email", "Email tidak terdaftar.")])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn login_messages_follow_accept_language(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;

    app.post("/api/v1/auth/login")
        .header("accept-language", "en")
        .json(json!({ "email": "missing@example.com", "password": "password" }))
        .await
        .assert_unprocessable()
        .assert_json_path("message", "Email is not registered.")
        .assert_invalid_messages(&[("email", "Email is not registered.")]);

    app.post("/api/v1/auth/login")
        .header("accept-language", "id")
        .json(json!({ "email": "missing@example.com", "password": "password" }))
        .await
        .assert_unprocessable()
        .assert_json_path("message", "Email tidak terdaftar.")
        .assert_invalid_messages(&[("email", "Email tidak terdaftar.")]);

    Ok(())
}

#[laravel::test]
async fn validation_messages_follow_accept_language(app: Application) {
    app.post("/api/v1/auth/login")
        .header("accept-language", "en")
        .json(json!({ "password": "password" }))
        .await
        .assert_unprocessable()
        .assert_json_path("message", "The email field is required.")
        .assert_invalid_messages(&[("email", "The email field is required.")]);

    app.post("/api/v1/auth/login")
        .header("accept-language", "id")
        .json(json!({ "password": "password" }))
        .await
        .assert_unprocessable()
        .assert_json_path("message", "email wajib diisi.")
        .assert_invalid_messages(&[("email", "email wajib diisi.")]);
}

#[laravel::test]
async fn the_profile_requires_authentication(app: Application) {
    app.get("/api/v1/auth/me").await.assert_unauthorized();
}

#[laravel::test]
async fn users_can_log_out(app: Application) -> laravel::Result<()> {
    let user = seed_user().await?;

    let login = app
        .post("/api/v1/auth/login")
        .json(json!({ "email": "taylor@laravel.com", "password": "password" }))
        .await;

    login.assert_ok().assert_authenticated_as(&user);

    let logout = app.post("/api/v1/auth/logout").with_cookies_from(&login).await;

    logout.assert_no_content().assert_guest();

    app.get("/api/v1/auth/me")
        .with_cookies_from(&logout)
        .await
        .assert_unauthorized();

    Ok(())
}
