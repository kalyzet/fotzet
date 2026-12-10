use app::models::{Club, User};
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::testing::{TestResponse, prelude::*};

async fn seed_user(email: &str) -> laravel::Result<User> {
    create!(User {
        name: email,
        email,
        password: "password",
    })
    .await
}

async fn login(app: &Application, email: &str) -> TestResponse {
    app.post("/api/v1/auth/login")
        .json(json!({ "email": email, "password": "password" }))
        .await
}

#[laravel::test]
async fn guests_cannot_manage_clubs(app: Application) {
    app.get("/api/v1/clubs").await.assert_unauthorized();

    app.post("/api/v1/clubs")
        .json(json!({ "name": "FC Atlas", "category": "Amateur" }))
        .await
        .assert_unauthorized();
}

#[laravel::test]
async fn users_can_create_a_club(app: Application) -> laravel::Result<()> {
    let _user = seed_user("owner@example.com").await?;
    let session = login(&app, "owner@example.com").await;
    session.assert_ok();

    app.post("/api/v1/clubs")
        .with_cookies_from(&session)
        .json(json!({
            "name": "FC Atlas",
            "category": "Amateur",
            "country": "Indonesia",
            "description": "Klub latihan mingguan.",
            "founded_year": 1990,
        }))
        .await
        .assert_created()
        .assert_json_path("name", "FC Atlas")
        .assert_json_path("slug", "fc-atlas")
        .assert_json_path("category", "Amateur")
        .assert_json_path("founded_year", 1990);

    Ok(())
}

#[laravel::test]
async fn creating_a_club_requires_a_name_and_category(app: Application) -> laravel::Result<()> {
    let _user = seed_user("owner@example.com").await?;
    let session = login(&app, "owner@example.com").await;

    app.post("/api/v1/clubs")
        .with_cookies_from(&session)
        .json(json!({ "category": "Amateur" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["name"]);

    app.post("/api/v1/clubs")
        .with_cookies_from(&session)
        .json(json!({ "name": "FC Atlas" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["category"]);

    Ok(())
}

#[laravel::test]
async fn club_names_produce_unique_slugs(app: Application) -> laravel::Result<()> {
    let _user = seed_user("owner@example.com").await?;
    let session = login(&app, "owner@example.com").await;

    app.post("/api/v1/clubs")
        .with_cookies_from(&session)
        .json(json!({ "name": "FC Atlas", "category": "Amateur" }))
        .await
        .assert_created()
        .assert_json_path("slug", "fc-atlas");

    app.post("/api/v1/clubs")
        .with_cookies_from(&session)
        .json(json!({ "name": "FC Atlas", "category": "Amateur" }))
        .await
        .assert_created()
        .assert_json_path("slug", "fc-atlas-2");

    Ok(())
}

#[laravel::test]
async fn users_only_see_their_own_clubs(app: Application) -> laravel::Result<()> {
    let owner = seed_user("owner@example.com").await?;
    let other = seed_user("other@example.com").await?;

    Club::factory()
        .for_(Club::user, &owner)
        .state(|club, _| club.name("FC Owner"))
        .create()
        .await?;
    Club::factory()
        .for_(Club::user, &other)
        .state(|club, _| club.name("FC Other"))
        .create()
        .await?;

    let session = login(&app, "owner@example.com").await;

    app.get("/api/v1/clubs")
        .with_cookies_from(&session)
        .await
        .assert_ok()
        .assert_json_count(1)
        .assert_json_path("0.name", "FC Owner");

    Ok(())
}

#[laravel::test]
async fn users_can_view_and_update_their_own_club(app: Application) -> laravel::Result<()> {
    let owner = seed_user("owner@example.com").await?;
    let club = Club::factory()
        .for_(Club::user, &owner)
        .state(|club, _| club.name("FC Atlas"))
        .create()
        .await?;

    let session = login(&app, "owner@example.com").await;

    app.get(format!("/api/v1/clubs/{}", club.id))
        .with_cookies_from(&session)
        .await
        .assert_ok()
        .assert_json_path("name", "FC Atlas");

    app.put(format!("/api/v1/clubs/{}", club.id))
        .with_cookies_from(&session)
        .json(json!({
            "name": "FC Atlas Baru",
            "category": "Professional",
            "country": "Indonesia",
            "description": "Diperbarui.",
            "founded_year": 1991,
        }))
        .await
        .assert_ok()
        .assert_json_path("name", "FC Atlas Baru")
        .assert_json_path("category", "Professional");

    Ok(())
}

#[laravel::test]
async fn users_cannot_touch_other_clubs(app: Application) -> laravel::Result<()> {
    let owner = seed_user("owner@example.com").await?;
    let _intruder = seed_user("intruder@example.com").await?;
    let club = Club::factory()
        .for_(Club::user, &owner)
        .create()
        .await?;

    let session = login(&app, "intruder@example.com").await;

    app.get(format!("/api/v1/clubs/{}", club.id))
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    app.put(format!("/api/v1/clubs/{}", club.id))
        .with_cookies_from(&session)
        .json(json!({ "name": "Hacked", "category": "Amateur" }))
        .await
        .assert_not_found();

    app.delete(format!("/api/v1/clubs/{}", club.id))
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn clubs_are_soft_deleted(app: Application) -> laravel::Result<()> {
    let owner = seed_user("owner@example.com").await?;
    let club = Club::factory()
        .for_(Club::user, &owner)
        .state(|club, _| club.name("FC Atlas"))
        .create()
        .await?;

    let session = login(&app, "owner@example.com").await;

    app.delete(format!("/api/v1/clubs/{}", club.id))
        .with_cookies_from(&session)
        .await
        .assert_no_content();

    app.get(format!("/api/v1/clubs/{}", club.id))
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    app.get("/api/v1/clubs")
        .with_cookies_from(&session)
        .await
        .assert_ok()
        .assert_json_count(0);

    let deleted = Club::find(club.id).await?.expect("club row still exists");
    assert!(deleted.deleted_at.is_some());

    Ok(())
}

#[laravel::test]
async fn users_can_upload_a_club_logo(app: Application) -> laravel::Result<()> {
    let _user = seed_user("owner@example.com").await?;
    let session = login(&app, "owner@example.com").await;

    app.post("/api/v1/clubs")
        .with_cookies_from(&session)
        .form([("name", "FC Logo"), ("category", "Amateur")])
        .attach("logo", Attachment::fake_image("logo.png", 64, 64))
        .await
        .assert_created()
        .assert_json_path_where("logo_path", |path: Option<String>| path.is_some());

    Ok(())
}
