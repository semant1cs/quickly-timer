<script setup lang="ts">
import { useForecastStore } from '@/shared/stores/forecastStore'
import WeeklyForecast from '@/widgets/ForecastWidget/WeeklyForecast.vue'
import MonthlyForecast from '@/widgets/ForecastWidget/MonthlyForecast.vue'
import ScoreChart from '@/widgets/HistoryWidget/ScoreChart.vue'
import AverageCards from '@/widgets/HistoryWidget/AverageCards.vue'
import BestDaysTable from '@/widgets/HistoryWidget/BestDaysTable.vue'

const forecastStore = useForecastStore()
</script>

<template>
  <div class="px-10 py-10 max-w-[780px] mx-auto flex flex-col gap-8">

    <!-- Section 1: Performance Forecast -->
    <section class="flex flex-col gap-4">
      <p class="section-label">Performance Forecast</p>
      <div class="grid grid-cols-2 gap-4">
        <WeeklyForecast />
        <MonthlyForecast />
      </div>
    </section>

    <!-- Section 2: Focus Score History -->
    <section class="flex flex-col gap-4">
      <p class="section-label">Focus Score History</p>
      <ScoreChart />
      <AverageCards />
    </section>

    <!-- Section 3: Best Days -->
    <section class="flex flex-col gap-4">
      <p class="section-label">Best Days</p>
      <BestDaysTable />
    </section>

  </div>
</template>
