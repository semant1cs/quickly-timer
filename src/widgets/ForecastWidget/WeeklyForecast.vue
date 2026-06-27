<script setup lang="ts">
import { computed } from 'vue'
import { useForecastStore } from '@/shared/stores/forecastStore'
import { CATEGORY_COLORS, getCategory } from '@/entities/daily-score/types'
import InsufficientData from '@/shared/ui/InsufficientData.vue'

const forecastStore = useForecastStore()

const hasSufficientData = computed(() => forecastStore.hasSufficientData)
const weeklyForecast = computed(() => forecastStore.weeklyForecast)
const latestAccuracy = computed(() => forecastStore.latestAccuracy)

const hours = computed(() => {
  const val = weeklyForecast.value?.totalHours
  return val != null ? val.toFixed(1) + 'h' : '—'
})

const cycles = computed(() => {
  const val = weeklyForecast.value?.totalCycles
  return val != null ? String(val) : '—'
})

const score = computed(() => {
  const val = weeklyForecast.value?.avgFocusScore
  return val != null ? val.toFixed(1) : '—'
})

const scoreCategory = computed(() => {
  const val = weeklyForecast.value?.avgFocusScore
  return val != null ? getCategory(val) : null
})

const scoreColor = computed(() =>
  scoreCategory.value ? CATEGORY_COLORS[scoreCategory.value].default : '#F2F2F5'
)

const accuracyDisplay = computed(() => {
  const val = latestAccuracy.value
  return val != null ? (val * 100).toFixed(1) + '%' : null
})
</script>

<template>
  <InsufficientData v-if="!hasSufficientData" />

  <div
    v-else
    class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5 flex flex-col gap-4"
  >
    <!-- Header -->
    <div class="flex items-baseline justify-between gap-2">
      <span class="text-md font-semibold text-[#F2F2F5]">Weekly Forecast</span>
      <span class="text-xs italic text-[#6B6B80]">If you maintain your pace</span>
    </div>

    <!-- Metrics -->
    <div class="flex flex-col">
      <!-- Hours row -->
      <div class="flex items-center gap-3 py-3">
        <span class="text-base select-none">⏱</span>
        <span class="flex-1 text-sm text-[#9898AC]">Focus Hours</span>
        <span class="num-md text-[#F2F2F5]">{{ hours }}</span>
      </div>

      <!-- Divider -->
      <div class="h-px bg-[#2E2E3A]" />

      <!-- Cycles row -->
      <div class="flex items-center gap-3 py-3">
        <span class="text-base select-none">◎</span>
        <span class="flex-1 text-sm text-[#9898AC]">Cycles</span>
        <span class="num-md text-[#F2F2F5]">{{ cycles }}</span>
      </div>

      <!-- Divider -->
      <div class="h-px bg-[#2E2E3A]" />

      <!-- Score row -->
      <div class="flex items-center gap-3 py-3">
        <span class="text-base select-none">◈</span>
        <span class="flex-1 text-sm text-[#9898AC]">Focus Score</span>
        <span class="num-md" :style="{ color: scoreColor }">{{ score }}</span>
      </div>
    </div>

    <!-- Footer -->
    <div
      v-if="latestAccuracy !== null"
      class="flex items-center justify-between pt-1 border-t border-[#2E2E3A]"
    >
      <span class="text-xs text-[#6B6B80]">Forecast Accuracy</span>
      <span class="text-xs font-medium text-[#7C8EFF]">{{ accuracyDisplay }}</span>
    </div>
  </div>
</template>
