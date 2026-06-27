<template>
  <span
    :style="{
      backgroundColor: CATEGORY_COLORS[category].surface,
      color: CATEGORY_COLORS[category].bright,
    }"
    class="inline-flex items-center h-5 px-2 rounded-full text-[11px] font-medium"
  >
    {{ CATEGORY_LABELS[category] }}
  </span>
</template>

<script setup lang="ts">
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@/entities/daily-score/types'
import type { ScoreCategory } from '@/entities/daily-score/types'

defineProps<{
  category: ScoreCategory
}>()
</script>
