<template>
  <div class="px-10 py-10">
    <div class="max-w-[780px] mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-2xl font-semibold text-primary mb-1">Session History</h1>
        <p class="text-sm text-tertiary">Your focus sessions over the last 30 days</p>
      </div>

      <!-- Filter tabs + Search -->
      <div class="flex items-center justify-between mb-6 gap-4">
        <!-- Filter tabs -->
        <div class="flex items-center gap-1 bg-[#1C1C28] border border-[#2E2E3A] rounded-lg p-1">
          <button
            v-for="tab in filterTabs"
            :key="tab.value"
            :class="[
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-150',
              activeFilter === tab.value
                ? 'bg-[#2E2E3A] text-primary'
                : 'text-tertiary hover:text-secondary',
            ]"
            @click="activeFilter = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- Search -->
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by date..."
            class="w-52 h-8 pl-3 pr-8 rounded-lg bg-[#1C1C28] border border-[#2E2E3A] text-sm text-primary placeholder:text-tertiary outline-none focus:border-[#5B6EFA] transition-colors"
          />
          <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-tertiary text-xs pointer-events-none">⌕</span>
        </div>
      </div>

      <!-- Empty state -->
      <div
        v-if="groupedDays.length === 0"
        class="flex flex-col items-center justify-center py-24 text-center"
      >
        <div class="text-4xl mb-4 opacity-30">◎</div>
        <p class="text-secondary font-medium mb-1">No sessions yet.</p>
        <p class="text-tertiary text-sm">Start your first focus session.</p>
      </div>

      <!-- Session groups by day -->
      <div v-else class="flex flex-col gap-4">
        <div
          v-for="group in groupedDays"
          :key="group.date"
          class="bg-[#1C1C28] border border-[#2E2E3A] rounded-lg overflow-hidden"
        >
          <!-- Day header -->
          <div class="flex items-center justify-between px-5 py-3 border-b border-[#2E2E3A]">
            <div class="flex items-center gap-3">
              <span class="text-sm font-medium text-primary">{{ formatDisplayDate(group.date) }}</span>
              <template v-if="group.score">
                <span class="text-xs text-tertiary">·</span>
                <span class="text-sm font-semibold" :style="{ color: CATEGORY_COLORS[group.score.category].bright }">
                  {{ group.score.score }}
                </span>
                <ScoreBadge :category="group.score.category" />
              </template>
            </div>
            <span class="text-xs text-tertiary">
              {{ group.sessions.length }} session{{ group.sessions.length !== 1 ? 's' : '' }}
            </span>
          </div>

          <!-- Session rows -->
          <div class="divide-y divide-[#2E2E3A]">
            <div
              v-for="session in group.sessions"
              :key="session.id"
              class="flex items-center gap-4 px-5 py-3 hover:bg-[#22222E] transition-colors duration-100"
            >
              <!-- Status icon -->
              <div
                :class="[
                  'w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0',
                  sessionIconClass(session),
                ]"
              >
                {{ sessionIcon(session) }}
              </div>

              <!-- Type + sub-label -->
              <div class="flex flex-col flex-1 min-w-0">
                <span class="text-sm font-medium text-primary leading-tight">
                  {{ sessionTypeLabel(session) }}
                </span>
                <span
                  v-if="session.sessionType === 'work' && sessionSubLabel(session)"
                  class="text-xs text-tertiary leading-tight mt-0.5"
                >
                  {{ sessionSubLabel(session) }}
                </span>
              </div>

              <!-- Actual / Planned -->
              <div class="text-sm text-secondary font-mono flex-shrink-0">
                {{ formatTime(session.actualDuration) }}
                <span class="text-tertiary"> / </span>
                {{ formatTime(session.plannedDuration) }}
              </div>

              <!-- Start time -->
              <div class="text-xs text-tertiary flex-shrink-0 text-right w-14">
                {{ startTimeLabel(session) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useSessionStore } from '@/shared/stores/sessionStore'
import { useFocusScoreStore } from '@/shared/stores/focusScoreStore'
import ScoreBadge from '@/shared/ui/ScoreBadge.vue'
import { formatDisplayDate, formatTime, formatHoursMinutes } from '@/shared/lib/dates'
import * as ipc from '@/shared/api/ipc'
import type { PomodoroSession } from '@/entities/session/types'
import { CATEGORY_LABELS, CATEGORY_COLORS, getCategory } from '@/entities/daily-score/types'
import { today, formatDate, subDays } from '@/shared/lib/dates'

const sessionStore = useSessionStore()
const focusScoreStore = useFocusScoreStore()

// Local state
const searchQuery = ref('')
const activeFilter = ref<'all' | 'work' | 'breaks' | 'skipped'>('all')
const allSessions = ref<PomodoroSession[]>([])

// Filter tabs config
const filterTabs: { label: string; value: 'all' | 'work' | 'breaks' | 'skipped' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Work', value: 'work' },
  { label: 'Breaks', value: 'breaks' },
  { label: 'Skipped', value: 'skipped' },
]

onMounted(async () => {
  const todayStr = today()
  const thirtyDaysAgo = formatDate(subDays(new Date(), 30))
  allSessions.value = await ipc.getSessionsRange(thirtyDaysAgo, todayStr)
})

// Filtered sessions
const filteredSessions = computed<PomodoroSession[]>(() => {
  let sessions = allSessions.value

  // Apply tab filter
  if (activeFilter.value === 'work') {
    sessions = sessions.filter((s) => s.sessionType === 'work')
  } else if (activeFilter.value === 'breaks') {
    sessions = sessions.filter(
      (s) => s.sessionType === 'short_break' || s.sessionType === 'long_break'
    )
  } else if (activeFilter.value === 'skipped') {
    sessions = sessions.filter((s) => s.skipped)
  }

  // Apply search filter (search by date string representation)
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    sessions = sessions.filter((s) => {
      const displayDate = formatDisplayDate(s.date).toLowerCase()
      return displayDate.includes(q) || s.date.includes(q)
    })
  }

  return sessions
})

