# RESULT.md
# Focus OS — Project Status & Roadmap

**Date:** 2026-05-30  
**Session:** Initial design + scaffold

---

## Продукт в одном абзаце

**Focus OS** — локальный desktop-инструмент для практиков глубокой работы. Строится на методике Pomodoro, но идёт дальше: каждый день рассчитывается **Focus Score** (0–100), который оценивает не количество часов, а качество концентрации — учитывает прерывания, досрочные завершения, пропуски циклов и активное время. Поверх исторических данных работает **Forecast Engine** на скользящих средних: приложение прогнозирует, где окажется пользователь к концу недели и месяца. Все вычисления — локально, офлайн, без AI и внешних API.

---

## Что решает продукт

| Проблема | Решение |
|----------|---------|
| Таймеры считают часы, но не качество | Focus Score оценивает реальное поведение |
| Нет ощущения прогресса за неделю/месяц | Forecast + история + тренды |
| Данные уходят в облако | Полностью локальное приложение |
| Отчёты статичны, не дают советов | Smart Insights на правилах |

---

## Стек (подтверждён)

```
Frontend:   Vue 3 (Composition API) · TypeScript 5 · Vite 6
State:      Pinia 2
Routing:    Vue Router 4
Styling:    Tailwind CSS 3 · Shadcn Vue · Radix Vue
Charts:     Chart.js 4 · vue-chartjs 5
Icons:      Lucide Vue Next
Desktop:    Tauri 2 (Rust)
Database:   SQLite via sqlx (Rust)
Arch:       Feature Sliced Design (FSD)
```

---

## Документация создана

| Файл | Содержание | Статус |
|------|-----------|--------|
| `docs/PRD.md` | Product Requirements: аудитория, user stories, MVP, FR/NFR | ✅ Готов |
| `docs/ARCHITECTURE.md` | FSD структура, Tauri/IPC, data flow, entities | ✅ Готов |
| `docs/DATABASE.md` | SQLite схема, 4 таблицы, миграции, query patterns | ✅ Готов |
| `docs/STATE_MANAGEMENT.md` | 6 Pinia stores с полными интерфейсами | ✅ Готов |
| `docs/DESIGN_SYSTEM.md` | Палитра, типографика, spacing, анимации, layout | ✅ Готов |
| `docs/SCREENS.md` | 5 экранов: wireframes, компоненты, данные, действия | ✅ Готов |
| `docs/RESULT.md` | Этот файл — статус и roadmap | ✅ Текущий |

---

## Код создан

### Конфигурация (корень проекта)
```
package.json        — все зависимости, npm scripts
vite.config.ts      — Vite + @/ alias + порт 1420 для Tauri
tsconfig.json       — split-config (app + node)
tailwind.config.ts  — полная палитра из DESIGN_SYSTEM
postcss.config.js   — autoprefixer
eslint.config.js    — ESLint 9 flat config (TS + Vue)
.prettierrc         — с prettier-plugin-tailwindcss
components.json     — shadcn-vue конфиг
index.html          — точка входа (Google Fonts в dev)
```

### Frontend `src/` — 58 файлов по FSD

**`app/`** — bootstrap
```
main.ts             — createApp + Pinia + Router
App.vue             — sidebar с nav + router-view
router/index.ts     — 5 маршрутов (hash history для Tauri)
styles/globals.css  — Tailwind directives + утилиты
styles/tokens.css   — все CSS-переменные из DESIGN_SYSTEM
```

**`pages/`** — 5 экранов
```
FocusPage           — таймер + score + insights
AnalyticsPage       — forecast + chart + best days
HistoryPage         — хронологический лог с поиском
InsightsPage        — правила + goal progress bar
SettingsPage        — stepper fields + auto-save
```

**`widgets/`** — 12 компонентов
```
TimerWidget         — SVG ring + countdown + controls
CycleStatusCard     — cycles done / active time
FocusScoreWidget    — score card с цветом по категории
ScoreBadge          — category chip
InsightsWidget      — список инсайтов
WeeklyForecast      — карточка прогноза
MonthlyForecast     — карточка прогноза
ScoreChart          — 30-дневный line chart
BestDaysTable       — топ-5 дней
DayGroup            — группа сессий по дате
SessionRow          — строка истории (✓/✗/→/╌)
StepperField        — [-] value [+] control
```

**`features/`** — 14 файлов
```
timer-control/      — start, pause, resume, stop, skip (use-cases)
score-calculation/  — calculateDailyScore, extractFactors, scoreCategories
forecast-engine/    — weeklyForecast, monthlyForecast, ewma, accuracy
smart-insights/     — 6 правил (INS-01..06) + generateInsights
```

