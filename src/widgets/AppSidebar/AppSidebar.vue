<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import { useInsightsStore } from '@/shared/stores/insightsStore'
import ScoreBadge from '@/shared/ui/ScoreBadge.vue'
import { CATEGORY_COLORS, getCategory } from '@/entities/daily-score/types'

const route = useRoute()
const focusScoreStore = useFocusScoreStore()
const insightsStore = useInsightsStore()

const navItems = [
  { label: 'Focus',     route: '/' },
  { label: 'Analytics', route: '/analytics' },
  { label: 'History',   route: '/history' },
  { label: 'Insights',  route: '/insights' },
  { label: 'Settings',  route: '/settings' },
]

const todayScore = computed(() => focusScoreStore.todayScore)
const delta = computed(() => focusScoreStore.dayOverDayDelta)

const scoreCategory = computed(() =>
  todayScore.value ? getCategory(todayScore.value.score) : null
)

const scoreColors = computed(() =>
  scoreCategory.value ? CATEGORY_COLORS[scoreCategory.value] : null
)

const firstInsight = computed(() =>
  insightsStore.hasInsights ? insightsStore.insights[0] : null
)

function isActive(itemRoute: string): boolean {
  if (itemRoute === '/') return route.path === '/'
  return route.path.startsWith(itemRoute)
}
</script>

<template>
  <aside
    class="flex flex-col shrink-0 h-screen border-r border-[#2E2E3A] bg-[#1E1E28]"
    style="width: 240px"
  >
    <!-- Header -->
    <div class="flex items-center shrink-0 pl-4" style="height: 52px">
      <span class="text-lg font-semibold text-primary select-none">Quickly Timer</span>
    </div>

    <!-- Divider -->
    <div class="shrink-0 h-px bg-[#2E2E3A]" />

    <!-- Nav -->
    <nav class="flex flex-col gap-0.5 px-2 pt-3 pb-2">
      <p class="px-2 mb-1 text-2xs font-semibold tracking-widest text-[#4A4A5A] uppercase select-none">
        Workspace
      </p>
      <router-link
        v-for="item in navItems"
        :key="item.route"
        :to="item.route"
        custom
        v-slot="{ navigate }"
      >
        <button
          :class="[
            'relative flex items-center w-full h-8 px-3 rounded-sm text-sm transition-colors duration-[80ms] text-left',
            isActive(item.route)
              ? 'bg-[#14163A] text-[#7C8EFF]'
              : 'text-[#8888A0] hover:bg-[#2A2A38] hover:text-[#C4C4D4]',
          ]"
          @click="navigate"
        >
          <!-- Active left border indicator -->
          <span
            v-if="isActive(item.route)"
            class="absolute left-0 top-1 bottom-1 w-0.5 rounded-full bg-[#5B6EFA]"
          />
          {{ item.label }}
        </button>
      </router-link>
    </nav>

    <!-- Divider -->
    <div class="shrink-0 h-px bg-[#2E2E3A]" />

    <!-- Mini score widget -->
    <div
      class="mx-3 my-3 rounded-md px-3 py-2.5 border transition-colors duration-[150ms]"
      :style="
        scoreColors
          ? {
              backgroundColor: scoreColors.surface,
              borderColor: scoreColors.muted,
            }
          : {
              backgroundColor: '#1A1A24',
              borderColor: '#2E2E3A',
            }
      "
    >
      <p class="text-2xs text-[#4A4A5A] uppercase tracking-widest font-semibold mb-1.5 select-none">
        Today
      </p>
      <div class="flex items-baseline gap-2">
        <span
          class="text-2xl font-semibold font-mono leading-none"
          :style="scoreColors ? { color: scoreColors.bright } : { color: '#4A4A5A' }"
        >
          {{ todayScore ? todayScore.score : '—' }}
        </span>
        <span class="text-sm text-[#4A4A5A]">/100</span>
        <span
          v-if="delta !== null"
          class="ml-auto text-xs font-medium"
          :style="{ color: delta >= 0 ? '#4DBF83' : '#E5404F' }"
        >
          {{ delta >= 0 ? '↑' : '↓' }}{{ Math.abs(delta) }}%
        </span>
      </div>
      <div v-if="scoreCategory" class="mt-2">
        <ScoreBadge :category="scoreCategory" />
      </div>
    </div>

    <!-- Divider -->
    <div class="shrink-0 h-px bg-[#2E2E3A]" />

    <!-- First insight -->
    <div v-if="firstInsight" class="px-4 py-3">
      <p class="text-xs italic text-[#4A4A5A] leading-relaxed line-clamp-3">
        {{ firstInsight }}
      </p>
    </div>

    <!-- Spacer -->
    <div class="flex-1" />

    <!-- Divider -->
    <div class="shrink-0 h-px bg-[#2E2E3A]" />

    <!-- Version -->
    <div class="px-4 py-3 select-none">
      <span class="text-2xs text-[#4A4A5A]">v1.0.0</span>
    </div>
  </aside>
</template>