// Group sessions by date, most recent first
const groupedDays = computed(() => {
  const byDate = new Map<string, PomodoroSession[]>()

  for (const session of filteredSessions.value) {
    const date = session.date
    if (!byDate.has(date)) {
      byDate.set(date, [])
    }
    byDate.get(date)!.push(session)
  }

  // Sort sessions within each day by startedAt ascending
  for (const sessions of byDate.values()) {
    sessions.sort((a, b) => (a.startedAt < b.startedAt ? -1 : a.startedAt > b.startedAt ? 1 : 0))
  }

  // Sort dates descending (most recent first)
  const sortedDates = [...byDate.keys()].sort((a, b) => (a > b ? -1 : a < b ? 1 : 0))

  return sortedDates.map((date) => {
    const dayScore = focusScoreStore.history.find((h) => h.date === date) ?? null
    return {
      date,
      sessions: byDate.get(date)!,
      score: dayScore,
    }
  })
})

// Session display helpers
function sessionIcon(session: PomodoroSession): string {
  if (session.skipped) return '→'
  if (session.sessionType === 'short_break' || session.sessionType === 'long_break') return '╌'
  if (session.completed) return '✓'
  return '✗'
}

function sessionIconClass(session: PomodoroSession): string {
  if (session.skipped) return 'bg-[#2E2E3A] text-tertiary'
  if (session.sessionType === 'short_break' || session.sessionType === 'long_break')
    return 'bg-[#1C1C28] text-[#6B6B80]'
  if (session.completed) return 'bg-[#0F1E14] text-[#4DA86A]'
  return 'bg-[#2A1418] text-[#E5404F]'
}

function sessionTypeLabel(session: PomodoroSession): string {
  if (session.sessionType === 'short_break') return 'Short Break'
  if (session.sessionType === 'long_break') return 'Long Break'
  return 'Work Session'
}

function sessionSubLabel(session: PomodoroSession): string | null {
  if (session.sessionType !== 'work') return null
  const parts: string[] = []
  if (session.interruptions > 0) {
    parts.push(
      `${session.interruptions} interruption${session.interruptions !== 1 ? 's' : ''}`
    )
  }
  if (session.earlyStop) {
    parts.push('early stop')
  }
  if (session.skipped) {
    parts.push('skipped')
  }
  return parts.length > 0 ? parts.join(' · ') : null
}

function startTimeLabel(session: PomodoroSession): string {
  if (!session.startedAt) return ''
  const d = new Date(session.startedAt)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}
</script>
