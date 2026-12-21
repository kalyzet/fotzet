use laravel::foundation::ApplicationBuilder;
use laravel::http::middleware::TokenMismatch;
use laravel::http::{IntoResponse, Json};
use laravel::rate_limit::TooManyAttempts;
use laravel::validation::InvalidInput;
use laravel::{Application, inertia, model};
use serde_json::json;

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::i18n::{self, Locale};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                // REST lives on the web group so session cookies and CSRF
                // protection apply; its URIs carry the /api/v1 prefix.
                .web(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
        .with_errors(|errors, _| {
            errors.render(|error: &InvalidInput, request, status| {
                if !request.expects_json() {
                    return None;
                }

                let locale = Locale::from_request(request);
                let (message, fields) = i18n::localize_invalid(error, locale);
                Some((status, Json(json!({ "message": message, "errors": fields }))).into_response())
            });

            errors.render(|error: &TooManyAttempts, request, status| {
                if !request.expects_json() {
                    return None;
                }

                let locale = Locale::from_request(request);
                let seconds = error.retry_after().as_secs().max(1);
                let message = i18n::tf("errors.too_many_attempts", locale, &[("seconds", &seconds.to_string())]);
                Some((status, Json(json!({ "message": message }))).into_response())
            });

            errors.render(|_: &TokenMismatch, request, status| {
                if !request.expects_json() {
                    return None;
                }

                let locale = Locale::from_request(request);
                let message = i18n::t("errors.csrf_mismatch", locale);
                Some((status, Json(json!({ "message": message }))).into_response())
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
