use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct ForecastRecord {
    pub id: String,
    pub period: String,
    pub period_start: String,
    pub period_end: String,
    pub forecasted_at: String,
    pub forecast_total_hours: f64,
    pub forecast_total_cycles: i64,
    pub forecast_avg_score: i64,
    pub forecast_productive_days: Option<i64>,
    pub actual_total_hours: Option<f64>,
    pub actual_total_cycles: Option<i64>,
    pub actual_avg_score: Option<i64>,
    pub actual_productive_days: Option<i64>,
    pub accuracy: Option<f64>,
}
