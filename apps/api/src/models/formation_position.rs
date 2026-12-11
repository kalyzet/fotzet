use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Formation, Player};

#[model]
pub struct FormationPosition {
    pub id: u64,
    pub formation_id: u64,
    pub player_id: Option<u64>,
    pub position_code: String,
    pub x: f64,
    pub y: f64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub formation: BelongsTo<Formation>,

    #[belongs_to]
    pub player: BelongsTo<Option<Player>>,
}

#[factory(FormationPosition)]
pub struct FormationPositionFactory;

impl FormationPositionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<FormationPosition> {
        create!(FormationPosition {
            formation: Formation::factory(),
            position_code: *fake.pick(&["GK", "CB", "LB", "RB", "CM", "ST"]),
            x: 50.0,
            y: 50.0,
        })
    }
}
