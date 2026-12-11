use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{Club, TacticalScenario, User};

#[model]
pub struct Tactic {
    pub id: u64,
    pub club_id: u64,
    pub name: String,
    pub category: String,
    pub description: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub club: BelongsTo<Club>,

    #[has_many]
    pub scenarios: HasMany<TacticalScenario>,
}

pub struct TacticPolicy;

#[policy]
impl TacticPolicy {
    pub async fn view(user: &User, tactic: &Tactic) -> laravel::Result<Access> {
        Self::owns(user, tactic).await
    }

    pub async fn update(user: &User, tactic: &Tactic) -> laravel::Result<Access> {
        Self::owns(user, tactic).await
    }

    pub async fn delete(user: &User, tactic: &Tactic) -> laravel::Result<Access> {
        Self::owns(user, tactic).await
    }
}

impl TacticPolicy {
    async fn owns(user: &User, tactic: &Tactic) -> laravel::Result<Access> {
        let club = Club::query()
            .filter(Club::id.eq(tactic.club_id) & Club::alive())
            .first()
            .await?;

        match club {
            Some(club) if club.user_id == user.id => Ok(Access::allow()),
            _ => Ok(Access::deny_as_not_found()),
        }
    }
}
