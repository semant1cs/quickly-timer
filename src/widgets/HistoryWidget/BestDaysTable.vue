<script setup lang="ts">
import { computed } from 'vue'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import { CATEGORY_COLORS, CATEGORY_LABELS, getCategory, type ScoreCategory } from '@/entities/daily-score/types'
import ScoreBadge from '@/shared/ui/ScoreBadge.vue'
import { formatDisplayDate } from '@/shared/lib/dates'

const focusScoreStore = useFocusScoreStore()

const bestDays = computed(() => focusScoreStore.bestDays)
</script>

<template>
  <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5">
    <!-- Header row -->
    <div class="grid grid-cols-3 mb-3">
      <span class="text-2xs font-semibold tracking-widest uppercase text-[#4A4A5A]">Date</span>
      <span class="text-2xs font-semibold tracking-widest uppercase text-[#4A4A5A]">Score</span>
      <span class="text-2xs font-semibold tracking-widest uppercase text-[#4A4A5A]">Category</span>
    </div>

    <!-- No data state -->
    <div v-if="bestDays.length === 0" class="py-4 text-center">
      <span class="text-sm text-[#4A4A5A]">No data yet</span>
    </div>

    <!-- Data rows -->
    <div v-else class="flex flex-col gap-2">
      <div
        v-for="day in bestDays"
        :key="day.date"
        class="grid grid-cols-3 items-center pl-3 py-2 rounded"
        :style="{
          borderLeft: `2px solid ${CATEGORY_COLORS[day.category].default}`,
        }"
      >
        <!-- Date -->
        <span class="text-sm text-[#E4E4F0]">{{ formatDisplayDate(day.date) }}</span>

        <!-- Score -->
        <span
          class="text-base font-semibold font-mono"
          :style="{ color: CATEGORY_COLORS[day.category].default }"
        >
          {{ day.score }}
        </span>

        <!-- ScoreBadge -->
        <div>
          <ScoreBadge :category="day.category" />
        </div>
      </div>
    </div>
  </div>
</template>
