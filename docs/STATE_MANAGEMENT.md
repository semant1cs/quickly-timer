# State Management Document
# Focus OS — Pinia Stores

**Version:** 1.0  
**Date:** 2026-05-30  
**Library:** Pinia 2 (Composition API style)

---

## Table of Contents

1. [Store Architecture Overview](#1-store-architecture-overview)
2. [Store Dependency Map](#2-store-dependency-map)
3. [timerStore](#3-timerstore)
4. [sessionStore](#4-sessionstore)
5. [focusScoreStore](#5-focusscorestore)
6. [forecastStore](#6-forecaststore)
7. [insightsStore](#7-insightsstore)
8. [settingsStore](#8-settingsstore)
9. [Initialization Sequence](#9-initialization-sequence)
10. [Cross-Store Coordination](#10-cross-store-coordination)
11. [Persistence Rules](#11-persistence-rules)
12. [Devtools & Debugging](#12-devtools--debugging)

---

## 1. Store Architecture Overview

All Pinia stores live in `src/shared/stores/`. Each store is defined using the **Setup Store** pattern (Composition API style), which provides full TypeScript inference and composability.

```
shared/stores/
├── timerStore.ts        — Active cycle state (ephemeral, never persisted to DB)
├── sessionStore.ts      — Today's sessions + in-memory cache
├── focusScoreStore.ts   — Today's score + 30-day history
├── forecastStore.ts     — Weekly/monthly forecasts + accuracy
├── insightsStore.ts     — Smart insights (derived, never persisted)
└── settingsStore.ts     — User settings (synced with DB)
```

### Design Principles

1. **Single source of truth per domain.** Each domain entity is owned by exactly one store.
2. **Stores own async operations.** Components never call `ipc.ts` directly — they call store actions.
3. **Computed getters are pure.** No async operations inside `computed()`.
4. **Cross-store coordination happens in feature use-cases**, not inside stores. Stores do not import each other.
5. **Ephemeral state** (timer tick, active cycle) lives only in `timerStore`. It is never persisted to SQLite.
6. **Derived state** (insights) is re-computed by the feature function after any relevant state change. `insightsStore` is write-only from the outside; no external code reads intermediate insight state.

---

## 2. Store Dependency Map

```
                 ┌──────────────────────────────────────────────┐
                 │              Feature Use Cases               │
                 │   (features/timer-control, score-calc, etc.) │
                 └────┬──────┬──────┬──────┬──────┬────────────┘
                      │      │      │      │      │
                      ▼      ▼      ▼      ▼      ▼
              timer  session focus  fore-  insights settings
              Store  Store   Score  cast   Store   Store
                             Store  Store
                      │      │      │
                      ▼      ▼      ▼
                    shared/api/ipc.ts  (Tauri invoke)
                             │
                             ▼
                          SQLite
```

Stores **do not import each other**. Feature use-cases coordinate between stores. This prevents circular dependencies and keeps stores simple.

---

## 3. `timerStore`

**Purpose:** Manages the live state of the currently active (or idle) Pomodoro cycle. This is the only store that changes every second during a running cycle.

**Persistence:** None — this state is entirely ephemeral. On app restart, `timerStore` initializes to idle.

```typescript
// src/shared/stores/timerStore.ts

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ActiveCycle } from '@/entities/session/types'

export const useTimerStore = defineStore('timer', () => {

  // ─── State ───────────────────────────────────────────────────────────

  const activeCycle = ref<ActiveCycle | null>(null)
  const tickIntervalId = ref<ReturnType<typeof setInterval> | null>(null)

  // ─── Getters ─────────────────────────────────────────────────────────

  const isIdle = computed(() => activeCycle.value === null)
  const isRunning = computed(() => activeCycle.value?.state === 'running')
  const isPaused = computed(() => activeCycle.value?.state === 'paused')
  const remainingSec = computed(() => activeCycle.value?.remainingSec ?? 0)
  const currentState = computed(() => activeCycle.value?.state ?? 'idle')
  const currentType = computed(() => activeCycle.value?.sessionType ?? null)
  const cycleNumber = computed(() => activeCycle.value?.cycleNumber ?? 0)
  const interruptions = computed(() => activeCycle.value?.interruptions ?? 0)

  // Derived: active time so far (actual duration minus time spent paused)
  const activeTimeSoFar = computed((): number => {
    if (!activeCycle.value) return 0
    const c = activeCycle.value
    const elapsed = Math.floor((Date.now() - c.startedAt) / 1000)
    const pausedSec = Math.floor(c.totalPausedMs / 1000)
    return Math.max(0, elapsed - pausedSec)
  })

  // ─── Actions ─────────────────────────────────────────────────────────

  function initCycle(cycle: ActiveCycle): void {
    activeCycle.value = cycle
  }

  function pause(): void {
    if (!activeCycle.value || activeCycle.value.state !== 'running') return
    activeCycle.value.state = 'paused'
    activeCycle.value.pausedAt = Date.now()
    activeCycle.value.interruptions += 1
    _stopTick()
  }

  function resume(): void {
    if (!activeCycle.value || activeCycle.value.state !== 'paused') return
    const pausedDuration = Date.now() - (activeCycle.value.pausedAt ?? Date.now())
    activeCycle.value.totalPausedMs += pausedDuration
    activeCycle.value.pausedAt = null
    activeCycle.value.state = 'running'
    _startTick()
  }

  function tick(): void {
    if (!activeCycle.value || activeCycle.value.state !== 'running') return
    if (activeCycle.value.remainingSec > 0) {
      activeCycle.value.remainingSec -= 1
    }
  }

  function clearCycle(): void {
    _stopTick()
    activeCycle.value = null
  }

  function _startTick(): void {
    if (tickIntervalId.value) return
    tickIntervalId.value = setInterval(tick, 1000)
  }

  function _stopTick(): void {
    if (tickIntervalId.value) {
      clearInterval(tickIntervalId.value)
      tickIntervalId.value = null
    }
  }

  // Called by use-case after initCycle
  function startTick(): void {
    _startTick()
  }

  return {
    activeCycle,
    isIdle, isRunning, isPaused,
    remainingSec, currentState, currentType, cycleNumber,
    interruptions, activeTimeSoFar,
    initCycle, pause, resume, tick, clearCycle, startTick,
  }
})
```

**State shape:**

| Property | Type | Description |
|----------|------|-------------|
| `activeCycle` | `ActiveCycle \| null` | Full live cycle data; `null` when idle |
| `tickIntervalId` | `number \| null` | JS interval handle; not exposed outside store |

**Key getters:**

| Getter | Description |
|--------|-------------|
| `isIdle` | No active cycle |
| `isRunning` | Timer is counting down |
| `isPaused` | Timer is paused |
| `remainingSec` | Seconds shown in UI countdown |
| `activeTimeSoFar` | Seconds of active (non-paused) time so far |

---

## 4. `sessionStore`

**Purpose:** Holds today's sessions (loaded on startup) and maintains a running list as new sessions complete. Also provides an in-memory cache for recent sessions used by the score and forecast calculations.

**Persistence:** Sessions are written to SQLite immediately on cycle completion (by the use-case). `sessionStore` is updated in memory after the write succeeds.

```typescript
export const useSessionStore = defineStore('sessions', () => {

  // ─── State ───────────────────────────────────────────────────────────

  const todaySessions = ref<PomodoroSession[]>([])
  const recentSessions = ref<PomodoroSession[]>([])  // last 30 days, for forecast
  const isLoading = ref(false)

  // ─── Getters ─────────────────────────────────────────────────────────

  // Only work sessions (not breaks) — used for Focus Score
  const todayWorkSessions = computed(() =>
    todaySessions.value.filter(s => s.sessionType === 'work')
  )

  // Total active work time today (seconds)
  const todayTotalActiveSeconds = computed(() =>
    todayWorkSessions.value.reduce((sum, s) => sum + s.activeTime, 0)
  )

  // Completed work cycles today
  const todayCompletedCount = computed(() =>
    todayWorkSessions.value.filter(s => s.completed).length
  )

  // Total work cycles today (completed + early stopped + skipped)
  const todayTotalCount = computed(() =>
    todayWorkSessions.value.length
  )

  // ─── Actions ─────────────────────────────────────────────────────────

  async function loadToday(date: string): Promise<void> {
    isLoading.value = true
    try {
      const sessions = await ipc.getSessionsByDate(date)
      todaySessions.value = sessions
    } finally {
      isLoading.value = false
    }
  }

  async function loadRecent(from: string, to: string): Promise<void> {
    recentSessions.value = await ipc.getSessionsRange(from, to)
  }

  // Called by use-case after DB write succeeds
  function addSession(session: PomodoroSession): void {
    todaySessions.value.push(session)
    recentSessions.value.push(session)
  }

  return {
    todaySessions, recentSessions, isLoading,
    todayWorkSessions, todayTotalActiveSeconds,
    todayCompletedCount, todayTotalCount,
    loadToday, loadRecent, addSession,
  }
})
```

**Key getters:**

| Getter | Description |
|--------|-------------|
| `todayWorkSessions` | Filtered work sessions only (input to score formula) |
| `todayTotalActiveSeconds` | Sum of `activeTime` across today's work sessions |
| `todayCompletedCount` | Count of fully completed work cycles |
| `todayTotalCount` | All work cycles (any status) |

---

## 5. `focusScoreStore`

**Purpose:** Holds today's Focus Score and the 30-day history. Today's score is recalculated (in-memory, then persisted) every time a work session completes.

**Persistence:** `DailyFocusScore` is UPSERTed to SQLite after every recalculation.

```typescript
export const useFocusScoreStore = defineStore('focusScore', () => {

  // ─── State ───────────────────────────────────────────────────────────

  const todayScore = ref<DailyFocusScore | null>(null)
  const history = ref<DailyFocusScore[]>([])  // 30-day array, sorted by date ASC
  const isLoading = ref(false)

  // ─── Getters ─────────────────────────────────────────────────────────

  // Yesterday's score for delta calculation
  const yesterdayScore = computed((): DailyFocusScore | null => {
    if (history.value.length < 2) return null
    const today = todayScore.value?.date
    return history.value.findLast(s => s.date < today!) ?? null
  })

  // Day-over-day delta as percentage (null if no yesterday)
  const dayOverDayDelta = computed((): number | null => {
    if (!todayScore.value || !yesterdayScore.value) return null
    if (yesterdayScore.value.score === 0) return null
    return Math.round(
      ((todayScore.value.score - yesterdayScore.value.score) / yesterdayScore.value.score) * 100
    )
  })

  // 7-day average (last 7 days including today)
  const weeklyAverage = computed((): number | null => {
    const last7 = history.value.slice(-7)
    if (last7.length === 0) return null
    return Math.round(last7.reduce((s, d) => s + d.score, 0) / last7.length)
  })

  // 30-day average
  const monthlyAverage = computed((): number | null => {
    if (history.value.length === 0) return null
    return Math.round(history.value.reduce((s, d) => s + d.score, 0) / history.value.length)
  })

  // Top 5 best days
  const bestDays = computed((): DailyFocusScore[] =>
    [...history.value].sort((a, b) => b.score - a.score).slice(0, 5)
  )

  // Data for the 30-day chart
  const chartData = computed(() => ({
    labels: history.value.map(d => d.date),
    scores: history.value.map(d => d.score),
  }))

  // ─── Actions ─────────────────────────────────────────────────────────

  async function loadToday(date: string): Promise<void> {
    const score = await ipc.getScoreByDate(date)
    todayScore.value = score
  }

  async function loadHistory(from: string, to: string): Promise<void> {
    isLoading.value = true
    try {
      history.value = await ipc.getScoresRange(from, to)
    } finally {
      isLoading.value = false
    }
  }

  // Called by use-case after DB upsert succeeds
  function setToday(score: DailyFocusScore): void {
    todayScore.value = score
    // Keep history in sync — replace existing entry or append
    const idx = history.value.findIndex(d => d.date === score.date)
    if (idx >= 0) {
      history.value[idx] = score
    } else {
      history.value.push(score)
      history.value.sort((a, b) => a.date.localeCompare(b.date))
    }
  }

  return {
    todayScore, history, isLoading,
    yesterdayScore, dayOverDayDelta,
    weeklyAverage, monthlyAverage, bestDays, chartData,
    loadToday, loadHistory, setToday,
  }
})
```

**Key getters:**

| Getter | Type | Description |
|--------|------|-------------|
| `dayOverDayDelta` | `number \| null` | `+7` or `-4` (percentage points) |
| `weeklyAverage` | `number \| null` | Average of last 7 days' scores |
| `monthlyAverage` | `number \| null` | Average of all scores in `history` |
| `bestDays` | `DailyFocusScore[]` | Top 5 days by score, sorted descending |
| `chartData` | `{ labels, scores }` | Ready-to-use data for Chart.js |

---

## 6. `forecastStore`

**Purpose:** Holds current weekly and monthly forecasts, a list of past forecast records (for accuracy display), and triggers recalculation when underlying data changes.

**Persistence:** Forecast records are saved to SQLite once per period-start, and updated with actuals at period-end.

```typescript
export const useForecastStore = defineStore('forecast', () => {

  // ─── State ───────────────────────────────────────────────────────────

  const weeklyForecast = ref<ForecastValues | null>(null)
  const monthlyForecast = ref<ForecastValues | null>(null)
  const forecastRecords = ref<ForecastRecord[]>([])
  const isLoading = ref(false)

  // ─── Getters ─────────────────────────────────────────────────────────

  // Most recent completed forecast (has accuracy)
  const latestAccuracy = computed((): number | null => {
    const completed = forecastRecords.value
      .filter(r => r.accuracy !== null)
      .sort((a, b) => b.periodEnd.localeCompare(a.periodEnd))
    return completed[0]?.accuracy ?? null
  })

  // Whether enough data exists to show a forecast (≥2 days of history)
  const hasSufficientData = computed((): boolean =>
    forecastRecords.value.length >= 1 ||
    // Also check from score store — but we avoid direct store import;
    // this flag is set externally by the use-case after checking history length
    _sufficientDataFlag.value
  )

  // Internal flag set by refresh() action
  const _sufficientDataFlag = ref(false)

  // ─── Actions ─────────────────────────────────────────────────────────

  async function loadRecords(): Promise<void> {
    isLoading.value = true
    try {
      const weekly = await ipc.getForecasts('week')
      const monthly = await ipc.getForecasts('month')
      forecastRecords.value = [...weekly, ...monthly]
        .sort((a, b) => b.periodStart.localeCompare(a.periodStart))
    } finally {
      isLoading.value = false
    }
  }

  // Called by use-case after computing new forecast values
  function setWeeklyForecast(values: ForecastValues): void {
    weeklyForecast.value = values
  }

  function setMonthlyForecast(values: ForecastValues): void {
    monthlyForecast.value = values
  }

  function setSufficientData(flag: boolean): void {
    _sufficientDataFlag.value = flag
  }

  // Called when a new ForecastRecord is saved to DB
  function addRecord(record: ForecastRecord): void {
    const idx = forecastRecords.value.findIndex(r => r.id === record.id)
    if (idx >= 0) {
      forecastRecords.value[idx] = record
    } else {
      forecastRecords.value.unshift(record)
    }
  }

  return {
    weeklyForecast, monthlyForecast,
    forecastRecords, isLoading,
    latestAccuracy, hasSufficientData,
    loadRecords, setWeeklyForecast, setMonthlyForecast,
    setSufficientData, addRecord,
  }
})
```

**Key getters:**

| Getter | Description |
|--------|-------------|
| `latestAccuracy` | Most recent closed forecast's accuracy % |
| `hasSufficientData` | `false` → show "Not enough data yet" placeholder |

---

## 7. `insightsStore`

**Purpose:** Holds the current list of Smart Insights. Insights are derived state — they are re-computed by `generateInsights()` (a pure feature function) and written here. They are never persisted.

**Persistence:** None.

```typescript
export const useInsightsStore = defineStore('insights', () => {

  // ─── State ───────────────────────────────────────────────────────────

  const insights = ref<string[]>([])

  // ─── Getters ─────────────────────────────────────────────────────────

  const hasInsights = computed(() => insights.value.length > 0)

  // ─── Actions ─────────────────────────────────────────────────────────

  // Called by use-case after generateInsights() returns new strings
  function setInsights(newInsights: string[]): void {
    insights.value = newInsights
  }

  function clear(): void {
    insights.value = []
  }

  return {
    insights, hasInsights,
    setInsights, clear,
  }
})
```

**Notes:**
- `setInsights` replaces the entire list, not appends
- The `InsightsWidget` maps `insights` to display elements; it does not generate or filter
- An empty `insights` array = no widget rendered (not an empty card)

---

## 8. `settingsStore`

**Purpose:** Holds the user's configuration. Loaded once on startup; saved to SQLite on every change.

**Persistence:** Synced to `user_settings` table on every settings save.

```typescript
export const useSettingsStore = defineStore('settings', () => {

  // ─── State ───────────────────────────────────────────────────────────

  const settings = ref<UserSettings>({
    workDuration: 1500,
    shortBreakDuration: 300,
    longBreakDuration: 1200,
    cyclesBeforeLongBreak: 4,
    dailyCycleTarget: 8,
    weeklyHourGoal: null,
  })
  const isLoading = ref(false)
  const isSaving = ref(false)

  // ─── Getters ─────────────────────────────────────────────────────────

  const workDurationMinutes = computed(() =>
    Math.round(settings.value.workDuration / 60)
  )
  const hasWeeklyGoal = computed(() => settings.value.weeklyHourGoal !== null)

  // ─── Actions ─────────────────────────────────────────────────────────

  async function load(): Promise<void> {
    isLoading.value = true
    try {
      settings.value = await ipc.getSettings()
    } finally {
      isLoading.value = false
    }
  }

  async function save(updated: UserSettings): Promise<void> {
    isSaving.value = true
    try {
      await ipc.saveSettings(updated)
      settings.value = updated
    } finally {
      isSaving.value = false
    }
  }

  return {
    settings, isLoading, isSaving,
    workDurationMinutes, hasWeeklyGoal,
    load, save,
  }
})
```

---

## 9. Initialization Sequence

The stores are initialized in a specific order in `App.vue`'s `onMounted` hook. The order matters because some data depends on other data being loaded first.

```typescript
// App.vue — onMounted
async function initApp() {
  const today = formatDate(new Date())
  const thirtyDaysAgo = formatDate(subDays(new Date(), 30))
  const weekStart = formatDate(startOfWeek(new Date()))

  // Step 1: Load settings (needed by timer defaults and score formula)
  await settingsStore.load()

  // Step 2: Load today's sessions (needed for live score)
  await sessionStore.loadToday(today)

  // Step 3: Load 30-day session range (needed for forecast)
  await sessionStore.loadRecent(thirtyDaysAgo, today)

  // Step 4: Load today's score (may already be in DB from earlier today)
  await focusScoreStore.loadToday(today)

  // Step 5: Load 30-day score history (chart + weekly/monthly averages)
  await focusScoreStore.loadHistory(thirtyDaysAgo, today)

  // Step 6: Load forecast records (for accuracy display)
  await forecastStore.loadRecords()

  // Step 7: Compute forecasts from loaded data (pure computation)
  await refreshForecasts()

  // Step 8: Generate insights from all loaded state
  refreshInsights()

  // Step 9: Check for pending forecast actuals (periods that ended while app was closed)
  await checkPendingForecastActuals()
}
```

---

## 10. Cross-Store Coordination

Stores do not import each other. Feature use-cases act as coordinators. Example for the most complex flow — **completing a work cycle:**

```typescript
// features/timer-control/StopCycle.ts

export async function stopCycle(completed: boolean): Promise<void> {
  const timer = useTimerStore()
  const sessions = useSessionStore()
  const scores = useFocusScoreStore()
  const forecasts = useForecastStore()
  const insights = useInsightsStore()
  const settings = useSettingsStore()

  if (!timer.activeCycle) return

  // 1. Build the finished session object from live timer state
  const session = buildSession(timer.activeCycle, completed)

  // 2. Clear the timer (UI goes idle immediately)
  timer.clearCycle()

  // 3. Persist session to DB (non-blocking for UI)
  await ipc.insertSession(session)

  // 4. Update session store
  sessions.addSession(session)

  // 5. Recalculate Focus Score from all today's sessions
  const allTodaySessions = sessions.todayWorkSessions
  const newScore = calculateDailyScore(allTodaySessions, settings.settings)

  // 6. Persist score
  await ipc.upsertDailyScore(newScore)

  // 7. Update score store
  scores.setToday(newScore)

  // 8. Refresh forecasts (pure computation from loaded data)
  const weeklyForecast = computeWeeklyForecast(
    scores.history,
    sessions.recentSessions,
    settings.settings
  )
  const monthlyForecast = computeMonthlyForecast(
    scores.history,
    sessions.recentSessions,
    settings.settings
  )
  forecasts.setWeeklyForecast(weeklyForecast)
  forecasts.setMonthlyForecast(monthlyForecast)

  // 9. Re-generate insights
  const newInsights = generateInsights({
    todayScore: scores.todayScore,
    weeklyAverage: scores.weeklyAverage,
    history: scores.history,
    weeklyForecast,
    settings: settings.settings,
  })
  insights.setInsights(newInsights)
}
```

---

## 11. Persistence Rules

| Store | Persisted? | When | How |
|-------|-----------|------|-----|
| `timerStore` | No | — | Ephemeral in memory only |
| `sessionStore` | On cycle end | After session completes | `ipc.insertSession()` |
| `focusScoreStore` | On cycle end | After each work session | `ipc.upsertDailyScore()` |
| `forecastStore` | Period start / end | Once per week/month boundary | `ipc.saveForecast()` + `ipc.updateForecastActual()` |
| `insightsStore` | No | — | Derived state, recomputed each time |
| `settingsStore` | On settings save | User confirms settings change | `ipc.saveSettings()` |

### Optimistic vs. Pessimistic Updates

| Operation | Strategy | Reason |
|-----------|----------|--------|
| Add session | **Optimistic** — update store before await | User must not see a delay after stopping the timer |
| Upsert score | **Optimistic** | Score display must update immediately |
| Save settings | **Pessimistic** — update after await | User is on a settings screen, latency is acceptable |
| Save forecast | **Background** — no UI feedback | Forecast records are not user-facing write operations |

---

## 12. Devtools & Debugging

### Pinia Devtools
- All stores are visible in Vue DevTools → Pinia tab
- Store IDs: `timer`, `sessions`, `focusScore`, `forecast`, `insights`, `settings`
- All state is serializable (no non-serializable values in refs)

### Logging Conventions
- Feature use-cases log at `debug` level: `console.debug('[StopCycle]', { session, score })`
- IPC calls log at `debug` level in `ipc.ts`
- Errors in async store actions are caught and logged at `error` level

### Testing Notes
- All stores can be tested with `@pinia/testing` (no Tauri dependency in store logic)
- IPC calls are mocked via `vi.mock('@/shared/api/ipc')` in unit tests
- Pure feature functions (score calc, forecast engine) are tested independently with no store setup required

---

*State management version aligned with PRD v1.0 and Architecture v1.0*
