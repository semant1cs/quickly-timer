use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Session {
    pub id: String,
    pub date: String,
    pub started_at: String,
    pub ended_at: Option<String>,
    pub planned_duration: i64,
    pub actual_duration: i64,
    pub active_time: i64,
    pub completed: bool,
    pub skipped: bool,
    pub early_stop: bool,
    pub interruptions: i64,
    pub session_type: String,
}
