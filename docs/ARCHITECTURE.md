# Architecture Document
# Focus OS — Application Architecture

**Version:** 1.2  
**Date:** 2026-06-28  
**Stack:** Tauri 2 · Vue 3 · TypeScript · Pinia · SQLite  
**Target platform:** Windows 10/11 — Microsoft Store (MSIX)

## Implementation Status

| Area | Status | Notes |
|------|--------|-------|
| FSD directory structure | ✅ Created | 58 source files |
| Entity types (TypeScript) | ✅ Complete | session, daily-score, forecast, settings |
| Pinia stores (6) | ✅ Scaffolded | State + getters + action signatures |
| IPC layer (`shared/api/`) | ✅ Typed stubs | Falls back gracefully without Tauri |
| Feature use-cases | ✅ Scaffolded | Business logic marked TODO |
| Widgets & Pages | ✅ Scaffolded | Render correctly, read from stores |
| Tailwind + Design tokens | ✅ Complete | Full token set from DESIGN_SYSTEM |
| Rust commands | ⏳ Stub | Return empty data — SQLite not wired |
| SQLite integration | ⏳ Pending | Needs sqlx + connection pool |
| Tauri notifications | ⏳ Pending | Command stub exists |
| App icon | ⏳ Pending | Required for Tauri bundle |
| Rust / Cargo installed | ✅ Required | Install via `winget install Rustlang.Rustup` |
| Windows Store config | ⏳ Pending | MSIX bundle + Partner Center account |

> **Frontend-only dev:** `npm run dev` → `http://localhost:1420`  
> **Full Tauri dev:** Requires `rustup` — `winget install Rustlang.Rustup` then restart terminal  
> **Production build:** `npm run tauri build` → generates `.msi` and `.exe`; add `--bundles msix` for Store submission

---

## Table of Contents

