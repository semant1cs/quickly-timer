use tauri::State;
use crate::models::daily_score::DailyFocusScore;
use crate::db::connection::DbPool;

#[tauri::command]
pub async fn upsert_daily_score(pool: State<'_, DbPool>, score: DailyFocusScore) -> Result<(), String> {
    sqlx::query(
        "INSERT INTO daily_focus_scores (date, score, category, completed_cycles, total_cycles, active_time_ratio, interruptions, early_stops, skipped_cycles, longest_continuous_minutes, planned_cycle_completion) \
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) \
         ON CONFLICT(date) DO UPDATE SET \
           score = excluded.score, \
           category = excluded.category, \
           completed_cycles = excluded.completed_cycles, \
           total_cycles = excluded.total_cycles, \
           active_time_ratio = excluded.active_time_ratio, \
           interruptions = excluded.interruptions, \
           early_stops = excluded.early_stops, \
           skipped_cycles = excluded.skipped_cycles, \
           longest_continuous_minutes = excluded.longest_continuous_minutes, \
           planned_cycle_completion = excluded.planned_cycle_completion"
    )
    .bind(&score.date)
    .bind(score.score)
    .bind(&score.category)
    .bind(score.completed_cycles)
    .bind(score.total_cycles)
    .bind(score.active_time_ratio)
    .bind(score.interruptions)
    .bind(score.early_stops)
    .bind(score.skipped_cycles)
    .bind(score.longest_continuous_minutes)
    .bind(score.planned_cycle_completion)
    .execute(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
pub async fn get_score_by_date(pool: State<'_, DbPool>, date: String) -> Result<Option<DailyFocusScore>, String> {
    let score = sqlx::query_as::<_, DailyFocusScore>(
        "SELECT * FROM daily_focus_scores WHERE date = ?"
    )
    .bind(&date)
    .fetch_optional(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(score)
}

#[tauri::command]
pub async fn get_scores_range(pool: State<'_, DbPool>, from: String, to: String) -> Result<Vec<DailyFocusScore>, String> {
    let scores = sqlx::query_as::<_, DailyFocusScore>(
        "SELECT * FROM daily_focus_scores WHERE date >= ? AND date <= ? ORDER BY date ASC"
    )
    .bind(&from)
    .bind(&to)
    .fetch_all(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(scores)
}
