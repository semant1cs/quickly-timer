CREATE TABLE IF NOT EXISTS sessions (
    id                  TEXT        NOT NULL PRIMARY KEY,
    date                TEXT        NOT NULL,
    started_at          TEXT        NOT NULL,
    ended_at            TEXT,
    planned_duration    INTEGER     NOT NULL,
    actual_duration     INTEGER     NOT NULL DEFAULT 0,
    active_time         INTEGER     NOT NULL DEFAULT 0,
    completed           INTEGER     NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
    skipped             INTEGER     NOT NULL DEFAULT 0 CHECK (skipped IN (0, 1)),
    early_stop          INTEGER     NOT NULL DEFAULT 0 CHECK (early_stop IN (0, 1)),
    interruptions       INTEGER     NOT NULL DEFAULT 0 CHECK (interruptions >= 0),
    session_type        TEXT        NOT NULL CHECK (session_type IN ('work', 'short_break', 'long_break')),
    created_at          TEXT        NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS daily_focus_scores (
    date                        TEXT    NOT NULL PRIMARY KEY,
    score                       INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    category                    TEXT    NOT NULL CHECK (category IN ('very_distracted','low_focus','good','highly_focused','deep_work')),
    completed_cycles            INTEGER NOT NULL DEFAULT 0,
    total_cycles                INTEGER NOT NULL DEFAULT 0,
    active_time_ratio           REAL    NOT NULL DEFAULT 0 CHECK (active_time_ratio BETWEEN 0 AND 1),
    interruptions               INTEGER NOT NULL DEFAULT 0,
    early_stops                 INTEGER NOT NULL DEFAULT 0,
    skipped_cycles              INTEGER NOT NULL DEFAULT 0,
    longest_continuous_minutes  INTEGER NOT NULL DEFAULT 0,
    planned_cycle_completion    REAL    NOT NULL DEFAULT 0 CHECK (planned_cycle_completion BETWEEN 0 AND 1),
    updated_at                  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS user_settings (
    id                          INTEGER NOT NULL PRIMARY KEY DEFAULT 1,
    work_duration               INTEGER NOT NULL DEFAULT 1500,
    short_break_duration        INTEGER NOT NULL DEFAULT 300,
    long_break_duration         INTEGER NOT NULL DEFAULT 1200,
    cycles_before_long_break    INTEGER NOT NULL DEFAULT 4,
    daily_cycle_target          INTEGER NOT NULL DEFAULT 8,
    weekly_hour_goal            REAL,
    updated_at                  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    CHECK (id = 1),
    CHECK (work_duration BETWEEN 60 AND 7200),
    CHECK (short_break_duration BETWEEN 60 AND 3600),
    CHECK (long_break_duration BETWEEN 60 AND 7200),
    CHECK (cycles_before_long_break BETWEEN 1 AND 20),
    CHECK (daily_cycle_target BETWEEN 1 AND 50),
    CHECK (weekly_hour_goal IS NULL OR weekly_hour_goal > 0)
);

INSERT OR IGNORE INTO user_settings (id) VALUES (1);

CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions (date) WHERE session_type = 'work';
CREATE INDEX IF NOT EXISTS idx_sessions_date_type ON sessions (date, session_type);
CREATE INDEX IF NOT EXISTS idx_scores_date ON daily_focus_scores (date);
