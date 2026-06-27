import { DailyFocusScore } from '@/entities/daily-score/types'
import { PomodoroSession } from '@/entities/session/types'
import { UserSettings } from '@/entities/settings/types'
import { ForecastValues } from '@/entities/forecast/types'
import { startOfWeek, endOfWeek, formatDate } from '@/shared/lib/dates'
import { weightedAverage, round } from '@/shared/lib/math'

export function computeWeeklyForecast(
  history: DailyFocusScore[],
  recentSessions: PomodoroSession[],
  settings: UserSettings,
): ForecastValues | null {
  if (history.length < 2) return null

  const now = new Date()
  const weekStart = formatDate(startOfWeek(now))
  const weekEnd = formatDate(endOfWeek(now))

  // Split history into this week and last 7 days baseline
  const thisWeekScores = history.filter((d) => d.date >= weekStart && d.date <= weekEnd)
  const last7Scores = history.slice(-7)

  const daysCompleted = thisWeekScores.length
  const daysRemaining = 7 - daysCompleted

  // Weighted average of last 7 scores with increasing weights [1..7]
  const last7Values = last7Scores.map((d) => d.score)
  const last7Weights = last7Scores.map((_, i) => i + 1)
  const avgDailyScore = weightedAverage(last7Values, last7Weights)

  // Compute per-day stats from recentSessions over the last 7 days
  const sevenDaysAgo = new Date(now)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
  const sevenDaysAgoStr = formatDate(sevenDaysAgo)

  const sessionsByDay = new Map<string, { cycles: number; activeTime: number }>()
  for (const session of recentSessions) {
    if (session.date < sevenDaysAgoStr || session.sessionType !== 'work') continue
    const existing = sessionsByDay.get(session.date) ?? { cycles: 0, activeTime: 0 }
    existing.cycles += 1
    existing.activeTime += session.activeTime
    sessionsByDay.set(session.date, existing)
  }

  const dayCount = sessionsByDay.size || 1
  let totalCyclesLast7 = 0
  let totalActiveTimeLast7 = 0
  for (const day of sessionsByDay.values()) {
    totalCyclesLast7 += day.cycles
    totalActiveTimeLast7 += day.activeTime
  }
  const avgDailyCycles = totalCyclesLast7 / dayCount
  const avgDailyHours = totalActiveTimeLast7 / dayCount / 3600

  // This week totals so far
  const thisWeekDates = new Set(thisWeekScores.map((d) => d.date))
  let thisWeekCycles = 0
  let thisWeekActiveTime = 0
  for (const session of recentSessions) {
    if (!thisWeekDates.has(session.date) && !(session.date >= weekStart && session.date <= weekEnd)) continue
    if (session.sessionType !== 'work') continue
    if (session.date >= weekStart && session.date <= weekEnd) {
      thisWeekCycles += 1
      thisWeekActiveTime += session.activeTime
    }
  }
  const thisWeekHours = thisWeekActiveTime / 3600

  // Forecast score: weighted blend of this-week average (weight = daysCompleted) and baseline (weight = daysRemaining)
  let forecastedScore: number
  if (daysCompleted > 0) {
    const thisWeekAvg = thisWeekScores.reduce((sum, d) => sum + d.score, 0) / daysCompleted
    forecastedScore = weightedAverage([thisWeekAvg, avgDailyScore], [daysCompleted, daysRemaining])
  } else {
    forecastedScore = avgDailyScore
  }

  const forecastedCycles = thisWeekCycles + avgDailyCycles * daysRemaining
  const forecastedHours = thisWeekHours + avgDailyHours * daysRemaining

  return {
    totalHours: round(forecastedHours, 1),
    totalCycles: Math.round(forecastedCycles),
    avgFocusScore: Math.round(forecastedScore),
    productiveDays: null,
  }
}
