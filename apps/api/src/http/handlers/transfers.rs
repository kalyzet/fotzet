use laravel::auth::Authenticated;
use laravel::http::Created;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::{Valid, invalid};

use crate::models::{Club, ClubPlayer, Player, PlayerPolicy, PlayerTransfer, User};

#[laravel::input]
#[validate(anyone)]
pub struct TransferPlayer {
    /// `None` berarti pemain pergi sebagai Free Agent (tanpa klub).
    pub to_club_id: Option<u64>,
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

    // Klub asal diturunkan dari keanggotaan aktif pemain — klien tidak
    // mengirimkannya, sehingga riwayat transfer mustahil salah catat.
    let current_membership = ClubPlayer::query()
        .filter(ClubPlayer::player_id.eq(player.id) & ClubPlayer::status.eq("active"))
        .first()
        .await?;
    let from_club_id = current_membership.as_ref().map(|m| m.club_id);

    if from_club_id.is_none() && input.to_club_id.is_none() {
        invalid!(to_club_id => "Klub asal dan tujuan tidak boleh sama-sama Free Agent");
    }

    if let (Some(from_id), Some(to_id)) = (from_club_id, input.to_club_id) {
        if from_id == to_id {
            invalid!(to_club_id => "Klub asal dan tujuan tidak boleh sama");
        }
    }

    // Klub tujuan: validasi kepemilikan + cek nomor punggung (bila memilih klub).
    if let Some(to_id) = input.to_club_id {
        let to_club = Club::query()
            .filter(Club::id.eq(to_id) & Club::alive())
            .first()
            .await?;

        let Some(to_club) = to_club else {
            invalid!(to_club_id => "Klub tujuan tidak ditemukan");
        };

        if to_club.user_id != user.id {
            laravel::abort!(404, "Anda tidak memiliki akses");
        }

        if let Some(number) = input.jersey_number {
            let duplicate = ClubPlayer::query()
                .filter(
                    ClubPlayer::club_id.eq(to_id)
                        & ClubPlayer::jersey_number.eq(number)
                        & ClubPlayer::status.eq("active"),
                )
                .first()
                .await?;

            if duplicate.is_some() {
                invalid!(jersey_number => format!(
                    "Nomor punggung {} sudah digunakan di klub tujuan",
                    number
                ));
            }
        }
    }

    // Satu database transaction: nonaktifkan keanggotaan lama (bila ada), buat
    // keanggotaan baru (bila memilih klub tujuan), dan catat riwayat — semua
    // berhasil atau semua gagal.
    let transfer = laravel::db::transaction(async |_| {
        if let Some(mut membership) = current_membership {
            update!(membership {
                status: "inactive".to_string(),
                left_at: Some(laravel::time::today()),
            })
            .await?;
        }

        if let Some(to_id) = input.to_club_id {
            create!(ClubPlayer {
                club_id: to_id,
                player_id: player.id,
                jersey_number: input.jersey_number,
                joined_at: laravel::time::today(),
                status: "active".to_string(),
            })
            .await?;
        }

        let transfer = create!(PlayerTransfer {
            player_id: player.id,
            from_club_id,
            to_club_id: input.to_club_id,
            transferred_at: laravel::now().timestamp(),
            notes: input.notes.clone(),
        })
        .await?;

        Ok(transfer)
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

pub async fn all_transfers(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Vec<PlayerTransfer>>> {
    // Get all players owned by user first
    let players = Player::query().filter(Player::user_id.eq(user.id)).get().await?;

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
