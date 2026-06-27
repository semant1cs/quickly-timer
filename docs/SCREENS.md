# Screen Specifications
# Focus OS — UI Screens

**Version:** 1.0  
**Date:** 2026-05-30  
**References:** PRD v1.0 · ARCHITECTURE v1.0 · DESIGN_SYSTEM v1.0

---

## Table of Contents

1. [Focus (Home)](#1-focus-home)
2. [Analytics](#2-analytics)
3. [History](#3-history)
4. [Insights](#4-insights)
5. [Settings](#5-settings)

---

## Conventions

**Wireframe notation:**
```
┌─────┐   Card / Surface boundary
│     │   Content area
├─────┤   Internal divider
[     ]   Button / interactive control
( ● ) ◯   Radio / toggle
[x]        Checkbox
░░░░░      Skeleton / loading state
▓▓▓▓▓      Filled / active element
→          Navigation action
⬤          Active state indicator
```

**State labels used throughout:**
- `{empty}` — no data exists for this element
- `{loading}` — async fetch in progress
- `{idle}` — timer not running
- `{running}` — timer counting down
- `{paused}` — timer paused by user

---

## 1. Focus (Home)

### 1.1 Purpose

The primary screen of Focus OS. The user spends 90%+ of their time here. It must answer three questions at a glance:

1. **What am I doing right now?** → Timer zone
2. **How am I doing today?** → Focus Score card + Cycle Status card
3. **What should I know?** → Smart Insights card

The screen is built for single-task awareness: the timer is the largest visual element, and everything else is secondary context. No actions on this screen navigate away — all interactions happen in place.

---

### 1.2 Wireframe

#### State: Idle (no active session)

```
┌──────────────────────┬──────────────────────────────────────────────────────┐
│      SIDEBAR         │                   FOCUS                              │
│      240px           │                                                      │
│                      │                                                      │
│  ┌──────────────┐    │                                                      │
│  │  Focus OS    │    │                                                      │
│  └──────────────┘    │              ┌──────────────────────────┐            │
│                      │              │                          │            │
│  ──────────────────  │              │         ◯ ◯ ◯            │            │
│                      │              │      ╭─────────╮         │            │
│  WORKSPACE           │              │    ╭─┤         ├─╮       │            │
│                      │              │    │ │  25:00  │ │       │            │
│  ⬤ Focus            │              │    ╰─┤         ├─╯       │            │
│    Analytics         │              │      ╰─────────╯         │            │
│    History           │              │                          │            │
│    Insights          │              │      Work Session        │            │
│    Settings          │              │      Ready to start      │            │
│                      │              │                          │            │
│  ──────────────────  │              │      [   Start Focus   ] │            │
│                      │              │                          │            │
│  ┌──────────────┐    │              └──────────────────────────┘            │
│  │ Focus Score  │    │                                                      │
│  │ Today        │    │   ┌─────────────────────┐  ┌─────────────────────┐  │
│  │ — / 100      │    │   │  Focus Score Today  │  │   Today's Cycles    │  │
│  │ No data yet  │    │   │                     │  │                     │  │
│  └──────────────┘    │   │   — / 100           │  │   0 / 8             │  │
│                      │   │   Start a session   │  │   cycles done       │  │
│                      │   │   to see your score │  │                     │  │
│                      │   │                     │  │   0h 00m            │  │
│                      │   └─────────────────────┘  │   focus today       │  │
│                      │                            └─────────────────────┘  │
│  v1.0.0              │                                                      │
└──────────────────────┴──────────────────────────────────────────────────────┘
```

---

#### State: Running (work session active, score established)

```
┌──────────────────────┬──────────────────────────────────────────────────────┐
│      SIDEBAR         │                   FOCUS                              │
│                      │                                                      │
│  ┌──────────────┐    │                                                      │
│  │  Focus OS    │    │                                                      │
│  └──────────────┘    │              ┌──────────────────────────┐            │
│                      │              │                          │            │
│  ──────────────────  │              │        ▓ ▓ ◯ ◯           │            │
│                      │              │      ╭─────────╮         │            │
│  WORKSPACE           │              │   ╭──┤         ├──╮      │            │
│                      │              │   │▓▓│  18:42  │  │      │            │
│  ⬤ Focus            │              │   ╰──┤         ├──╯      │            │
│    Analytics         │              │      ╰─────────╯         │            │
│    History           │              │                          │            │
│    Insights          │              │   Work · Cycle 3 of 8    │            │
│    Settings          │              │                          │            │
│                      │              │   [ Pause ]  [ Stop ]    │            │
│  ──────────────────  │              │                          │            │
│                      │              └──────────────────────────┘            │
│  ┌──────────────┐    │                                                      │
│  │ Focus Score  │    │   ┌─────────────────────┐  ┌─────────────────────┐  │
│  │ Today        │    │   │  Focus Score Today  │  │   Today's Cycles    │  │
│  │              │    │   │                     │  │                     │  │
│  │  84 / 100    │    │   │   84 / 100          │  │   2 / 8             │  │
│  │  Deep Work   │    │   │   ┌─────────────┐   │  │   cycles done       │  │
│  │  ↑ 7%        │    │   │   │  Deep Work  │   │  │                     │  │
│  └──────────────┘    │   │   └─────────────┘   │  │   1h 40m            │  │
│                      │   │   ↑ 7% vs yesterday │  │   focus today       │  │
│  ──────────────────  │   └─────────────────────┘  └─────────────────────┘  │
│                      │                                                      │
│  "This week could    │   ┌──────────────────────────────────────────────┐  │
│   be your best in    │   │  Smart Insights                              │  │
│   the past month."   │   │                                              │  │
│                      │   │  │ "Your Focus Score rose 12% vs last week." │  │
│                      │   │                                              │  │
│  v1.0.0              │   │  │ "On track for 32.5h — best since March."  │  │
└──────────────────────┴───┴──────────────────────────────────────────────┴──┘
```

---

#### State: Paused

```
                         │              ┌──────────────────────────┐
                         │              │                          │
                         │              │        ▓ ▓ ◯ ◯           │
                         │              │      ╭─────────╮         │
                         │              │   ╭──┤         ├──╮      │
                         │              │   │░░│  18:42  │  │      │  ← ring dims
                         │              │   ╰──┤         ├──╯      │
                         │              │      ╰─────────╯         │
                         │              │                          │
                         │              │   Work · Paused          │  ← label changes
                         │              │   1 interruption         │
                         │              │                          │
                         │              │  [ Resume ]  [ Stop ]    │  ← controls change
                         │              │                          │
                         │              └──────────────────────────┘
```

---

#### State: Break (short break between cycles)

```
                         │              ┌──────────────────────────┐
                         │              │                          │
                         │              │        ▓ ▓ ▓ ◯           │  ← cycle 3 done
                         │              │      ╭─────────╮         │
                         │              │   ╭──┤         ├──╮      │
                         │              │   │▓▓│  04:53  │  │      │  ← break ring color
                         │              │   ╰──┤         ├──╯      │
                         │              │      ╰─────────╯         │
                         │              │                          │
                         │              │   Short Break            │
                         │              │   Cycle 3 complete ✓     │
                         │              │                          │
                         │              │   [ Skip Break ]         │
                         │              │                          │
                         │              └──────────────────────────┘
```

---

### 1.3 Components

| Component | Location | Source |
|-----------|----------|--------|
| `TimerWidget` | Center, top zone | `widgets/TimerWidget/TimerWidget.vue` |
| `CycleProgress` | Inside TimerWidget, below ring | `widgets/TimerWidget/CycleProgress.vue` |
| `TimerControls` | Inside TimerWidget, below progress | part of `TimerWidget.vue` |
| `FocusScoreWidget` | Left info card | `widgets/FocusScoreWidget/FocusScoreWidget.vue` |
| `ScoreBadge` | Inside FocusScoreWidget | `widgets/FocusScoreWidget/ScoreBadge.vue` |
| `CycleStatusCard` | Right info card | `widgets/TimerWidget/CycleProgress.vue` (or dedicated widget) |
| `InsightsWidget` | Full-width bottom card | `widgets/InsightsWidget/InsightsWidget.vue` |
| `SidebarMiniScore` | Sidebar, below nav | part of `Sidebar.vue` |

---

### 1.4 State Data

| Data | Source store | Getter/ref |
|------|-------------|------------|
| Countdown value | `timerStore` | `remainingSec` |
| Timer state (idle/running/paused) | `timerStore` | `currentState` |
| Session type | `timerStore` | `currentType` |
| Cycle number | `timerStore` | `cycleNumber` |
| Interruptions so far | `timerStore` | `interruptions` |
| Today's Focus Score | `focusScoreStore` | `todayScore` |
| Day-over-day delta | `focusScoreStore` | `dayOverDayDelta` |
| Completed cycles today | `sessionStore` | `todayCompletedCount` |
| Total cycles today | `sessionStore` | `todayTotalCount` |
| Daily cycle target | `settingsStore` | `settings.dailyCycleTarget` |
| Active work time today | `sessionStore` | `todayTotalActiveSeconds` |
| Smart insights | `insightsStore` | `insights` |

---

### 1.5 User Actions

| Action | Trigger | Result |
|--------|---------|--------|
| **Start session** | Click "Start Focus" (idle state) | `StartCycle` use-case: creates `ActiveCycle`, starts tick, updates `timerStore` |
| **Pause** | Click "Pause" (running state) | `PauseCycle` use-case: pauses tick, increments `interruptions`, shows "Resume" + "Stop" |
| **Resume** | Click "Resume" (paused state) | `ResumeCycle` use-case: resumes tick, accumulates pause time |
| **Stop early** | Click "Stop" (running or paused) | `StopCycle(completed: false)`: saves session with `earlyStop = true`, recalculates score |
| **Cycle ends naturally** | Timer reaches 0 | `StopCycle(completed: true)`: saves session with `completed = true`, transitions to break |
| **Skip break** | Click "Skip Break" (break state) | `SkipCycle`: saves break session with `skipped = true`, transitions to next work cycle |
| **Navigate away** | Click sidebar nav item | Route changes; timer continues running in background (timer state is not reset) |

**Navigation guard:** If the user navigates away while a session is running, no warning is shown — the timer continues. The sidebar mini score widget provides ambient status.

---

### 1.6 Empty & Edge States

| Condition | Displayed |
|-----------|-----------|
| No sessions today, no history | Score card: "—/ 100 · Start a session to see your score" |
| Score exists, no insights yet (< 2 days data) | Insights card is not rendered |
| Daily cycle target reached | Cycle status card shows "Goal reached 🎯" label beneath count |
| Timer at 0 and completing | Brief ring pulse animation before break transition |

---

## 2. Analytics

### 2.1 Purpose

The Analytics screen gives the user a forward-looking view of their productivity trajectory. It answers:

1. **Where am I headed this week and month?** → Forecast panels
2. **How is my Focus Score trending?** → 30-day chart
3. **How accurate are the forecasts?** → Accuracy badge
4. **Which days were my best?** → Averages + Best Days table

This screen is data-dense but not cluttered. Sections flow vertically in a clear hierarchy: Forecast → Chart → Averages → Table.

---

### 2.2 Wireframe

#### State: Sufficient data (≥ 7 days of history)

```
┌──────────────────────┬──────────────────────────────────────────────────────┐
│      SIDEBAR         │                  ANALYTICS                           │
│                      │                                                      │
│  ┌──────────────┐    │  PERFORMANCE FORECAST                                │
│  │  Focus OS    │    │                                                      │
│  └──────────────┘    │  ┌───────────────────────┐ ┌───────────────────────┐ │
│                      │  │  Weekly Forecast       │ │  Monthly Forecast     │ │
│  WORKSPACE           │  │                        │ │                       │ │
│                      │  │  If you maintain pace: │ │  If you maintain pace:│ │
│    Focus             │  │  ─────────────────────  │ │  ────────────────────│ │
│  ⬤ Analytics        │  │  ⏱  Hours              │ │  ⏱  Hours            │ │
│    History           │  │     32.5h              │ │     128h              │ │
│    Insights          │  │  ─────────────────────  │ │  ────────────────────│ │
│    Settings          │  │  ◎  Cycles             │ │  ◎  Cycles           │ │
│                      │  │     58                 │ │     230               │ │
│  ──────────────────  │  │  ─────────────────────  │ │  ────────────────────│ │
│                      │  │  ◈  Focus Score        │ │  ◈  Focus Score      │ │
│  ┌──────────────┐    │  │     81                 │ │     79                │ │
│  │ Focus Score  │    │  │                        │ │  ────────────────────│ │
│  │  84 / 100    │    │  │  Forecast Accuracy     │ │  ☀  Productive Days  │ │
│  │  Deep Work   │    │  │  92%                   │ │     18                │ │
│  │  ↑ 7%        │    │  └───────────────────────┘ └───────────────────────┘ │
│  └──────────────┘    │                                                      │
│                      │  FOCUS SCORE HISTORY                                 │
│  ──────────────────  │                                                      │
│                      │  ┌──────────────────────────────────────────────┐   │
│  "On track for a     │  │                                              │   │
│   record week."      │  │  100 ┤                    ╭──╮              │   │
│                      │  │   75 ┤         ╭──╮   ╭───╯  ╰──            │   │
│  v1.0.0              │  │   50 ┤  ╭──╮   │  ╰───╯                    │   │
└──────────────────────┤  │   25 ┤──╯  ╰───╯                           │   │
                       │  │    0 ┤                                      │   │
                       │  │      └─────┬─────┬─────┬─────┬─────┬─────  │   │
                       │  │           M1    M8   M15   M22   M29  Today │   │
                       │  └──────────────────────────────────────────────┘   │
                       │                                                      │
                       │  ┌───────────────────────┐ ┌───────────────────────┐ │
                       │  │  Weekly Average        │ │  Monthly Average      │ │
                       │  │                        │ │                       │ │
                       │  │  76                    │ │  71                   │ │
                       │  │  ┌───────────────┐     │ │  ┌──────────────┐    │ │
                       │  │  │ Highly Focused│     │ │  │     Good     │    │ │
                       │  │  └───────────────┘     │ │  └──────────────┘    │ │
                       │  └───────────────────────┘ └───────────────────────┘ │
                       │                                                      │
                       │  BEST DAYS                                           │
                       │                                                      │
                       │  ┌──────────────────────────────────────────────┐   │
                       │  │  DATE              SCORE  CATEGORY    DELTA  │   │
                       │  │  ────────────────────────────────────────── │   │
                       │  ▌  Mon, 26 May       94     Deep Work    +11%  │   │
                       │  │  ────────────────────────────────────────── │   │
                       │  ▌  Tue, 20 May       91     Deep Work    +5%   │   │
                       │  │  ────────────────────────────────────────── │   │
                       │  ▌  Thu, 15 May       88     Deep Work    +18%  │   │
                       │  │  ────────────────────────────────────────── │   │
                       │  ▌  Wed, 7 May        85     Highly Focused +3% │   │
                       │  │  ────────────────────────────────────────── │   │
                       │  ▌  Fri, 2 May        83     Highly Focused +9% │   │
                       │  └──────────────────────────────────────────────┘   │
                       └──────────────────────────────────────────────────────┘
```

---

#### State: Insufficient data (< 2 days of history)

```
                       │  PERFORMANCE FORECAST                                │
                       │                                                      │
                       │  ┌──────────────────────────────────────────────┐   │
                       │  │                                              │   │
                       │  │   Not enough data yet.                       │   │
                       │  │                                              │   │
                       │  │   Complete at least 2 days of focus         │   │
                       │  │   sessions to unlock your forecast.          │   │
                       │  │                                              │   │
                       │  │   [ Go to Focus → ]                         │   │
                       │  │                                              │   │
                       │  └──────────────────────────────────────────────┘   │
```

---

### 2.3 Components

| Component | Location | Source |
|-----------|----------|--------|
| `WeeklyForecast` | Left forecast card | `widgets/ForecastWidget/WeeklyForecast.vue` |
| `MonthlyForecast` | Right forecast card | `widgets/ForecastWidget/MonthlyForecast.vue` |
| `ForecastAccuracy` | Inside WeeklyForecast footer | `widgets/ForecastAccuracyWidget/ForecastAccuracy.vue` |
| `ScoreChart` | Full-width chart card | `widgets/HistoryWidget/ScoreChart.vue` |
| `WeeklyAverageCard` | Left average card | part of `widgets/HistoryWidget/` |
| `MonthlyAverageCard` | Right average card | part of `widgets/HistoryWidget/` |
| `BestDaysTable` | Full-width table card | `widgets/HistoryWidget/BestDaysTable.vue` |
| `InsufficientDataPlaceholder` | Replaces all content when < 2 days | `shared/ui/InsufficientData.vue` |

---

### 2.4 State Data

| Data | Source store | Getter/ref |
|------|-------------|------------|
| Weekly forecast values | `forecastStore` | `weeklyForecast` |
| Monthly forecast values | `forecastStore` | `monthlyForecast` |
| Sufficient data flag | `forecastStore` | `hasSufficientData` |
| Latest forecast accuracy | `forecastStore` | `latestAccuracy` |
| 30-day score history | `focusScoreStore` | `history` |
| Weekly average score | `focusScoreStore` | `weeklyAverage` |
| Monthly average score | `focusScoreStore` | `monthlyAverage` |
| Best days list (top 5) | `focusScoreStore` | `bestDays` |
| Chart data | `focusScoreStore` | `chartData` |

---

### 2.5 User Actions

| Action | Trigger | Result |
|--------|---------|--------|
| **Hover chart data point** | Hover over line chart | Tooltip appears: date, score, category |
| **Navigate to Focus** | Click "Go to Focus →" (empty state) | Route → Focus screen |
| **Scroll** | Mouse wheel / trackpad | Page scrolls vertically; sidebar is fixed |

This screen has no write actions. It is read-only.

---

### 2.6 Empty & Edge States

| Condition | Displayed |
|-----------|-----------|
| < 2 days of data | Full-screen empty state replaces all panels |
| 2–6 days of data | Forecast shown with "Low confidence" label (insufficient baseline) |
| No forecast accuracy yet | Accuracy section in Weekly card is hidden |
| One day only in chart | Single dot rendered, no line |
| All days same score | Chart line is flat horizontal |

---

## 3. History

### 3.1 Purpose

The History screen is a **chronological log** of all past work sessions. It answers:

1. **What did I do each day?** → Daily session list, grouped by date
2. **What was my score on a specific day?** → Score displayed per day group
3. **How long were individual sessions?** → Session-level detail rows

This screen is retrospective. It gives the user a transparent view into the raw data behind their Focus Score — they can see exactly which sessions were completed, skipped, or stopped early.

---

### 3.2 Wireframe

#### Default view (grouped by day, most recent first)

```
┌──────────────────────┬──────────────────────────────────────────────────────┐
│      SIDEBAR         │                   HISTORY                            │
│                      │                                                      │
│  ┌──────────────┐    │  ┌──────────────────────────────────────────────┐   │
│  │  Focus OS    │    │  │  🔍  Search sessions...                      │   │
│  └──────────────┘    │  └──────────────────────────────────────────────┘   │
│                      │                                                      │
│  WORKSPACE           │  Filter:  [ All ] [ Work ] [ Breaks ] [ Skipped ]   │
│                      │                                                      │
│    Focus             │  ─────────────────────────────────────────────────  │
│    Analytics         │  Thursday, 29 May 2026                               │
│    History ⬤         │  Focus Score: 84    Deep Work    ↑ 7%               │
│    Insights          │  ─────────────────────────────────────────────────  │
│    Settings          │                                                      │
│                      │  ┌──────────────────────────────────────────────┐   │
│  ──────────────────  │  │  ✓  Work Session      25:00 / 25:00  10:04   │   │
│                      │  │     No interruptions                         │   │
│  ┌──────────────┐    │  ├──────────────────────────────────────────────┤   │
│  │ Focus Score  │    │  │  ╌  Short Break       5:00  / 5:00   10:29   │   │
│  │  84 / 100    │    │  ├──────────────────────────────────────────────┤   │
│  │  Deep Work   │    │  │  ✓  Work Session      25:00 / 25:00  10:34   │   │
│  │  ↑ 7%        │    │  │     1 interruption                           │   │
│  └──────────────┘    │  ├──────────────────────────────────────────────┤   │
│                      │  │  ╌  Short Break       5:00  / 5:00   11:04   │   │
│  ──────────────────  │  ├──────────────────────────────────────────────┤   │
│                      │  │  ✗  Work Session      14:22 / 25:00  11:09   │   │
│  "Your best week     │  │     Stopped early · 2 interruptions           │   │
│   since March."      │  ├──────────────────────────────────────────────┤   │
│                      │  │  →  Work Session      0:00  / 25:00  11:34   │   │
│  v1.0.0              │  │     Skipped                                  │   │
└──────────────────────┤  └──────────────────────────────────────────────┘   │
                       │                                                      │
                       │  ─────────────────────────────────────────────────  │
                       │  Wednesday, 28 May 2026                              │
                       │  Focus Score: 71    Highly Focused    +3%            │
                       │  ─────────────────────────────────────────────────  │
                       │                                                      │
                       │  ┌──────────────────────────────────────────────┐   │
                       │  │  ✓  Work Session      25:00 / 25:00  09:15   │   │
                       │  ├──────────────────────────────────────────────┤   │
                       │  │  ✓  Work Session      25:00 / 25:00  09:46   │   │
                       │  ├──────────────────────────────────────────────┤   │
                       │  │  ✓  Work Session      25:00 / 25:00  10:20   │   │
                       │  ├──────────────────────────────────────────────┤   │
                       │  │  ✓  Work Session      25:00 / 25:00  10:52   │   │
                       │  └──────────────────────────────────────────────┘   │
                       │                                                      │
                       │  ─────────────────────────────────────────────────  │
                       │  Tuesday, 27 May 2026                                │
                       │  Focus Score: 58    Good    ↓ 13%                   │
                       │  ─────────────────────────────────────────────────  │
                       │  [  Load earlier days  ]                            │
                       └──────────────────────────────────────────────────────┘
```

---

#### Session row anatomy

```
┌──────────────────────────────────────────────────────────────────┐
│  [icon]  [type label]    [actual / planned]   [start time]       │
│          [sub-label]                                              │
└──────────────────────────────────────────────────────────────────┘

Icons:
  ✓  green check     — completed (actualDuration ≈ plannedDuration)
  ✗  red cross       — early stop
  →  gray arrow      — skipped
  ╌  muted dash      — break (short or long)

Type label:  "Work Session" / "Short Break" / "Long Break"
Sub-label:   "No interruptions" (if 0) / "N interruption(s)" / "Stopped early · N interruptions"
             Hidden for break sessions
Actual / Planned:  "14:22 / 25:00" — muted when actual < planned
Start time:  "10:04"  — right-aligned, text-tertiary
```

---

### 3.3 Components

| Component | Location | Source |
|-----------|----------|--------|
| `HistorySearchBar` | Top of content | part of `HistoryPage.vue` |
| `HistoryFilterTabs` | Below search | part of `HistoryPage.vue` |
| `DayGroup` | Repeating section per day | `widgets/HistoryWidget/DayGroup.vue` |
| `DayGroupHeader` | Top of each day group | part of `DayGroup.vue` |
| `SessionRow` | Each session entry | `widgets/HistoryWidget/SessionRow.vue` |
| `LoadMoreButton` | Bottom of list | `shared/ui/BaseButton.vue` |

---

### 3.4 State Data

| Data | Source store | Getter/ref |
|------|-------------|------------|
| All sessions (grouped by date) | `sessionStore` | `recentSessions` (+ load on demand) |
| Score per day | `focusScoreStore` | `history` |
| Active search query | local component `ref` | `searchQuery` |
| Active filter | local component `ref` | `activeFilter` |
| Page offset (load more) | local component `ref` | `pageOffset` |

Session history is **not** pre-loaded in full on startup. The History page triggers a lazy load via `ipc.getSessionsRange()` when opened, paginating by 14-day windows on "Load more."

---

### 3.5 User Actions

| Action | Trigger | Result |
|--------|---------|--------|
| **Filter by type** | Click filter tab | Filters visible rows. Local state only, no DB call |
| **Search** | Type in search bar | Filters rows by date string (e.g. "May 26") or session type. Local, client-side |
| **Load more** | Click "Load earlier days" | Fetches next 14-day window via `ipc.getSessionsRange()` |
| **Expand day** | (future — not MVP) | Day groups are always expanded in v1 |

This screen has no write actions. Sessions cannot be edited or deleted.

---

### 3.6 Empty & Edge States

| Condition | Displayed |
|-----------|-----------|
| No sessions ever | Full-page empty state: "No sessions yet. Start your first focus session." + link to Focus |
| Day has sessions but no score | Score row shows "—" (sessions exist but all were breaks) |
| Filter results empty | "No sessions match this filter" inline message |
| Search results empty | "No sessions found for '[query]'" inline message |

---

## 4. Insights

### 4.1 Purpose

The Insights screen is the **narrative layer** of Focus OS. Where Analytics shows charts and numbers, Insights shows language — what the data means for the user's habits and trajectory.

It answers:
1. **What patterns define my productivity?** → Behavioral observations
2. **How does this week compare to my history?** → Comparative insights
3. **What should I focus on to improve?** → Directional insights

Insights are **entirely rule-based and locally computed**. No AI, no network. The screen displays the current insight set and a lightweight history of past insights organized by week.

---

### 4.2 Wireframe

#### Default view (active data, multiple insight categories)

```
┌──────────────────────┬──────────────────────────────────────────────────────┐
│      SIDEBAR         │                   INSIGHTS                           │
│                      │                                                      │
│  ┌──────────────┐    │  ── This Week ─────────────────────────────────── ─ │
│  │  Focus OS    │    │                                                      │
│  └──────────────┘    │  ┌──────────────────────────────────────────────┐   │
│                      │  │  Momentum                                    │   │
│  WORKSPACE           │  │                                              │   │
│                      │  │  │ "This week is on track to be your best    │   │
│    Focus             │  │    in the past 2 months."                    │   │
│    Analytics         │  │                                              │   │
│    Insights ⬤        │  │  │ "Your Focus Score rose 12% compared to   │   │
│    History           │  │    last week."                               │   │
│    Settings          │  │                                              │   │
│                      │  └──────────────────────────────────────────────┘   │
│  ──────────────────  │                                                      │
│                      │  ┌──────────────────────────────────────────────┐   │
│  ┌──────────────┐    │  │  Progress Toward Goal                        │   │
│  │ Focus Score  │    │  │                                              │   │
│  │  84 / 100    │    │  │  │ "You have 6.5 hours remaining to reach   │   │
│  │  Deep Work   │    │  │    your weekly goal of 40 hours."            │   │
│  │  ↑ 7%        │    │  │                                              │   │
│  └──────────────┘    │  │    ┌────────────────────────────────────┐   │   │
│                      │  │    │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░│   │   │
│  ──────────────────  │  │    └────────────────────────────────────┘   │   │
│                      │  │    33.5h of 40h goal              83%       │   │
│  "On track for a     │  │                                              │   │
│   record week."      │  └──────────────────────────────────────────────┘   │
│                      │                                                      │
│  v1.0.0              │  ┌──────────────────────────────────────────────┐   │
└──────────────────────┤  │  Forecast Confidence                         │   │
                       │  │                                              │   │
                       │  │  │ "With 87% probability you will complete  │   │
                       │  │    your weekly cycle target (58 cycles)."   │   │
                       │  │                                              │   │
                       │  └──────────────────────────────────────────────┘   │
                       │                                                      │
                       │  ── Previous Weeks ─────────────────────────────── │
                       │                                                      │
                       │  ┌──────────────────────────────────────────────┐   │
                       │  │  Week of 19 May 2026                         │   │
                       │  │  Avg Score: 75 · Highly Focused              │   │
                       │  │  ──────────────────────────────────────────  │   │
                       │  │  "Your score improved 4 days out of 5."      │   │
                       │  │  "Longest streak: 3 cycles without pause."   │   │
                       │  └──────────────────────────────────────────────┘   │
                       │                                                      │
                       │  ┌──────────────────────────────────────────────┐   │
                       │  │  Week of 12 May 2026                         │   │
                       │  │  Avg Score: 68 · Good                        │   │
                       │  │  ──────────────────────────────────────────  │   │
                       │  │  "High interruption rate on Wednesday (4/session)."│
                       │  │  "Best day: Thursday, 88 — Deep Work."       │   │
                       │  └──────────────────────────────────────────────┘   │
                       └──────────────────────────────────────────────────────┘
```

---

#### State: Insufficient data (< 2 days)

```
                       │  ── Insights ──────────────────────────────────────  │
                       │                                                       │
                       │  ┌───────────────────────────────────────────────┐   │
                       │  │                                               │   │
                       │  │   Insights unlock after 2 days of sessions.  │   │
                       │  │                                               │   │
                       │  │   Complete today's first session to begin     │   │
                       │  │   building your productivity profile.         │   │
                       │  │                                               │   │
                       │  │   [ Start Focus Session → ]                  │   │
                       │  │                                               │   │
                       │  └───────────────────────────────────────────────┘   │
```

---

### 4.3 Insight Card Anatomy

Each insight category renders as an independent card:

```
┌──────────────────────────────────────────────────────────────────┐
│  [Card Title]                                       [icon]       │
│                                                                  │
│  │ "Insight text in full prose. One to two lines maximum.       │
│    No truncation — full sentence always visible."                │
│                                                                  │
│  │ "Second insight in the same category, if present."           │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

Card title examples:   Momentum / Progress Toward Goal /
                       Forecast Confidence / Focus Patterns /
                       Day of Week Trends (future)

Left border on each insight string: 2px, Accent 500
Insight text: text-base, text-secondary, italic
Card title: text-md, text-primary, weight 600
```

---

### 4.4 Progress Bar (Goal Card)

Only rendered when `weeklyHourGoal` is set in settings.

```
Progress bar:
  Height:         6px
  Border-radius:  radius-full
  Track color:    Surface 3 (#2A2A38)
  Fill color:     Accent 500 → grades to category Default color
                  when ≥ 100% (goal met): Deep Work green
  Animation:      width transition 600ms --ease-out on mount

Below bar:
  Left label:   "{actual}h of {goal}h goal"    — text-xs, text-secondary
  Right label:  "{pct}%"                        — text-xs, Accent 400
```

---

### 4.5 Components

| Component | Location | Source |
|-----------|----------|--------|
| `InsightCard` | Each category block | `widgets/InsightsWidget/InsightCard.vue` |
| `GoalProgressBar` | Inside "Progress Toward Goal" card | part of `InsightCard.vue` |
| `WeeklyInsightSummary` | Each past-week block | `widgets/InsightsWidget/WeeklyInsightSummary.vue` |
| `InsufficientDataPlaceholder` | When < 2 days | `shared/ui/InsufficientData.vue` |

---

### 4.6 State Data

| Data | Source store | Getter/ref |
|------|-------------|------------|
| Current insight strings | `insightsStore` | `insights` |
| Today's Focus Score | `focusScoreStore` | `todayScore` |
| Weekly average | `focusScoreStore` | `weeklyAverage` |
| Score history | `focusScoreStore` | `history` |
| Weekly forecast | `forecastStore` | `weeklyForecast` |
| Weekly hour goal | `settingsStore` | `settings.weeklyHourGoal` |
| Total active hours this week | computed locally from `sessionStore.recentSessions` | — |

Past week summaries are computed on-page from `focusScoreStore.history` and `sessionStore.recentSessions`. No dedicated API call — all data is already loaded.

---

### 4.7 User Actions

| Action | Trigger | Result |
|--------|---------|--------|
| **Navigate to Focus** | Click "Start Focus Session →" (empty state) | Route → Focus screen |
| **Navigate to Settings** | (future: click "Set weekly goal") | Route → Settings screen |

This screen is read-only. No data is written from Insights.

---

### 4.8 Insight Rule Set

The following rules determine which insight strings are generated (evaluated in `features/smart-insights/insightRules.ts`):

| Rule ID | Condition | Output |
|---------|-----------|--------|
| `INS-01` | Forecast weekly score > max weekly avg of past 4 weeks | "This week is on track to be your best in the past N weeks." |
| `INS-02` | Current week avg > last week avg by ≥ 10% | "Your Focus Score rose X% compared to last week." |
| `INS-03` | `weeklyHourGoal` set AND hours remaining > 0 | "You have {N}h remaining to reach your {goal}h goal." |
| `INS-04` | `weeklyHourGoal` set AND goal already met | "You've reached your weekly goal of {goal}h. 🎯" |
| `INS-05` | Forecast probability of meeting cycle target ≥ 75% | "With {X}% probability you will complete your weekly cycle target." |
| `INS-06` | Current week avg < last week avg by ≥ 10% | "Your Focus Score dropped X% this week. Tomorrow is a fresh start." |
| `INS-07` | Today's score > yesterday's score | — (surfaced in sidebar mini widget only) |

Rules are evaluated after every session completion. Only rules with true conditions produce output. If no rules fire, the Insights card on the Focus screen is hidden.

---

### 4.9 Empty & Edge States

| Condition | Displayed |
|-----------|-----------|
| < 2 days of data | Full-screen empty state (see wireframe above) |
| No weekly goal set | "Progress Toward Goal" card is not rendered |
| All insight rules evaluate to false | "No new insights yet. Keep working!" — single muted line |
| Score declining without recovery | `INS-06` fires — constructive, not negative framing |

---

## 5. Settings

### 5.1 Purpose

The Settings screen lets the user configure Focus OS to match their work style. It is deliberately minimal: only the fields that directly affect the timer and analytics are exposed. No account, no cloud, no preferences unrelated to productivity.

It answers:
1. **How long should each session type be?** → Timer durations
2. **How many cycles until a long break?** → Pomodoro rhythm
3. **What are my daily and weekly targets?** → Goals configuration

---

### 5.2 Wireframe

```
┌──────────────────────┬──────────────────────────────────────────────────────┐
│      SIDEBAR         │                   SETTINGS                           │
│                      │                                                      │
│  ┌──────────────┐    │  ── Timer ─────────────────────────────────────── ─ │
│  │  Focus OS    │    │                                                      │
│  └──────────────┘    │  ┌──────────────────────────────────────────────┐   │
│                      │  │                                              │   │
│  WORKSPACE           │  │  Work Duration                               │   │
│                      │  │  How long each focus session lasts.          │   │
│    Focus             │  │                                              │   │
│    Analytics         │  │  [ − ]  25 minutes  [ + ]                   │   │
│    History           │  │                                              │   │
│    Insights          │  │  ─────────────────────────────────────────   │   │
│    Settings ⬤        │  │                                              │   │
│                      │  │  Short Break Duration                        │   │
│  ──────────────────  │  │  Rest period between cycles.                 │   │
│                      │  │                                              │   │
│  ┌──────────────┐    │  │  [ − ]   5 minutes  [ + ]                   │   │
│  │ Focus Score  │    │  │                                              │   │
│  │  84 / 100    │    │  │  ─────────────────────────────────────────   │   │
│  │  Deep Work   │    │  │                                              │   │
│  │  ↑ 7%        │    │  │  Long Break Duration                        │   │
│  └──────────────┘    │  │  Longer rest after a full Pomodoro set.     │   │
│                      │  │                                              │   │
│  ──────────────────  │  │  [ − ]  20 minutes  [ + ]                   │   │
│                      │  │                                              │   │
│  v1.0.0              │  └──────────────────────────────────────────────┘   │
└──────────────────────┤                                                      │
                       │  ── Pomodoro Rhythm ───────────────────────────── ─ │
                       │                                                      │
                       │  ┌──────────────────────────────────────────────┐   │
                       │  │                                              │   │
                       │  │  Cycles Before Long Break                    │   │
                       │  │  Work cycles completed before the long break.│   │
                       │  │                                              │   │
                       │  │  [ − ]   4 cycles   [ + ]                   │   │
                       │  │                                              │   │
                       │  └──────────────────────────────────────────────┘   │
                       │                                                      │
                       │  ── Goals ─────────────────────────────────────── ─ │
                       │                                                      │
                       │  ┌──────────────────────────────────────────────┐   │
                       │  │                                              │   │
                       │  │  Daily Cycle Target                          │   │
                       │  │  Your goal for completed work cycles per day.│   │
                       │  │                                              │   │
                       │  │  [ − ]   8 cycles   [ + ]                   │   │
                       │  │                                              │   │
                       │  │  ─────────────────────────────────────────   │   │
                       │  │                                              │   │
                       │  │  Weekly Hour Goal          ( ● ) On  ◯ Off  │   │
                       │  │  Target hours of focus work per week.        │   │
                       │  │                                              │   │
                       │  │  [ − ]  40 hours    [ + ]                   │   │
                       │  │                                              │   │
                       │  │  Used to calculate Insights and Forecast     │   │
                       │  │  progress bars.                              │   │
                       │  │                                              │   │
                       │  └──────────────────────────────────────────────┘   │
                       │                                                      │
                       │  ── About ──────────────────────────────────────── │
                       │                                                      │
                       │  ┌──────────────────────────────────────────────┐   │
                       │  │  Focus OS                    Version 1.0.0   │   │
                       │  │  All data stored locally on this device.     │   │
                       │  │  No internet connection required.             │   │
                       │  └──────────────────────────────────────────────┘   │
                       └──────────────────────────────────────────────────────┘
```

---

### 5.3 Stepper Control Anatomy

Each numeric setting uses a **stepper** (not a free-form text input) to prevent invalid values.

```
┌─────────────────────────────────────────────┐
│  [ − ]   25 minutes   [ + ]                 │
└─────────────────────────────────────────────┘

[ − ] button:    ghost variant, disabled when at minimum
[ + ] button:    ghost variant, disabled when at maximum
Value display:   text-md, text-primary, monospaced, centered, min-width 100px
Unit label:      text-sm, text-secondary, non-interactive

Bounds:
  Work Duration:           5 min – 120 min   (step: 5 min)
  Short Break:             1 min – 30 min    (step: 1 min)
  Long Break:              5 min – 60 min    (step: 5 min)
  Cycles Before Long Break: 1 – 10          (step: 1)
  Daily Cycle Target:       1 – 20          (step: 1)
  Weekly Hour Goal:         5h – 80h         (step: 0.5h)
```

---

### 5.4 Weekly Hour Goal Toggle

The Weekly Hour Goal field is **conditionally visible** based on a toggle.

```
Toggle ON:
  The stepper for hours is visible and editable
  Value is saved to settings.weeklyHourGoal

Toggle OFF:
  The stepper is hidden
  settings.weeklyHourGoal = null
  "Progress Toward Goal" card in Insights is hidden
```

Toggle uses a pill-style switch (`On / Off`). State change triggers immediate settings save.

---

### 5.5 Components

| Component | Location | Source |
|-----------|----------|--------|
| `SettingsSection` | Each section block | `pages/SettingsPage/SettingsSection.vue` |
| `StepperField` | Each numeric setting | `shared/ui/StepperField.vue` |
| `ToggleField` | Weekly goal on/off | `shared/ui/ToggleField.vue` |
| `AboutCard` | Bottom of page | part of `SettingsPage.vue` |

---

### 5.6 State Data

| Data | Source store | Getter/ref |
|------|-------------|------------|
| All settings values | `settingsStore` | `settings` |
| Save loading state | `settingsStore` | `isSaving` |

The Settings page initializes a **local copy** of settings on mount. Changes are applied to the local copy immediately (reactively updating the displayed value) and persisted to the store via `settingsStore.save()` when the user changes any field.

---

### 5.7 User Actions

| Action | Trigger | Result |
|--------|---------|--------|
| **Decrease value** | Click `[ − ]` | Decrements local value by step; disabled at min |
| **Increase value** | Click `[ + ]` | Increments local value by step; disabled at max |
| **Toggle goal on/off** | Click toggle | Shows/hides hour stepper; if turning off, sets `weeklyHourGoal = null` |
| **Save (auto)** | Any stepper change (debounced 800ms) | `settingsStore.save(localSettings)` — persists to SQLite |
| **Navigate away** | Click sidebar nav item | Pending save is committed before route change |

Settings are **auto-saved** — there is no explicit "Save" button. A subtle `isSaving` indicator (spinning icon replacing the section icon) appears during the write.

---

### 5.8 Validation Rules

Validation is enforced at the stepper level (bounds) and at the store level (CHECK constraints mirror DB constraints).

| Field | Min | Max | Step | DB CHECK |
|-------|-----|-----|------|---------|
| Work Duration | 60s (1 min) | 7200s (120 min) | 300s (5 min) | `BETWEEN 60 AND 7200` |
| Short Break | 60s (1 min) | 1800s (30 min) | 60s (1 min) | `BETWEEN 60 AND 3600` |
| Long Break | 300s (5 min) | 3600s (60 min) | 300s (5 min) | `BETWEEN 60 AND 7200` |
| Cycles Before Long Break | 1 | 10 | 1 | `BETWEEN 1 AND 20` |
| Daily Cycle Target | 1 | 20 | 1 | `BETWEEN 1 AND 50` |
| Weekly Hour Goal | 5h | 80h | 0.5h | `> 0` (nullable) |

Validation errors are surfaced as inline text below the stepper: `text-xs`, Error color. The `[ + ]` / `[ − ]` buttons clamp at bounds — no error state for bounds violations, just disabled buttons.

---

### 5.9 Empty & Edge States

| Condition | Displayed |
|-----------|-----------|
| Settings fail to load | Default values are shown; a subtle inline error says "Could not load settings. Using defaults." |
| Settings fail to save | Inline error below affected section: "Failed to save. Try again." |
| Weekly goal toggle just turned off | Stepper animates out (`height: auto → 0`, `200ms`); `weeklyHourGoal` set to null |

---

## Appendix: Screen Navigation Map

```
                    ┌──────────────────┐
                    │     Focus        │◄──── Default route ("/")
                    │   (Home/Timer)   │
                    └────────┬─────────┘
                             │  sidebar nav
            ┌────────────────┼────────────────┐
            │                │                │
            ▼                ▼                ▼
     ┌──────────────┐  ┌──────────┐  ┌──────────────┐
     │  Analytics   │  │ History  │  │   Insights   │
     │  ("/analytics")│ │("/history")│ │("/insights") │
     └──────────────┘  └──────────┘  └──────────────┘
                                           │
                                           │  sidebar nav
                                           ▼
                                    ┌──────────────┐
                                    │   Settings   │
                                    │ ("/settings")│
                                    └──────────────┘

All routes accessible from any screen via sidebar.
Timer state is preserved across all route changes.
No nested routes in v1.
```

---

*Screen specifications aligned with PRD v1.0 · ARCHITECTURE v1.0 · DESIGN_SYSTEM v1.0*
