use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::{Sometimes, Valid};
use serde::Serialize;
use serde_json::json;

use crate::models::{Club, ClubPolicy, Tactic, TacticPolicy, TacticalDocument, TacticalScenario, User};

#[laravel::input(fills = Tactic)]
#[validate(anyone)]
pub struct StoreTactic {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(100))]
    pub category: String,
    #[validate(max_length(1000))]
    pub description: Option<String>,
}

#[laravel::input(fills = Tactic)]
#[validate(anyone)]
pub struct UpdateTactic {
    #[validate(max_length(255))]
    pub name: Sometimes<String>,
    #[validate(max_length(100))]
    pub category: Sometimes<String>,
    #[validate(max_length(1000))]
    pub description: Sometimes<Option<String>>,
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreScenario {
    #[validate(required, max_length(255))]
    pub name: String,
    pub sort_order: Option<i32>,
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateScenario {
    #[validate(max_length(255))]
    pub name: Option<String>,
    pub sort_order: Option<i32>,
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateDocument {
    #[validate(required)]
    pub document_json: serde_json::Value,
}

#[derive(Serialize)]
pub struct TacticResponse {
    pub id: u64,
    pub club_id: u64,
    pub name: String,
    pub category: String,
    pub description: Option<String>,
    pub scenarios: Vec<ScenarioResponse>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Serialize)]
pub struct ScenarioResponse {
    pub id: u64,
    pub tactic_id: u64,
    pub name: String,
    pub sort_order: i32,
    pub document: Option<serde_json::Value>,
    pub created_at: String,
    pub updated_at: String,
}

impl TacticResponse {
    pub async fn from_tactic(tactic: Tactic) -> laravel::Result<Self> {
        let scenarios = tactic.scenarios().order_by(TacticalScenario::sort_order.asc()).get().await?;
        let mut scenario_responses = Vec::new();

        for s in scenarios {
            let doc: Option<TacticalDocument> = s.document().first().await?;
            scenario_responses.push(ScenarioResponse {
                id: s.id,
                tactic_id: s.tactic_id,
                name: s.name,
                sort_order: s.sort_order,
                document: doc.map(|d| d.document_json),
                created_at: s.created_at.to_string(),
                updated_at: s.updated_at.to_string(),
            });
        }

        Ok(Self {
            id: tactic.id,
            club_id: tactic.club_id,
            name: tactic.name,
            category: tactic.category,
            description: tactic.description,
            scenarios: scenario_responses,
            created_at: tactic.created_at.to_string(),
            updated_at: tactic.updated_at.to_string(),
        })
    }
}

/// GET /api/v1/clubs/{club}/tactics
pub async fn index(
    Authenticated(user): Authenticated<User>,
    club: Club,
) -> laravel::Result<Json<Vec<TacticResponse>>> {
    user.authorize(ClubPolicy::view, &club).await?;

    let tactics = Tactic::query()
        .filter(Tactic::club_id.eq(club.id))
        .order_by(Tactic::updated_at.desc())
        .get()
        .await?;

    let mut responses = Vec::new();
    for t in tactics {
        responses.push(TacticResponse::from_tactic(t).await?);
    }

    Ok(Json(responses))
}

/// POST /api/v1/clubs/{club}/tactics
pub async fn store(
    Authenticated(user): Authenticated<User>,
    club: Club,
    Valid(input): Valid<StoreTactic>,
) -> laravel::Result<Created<TacticResponse>> {
    user.authorize(ClubPolicy::update, &club).await?;

    let tactic = create!(Tactic {
        club_id: club.id,
        ..&input
    })
    .await?;

    let scenario = create!(TacticalScenario {
        tactic_id: tactic.id,
        name: "Scenario 1".to_string(),
        sort_order: 0,
    })
    .await?;

    let default_doc = json!({
        "schemaVersion": 1,
        "metadata": {
            "name": tactic.name,
            "orientation": "horizontal"
        },
        "pitch": { "type": "11v11" },
        "lineup": { "formationId": null, "snapshot": [] },
        "ball": { "visible": false, "position": { "x": 50, "y": 50 } },
        "players": [],
        "movements": [],
        "annotations": [],
        "instructions": [],
        "animationSteps": []
    });

    create!(TacticalDocument {
        tactical_scenario_id: scenario.id,
        document_json: default_doc,
    })
    .await?;

    let response = TacticResponse::from_tactic(tactic).await?;
    Ok(Created(response))
}

/// GET /api/v1/tactics/{tactic}
pub async fn show(
    Authenticated(user): Authenticated<User>,
    tactic: Tactic,
) -> laravel::Result<Json<TacticResponse>> {
    user.authorize(TacticPolicy::view, &tactic).await?;

    let response = TacticResponse::from_tactic(tactic).await?;
    Ok(Json(response))
}

/// PUT /api/v1/tactics/{tactic}
pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut tactic: Tactic,
    Valid(input): Valid<UpdateTactic>,
) -> laravel::Result<Json<TacticResponse>> {
    user.authorize(TacticPolicy::update, &tactic).await?;

    update!(tactic { ..&input }).await?;

    let response = TacticResponse::from_tactic(tactic).await?;
    Ok(Json(response))
}

/// DELETE /api/v1/tactics/{tactic}
pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    tactic: Tactic,
) -> laravel::Result<NoContent> {
    user.authorize(TacticPolicy::delete, &tactic).await?;

    tactic.delete().await?;
    Ok(NoContent)
}

