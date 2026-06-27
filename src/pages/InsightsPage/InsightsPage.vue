<script setup lang="ts">
import { computed } from 'vue'
import { useInsightsStore } from '@/shared/stores/insightsStore'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import { useForecastStore } from '@/shared/stores/forecastStore'
import { useSettingsStore } from '@/shared/stores/settingsStore'
import { useSessionStore } from '@/shared/stores/sessionStore'
import InsufficientData from '@/shared/ui/InsufficientData.vue'
import { startOfWeek, formatDate } from '@/shared/lib/dates'
import { CATEGORY_LABELS } from '@/entities/daily-score/types'

const insightsStore = useInsightsStore()
const focusScoreStore = useFocusScoreStore()
const forecastStore = useForecastStore()
const settingsStore = useSettingsStore()
const sessionStore = useSessionStore()

// Gate: need at least 2 days of history
const hasSufficientData = computed(() => focusScoreStore.history.length >= 2)

// ── THIS WEEK ────────────────────────────────────────────────────────────────

// Monday of current week as "YYYY-MM-DD"
const mondayStr = computed(() => formatDate(startOfWeek(new Date())))

// Actual focus hours this week (work sessions only, date >= Monday)
const actualHoursThisWeek = computed(() => {
  const monday = mondayStr.value
  const totalSeconds = sessionStore.recentSessions
    .filter(s => s.sessionType === 'work' && s.date >= monday)
    .reduce((sum, s) => sum + s.activeTime, 0)
  return totalSeconds / 3600
})

// Weekly hour goal from settings
const weeklyHourGoal = computed(() => settingsStore.settings.weeklyHourGoal)

// Insight buckets by INS code keywords/content
// INS-01: "best in the past"
// INS-02: "Focus Score rose"
// INS-06: "Focus Score dropped"
const momentumInsights = computed(() =>
  insightsStore.insights.filter(
    i =>
      i.includes('best in the past') ||
      i.includes('Focus Score rose') ||
      i.includes('Focus Score dropped')
  )
)

// INS-03: "remaining to reach" / INS-04: "reached your weekly goal"
const goalInsight = computed(() =>
  insightsStore.insights.find(
    i => i.includes('remaining to reach') || i.includes('reached your weekly goal')
  ) ?? null
)

// INS-05: "On track to complete"
const forecastInsight = computed(() =>
  insightsStore.insights.find(i => i.includes('On track to complete')) ?? null
)

// Progress bar
const progressPercent = computed(() => {
  if (!weeklyHourGoal.value) return 0
  return Math.min((actualHoursThisWeek.value / weeklyHourGoal.value) * 100, 100)
})

const actualHoursDisplay = computed(() => Math.round(actualHoursThisWeek.value * 10) / 10)
const goalHoursDisplay = computed(() => weeklyHourGoal.value ? Math.round(weeklyHourGoal.value * 10) / 10 : 0)

// ── PREVIOUS WEEKS ───────────────────────────────────────────────────────────

interface WeekSummary {
  weekLabel: string   // "Week of Mon DD MMM"
  avgScore: number
  entryCount: number
  topCategory: string
}

function getMonday(date: Date): Date {
  return startOfWeek(date)
}

