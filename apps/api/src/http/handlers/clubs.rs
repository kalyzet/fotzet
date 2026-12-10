use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent, UploadedFile};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;
use laravel::validation::Valid;

use crate::models::{Club, ClubPolicy, User};

#[laravel::input(fills = Club)]
#[validate(authenticated)]
pub struct StoreClub {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(100))]
    pub category: String,
    #[validate(max_length(100))]
    pub country: Option<String>,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[validate(min_value(1800), max_value(2100))]
    pub founded_year: Option<i16>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub logo: Option<UploadedFile>,
}

#[laravel::input(fills = Club)]
#[validate(authenticated)]
pub struct UpdateClub {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(100))]
    pub category: String,
    #[validate(max_length(100))]
    pub country: Option<String>,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[validate(min_value(1800), max_value(2100))]
    pub founded_year: Option<i16>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub logo: Option<UploadedFile>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Vec<Club>>> {
    let clubs = Club::query()
        .filter(Club::user_id.eq(user.id) & Club::alive())
        .order_by(Club::updated_at.desc())
        .get()
        .await?;

    Ok(Json(clubs))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreClub>,
) -> laravel::Result<Created<Club>> {
    let slug = unique_slug(&input.name).await?;

    let mut club = create!(Club {
        user: &user,
        slug,
        ..&input
    })
    .await?;

    if let Some(logo) = input.logo {
        club = save_logo(club, logo).await?;
    }

    Ok(Created(club))
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    club: Club,
) -> laravel::Result<Json<Club>> {
    user.authorize(ClubPolicy::view, &club).await?;

    Ok(Json(club))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut club: Club,
    Valid(input): Valid<UpdateClub>,
) -> laravel::Result<Json<Club>> {
    user.authorize(ClubPolicy::update, &club).await?;

    update!(club {
        ..&input
    })
    .await?;

    if let Some(logo) = input.logo {
        club = save_logo(club, logo).await?;
    }

    Ok(Json(club))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    mut club: Club,
) -> laravel::Result<NoContent> {
    user.authorize(ClubPolicy::delete, &club).await?;

    update!(club {
        deleted_at: Some(laravel::now())
    })
    .await?;

    Ok(NoContent)
}

async fn unique_slug(name: &str) -> laravel::Result<String> {
    let base = name.slug();
    let mut slug = base.clone();
    let mut suffix = 1;

    while Club::query()
        .filter(Club::slug.eq(slug.as_str()))
        .first()
        .await?
        .is_some()
    {
        suffix += 1;
        slug = format!("{base}-{suffix}");
    }

    Ok(slug)
}

async fn save_logo(mut club: Club, logo: UploadedFile) -> laravel::Result<Club> {
    let path = logo.store("clubs").disk("public").await?;

    if let Some(old) = club.logo_path.clone() {
        storage::disk("public")?.delete(&old).await?;
    }

    update!(club {
        logo_path: Some(path)
    })
    .await?;

    Ok(club)
}
