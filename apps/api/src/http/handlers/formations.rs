use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::{Sometimes, Valid};
use serde::Serialize;

use crate::models::{Club, ClubPolicy, Formation, FormationPolicy, FormationPosition, User};

#[laravel::input(fills = Formation)]
#[validate(anyone)]
pub struct StoreFormation {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(20))]
    pub formation_code: String,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[fill(skip)]
    pub positions: Option<Vec<PositionInput>>,
}

#[laravel::input(fills = Formation)]
#[validate(anyone)]
pub struct UpdateFormation {
    #[validate(max_length(255))]
    pub name: Sometimes<String>,
    #[validate(max_length(20))]
    pub formation_code: Sometimes<String>,
    #[validate(max_length(1000))]
    pub description: Sometimes<Option<String>>,
    pub is_default: Sometimes<bool>,
    #[fill(skip)]
    pub positions: Option<Vec<PositionInput>>,
}

#[laravel::input]
#[validate(anyone)]
pub struct PositionInput {
    pub player_id: Option<u64>,
    #[validate(required, max_length(10))]
    pub position_code: String,
    pub x: f64,
    pub y: f64,
}

#[derive(Serialize)]
pub struct FormationResponse {
    pub id: u64,
    pub club_id: u64,
    pub name: String,
    pub formation_code: String,
    pub description: Option<String>,
    pub is_default: bool,
    pub positions: Vec<PositionResponse>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Serialize)]
pub struct PositionResponse {
    pub id: u64,
    pub player_id: Option<u64>,
    pub position_code: String,
    pub x: f64,
    pub y: f64,
}

impl FormationResponse {
    pub async fn from_formation(formation: Formation) -> laravel::Result<Self> {
        let positions = formation.positions().get().await?;
        let position_responses: Vec<PositionResponse> = positions
            .into_iter()
            .map(|p| PositionResponse {
                id: p.id,
                player_id: p.player_id,
                position_code: p.position_code,
                x: p.x,
                y: p.y,
            })
            .collect();

        Ok(Self {
            id: formation.id,
            club_id: formation.club_id,
            name: formation.name,
            formation_code: formation.formation_code,
            description: formation.description,
            is_default: formation.is_default,
            positions: position_responses,
            created_at: formation.created_at.to_string(),
            updated_at: formation.updated_at.to_string(),
        })
    }
}

/// GET /api/v1/clubs/{club}/formations
pub async fn index(
    Authenticated(user): Authenticated<User>,
    club: Club,
) -> laravel::Result<Json<Vec<FormationResponse>>> {
    user.authorize(ClubPolicy::view, &club).await?;

    let formations = Formation::query()
        .filter(Formation::club_id.eq(club.id))
        .order_by(Formation::created_at.desc())
        .get()
        .await?;

    let mut responses = Vec::new();
    for formation in formations {
        responses.push(FormationResponse::from_formation(formation).await?);
    }

    Ok(Json(responses))
}

/// POST /api/v1/clubs/{club}/formations
pub async fn store(
    Authenticated(user): Authenticated<User>,
    club: Club,
    Valid(input): Valid<StoreFormation>,
) -> laravel::Result<Created<FormationResponse>> {
    user.authorize(ClubPolicy::update, &club).await?;

    let formation = create!(Formation {
        club_id: club.id,
        ..&input
    })
    .await?;

    if let Some(positions) = input.positions {
        for pos_input in positions {
            create!(FormationPosition {
                formation_id: formation.id,
                player_id: pos_input.player_id,
                position_code: pos_input.position_code,
                x: pos_input.x,
                y: pos_input.y,
            })
            .await?;
        }
    }

    let response = FormationResponse::from_formation(formation).await?;
    Ok(Created(response))
}

/// GET /api/v1/formations/{formation}
pub async fn show(
    Authenticated(user): Authenticated<User>,
    formation: Formation,
) -> laravel::Result<Json<FormationResponse>> {
    user.authorize(FormationPolicy::view, &formation).await?;

    let response = FormationResponse::from_formation(formation).await?;
    Ok(Json(response))
}

/// PUT /api/v1/formations/{formation}
pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut formation: Formation,
    Valid(input): Valid<UpdateFormation>,
) -> laravel::Result<Json<FormationResponse>> {
    user.authorize(FormationPolicy::update, &formation).await?;

    if matches!(input.is_default.present(), Some(true)) {
        update!(Formation::query()
            .filter(Formation::club_id.eq(formation.club_id))
            .filter(Formation::id.ne(formation.id))
        {
            is_default: false,
        })
        .await?;
    }

    update!(formation { ..&input }).await?;

    if let Some(positions) = input.positions {
        FormationPosition::query()
            .filter(FormationPosition::formation_id.eq(formation.id))
            .delete()
            .await?;

        for pos_input in positions {
            create!(FormationPosition {
                formation_id: formation.id,
                player_id: pos_input.player_id,
                position_code: pos_input.position_code,
                x: pos_input.x,
                y: pos_input.y,
            })
            .await?;
        }
    }

    let response = FormationResponse::from_formation(formation).await?;
    Ok(Json(response))
}

/// DELETE /api/v1/formations/{formation}
pub async fn destroy(Authenticated(user): Authenticated<User>, formation: Formation) -> laravel::Result<NoContent> {
    user.authorize(FormationPolicy::delete, &formation).await?;

    formation.delete().await?;
    Ok(NoContent)
}

/// POST /api/v1/formations/{formation}/duplicate
pub async fn duplicate(
    Authenticated(user): Authenticated<User>,
    original: Formation,
) -> laravel::Result<Created<FormationResponse>> {
    user.authorize(FormationPolicy::view, &original).await?;

    let new_formation = create!(Formation {
        club_id: original.club_id,
        name: format!("{} (Copy)", original.name),
        formation_code: original.formation_code.clone(),
        description: original.description.clone(),
    })
    .await?;

    let positions = original.positions().get().await?;
    for pos in positions {
        create!(FormationPosition {
            formation_id: new_formation.id,
            player_id: pos.player_id,
            position_code: pos.position_code.clone(),
            x: pos.x,
            y: pos.y,
        })
        .await?;
    }

    let response = FormationResponse::from_formation(new_formation).await?;
    Ok(Created(response))
}
