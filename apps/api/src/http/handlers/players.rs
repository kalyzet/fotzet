use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent, UploadedFile};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;
use laravel::validation::Valid;

use crate::models::{Player, PlayerPolicy, User};

#[laravel::input(fills = Player)]
#[validate(anyone)]
pub struct StorePlayer {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(10))]
    pub primary_position: String,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub photo: Option<UploadedFile>,
    pub date_of_birth: Option<String>,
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
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub photo: Option<UploadedFile>,
    pub date_of_birth: Option<String>,
    #[validate(min_value(100), max_value(250))]
    pub height_cm: Option<i16>,
    #[validate(min_value(30), max_value(150))]
    pub weight_kg: Option<i16>,
    #[validate(max_length(20))]
    pub preferred_foot: Option<String>,
    pub secondary_positions: Option<serde_json::Value>,
    pub attributes: Option<serde_json::Value>,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Vec<Player>>> {
    let players = Player::query()
        .filter(Player::user_id.eq(user.id))
        .order_by(Player::name.asc())
        .get()
        .await?;

    Ok(Json(players))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StorePlayer>,
) -> laravel::Result<Created<Player>> {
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

pub async fn show(
    Authenticated(user): Authenticated<User>,
    player: Player,
) -> laravel::Result<Json<Player>> {
    user.authorize(PlayerPolicy::view, &player).await?;

    Ok(Json(player))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut player: Player,
    Valid(input): Valid<UpdatePlayer>,
) -> laravel::Result<Json<Player>> {
    user.authorize(PlayerPolicy::update, &player).await?;

    update!(player {
        ..&input
    })
    .await?;

    if let Some(photo_file) = input.photo {
        player = save_photo(player, photo_file).await?;
    }

    Ok(Json(player))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    player: Player,
) -> laravel::Result<NoContent> {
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

    update!(player {
        photo_path: Some(path)
    })
    .await?;

    Ok(player)
}
