use laravel::auth::Authenticated;
use laravel::http::Created;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Valid;

use crate::models::{Club, ClubPlayer, Player, PlayerPolicy, PlayerTransfer, User};

#[laravel::input]
#[validate(anyone)]
pub struct TransferPlayer {
    #[validate(required)]
    pub from_club_id: u64,
    #[validate(required)]
    pub to_club_id: u64,
    #[validate(max_length(1000))]
    pub notes: Option<String>,
    #[validate(min_value(1), max_value(99))]
    pub jersey_number: Option<i16>,
}

pub async fn transfer(
    Authenticated(user): Authenticated<User>,
    player: Player,
    Valid(input): Valid<TransferPlayer>,
) -> laravel::Result<Created<PlayerTransfer>> {
    user.authorize(PlayerPolicy::view, &player).await?;

    // Validate from_club and to_club are different
    if input.from_club_id == input.to_club_id {
        return Err(Error::new("Klub asal dan tujuan tidak boleh sama"));
    }

    // Validate both clubs exist and are owned by user
    let from_club = Club::query()
        .filter(Club::id.eq(input.from_club_id) & Club::alive())
        .first()
        .await?;

    let Some(from_club) = from_club else {
        return Err(Error::new("Klub asal tidak ditemukan"));
    };

    let to_club = Club::query()
        .filter(Club::id.eq(input.to_club_id) & Club::alive())
        .first()
        .await?;

    let Some(to_club) = to_club else {
        return Err(Error::new("Klub tujuan tidak ditemukan"));
    };

    if from_club.user_id != user.id || to_club.user_id != user.id {
        return Err(Error::new("Anda tidak memiliki akses"));
    }

    // Validate player is currently in from_club
    let current_membership = ClubPlayer::query()
        .filter(
            ClubPlayer::player_id.eq(player.id)
                & ClubPlayer::club_id.eq(input.from_club_id)
                & ClubPlayer::status.eq("active"),
        )
        .first()
        .await?;

    let Some(mut current_membership) = current_membership else {
        return Err(Error::new("Pemain tidak terdaftar di klub asal"));
    };

    // Check jersey number in destination club
    if let Some(number) = input.jersey_number {
        let duplicate = ClubPlayer::query()
            .filter(
                ClubPlayer::club_id.eq(input.to_club_id)
                    & ClubPlayer::jersey_number.eq(number)
                    & ClubPlayer::status.eq("active"),
            )
            .first()
            .await?;

        if duplicate.is_some() {
            return Err(Error::new(format!(
                "Nomor punggung {} sudah digunakan di klub tujuan",
                number
            )));
        }
    }

    // Execute transfer (simplified without explicit transaction for now)
    // 1. Deactivate current membership
    update!(current_membership {
        status: "inactive".to_string(),
        left_at: Some(laravel::now().format("%Y-%m-%d")),
    })
    .await?;

    // 2. Create new membership
    create!(ClubPlayer {
        club_id: input.to_club_id,
        player_id: player.id,
        jersey_number: input.jersey_number,
        joined_at: laravel::now().format("%Y-%m-%d"),
        status: "active".to_string(),
    })
    .await?;

    // 3. Record transfer history
    let transfer = create!(PlayerTransfer {
        player_id: player.id,
        from_club_id: Some(input.from_club_id),
        to_club_id: input.to_club_id,
        transferred_at: laravel::now().format("%Y-%m-%d %H:%M:%S"),
        notes: input.notes.clone(),
    })
    .await?;

    Ok(Created(transfer))
}

pub async fn history(
    Authenticated(user): Authenticated<User>,
    player: Player,
) -> laravel::Result<Json<Vec<PlayerTransfer>>> {
    user.authorize(PlayerPolicy::view, &player).await?;

    let history = PlayerTransfer::query()
        .filter(PlayerTransfer::player_id.eq(player.id))
        .order_by(PlayerTransfer::transferred_at.desc())
        .get()
        .await?;

    Ok(Json(history))
}

pub async fn all_transfers(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Vec<PlayerTransfer>>> {
    // Get all players owned by user first
    let players = Player::query()
        .filter(Player::user_id.eq(user.id))
        .get()
        .await?;

    let player_ids: Vec<u64> = players.iter().map(|p| p.id).collect();

    if player_ids.is_empty() {
        return Ok(Json(vec![]));
    }

    let history = PlayerTransfer::query()
        .filter(PlayerTransfer::player_id.is_in(player_ids))
        .order_by(PlayerTransfer::transferred_at.desc())
        .limit(100)
        .get()
        .await?;

    Ok(Json(history))
}
