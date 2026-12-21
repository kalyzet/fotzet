use app::models::User;
use laravel::model::create;
use laravel::testing::{TestResponse, prelude::*};

async fn seed_user(email: &str) -> laravel::Result<User> {
    create!(User {
        name: email,
        email,
        locale: "id",
        password: "password",
    })
    .await
}

async fn login(app: &Application, email: &str) -> TestResponse {
    app.post("/api/v1/auth/login")
        .json(json!({ "email": email, "password": "password" }))
        .await
}

fn name_of(response: &TestResponse) -> String {
    response.json()["name"]
        .as_str()
        .expect("response must contain a backup name")
        .to_owned()
}

fn listed_names(response: &TestResponse) -> Vec<String> {
    response.json()
        .as_array()
        .expect("backup list must be an array")
        .iter()
        .filter_map(|item| item["name"].as_str().map(str::to_owned))
        .collect()
}

#[laravel::test]
async fn guests_cannot_manage_backups(app: Application) {
    app.get("/api/v1/backup").await.assert_unauthorized();
    app.post("/api/v1/backup").await.assert_unauthorized();
}

#[laravel::test]
async fn users_can_create_list_download_and_delete_backups(app: Application) -> laravel::Result<()> {
    let _user = seed_user("owner@example.com").await?;
    let session = login(&app, "owner@example.com").await;
    session.assert_ok();

    let created = app.post("/api/v1/backup").with_cookies_from(&session).await;
    created
        .assert_created()
        .assert_json_path_where("name", |name: String| name.ends_with(".sql"));
    let name = name_of(&created);

    let listed = app
        .get("/api/v1/backup")
        .with_cookies_from(&session)
        .await;
    listed.assert_ok();
    assert!(listed_names(&listed).contains(&name));

    app.get(format!("/api/v1/backup/{name}/download"))
        .with_cookies_from(&session)
        .await
        .assert_ok();

    app.delete(format!("/api/v1/backup/{name}"))
        .with_cookies_from(&session)
        .await
        .assert_no_content();

    let listed = app
        .get("/api/v1/backup")
        .with_cookies_from(&session)
        .await;
    listed.assert_ok();
    assert!(!listed_names(&listed).contains(&name));

    Ok(())
}

#[laravel::test]
async fn restore_requires_the_exact_filename(app: Application) -> laravel::Result<()> {
    let _user = seed_user("owner@example.com").await?;
    let session = login(&app, "owner@example.com").await;

    let created = app.post("/api/v1/backup").with_cookies_from(&session).await;
    created.assert_created();
    let name = name_of(&created);

    app.post(format!("/api/v1/backup/{name}/restore"))
        .with_cookies_from(&session)
        .json(json!({ "confirm": "nama-file-salah" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["confirm"]);

    app.post(format!("/api/v1/backup/{name}/restore"))
        .with_cookies_from(&session)
        .json(json!({}))
        .await
        .assert_unprocessable()
        .assert_invalid(&["confirm"]);

    app.delete(format!("/api/v1/backup/{name}"))
        .with_cookies_from(&session)
        .await
        .assert_no_content();

    Ok(())
}

#[laravel::test]
async fn invalid_filenames_are_rejected(app: Application) -> laravel::Result<()> {
    let _user = seed_user("owner@example.com").await?;
    let session = login(&app, "owner@example.com").await;

    app.get("/api/v1/backup/evil.txt/download")
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    app.get("/api/v1/backup/..%2Fsecret.sql/download")
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    app.delete("/api/v1/backup/not-a-backup.sql")
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    Ok(())
}
