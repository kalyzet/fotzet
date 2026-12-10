use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Valid;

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

pub async fn index(
    Authenticated(user): Authenticated<User>,
    club: Club,
) -> laravel::Result<Json<Vec<ClubPlayer>>> {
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
    Valid(input): Valid<AddPlayerToSquad>,
) -> laravel::Result<Created<ClubPlayer>> {
    user.authorize(ClubPolicy::update, &club).await?;

    // Validate player exists and user owns it
    let player = Player::query()
        .filter(Player::id.eq(input.player_id))
        .first()
        .await?;

    let Some(player) = player else {
        return Err(Error::new("Pemain tidak ditemukan"));
    };

    user.authorize(PlayerPolicy::view, &player).await?;

    // Check if player already has an active squad membership
    let existing = ClubPlayer::query()
        .filter(ClubPlayer::player_id.eq(input.player_id) & ClubPlayer::status.eq("active"))
        .first()
        .await?;

    if existing.is_some() {
        return Err(Error::new("Pemain sudah terdaftar di klub lain"));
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
            return Err(Error::new(format!("Nomor punggung {} sudah digunakan", number)));
        }
    }

    let club_player = create!(ClubPlayer {
        club_id: club.id,
        player_id: input.player_id,
        jersey_number: input.jersey_number,
        joined_at: laravel::now().format("%Y-%m-%d"),
        status: "active".to_string(),
    })
    .await?;

    Ok(Created(club_player))
}

pub async fn update_jersey(
    Authenticated(user): Authenticated<User>,
    club: Club,
    player_id: u64,
    Valid(input): Valid<UpdateSquadPlayer>,
) -> laravel::Result<Json<ClubPlayer>> {
    user.authorize(ClubPolicy::update, &club).await?;

    let club_player = ClubPlayer::query()
        .filter(
            ClubPlayer::club_id.eq(club.id)
                & ClubPlayer::player_id.eq(player_id)
                & ClubPlayer::status.eq("active"),
        )
        .first()
        .await?;

    let Some(mut club_player) = club_player else {
        return Err(Error::new("Pemain tidak ditemukan di skuad"));
    };

    // Check jersey number uniqueness if changed
    if let Some(number) = input.jersey_number {
        if Some(number) != club_player.jersey_number {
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
                return Err(Error::new(format!("Nomor punggung {} sudah digunakan", number)));
            }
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
    player_id: u64,
) -> laravel::Result<NoContent> {
    user.authorize(ClubPolicy::update, &club).await?;

    let club_player = ClubPlayer::query()
        .filter(
            ClubPlayer::club_id.eq(club.id)
                & ClubPlayer::player_id.eq(player_id)
                & ClubPlayer::status.eq("active"),
        )
        .first()
        .await?;

    let Some(mut club_player) = club_player else {
        return Err(Error::new("Pemain tidak ditemukan di skuad"));
    };

    // Set as inactive instead of deleting
    update!(club_player {
        status: "inactive".to_string(),
        left_at: Some(laravel::now().format("%Y-%m-%d")),
    })
    .await?;

    Ok(NoContent)
}
