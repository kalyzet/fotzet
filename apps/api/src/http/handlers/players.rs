use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent, UploadedFile};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;
use laravel::time::civil::Date;
use laravel::validation::Valid;

use crate::models::{ClubPlayer, Player, PlayerPolicy, User};

/// Baris daftar pemain: data pemain + keanggotaan klub aktifnya (jika ada).
#[derive(serde::Serialize)]
pub struct PlayerListItem {
    #[serde(flatten)]
    pub player: Player,
    pub jersey_number: Option<i16>,
    /// Klub tempat pemain bermain; `None` bila pemain Free Agent.
    pub club_id: Option<u64>,
    /// "active" bila pemain berada di satu klub, "free" bila tanpa klub.
    pub status: String,
}

#[laravel::input(fills = Player)]
#[validate(anyone)]
pub struct StorePlayer {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(10))]
    pub primary_position: String,
    #[validate(max_length(100))]
    pub nationality: Option<String>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub photo: Option<UploadedFile>,
    pub date_of_birth: Option<Date>,
    #[validate(min_value(100), max_value(250))]
    pub height_cm: Option<i16>,
    #[validate(min_value(30), max_value(150))]
    pub weight_kg: Option<i16>,
    #[validate(max_length(20))]
    pub preferred_foot: Option<String>,
    pub secondary_positions: Option<serde_json::Value>,
    pub attributes: Option<serde_json::Value>,
}

#[laravel::input(fills = Player)]
#[validate(anyone)]
pub struct UpdatePlayer {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(10))]
    pub primary_position: String,
    #[validate(max_length(100))]
    pub nationality: Option<String>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub photo: Option<UploadedFile>,
    pub date_of_birth: Option<Date>,
    #[validate(min_value(100), max_value(250))]
    pub height_cm: Option<i16>,
    #[validate(min_value(30), max_value(150))]
    pub weight_kg: Option<i16>,
    #[validate(max_length(20))]
    pub preferred_foot: Option<String>,
    pub secondary_positions: Option<serde_json::Value>,
    pub attributes: Option<serde_json::Value>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Vec<PlayerListItem>>> {
    let players = Player::query()
        .filter(Player::user_id.eq(user.id))
        .order_by(Player::name.asc())
        .get()
        .await?;

    let player_ids: Vec<u64> = players.iter().map(|p| p.id).collect();

    let memberships = if player_ids.is_empty() {
        vec![]
    } else {
        ClubPlayer::query()
            .filter(ClubPlayer::player_id.is_in(player_ids) & ClubPlayer::status.eq("active"))
            .get()
            .await?
    };

    let items = players
        .into_iter()
        .map(|player| {
            let membership = memberships.iter().find(|m| m.player_id == player.id).cloned();
            PlayerListItem {
                status: if membership.is_some() {
                    "active".to_string()
                } else {
                    "free".to_string()
                },
                jersey_number: membership.as_ref().and_then(|m| m.jersey_number),
                club_id: membership.as_ref().map(|m| m.club_id),
                player,
            }
        })
        .collect();

    Ok(Json(items))
}

/// Field form (multipart/urlencoded) selalu masuk sebagai `Value::String` berisi teks
/// mentah; parse ulang agar objek/array JSON tersimpan dengan bentuk aslinya, bukan string.
fn parse_form_json(value: Option<serde_json::Value>) -> Option<serde_json::Value> {
    match value? {
        serde_json::Value::String(text) => {
            let trimmed = text.trim();
            if trimmed.is_empty() {
                None
            } else {
                Some(serde_json::from_str(trimmed).unwrap_or(serde_json::Value::String(text)))
            }
        }
        other => Some(other),
    }
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(mut input): Valid<StorePlayer>,
) -> laravel::Result<Created<Player>> {
    input.attributes = parse_form_json(input.attributes);
    input.secondary_positions = parse_form_json(input.secondary_positions);

    let mut player = create!(Player {
        user_id: user.id,
        ..&input
    })
    .await?;

    if let Some(photo_file) = input.photo {
        player = save_photo(player, photo_file).await?;
    }

    Ok(Created(player))
}

pub async fn show(Authenticated(user): Authenticated<User>, player: Player) -> laravel::Result<Json<Player>> {
    user.authorize(PlayerPolicy::view, &player).await?;

    Ok(Json(player))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut player: Player,
    Valid(mut input): Valid<UpdatePlayer>,
) -> laravel::Result<Json<Player>> {
    user.authorize(PlayerPolicy::update, &player).await?;

    input.attributes = parse_form_json(input.attributes);
    input.secondary_positions = parse_form_json(input.secondary_positions);

    update!(player { ..&input }).await?;

    if let Some(photo_file) = input.photo {
        player = save_photo(player, photo_file).await?;
    }

    Ok(Json(player))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, player: Player) -> laravel::Result<NoContent> {
    user.authorize(PlayerPolicy::delete, &player).await?;

    // Delete photo if exists
    if let Some(photo_path) = &player.photo_path {
        storage::disk("public")?.delete(photo_path).await.ok();
    }

    player.delete().await?;

    Ok(NoContent)
}

async fn save_photo(mut player: Player, photo: UploadedFile) -> laravel::Result<Player> {
    let path = photo.store("players").disk("public").await?;

    if let Some(old) = &player.photo_path {
        storage::disk("public")?.delete(old).await?;
    }

    update!(player { photo_path: Some(path) }).await?;

    Ok(player)
}
