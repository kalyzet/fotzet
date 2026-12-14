use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Club, Player};

#[model]
pub struct PlayerTransfer {
    pub id: u64,
    pub player_id: u64,
    pub from_club_id: Option<u64>,
    pub to_club_id: Option<u64>,
    pub transferred_at: Timestamp,
    pub notes: Option<String>,

    #[belongs_to]
    pub player: BelongsTo<Player>,

    #[belongs_to]
    pub from_club: BelongsTo<Option<Club>>,

    #[belongs_to]
    pub to_club: BelongsTo<Option<Club>>,
}
