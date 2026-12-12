use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Club, ClubPlayer, Player, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user1 = create!(User::factory() {
        name: "Test User",
        email: "test@example.com",
    })
    .await?;

    let user2 = create!(User::factory() {
        name: "Kalyzet Ruenza",
        email: "kalyzet@gmail.com",
    })
    .await?;

    for user in &[user1, user2] {
        let is_kalyzet = user.email == "kalyzet@gmail.com";
        let club_name = if is_kalyzet { "Kalyzet FC" } else { "Garuda United" };
        let club_slug = if is_kalyzet { "kalyzet-fc" } else { "garuda-united" };

        let club1 = Club::factory()
            .for_(Club::user, user)
            .state(move |club, _| {
                club.name(club_name)
                    .slug(club_slug)
                    .category("Professional")
                    .country("Indonesia")
                    .description("Klub sepak bola profesional.")
                    .founded_year(1930)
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
                .for_(Player::user, user)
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
    }

    Ok(())
}
