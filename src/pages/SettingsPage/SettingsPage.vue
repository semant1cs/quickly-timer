<template>
  <div class="px-10 py-10 max-w-[640px] mx-auto flex flex-col gap-8">

    <!-- TIMER -->
    <div class="flex flex-col gap-3">
      <span class="section-label">Timer</span>
      <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5 flex flex-col">
        <StepperField
          label="Work Duration"
          description="Length of each focus session"
          :value="localSettings.workDuration"
          :min="300"
          :max="7200"
          :step="300"
          :format-fn="fmtMinutes"
          @update:value="localSettings.workDuration = $event"
        />
        <div class="h-px bg-[#2E2E3A] my-4" />
        <StepperField
          label="Short Break"
          description="Break between work cycles"
          :value="localSettings.shortBreakDuration"
          :min="60"
          :max="1800"
          :step="60"
          :format-fn="fmtMinutes"
          @update:value="localSettings.shortBreakDuration = $event"
        />
        <div class="h-px bg-[#2E2E3A] my-4" />
        <StepperField
          label="Long Break"
          description="Break after completing all cycles"
          :value="localSettings.longBreakDuration"
          :min="300"
          :max="3600"
          :step="300"
          :format-fn="fmtMinutes"
          @update:value="localSettings.longBreakDuration = $event"
        />
      </div>
    </div>

    <!-- POMODORO RHYTHM -->
    <div class="flex flex-col gap-3">
      <span class="section-label">Pomodoro Rhythm</span>
      <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5 flex flex-col">
        <StepperField
          label="Cycles Before Long Break"
          description="Number of work sessions before a long break"
          :value="localSettings.cyclesBeforeLongBreak"
          :min="1"
          :max="10"
          :step="1"
          :format-fn="fmtCycles"
          @update:value="localSettings.cyclesBeforeLongBreak = $event"
        />
      </div>
    </div>

    <!-- GOALS -->
    <div class="flex flex-col gap-3">
      <span class="section-label">Goals</span>
      <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5 flex flex-col">
        <StepperField
          label="Daily Cycle Target"
          description="Pomodoro cycles to complete each day"
          :value="localSettings.dailyCycleTarget"
          :min="1"
          :max="20"
          :step="1"
          :format-fn="fmtCycles"
          @update:value="localSettings.dailyCycleTarget = $event"
        />
        <div class="h-px bg-[#2E2E3A] my-4" />

        <!-- Weekly Hour Goal row -->
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <div class="flex flex-col gap-0.5">
              <span class="text-sm font-medium text-[#F2F2F5]">Weekly Hour Goal</span>
              <span class="text-xs text-[#6B6B80]">Set a target for weekly focus hours</span>
            </div>
            <!-- Pill toggle -->
            <button
              :class="[
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
                'transition-colors duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B6EFA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#22222E]',
                weeklyGoalEnabled ? 'bg-[#5B6EFA]' : 'bg-[#3A3A4A]',
              ]"
              role="switch"
              :aria-checked="weeklyGoalEnabled"
              @click="toggleWeeklyGoal"
            >
              <span
                :class="[
                  'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-md',
                  'transform transition-transform duration-200',
                  weeklyGoalEnabled ? 'translate-x-5' : 'translate-x-0',
                ]"
              />
            </button>
          </div>

          <!-- Stepper — only when weekly goal is on -->
          <div v-if="weeklyGoalEnabled">
            <StepperField
              label="Hours per Week"
              description="Target focus hours to achieve each week"
              :value="localSettings.weeklyHourGoal ?? 20"
              :min="5"
              :max="80"
              :step="0.5"
              :format-fn="fmtHours"
              @update:value="localSettings.weeklyHourGoal = $event"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- ABOUT -->
    <div class="flex flex-col gap-3">
      <span class="section-label">About</span>
      <div class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-5 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-[#F2F2F5]">Quickly Timer</span>
          <span class="text-sm text-[#6B6B80]">Version 1.0.0</span>
        </div>
        <p class="text-xs text-[#6B6B80]">All data stored locally. No internet required.</p>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, defineComponent, h } from 'vue'
