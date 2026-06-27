import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { PomodoroSession } from '@/entities/session/types'
import * as ipc from '@/shared/api/ipc'

export const useSessionStore = defineStore('sessions', () => {
  const todaySessions = ref<PomodoroSession[]>([])
  const recentSessions = ref<PomodoroSession[]>([])
  const isLoading = ref(false)

  const todayWorkSessions = computed(() =>
    todaySessions.value.filter((s) => s.sessionType === 'work')
  )

  const todayTotalActiveSeconds = computed(() =>
    todayWorkSessions.value.reduce((sum, s) => sum + s.activeTime, 0)
  )

  const todayCompletedCount = computed(() =>
    todayWorkSessions.value.filter((s) => s.completed === true).length
  )

  const todayTotalCount = computed(() => todayWorkSessions.value.length)

  async function loadToday(date: string): Promise<void> {
    isLoading.value = true
    try {
      todaySessions.value = await ipc.getSessionsByDate(date)
    } finally {
      isLoading.value = false
    }
  }

  async function loadRecent(from: string, to: string): Promise<void> {
    isLoading.value = true
    try {
      recentSessions.value = await ipc.getSessionsRange(from, to)
    } finally {
      isLoading.value = false
    }
  }

  function addSession(session: PomodoroSession): void {
    todaySessions.value.push(session)
    recentSessions.value.push(session)
  }

  return {
    todaySessions,
    recentSessions,
    isLoading,
    todayWorkSessions,
    todayTotalActiveSeconds,
    todayCompletedCount,
    todayTotalCount,
    loadToday,
    loadRecent,
    addSession,
  }
})
