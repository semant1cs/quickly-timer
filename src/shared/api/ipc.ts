import { invoke } from '@tauri-apps/api/core'
import { CMD } from './commands'
import type { PomodoroSession } from '@/entities/session/types'
import type { DailyFocusScore } from '@/entities/daily-score/types'
import type { ForecastRecord } from '@/entities/forecast/types'
import type { UserSettings } from '@/entities/settings/types'
import { DEFAULT_SETTINGS } from '@/entities/settings/types'

const isTauri = (): boolean =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window

// Sessions

export async function insertSession(session: PomodoroSession): Promise<void> {
  if (!isTauri()) return
  await invoke(CMD.INSERT_SESSION, { session })
}

export async function getSessionsByDate(date: string): Promise<PomodoroSession[]> {
  if (!isTauri()) return []
  return invoke<PomodoroSession[]>(CMD.GET_SESSIONS_BY_DATE, { date })
}

export async function getSessionsRange(from: string, to: string): Promise<PomodoroSession[]> {
  if (!isTauri()) return []
  return invoke<PomodoroSession[]>(CMD.GET_SESSIONS_RANGE, { from, to })
}

export async function finalizeIncompleteSessions(): Promise<void> {
  if (!isTauri()) return
  await invoke(CMD.FINALIZE_INCOMPLETE)
}

// Daily scores

export async function upsertDailyScore(score: DailyFocusScore): Promise<void> {
  if (!isTauri()) return
  await invoke(CMD.UPSERT_DAILY_SCORE, { score })
}

export async function getScoreByDate(date: string): Promise<DailyFocusScore | null> {
  if (!isTauri()) return null
  return invoke<DailyFocusScore | null>(CMD.GET_SCORE_BY_DATE, { date })
}

export async function getScoresRange(from: string, to: string): Promise<DailyFocusScore[]> {
  if (!isTauri()) return []
  return invoke<DailyFocusScore[]>(CMD.GET_SCORES_RANGE, { from, to })
}

// Forecasts

export async function saveForecast(record: ForecastRecord): Promise<void> {
  if (!isTauri()) return
  await invoke(CMD.SAVE_FORECAST, { record })
}

export async function getForecasts(period: 'week' | 'month'): Promise<ForecastRecord[]> {
  if (!isTauri()) return []
  return invoke<ForecastRecord[]>(CMD.GET_FORECASTS, { period })
}

export async function updateForecastActual(
  id: string,
  actualTotalHours: number | null,
  actualTotalCycles: number | null,
  actualAvgScore: number | null,
  actualProductiveDays: number | null,
  accuracy: number | null,
): Promise<void> {
  if (!isTauri()) return
  await invoke(CMD.UPDATE_FORECAST_ACTUAL, {
    id,
    actualTotalHours,
    actualTotalCycles,
    actualAvgScore,
    actualProductiveDays,
    accuracy,
  })
}

// Settings

export async function getSettings(): Promise<UserSettings> {
  if (!isTauri()) return { ...DEFAULT_SETTINGS }
  return invoke<UserSettings>(CMD.GET_SETTINGS)
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  if (!isTauri()) return
  await invoke(CMD.SAVE_SETTINGS, { settings })
}

// Notifications

export async function sendNotification(title: string, body: string): Promise<void> {
  if (!isTauri()) return
  await invoke(CMD.SEND_NOTIFICATION, { title, body })
}
