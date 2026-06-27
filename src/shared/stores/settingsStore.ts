import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { UserSettings, DEFAULT_SETTINGS } from '@/entities/settings/types'
import * as ipc from '@/shared/api/ipc'

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<UserSettings>({ ...DEFAULT_SETTINGS })
  const isLoading = ref(false)
  const isSaving = ref(false)

  const workDurationMinutes = computed(() => Math.round(settings.value.workDuration / 60))
  const hasWeeklyGoal = computed(() => settings.value.weeklyHourGoal !== null)

  async function load(): Promise<void> {
    isLoading.value = true
    try {
      const loaded = await ipc.getSettings()
      settings.value = loaded
    } catch (error) {
      console.error('Failed to load settings:', error)
    } finally {
      isLoading.value = false
    }
  }

  async function save(updated: UserSettings): Promise<void> {
    isSaving.value = true
    try {
      await ipc.saveSettings(updated)
      settings.value = updated
    } catch (error) {
      console.error('Failed to save settings:', error)
    } finally {
      isSaving.value = false
    }
  }

  return {
    settings,
    isLoading,
    isSaving,
    workDurationMinutes,
    hasWeeklyGoal,
    load,
    save,
  }
})
