<template>
  <button
    :class="[
      'inline-flex items-center justify-center rounded font-medium transition-colors duration-[80ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
      sizeClasses,
      variantClasses,
    ]"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'ghost' | 'danger'
    size?: 'default' | 'large'
    disabled?: boolean
  }>(),
  {
    variant: 'ghost',
    size: 'default',
    disabled: false,
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const sizeClasses = computed(() => {
  if (props.size === 'large') return 'h-10 px-5 text-sm'
  return 'h-8 px-3 text-sm'
})

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'primary':
      return 'bg-accent-500 text-white hover:bg-accent-400'
    case 'danger':
      return 'bg-transparent text-red-500 border border-red-500/40 hover:bg-red-500/10'
    case 'ghost':
    default:
      return 'bg-transparent text-secondary border border-subtle hover:bg-surface-3'
  }
})
</script>
