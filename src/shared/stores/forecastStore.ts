import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ForecastRecord, ForecastValues } from '@/entities/forecast/types'
import * as ipc from '@/shared/api/ipc'

export const useForecastStore = defineStore('forecast', () => {
  const weeklyForecast = ref<ForecastValues | null>(null)
  const monthlyForecast = ref<ForecastValues | null>(null)
  const forecastRecords = ref<ForecastRecord[]>([])
  const isLoading = ref(false)
  const _sufficientDataFlag = ref(false)

  const latestAccuracy = computed<number | null>(() => {
    const withAccuracy = forecastRecords.value
      .filter((r) => r.accuracy !== null)
      .slice()
      .sort((a, b) => {
        const aTime = new Date(a.periodEnd).getTime()
        const bTime = new Date(b.periodEnd).getTime()
        return bTime - aTime
      })

    if (withAccuracy.length === 0) return null
    return withAccuracy[0].accuracy
  })

  const hasSufficientData = computed<boolean>(() => {
    return _sufficientDataFlag.value || forecastRecords.value.length >= 1
  })

  async function loadRecords(): Promise<void> {
    isLoading.value = true
    try {
      const [weekData, monthData] = await Promise.all([
        ipc.getForecasts('week'),
        ipc.getForecasts('month'),
      ])

      const merged: ForecastRecord[] = [...(weekData ?? []), ...(monthData ?? [])]

      const seen = new Set<string | number>()
      const deduped: ForecastRecord[] = []
      for (const record of merged) {
        if (!seen.has(record.id)) {
          seen.add(record.id)
          deduped.push(record)
        }
      }

      deduped.sort((a, b) => {
        const aTime = new Date(a.periodStart).getTime()
        const bTime = new Date(b.periodStart).getTime()
        return bTime - aTime
      })

      forecastRecords.value = deduped
    } finally {
      isLoading.value = false
    }
  }

  function setWeeklyForecast(values: ForecastValues): void {
    weeklyForecast.value = values
  }

  function setMonthlyForecast(values: ForecastValues): void {
    monthlyForecast.value = values
  }

  function setSufficientData(flag: boolean): void {
    _sufficientDataFlag.value = flag
  }

  function addRecord(record: ForecastRecord): void {
    const index = forecastRecords.value.findIndex((r) => r.id === record.id)
    if (index !== -1) {
      forecastRecords.value[index] = record
    } else {
      forecastRecords.value.unshift(record)
    }
  }

  return {
    weeklyForecast,
    monthlyForecast,
    forecastRecords,
    isLoading,
    _sufficientDataFlag,
    latestAccuracy,
    hasSufficientData,
    loadRecords,
    setWeeklyForecast,
    setMonthlyForecast,
    setSufficientData,
    addRecord,
  }
})
