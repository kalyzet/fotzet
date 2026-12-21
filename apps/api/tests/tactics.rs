use app::models::{Club, User};
use laravel::model::create;
use laravel::testing::{TestResponse, prelude::*};
use serde_json::json;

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

#[laravel::test]
async fn users_can_crud_tactics_and_scenarios(app: Application) -> laravel::Result<()> {
    let user = seed_user("tactics@example.com").await?;
    let session = login(&app, "tactics@example.com").await;
    session.assert_ok();

    let club = create!(Club {
        user: &user,
        name: "FC Tactics",
        slug: "fc-tactics",
        category: "Pro",
    })
    .await?;

    let res = app
        .post(&format!("/api/v1/clubs/{}/tactics", club.id))
        .with_cookies_from(&session)
        .json(json!({
            "name": "High Pressing",
            "category": "Attacking",
            "description": "Press high up the pitch"
        }))
        .await;

    res.assert_status(201);
    let json_val = res.json();
    let tactic_id = json_val.get("id").unwrap().as_u64().unwrap();
    let scenarios = json_val.get("scenarios").unwrap().as_array().unwrap();
    assert_eq!(scenarios.len(), 1);
    let scenario_id = scenarios[0].get("id").unwrap().as_u64().unwrap();

    // Get document
    let doc_res = app
        .get(&format!("/api/v1/tactical_scenarios/{}/document", scenario_id))
        .with_cookies_from(&session)
        .await;

    doc_res.assert_status(200);
    let doc_json = doc_res.json();
    assert_eq!(doc_json.get("schemaVersion").unwrap().as_i64().unwrap(), 1);

    // Update document
    let updated_doc = json!({
        "schemaVersion": 1,
        "metadata": { "name": "High Pressing - Phase 1" },
        "pitch": { "type": "11v11" },
        "lineup": { "formationId": null, "snapshot": [] },
        "ball": { "visible": true, "position": { "x": 75, "y": 75 } },
        "players": [],
        "movements": [],
        "annotations": [],
        "instructions": [],
        "animationSteps": []
    });

    let update_doc_res = app
        .put(
            &format!("/api/v1/tactical_scenarios/{}/document", scenario_id),
        )
        .with_cookies_from(&session)
        .json(json!({ "document_json": updated_doc }))
        .await;

    update_doc_res.assert_status(200);

    // Duplicate tactic
    let dup_res = app
        .post(&format!("/api/v1/tactics/{}/duplicate", tactic_id))
        .with_cookies_from(&session)
        .json(json!({}))
        .await;

    dup_res.assert_status(201);

    // Delete tactic
    let del_res = app
        .delete(&format!("/api/v1/tactics/{}", tactic_id))
        .with_cookies_from(&session)
        .await;

    del_res.assert_status(204);

    Ok(())
}