import { useSettingsStore } from '@/shared/stores/settingsStore'
import type { UserSettings } from '@/entities/settings/types'

// ── Store ────────────────────────────────────────────────────────────────────
const settingsStore = useSettingsStore()

// ── Local state: shallow copy of store settings ───────────────────────────────
const localSettings = ref<UserSettings>({ ...settingsStore.settings })

// ── Auto-save with 800 ms debounce ───────────────────────────────────────────
let saveTimer: ReturnType<typeof setTimeout> | null = null

watch(
  localSettings,
  (val) => {
    if (saveTimer !== null) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      settingsStore.save({ ...val })
    }, 800)
  },
  { deep: true },
)

// ── Weekly goal helpers ───────────────────────────────────────────────────────
const weeklyGoalEnabled = computed(() => localSettings.value.weeklyHourGoal !== null)

function toggleWeeklyGoal(): void {
  if (weeklyGoalEnabled.value) {
    localSettings.value = { ...localSettings.value, weeklyHourGoal: null }
  } else {
    localSettings.value = { ...localSettings.value, weeklyHourGoal: 20 }
  }
}

// ── Format helpers ────────────────────────────────────────────────────────────
function fmtMinutes(v: number): string {
  return (v / 60) + ' min'
}
function fmtCycles(v: number): string {
  return v + (v === 1 ? ' cycle' : ' cycles')
}
function fmtHours(v: number): string {
  return v + 'h'
}

// ── Inline StepperField component ─────────────────────────────────────────────
const StepperField = defineComponent({
  name: 'StepperField',
  props: {
    label:       { type: String,   required: true },
    description: { type: String,   default: '' },
    value:       { type: Number,   required: true },
    min:         { type: Number,   required: true },
    max:         { type: Number,   required: true },
    step:        { type: Number,   default: 1 },
    formatFn:    { type: Function, default: (v: number) => String(v) },
  },
  emits: ['update:value'],
  setup(props, { emit }) {
    const atMin = computed(() => props.value <= props.min)
    const atMax = computed(() => props.value >= props.max)
    const displayed = computed(() =>
      (props.formatFn as (v: number) => string)(props.value),
    )

    function decrement() {
      if (atMin.value) return
      emit('update:value', Math.max(props.min, props.value - props.step))
    }
    function increment() {
      if (atMax.value) return
      emit('update:value', Math.min(props.max, props.value + props.step))
    }

    const btnBase =
      'flex items-center justify-center w-7 h-7 rounded border transition-colors duration-[80ms]'
    const btnEnabled =
      'border-[#3A3A4A] text-[#8888A0] hover:border-[#5B6EFA] hover:text-[#F2F2F5] hover:bg-[#2A2A38] cursor-pointer'
    const btnDisabled =
      'border-[#2E2E3A] text-[#3A3A4A] cursor-not-allowed'

    return () =>
      h('div', { class: 'flex items-center justify-between gap-4' }, [
        // Label + description
        h('div', { class: 'flex flex-col gap-0.5 min-w-0' }, [
          h('span', { class: 'text-sm font-medium text-[#F2F2F5]' }, props.label),
          props.description
            ? h('span', { class: 'text-xs text-[#6B6B80]' }, props.description)
            : null,
        ]),
        // Stepper [ − ] value [ + ]
        h('div', { class: 'flex items-center gap-2 shrink-0' }, [
          h(
            'button',
            {
              class: [btnBase, atMin.value ? btnDisabled : btnEnabled],
              disabled: atMin.value,
              onClick: decrement,
            },
            h('span', { class: 'text-base leading-none select-none' }, '−'),
          ),
          h(
            'span',
            { class: 'min-w-[72px] text-center text-sm font-medium text-[#F2F2F5] tabular-nums select-none' },
            displayed.value,
          ),
          h(
            'button',
            {
              class: [btnBase, atMax.value ? btnDisabled : btnEnabled],
              disabled: atMax.value,
              onClick: increment,
            },
            h('span', { class: 'text-base leading-none select-none' }, '+'),
          ),
        ]),
      ])
  },
})
</script>
