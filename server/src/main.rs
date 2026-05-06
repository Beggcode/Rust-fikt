use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::Json,
    routing::{delete, get},
    Router,
};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use tower_http::cors::CorsLayer;
use uuid::Uuid;

// --- Types ---

#[derive(Debug, Clone, Serialize, Deserialize)]
struct LogEntry {
    id: String,
    level: LogLevel,
    message: String,
    timestamp: String,
    service: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
enum LogLevel {
    Info,
    Warn,
    Error,
    Debug,
}

// What the client sends when posting a new log
#[derive(Debug, Deserialize)]
struct CreateLogRequest {
    level: LogLevel,
    message: String,
    service: String,
}

// Shared state across all request handlers
type AppState = Arc<Mutex<Vec<LogEntry>>>;

// --- Handlers ---

async fn get_logs(State(state): State<AppState>) -> Json<Vec<LogEntry>> {
    let logs = state.lock().unwrap();
    Json(logs.clone())
}

async fn create_log(
    State(state): State<AppState>,
    Json(body): Json<CreateLogRequest>,
) -> (StatusCode, Json<LogEntry>) {
    let entry = LogEntry {
        id: Uuid::new_v4().to_string(),
        level: body.level,
        message: body.message,
        service: body.service,
        timestamp: Utc::now().to_rfc3339(),
    };

    let mut logs = state.lock().unwrap();
    logs.push(entry.clone());

    (StatusCode::CREATED, Json(entry))
}

async fn delete_log(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> StatusCode {
    let mut logs = state.lock().unwrap();
    let before = logs.len();
    logs.retain(|entry| entry.id != id);

    if logs.len() < before {
        StatusCode::NO_CONTENT
    } else {
        StatusCode::NOT_FOUND
    }
}

async fn clear_logs(State(state): State<AppState>) -> StatusCode {
    let mut logs = state.lock().unwrap();
    logs.clear();
    StatusCode::NO_CONTENT
}

// --- App setup ---

#[tokio::main]
async fn main() {
    let state: AppState = Arc::new(Mutex::new(Vec::new()));

    let app = Router::new()
        .route("/logs", get(get_logs).post(create_log))
        .route("/logs/clear", delete(clear_logs))
        .route("/logs/{id}", delete(delete_log))
        .layer(CorsLayer::permissive())
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3001").await.unwrap();
    println!("Server running on http://localhost:3001");
    axum::serve(listener, app).await.unwrap();
}
