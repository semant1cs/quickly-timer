# Database Design Document
# Focus OS — SQLite Schema

**Version:** 1.1  
**Date:** 2026-05-30  
**Engine:** SQLite 3 via **sqlx** (Rust crate, `sqlite` feature)

> **Implementation note:** The original plan referenced `tauri-plugin-sql`. After scaffolding, the decision is to use **sqlx** directly in Rust for full query control and type safety. Add to `src-tauri/Cargo.toml`:
> ```toml
> sqlx = { version = "0.8", features = ["runtime-tokio", "sqlite"] }
> tokio = { version = "1", features = ["full"] }
> ```
> SQL migration files are already written in `src-tauri/src/db/migrations/`.

---

## Table of Contents

1. [Database Overview](#1-database-overview)
2. [Schema Migrations](#2-schema-migrations)
3. [Tables](#3-tables)
   - [sessions](#31-sessions)
   - [daily_focus_scores](#32-daily_focus_scores)
   - [forecast_records](#33-forecast_records)
   - [user_settings](#34-user_settings)
4. [Indexes](#4-indexes)
5. [Constraints & Invariants](#5-constraints--invariants)
6. [Query Patterns](#6-query-patterns)
7. [Migration Strategy](#7-migration-strategy)

---

## 1. Database Overview

### Location
The SQLite file is stored in the OS-appropriate user data directory, resolved at runtime via Tauri:

| OS | Path |
|----|------|
| macOS | `~/Library/Application Support/focus-os/data.db` |
| Windows | `%APPDATA%\focus-os\data.db` |
| Linux | `~/.local/share/focus-os/data.db` |

### Properties
- Single file, zero-config
- WAL (Write-Ahead Logging) mode enabled for concurrent reads during writes
- `PRAGMA foreign_keys = ON` enforced on every connection
- All timestamps stored as ISO 8601 strings (UTC) — SQLite has no native timestamp type
- All durations stored as INTEGER (seconds)
- Boolean values stored as INTEGER (0 = false, 1 = true) — SQLite has no native boolean

### Connection Management
- One connection pool managed by Tauri's `tauri-plugin-sql`
- All writes go through named Tauri commands (no raw SQL from frontend)
- Migrations run automatically on startup before the WebView loads

---

## 2. Schema Migrations

Migrations live in `src-tauri/src/db/migrations/`. Each file is named with a zero-padded sequence number and applied in order. Applied migrations are tracked in the `_sqlx_migrations` table (managed by SQLx).

```
src-tauri/src/db/migrations/
├── 001_initial_schema.sql      — sessions, daily_focus_scores, user_settings
└── 002_forecast_records.sql    — forecast_records table
```

---

## 3. Tables

### 3.1 `sessions`

Records every Pomodoro cycle — work sessions, short breaks, and long breaks. This is the raw event log from which all analytics are derived.

```sql
CREATE TABLE sessions (
    id                  TEXT        NOT NULL PRIMARY KEY,
    date                TEXT        NOT NULL,   -- "YYYY-MM-DD", local date
    started_at          TEXT        NOT NULL,   -- ISO 8601 UTC timestamp
    ended_at            TEXT,                   -- NULL while in progress
    planned_duration    INTEGER     NOT NULL,   -- seconds
    actual_duration     INTEGER     NOT NULL DEFAULT 0,
    active_time         INTEGER     NOT NULL DEFAULT 0,
    completed           INTEGER     NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
    skipped             INTEGER     NOT NULL DEFAULT 0 CHECK (skipped IN (0, 1)),
    early_stop          INTEGER     NOT NULL DEFAULT 0 CHECK (early_stop IN (0, 1)),
    interruptions       INTEGER     NOT NULL DEFAULT 0 CHECK (interruptions >= 0),
    session_type        TEXT        NOT NULL
                            CHECK (session_type IN ('work', 'short_break', 'long_break')),
    created_at          TEXT        NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
```

**Column Notes:**

| Column | Notes |
|--------|-------|
| `id` | UUID v4, generated in frontend before `INSERT` |
| `date` | The user's **local** date (not UTC date derived from timestamp). Stored explicitly to avoid timezone edge cases at midnight |
| `ended_at` | `NULL` while the cycle is active. Set to current UTC time when cycle ends. An in-progress cycle surviving a crash will have `ended_at = NULL` — handle on startup |
| `actual_duration` | `ended_at - started_at` in seconds minus `paused_duration`. Computed in frontend before insert |
| `active_time` | `actual_duration` minus total paused milliseconds. Computed in frontend before insert |
| `completed` | `1` only when the timer reaches 0 naturally |
| `early_stop` | `1` when user clicks Stop before timer ends |
| `skipped` | `1` when user clicks Skip. `completed`, `early_stop`, `skipped` are mutually exclusive |
| `interruptions` | Count of times the user pressed Pause during this cycle |
| `session_type` | `'work'` cycles are used for Focus Score; break cycles are recorded for completeness |

**Crash Recovery:**
On app startup, if a session exists with `ended_at IS NULL`, it was in-progress when the app closed. The session should be finalized with `early_stop = 1` and `ended_at = started_at + planned_duration` (or current time, whichever is smaller).

---

### 3.2 `daily_focus_scores`

Stores the calculated Focus Score for each day. One row per day. Recalculated (UPSERT) each time a work session completes.

```sql
CREATE TABLE daily_focus_scores (
    date                TEXT        NOT NULL PRIMARY KEY,  -- "YYYY-MM-DD"
    score               INTEGER     NOT NULL CHECK (score BETWEEN 0 AND 100),
    category            TEXT        NOT NULL
                            CHECK (category IN (
                                'very_distracted',
                                'low_focus',
                                'good',
                                'highly_focused',
                                'deep_work'
                            )),
    -- Factor breakdown (stored for historical insight, not re-queried heavily)
    completed_cycles    INTEGER     NOT NULL DEFAULT 0,
    total_cycles        INTEGER     NOT NULL DEFAULT 0,
    active_time_ratio   REAL        NOT NULL DEFAULT 0 CHECK (active_time_ratio BETWEEN 0 AND 1),
    interruptions       INTEGER     NOT NULL DEFAULT 0,
    early_stops         INTEGER     NOT NULL DEFAULT 0,
    skipped_cycles      INTEGER     NOT NULL DEFAULT 0,
    longest_continuous_minutes INTEGER NOT NULL DEFAULT 0,
    planned_cycle_completion REAL   NOT NULL DEFAULT 0 CHECK (planned_cycle_completion BETWEEN 0 AND 1),
    updated_at          TEXT        NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
```

**UPSERT pattern** (used every time a session completes):
```sql
INSERT INTO daily_focus_scores (
    date, score, category,
    completed_cycles, total_cycles, active_time_ratio,
    interruptions, early_stops, skipped_cycles,
    longest_continuous_minutes, planned_cycle_completion,
    updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
ON CONFLICT(date) DO UPDATE SET
    score                       = excluded.score,
    category                    = excluded.category,
    completed_cycles            = excluded.completed_cycles,
    total_cycles                = excluded.total_cycles,
    active_time_ratio           = excluded.active_time_ratio,
    interruptions               = excluded.interruptions,
    early_stops                 = excluded.early_stops,
    skipped_cycles              = excluded.skipped_cycles,
    longest_continuous_minutes  = excluded.longest_continuous_minutes,
    planned_cycle_completion    = excluded.planned_cycle_completion,
    updated_at                  = excluded.updated_at;
```

---

### 3.3 `forecast_records`

Stores one forecast per period (week or month). The `actual_*` columns are `NULL` until the period ends. `accuracy` is computed and stored when actuals are filled in.

```sql
CREATE TABLE forecast_records (
    id                      TEXT    NOT NULL PRIMARY KEY,   -- UUID v4
    period                  TEXT    NOT NULL CHECK (period IN ('week', 'month')),
    period_start            TEXT    NOT NULL,               -- "YYYY-MM-DD" Monday / 1st
    period_end              TEXT    NOT NULL,               -- "YYYY-MM-DD" Sunday / last day
    forecasted_at           TEXT    NOT NULL,               -- ISO 8601 timestamp

    -- Forecasted values
    forecast_total_hours    REAL    NOT NULL,
    forecast_total_cycles   INTEGER NOT NULL,
    forecast_avg_score      INTEGER NOT NULL CHECK (forecast_avg_score BETWEEN 0 AND 100),
    forecast_productive_days INTEGER,                       -- NULL for weekly records

    -- Actual values (filled at period end)
    actual_total_hours      REAL,
    actual_total_cycles     INTEGER,
    actual_avg_score        INTEGER CHECK (actual_avg_score BETWEEN 0 AND 100),
    actual_productive_days  INTEGER,

    -- Computed accuracy (filled at period end)
    accuracy                REAL CHECK (accuracy BETWEEN 0 AND 100),

    created_at              TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),

    UNIQUE (period, period_start)   -- one forecast per period-start combination
);
```

**Notes:**
- `UNIQUE (period, period_start)` prevents duplicate forecasts for the same week/month
- Actuals are updated via `UPDATE forecast_records SET actual_* = ?, accuracy = ? WHERE period = ? AND period_start = ?`
- Accuracy formula: `100 - avg(abs(forecast_x - actual_x) / actual_x * 100)` across the three numeric dimensions

---

### 3.4 `user_settings`

Single-row table. Always has exactly one row (seeded on first launch). Updated via full REPLACE.

```sql
CREATE TABLE user_settings (
    id                          INTEGER NOT NULL PRIMARY KEY DEFAULT 1,
    work_duration               INTEGER NOT NULL DEFAULT 1500,  -- 25 minutes
    short_break_duration        INTEGER NOT NULL DEFAULT 300,   -- 5 minutes
    long_break_duration         INTEGER NOT NULL DEFAULT 1200,  -- 20 minutes
    cycles_before_long_break    INTEGER NOT NULL DEFAULT 4,
    daily_cycle_target          INTEGER NOT NULL DEFAULT 8,
    weekly_hour_goal            REAL,                           -- NULL = no goal
    updated_at                  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),

    CHECK (id = 1),                                             -- enforce single row
    CHECK (work_duration BETWEEN 60 AND 7200),                  -- 1 min – 2 hours
    CHECK (short_break_duration BETWEEN 60 AND 3600),
    CHECK (long_break_duration BETWEEN 60 AND 7200),
    CHECK (cycles_before_long_break BETWEEN 1 AND 20),
    CHECK (daily_cycle_target BETWEEN 1 AND 50),
    CHECK (weekly_hour_goal IS NULL OR weekly_hour_goal > 0)
);

-- Seed the single row
INSERT OR IGNORE INTO user_settings (id) VALUES (1);
```

**Read:**
```sql
SELECT * FROM user_settings WHERE id = 1;
```

**Write:**
```sql
UPDATE user_settings SET
    work_duration               = ?,
    short_break_duration        = ?,
    long_break_duration         = ?,
    cycles_before_long_break    = ?,
    daily_cycle_target          = ?,
    weekly_hour_goal            = ?,
    updated_at                  = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
WHERE id = 1;
```

---

## 4. Indexes

```sql
-- Primary lookup: all work sessions for a given date (used on app startup + score calc)
CREATE INDEX idx_sessions_date
    ON sessions (date)
    WHERE session_type = 'work';

-- Range queries: sessions over a date range (used for forecast + history)
CREATE INDEX idx_sessions_date_type
    ON sessions (date, session_type);

-- Score history range (used for chart + weekly/monthly avg)
CREATE INDEX idx_scores_date
    ON daily_focus_scores (date);

-- Forecast lookup by period
CREATE INDEX idx_forecasts_period_start
    ON forecast_records (period, period_start);
```

---

## 5. Constraints & Invariants

| Invariant | Enforced By |
|-----------|-------------|
| `completed`, `skipped`, `early_stop` are mutually exclusive | Application logic (frontend use-case) |
| A work session with `ended_at IS NULL` means in-progress | Startup crash recovery logic in Rust |
| `daily_focus_scores.date` has at most one row per day | `PRIMARY KEY` on `date` |
| `forecast_records` has at most one forecast per (period, period_start) | `UNIQUE` constraint |
| `user_settings` always has exactly one row | `CHECK (id = 1)` + seed INSERT |
| `active_time <= actual_duration` | Application logic |
| Scores only generated for days with work sessions | Application logic (no insert if no work sessions) |

---

## 6. Query Patterns

### Today's Work Sessions (Score Calculation)
```sql
SELECT *
FROM sessions
WHERE date = :today
  AND session_type = 'work'
ORDER BY started_at ASC;
```

### Last 30 Days of Scores (Chart + Forecast Basis)
```sql
SELECT *
FROM daily_focus_scores
WHERE date >= :thirty_days_ago
  AND date <= :today
ORDER BY date ASC;
```

### Current Week Sessions (Weekly Forecast)
```sql
SELECT *
FROM sessions
WHERE date >= :monday
  AND date <= :today
  AND session_type = 'work'
ORDER BY date ASC, started_at ASC;
```

### Weekly Average Score
```sql
SELECT AVG(score) AS weekly_avg
FROM daily_focus_scores
WHERE date >= :monday
  AND date <= :sunday;
```

### Monthly Average Score
```sql
SELECT AVG(score) AS monthly_avg
FROM daily_focus_scores
WHERE date >= :first_of_month
  AND date <= :today;
```

### Best Days (Top 5 by Score)
```sql
SELECT date, score, category
FROM daily_focus_scores
ORDER BY score DESC
LIMIT 5;
```

### Latest Forecast Accuracy
```sql
SELECT accuracy, period, period_start, period_end
FROM forecast_records
WHERE accuracy IS NOT NULL
ORDER BY period_end DESC
LIMIT 1;
```

### Incomplete Forecasts (Actuals Pending)
```sql
SELECT *
FROM forecast_records
WHERE actual_total_hours IS NULL
  AND period_end < :today;
```
> This query runs on startup to trigger actuals-filling for any periods that ended while the app was closed.

---

## 7. Migration Strategy

### Versioning
Migrations use SQLx's built-in migration runner. Each `.sql` file in `migrations/` is applied exactly once. The runner maintains a `_sqlx_migrations` table tracking what's been applied.

### Naming Convention
```
001_initial_schema.sql
002_forecast_records.sql
003_<description>.sql
```

### Forward-Only
- Migrations are forward-only. No down migrations.
- Breaking changes require a new migration (e.g., `ALTER TABLE ADD COLUMN` or a table rename via new-table + copy + drop).

### Migration 001 — Initial Schema
```sql
-- migrations/001_initial_schema.sql

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE sessions ( ... );   -- as defined above
CREATE TABLE daily_focus_scores ( ... );
CREATE TABLE user_settings ( ... );
INSERT OR IGNORE INTO user_settings (id) VALUES (1);

CREATE INDEX idx_sessions_date ON sessions (date) WHERE session_type = 'work';
CREATE INDEX idx_sessions_date_type ON sessions (date, session_type);
CREATE INDEX idx_scores_date ON daily_focus_scores (date);
```

### Migration 002 — Forecast Records
```sql
-- migrations/002_forecast_records.sql

CREATE TABLE forecast_records ( ... );  -- as defined above
CREATE INDEX idx_forecasts_period_start ON forecast_records (period, period_start);
```

### Adding Columns Safely
For future migrations that add nullable columns to existing tables:
```sql
-- Safe: adds nullable column, no data loss
ALTER TABLE sessions ADD COLUMN task_label TEXT;
```

For non-nullable columns with defaults:
```sql
-- Safe: SQLite will backfill DEFAULT for existing rows
ALTER TABLE sessions ADD COLUMN version INTEGER NOT NULL DEFAULT 1;
```

---

*Database version aligned with PRD v1.0 and Architecture v1.0*
