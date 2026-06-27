<script setup lang="ts">
import { computed } from 'vue'
import { useForecastStore } from '@/shared/stores/forecastStore'

const forecastStore = useForecastStore()

const forecast = computed(() => forecastStore.monthlyForecast)

const hours = computed(() =>
  forecast.value !== null ? forecast.value.totalHours.toFixed(1) + 'h' : '—'
)

const cycles = computed(() =>
  forecast.value !== null ? String(forecast.value.totalCycles) : '—'
)

const score = computed(() =>
  forecast.value !== null ? String(forecast.value.avgFocusScore) : '—'
)

const productiveDays = computed(() =>
  forecast.value !== null && forecast.value.productiveDays !== null
    ? String(forecast.value.productiveDays)
    : '—'
)
</script>

<template>
  <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5">
    <!-- Header -->
    <p class="text-2xs font-semibold tracking-widest text-[#4A4A5A] uppercase select-none mb-3">
      Monthly Forecast
    </p>

    <p class="text-xs text-[#4A4A5A] italic mb-4 select-none">
      If you maintain pace:
    </p>

    <!-- Hours row -->
    <div class="flex items-center justify-between">
      <span class="text-2xs font-semibold tracking-widest text-[#4A4A5A] uppercase select-none">
        Hours
      </span>
      <span class="num-md text-[#C4C4D4] font-mono font-semibold">
        {{ hours }}
      </span>
    </div>

    <!-- Divider -->
    <div class="my-3 h-px bg-[#2E2E3A]" />

    <!-- Cycles row -->
    <div class="flex items-center justify-between">
      <span class="text-2xs font-semibold tracking-widest text-[#4A4A5A] uppercase select-none">
        Cycles
      </span>
      <span class="num-md text-[#C4C4D4] font-mono font-semibold">
        {{ cycles }}
      </span>
    </div>

    <!-- Divider -->
    <div class="my-3 h-px bg-[#2E2E3A]" />

    <!-- Score row -->
    <div class="flex items-center justify-between">
      <span class="text-2xs font-semibold tracking-widest text-[#4A4A5A] uppercase select-none">
        Score
      </span>
      <span class="num-md text-[#C4C4D4] font-mono font-semibold">
        {{ score }}
      </span>
    </div>

    <!-- Divider -->
    <div class="my-3 h-px bg-[#2E2E3A]" />

    <!-- Productive Days row -->
    <div class="flex items-center justify-between">
      <span class="text-2xs font-semibold tracking-widest text-[#4A4A5A] uppercase select-none">
        Productive Days
      </span>
      <span class="num-md text-[#C4C4D4] font-mono font-semibold">
        {{ productiveDays }}
      </span>
    </div>
  </div>
</template>
