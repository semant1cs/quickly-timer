<script setup lang="ts">
import { computed } from 'vue'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import { CATEGORY_COLORS, getCategory, CATEGORY_LABELS } from '@/entities/daily-score/types'
import ScoreBadge from '@/shared/ui/ScoreBadge.vue'

const focusScoreStore = useFocusScoreStore()

const todayScore = computed(() => focusScoreStore.todayScore)
const delta = computed(() => focusScoreStore.dayOverDayDelta)

const category = computed(() =>
  todayScore.value ? getCategory(todayScore.value.score) : null
)

const colors = computed(() =>
  category.value ? CATEGORY_COLORS[category.value] : null
)
</script>

<template>
  <div
    class="rounded-lg px-4 py-4 border transition-colors duration-150"
    :style="
      colors
        ? { backgroundColor: colors.surface, borderColor: colors.muted }
        : { backgroundColor: '#1A1A24', borderColor: '#2E2E3A' }
    "
  >
    <!-- Label -->
    <p class="section-label mb-3 select-none">Focus Score Today</p>

    <!-- Score + badge row -->
    <div class="flex items-end gap-3 mb-2.5">
      <span
        class="num-lg font-semibold transition-colors duration-300"
        :style="colors ? { color: colors.default } : { color: '#4A4A5A' }"
      >
        {{ todayScore ? todayScore.score : '—' }}
      </span>
      <span class="text-sm text-[#4A4A5A] mb-1">/&nbsp;100</span>
    </div>

    <!-- Badge -->
    <div v-if="category" class="mb-2">
      <ScoreBadge :category="category" />
    </div>

    <!-- Empty-state hint -->
    <p v-if="!todayScore" class="text-xs text-[#4A4A5A] mt-1">
      Start a session to see your score
    </p>

    <!-- Delta -->
    <p
      v-if="delta !== null"
      class="text-sm font-medium mt-2"
      :style="{ color: delta >= 0 ? '#4DBF83' : '#E5404F' }"
    >
      {{ delta >= 0 ? '↑' : '↓' }} {{ Math.abs(delta) }}% vs yesterday
    </p>
  </div>
</template>
