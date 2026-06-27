export type SessionType = 'work' | 'short_break' | 'long_break'

export interface PomodoroSession {
  id: string
  date: string
  startedAt: string
  endedAt: string | null
  plannedDuration: number
  actualDuration: number
  activeTime: number
  completed: boolean
  skipped: boolean
  earlyStop: boolean
  interruptions: number
  sessionType: SessionType
}

export interface ActiveCycle {
  sessionId: string
  sessionType: SessionType
  state: 'idle' | 'running' | 'paused'
  startedAt: number
  pausedAt: number | null
  totalPausedMs: number
  interruptions: number
  plannedDurationSec: number
  remainingSec: number
  cycleNumber: number
}
