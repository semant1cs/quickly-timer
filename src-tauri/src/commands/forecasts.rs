use tauri::State;
use crate::models::forecast::ForecastRecord;
use crate::db::connection::DbPool;

#[tauri::command]
pub async fn save_forecast(pool: State<'_, DbPool>, record: ForecastRecord) -> Result<(), String> {
    sqlx::query(
        "INSERT OR REPLACE INTO forecast_records (id, period, period_start, period_end, forecasted_at, forecast_total_hours, forecast_total_cycles, forecast_avg_score, forecast_productive_days, actual_total_hours, actual_total_cycles, actual_avg_score, actual_productive_days, accuracy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .bind(&record.id)
    .bind(&record.period)
    .bind(&record.period_start)
    .bind(&record.period_end)
    .bind(&record.forecasted_at)
    .bind(record.forecast_total_hours)
    .bind(record.forecast_total_cycles)
    .bind(record.forecast_avg_score)
    .bind(record.forecast_productive_days)
    .bind(record.actual_total_hours)
    .bind(record.actual_total_cycles)
    .bind(record.actual_avg_score)
    .bind(record.actual_productive_days)
    .bind(record.accuracy)
    .execute(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
pub async fn get_forecasts(pool: State<'_, DbPool>, period: String) -> Result<Vec<ForecastRecord>, String> {
    let records = sqlx::query_as::<_, ForecastRecord>(
        "SELECT * FROM forecast_records WHERE period = ? ORDER BY period_start DESC"
    )
    .bind(&period)
    .fetch_all(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(records)
}

#[tauri::command]
pub async fn update_forecast_actual(
    pool: State<'_, DbPool>,
    id: String,
    actual_total_hours: Option<f64>,
    actual_total_cycles: Option<i64>,
    actual_avg_score: Option<i64>,
    actual_productive_days: Option<i64>,
    accuracy: Option<f64>,
) -> Result<(), String> {
    sqlx::query(
        "UPDATE forecast_records SET actual_total_hours=?, actual_total_cycles=?, actual_avg_score=?, actual_productive_days=?, accuracy=? WHERE id=?"
    )
    .bind(actual_total_hours)
    .bind(actual_total_cycles)
    .bind(actual_avg_score)
    .bind(actual_productive_days)
    .bind(accuracy)
    .bind(&id)
    .execute(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}