**`entities/`** — 8 файлов
```
session/            — PomodoroSession, ActiveCycle, helpers
daily-score/        — DailyFocusScore, ScoreCategory, categoryHelpers
forecast/           — ForecastRecord, ForecastValues, forecastHelpers
settings/           — UserSettings, DEFAULT_SETTINGS
```

**`shared/`** — 16 файлов
```
api/commands.ts     — все IPC-команды как константы
api/ipc.ts          — типизированные обёртки invoke()
stores/ (6)         — timerStore, sessionStore, focusScoreStore,
                      forecastStore, insightsStore, settingsStore
lib/dates.ts        — today, weekStart, monthStart, formatDate
lib/math.ts         — clamp, ewma helpers, secondsToHours
lib/uuid.ts         — generateId (crypto.randomUUID)
lib/utils.ts        — cn() для shadcn
ui/BaseButton.vue   — CVA variants (primary/ghost/danger)
ui/BaseCard.vue     — базовая карточка
ui/BaseChart.vue    — Chart.js wrapper (line)
```

### Backend `src-tauri/` — 15 файлов
```
Cargo.toml          — Tauri 2 зависимости
build.rs            — tauri-build
tauri.conf.json     — window 1200x800, devUrl 1420
src/main.rs         — точка входа
src/lib.rs          — все команды зарегистрированы
commands/           — sessions, scores, settings, system (стабы)
models/             — Session, DailyScore, Settings (Serde)
db/connection.rs    — TODO: sqlx pool
db/migrations/      — 001_initial_schema.sql, 002_forecast_records.sql
```

---

## Текущее состояние

```
npm run type-check  → ✅ 0 ошибок
npm run build       → ✅ успешно (2.35s)
npm run dev         → ✅ фронтенд работает (localhost:1420)
npm run tauri dev   → ❌ требует Rust
```

Приложение полностью рендерится в браузере. Все экраны навигируются. Таймер запускается (useState, tick). Данные — пустые (SQLite не подключён). Score и Forecast не считаются (TODO в stopCycle).

---

## Backlog — приоритизированный

### P0 — Без этого приложение не работает

| # | Задача | Файл(ы) |
|---|--------|---------|
| P0-1 | **Установить Rust** (`rustup`) и собрать Tauri | — |
| P0-2 | **Подключить sqlx**: добавить в `Cargo.toml`, создать connection pool | `db/connection.rs` |
| P0-3 | **Реализовать SQL-команды** в Rust: `insert_session`, `get_sessions_*`, `upsert_daily_score`, `get_scores_*`, `get_settings`, `save_settings` | `commands/*.rs` |
| P0-4 | **Инициализация при запуске**: вызвать `load()` для всех stores в `App.vue onMounted` | `App.vue` |
| P0-5 | **Автопереход цикл→перерыв**: когда `remainingSec === 0` вызвать `stopCycle(true)` и запустить break | `TimerWidget.vue` + `stopCycle.ts` |
| P0-6 | **Пересчёт Score после сессии**: вызвать `calculateDailyScore` → `upsertDailyScore` → `setToday` внутри `stopCycle` | `features/timer-control/stopCycle.ts` |

### P1 — MVP полностью работает

| # | Задача | Файл(ы) |
|---|--------|---------|
| P1-1 | **Forecast refresh** после каждой сессии: вызвать `computeWeeklyForecast` + `computeMonthlyForecast` + обновить stores | `stopCycle.ts` + `forecastStore` |
| P1-2 | **Insights refresh** после Score: `generateInsights(ctx)` → `insightsStore.setInsights()` | `stopCycle.ts` |
| P1-3 | **Sidebar mini-score** реагирует на `focusScoreStore.todayScore` | `App.vue` |
| P1-4 | **История сессий**: lazy load в `HistoryPage` при открытии экрана | `HistoryPage/index.vue` |
| P1-5 | **Crash recovery**: при запуске найти сессии с `ended_at IS NULL` и закрыть как `early_stop` | `db/connection.rs` или Rust setup |
| P1-6 | **Tauri notifications**: реализовать `send_notification` через `tauri-plugin-notification` | `commands/system.rs` |
| P1-7 | **Локальные шрифты**: заменить Google Fonts CDN на `@fontsource/inter` + `@fontsource/jetbrains-mono` | `index.html` + `package.json` |
| P1-8 | **App icon**: создать `icons/` и прописать в `tauri.conf.json` | `src-tauri/icons/` |
| P1-9 | **Forecast first save**: при смене недели/месяца сохранять `ForecastRecord` в БД | новый use-case |
| P1-10 | **Forecast actuals**: в конце периода заполнять `actual_*` и считать `accuracy` | новый use-case |

### P2 — Полировка и UX

