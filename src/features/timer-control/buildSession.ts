import { PomodoroSession, ActiveCycle } from '@/entities/session/types'
import { formatDate } from '@/shared/lib/dates'

export function buildSession(cycle: ActiveCycle, completed: boolean, skipped = false): PomodoroSession {
  const actualDuration = Math.floor((Date.now() - cycle.startedAt) / 1000 - cycle.totalPausedMs / 1000)
  const activeTime = actualDuration - Math.floor(cycle.totalPausedMs / 1000)

  return {
    id: cycle.sessionId,
    date: formatDate(new Date(cycle.startedAt)),
    startedAt: new Date(cycle.startedAt).toISOString(),
    endedAt: new Date().toISOString(),
    plannedDuration: cycle.plannedDurationSec,
    actualDuration,
    activeTime,
    completed,
    skipped,
    earlyStop: !completed && !skipped,
    interruptions: cycle.interruptions,
    sessionType: cycle.sessionType,
  }
}
