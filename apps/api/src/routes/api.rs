use laravel::auth::Authenticate;
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::{auth, clubs};

pub fn routes(route: &mut Router) {
    route.get("/api/v1/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.post("/api/v1/auth/login", auth::login);
    route.post("/api/v1/auth/logout", auth::logout);

    route.middleware(Authenticate).group(|route| {
        route.get("/api/v1/auth/me", auth::me);

        route.get("/api/v1/clubs", clubs::index);
        route.post("/api/v1/clubs", clubs::store);
        route.get("/api/v1/clubs/{club}", clubs::show);
        route.put("/api/v1/clubs/{club}", clubs::update);
        route.delete("/api/v1/clubs/{club}", clubs::destroy);
    });
}
