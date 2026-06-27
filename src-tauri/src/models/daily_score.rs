use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct DailyFocusScore {
    pub date: String,
    pub score: i64,
    pub category: String,
    pub completed_cycles: i64,
    pub total_cycles: i64,
    pub active_time_ratio: f64,
    pub interruptions: i64,
    pub early_stops: i64,
    pub skipped_cycles: i64,
    pub longest_continuous_minutes: i64,
    pub planned_cycle_completion: f64,
}