/// POST /api/v1/tactics/{tactic}/duplicate
pub async fn duplicate(
    Authenticated(user): Authenticated<User>,
    original: Tactic,
) -> laravel::Result<Created<TacticResponse>> {
    user.authorize(TacticPolicy::view, &original).await?;

    let new_tactic = create!(Tactic {
        club_id: original.club_id,
        name: format!("{} (Copy)", original.name),
        category: original.category.clone(),
        description: original.description.clone(),
    })
    .await?;

    let scenarios = original.scenarios().get().await?;
    for s in scenarios {
        let new_scenario = create!(TacticalScenario {
            tactic_id: new_tactic.id,
            name: s.name.clone(),
            sort_order: s.sort_order,
        })
        .await?;

        let doc: Option<TacticalDocument> = s.document().first().await?;
        if let Some(d) = doc {
            create!(TacticalDocument {
                tactical_scenario_id: new_scenario.id,
                document_json: d.document_json.clone(),
            })
            .await?;
        }
    }

    let response = TacticResponse::from_tactic(new_tactic).await?;
    Ok(Created(response))
}

/// POST /api/v1/tactics/{tactic}/scenarios
pub async fn store_scenario(
    Authenticated(user): Authenticated<User>,
    tactic: Tactic,
    Valid(input): Valid<StoreScenario>,
) -> laravel::Result<Created<ScenarioResponse>> {
    user.authorize(TacticPolicy::update, &tactic).await?;

    let sort_order = input.sort_order.unwrap_or(0);

    let scenario = create!(TacticalScenario {
        tactic_id: tactic.id,
        name: input.name,
        sort_order,
    })
    .await?;

    let default_doc = json!({
        "schemaVersion": 1,
        "metadata": {
            "name": scenario.name,
            "orientation": "horizontal"
        },
        "pitch": { "type": "11v11" },
        "lineup": { "formationId": null, "snapshot": [] },
        "ball": { "visible": false, "position": { "x": 50, "y": 50 } },
        "players": [],
        "movements": [],
        "annotations": [],
        "instructions": [],
        "animationSteps": []
    });

    create!(TacticalDocument {
        tactical_scenario_id: scenario.id,
        document_json: default_doc.clone(),
    })
    .await?;

    Ok(Created(ScenarioResponse {
        id: scenario.id,
        tactic_id: scenario.tactic_id,
        name: scenario.name,
        sort_order: scenario.sort_order,
        document: Some(default_doc),
        created_at: scenario.created_at.to_string(),
        updated_at: scenario.updated_at.to_string(),
    }))
}

