use laravel::auth::Authenticated;
use laravel::hash;
use laravel::http::NoContent;
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::Valid;

use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateProfile {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, email, max_length(255))]
    pub email: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePassword {
    #[validate(required, current_password)]
    pub current_password: String,
    #[validate(required, password(min = 8), confirmed)]
    pub password: String,
    #[validate(required)]
    pub password_confirmation: String,
}

pub async fn update_profile(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<UpdateProfile>,
) -> laravel::Result<Json<User>> {
    update!(user {
        name: input.name,
        email: input.email,
    })
    .await?;

    Ok(Json(user))
}

pub async fn update_password(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<UpdatePassword>,
) -> laravel::Result<NoContent> {
    let hash = hash::make(&input.password).await?;

    update!(user {
        password: hash,
    })
    .await?;

    Ok(NoContent)
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateLocale {
    #[validate(required, one_of("id", "en"))]
    pub locale: String,
}

pub async fn update_locale(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<UpdateLocale>,
) -> laravel::Result<Json<User>> {
    update!(user {
        locale: input.locale,
    })
    .await?;

    Ok(Json(user))
}