function formatWeekLabel(monday: Date): string {
  return monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function toDateOnly(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const previousWeekSummaries = computed<WeekSummary[]>(() => {
  const now = new Date()
  const thisMonday = getMonday(now)

  const weeks: WeekSummary[] = []

  for (let w = 1; w <= 2; w++) {
    const weekStart = new Date(thisMonday)
    weekStart.setDate(weekStart.getDate() - w * 7)
    const weekEnd = new Date(thisMonday)
    weekEnd.setDate(weekEnd.getDate() - (w - 1) * 7)

    const entries = focusScoreStore.history.filter(d => {
      const dt = toDateOnly(d.date)
      return dt >= weekStart && dt < weekEnd
    })

    if (entries.length === 0) continue

    const avgScore = Math.round(
      entries.reduce((sum, d) => sum + d.score, 0) / entries.length
    )

    // Most frequent category
    const categoryCounts: Record<string, number> = {}
    for (const e of entries) {
      categoryCounts[e.category] = (categoryCounts[e.category] ?? 0) + 1
    }
    const topCategoryKey = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0][0]
    const topCategory = CATEGORY_LABELS[topCategoryKey as keyof typeof CATEGORY_LABELS] ?? topCategoryKey

    weeks.push({
      weekLabel: formatWeekLabel(weekStart),
      avgScore,
      entryCount: entries.length,
      topCategory,
    })
  }

  return weeks
})

function weekNarrative(week: WeekSummary): string {
  const { avgScore, entryCount, topCategory } = week

  let scoreLine = ''
  if (avgScore >= 86) {
    scoreLine = `You were in deep work mode with an average score of ${avgScore}.`
  } else if (avgScore >= 71) {
    scoreLine = `You maintained a highly focused rhythm, averaging ${avgScore} points.`
  } else if (avgScore >= 51) {
    scoreLine = `Focus was generally good, with an average score of ${avgScore}.`
  } else if (avgScore >= 31) {
    scoreLine = `It was a lower-focus week — you averaged ${avgScore} points.`
  } else {
    scoreLine = `Focus was limited that week, with an average score of ${avgScore}.`
  }

  const daysLine =
    entryCount === 1
      ? `You logged 1 tracked day (mostly ${topCategory}).`
      : `You logged ${entryCount} tracked days, most commonly in ${topCategory} territory.`

  return `${scoreLine} ${daysLine}`
}
</script>

<template>
  <div class="px-10 py-10 max-w-[780px] mx-auto flex flex-col gap-8">

    <!-- Insufficient data gate -->
    <InsufficientData v-if="!hasSufficientData" />

    <template v-else>

      <!-- ── THIS WEEK ─────────────────────────────────────────────────── -->
      <section class="flex flex-col gap-4">
        <h2 class="text-xs font-semibold tracking-widest text-[#5B5B72] uppercase">This Week</h2>

        <!-- 1. Momentum card -->
        <div
          v-if="momentumInsights.length > 0"
          class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5"
        >
          <p class="text-md font-semibold text-primary mb-3">Momentum</p>
          <div class="flex flex-col gap-3">
            <p
              v-for="(insight, idx) in momentumInsights"
              :key="idx"
              class="border-l-2 border-[#5B6EFA] pl-3 text-sm text-[#9898AC] italic"
            >
              {{ insight }}
            </p>
          </div>
        </div>

        <!-- 2. Progress Toward Goal card -->
        <div
          v-if="weeklyHourGoal !== null"
          class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5"
        >
          <p class="text-md font-semibold text-primary mb-3">Progress Toward Goal</p>

          <!-- Insight string -->
          <p
            v-if="goalInsight"
            class="border-l-2 border-[#5B6EFA] pl-3 text-sm text-[#9898AC] italic mb-4"
          >
            {{ goalInsight }}
          </p>

          <!-- Progress bar -->
          <div class="flex flex-col gap-1.5">
            <div class="h-1.5 rounded-full bg-[#2A2A38] overflow-hidden">
              <div
                class="h-full rounded-full bg-[#5B6EFA] transition-all duration-500"
                :style="{ width: progressPercent + '%' }"
              />
            </div>
            <div class="flex items-center justify-between text-xs text-[#5B5B72]">
              <span>{{ actualHoursDisplay }}h of {{ goalHoursDisplay }}h goal</span>
              <span>{{ Math.round(progressPercent) }}%</span>
            </div>
          </div>
        </div>

        <!-- 3. Forecast Confidence card -->
        <div
          v-if="forecastInsight"
          class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5"
        >
          <p class="text-md font-semibold text-primary mb-3">Forecast Confidence</p>
          <p class="border-l-2 border-[#5B6EFA] pl-3 text-sm text-[#9898AC] italic">
            {{ forecastInsight }}
          </p>
        </div>

        <!-- Fallback when no insights generated yet -->
        <div
          v-if="momentumInsights.length === 0 && weeklyHourGoal === null && !forecastInsight"
          class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5"
        >
          <p class="text-sm text-[#5B5B72] italic">
            Insights will appear here as you build up more sessions this week.
          </p>
        </div>
      </section>

      <!-- ── PREVIOUS WEEKS ──────────────────────────────────────────── -->
      <section
        v-if="previousWeekSummaries.length > 0"
        class="flex flex-col gap-4"
      >
        <h2 class="text-xs font-semibold tracking-widest text-[#5B5B72] uppercase">Previous Weeks</h2>

        <div
          v-for="(week, idx) in previousWeekSummaries"
          :key="idx"
          class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5 flex flex-col gap-3"
        >
          <!-- Week header -->
          <div class="flex items-center justify-between">
            <p class="text-md font-semibold text-primary">Week of {{ week.weekLabel }}</p>
            <span class="text-sm font-semibold text-[#5B6EFA]">Avg {{ week.avgScore }}</span>
          </div>

          <!-- Auto-generated narrative -->
          <p class="text-sm text-[#9898AC] leading-relaxed">
            {{ weekNarrative(week) }}
          </p>
        </div>
      </section>

    </template>
  </div>
</template>