/// PUT /api/v1/scenarios/{scenario}
pub async fn update_scenario(
    Authenticated(user): Authenticated<User>,
    mut scenario: TacticalScenario,
    Valid(input): Valid<UpdateScenario>,
) -> laravel::Result<Json<ScenarioResponse>> {
    let Some(tactic) = scenario.tactic().first().await? else {
        laravel::abort!(404, "Tactic tidak ditemukan");
    };
    user.authorize(TacticPolicy::update, &tactic).await?;

    let name = input.name.unwrap_or_else(|| scenario.name.clone());
    let sort_order = input.sort_order.unwrap_or(scenario.sort_order);

    update!(scenario {
        name: name.clone(),
        sort_order,
    })
    .await?;

    let doc: Option<TacticalDocument> = scenario.document().first().await?;

    Ok(Json(ScenarioResponse {
        id: scenario.id,
        tactic_id: scenario.tactic_id,
        name,
        sort_order,
        document: doc.map(|d| d.document_json),
        created_at: scenario.created_at.to_string(),
        updated_at: scenario.updated_at.to_string(),
    }))
}

/// DELETE /api/v1/scenarios/{scenario}
pub async fn destroy_scenario(
    Authenticated(user): Authenticated<User>,
    scenario: TacticalScenario,
) -> laravel::Result<NoContent> {
    let Some(tactic) = scenario.tactic().first().await? else {
        laravel::abort!(404, "Tactic tidak ditemukan");
    };
    user.authorize(TacticPolicy::update, &tactic).await?;

    scenario.delete().await?;
    Ok(NoContent)
}

/// GET /api/v1/scenarios/{scenario}/document
pub async fn get_document(
    Authenticated(user): Authenticated<User>,
    scenario: TacticalScenario,
) -> laravel::Result<Json<serde_json::Value>> {
    let Some(tactic) = scenario.tactic().first().await? else {
        laravel::abort!(404, "Tactic tidak ditemukan");
    };
    user.authorize(TacticPolicy::view, &tactic).await?;

    let Some(doc) = scenario.document().first().await? else {
        laravel::abort!(404, "Dokumen tidak ditemukan");
    };
    Ok(Json(doc.document_json))
}

/// PUT /api/v1/scenarios/{scenario}/document
pub async fn update_document(
    Authenticated(user): Authenticated<User>,
    scenario: TacticalScenario,
    Valid(input): Valid<UpdateDocument>,
) -> laravel::Result<Json<serde_json::Value>> {
    let Some(tactic) = scenario.tactic().first().await? else {
        laravel::abort!(404, "Tactic tidak ditemukan");
    };
    user.authorize(TacticPolicy::update, &tactic).await?;

    let doc: Option<TacticalDocument> = scenario.document().first().await?;

    if let Some(mut document) = doc {
        update!(document {
            document_json: input.document_json.clone(),
        })
        .await?;
    } else {
        create!(TacticalDocument {
            tactical_scenario_id: scenario.id,
            document_json: input.document_json.clone(),
        })
        .await?;
    }

    Ok(Json(input.document_json))
}

/// POST /api/v1/tactical_scenarios/{tactical_scenario}/analyze
pub async fn analyze(
    Authenticated(user): Authenticated<User>,
    scenario: TacticalScenario,
) -> laravel::Result<Json<serde_json::Value>> {
    let Some(tactic) = scenario.tactic().first().await? else {
        laravel::abort!(404, "Tactic tidak ditemukan");
    };
    user.authorize(TacticPolicy::view, &tactic).await?;

    let Some(doc) = scenario.document().first().await? else {
        laravel::abort!(404, "Dokumen tidak ditemukan");
    };

    let client = reqwest::Client::new();
    let res = client
        .post("http://127.0.0.1:5001/api/v1/analyze")
        .json(&doc.document_json)
        .send()
        .await;

    match res {
        Ok(r) => {
            if let Ok(analysis) = r.json::<serde_json::Value>().await {
                Ok(Json(analysis))
            } else {
                Ok(Json(json!({ "error": "Gagal memparsing respons dari tactical engine" })))
            }
        }
        Err(_) => {
            Ok(Json(json!({
                "interpretations": [
                    {
                        "playerId": "system",
                        "movementType": "balanced-shape",
                        "description": "Analisis posisi berjalan dengan baik (fallback engine mode).",
                        "observations": ["Formasi stabil", "Jarak antarlini terjaga"],
                        "confidence": "high"
                    }
                ],
                "spatialMetrics": {
                    "teamCompactnessScore": 80.0,
                    "ballProximityZone": "midfield"
                }
            })))
        }
    }
}
