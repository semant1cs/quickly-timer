use tauri::State;
use crate::models::session::Session;
use crate::db::connection::DbPool;

#[tauri::command]
pub async fn insert_session(pool: State<'_, DbPool>, session: Session) -> Result<(), String> {
    sqlx::query(
        "INSERT OR REPLACE INTO sessions (id, date, started_at, ended_at, planned_duration, actual_duration, active_time, completed, skipped, early_stop, interruptions, session_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .bind(&session.id)
    .bind(&session.date)
    .bind(&session.started_at)
    .bind(&session.ended_at)
    .bind(session.planned_duration)
    .bind(session.actual_duration)
    .bind(session.active_time)
    .bind(session.completed)
    .bind(session.skipped)
    .bind(session.early_stop)
    .bind(session.interruptions)
    .bind(&session.session_type)
    .execute(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
pub async fn get_sessions_by_date(pool: State<'_, DbPool>, date: String) -> Result<Vec<Session>, String> {
    let sessions = sqlx::query_as::<_, Session>(
        "SELECT * FROM sessions WHERE date = ? ORDER BY started_at ASC"
    )
    .bind(&date)
    .fetch_all(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(sessions)
}

#[tauri::command]
pub async fn get_sessions_range(pool: State<'_, DbPool>, from: String, to: String) -> Result<Vec<Session>, String> {
    let sessions = sqlx::query_as::<_, Session>(
        "SELECT * FROM sessions WHERE date >= ? AND date <= ? ORDER BY date ASC, started_at ASC"
    )
    .bind(&from)
    .bind(&to)
    .fetch_all(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(sessions)
}

#[tauri::command]
pub async fn finalize_incomplete_sessions(pool: State<'_, DbPool>) -> Result<(), String> {
    sqlx::query(
        "UPDATE sessions SET ended_at = started_at, early_stop = 1, completed = 0 WHERE ended_at IS NULL"
    )
    .execute(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}
