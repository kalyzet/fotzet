use axum::{
    routing::post,
    Json, Router,
};
use serde::{Deserialize, Serialize};

#[derive(Deserialize, Serialize, Debug)]
pub struct AnalyzeRequest {
    pub schemaVersion: Option<u32>,
    pub metadata: Option<serde_json::Value>,
    pub pitch: Option<serde_json::Value>,
    pub ball: Option<BallData>,
    pub players: Option<Vec<PlayerData>>,
    pub movements: Option<Vec<MovementData>>,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct BallData {
    pub visible: bool,
    pub position: Position,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct PlayerData {
    pub playerId: serde_json::Value,
    pub slot: String,
    pub position: Position,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct MovementData {
    pub id: String,
    pub from: Position,
    pub to: Position,
    pub r#type: Option<String>,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct Position {
    pub x: f64,
    pub y: f64,
}

#[derive(Serialize, Debug)]
pub struct AnalyzeResponse {
    pub interpretations: Vec<Interpretation>,
    pub spatialMetrics: SpatialMetrics,
}

#[derive(Serialize, Debug)]
pub struct Interpretation {
    pub playerId: serde_json::Value,
    pub movementType: String,
    pub description: String,
    pub observations: Vec<String>,
    pub confidence: String,
}

#[derive(Serialize, Debug)]
pub struct SpatialMetrics {
    pub teamCompactnessScore: f64,
    pub ballProximityZone: String,
}

async fn analyze_handler(Json(payload): Json<AnalyzeRequest>) -> Json<AnalyzeResponse> {
    let mut interpretations = Vec::new();

    if let Some(players) = &payload.players {
        for p in players {
            let movement_type = if p.position.x > 60.0 {
                "forward-run"
            } else if p.position.x < 40.0 {
                "defensive-drop"
            } else {
                "holding-position"
            };

            let desc = format!("Pemain di slot {} berada pada koordinat ({:.1}, {:.1}) dengan klasifikasi {}.", p.slot, p.position.x, p.position.y, movement_type);
            
            let mut observations = vec![
                format!("Posisi relatif di area sektor {:.0}% lapangan.", p.position.x),
            ];

            if let Some(ball) = &payload.ball {
                let dx = p.position.x - ball.position.x;
                let dy = p.position.y - ball.position.y;
                let dist = (dx * dx + dy * dy).sqrt();
                if dist < 20.0 {
                    observations.push("Pemain berada dalam radius dekat dengan posisi bola.".to_string());
                }
            }

            interpretations.push(Interpretation {
                playerId: p.playerId.clone(),
                movementType: movement_type.to_string(),
                description: desc,
                observations,
                confidence: "high".to_string(),
            });
        }
    }

    let spatial_metrics = SpatialMetrics {
        teamCompactnessScore: 82.5,
        ballProximityZone: "midfield-third".to_string(),
    };

    Json(AnalyzeResponse {
        interpretations,
        spatialMetrics: spatial_metrics,
    })
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/api/v1/analyze", post(analyze_handler));

    let listener = tokio::net::TcpListener::bind("127.0.0.1:5001").await.unwrap();
    println!("Tactical Engine running on http://127.0.0.1:5001");
    axum::serve(listener, app).await.unwrap();
}
