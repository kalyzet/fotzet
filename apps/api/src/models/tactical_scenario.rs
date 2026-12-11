use laravel::model::{BelongsTo, HasOne, model};
use laravel::time::Timestamp;

use crate::models::{Tactic, TacticalDocument};

#[model]
pub struct TacticalScenario {
    pub id: u64,
    pub tactic_id: u64,
    pub name: String,
    pub sort_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub tactic: BelongsTo<Tactic>,

    #[has_one]
    pub document: HasOne<TacticalDocument>,
}
