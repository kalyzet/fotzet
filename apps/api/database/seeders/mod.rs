use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Club, ClubPlayer, Player, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user = create!(User::factory() {
        name: "Test User",
        email: "test@example.com",
    })
    .await?;

    let club1 = Club::factory()
        .for_(Club::user, &user)
        .state(|club, _| {
            club.name("Garuda United")
                .slug("garuda-united")
                .category("Professional")
                .country("Indonesia")
                .description("Klub profesional papan atas Indonesia dengan ambisi juara.")
                .founded_year(1930)
        })
        .create()
        .await?;

    let _club2 = Club::factory()
        .for_(Club::user, &user)
        .state(|club, _| {
            club.name("Bantara FC")
                .slug("bantara-fc")
                .category("Semi-Pro")
                .country("Indonesia")
                .description("Klub komunitas lokal dengan semangat juang tinggi.")
                .founded_year(2015)
        })
        .create()
        .await?;

    let player_data = vec![
        ("Andi Pratama", "GK", Some(1)),
        ("Eko Prasetyo", "RB", Some(2)),
        ("Dani Setiawan", "LB", Some(3)),
        ("Budi Santoso", "CB", Some(4)),
        ("Candra Wijaya", "CB", Some(5)),
        ("Fajar Nugroho", "CDM", Some(6)),
        ("Joko Susilo", "RW", Some(7)),
        ("Gilang Ramadhan", "CM", Some(8)),
        ("Kevin Sanjaya", "ST", Some(9)),
        ("Hadi Saputra", "CAM", Some(10)),
        ("Indra Kusuma", "LW", Some(11)),
        ("Rian Hidayat", "CM", Some(12)),
    ];

    for (name, pos, jersey) in player_data {
        let player = Player::factory()
            .for_(Player::user, &user)
            .state(move |p, _| {
                p.name(name.to_string())
                    .primary_position(pos.to_string())
                    .height_cm(Some(178))
                    .weight_kg(Some(72))
                    .preferred_foot(Some("Right".to_string()))
            })
            .create()
            .await?;

        create!(ClubPlayer {
            club_id: club1.id,
            player_id: player.id,
            jersey_number: jersey,
            joined_at: laravel::time::today(),
            status: "active".to_string(),
        })
        .await?;
    }

    Ok(())
}
