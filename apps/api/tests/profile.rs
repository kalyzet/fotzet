use app::models::User;
use laravel::model::create;
use laravel::testing::{TestResponse, prelude::*};

async fn seed_user() -> laravel::Result<User> {
    create!(User {
        name: "Taylor",
        email: "taylor@example.com",
        locale: "id",
        password: "password",
    })
    .await
}

async fn login(app: &Application) -> TestResponse {
    app.post("/api/v1/auth/login")
        .json(json!({ "email": "taylor@example.com", "password": "password" }))
        .await
}

#[laravel::test]
async fn guests_cannot_update_profile(app: Application) {
    app.put("/api/v1/auth/profile")
        .json(json!({ "name": "New Name", "email": "new@example.com" }))
        .await
        .assert_unauthorized();
}

#[laravel::test]
async fn users_can_update_their_profile(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;
    let session = login(&app).await;
    session.assert_ok();

    app.put("/api/v1/auth/profile")
        .with_cookies_from(&session)
        .json(json!({ "name": "Updated Name", "email": "updated@example.com" }))
        .await
        .assert_ok()
        .assert_json_path("name", "Updated Name")
        .assert_json_path("email", "updated@example.com");

    Ok(())
}

#[laravel::test]
async fn profile_update_requires_valid_email(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;
    let session = login(&app).await;
    session.assert_ok();

    app.put("/api/v1/auth/profile")
        .with_cookies_from(&session)
        .json(json!({ "name": "Name", "email": "not-an-email" }))
        .await
        .assert_unprocessable();

    Ok(())
}

#[laravel::test]
async fn guests_cannot_change_password(app: Application) {
    app.put("/api/v1/auth/password")
        .json(json!({
            "current_password": "old",
            "password": "newpassword1",
            "password_confirmation": "newpassword1"
        }))
        .await
        .assert_unauthorized();
}

#[laravel::test]
async fn users_can_change_their_password(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;
    let session = login(&app).await;
    session.assert_ok();

    app.put("/api/v1/auth/password")
        .with_cookies_from(&session)
        .json(json!({
            "current_password": "password",
            "password": "newpassword1",
            "password_confirmation": "newpassword1"
        }))
        .await
        .assert_no_content();

    // Login with new password
    app.post("/api/v1/auth/login")
        .json(json!({ "email": "taylor@example.com", "password": "newpassword1" }))
        .await
        .assert_ok();

    // Old password should fail
    app.post("/api/v1/auth/login")
        .json(json!({ "email": "taylor@example.com", "password": "password" }))
        .await
        .assert_unprocessable();

    Ok(())
}

#[laravel::test]
async fn password_change_rejects_wrong_current_password(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;
    let session = login(&app).await;
    session.assert_ok();

    app.put("/api/v1/auth/password")
        .with_cookies_from(&session)
        .json(json!({
            "current_password": "wrong-password",
            "password": "newpassword1",
            "password_confirmation": "newpassword1"
        }))
        .await
        .assert_unprocessable();

    Ok(())
}

#[laravel::test]
async fn password_change_rejects_mismatched_confirmation(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;
    let session = login(&app).await;
    session.assert_ok();

    app.put("/api/v1/auth/password")
        .with_cookies_from(&session)
        .json(json!({
            "current_password": "password",
            "password": "newpassword1",
            "password_confirmation": "different"
        }))
        .await
        .assert_unprocessable();

    Ok(())
}

#[laravel::test]
async fn password_change_rejects_short_password(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;
    let session = login(&app).await;
    session.assert_ok();

    app.put("/api/v1/auth/password")
        .with_cookies_from(&session)
        .json(json!({
            "current_password": "password",
            "password": "short",
            "password_confirmation": "short"
        }))
        .await
        .assert_unprocessable();

    Ok(())
}

#[laravel::test]
async fn guests_cannot_update_locale(app: Application) {
    app.put("/api/v1/auth/locale")
        .json(json!({ "locale": "en" }))
        .await
        .assert_unauthorized();
}

#[laravel::test]
async fn users_can_update_their_locale(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;
    let session = login(&app).await;
    session.assert_ok();

    app.put("/api/v1/auth/locale")
        .with_cookies_from(&session)
        .json(json!({ "locale": "en" }))
        .await
        .assert_ok()
        .assert_json_path("locale", "en");

    Ok(())
}

#[laravel::test]
async fn locale_update_rejects_unsupported_locale(app: Application) -> laravel::Result<()> {
    let _user = seed_user().await?;
    let session = login(&app).await;
    session.assert_ok();

    app.put("/api/v1/auth/locale")
        .with_cookies_from(&session)
        .header("accept-language", "id")
        .json(json!({ "locale": "fr" }))
        .await
        .assert_unprocessable()
        .assert_json_path("message", "Pilihan bahasa tidak valid.")
        .assert_invalid_messages(&[("locale", "Pilihan bahasa tidak valid.")]);

    app.put("/api/v1/auth/locale")
        .with_cookies_from(&session)
        .header("accept-language", "en")
        .json(json!({ "locale": "fr" }))
        .await
        .assert_unprocessable()
        .assert_json_path("message", "The selected language is invalid.")
        .assert_invalid_messages(&[("locale", "The selected language is invalid.")]);

    Ok(())
}
