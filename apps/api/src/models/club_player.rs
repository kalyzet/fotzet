use laravel::model::{BelongsTo, model};
use laravel::time::civil::Date;

use crate::models::{Club, Player};

#[model]
pub struct ClubPlayer {
    pub id: u64,
    pub club_id: u64,
    pub player_id: u64,
    pub jersey_number: Option<i16>,
    pub captain_order: Option<i16>,
    pub joined_at: Date,
    pub left_at: Option<Date>,
    pub status: String,

    #[belongs_to]
    pub club: BelongsTo<Club>,

    #[belongs_to]
    pub player: BelongsTo<Player>,
}
