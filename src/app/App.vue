<script setup lang="ts">
import { onMounted } from 'vue'
import { useSettingsStore } from '@/shared/stores/settingsStore'
import { useSessionStore } from '@/shared/stores/sessionStore'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import { useForecastStore } from '@/shared/stores/forecastStore'
import { useInsightsStore } from '@/shared/stores/insightsStore'
import { today, subDays, formatDate, startOfWeek } from '@/shared/lib/dates'
import { computeWeeklyForecast } from '@/features/forecast-engine/weeklyForecast'
import { computeMonthlyForecast } from '@/features/forecast-engine/monthlyForecast'
import { generateInsights } from '@/features/smart-insights/generateInsights'
import * as ipc from '@/shared/api/ipc'
import AppSidebar from '@/widgets/AppSidebar/AppSidebar.vue'

const settingsStore = useSettingsStore()
const sessionStore = useSessionStore()
const focusScoreStore = useFocusScoreStore()
const forecastStore = useForecastStore()
const insightsStore = useInsightsStore()

onMounted(async () => {
  const todayStr = today()
  const thirtyDaysAgo = formatDate(subDays(new Date(), 30))
  const weekStart = formatDate(startOfWeek(new Date()))

  await settingsStore.load()
  await sessionStore.loadToday(todayStr)
  await sessionStore.loadRecent(thirtyDaysAgo, todayStr)
  await focusScoreStore.loadToday(todayStr)
  await focusScoreStore.loadHistory(thirtyDaysAgo, todayStr)
  await forecastStore.loadRecords()

  await ipc.finalizeIncompleteSessions()

  const hasSufficient = focusScoreStore.history.length >= 2
  forecastStore.setSufficientData(hasSufficient)

  if (hasSufficient) {
    const wf = computeWeeklyForecast(focusScoreStore.history, sessionStore.recentSessions, settingsStore.settings)
    const mf = computeMonthlyForecast(focusScoreStore.history, sessionStore.recentSessions, settingsStore.settings)
    if (wf) forecastStore.setWeeklyForecast(wf)
    if (mf) forecastStore.setMonthlyForecast(mf)
  }

  const newInsights = generateInsights({
    todayScore: focusScoreStore.todayScore,
    weeklyAverage: focusScoreStore.weeklyAverage,
    history: focusScoreStore.history,
    weeklyForecast: forecastStore.weeklyForecast,
    recentSessions: sessionStore.recentSessions,
    settings: settingsStore.settings,
  })
  insightsStore.setInsights(newInsights)
})
</script>

<template>
  <div class="flex h-screen w-screen overflow-hidden bg-[#14141C]">
    <AppSidebar />
    <main class="flex-1 overflow-y-auto">
      <router-view />
    </main>
  </div>
</template>
