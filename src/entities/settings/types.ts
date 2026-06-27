export interface UserSettings {
  workDuration: number
  shortBreakDuration: number
  longBreakDuration: number
  cyclesBeforeLongBreak: number
  dailyCycleTarget: number
  weeklyHourGoal: number | null
}

export const DEFAULT_SETTINGS: UserSettings = {
  workDuration: 1500,
  shortBreakDuration: 300,
  longBreakDuration: 1200,
  cyclesBeforeLongBreak: 4,
  dailyCycleTarget: 8,
  weeklyHourGoal: null,
}
