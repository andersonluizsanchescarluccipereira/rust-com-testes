use axum::{Json, Router, extract::State, http::StatusCode, routing::{get, post}};
use rust_engineering_labs::idempotencia::{Error, Payments};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};

#[derive(Deserialize)]
struct Submission {
    key: String,
    amount_cents: u64,
}

#[derive(Serialize)]
struct Response {
    amount_cents: u64,
}

type Shared = Arc<Mutex<Payments>>;

async fn submit(
    State(state): State<Shared>,
    Json(input): Json<Submission>,
) -> Result<Json<Response>, StatusCode> {
    let result = state
        .lock()
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?
        .submit(&input.key, input.amount_cents);
    match result {
        Ok(amount_cents) => Ok(Json(Response { amount_cents })),
        Err(Error::Conflict) => Err(StatusCode::CONFLICT),
        Err(Error::InvalidAmount) => Err(StatusCode::UNPROCESSABLE_ENTITY),
    }
}

pub fn app() -> Router {
    Router::new()
        .route("/health", get(|| async { "ok" }))
        .route("/payments", post(submit))
        .with_state(Arc::new(Mutex::new(Payments::default())))
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{body::Body, http::Request};
    use tower::ServiceExt;

    async fn send(router: Router, json: &str) -> StatusCode {
        router
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/payments")
                    .header("content-type", "application/json")
                    .body(Body::from(json.to_owned()))
                    .unwrap(),
            )
            .await
            .unwrap()
            .status()
    }

    #[tokio::test]
    async fn repeat_and_conflict() {
        let router = app();
        let input = r#"{"key":"a","amount_cents":120}"#;
        assert_eq!(send(router.clone(), input).await, StatusCode::OK);
        assert_eq!(send(router.clone(), input).await, StatusCode::OK);
        assert_eq!(
            send(router, r#"{"key":"a","amount_cents":130}"#).await,
            StatusCode::CONFLICT
        );
    }

    #[tokio::test]
    async fn rejects_zero() {
        assert_eq!(
            send(app(), r#"{"key":"a","amount_cents":0}"#).await,
            StatusCode::UNPROCESSABLE_ENTITY
        );
    }

    #[tokio::test]
    async fn health() {
        let response = app().oneshot(Request::builder().uri("/health")
            .body(Body::empty()).unwrap()).await.unwrap();
        assert_eq!(response.status(), StatusCode::OK);
    }
}

pub mod async_lab;
