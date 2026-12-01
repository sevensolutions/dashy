<script setup lang="ts">
defineProps<{ icon: string; label: string; danger?: boolean; disabled?: boolean }>();
</script>

<template>
  <button
    type="button"
    :title="label"
    :aria-label="label"
    :disabled="disabled"
    class="inline-flex size-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
    :class="danger && 'hover:bg-red-100! hover:text-red-600! dark:hover:bg-red-950! dark:hover:text-red-400!'"
  >
    <Icon
      :name="`lucide:${icon}`"
      class="size-4"
    />
  </button>
</template>
