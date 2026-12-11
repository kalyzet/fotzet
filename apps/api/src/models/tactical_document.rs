use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::TacticalScenario;

#[model]
pub struct TacticalDocument {
    pub id: u64,
    pub tactical_scenario_id: u64,
    pub document_json: serde_json::Value,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "tactical_scenario_id")]
    pub scenario: BelongsTo<TacticalScenario>,
}