1. [Technology Stack](#1-technology-stack)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Project Structure — Feature Sliced Design](#3-project-structure--feature-sliced-design)
4. [Layer Descriptions](#4-layer-descriptions)
5. [Tauri Architecture](#5-tauri-architecture)
6. [IPC Contract](#6-ipc-contract)
7. [Domain Entities](#7-domain-entities)
8. [Module Dependency Rules](#8-module-dependency-rules)
9. [Data Flow Diagrams](#9-data-flow-diagrams)

---

## 1. Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Desktop shell | **Tauri 2** (Rust) | Lightweight native binary, OS notifications, file system access, no Chromium bundled |
| Frontend framework | **Vue 3** (Composition API) | Reactive UI, excellent TypeScript support, pairs naturally with Pinia |
| State management | **Pinia** | Official Vue store, modular, devtools support, TypeScript-first |
| Language (FE) | **TypeScript** | Type safety across IPC boundary and domain models |
| Language (BE) | **Rust** | Tauri backend — handles SQLite, system calls, timer persistence |
| Database | **SQLite** via `tauri-plugin-sql` | Local-first, single file, zero-config, full SQL |
| Styling | **TailwindCSS** | Utility-first, design token consistency across screens |
| Charts | **Chart.js** via `vue-chartjs` | Lightweight, no external deps, works offline |
| Build tool | **Vite** | Fast HMR, native ESM, Tauri integration |

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FOCUS OS DESKTOP                         │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                   Vue 3 Frontend (WebView)                │  │
│  │                                                           │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐  │  │
│  │  │  Pages   │  │ Widgets  │  │ Features │  │Entities │  │  │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘  │  │
│  │       └─────────────┴──────────────┴──────────────┘       │  │
│  │                        Pinia Stores                        │  │
│  │                     (shared/store layer)                   │  │
│  └───────────────────────────┬───────────────────────────────┘  │
│                              │ IPC (invoke / emit)               │
│  ┌───────────────────────────▼───────────────────────────────┐  │
│  │                   Tauri Core (Rust)                       │  │
│  │                                                           │  │
│  │  ┌────────────┐  ┌────────────┐  ┌───────────────────┐   │  │
│  │  │  Commands  │  │   Events   │  │  Scheduled Tasks  │   │  │
│  │  └─────┬──────┘  └─────┬──────┘  └────────┬──────────┘   │  │
│  │        └───────────────┴───────────────────┘              │  │
│  │                    SQLite (single file)                    │  │
│  │                  ~/Library/focus-os/data.db               │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              OS Layer (via Tauri)                        │   │
│  │    Desktop notifications · File system · System tray    │   │
│  │    Data dir: %APPDATA%\focus-os\  (Windows)             │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Responsibility Split

| Concern | Frontend (Vue/TS) | Backend (Rust/Tauri) |
|---------|-------------------|---------------------|
| UI rendering | ✓ | |
| Reactive state | ✓ (Pinia) | |
| Focus Score formula | ✓ (pure TS functions) | |
| Forecast algorithm | ✓ (pure TS functions) | |
| Smart Insights rules | ✓ (pure TS functions) | |
| SQLite reads/writes | via IPC → | ✓ |
| Timer tick | ✓ (setInterval) | ✓ (backup tick + persist) |
| Desktop notifications | via IPC → | ✓ |
| System tray | | ✓ |
| File paths / data dir | via IPC → | ✓ |

> **Design decision:** Business logic (score formula, forecast, insights) lives in the frontend as pure TypeScript functions. The Rust backend is a thin data persistence and OS-access layer. This keeps business logic testable without Tauri, and keeps the Rust code simple.

---

## 3. Project Structure — Feature Sliced Design

Feature Sliced Design (FSD) organizes code by **business domain** and **UI level**, not by file type. Each layer may only import from layers below it.

```
quickly-timer/
├── src-tauri/                        # Rust / Tauri backend
│   ├── src/
│   │   ├── main.rs                   # Tauri app entry
│   │   ├── commands/
│   │   │   ├── mod.rs
│   │   │   ├── sessions.rs           # CRUD for PomodoroSession
│   │   │   ├── scores.rs             # CRUD for DailyFocusScore
│   │   │   ├── forecasts.rs          # CRUD for ForecastRecord
│   │   │   ├── settings.rs           # Read/write UserSettings
│   │   │   └── system.rs             # Notifications, tray, data dir
│   │   ├── db/
│   │   │   ├── mod.rs
│   │   │   ├── connection.rs         # SQLite pool init + migrations
│   │   │   └── migrations/
│   │   │       ├── 001_initial.sql
│   │   │       └── 002_forecast.sql
│   │   └── models/                   # Rust structs mirroring DB schema
│   │       ├── session.rs
│   │       ├── daily_score.rs
│   │       ├── forecast.rs
│   │       └── settings.rs
│   ├── Cargo.toml
│   └── tauri.conf.json
│
├── src/                              # Vue 3 frontend (FSD layers)
│   │
│   ├── app/                          # [Layer 1] App bootstrap
│   │   ├── main.ts                   # createApp + plugins
│   │   ├── App.vue                   # Root component
│   │   ├── router/
│   │   │   └── index.ts              # Vue Router routes
│   │   ├── store/
│   │   │   └── index.ts              # Pinia instance + store registration
│   │   └── styles/
│   │       ├── globals.css           # Tailwind directives, CSS vars
│   │       └── tokens.css            # Color tokens per score category
│   │
│   ├── pages/                        # [Layer 2] Route-level pages
│   │   ├── HomePage/
│   │   │   ├── index.vue             # Main timer + focus score screen
│   │   │   └── HomePage.vue
│   │   ├── AnalyticsPage/
│   │   │   ├── index.vue
│   │   │   └── AnalyticsPage.vue     # Forecast + history + insights
│   │   └── SettingsPage/
│   │       ├── index.vue
│   │       └── SettingsPage.vue
│   │
│   ├── widgets/                      # [Layer 3] Composite UI blocks
│   │   ├── TimerWidget/
│   │   │   ├── TimerWidget.vue       # Timer + controls (start/pause/stop/skip)
│   │   │   └── CycleProgress.vue     # "Cycle 3 of 8" indicator
│   │   ├── FocusScoreWidget/
│   │   │   ├── FocusScoreWidget.vue  # Score + category + delta
│   │   │   └── ScoreBadge.vue        # Color-coded category badge
│   │   ├── InsightsWidget/
│   │   │   └── InsightsWidget.vue    # Smart insights list
│   │   ├── ForecastWidget/
│   │   │   ├── WeeklyForecast.vue
│   │   │   └── MonthlyForecast.vue
│   │   ├── HistoryWidget/
│   │   │   ├── ScoreChart.vue        # 30-day line chart
│   │   │   └── BestDaysTable.vue
│   │   └── ForecastAccuracyWidget/
│   │       └── ForecastAccuracy.vue
│   │
│   ├── features/                     # [Layer 4] User interactions / use cases
│   │   ├── timer-control/
│   │   │   ├── StartCycle.ts         # Use case: start a new cycle
│   │   │   ├── PauseCycle.ts         # Use case: pause active cycle
│   │   │   ├── ResumeCycle.ts
│   │   │   ├── StopCycle.ts          # Use case: stop early
│   │   │   └── SkipCycle.ts
│   │   ├── score-calculation/
│   │   │   ├── calculateDailyScore.ts   # Pure function: score formula
│   │   │   ├── scoreFactors.ts          # Factor extraction helpers
│   │   │   └── scoreCategories.ts       # 0-30/31-50/.../86-100 mapping
│   │   ├── forecast-engine/
│   │   │   ├── weeklyForecast.ts        # Pure function: weekly projection
│   │   │   ├── monthlyForecast.ts       # Pure function: monthly projection
│   │   │   ├── movingAverage.ts         # Weighted MA utility
│   │   │   └── forecastAccuracy.ts      # Accuracy calculation
│   │   └── smart-insights/
│   │       ├── insightRules.ts          # Rule definitions
│   │       └── generateInsights.ts      # Pure function: evaluate rules → strings
│   │
│   ├── entities/                     # [Layer 5] Domain models & types
│   │   ├── session/
│   │   │   ├── types.ts              # PomodoroSession interface
│   │   │   └── sessionHelpers.ts     # Duration, active time helpers
│   │   ├── daily-score/
│   │   │   ├── types.ts              # DailyFocusScore interface
│   │   │   └── categoryHelpers.ts    # Score → category mapping
│   │   ├── forecast/
│   │   │   ├── types.ts              # ForecastRecord interface
│   │   │   └── forecastHelpers.ts
│   │   └── settings/
│   │       └── types.ts              # UserSettings interface + defaults
│   │
│   └── shared/                       # [Layer 6] Reusable, domain-free
│       ├── api/
│       │   ├── ipc.ts                # Typed wrappers around Tauri invoke()
│       │   └── commands.ts           # All command name constants
│       ├── stores/                   # Pinia store definitions
│       │   ├── timerStore.ts
│       │   ├── sessionStore.ts
│       │   ├── focusScoreStore.ts
│       │   ├── forecastStore.ts
│       │   ├── insightsStore.ts
│       │   └── settingsStore.ts
│       ├── lib/
│       │   ├── dates.ts              # Date formatting / week/month helpers
│       │   ├── math.ts               # Clamp, round, percentage helpers
│       │   └── uuid.ts               # ID generation
│       └── ui/
│           ├── BaseButton.vue
│           ├── BaseCard.vue
│           └── BaseChart.vue         # Chart.js wrapper
│
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md               # This file
│   ├── DATABASE.md
│   └── STATE_MANAGEMENT.md
│
├── tests/
│   ├── unit/
│   │   ├── score-calculation/
│   │   └── forecast-engine/
│   └── e2e/
│
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## 4. Layer Descriptions

### app/ — Application Bootstrap
- Creates the Vue app instance, registers Pinia and Router
- Loads initial data from SQLite on startup (settings, today's sessions, today's score)
- Sets up global error handling

### pages/ — Route Pages
- One component per route: `HomePage`, `AnalyticsPage`, `SettingsPage`
- Pages compose widgets; they contain no business logic themselves
- Pages read from Pinia stores; they do not call IPC directly

### widgets/ — Composite UI Blocks
- Self-contained UI sections that combine multiple entities
- Read from Pinia stores via `useXxxStore()`
- May dispatch feature actions but do not contain algorithm logic

### features/ — Use Cases & Algorithms
- **Timer control:** pure use-case functions that coordinate store mutations and IPC calls
- **Score calculation:** pure TypeScript functions with no side effects — input sessions, output score
- **Forecast engine:** pure TypeScript functions — input historical scores/sessions, output forecast
- **Smart insights:** pure rule-based functions — input context object, output string array

### entities/ — Domain Types
- TypeScript interfaces for all domain objects
- Lightweight helper functions that operate on a single entity
- No Pinia, no IPC, no Vue dependencies

### shared/ — Cross-Cutting Infrastructure
- `api/ipc.ts`: all Tauri `invoke()` calls, typed with generics
- `stores/`: all Pinia store definitions (imported by widgets and pages)
- `lib/`: date math, numeric helpers, UUID
- `ui/`: base components with no business semantics

---

## 5. Tauri Architecture

### Backend Modules (Rust)

```
src-tauri/src/
├── commands/sessions.rs     — insert_session, get_sessions_by_date, get_sessions_range
├── commands/scores.rs       — upsert_daily_score, get_score_by_date, get_scores_range
├── commands/forecasts.rs    — save_forecast, get_forecasts, update_forecast_actual
├── commands/settings.rs     — get_settings, save_settings
└── commands/system.rs       — send_notification, get_data_dir, show_tray_icon
```

### Startup Sequence

```
1. Tauri app starts
2. db::connection::init() — open (or create) SQLite file, run pending migrations
3. Register all Tauri commands
4. Open WebView, load Vue app
5. Vue app/main.ts bootstraps Pinia
6. settingsStore.load() → invoke('get_settings')
7. sessionStore.loadToday() → invoke('get_sessions_by_date', today)
8. focusScoreStore.loadToday() → invoke('get_score_by_date', today)
9. forecastStore.refresh() → invoke('get_scores_range', last30days)
10. App ready
```

### System Tray
- Tray icon shows current cycle state (idle / running / break)
- Click tray → bring window to focus
- Managed entirely in Rust; no IPC needed for tray state

---

## 6. IPC Contract

All frontend→backend communication uses Tauri's `invoke()`. All command names are string constants defined in `shared/api/commands.ts`.

### Sessions

| Command | Direction | Input | Output |
|---------|-----------|-------|--------|
| `insert_session` | FE → BE | `PomodoroSession` | `void` |
| `get_sessions_by_date` | FE → BE | `{ date: string }` | `PomodoroSession[]` |
| `get_sessions_range` | FE → BE | `{ from: string, to: string }` | `PomodoroSession[]` |

### Focus Scores

| Command | Direction | Input | Output |
|---------|-----------|-------|--------|
| `upsert_daily_score` | FE → BE | `DailyFocusScore` | `void` |
| `get_score_by_date` | FE → BE | `{ date: string }` | `DailyFocusScore \| null` |
| `get_scores_range` | FE → BE | `{ from: string, to: string }` | `DailyFocusScore[]` |

### Forecasts

| Command | Direction | Input | Output |
|---------|-----------|-------|--------|
| `save_forecast` | FE → BE | `ForecastRecord` | `void` |
| `get_forecasts` | FE → BE | `{ period: 'week' \| 'month' }` | `ForecastRecord[]` |
| `update_forecast_actual` | FE → BE | `{ id: string, actual: ActualData }` | `void` |

### Settings

| Command | Direction | Input | Output |
|---------|-----------|-------|--------|
| `get_settings` | FE → BE | `void` | `UserSettings` |
| `save_settings` | FE → BE | `UserSettings` | `void` |

### System

| Command | Direction | Input | Output |
|---------|-----------|-------|--------|
| `send_notification` | FE → BE | `{ title: string, body: string }` | `void` |
| `get_data_dir` | FE → BE | `void` | `string` (path) |

### Backend → Frontend Events

| Event | Payload | When |
|-------|---------|------|
| `cycle-tick` | `{ remaining: number }` | Every second (backup tick from Rust, unused if FE ticker is alive) |
| `notification-clicked` | `void` | User clicks desktop notification |

> **Note:** The primary timer tick runs in the frontend (`setInterval`). The Rust tick event is a fallback for when the WebView is minimized or the OS throttles JS timers.

---

## 7. Domain Entities

### PomodoroSession
The atomic unit of tracked work. Created when a cycle starts, completed (or marked partial) when it ends.

```typescript
interface PomodoroSession {
  id: string                                        // UUID v4
  date: string                                      // "YYYY-MM-DD"
  startedAt: string                                 // ISO 8601
  endedAt: string | null                            // null while in progress
  plannedDuration: number                           // seconds
  actualDuration: number                            // seconds (updated on end)
  activeTime: number                                // seconds (planned - paused)
  completed: boolean                                // ran to natural end
  skipped: boolean                                  // user skipped
  earlyStop: boolean                                // user stopped before end
  interruptions: number                             // count of pause events
  sessionType: 'work' | 'short_break' | 'long_break'
}
```

**Lifecycle:**
```
created (startedAt set) → [paused ↔ resumed]* → completed | earlyStop | skipped
                                                      ↓
                                              endedAt set, persisted
```

---

### DailyFocusScore
Calculated once per day (and recalculated during the day as sessions complete). Persisted for historical queries.

```typescript
interface DailyFocusScore {
  date: string                    // "YYYY-MM-DD"
  score: number                   // 0–100
  category: ScoreCategory         // see enum below
  factors: ScoreFactors
}

type ScoreCategory =
  | 'very_distracted'   // 0–30
  | 'low_focus'         // 31–50
  | 'good'              // 51–70
  | 'highly_focused'    // 71–85
  | 'deep_work'         // 86–100

interface ScoreFactors {
  completedCycles: number
  totalCycles: number
  activeTimeRatio: number           // 0–1
  interruptions: number
  earlyStops: number
  skippedCycles: number
  longestContinuousMinutes: number
  plannedCycleCompletion: number    // 0–1
}
```

---

### ForecastRecord
Stores a forecast made at the start of a period, and the actuals filled in once the period ends.

```typescript
interface ForecastRecord {
  id: string
  period: 'week' | 'month'
  periodStart: string               // "YYYY-MM-DD" Monday or 1st
  periodEnd: string                 // "YYYY-MM-DD" Sunday or last day
  forecastedAt: string              // ISO 8601 timestamp
  forecast: ForecastValues
  actual: ForecastValues | null     // null until period ends
  accuracy: number | null           // 0–100, null until period ends
}

interface ForecastValues {
  totalHours: number
  totalCycles: number
  avgFocusScore: number
  productiveDays: number | null     // null for weekly
}
```

---

### UserSettings
Flat settings object. Stored as a single JSON blob in the DB.

```typescript
interface UserSettings {
  workDuration: number              // seconds (default 1500 = 25 min)
  shortBreakDuration: number        // seconds (default 300 = 5 min)
  longBreakDuration: number         // seconds (default 1200 = 20 min)
  cyclesBeforeLongBreak: number     // default 4
  dailyCycleTarget: number          // default 8
  weeklyHourGoal: number | null     // null = no goal set
}
```

---

### ActiveCycle (ephemeral — Pinia only, not persisted)
Live state of the running timer. Never saved to SQLite directly; only the completed `PomodoroSession` is saved.

```typescript
interface ActiveCycle {
  sessionId: string                 // matches PomodoroSession.id in progress
  sessionType: 'work' | 'short_break' | 'long_break'
  state: 'idle' | 'running' | 'paused'
  startedAt: number                 // Date.now() at start
  pausedAt: number | null           // Date.now() when paused
  totalPausedMs: number             // accumulated pause duration
  interruptions: number             // incremented on each pause
  plannedDurationSec: number
  remainingSec: number              // countdown value shown in UI
  cycleNumber: number               // position in today's sequence (1-based)
}
```

---

## 8. Module Dependency Rules

FSD enforces strict unidirectional dependencies:

```
app → pages → widgets → features → entities → shared
 ↓      ↓        ↓          ↓          ↓
(each layer may only import from layers listed to its right)
```

**Allowed imports:**
- `pages` can import from `widgets`, `features`, `entities`, `shared`
- `widgets` can import from `features`, `entities`, `shared`
- `features` can import from `entities`, `shared`
- `entities` can import from `shared` only
- `shared` has no internal cross-imports (each module is self-contained)

**Forbidden:**
- `entities` importing from `features` or above
- `shared` importing from any business layer
- Cross-feature imports (e.g., `forecast-engine` importing from `timer-control`)
- Direct SQLite calls from anything other than `shared/api/ipc.ts`

---

## 9. Data Flow Diagrams

### Flow 1: User Completes a Work Cycle

```
User clicks "Stop" (cycle complete)
        │
        ▼
TimerWidget.vue — dispatches StopCycle use-case
        │
        ▼
features/timer-control/StopCycle.ts
  1. timerStore.stopCycle()         — updates ActiveCycle state to idle
  2. build PomodoroSession object    — from ActiveCycle data
  3. ipc.insertSession(session)     — persist to SQLite via Tauri
  4. sessionStore.addSession(session)
  5. calculateDailyScore(allTodaySessions)  — pure function
  6. ipc.upsertDailyScore(score)    — persist score
  7. focusScoreStore.setToday(score)
  8. generateInsights(context)      — pure function
  9. insightsStore.setInsights(insights)
 10. forecastStore.refresh()        — recalculate forecast
        │
        ▼
Pinia stores updated → Vue reactivity → UI re-renders
```

---

### Flow 2: App Startup

```
Tauri launches WebView
        │
        ▼
app/main.ts: createApp → use(pinia) → use(router)
        │
        ▼
App.vue onMounted():
  ├── settingsStore.load()          → invoke('get_settings')
  ├── sessionStore.loadToday()      → invoke('get_sessions_by_date')
  ├── focusScoreStore.loadToday()   → invoke('get_score_by_date')
  ├── focusScoreStore.loadHistory() → invoke('get_scores_range', 30 days)
  └── forecastStore.refresh()       — compute from loaded history
        │
        ▼
Router renders HomePage
TimerWidget reads timerStore.activeCycle (idle state)
FocusScoreWidget reads focusScoreStore.today
InsightsWidget reads insightsStore.insights
```

---

### Flow 3: Focus Score Calculation

```
Input: PomodoroSession[] (today's sessions, work type only)
        │
        ▼
scoreFactors.ts: extractFactors(sessions, settings)
  → completedCycles, activeTimeRatio, interruptions,
     earlyStops, skipped, longestContinuous, plannedCompletion
        │
        ▼
calculateDailyScore.ts: computeScore(factors)
  positive = weighted sum of positive factors (normalized 0–100)
  negative = weighted sum of negative factors (penalty points)
  score = clamp(positive - negative, 0, 100)
        │
        ▼
scoreCategories.ts: getCategory(score)
  → ScoreCategory string
        │
        ▼
Output: DailyFocusScore { date, score, category, factors }
```

---

---

## 10. Windows Store Packaging

### 10.1 Why Tauri + MSIX

Tauri 2 supports MSIX packaging out of the box. MSIX is the format required for Microsoft Store submission. Key advantages over Electron for Store publishing:
- Uses the system **WebView2** (bundled with Windows 11; auto-bootstrapped on Windows 10) — no Chromium in the package
- Final MSIX package size: ~5–15 MB vs 150+ MB for Electron
- Tauri's bundler handles resource declaration, version manifests, and app identity automatically

### 10.2 Build Targets

| Command | Output | Purpose |
|---------|--------|---------|
| `npm run tauri build` | `.msi` + `.exe` (NSIS) | Direct download / sideload |
| `npm run tauri build -- --bundles msix` | `.msix` | Microsoft Store submission |

### 10.3 Required Configuration (`tauri.conf.json`)

```jsonc
{
  "productName": "Focus OS",
  "version": "1.0.0",
  "bundle": {
    "identifier": "com.focusos.app",    // must match Partner Center app identity
    "publisher": "CN=YourName",          // must match signing certificate subject
    "icon": ["icons/icon.ico", "icons/icon.png"],
    "windows": {
      "webviewInstallMode": {
        "type": "downloadBootstrapper"   // silently installs WebView2 if missing (Win 10)
      }
    }
  }
}
```

### 10.4 Data Directory

SQLite file is stored using Tauri's `app_data_dir()`, which resolves per OS:

| OS | Resolved path |
|----|--------------|
| Windows | `%APPDATA%\focus-os\data.db` |
| macOS | `~/Library/Application Support/focus-os/data.db` |
| Linux | `~/.local/share/focus-os/data.db` |

**Never hardcode paths.** Always use `tauri::api::path::app_data_dir(&config)` in Rust.

### 10.5 Required Store Assets

| Asset | Size | Notes |
|-------|------|-------|
| App icon (Store tile) | 300×300 | PNG, no alpha on background |
| Small tile | 44×44 | PNG |
| Medium tile | 150×150 | PNG |
| Wide tile | 310×150 | PNG |
| Store icon | 1240×600 | Feature banner (optional but recommended) |
| Screenshots | 1366×768 min | At least 1 required |
| Privacy policy URL | — | Required even for offline apps |

Generate base icon set: `npx tauri icon src/assets/icon.png`

### 10.6 Microsoft Partner Center Steps

1. Register at [partner.microsoft.com](https://partner.microsoft.com) ($19 one-time fee for individuals)
2. Create a new app reservation — this gives you the **Package Identity Name** and **Publisher**
3. Update `tauri.conf.json` with exact identity strings from Partner Center
4. Build MSIX: `npm run tauri build -- --bundles msix`
5. Upload `.msix` from `src-tauri/target/release/bundle/msi/`
6. Microsoft signs the package during certification — no self-signing needed for Store
7. Fill in Store listing: description, screenshots, privacy policy URL, age rating
8. Submit for certification (typically 1–3 business days)

### 10.7 Privacy Policy

The Store requires a privacy policy URL even for fully offline apps. Minimum content:
- App collects no data
- All data stays on the user's device
- No telemetry, no network access

Host a one-page document on GitHub Pages or any static host.

---

*Architecture version aligned with PRD v1.1*  
*Updated: 2026-06-28 — added Windows Store packaging section, corrected data paths*
