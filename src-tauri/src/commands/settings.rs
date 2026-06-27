use tauri::State;
use crate::models::settings::UserSettings;
use crate::db::connection::DbPool;

#[tauri::command]
pub async fn get_settings(pool: State<'_, DbPool>) -> Result<UserSettings, String> {
    let settings = sqlx::query_as::<_, UserSettings>(
        "SELECT work_duration, short_break_duration, long_break_duration, \
         cycles_before_long_break, daily_cycle_target, weekly_hour_goal \
         FROM user_settings WHERE id = 1"
    )
    .fetch_one(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(settings)
}

#[tauri::command]
pub async fn save_settings(pool: State<'_, DbPool>, settings: UserSettings) -> Result<(), String> {
    sqlx::query(
        "UPDATE user_settings SET \
         work_duration = ?, \
         short_break_duration = ?, \
         long_break_duration = ?, \
         cycles_before_long_break = ?, \
         daily_cycle_target = ?, \
         weekly_hour_goal = ?, \
         updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') \
         WHERE id = 1"
    )
    .bind(settings.work_duration)
    .bind(settings.short_break_duration)
    .bind(settings.long_break_duration)
    .bind(settings.cycles_before_long_break)
    .bind(settings.daily_cycle_target)
    .bind(settings.weekly_hour_goal)
    .execute(pool.inner())
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}
