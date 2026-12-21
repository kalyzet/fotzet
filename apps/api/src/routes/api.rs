use laravel::auth::Authenticate;
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::{auth, backup, clubs, database, formations, players, profile, squads, tactics, transfers};

pub fn routes(route: &mut Router) {
    route.get("/api/v1/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.post("/api/v1/auth/login", auth::login);
    route.post("/api/v1/auth/logout", auth::logout);

    route.middleware(Authenticate).group(|route| {
        route.get("/api/v1/auth/me", auth::me);

        // Profile & Password
        route.put("/api/v1/auth/profile", profile::update_profile);
        route.put("/api/v1/auth/password", profile::update_password);
        route.put("/api/v1/auth/locale", profile::update_locale);

        // Clubs
        route.get("/api/v1/clubs", clubs::index);
        route.post("/api/v1/clubs", clubs::store);
        route.get("/api/v1/clubs/{club}", clubs::show);
        route.put("/api/v1/clubs/{club}", clubs::update);
        route.delete("/api/v1/clubs/{club}", clubs::destroy);

        // Players
        route.get("/api/v1/players", players::index);
        route.post("/api/v1/players", players::store);
        route.get("/api/v1/players/{player}", players::show);
        route.put("/api/v1/players/{player}", players::update);
        route.delete("/api/v1/players/{player}", players::destroy);

        // Squad Management
        route.get("/api/v1/clubs/{club}/players", squads::index);
        route.post("/api/v1/clubs/{club}/players", squads::store);
        route.put("/api/v1/clubs/{club}/squad", squads::update_squad);
        route.patch("/api/v1/clubs/{club}/players/{player_id}", squads::update_jersey);
        route.post("/api/v1/clubs/{club}/players/{player_id}/remove", squads::destroy);

        // Transfers
        route.post("/api/v1/players/{player}/transfer", transfers::transfer);
        route.get("/api/v1/players/{player}/transfers", transfers::history);
        route.get("/api/v1/transfers", transfers::all_transfers);

        // Formations
        route.get("/api/v1/clubs/{club}/formations", formations::index);
        route.post("/api/v1/clubs/{club}/formations", formations::store);
        route.get("/api/v1/formations/{formation}", formations::show);
        route.put("/api/v1/formations/{formation}", formations::update);
        route.delete("/api/v1/formations/{formation}", formations::destroy);
        route.post("/api/v1/formations/{formation}/duplicate", formations::duplicate);

        // Tactics & Scenarios
        route.get("/api/v1/clubs/{club}/tactics", tactics::index);
        route.post("/api/v1/clubs/{club}/tactics", tactics::store);
        route.get("/api/v1/tactics/{tactic}", tactics::show);
        route.put("/api/v1/tactics/{tactic}", tactics::update);
        route.delete("/api/v1/tactics/{tactic}", tactics::destroy);
        route.post("/api/v1/tactics/{tactic}/duplicate", tactics::duplicate);
        route.post("/api/v1/tactics/{tactic}/scenarios", tactics::store_scenario);
        route.put("/api/v1/tactical_scenarios/{tactical_scenario}", tactics::update_scenario);
        route.delete("/api/v1/tactical_scenarios/{tactical_scenario}", tactics::destroy_scenario);
        route.get("/api/v1/tactical_scenarios/{tactical_scenario}/document", tactics::get_document);
        route.put("/api/v1/tactical_scenarios/{tactical_scenario}/document", tactics::update_document);
        route.post("/api/v1/tactical_scenarios/{tactical_scenario}/analyze", tactics::analyze);

        // Backup & Restore
        route.get("/api/v1/backup", backup::index);
        route.post("/api/v1/backup", backup::store);
        route.get("/api/v1/backup/{filename}/download", backup::download);
        route.post("/api/v1/backup/{filename}/restore", backup::restore);
        route.delete("/api/v1/backup/{filename}", backup::destroy);

        // Database Browser (read-only)
        route.get("/api/v1/database/tables", database::tables);
        route.get("/api/v1/database/tables/{table}/rows", database::rows);
    });
}
