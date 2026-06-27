<script setup lang="ts">
import TimerWidget from '@/widgets/TimerWidget/TimerWidget.vue'
import FocusScoreWidget from '@/widgets/FocusScoreWidget/FocusScoreWidget.vue'
import CycleStatusCard from '@/widgets/FocusScoreWidget/CycleStatusCard.vue'
import InsightsWidget from '@/widgets/InsightsWidget/InsightsWidget.vue'
</script>

<template>
  <div class="px-10 py-12 max-w-[780px] mx-auto flex flex-col gap-10">
    <TimerWidget />

    <div class="grid grid-cols-2 gap-6">
      <FocusScoreWidget />
      <CycleStatusCard />
    </div>

    <InsightsWidget />
  </div>
</template>
