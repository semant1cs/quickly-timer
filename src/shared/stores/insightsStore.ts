import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useInsightsStore = defineStore('insights', () => {
  const insights = ref<string[]>([])
  const hasInsights = computed(() => insights.value.length > 0)

  function setInsights(newInsights: string[]): void {
    insights.value = newInsights
  }

  function clear(): void {
    insights.value = []
  }

  return { insights, hasInsights, setInsights, clear }
})
