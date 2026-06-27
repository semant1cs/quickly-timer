<script setup lang="ts">
import { computed } from 'vue'
import { useSessionStore } from '@/shared/stores/sessionStore'
import { useSettingsStore } from '@/shared/stores/settingsStore'
import { formatHoursMinutes } from '@/shared/lib/dates'

const sessionStore = useSessionStore()
const settingsStore = useSettingsStore()

const completedCycles = computed(() => sessionStore.todayCompletedCount)
const targetCycles = computed(() => settingsStore.settings.dailyCycleTarget)
const goalReached = computed(() => completedCycles.value >= targetCycles.value)

const focusTime = computed(() =>
  formatHoursMinutes(sessionStore.todayTotalActiveSeconds)
)
</script>

<template>
  <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5">
    <!-- Row 1: Cycles today -->
    <div class="flex items-center justify-between">
      <span class="text-2xs font-semibold tracking-widest text-[#4A4A5A] uppercase select-none">
        Cycles Today
      </span>
      <span class="num-md text-[#C4C4D4] font-mono font-semibold">
        {{ completedCycles }} / {{ targetCycles }}
      </span>
    </div>

    <!-- Goal reached -->
    <p v-if="goalReached" class="mt-1 text-xs text-[#4DBF83] text-right select-none">
      Goal reached
    </p>

    <!-- Divider -->
    <div class="my-3 h-px bg-[#2E2E3A]" />

    <!-- Row 2: Focus time -->
    <div class="flex items-center justify-between">
      <span class="text-2xs font-semibold tracking-widest text-[#4A4A5A] uppercase select-none">
        Focus Time
      </span>
      <span class="num-sm text-[#C4C4D4] font-mono font-semibold">
        {{ focusTime }}
      </span>
    </div>
  </div>
</template>
