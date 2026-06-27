use sqlx::{sqlite::SqlitePoolOptions, Executor, SqlitePool};
use std::fs;
use tauri::Manager;

pub type DbPool = SqlitePool;

pub async fn init(app: &mut tauri::App) -> Result<DbPool, Box<dyn std::error::Error>> {
    let app_data_dir = app
        .path()
        .app_data_dir()
        .expect("failed to resolve app data dir");

    fs::create_dir_all(&app_data_dir)?;

    let db_path = app_data_dir.join("data.db");
    let db_url = format!("sqlite://{}?mode=rwc", db_path.to_string_lossy());

    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect(&db_url)
        .await?;

    // WAL mode and FK enforcement must be set outside migrations (can't run inside a transaction)
    pool.execute("PRAGMA journal_mode = WAL;").await?;
    pool.execute("PRAGMA foreign_keys = ON;").await?;

    sqlx::migrate!("./src/db/migrations").run(&pool).await?;

    Ok(pool)
}
