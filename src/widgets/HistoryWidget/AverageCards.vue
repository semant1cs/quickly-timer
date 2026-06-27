<template>
  <div class="grid grid-cols-2 gap-6">
    <!-- Weekly Average -->
    <div
      class="rounded-lg p-4"
      :style="{
        backgroundColor: weeklyCategory ? CATEGORY_COLORS[weeklyCategory].surface : CATEGORY_COLORS['good'].surface,
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: weeklyCategory ? CATEGORY_COLORS[weeklyCategory].muted : CATEGORY_COLORS['good'].muted,
      }"
    >
      <p class="text-xs font-semibold tracking-widest text-white/40 mb-3">WEEKLY AVERAGE</p>
      <p
        class="num-md mb-2"
        :style="{ color: weeklyCategory ? CATEGORY_COLORS[weeklyCategory].default : CATEGORY_COLORS['good'].default }"
      >
        {{ weeklyAverage !== null ? weeklyAverage : '—' }}
      </p>
      <ScoreBadge v-if="weeklyCategory" :category="weeklyCategory" />
    </div>

    <!-- Monthly Average -->
    <div
      class="rounded-lg p-4"
      :style="{
        backgroundColor: monthlyCategory ? CATEGORY_COLORS[monthlyCategory].surface : CATEGORY_COLORS['good'].surface,
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: monthlyCategory ? CATEGORY_COLORS[monthlyCategory].muted : CATEGORY_COLORS['good'].muted,
      }"
    >
      <p class="text-xs font-semibold tracking-widest text-white/40 mb-3">MONTHLY AVERAGE</p>
      <p
        class="num-md mb-2"
        :style="{ color: monthlyCategory ? CATEGORY_COLORS[monthlyCategory].default : CATEGORY_COLORS['good'].default }"
      >
        {{ monthlyAverage !== null ? monthlyAverage : '—' }}
      </p>
      <ScoreBadge v-if="monthlyCategory" :category="monthlyCategory" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import { CATEGORY_COLORS, CATEGORY_LABELS, getCategory } from '@/entities/daily-score/types'
import type { ScoreCategory } from '@/entities/daily-score/types'
import ScoreBadge from '@/shared/ui/ScoreBadge.vue'

const store = useFocusScoreStore()

const weeklyAverage = computed(() => store.weeklyAverage)
const monthlyAverage = computed(() => store.monthlyAverage)

const weeklyCategory = computed<ScoreCategory | null>(() =>
  weeklyAverage.value !== null ? getCategory(weeklyAverage.value) : null
)

const monthlyCategory = computed<ScoreCategory | null>(() =>
  monthlyAverage.value !== null ? getCategory(monthlyAverage.value) : null
)
</script>
