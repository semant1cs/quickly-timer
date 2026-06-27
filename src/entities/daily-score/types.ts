export type ScoreCategory =
  | 'very_distracted'
  | 'low_focus'
  | 'good'
  | 'highly_focused'
  | 'deep_work'

export interface ScoreFactors {
  completedCycles: number
  totalCycles: number
  activeTimeRatio: number
  interruptions: number
  earlyStops: number
  skippedCycles: number
  longestContinuousMinutes: number
  plannedCycleCompletion: number
}

export interface DailyFocusScore {
  date: string
  score: number
  category: ScoreCategory
  completedCycles: number
  totalCycles: number
  activeTimeRatio: number
  interruptions: number
  earlyStops: number
  skippedCycles: number
  longestContinuousMinutes: number
  plannedCycleCompletion: number
}

export function getCategory(score: number): ScoreCategory {
  if (score <= 30) return 'very_distracted'
  if (score <= 50) return 'low_focus'
  if (score <= 70) return 'good'
  if (score <= 85) return 'highly_focused'
  return 'deep_work'
}

export const CATEGORY_LABELS: Record<ScoreCategory, string> = {
  very_distracted: 'Very Distracted',
  low_focus: 'Low Focus',
  good: 'Good',
  highly_focused: 'Highly Focused',
  deep_work: 'Deep Work',
}

export const CATEGORY_COLORS = {
  very_distracted: { surface: '#2A1418', muted: '#6B2530', default: '#E5404F', bright: '#FF6B77' },
  low_focus:       { surface: '#261B10', muted: '#7A4210', default: '#E8821A', bright: '#FFB057' },
  good:            { surface: '#221F0A', muted: '#6B5C10', default: '#D4A820', bright: '#F5CC40' },
  highly_focused:  { surface: '#0F1E14', muted: '#2A6040', default: '#4DA86A', bright: '#76D494' },
  deep_work:       { surface: '#0B1C13', muted: '#1A5235', default: '#2D8C57', bright: '#4DBF83' },
} as const
