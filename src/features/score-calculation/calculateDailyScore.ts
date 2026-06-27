import { PomodoroSession } from '@/entities/session/types'
import { DailyFocusScore, getCategory } from '@/entities/daily-score/types'
import { UserSettings } from '@/entities/settings/types'
import { clamp } from '@/shared/lib/math'
import { today } from '@/shared/lib/dates'

export function calculateDailyScore(
  sessions: PomodoroSession[],
  settings: UserSettings,
): DailyFocusScore {
  const workSessions = sessions.filter((s) => s.sessionType === 'work')

  const totalCycles = workSessions.length
  const completedCycles = workSessions.filter((s) => s.completed).length
  const earlyStops = workSessions.filter((s) => s.earlyStop).length
  const skippedCycles = workSessions.filter((s) => s.skipped).length
  const interruptions = workSessions.reduce((sum, s) => sum + s.interruptions, 0)

  const totalActiveTime = workSessions.reduce((sum, s) => sum + s.activeTime, 0)
  const totalActualDuration = workSessions.reduce((sum, s) => sum + s.actualDuration, 0)
  const activeTimeRatio =
    totalActualDuration > 0 ? clamp(totalActiveTime / totalActualDuration, 0, 1) : 0

  // Longest continuous run: sessions with interruptions === 0 and completed, sorted by startedAt
  const sorted = [...workSessions].sort(
    (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
  )

  let longestContinuousMinutes = 0
  let currentRunSeconds = 0

  for (const session of sorted) {
    if (session.completed && session.interruptions === 0) {
      currentRunSeconds += session.actualDuration
      const minutes = currentRunSeconds / 60
      if (minutes > longestContinuousMinutes) {
        longestContinuousMinutes = minutes
      }
    } else {
      currentRunSeconds = 0
    }
  }

  const plannedCycleCompletion = clamp(completedCycles / settings.dailyCycleTarget, 0, 1)

  const positiveScore =
    (completedCycles / Math.max(totalCycles, 1)) * 30 +
    activeTimeRatio * 25 +
    plannedCycleCompletion * 25 +
    Math.min(longestContinuousMinutes / 90, 1) * 20

  const penalties =
    Math.min(interruptions / Math.max(totalCycles, 1) / 2, 1) * 15 +
    (earlyStops / Math.max(totalCycles, 1)) * 15 +
    (skippedCycles / Math.max(totalCycles, 1)) * 10

  const score = clamp(Math.round(positiveScore - penalties), 0, 100)

  return {
    date: today(),
    score,
    category: getCategory(score),
    completedCycles,
    totalCycles,
    activeTimeRatio,
    interruptions,
    earlyStops,
    skippedCycles,
    longestContinuousMinutes,
    plannedCycleCompletion,
  }
}
