# Product Requirements Document
# Focus OS — Desktop Productivity & Focus Management Application

**Version:** 1.1  
**Date:** 2026-05-30  
**Status:** Scaffold complete — implementation in progress

---

## Confirmed Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Desktop shell | Tauri | 2.x |
| Frontend framework | Vue 3 (Composition API) | 3.5.x |
| Language | TypeScript | 5.x |
| Build tool | Vite | 6.x |
| State management | Pinia | 2.x |
| Routing | Vue Router | 4.x |
| Styling | Tailwind CSS | 3.x |
| Component primitives | Shadcn Vue + Radix Vue | latest |
| Charts | Chart.js + vue-chartjs | 4.x / 5.x |
| Icons | Lucide Vue Next | latest |
| Database | SQLite via sqlx (Rust) | — |
| Architecture pattern | Feature Sliced Design (FSD) | — |

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Problem Statement](#2-problem-statement)
3. [Target Audience](#3-target-audience)
4. [User Stories](#4-user-stories)
5. [MVP Definition](#5-mvp-definition)
6. [Future Features](#6-future-features)
7. [Functional Requirements](#7-functional-requirements)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [Constraints](#9-constraints)
10. [Data Models](#10-data-models)
11. [UI/UX Requirements](#11-uiux-requirements)
12. [Success Metrics](#12-success-metrics)

---

## 1. Product Overview

### 1.1 Product Name
**Focus OS** — A desktop-first productivity operating system for deep work practitioners.

### 1.2 Vision
Focus OS is a local-first desktop application that helps knowledge workers achieve and sustain deep focus through structured Pomodoro sessions, intelligent productivity scoring, and data-driven forecasting — all without cloud dependency or external AI services.

### 1.3 Core Philosophy
- **Quality over quantity.** The system measures the *quality* of concentration, not just hours logged.
- **Local-first.** All data stays on the user's machine. No accounts, no sync, no tracking.
- **Honest metrics.** The Focus Score reflects real behavior, including interruptions and early stops.
- **Actionable intelligence.** Forecasts and insights guide daily decisions, not just report the past.

### 1.4 Elevator Pitch
> "Focus OS is a Pomodoro timer that knows how well you're actually working — and predicts where you're headed."

---

## 2. Problem Statement

### 2.1 The Core Problem
Knowledge workers struggle to objectively evaluate the quality of their focus sessions. Existing Pomodoro tools count completed cycles but do not capture the richness of a session — how often the user paused, how many cycles were skipped, or whether sessions were cut short.

### 2.2 Gaps in Existing Solutions
| Problem | Current Tools | Focus OS |
|---------|--------------|----------|
| Only count hours | ✓ Most timers | ✗ Measures quality |
| No predictive guidance | ✓ All timers | ✗ Weekly/monthly forecast |
| Cloud-dependent | ✓ Most analytics tools | ✗ 100% local |
| Static reports | ✓ Most dashboards | ✗ Smart Insights with context |
| No trend awareness | ✓ Most tools | ✗ Historical scoring & trends |

### 2.3 Opportunity
There is a gap in the market for a privacy-respecting, desktop-native tool that combines structured time management with meaningful productivity analytics and forward-looking forecasting.

---

## 3. Target Audience

### 3.1 Primary Audience — Deep Work Practitioners

**Profile:**
- Age: 22–45
- Occupation: Software engineers, writers, researchers, designers, students
- Work style: Long focus sessions, knowledge-intensive tasks, self-directed work
- Technical comfort: Moderate to high

**Pain points:**
- Cannot objectively measure productivity quality
- Lose track of long-term trends and momentum
- Distracted by external tools requiring internet access
- Feel like they work hard but cannot quantify progress

**Goals:**
- Sustain deep work habits over weeks and months
- Identify patterns that cause productivity drops
- Set and track meaningful productivity goals

---

### 3.2 Secondary Audience — Freelancers & Remote Workers

**Profile:**
- Age: 25–40
- Occupation: Freelancers, consultants, remote employees
- Work style: Self-managed schedules, project-based work
- Technical comfort: Low to moderate

**Pain points:**
- Struggle to stay accountable without external structure
- Need data to justify work quality to clients or themselves

**Goals:**
- Demonstrate consistent focused work
- Track productivity trends across projects

---

### 3.3 Anti-Audience (Out of Scope)
- Teams and collaborative environments (this is a single-user tool)
- Users requiring cloud sync across multiple devices
- Users in highly managed enterprise environments

---

## 4. User Stories

### 4.1 Timer & Session Management

| ID | As a... | I want to... | So that... |
|----|---------|--------------|------------|
| US-01 | User | Start a Pomodoro work cycle | I can begin a structured focus session |
| US-02 | User | Pause and resume an active cycle | I can handle unavoidable interruptions |
| US-03 | User | Stop a cycle early | I can end a session when needed |
| US-04 | User | Skip a cycle | I can move past a session I don't want to complete |
| US-05 | User | See the timer countdown on screen | I know how much time remains |
| US-06 | User | Configure work and break durations | I can adapt the Pomodoro cadence to my preferences |
| US-07 | User | Set a daily target for number of cycles | I have a concrete productivity goal for the day |
| US-08 | User | Take short and long breaks between cycles | I recover properly between sessions |
| US-09 | User | Receive a notification when a cycle ends | I don't need to watch the timer constantly |

---

### 4.2 Focus Score

| ID | As a... | I want to... | So that... |
|----|---------|--------------|------------|
| US-10 | User | See my Focus Score for today on the main screen | I get immediate feedback on my session quality |
| US-11 | User | Know which category my score falls into | I understand what the number means in human terms |
| US-12 | User | See how my score changed vs. yesterday | I can track day-over-day momentum |
| US-13 | User | View my Focus Score history for the past week | I see short-term trends |
| US-14 | User | View my Focus Score history for the past month | I see long-term trends |
| US-15 | User | See a chart of my Focus Score over time | I can visually identify patterns and turning points |
| US-16 | User | Know my best days by Focus Score | I can understand what conditions lead to peak performance |
| US-17 | User | Understand which factors hurt my score today | I know what specific behaviors to change |

---

### 4.3 Forecast System

| ID | As a... | I want to... | So that... |
|----|---------|--------------|------------|
| US-18 | User | See a forecast of my focus hours by end of week | I can assess if I'm on track |
| US-19 | User | See a forecast of cycles I'll complete by end of week | I know if I'll hit my cycle target |
| US-20 | User | See a forecasted Focus Score for the week | I understand where my quality trend is heading |
| US-21 | User | See monthly forecasts for hours, cycles, and score | I can plan for longer time horizons |
| US-22 | User | See how accurate past forecasts were | I can trust (or calibrate my trust in) the forecast |
| US-23 | User | Know that forecasts are based on my own data | I trust the predictions as relevant to me |

---

### 4.4 Smart Insights

| ID | As a... | I want to... | So that... |
|----|---------|--------------|------------|
| US-24 | User | Receive contextual insights about my productivity | I get meaningful guidance, not just numbers |
| US-25 | User | Be told when I'm on track for a record week | I feel motivated to maintain momentum |
| US-26 | User | Be alerted when my Focus Score trend is declining | I can course-correct before the week is lost |
| US-27 | User | Know how many hours remain to hit my goal | I can plan the rest of my day or week |
| US-28 | User | See insights without needing internet access | My privacy is protected and the app always works |

---

### 4.5 Analytics

| ID | As a... | I want to... | So that... |
|----|---------|--------------|------------|
| US-29 | User | Access a dedicated Analytics section | I can explore my data in depth |
| US-30 | User | View weekly and monthly performance forecasts in one place | I have a single overview of where I'm headed |
| US-31 | User | See trend analysis across multiple weeks | I identify long-term improvement or decline |
| US-32 | User | See a Focus Score projection | I know where my current trajectory leads |

---

## 5. MVP Definition

The MVP delivers a working desktop application with end-to-end value: a user can run focus sessions, see a Focus Score, and get a weekly forecast. The MVP is feature-complete enough to validate the core concept.

### 5.1 MVP Scope

#### Included in MVP

**Core Timer**
- Start / pause / resume / stop / skip Pomodoro cycles
- Configurable work duration, short break, long break
- Long break after N cycles (configurable, default: 4)
- Desktop notification on cycle end
- Daily cycle target (user-configured)

**Session Recording**
- Record each cycle: start time, end time, planned/actual duration, completed flag, interruptions count, early stop flag, skipped flag, active time
- Persist all session data locally

**Focus Score — Daily**
- Calculate daily Focus Score (0–100) from session data
- Display on main screen: score, category label, delta vs. yesterday
- Save daily score to local storage

**Focus Score — History**
- Weekly average Focus Score
- Monthly average Focus Score
- Last-30-days score chart (line graph)
- Top 5 best days by score

**Weekly Forecast**
- Forecast end-of-week hours, cycles, and Focus Score
- Based on 7-day moving average + current week extrapolation
- Display in Analytics section

**Smart Insights — Basic Set**
- "This week could be your best in X weeks" (when forecast exceeds recent peak)
- "Your Focus Score rose X% vs. last week"
- "X hours remaining to reach your weekly goal"
- "On track to complete weekly cycle target"

**Analytics Section**
- Weekly Forecast panel
- Monthly Forecast panel
- Focus Score trend chart
- Forecast Accuracy display (after first completed period)

#### Excluded from MVP
- Pomodoro task tagging / project labels
- Data export (CSV, JSON)
- Multi-device sync
- Custom insight rule configuration
- Notification sounds / custom alerts
- Keyboard shortcuts beyond basics
- Onboarding tutorial

---

### 5.2 MVP Success Criteria
- A user can complete a full Pomodoro session and immediately see a Focus Score update
- The weekly forecast displays after at least 2 days of data exist
- All data persists across app restarts
- The app launches and is fully usable without internet access

---

## 6. Future Features

Grouped by priority (High → Low):

### 6.1 High Priority (v1.1)

| Feature | Description |
|---------|-------------|
| **Task / Project Tagging** | Assign a task or project label to each cycle; filter analytics by project |
| **Data Export** | Export session history and scores as CSV or JSON |
| **Custom Goals** | User sets weekly hour targets and cycle targets; Insights reference these goals |
| **Onboarding Flow** | First-launch walkthrough explaining Focus Score and how to get started |
| **Keyboard Shortcuts** | Start/pause/stop cycle with global or local hotkeys |

### 6.2 Medium Priority (v1.2)

| Feature | Description |
|---------|-------------|
| **Streak System** | Track consecutive productive days; display current streak on home screen |
| **Notification Sounds** | Optional ambient/completion sounds; user-configurable |
| **Theme Support** | Light / dark mode; custom accent color |
| **Weekly Review Screen** | End-of-week summary: what went well, what to improve |
| **Configurable Score Weights** | Advanced setting to adjust how each factor contributes to Focus Score |

### 6.3 Low Priority (v2.0+)

| Feature | Description |
|---------|-------------|
| **Day Planning Mode** | Schedule specific focus blocks on a daily calendar |
| **Focus Blocklist Integration** | Optionally block distracting websites during active cycles (OS-level) |
| **Multiple Profiles** | Switch between work profiles (e.g., coding, writing, studying) |
| **Plugin System** | Allow third-party integrations (e.g., Todoist, Notion) via local plugin API |
| **Advanced Trend Analysis** | Weekly cycle analysis: which day of week is most productive |

---

## 7. Functional Requirements

### 7.1 Timer Engine

| ID | Requirement |
|----|-------------|
| FR-01 | The timer shall count down from the configured work duration (default: 25 minutes) |
| FR-02 | The timer shall support pause and resume without losing elapsed time |
| FR-03 | When a cycle ends naturally, the timer shall automatically transition to the appropriate break |
| FR-04 | When a cycle is stopped early, it shall be recorded with `earlyStop = true` and `completed = false` |
| FR-05 | When a cycle is skipped, it shall be recorded with `skipped = true` |
| FR-06 | The number of interruptions (pause events) per cycle shall be tracked and stored |
| FR-07 | Active time shall equal total elapsed time minus time spent paused |
| FR-08 | After every N work cycles (default: 4), a long break shall be offered |
| FR-09 | The user shall be able to configure: work duration, short break duration, long break duration, cycles before long break, daily cycle target |

---

### 7.2 Session Storage

| ID | Requirement |
|----|-------------|
| FR-10 | Each completed or stopped cycle shall be persisted immediately to local storage |
| FR-11 | Session data shall survive application restarts |
| FR-12 | Session data shall never be automatically deleted |
| FR-13 | The system shall store at minimum: id, date, startedAt, endedAt, plannedDuration, actualDuration, completed, interruptions, activeTime, skipped, earlyStop |

---

### 7.3 Focus Score Calculation

| ID | Requirement |
|----|-------------|
| FR-14 | A daily Focus Score shall be calculated at the end of each day and recalculated during the day as sessions complete |
| FR-15 | The score shall be an integer from 0 to 100 |
| FR-16 | The score shall incorporate the following positive factors: completed cycles count, active time ratio, Pomodoro schedule adherence, longest uninterrupted focus period, planned cycles completion ratio |
| FR-17 | The score shall penalize the following negative factors: frequent pauses (>2 interruptions per cycle average), skipped cycles, early stops, high inactivity ratio (active time < 80% of actual time), high interruption count |
| FR-18 | If no sessions exist for a day, no Focus Score shall be calculated for that day |
| FR-19 | The daily score shall be stored with a breakdown of contributing factors |
| FR-20 | The system shall categorize scores: 0–30 = "Very Distracted", 31–50 = "Low Focus", 51–70 = "Good", 71–85 = "Highly Focused", 86–100 = "Deep Work" |

---

### 7.4 Focus Score Display

| ID | Requirement |
|----|-------------|
| FR-21 | The main screen shall display today's Focus Score as a number (e.g., "84 / 100") |
| FR-22 | The main screen shall display the score's category label |
| FR-23 | The main screen shall display the percentage change vs. the previous day (e.g., "+7%" or "–4%") |
| FR-24 | The color of the score display shall correspond to the score category |
| FR-25 | The score display shall update in real time as sessions are completed during the day |

---

### 7.5 Focus Score History

| ID | Requirement |
|----|-------------|
| FR-26 | The system shall calculate and display the average Focus Score for the current week (Mon–Sun) |
| FR-27 | The system shall calculate and display the average Focus Score for the current calendar month |
| FR-28 | The system shall display a line chart of daily Focus Scores for the past 30 days |
| FR-29 | The system shall display the top best days ranked by Focus Score, showing date, score, and category |

---

### 7.6 Forecast Engine

| ID | Requirement |
|----|-------------|
| FR-30 | The forecast system shall become active once at least 2 days of session data exist |
| FR-31 | Weekly forecast shall project: total focus hours by end of week, total cycles by end of week, forecasted Focus Score for the week |
| FR-32 | Monthly forecast shall project: total focus hours by end of month, average Focus Score for the month, number of productive days (score ≥ 51) |
| FR-33 | Forecasts shall be based exclusively on: the last 7 days, the last 30 days, current week-to-date data, current month-to-date data |
| FR-34 | The forecasting algorithm shall use weighted moving averages; more recent days shall carry higher weight |
| FR-35 | No external API, network call, or AI/ML model shall be used in forecast calculation |
| FR-36 | Forecasts shall recalculate at the start of each day and after each completed session |

---

### 7.7 Forecast Accuracy

| ID | Requirement |
|----|-------------|
| FR-37 | At the end of each week/month, the system shall compare the forecast made at the start of that period against actual results |
| FR-38 | Forecast accuracy shall be stored as a percentage (0–100%) |
| FR-39 | The Analytics section shall display the most recent forecast accuracy value |
| FR-40 | Forecast accuracy history shall be preserved indefinitely |

---

### 7.8 Smart Insights

| ID | Requirement |
|----|-------------|
| FR-41 | The system shall generate contextual text insights from session and score data using rule-based logic |
| FR-42 | Insights shall be generated locally without any network call |
| FR-43 | At minimum, the following insight rules shall be implemented: |
| | — When weekly forecast score > highest score of any past week: "This could be your best week in the past X weeks" |
| | — When current week avg score > last week avg score by ≥10%: "Your Focus Score rose X% vs. last week" |
| | — When weekly hour goal is set: "X hours remaining to reach your weekly goal" |
| | — When on pace to meet cycle target: "On track to complete your weekly cycle target" |
| | — When forecast probability of meeting goal ≥ 80%: "87% likely to hit your weekly goal" |
| FR-44 | Insights shall be displayed on the main screen and/or in the Analytics section |
| FR-45 | When no meaningful insight is available (insufficient data), no placeholder or filler text shall be shown |

---

### 7.9 Analytics Section

| ID | Requirement |
|----|-------------|
| FR-46 | The app shall have a dedicated Analytics / Performance section accessible from navigation |
| FR-47 | This section shall contain: Weekly Forecast panel, Monthly Forecast panel, Focus Score trend chart, Forecast Accuracy display |
| FR-48 | All panels in this section shall be visible without scrolling (or use a clean scroll layout) |

---

## 8. Non-Functional Requirements

### 8.1 Performance

| ID | Requirement |
|----|-------------|
| NFR-01 | The application shall launch to a usable state in under 3 seconds on standard hardware (4-core CPU, 8 GB RAM, SSD) |
| NFR-02 | Focus Score calculation for a single day shall complete in under 100ms |
| NFR-03 | Forecast recalculation shall complete in under 500ms |
| NFR-04 | The timer shall maintain accurate countdown with no drift exceeding ±1 second per hour |
| NFR-05 | The UI shall render at a consistent frame rate with no jank during timer operation |

### 8.2 Reliability

| ID | Requirement |
|----|-------------|
| NFR-06 | Session data shall be written to disk immediately on cycle completion — a crash shall never cause data loss for completed sessions |
| NFR-07 | The application shall handle corrupt or missing data files gracefully, logging errors and initializing fresh storage rather than crashing |
| NFR-08 | The timer shall continue counting if the Analytics view is opened simultaneously |

### 8.3 Privacy & Security

| ID | Requirement |
|----|-------------|
| NFR-09 | No data shall ever leave the user's device — no telemetry, analytics pings, or crash reports |
| NFR-10 | No user account or authentication shall be required |
| NFR-11 | No network permissions shall be requested by the application |
| NFR-12 | All stored data shall be in a documented, user-readable format (SQLite or JSON) |

### 8.4 Usability

| ID | Requirement |
|----|-------------|
| NFR-13 | A first-time user shall be able to start their first Pomodoro session within 30 seconds of launching the app |
| NFR-14 | The Focus Score and active timer shall be visible simultaneously on the main screen without scrolling |
| NFR-15 | All primary actions (start, pause, stop) shall require no more than 1 click |
| NFR-16 | Score categories shall be color-coded consistently across the entire application |

### 8.5 Maintainability

| ID | Requirement |
|----|-------------|
| NFR-17 | The Focus Score formula shall be isolated in a single module, configurable without changing UI code |
| NFR-18 | The forecast engine shall be isolated in a single module, testable independently |
| NFR-19 | Data storage shall use a defined schema with migration support for future changes |

### 8.6 Accessibility

| ID | Requirement |
|----|-------------|
| NFR-20 | The timer and score display shall use font sizes ≥ 14pt for all critical text |
| NFR-21 | Color shall not be the sole differentiator for any status (category labels accompany all color-coded elements) |

---

## 9. Constraints

### 9.1 Technical Constraints

| Constraint | Description |
|-----------|-------------|
| **Desktop-only** | The application targets desktop platforms (macOS, Windows, or Linux). Mobile is explicitly out of scope for v1. |
| **Offline-only** | No internet connectivity shall be required or used. All computation is local. |
| **No AI/ML** | Forecasting and insights use only deterministic statistical methods (moving averages, linear extrapolation, rule-based logic). |
| **No external APIs** | No third-party services, APIs, or SDKs that require network access shall be integrated. |
| **Local storage only** | All data is stored on the user's device. No cloud backup, no sync. |
| **Single-user** | The application is designed for a single user per installation. No multi-user or multi-profile support in v1. |

### 9.2 Scope Constraints

| Constraint | Description |
|-----------|-------------|
| **No task management** | Focus OS is not a to-do app. Tasks may be optionally labeled but the app does not manage task completion or deadlines. |
| **No billing / monetization hooks** | v1 has no in-app purchase, subscription, or licensing system. |
| **No collaboration features** | No shared dashboards, team comparisons, or export-to-team features. |
| **Forecast ≠ AI** | The system must never present forecasts as AI-generated or use terminology implying ML inference. |

### 9.3 Data Constraints

| Constraint | Description |
|-----------|-------------|
| **Minimum data for forecast** | Forecasts require at least 2 days of session history. The UI shall clearly indicate when insufficient data exists. |
| **Score requires sessions** | A Focus Score cannot be calculated for a day with zero sessions. No score = no display for that day. |
| **No retroactive editing** | Users cannot manually edit past session data. The system records what actually happened. |

---

## 10. Data Models

### 10.1 PomodoroSession

```
PomodoroSession {
  id:               string (UUID v4)
  date:             date (YYYY-MM-DD)
  startedAt:        timestamp (ISO 8601)
  endedAt:          timestamp (ISO 8601) | null
  plannedDuration:  integer (seconds)
  actualDuration:   integer (seconds)
  activeTime:       integer (seconds)
  completed:        boolean
  skipped:          boolean
  earlyStop:        boolean
  interruptions:    integer (count of pause events)
  sessionType:      "work" | "short_break" | "long_break"
}
```

### 10.2 DailyFocusScore

```
DailyFocusScore {
  date:             date (YYYY-MM-DD)
  score:            integer (0–100)
  category:         "very_distracted" | "low_focus" | "good" | "highly_focused" | "deep_work"
  factors: {
    completedCycles:         integer
    totalCycles:             integer
    activeTimeRatio:         float (0–1)
    interruptions:           integer
    earlyStops:              integer
    skippedCycles:           integer
    longestContinuousMins:   integer
    plannedCycleCompletion:  float (0–1)
  }
}
```

### 10.3 ForecastRecord

```
ForecastRecord {
  id:               string (UUID v4)
  period:           "week" | "month"
  periodStart:      date (YYYY-MM-DD)
  periodEnd:        date (YYYY-MM-DD)
  forecastedAt:     timestamp (ISO 8601)
  forecast: {
    totalHours:     float
    totalCycles:    integer
    avgFocusScore:  integer
    productiveDays: integer | null
  }
  actual: {
    totalHours:     float | null
    totalCycles:    integer | null
    avgFocusScore:  integer | null
    productiveDays: integer | null
  }
  accuracy:         float (0–100) | null
}
```

### 10.4 UserSettings

```
UserSettings {
  workDuration:           integer (seconds, default: 1500)
  shortBreakDuration:     integer (seconds, default: 300)
  longBreakDuration:      integer (seconds, default: 1200)
  cyclesBeforeLongBreak:  integer (default: 4)
  dailyCycleTarget:       integer (default: 8)
  weeklyHourGoal:         float | null (default: null)
}
```

---

## 11. UI/UX Requirements

### 11.1 Main Screen

Must display simultaneously:
- Active Pomodoro timer (large, prominent countdown)
- Timer controls: Start / Pause / Stop / Skip
- Cycle progress indicator (e.g., "Cycle 3 of 8")
- Today's Focus Score with category and day-over-day delta
- At least one active Smart Insight (when available)

### 11.2 Analytics Screen

Sections (in order):
1. **Performance Forecast** — Weekly + Monthly forecast panels side by side
2. **Focus Score History** — 30-day line chart + weekly/monthly averages
3. **Trend Analysis** — Focus Score projection, best days table
4. **Forecast Accuracy** — accuracy percentage from last completed period

### 11.3 Settings Screen

- Timer durations (work, short break, long break)
- Cycles before long break
- Daily cycle target
- Weekly hour goal (optional)

### 11.4 Visual Design Principles

- Score categories have consistent color mapping throughout the app:
  - 0–30: Red / `#E53935`
  - 31–50: Orange / `#FB8C00`
  - 51–70: Yellow / `#FDD835`
  - 71–85: Light Green / `#7CB342`
  - 86–100: Deep Green / `#2E7D32`
- The timer is always the largest visual element on the main screen
- Charts use a minimal style; no 3D effects, no decorative gradients
- Data-dense views use monospaced numbers for alignment

---

## 12. Success Metrics

### 12.1 Product Health (Qualitative)

- Users complete ≥3 full Pomodoro sessions in their first session
- Users return on day 2+ (7-day retention)
- Users reference the Analytics section at least once per week

### 12.2 Technical Health

- Zero data loss incidents (sessions must persist reliably)
- Timer accuracy within ±1 second per hour
- App startup < 3 seconds on target hardware
- No crashes under normal operation for 30 consecutive days

### 12.3 Feature Validation (Post-Launch)

- Focus Score changes meaningfully based on different session behaviors (validated by manual testing)
- Weekly forecast accuracy ≥ 75% on average after 4+ weeks of data
- Smart Insights fire for ≥ 80% of days with sufficient data

---

*Document owner: Product / Engineering*  
*Next review: After MVP completion*
