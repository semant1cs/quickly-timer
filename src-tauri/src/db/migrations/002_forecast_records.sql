CREATE TABLE IF NOT EXISTS forecast_records (
    id                      TEXT    NOT NULL PRIMARY KEY,
    period                  TEXT    NOT NULL CHECK (period IN ('week', 'month')),
    period_start            TEXT    NOT NULL,
    period_end              TEXT    NOT NULL,
    forecasted_at           TEXT    NOT NULL,
    forecast_total_hours    REAL    NOT NULL,
    forecast_total_cycles   INTEGER NOT NULL,
    forecast_avg_score      INTEGER NOT NULL CHECK (forecast_avg_score BETWEEN 0 AND 100),
    forecast_productive_days INTEGER,
    actual_total_hours      REAL,
    actual_total_cycles     INTEGER,
    actual_avg_score        INTEGER CHECK (actual_avg_score BETWEEN 0 AND 100),
    actual_productive_days  INTEGER,
    accuracy                REAL CHECK (accuracy BETWEEN 0 AND 100),
    created_at              TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    UNIQUE (period, period_start)
);

CREATE INDEX IF NOT EXISTS idx_forecasts_period_start ON forecast_records (period, period_start);
