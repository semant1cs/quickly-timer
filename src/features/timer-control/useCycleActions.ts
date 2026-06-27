import { ref } from 'vue'
import { useTimerStore } from '@/shared/stores/timerStore'
import { useSessionStore } from '@/shared/stores/sessionStore'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import { useForecastStore } from '@/shared/stores/forecastStore'
import { useInsightsStore } from '@/shared/stores/insightsStore'
import { useSettingsStore } from '@/shared/stores/settingsStore'
import * as ipc from '@/shared/api/ipc'
import { buildSession } from './buildSession'
import { calculateDailyScore } from '@/features/score-calculation/calculateDailyScore'
import { computeWeeklyForecast } from '@/features/forecast-engine/weeklyForecast'
import { computeMonthlyForecast } from '@/features/forecast-engine/monthlyForecast'
import { generateInsights } from '@/features/smart-insights/generateInsights'
import { generateId } from '@/shared/lib/uuid'
import { today } from '@/shared/lib/dates'
import type { SessionType } from '@/entities/session/types'

export function useCycleActions() {
  const timer = useTimerStore()
  const sessions = useSessionStore()
  const focusScore = useFocusScoreStore()
  const forecast = useForecastStore()
  const insights = useInsightsStore()
  const settingsStore = useSettingsStore()

  const nextCycleType = ref<SessionType>('work')

  function _resolveNextCycleType(cycleNumber: number): SessionType {
    const cyclesBeforeLongBreak = settingsStore.settings.cyclesBeforeLongBreak
    if (cycleNumber > 0 && cycleNumber % cyclesBeforeLongBreak === 0) {
      return 'long_break'
    }
    return 'short_break'
  }

  function _getDurationSec(sessionType: SessionType): number {
    const s = settingsStore.settings
    if (sessionType === 'work') return s.workDuration
    if (sessionType === 'short_break') return s.shortBreakDuration
    return s.longBreakDuration
  }

  function startCycle(sessionType: SessionType, cycleNumber: number): void {
    const plannedDurationSec = _getDurationSec(sessionType)

    timer.initCycle({
      sessionId: generateId(),
      sessionType,
      state: 'running',
      startedAt: Date.now(),
      pausedAt: null,
      totalPausedMs: 0,
      interruptions: 0,
      plannedDurationSec,
      remainingSec: plannedDurationSec,
      cycleNumber,
    })

    timer.startTick()

    nextCycleType.value =
      sessionType === 'work' ? _resolveNextCycleType(cycleNumber) : 'work'
  }

  function pauseCycle(): void {
    timer.pause()
  }

  function resumeCycle(): void {
    timer.resume()
  }

  async function stopCycle(completed: boolean, skipped = false): Promise<void> {
    const cycle = timer.activeCycle
    if (!cycle) return

    const session = buildSession(cycle, completed, skipped)

    timer.clearCycle()

    await ipc.insertSession(session)
    sessions.addSession(session)

    if (session.sessionType === 'work') {
      const newScore = calculateDailyScore(sessions.todayWorkSessions, settingsStore.settings)
      await ipc.upsertDailyScore(newScore)
      focusScore.setToday(newScore)

      const weeklyValues = computeWeeklyForecast(
        focusScore.history,
        sessions.recentSessions,
        settingsStore.settings,
      )
      if (weeklyValues !== null) {
        forecast.setWeeklyForecast(weeklyValues)
      }

      const monthlyValues = computeMonthlyForecast(
        focusScore.history,
        sessions.recentSessions,
        settingsStore.settings,
      )
      if (monthlyValues !== null) {
        forecast.setMonthlyForecast(monthlyValues)
      }

      const newInsights = generateInsights({
        todayScore: focusScore.todayScore,
        weeklyAverage: focusScore.weeklyAverage,
        history: focusScore.history,
        weeklyForecast: forecast.weeklyForecast,
        recentSessions: sessions.recentSessions,
        settings: settingsStore.settings,
      })
      insights.setInsights(newInsights)
    }

    if (completed && session.sessionType === 'work') {
      const nextType = nextCycleType.value
      const nextNumber = cycle.cycleNumber + 1
      setTimeout(() => {
        startCycle(nextType, nextNumber)
      }, 500)
    }
  }

  async function skipCycle(): Promise<void> {
    const cycle = timer.activeCycle
    if (!cycle) return

    const nextType = nextCycleType.value
    const nextNumber = cycle.cycleNumber + 1

    await stopCycle(false, true)

    startCycle(nextType, nextNumber)
  }

  return {
    nextCycleType,
    startCycle,
    pauseCycle,
    resumeCycle,
    stopCycle,
    skipCycle,
  }
}
