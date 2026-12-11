use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Club, FormationPosition, User};

#[model]
pub struct Formation {
    pub id: u64,
    pub club_id: u64,
    pub name: String,
    pub formation_code: String,
    pub description: Option<String>,
    #[default]
    pub is_default: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub club: BelongsTo<Club>,

    #[has_many]
    pub positions: HasMany<FormationPosition>,
}

#[factory(Formation)]
pub struct FormationFactory;

impl FormationFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Formation> {
        let words: Vec<String> = vec!["Attack".to_string(), "Defense".to_string()];
        create!(Formation {
            club: Club::factory(),
            name: format!("{} Formation", words.join(" ")),
            formation_code: *fake.pick(&["4-3-3", "4-4-2", "4-2-3-1", "3-5-2"]),
        })
    }
}

pub struct FormationPolicy;

#[policy]
impl FormationPolicy {
    pub async fn view(user: &User, formation: &Formation) -> laravel::Result<Access> {
        Self::owns(user, formation).await
    }

    pub async fn update(user: &User, formation: &Formation) -> laravel::Result<Access> {
        Self::owns(user, formation).await
    }

    pub async fn delete(user: &User, formation: &Formation) -> laravel::Result<Access> {
        Self::owns(user, formation).await
    }
}

impl FormationPolicy {
    async fn owns(user: &User, formation: &Formation) -> laravel::Result<Access> {
        let club = Club::query()
            .filter(Club::id.eq(formation.club_id) & Club::alive())
            .first()
            .await?;

        match club {
            Some(club) if club.user_id == user.id => Ok(Access::allow()),
            _ => Ok(Access::deny_as_not_found()),
        }
    }
}
