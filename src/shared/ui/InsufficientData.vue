<script setup lang="ts">
import { useRouter } from 'vue-router'

const props = withDefaults(defineProps<{
  message?: string
  buttonLabel?: string
  buttonRoute?: string
}>(), {
  message: 'Complete at least 2 days of focus sessions to unlock this feature.',
  buttonLabel: 'Start Focus Session',
  buttonRoute: '/',
})

const router = useRouter()

function navigate() {
  router.push(props.buttonRoute)
}
</script>

<template>
  <div class="flex flex-1 items-center justify-center p-6">
    <div class="flex flex-col items-center gap-5 rounded-xl bg-neutral-800 px-10 py-8 text-center">
      <p class="max-w-xs text-base leading-relaxed text-[#6B6B80]">{{ message }}</p>
      <button
        class="rounded-md bg-accent-500 px-5 py-2 text-sm font-medium text-white transition-colors duration-default hover:bg-accent-600 active:bg-accent-600"
        @click="navigate"
      >
        {{ buttonLabel }}
      </button>
    </div>
  </div>
</template>
