use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::civil::Date;

use crate::models::{ClubPlayer, PlayerTransfer, User};

#[model]
pub struct Player {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub photo_path: Option<String>,
    pub date_of_birth: Option<Date>,
    pub height_cm: Option<i16>,
    pub weight_kg: Option<i16>,
    pub preferred_foot: Option<String>,
    pub primary_position: String,
    pub nationality: Option<String>,
    pub secondary_positions: Option<serde_json::Value>,
    pub attributes: Option<serde_json::Value>,

    #[belongs_to]
    pub user: BelongsTo<User>,

    #[has_many]
    pub memberships: HasMany<ClubPlayer>,

    #[has_many]
    pub transfers: HasMany<PlayerTransfer>,
}

#[factory(Player)]
pub struct PlayerFactory;

impl PlayerFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Player> {
        create!(Player {
            user_id: 1,
            name: fake.name(),
            primary_position: *fake.pick(&["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"]),
        })
    }
}

pub struct PlayerPolicy;

#[policy]
impl PlayerPolicy {
    pub fn view(user: &User, player: &Player) -> Access {
        Self::owns(user, player)
    }

    pub fn update(user: &User, player: &Player) -> Access {
        Self::owns(user, player)
    }

    pub fn delete(user: &User, player: &Player) -> Access {
        Self::owns(user, player)
    }
}

impl PlayerPolicy {
    fn owns(user: &User, player: &Player) -> Access {
        if user.id == player.user_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}
