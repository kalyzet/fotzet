use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::{ValidRequest, invalid};

use crate::i18n::{Locale, t, tf};
use crate::models::{Club, ClubPlayer, ClubPolicy, Player, PlayerPolicy, User};

#[laravel::input]
#[validate(anyone)]
pub struct AddPlayerToSquad {
    #[validate(required)]
    pub player_id: u64,
    #[validate(min_value(1), max_value(99))]
    pub jersey_number: Option<i16>,
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateSquadPlayer {
    #[validate(min_value(1), max_value(99))]
    pub jersey_number: Option<i16>,
}

#[laravel::input]
#[validate(anyone)]
pub struct SquadEntry {
    pub player_id: u64,
    #[validate(min_value(1), max_value(99))]
    pub jersey_number: Option<i16>,
    #[validate(min_value(1), max_value(5))]
    pub captain_order: Option<i16>,
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateSquad {
    pub entries: Vec<SquadEntry>,
}

pub async fn index(Authenticated(user): Authenticated<User>, club: Club) -> laravel::Result<Json<Vec<ClubPlayer>>> {
    user.authorize(ClubPolicy::view, &club).await?;

    let squad = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club.id) & ClubPlayer::status.eq("active"))
        .order_by(ClubPlayer::jersey_number.asc())
        .get()
        .await?;

    Ok(Json(squad))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    club: Club,
    input: ValidRequest<AddPlayerToSquad>,
) -> laravel::Result<Created<ClubPlayer>> {
    let locale = Locale::from_request(input.request());
    user.authorize(ClubPolicy::update, &club).await?;

    // Validate player exists and user owns it
    let player = Player::query().filter(Player::id.eq(input.player_id)).first().await?;

    let Some(player) = player else {
        invalid!(player_id => t("squads.player_not_found", locale));
    };

    user.authorize(PlayerPolicy::view, &player).await?;

    // Check if player already has an active squad membership
    let existing = ClubPlayer::query()
        .filter(ClubPlayer::player_id.eq(input.player_id) & ClubPlayer::status.eq("active"))
        .first()
        .await?;

    if existing.is_some() {
        invalid!(player_id => t("squads.player_registered_elsewhere", locale));
    }

    // Check jersey number uniqueness if provided
    if let Some(number) = input.jersey_number {
        let duplicate = ClubPlayer::query()
            .filter(
                ClubPlayer::club_id.eq(club.id)
                    & ClubPlayer::jersey_number.eq(number)
                    & ClubPlayer::status.eq("active"),
            )
            .first()
            .await?;

        if duplicate.is_some() {
            invalid!(jersey_number => tf("squads.jersey_taken", locale, &[("number", &number.to_string())]));
        }
    }

    let created = create!(ClubPlayer {
        club_id: club.id,
        player_id: player.id,
        jersey_number: input.jersey_number,
        joined_at: laravel::time::today(),
        status: "active".to_string(),
    })
    .await?;

    Ok(Created(created))
}

pub async fn update_jersey(
    Authenticated(user): Authenticated<User>,
    club: Club,
    Params(player_id): Params<u64>,
    input: ValidRequest<UpdateSquadPlayer>,
) -> laravel::Result<Json<ClubPlayer>> {
    let locale = Locale::from_request(input.request());
    user.authorize(ClubPolicy::update, &club).await?;

    let club_player = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club.id) & ClubPlayer::player_id.eq(player_id) & ClubPlayer::status.eq("active"))
        .first()
        .await?;

    let Some(mut club_player) = club_player else {
        laravel::abort!(404, "Pemain tidak ditemukan di skuad");
    };

    // Check jersey number uniqueness if changed
    if let Some(number) = input.jersey_number
        && Some(number) != club_player.jersey_number
    {
        let duplicate = ClubPlayer::query()
            .filter(
                ClubPlayer::club_id.eq(club.id)
                    & ClubPlayer::jersey_number.eq(number)
                    & ClubPlayer::status.eq("active")
                    & ClubPlayer::id.ne(club_player.id),
            )
            .first()
            .await?;

        if duplicate.is_some() {
            invalid!(jersey_number => tf("squads.jersey_taken", locale, &[("number", &number.to_string())]));
        }
    }

    update!(club_player {
        jersey_number: input.jersey_number,
    })
    .await?;

    Ok(Json(club_player))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    club: Club,
    Params(player_id): Params<u64>,
) -> laravel::Result<NoContent> {
    user.authorize(ClubPolicy::update, &club).await?;

    let club_player = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club.id) & ClubPlayer::player_id.eq(player_id) & ClubPlayer::status.eq("active"))
        .first()
        .await?;

    let Some(mut club_player) = club_player else {
        laravel::abort!(404, "Pemain tidak ditemukan di skuad");
    };

    // Set as inactive instead of deleting
    update!(club_player {
        status: "inactive".to_string(),
        left_at: Some(laravel::time::today()),
    })
    .await?;

    Ok(NoContent)
}

pub async fn update_squad(
    Authenticated(user): Authenticated<User>,
    club: Club,
    input: ValidRequest<UpdateSquad>,
) -> laravel::Result<Json<Vec<ClubPlayer>>> {
    let locale = Locale::from_request(input.request());
    user.authorize(ClubPolicy::update, &club).await?;

    let squad = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club.id) & ClubPlayer::status.eq("active"))
        .get()
        .await?;

    let mut submitted = std::collections::HashMap::new();
    for entry in &input.entries {
        if submitted.insert(entry.player_id, entry).is_some() {
            invalid!(entries => t("squads.duplicate_entries", locale));
        }
    }

    let members: std::collections::HashSet<u64> = squad.iter().map(|cp| cp.player_id).collect();
    for entry in &input.entries {
        if !members.contains(&entry.player_id) {
            invalid!(entries => t("squads.non_member_entries", locale));
        }
    }

    // Nilai akhir per baris: entri yang dikirim menggantikan nilai saat ini.
    let mut final_values = std::collections::HashMap::new();
    for cp in &squad {
        let values = match submitted.get(&cp.player_id) {
            Some(entry) => (entry.jersey_number, entry.captain_order),
            None => (cp.jersey_number, cp.captain_order),
        };
        final_values.insert(cp.id, values);
    }

    let mut seen_jersey = std::collections::HashMap::new();
    let mut seen_captain = std::collections::HashMap::new();
    for cp in &squad {
        let (jersey, captain) = final_values.get(&cp.id).copied().unwrap_or_default();
        if let Some(number) = jersey
            && seen_jersey.insert(number, cp.player_id).is_some()
        {
            invalid!(jersey_number => tf("squads.jersey_duplicate", locale, &[("number", &number.to_string())]));
        }
        if let Some(order) = captain
            && seen_captain.insert(order, cp.player_id).is_some()
        {
            invalid!(captain_order => tf(
                "squads.captain_order_duplicate",
                locale,
                &[("order", &order.to_string())]
            ));
        }
    }

    for mut cp in squad {
        let (jersey, captain) = final_values.get(&cp.id).copied().unwrap_or_default();
        if (jersey, captain) == (cp.jersey_number, cp.captain_order) {
            continue;
        }

        update!(cp {
            jersey_number: jersey,
            captain_order: captain,
        })
        .await?;
    }

    let updated = ClubPlayer::query()
        .filter(ClubPlayer::club_id.eq(club.id) & ClubPlayer::status.eq("active"))
        .order_by(ClubPlayer::jersey_number.asc())
        .get()
        .await?;

    Ok(Json(updated))
}
