<script setup lang="ts">
import { useInsightsStore } from '@/shared/stores/insightsStore'

const insightsStore = useInsightsStore()
</script>

<template>
  <div
    v-if="insightsStore.hasInsights"
    class="bg-[#22222E] border border-[#2E2E3A] rounded-lg p-4 md:p-5"
  >
    <div class="flex flex-col gap-3">
      <p
        v-for="(insight, index) in insightsStore.insights"
        :key="index"
        class="border-l-2 border-[#5B6EFA] pl-3 text-base text-[#9898AC] italic"
      >
        {{ insight }}
      </p>
    </div>
  </div>
</template>
