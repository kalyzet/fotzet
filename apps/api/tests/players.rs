use app::models::{Club, ClubPlayer, Player, PlayerTransfer, User};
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

async fn seed_club(owner: &User, name: &str) -> laravel::Result<Club> {
    let name = name.to_string();
    Club::factory()
        .for_(Club::user, owner)
        .state(move |club, _| club.name(name.clone()))
        .create()
        .await
}

async fn seed_player(owner: &User, name: &str) -> laravel::Result<Player> {
    let name = name.to_string();
    Player::factory()
        .for_(Player::user, owner)
        .state(move |player, _| player.name(name.clone()))
        .create()
        .await
}

async fn join_squad(club: &Club, player: &Player, jersey: Option<i16>) -> laravel::Result<ClubPlayer> {
    create!(ClubPlayer {
        club_id: club.id,
        player_id: player.id,
        jersey_number: jersey,
        joined_at: laravel::time::today(),
        status: "active".to_string(),
    })
    .await
}

#[laravel::test]
async fn guests_cannot_manage_players(app: Application) {
    app.get("/api/v1/players").await.assert_unauthorized();

    app.post("/api/v1/players")
        .json(json!({ "name": "Ronaldo", "primary_position": "ST" }))
        .await
        .assert_unauthorized();
}

#[laravel::test]
async fn users_can_crud_their_players(app: Application) -> laravel::Result<()> {
    let _user = seed_user("coach@example.com").await?;
    let session = login(&app, "coach@example.com").await;
    session.assert_ok();

    let response = app
        .post("/api/v1/players")
        .with_cookies_from(&session)
        .json(json!({
            "name": "Budi Santoso",
            "primary_position": "ST",
            "date_of_birth": "2000-05-10",
            "height_cm": 178,
            "weight_kg": 72,
            "preferred_foot": "right",
        }))
        .await;
    response
        .assert_created()
        .assert_json_path("name", "Budi Santoso")
        .assert_json_path("primary_position", "ST");

    let player_id = response.json()["id"].as_u64().expect("created player id");

    app.get("/api/v1/players")
        .with_cookies_from(&session)
        .await
        .assert_ok()
        .assert_json_count(1)
        .assert_json_path("0.status", "free");

    app.put(format!("/api/v1/players/{player_id}"))
        .with_cookies_from(&session)
        .json(json!({ "name": "Budi Baru", "primary_position": "LW" }))
        .await
        .assert_ok()
        .assert_json_path("name", "Budi Baru");

    app.delete(format!("/api/v1/players/{player_id}"))
        .with_cookies_from(&session)
        .await
        .assert_no_content();

    app.get("/api/v1/players")
        .with_cookies_from(&session)
        .await
        .assert_ok()
        .assert_json_count(0);

    Ok(())
}

