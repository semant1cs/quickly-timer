import { DailyFocusScore } from '@/entities/daily-score/types'
import { ForecastValues } from '@/entities/forecast/types'
import { UserSettings } from '@/entities/settings/types'
import { PomodoroSession } from '@/entities/session/types'

export interface InsightContext {
  todayScore: DailyFocusScore | null
  weeklyAverage: number | null
  history: DailyFocusScore[]
  weeklyForecast: ForecastValues | null
  recentSessions: PomodoroSession[]
  settings: UserSettings
}

function getMondayOf(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + diff)
  return d
}

function toDateOnly(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function generateInsights(ctx: InsightContext): string[] {
  const { weeklyAverage, history, weeklyForecast, recentSessions, settings } = ctx
  const insights: string[] = []

  const now = new Date()
  const monday = getMondayOf(now)

  // Compute lastWeekAvg: entries whose date falls in [monday-14d, monday-7d)
  const twoWeeksAgo = new Date(monday)
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14)
  const oneWeekAgo = new Date(monday)
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

  const lastWeekEntries = history.filter(d => {
    const dt = toDateOnly(d.date)
    return dt >= twoWeeksAgo && dt < oneWeekAgo
  })
  const lastWeekAvg =
    lastWeekEntries.length > 0
      ? lastWeekEntries.reduce((sum, d) => sum + d.score, 0) / lastWeekEntries.length
      : null

  // Compute thisWeekHours from recentSessions with date >= monday
  const thisWeekHours =
    recentSessions
      .filter(s => {
        const dt = toDateOnly(s.date)
        return dt >= monday && s.sessionType === 'work'
      })
      .reduce((sum, s) => sum + s.activeTime, 0) / 3600

  // INS-01: Best week in last N weeks
  if (weeklyForecast && history.length >= 7) {
    // Build 4-week averages from history (each week prior to current week)
    const weekAverages: number[] = []
    for (let w = 1; w <= 4; w++) {
      const weekStart = new Date(monday)
      weekStart.setDate(weekStart.getDate() - w * 7)
      const weekEnd = new Date(monday)
      weekEnd.setDate(weekEnd.getDate() - (w - 1) * 7)
      const entries = history.filter(d => {
        const dt = toDateOnly(d.date)
        return dt >= weekStart && dt < weekEnd
      })
      if (entries.length > 0) {
        const avg = entries.reduce((sum, d) => sum + d.score, 0) / entries.length
        weekAverages.push(avg)
      }
    }
    if (weekAverages.length > 0) {
      const maxPastAvg = Math.max(...weekAverages)
      if (weeklyForecast.avgFocusScore > maxPastAvg) {
        const nWeeks = weekAverages.length
        insights.push(`This week is on track to be your best in the past ${nWeeks} week${nWeeks !== 1 ? 's' : ''}.`)
      }
    }
  }

  // INS-02: Score rose >= 10% vs last week
  if (insights.length < 4 && weeklyAverage != null && lastWeekAvg != null && weeklyAverage > lastWeekAvg * 1.10) {
    const pct = Math.round(((weeklyAverage - lastWeekAvg) / lastWeekAvg) * 100)
    insights.push(`Your Focus Score rose ${pct}% compared to last week.`)
  }

  // INS-03: Weekly hour goal not yet reached
  if (insights.length < 4 && settings.weeklyHourGoal != null) {
    const goal = settings.weeklyHourGoal
    const remaining = goal - thisWeekHours
    if (thisWeekHours < goal && remaining > 0) {
      const remainingRounded = Math.round(remaining * 10) / 10
      const goalRounded = Math.round(goal * 10) / 10
      insights.push(`You have ${remainingRounded}h remaining to reach your ${goalRounded}h goal.`)
    }
  }

  // INS-04: Weekly hour goal reached
  if (insights.length < 4 && settings.weeklyHourGoal != null && thisWeekHours >= settings.weeklyHourGoal) {
    const goalRounded = Math.round(settings.weeklyHourGoal * 10) / 10
    insights.push(`You have reached your weekly goal of ${goalRounded}h.`)
  }

  // INS-05: On track for weekly cycle target (forecast probability >= 75%)
  if (insights.length < 4 && weeklyForecast != null && settings.dailyCycleTarget > 0) {
    const weeklyTarget = settings.dailyCycleTarget * 7
    const probability = (weeklyForecast.totalCycles / weeklyTarget) * 100
    if (probability >= 75) {
      insights.push('On track to complete your weekly cycle target.')
    }
  }

  // INS-06: Score dropped >= 10% vs last week
  if (insights.length < 4 && weeklyAverage != null && lastWeekAvg != null && weeklyAverage < lastWeekAvg * 0.90) {
    const pct = Math.round(((lastWeekAvg - weeklyAverage) / lastWeekAvg) * 100)
    insights.push(`Your Focus Score dropped ${pct}% this week. Tomorrow is a fresh start.`)
  }

  return insights.slice(0, 4)
}
