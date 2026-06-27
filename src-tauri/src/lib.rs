mod commands;
mod db;
mod models;

use commands::{
    forecasts::{get_forecasts, save_forecast, update_forecast_actual},
    scores::{get_score_by_date, get_scores_range, upsert_daily_score},
    sessions::{finalize_incomplete_sessions, get_sessions_by_date, get_sessions_range, insert_session},
    settings::{get_settings, save_settings},
    system::{get_data_dir, send_notification},
};
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let pool = tauri::async_runtime::block_on(async {
                db::connection::init(app)
                    .await
                    .expect("failed to init database")
            });
            app.manage(pool);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            insert_session,
            get_sessions_by_date,
            get_sessions_range,
            finalize_incomplete_sessions,
            upsert_daily_score,
            get_score_by_date,
            get_scores_range,
            save_forecast,
            get_forecasts,
            update_forecast_actual,
            get_settings,
            save_settings,
            send_notification,
            get_data_dir,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
