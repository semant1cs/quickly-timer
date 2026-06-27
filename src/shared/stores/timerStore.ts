import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ActiveCycle } from '@/entities/session/types'

export const useTimerStore = defineStore('timer', () => {
  const activeCycle = ref<ActiveCycle | null>(null)
  const tickIntervalId = ref<ReturnType<typeof setInterval> | null>(null)

  const isIdle = computed(() => activeCycle.value === null)
  const isRunning = computed(() => activeCycle.value?.state === 'running')
  const isPaused = computed(() => activeCycle.value?.state === 'paused')
  const remainingSec = computed(() => activeCycle.value?.remainingSec ?? 0)
  const currentState = computed(() => activeCycle.value?.state ?? 'idle')
  const currentType = computed(() => activeCycle.value?.sessionType ?? null)
  const cycleNumber = computed(() => activeCycle.value?.cycleNumber ?? 0)
  const interruptions = computed(() => activeCycle.value?.interruptions ?? 0)
  const activeTimeSoFar = computed(() => {
    if (!activeCycle.value) return 0
    const c = activeCycle.value
    const elapsed = Math.floor((Date.now() - c.startedAt) / 1000)
    const pausedSec = Math.floor(c.totalPausedMs / 1000)
    return Math.max(0, elapsed - pausedSec)
  })

  function _stopTick(): void {
    if (tickIntervalId.value !== null) {
      clearInterval(tickIntervalId.value)
      tickIntervalId.value = null
    }
  }

  function _startTick(): void {
    _stopTick()
    tickIntervalId.value = setInterval(tick, 1000)
  }

  function initCycle(cycle: ActiveCycle): void {
    activeCycle.value = cycle
  }

  function pause(): void {
    if (!activeCycle.value) return
    activeCycle.value.state = 'paused'
    activeCycle.value.pausedAt = Date.now()
    activeCycle.value.interruptions += 1
    _stopTick()
  }

  function resume(): void {
    if (!activeCycle.value) return
    if (activeCycle.value.pausedAt !== undefined && activeCycle.value.pausedAt !== null) {
      activeCycle.value.totalPausedMs += Date.now() - activeCycle.value.pausedAt
      activeCycle.value.pausedAt = null
    }
    activeCycle.value.state = 'running'
    _startTick()
  }

  function tick(): void {
    if (!activeCycle.value) return
    if (activeCycle.value.remainingSec > 0) {
      activeCycle.value.remainingSec -= 1
    }
  }

  function clearCycle(): void {
    _stopTick()
    activeCycle.value = null
  }

  function startTick(): void {
    _startTick()
  }

  return {
    activeCycle,
    tickIntervalId,
    isIdle,
    isRunning,
    isPaused,
    remainingSec,
    currentState,
    currentType,
    cycleNumber,
    interruptions,
    activeTimeSoFar,
    initCycle,
    pause,
    resume,
    tick,
    clearCycle,
    startTick,
  }
})
