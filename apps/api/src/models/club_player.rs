use laravel::model::model;

#[model]
pub struct ClubPlayer {
    pub id: u64,
    pub club_id: u64,
    pub player_id: u64,
    pub jersey_number: Option<i16>,
    pub joined_at: String,
    pub left_at: Option<String>,
    pub status: String,
}
