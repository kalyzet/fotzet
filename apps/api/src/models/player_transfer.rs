use laravel::model::model;

#[model]
pub struct PlayerTransfer {
    pub id: u64,
    pub player_id: u64,
    pub from_club_id: Option<u64>,
    pub to_club_id: u64,
    pub transferred_at: String,
    pub notes: Option<String>,
}
