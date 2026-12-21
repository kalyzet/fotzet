use laravel::auth::{Auth, Authenticated};
use laravel::hash::{self, Password};
use laravel::http::NoContent;
use laravel::model::update;
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use crate::i18n::{Locale, t};
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

pub async fn login(auth: Auth<User>, login: ValidRequest<Login>) -> laravel::Result<Json<User>> {
    let locale = Locale::from_request(login.request());
    let limit = Limit::per_minute(5);
    let key = format!("login:{}|{}", login.email, login.request().ip());

    rate_limit::check(&key, limit).await??;

    let Some(mut user) = User::query()
        .filter(User::email.eq(&login.email))
        .first()
        .await?
    else {
        rate_limit::hit(&key, limit).await?;
        hash::make(&login.password).await?;
        invalid!(email => t("auth.email_not_registered", locale));
    };

    if !hash::check(&login.password, &user.password).await {
        rate_limit::hit(&key, limit).await?;
        invalid!(password => t("auth.password_incorrect", locale));
    }

    if hash::needs_rehash(&user.password) {
        let password = hash::make(&login.password).await?;
        update!(user { password }).await?;
    }

    rate_limit::clear(&key).await?;

    auth.login(&user).remember(login.remember).await?;

    Ok(Json(user))
}

pub async fn logout(auth: Auth<User>) -> laravel::Result<NoContent> {
    auth.logout().await?;

    Ok(NoContent)
}

pub async fn me(Authenticated(user): Authenticated<User>) -> Json<User> {
    Json(user)
}
