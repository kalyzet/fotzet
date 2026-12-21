use laravel::testing::{TestResponse, prelude::*};

async fn seed_user(email: &str) -> laravel::Result<app::models::User> {
    laravel::model::create!(app::models::User {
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

#[laravel::test]
async fn guests_cannot_browse_database(app: Application) -> laravel::Result<()> {
    app.get("/api/v1/database/tables").await.assert_unauthorized();
    app.get("/api/v1/database/tables/users/rows")
        .await
        .assert_unauthorized();

    Ok(())
}

#[laravel::test]
async fn tables_list_returns_tables_with_row_counts(app: Application) -> laravel::Result<()> {
    seed_user("db-list@example.com").await?;
    let session = login(&app, "db-list@example.com").await;

    let response = app
        .get("/api/v1/database/tables")
        .with_cookies_from(&session)
        .await;
    response.assert_ok();

    response.assert_json_path_where("tables", |tables: Vec<serde_json::Value>| {
        tables.iter().any(|t| t["name"] == "users")
            && tables.iter().any(|t| t["name"] == "clubs")
            && tables.iter().all(|t| t["row_count"].as_i64().is_some())
    });

    Ok(())
}

#[laravel::test]
async fn rows_endpoint_returns_columns_and_data(app: Application) -> laravel::Result<()> {
    let owner = seed_user("db-rows@example.com").await?;
    let name = "FC Atlas".to_string();
    app::models::Club::factory()
        .for_(app::models::Club::user, &owner)
        .state(move |club, _| club.name(name.clone()))
        .create()
        .await?;
    let session = login(&app, "db-rows@example.com").await;

    let response = app
        .get("/api/v1/database/tables/clubs/rows")
        .with_cookies_from(&session)
        .await;
    response.assert_ok();

    response
        .assert_json_path("table", "clubs")
        .assert_json_path_where("total", |total: u64| total >= 1)
        .assert_json_path_where("columns", |columns: Vec<serde_json::Value>| {
            columns.iter().any(|c| c["name"] == "id")
                && columns.iter().all(|c| c["data_type"].is_string())
        })
        .assert_json_path_where("rows", |rows: Vec<serde_json::Value>| !rows.is_empty());

    Ok(())
}

#[laravel::test]
async fn unknown_table_returns_not_found(app: Application) -> laravel::Result<()> {
    seed_user("db-404@example.com").await?;
    let session = login(&app, "db-404@example.com").await;

    app.get("/api/v1/database/tables/no_such_table/rows")
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn limit_is_capped_at_100(app: Application) -> laravel::Result<()> {
    seed_user("db-limit@example.com").await?;
    let session = login(&app, "db-limit@example.com").await;

    let response = app
        .get("/api/v1/database/tables/users/rows?limit=99999")
        .with_cookies_from(&session)
        .await;
    response.assert_ok();

    response.assert_json_path("limit", 100);

    Ok(())
}

#[laravel::test]
async fn password_values_are_masked(app: Application) -> laravel::Result<()> {
    seed_user("db-mask@example.com").await?;
    let session = login(&app, "db-mask@example.com").await;

    let response = app
        .get("/api/v1/database/tables/users/rows")
        .with_cookies_from(&session)
        .await;
    response.assert_ok();

    response.assert_json_path_where("rows", |rows: Vec<serde_json::Value>| {
        !rows.is_empty()
            && rows
                .iter()
                .all(|row| row["password"] == serde_json::Value::String("•••".to_string()))
    });

    Ok(())
}
