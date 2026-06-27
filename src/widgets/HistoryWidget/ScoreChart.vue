<script setup lang="ts">
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  type TooltipItem,
} from 'chart.js'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import { CATEGORY_COLORS, getCategory } from '@/entities/daily-score/types'

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip)

const store = useFocusScoreStore()

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatShortDate(isoDate: string): string {
  const [, monthStr, dayStr] = isoDate.split('-')
  const month = parseInt(monthStr, 10) - 1
  const day = parseInt(dayStr, 10)
  return `${MONTH_NAMES[month]} ${day}`
}

const lineColor = computed<string>(() => {
  const scores = store.chartData.scores
  if (scores.length === 0) return CATEGORY_COLORS.good.default
  const latestScore = scores[scores.length - 1]
  const category = getCategory(latestScore)
  return CATEGORY_COLORS[category].default
})

const fillColor = computed<string>(() => {
  const scores = store.chartData.scores
  if (scores.length === 0) return CATEGORY_COLORS.good.muted + '33'
  const latestScore = scores[scores.length - 1]
  const category = getCategory(latestScore)
  // muted color at 20% opacity — append '33' hex (= 0.2 * 255 ≈ 51 = 0x33)
  return CATEGORY_COLORS[category].muted + '33'
})

const chartData = computed(() => ({
  labels: store.chartData.labels.map(formatShortDate),
  datasets: [
    {
      data: store.chartData.scores,
      borderColor: lineColor.value,
      backgroundColor: fillColor.value,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      borderWidth: 2,
    },
  ],
}))

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      enabled: true,
      backgroundColor: '#22222E',
      borderColor: '#2E2E3A',
      borderWidth: 1,
      titleColor: '#6B6B80',
      bodyColor: '#C4C4D4',
      padding: 8,
      callbacks: {
          title: (items: TooltipItem<'line'>[]) => items[0]?.label ?? '',
          label: (item: TooltipItem<'line'>) => `Score: ${item.parsed.y ?? 0}`,
        },
    },
  },
  scales: {
    x: {
      grid: {
        color: '#2E2E3A',
        borderDash: [4, 4],
      },
      border: {
        display: false,
        dash: [4, 4],
      },
      ticks: {
        color: '#6B6B80',
        font: {
          size: 10,
        },
        maxRotation: 0,
        autoSkip: true,
        maxTicksLimit: 8,
      },
    },
    y: {
      min: 0,
      max: 100,
      grid: {
        color: '#2E2E3A',
        borderDash: [4, 4],
      },
      border: {
        display: false,
        dash: [4, 4],
      },
      ticks: {
        color: '#6B6B80',
        font: {
          size: 10,
        },
        stepSize: 25,
      },
    },
  },
}))
</script>

<template>
  <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5">
    <p class="text-xs font-semibold uppercase tracking-widest text-[#4A4A5A] mb-4 select-none">
      30-Day Focus Score
    </p>
    <div style="height: 160px">
      <Line :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>
