import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DailyFocusScore } from '@/entities/daily-score/types'
import * as ipc from '@/shared/api/ipc'

export const useFocusScoreStore = defineStore('focusScore', () => {
  // State
  const todayScore = ref<DailyFocusScore | null>(null)
  const history = ref<DailyFocusScore[]>([])
  const isLoading = ref(false)

  // Computed
  const yesterdayScore = computed<DailyFocusScore | undefined>(() => {
    if (!todayScore.value) return undefined
    const todayDate = todayScore.value.date
    return [...history.value]
      .filter((entry) => entry.date < todayDate)
      .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))[0]
  })

  const dayOverDayDelta = computed<number | null>(() => {
    if (!yesterdayScore.value || yesterdayScore.value.score === 0) return null
    if (!todayScore.value) return null
    const delta =
      ((todayScore.value.score - yesterdayScore.value.score) /
        yesterdayScore.value.score) *
      100
    return Math.round(delta)
  })

  const weeklyAverage = computed<number | null>(() => {
    if (history.value.length === 0) return null
    const last7 = [...history.value]
      .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))
      .slice(0, 7)
    const sum = last7.reduce((acc, entry) => acc + entry.score, 0)
    return Math.round(sum / last7.length)
  })

  const monthlyAverage = computed<number | null>(() => {
    if (history.value.length === 0) return null
    const sum = history.value.reduce((acc, entry) => acc + entry.score, 0)
    return Math.round(sum / history.value.length)
  })

  const bestDays = computed<DailyFocusScore[]>(() => {
    return [...history.value]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
  })

  const chartData = computed<{ labels: string[]; scores: number[] }>(() => {
    const sorted = [...history.value].sort((a, b) =>
      a.date < b.date ? -1 : a.date > b.date ? 1 : 0
    )
    return {
      labels: sorted.map((entry) => entry.date),
      scores: sorted.map((entry) => entry.score),
    }
  })

  // Actions
  async function loadToday(date: string): Promise<void> {
    isLoading.value = true
    try {
      todayScore.value = await ipc.getScoreByDate(date)
    } finally {
      isLoading.value = false
    }
  }

  async function loadHistory(from: string, to: string): Promise<void> {
    isLoading.value = true
    try {
      history.value = await ipc.getScoresRange(from, to)
    } finally {
      isLoading.value = false
    }
  }

  function setToday(score: DailyFocusScore): void {
    todayScore.value = score

    const index = history.value.findIndex((entry) => entry.date === score.date)
    if (index !== -1) {
      history.value[index] = score
    } else {
      history.value.push(score)
      history.value.sort((a, b) =>
        a.date < b.date ? -1 : a.date > b.date ? 1 : 0
      )
    }
  }

  return {
    // State
    todayScore,
    history,
    isLoading,
    // Computed
    yesterdayScore,
    dayOverDayDelta,
    weeklyAverage,
    monthlyAverage,
    bestDays,
    chartData,
    // Actions
    loadToday,
    loadHistory,
    setToday,
  }
})