#[laravel::test]
async fn form_encoded_json_fields_are_stored_as_real_json(app: Application) -> laravel::Result<()> {
    let _user = seed_user("coach@example.com").await?;
    let session = login(&app, "coach@example.com").await;

    // Frontend mengirim FormData; field JSON datang sebagai teks dan wajib di-parse
    // backend menjadi objek/array asli, bukan `Value::String`.
    let response = app
        .post("/api/v1/players")
        .with_cookies_from(&session)
        .form(&[
            ("name", "Form Player"),
            ("primary_position", "ST"),
            ("attributes", r#"{"age_locked":true,"manual_age":30}"#),
            ("secondary_positions", r#"["GK","CB"]"#),
        ])
        .await;
    response.assert_created();
    let body = response.json();
    assert_eq!(body["attributes"]["age_locked"], json!(true));
    assert_eq!(body["attributes"]["manual_age"], json!(30));
    assert!(
        body["secondary_positions"].is_array(),
        "secondary_positions harus array, dapat: {body}"
    );

    let player_id = body["id"].as_u64().expect("created player id");

    // Update form-encoded juga mempertahankan bentuk JSON.
    let updated = app
        .put(format!("/api/v1/players/{player_id}"))
        .with_cookies_from(&session)
        .form(&[
            ("name", "Form Player Baru"),
            ("primary_position", "LW"),
            ("attributes", r#"{"age_locked":true,"manual_age":31}"#),
        ])
        .await;
    updated.assert_ok();
    let updated_body = updated.json();
    assert_eq!(updated_body["name"], json!("Form Player Baru"));
    assert_eq!(updated_body["attributes"]["age_locked"], json!(true));
    assert_eq!(updated_body["attributes"]["manual_age"], json!(31));

    Ok(())
}

#[laravel::test]
async fn creating_a_player_requires_name_and_position(app: Application) -> laravel::Result<()> {
    let _user = seed_user("coach@example.com").await?;
    let session = login(&app, "coach@example.com").await;

    app.post("/api/v1/players")
        .with_cookies_from(&session)
        .json(json!({ "primary_position": "ST" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["name"]);

    app.post("/api/v1/players")
        .with_cookies_from(&session)
        .json(json!({ "name": "Tanpa Posisi" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["primary_position"]);

    Ok(())
}

#[laravel::test]
async fn users_cannot_touch_other_peoples_players(app: Application) -> laravel::Result<()> {
    let owner = seed_user("owner@example.com").await?;
    let _intruder = seed_user("intruder@example.com").await?;
    let player = seed_player(&owner, "Pemain Rahasia").await?;

    let session = login(&app, "intruder@example.com").await;

    app.get(format!("/api/v1/players/{}", player.id))
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    app.put(format!("/api/v1/players/{}", player.id))
        .with_cookies_from(&session)
        .json(json!({ "name": "Hacked", "primary_position": "ST" }))
        .await
        .assert_not_found();

    app.delete(format!("/api/v1/players/{}", player.id))
        .with_cookies_from(&session)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn a_player_can_only_hold_one_active_membership(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club_a = seed_club(&owner, "FC Alpha").await?;
    let club_b = seed_club(&owner, "FC Beta").await?;
    let player = seed_player(&owner, "Budi").await?;

    let session = login(&app, "coach@example.com").await;

    app.post(format!("/api/v1/clubs/{}/players", club_a.id))
        .with_cookies_from(&session)
        .json(json!({ "player_id": player.id, "jersey_number": 9 }))
        .await
        .assert_created()
        .assert_json_path("status", "active");

    // Keanggotaan aktif kedua ditolak backend.
    app.post(format!("/api/v1/clubs/{}/players", club_b.id))
        .with_cookies_from(&session)
        .json(json!({ "player_id": player.id }))
        .await
        .assert_unprocessable();

    // Constraint database juga menolak keanggotaan aktif ganda.
    let duplicate = create!(ClubPlayer {
        club_id: club_b.id,
        player_id: player.id,
        jersey_number: None,
        joined_at: laravel::time::today(),
        status: "active".to_string(),
    })
    .await;
    assert!(duplicate.is_err());

    Ok(())
}

#[laravel::test]
async fn jersey_numbers_are_unique_within_an_active_squad(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club = seed_club(&owner, "FC Atlas").await?;
    let first = seed_player(&owner, "Budi").await?;
    let second = seed_player(&owner, "Andi").await?;

    let session = login(&app, "coach@example.com").await;

    app.post(format!("/api/v1/clubs/{}/players", club.id))
        .with_cookies_from(&session)
        .json(json!({ "player_id": first.id, "jersey_number": 10 }))
        .await
        .assert_created();

    // Backend menolak nomor duplikat.
    app.post(format!("/api/v1/clubs/{}/players", club.id))
        .with_cookies_from(&session)
        .json(json!({ "player_id": second.id, "jersey_number": 10 }))
        .await
        .assert_unprocessable();

    // Constraint database juga menolak nomor duplikat aktif.
    let duplicate = create!(ClubPlayer {
        club_id: club.id,
        player_id: second.id,
        jersey_number: Some(10),
        joined_at: laravel::time::today(),
        status: "active".to_string(),
    })
    .await;
    assert!(duplicate.is_err());

    Ok(())
}

#[laravel::test]
async fn transfer_moves_the_player_and_records_history(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club_a = seed_club(&owner, "FC Alpha").await?;
    let club_b = seed_club(&owner, "FC Beta").await?;
    let player = seed_player(&owner, "Budi").await?;
    join_squad(&club_a, &player, Some(9)).await?;

    let session = login(&app, "coach@example.com").await;

    app.post(format!("/api/v1/players/{}/transfer", player.id))
        .with_cookies_from(&session)
        .json(json!({
            "to_club_id": club_b.id,
            "jersey_number": 7,
            "notes": "Transfer musim panas",
        }))
        .await
        .assert_created()
        .assert_json_path("from_club_id", club_a.id)
        .assert_json_path("to_club_id", club_b.id);

    // Keanggotaan lama nonaktif, keanggotaan baru aktif.
    let old = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club_a.id) & ClubPlayer::player_id.eq(player.id))
        .first()
        .await?
        .expect("old membership row");
    assert_eq!(old.status, "inactive");
    assert!(old.left_at.is_some());

    let new = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club_b.id) & ClubPlayer::player_id.eq(player.id))
        .first()
        .await?
        .expect("new membership row");
    assert_eq!(new.status, "active");
    assert_eq!(new.jersey_number, Some(7));

    // Hanya satu keanggotaan aktif yang tersisa.
    let active_count = ClubPlayer::query()
        .filter(ClubPlayer::player_id.eq(player.id) & ClubPlayer::status.eq("active"))
        .get()
        .await?
        .len();
    assert_eq!(active_count, 1);

    // Riwayat transfer tersimpan.
    let history = PlayerTransfer::query()
        .filter(PlayerTransfer::player_id.eq(player.id))
        .get()
        .await?;
    assert_eq!(history.len(), 1);
    assert_eq!(history[0].from_club_id, Some(club_a.id));
    assert_eq!(history[0].to_club_id, Some(club_b.id));
    assert_eq!(history[0].notes.as_deref(), Some("Transfer musim panas"));

    Ok(())
}

#[laravel::test]
async fn transfer_requires_distinct_owned_clubs(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let intruder = seed_user("intruder@example.com").await?;
    let club_a = seed_club(&owner, "FC Alpha").await?;
    let foreign_club = seed_club(&intruder, "FC Luar").await?;
    let player = seed_player(&owner, "Budi").await?;
    join_squad(&club_a, &player, None).await?;

    let session = login(&app, "coach@example.com").await;

    app.post(format!("/api/v1/players/{}/transfer", player.id))
        .with_cookies_from(&session)
        .json(json!({ "to_club_id": club_a.id }))
        .await
        .assert_unprocessable();

    app.post(format!("/api/v1/players/{}/transfer", player.id))
        .with_cookies_from(&session)
        .json(json!({ "to_club_id": foreign_club.id }))
        .await
        .assert_not_found();

    // Pemain masih aktif di klub asal setelah percobaan gagal.
    let active = ClubPlayer::query()
        .filter(ClubPlayer::player_id.eq(player.id) & ClubPlayer::status.eq("active"))
        .first()
        .await?
        .expect("membership still active");
    assert_eq!(active.club_id, club_a.id);

    Ok(())
}

#[laravel::test]
async fn transfer_history_is_listed_per_player(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club_a = seed_club(&owner, "FC Alpha").await?;
    let club_b = seed_club(&owner, "FC Beta").await?;
    let player = seed_player(&owner, "Budi").await?;
    join_squad(&club_a, &player, None).await?;

    let session = login(&app, "coach@example.com").await;

    app.post(format!("/api/v1/players/{}/transfer", player.id))
        .with_cookies_from(&session)
        .json(json!({ "to_club_id": club_b.id }))
        .await
        .assert_created();

    app.get(format!("/api/v1/players/{}/transfers", player.id))
        .with_cookies_from(&session)
        .await
        .assert_ok()
        .assert_json_count(1)
        .assert_json_path("0.to_club_id", club_b.id);

    app.get("/api/v1/transfers")
        .with_cookies_from(&session)
        .await
        .assert_ok()
        .assert_json_count(1);

    Ok(())
}

#[laravel::test]
async fn transfer_to_free_agent_deactivates_membership(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club_a = seed_club(&owner, "FC Alpha").await?;
    let player = seed_player(&owner, "Budi").await?;
    join_squad(&club_a, &player, Some(9)).await?;

    let session = login(&app, "coach@example.com").await;

    app.post(format!("/api/v1/players/{}/transfer", player.id))
        .with_cookies_from(&session)
        .json(json!({
            "to_club_id": null,
            "notes": "Kontrak habis",
        }))
        .await
        .assert_created()
        .assert_json_path("from_club_id", club_a.id)
        .assert_json_path_where("to_club_id", |to_club_id: Option<u64>| to_club_id.is_none());

    // Keanggotaan lama nonaktif dan tidak ada klub tujuan baru.
    let old = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club_a.id) & ClubPlayer::player_id.eq(player.id))
        .first()
        .await?
        .expect("old membership row");
    assert_eq!(old.status, "inactive");
    assert!(old.left_at.is_some());

    let active_count = ClubPlayer::query()
        .filter(ClubPlayer::player_id.eq(player.id) & ClubPlayer::status.eq("active"))
        .get()
        .await?
        .len();
    assert_eq!(active_count, 0);

    let history = PlayerTransfer::query()
        .filter(PlayerTransfer::player_id.eq(player.id))
        .get()
        .await?;
    assert_eq!(history.len(), 1);
    assert_eq!(history[0].from_club_id, Some(club_a.id));
    assert_eq!(history[0].to_club_id, None);

    Ok(())
}

#[laravel::test]
async fn transfer_from_free_agent_joins_club(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club = seed_club(&owner, "FC Alpha").await?;
    let player = seed_player(&owner, "Budi").await?;

    let session = login(&app, "coach@example.com").await;

    app.post(format!("/api/v1/players/{}/transfer", player.id))
        .with_cookies_from(&session)
        .json(json!({
            "to_club_id": club.id,
            "jersey_number": 10,
        }))
        .await
        .assert_created()
        .assert_json_path_where("from_club_id", |from_club_id: Option<u64>| from_club_id.is_none())
        .assert_json_path("to_club_id", club.id);

    // Keanggotaan baru aktif dengan nomor punggung.
    let membership = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club.id) & ClubPlayer::player_id.eq(player.id))
        .first()
        .await?
        .expect("new membership row");
    assert_eq!(membership.status, "active");
    assert_eq!(membership.jersey_number, Some(10));

    let history = PlayerTransfer::query()
        .filter(PlayerTransfer::player_id.eq(player.id))
        .get()
        .await?;
    assert_eq!(history.len(), 1);
    assert_eq!(history[0].from_club_id, None);
    assert_eq!(history[0].to_club_id, Some(club.id));

    Ok(())
}

#[laravel::test]
async fn free_agent_to_free_agent_is_rejected(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    // Pemain tanpa klub aktif.
    let player = seed_player(&owner, "Budi").await?;

    let session = login(&app, "coach@example.com").await;

    // Klub asal diturunkan dari keanggotaan aktif pemain; pemain Free Agent +
    // tujuan Free Agent berarti tidak ada perubahan — ditolak.
    app.post(format!("/api/v1/players/{}/transfer", player.id))
        .with_cookies_from(&session)
        .json(json!({ "to_club_id": null }))
        .await
        .assert_unprocessable();

    // Tidak ada riwayat transfer tersimpan setelah percobaan gagal.
    let history = PlayerTransfer::query()
        .filter(PlayerTransfer::player_id.eq(player.id))
        .get()
        .await?;
    assert!(history.is_empty());

    Ok(())
}
