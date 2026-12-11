use laravel::auth::{Access, policy};
use laravel::db::Condition;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{ClubPlayer, Formation, User};

#[model]
pub struct Club {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub slug: String,
    pub logo_path: Option<String>,
    pub category: String,
    pub country: Option<String>,
    pub description: Option<String>,
    pub founded_year: Option<i16>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
    pub deleted_at: Option<Timestamp>,

    #[belongs_to]
    pub user: BelongsTo<User>,

    #[has_many]
    pub formations: HasMany<Formation>,

    #[has_many]
    pub squads: HasMany<ClubPlayer>,
}

impl Club {
    pub fn alive() -> Condition {
        Club::deleted_at.is_null()
    }
}

#[factory(Club)]
pub struct ClubFactory;

impl ClubFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Club> {
        create!(Club {
            user: User::factory(),
            name: fake.company(),
            slug: fake.unique().slug(),
            category: *fake.pick(&["Amateur", "Semi-Pro", "Professional"]),
        })
    }
}

pub struct ClubPolicy;

#[policy]
impl ClubPolicy {
    pub fn view(user: &User, club: &Club) -> Access {
        Self::owns(user, club)
    }

    pub fn update(user: &User, club: &Club) -> Access {
        Self::owns(user, club)
    }

    pub fn delete(user: &User, club: &Club) -> Access {
        Self::owns(user, club)
    }
}

impl ClubPolicy {
    fn owns(user: &User, club: &Club) -> Access {
        if club.deleted_at.is_none() && user.id == club.user_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}
