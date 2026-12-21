use app::models::{Club, ClubPlayer, Player, User};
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

async fn membership(club: &Club, player: &Player) -> ClubPlayer {
    ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club.id) & ClubPlayer::player_id.eq(player.id))
        .first()
        .await
        .expect("membership query")
        .expect("membership row")
}

#[laravel::test]
async fn guests_cannot_edit_squad(app: Application) -> laravel::Result<()> {
    let owner = seed_user("owner@example.com").await?;
    let club = seed_club(&owner, "FC Atlas").await?;

    app.put(format!("/api/v1/clubs/{}/squad", club.id))
        .json(json!({ "entries": [] }))
        .await
        .assert_unauthorized();

    Ok(())
}

#[laravel::test]
async fn edit_squad_saves_jersey_and_captain_order(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club = seed_club(&owner, "FC Atlas").await?;
    let first = seed_player(&owner, "Budi").await?;
    let second = seed_player(&owner, "Andi").await?;
    join_squad(&club, &first, Some(10)).await?;
    join_squad(&club, &second, None).await?;

    let session = login(&app, "coach@example.com").await;

    let response = app
        .put(format!("/api/v1/clubs/{}/squad", club.id))
        .with_cookies_from(&session)
        .json(json!({
            "entries": [
                { "player_id": first.id, "jersey_number": 7, "captain_order": 1 },
                { "player_id": second.id, "jersey_number": null, "captain_order": 2 },
            ]
        }))
        .await;
    response
        .assert_ok()
        .assert_json_count(2)
        .assert_json_path("0.jersey_number", 7)
        .assert_json_path("0.captain_order", 1)
        .assert_json_path("1.captain_order", 2);

    let first_row = membership(&club, &first).await;
    assert_eq!(first_row.jersey_number, Some(7));
    assert_eq!(first_row.captain_order, Some(1));

    let second_row = membership(&club, &second).await;
    assert_eq!(second_row.jersey_number, None);
    assert_eq!(second_row.captain_order, Some(2));

    // Pemain yang tidak dikirim tetap mempertahankan nilainya.
    let third = seed_player(&owner, "Citra").await?;
    join_squad(&club, &third, Some(21)).await?;

    app.put(format!("/api/v1/clubs/{}/squad", club.id))
        .with_cookies_from(&session)
        .json(json!({ "entries": [] }))
        .await
        .assert_ok()
        .assert_json_count(3);

    let third_row = membership(&club, &third).await;
    assert_eq!(third_row.jersey_number, Some(21));
    assert_eq!(third_row.captain_order, None);

    Ok(())
}

#[laravel::test]
async fn edit_squad_rejects_duplicate_jersey_numbers(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club = seed_club(&owner, "FC Atlas").await?;
    let first = seed_player(&owner, "Budi").await?;
    let second = seed_player(&owner, "Andi").await?;
    join_squad(&club, &first, Some(9)).await?;
    join_squad(&club, &second, Some(10)).await?;

    let session = login(&app, "coach@example.com").await;

    app.put(format!("/api/v1/clubs/{}/squad", club.id))
        .with_cookies_from(&session)
        .json(json!({
            "entries": [
                { "player_id": first.id, "jersey_number": 11, "captain_order": null },
                { "player_id": second.id, "jersey_number": 11, "captain_order": null },
            ]
        }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["jersey_number"]);

    // Tidak ada perubahan yang tersimpan setelah validasi gagal.
    let first_row = membership(&club, &first).await;
    assert_eq!(first_row.jersey_number, Some(9));

    Ok(())
}

#[laravel::test]
async fn edit_squad_rejects_duplicate_captain_orders(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club = seed_club(&owner, "FC Atlas").await?;
    let first = seed_player(&owner, "Budi").await?;
    let second = seed_player(&owner, "Andi").await?;
    join_squad(&club, &first, Some(9)).await?;
    join_squad(&club, &second, Some(10)).await?;

    let session = login(&app, "coach@example.com").await;

    app.put(format!("/api/v1/clubs/{}/squad", club.id))
        .with_cookies_from(&session)
        .json(json!({
            "entries": [
                { "player_id": first.id, "jersey_number": 9, "captain_order": 1 },
                { "player_id": second.id, "jersey_number": 10, "captain_order": 1 },
            ]
        }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["captain_order"]);

    let second_row = membership(&club, &second).await;
    assert_eq!(second_row.captain_order, None);

    Ok(())
}

#[laravel::test]
async fn edit_squad_rejects_captain_order_out_of_range(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club = seed_club(&owner, "FC Atlas").await?;
    let player = seed_player(&owner, "Budi").await?;
    join_squad(&club, &player, Some(9)).await?;

    let session = login(&app, "coach@example.com").await;

    app.put(format!("/api/v1/clubs/{}/squad", club.id))
        .with_cookies_from(&session)
        .json(json!({
            "entries": [{ "player_id": player.id, "jersey_number": 9, "captain_order": 6 }]
        }))
        .await
        .assert_unprocessable();

    let row = membership(&club, &player).await;
    assert_eq!(row.captain_order, None);

    Ok(())
}

#[laravel::test]
async fn edit_squad_rejects_non_members(app: Application) -> laravel::Result<()> {
    let owner = seed_user("coach@example.com").await?;
    let club = seed_club(&owner, "FC Atlas").await?;
    let member = seed_player(&owner, "Budi").await?;
    let outsider = seed_player(&owner, "Luar").await?;
    join_squad(&club, &member, Some(9)).await?;

    let session = login(&app, "coach@example.com").await;

    app.put(format!("/api/v1/clubs/{}/squad", club.id))
        .with_cookies_from(&session)
        .json(json!({
            "entries": [{ "player_id": outsider.id, "jersey_number": 10, "captain_order": 1 }]
        }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["entries"]);

    let outsider_memberships = ClubPlayer::query()
        .filter(ClubPlayer::player_id.eq(outsider.id))
        .get()
        .await?
        .len();
    assert_eq!(outsider_memberships, 0);

    Ok(())
}

#[laravel::test]
async fn users_cannot_edit_other_clubs_squads(app: Application) -> laravel::Result<()> {
    let owner = seed_user("owner@example.com").await?;
    let _intruder = seed_user("intruder@example.com").await?;
    let club = seed_club(&owner, "FC Atlas").await?;
    let player = seed_player(&owner, "Budi").await?;
    join_squad(&club, &player, Some(9)).await?;

    let session = login(&app, "intruder@example.com").await;

    app.put(format!("/api/v1/clubs/{}/squad", club.id))
        .with_cookies_from(&session)
        .json(json!({
            "entries": [{ "player_id": player.id, "jersey_number": 10, "captain_order": 1 }]
        }))
        .await
        .assert_not_found();

    let row = membership(&club, &player).await;
    assert_eq!(row.jersey_number, Some(9));

    Ok(())
}
