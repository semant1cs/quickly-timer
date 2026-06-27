<template>
  <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-8 flex flex-col items-center gap-6">
    <!-- SVG Timer Ring -->
    <div class="relative flex items-center justify-center">
      <svg width="180" height="180" viewBox="0 0 180 180">
        <!-- Background track -->
        <circle
          cx="90"
          cy="90"
          r="80"
          fill="none"
          stroke="#2E2E3A"
          stroke-width="6"
        />
        <!-- Progress arc -->
        <circle
          cx="90"
          cy="90"
          r="80"
          fill="none"
          :stroke="isRunning ? '#5B6EFA' : '#6B6B80'"
          stroke-width="6"
          stroke-linecap="round"
          :stroke-dasharray="CIRCUMFERENCE"
          :stroke-dashoffset="strokeDashoffset"
          transform="rotate(-90 90 90)"
          style="transition: stroke-dashoffset linear 1s, stroke 0.3s ease"
        />
      </svg>

      <!-- Countdown number inside ring -->
      <div class="absolute flex flex-col items-center">
        <span class="num-xl">{{ formattedTime }}</span>
      </div>
    </div>

    <!-- Session label -->
    <div class="text-center text-sm text-secondary leading-relaxed">
      <span>{{ sessionLabel }}</span>
    </div>

    <!-- Cycle progress dots -->
    <div class="flex items-center gap-2">
      <span
        v-for="dot in totalDots"
        :key="dot"
        :class="[
          'w-2 h-2 rounded-full transition-colors duration-300',
          dot <= completedDots
            ? 'bg-accent-500'
            : dot === completedDots + 1 && !isIdle
              ? 'bg-accent-500/50'
              : 'bg-[#2E2E3A]',
        ]"
      />
    </div>

    <!-- Controls -->
    <div class="flex items-center gap-3">
      <!-- Idle state -->
      <template v-if="isIdle">
        <BaseButton variant="primary" size="large" @click="handleStartFocus">
          Start Focus
        </BaseButton>
      </template>

      <!-- Running state -->
      <template v-else-if="isRunning">
        <BaseButton variant="ghost" size="large" @click="cycleActions.pauseCycle()">
          Pause
        </BaseButton>
        <BaseButton variant="danger" size="large" @click="cycleActions.stopCycle(false)">
          Stop
        </BaseButton>
      </template>

      <!-- Paused state -->
      <template v-else-if="isPaused && currentType !== 'short_break' && currentType !== 'long_break'">
        <BaseButton variant="primary" size="large" @click="cycleActions.resumeCycle()">
          Resume
        </BaseButton>
        <BaseButton variant="danger" size="large" @click="cycleActions.stopCycle(false)">
          Stop
        </BaseButton>
      </template>

      <!-- Break state (running or paused) -->
      <template v-else-if="currentType === 'short_break' || currentType === 'long_break'">
        <BaseButton variant="ghost" size="large" @click="cycleActions.skipCycle()">
          Skip Break
        </BaseButton>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useTimerStore } from '@/shared/stores/timerStore'
import { useSettingsStore } from '@/shared/stores/settingsStore'
import { useCycleActions } from '@/features/timer-control/useCycleActions'
import { formatTime } from '@/shared/lib/dates'
import BaseButton from '@/shared/ui/BaseButton.vue'

const CIRCUMFERENCE = 2 * Math.PI * 80 // ≈ 502.65

const timer = useTimerStore()
const settingsStore = useSettingsStore()
const cycleActions = useCycleActions()

const isIdle = computed(() => timer.isIdle)
const isRunning = computed(() => timer.isRunning)
const isPaused = computed(() => timer.isPaused)
const remainingSec = computed(() => timer.remainingSec)
const currentType = computed(() => timer.currentType)
const cycleNumber = computed(() => timer.cycleNumber)
const interruptions = computed(() => timer.interruptions)

const plannedDurationSec = computed(() => {
  if (!timer.activeCycle) return settingsStore.settings.workDuration
  return timer.activeCycle.plannedDurationSec
})

const ratio = computed(() => {
  if (plannedDurationSec.value <= 0) return 1
  return remainingSec.value / plannedDurationSec.value
})

const strokeDashoffset = computed(() => {
  return CIRCUMFERENCE * (1 - ratio.value)
})

const formattedTime = computed(() => formatTime(remainingSec.value))

const cyclesBeforeLongBreak = computed(() => settingsStore.settings.cyclesBeforeLongBreak)

const nextCycleNumber = computed(() => {
  if (isIdle.value) return (cycleNumber.value || 0) + 1
  return cycleNumber.value
})

const sessionLabel = computed(() => {
  const total = cyclesBeforeLongBreak.value
  const current = cycleNumber.value || 1

  if (isIdle.value) {
    return `Work · Cycle ${nextCycleNumber.value} / ${total}`
  }

  const type = currentType.value

  if (type === 'work') {
    let label = `Work · Cycle ${current} / ${total}`
    if (isPaused.value) {
      label += ` · Paused`
      if (interruptions.value > 0) {
        label += ` (${interruptions.value} interruption${interruptions.value !== 1 ? 's' : ''})`
      }
    }
    return label
  }

  if (type === 'short_break') {
    let label = 'Short Break'
    if (isPaused.value) {
      label += ` · Paused`
      if (interruptions.value > 0) {
        label += ` (${interruptions.value} interruption${interruptions.value !== 1 ? 's' : ''})`
      }
    }
    return label
  }

  if (type === 'long_break') {
    let label = `Long Break · Cycle ${current} complete`
    if (isPaused.value) {
      label += ` · Paused`
      if (interruptions.value > 0) {
        label += ` (${interruptions.value} interruption${interruptions.value !== 1 ? 's' : ''})`
      }
    }
    return label
  }

  return ''
})

const totalDots = computed(() => cyclesBeforeLongBreak.value)

const completedDots = computed(() => {
  if (isIdle.value) return 0
  const current = cycleNumber.value || 1
  // completed cycles = cycleNumber - 1 (current is in progress)
  return Math.max(0, current - 1) % cyclesBeforeLongBreak.value
})

function handleStartFocus(): void {
  cycleActions.startCycle('work', nextCycleNumber.value)
}

// Auto-complete when timer reaches 0 during a running session
watch(remainingSec, (val) => {
  if (val === 0 && isRunning.value) {
    cycleActions.stopCycle(true)
  }
})
</script>