| # | Задача | Файл(ы) |
|---|--------|---------|
| P2-1 | **Score count-up анимация**: число плавно нарастает при обновлении | `FocusScoreWidget.vue` |
| P2-2 | **Timer ring transition**: `stroke-dashoffset` по `ease-linear` | `TimerWidget.vue` |
| P2-3 | **System tray**: иконка показывает idle/running/break | `src-tauri/src/lib.rs` |
| P2-4 | **macOS titlebar**: настроить `decorations: false` + drag region в `App.vue` | `tauri.conf.json` + CSS |
| P2-5 | **Keyboard shortcuts**: Space = pause/resume, Esc = stop | глобальный `onKeydown` |
| P2-6 | **Calibrate score formula**: подобрать веса на реальных данных | `calculateDailyScore.ts` |
| P2-7 | **Settings валидация**: показывать inline ошибку при некорректном вводе | `StepperField.vue` |
| P2-8 | **AnalyticsPage**: правильное подключение `weeklyAverage` / `monthlyAverage` как computed | `AnalyticsPage/index.vue` |
| P2-9 | **ESLint/Prettier в CI**: `npm run lint && npm run build` в GitHub Actions | `.github/workflows/` |
| P2-10 | **Пустые экраны**: добавить empty states с иллюстрацией для Analytics/History | shared компонент |

### P3 — Future Features (из PRD v1.1 / v2.0)

| # | Задача |
|---|--------|
| P3-1 | Task / Project tagging для сессий |
| P3-2 | Data export (CSV, JSON) |
| P3-3 | Streak system (consecutive productive days) |
| P3-4 | Weekly Review screen |
| P3-5 | Light mode / theme support |
| P3-6 | Onboarding flow (first launch) |
| P3-7 | Day planning mode (scheduled focus blocks) |
| P3-8 | Focus Blocklist integration (OS-level site blocking) |
| P3-9 | Multiple profiles (coding / writing / studying) |

---

## Диалог — ключевые решения сессии

| Решение | Детали |
|---------|--------|
| **Название продукта** | Focus OS (репозиторий `quickly-timer`) |
| **Платформа** | Desktop first: macOS / Windows / Linux |
| **Хранение данных** | SQLite, локально, без облака |
| **Расчёт Score** | Чистые TypeScript-функции на фронтенде — не в Rust |
| **Forecast алгоритм** | EWMA (exponentially weighted moving average) — только статистика |
| **Активное время** | Пауза = неактивное время. Timer stopped = active time. |
| **Timer tick** | `setInterval` на фронте; Tauri event — fallback при throttle |
| **IPC fallback** | `shared/api/ipc.ts` gracefully падает без Tauri (возвращает defaults) |
| **Tailwind v3** | Выбран вместо v4 для совместимости с shadcn-vue |
| **Шрифты (dev)** | Google Fonts CDN — нужно заменить на локальные для prod |
| **sqlx vs tauri-plugin-sql** | Выбран sqlx для полного контроля над запросами |
| **FSD импорты** | Stores не импортируют друг друга — координация через use-case функции |

---

## Быстрый старт

```bash
# Установить зависимости (уже сделано)
npm install

# Запустить фронтенд (без Rust)
npm run dev

# Проверить типы
npm run type-check

# Собрать фронтенд
npm run build

# Установить Rust (для Tauri)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Запустить полное Tauri приложение
npm run tauri dev
```

---

## Карта файлов

```
quickly-timer/
├── docs/
│   ├── PRD.md              ← требования продукта
│   ├── ARCHITECTURE.md     ← FSD + Tauri + IPC
│   ├── DATABASE.md         ← SQLite схема
│   ├── STATE_MANAGEMENT.md ← Pinia stores
│   ├── DESIGN_SYSTEM.md    ← токены, типографика, анимации
│   ├── SCREENS.md          ← 5 экранов с wireframes
│   └── RESULT.md           ← этот файл
├── src/                    ← Vue 3 фронтенд (FSD)
│   ├── app/                ← bootstrap, router, styles
│   ├── pages/              ← 5 страниц
│   ├── widgets/            ← 12 компонентов
│   ├── features/           ← 4 домена (timer, score, forecast, insights)
│   ├── entities/           ← TypeScript типы + helpers
│   └── shared/             ← api, stores, lib, ui
├── src-tauri/              ← Rust backend (Tauri 2)
│   ├── src/
│   │   ├── commands/       ← IPC handlers (стабы)
│   │   ├── models/         ← Serde structs
│   │   └── db/             ← connection + migrations SQL
│   ├── Cargo.toml
│   └── tauri.conf.json
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── ...configs
```

---

*Следующий шаг: P0-1 (установить Rust) → P0-2 (sqlx) → P0-3 (SQL-команды) → P0-4 (инициализация) → P0-5 (автопереход цикл→перерыв)*
