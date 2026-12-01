<script setup lang="ts">
defineProps<{ label: string; hint?: string }>();
</script>

<template>
  <label class="block">
    <span class="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{{ label }}</span>
    <slot />
    <span
      v-if="hint"
      class="mt-1 block text-xs text-slate-500 dark:text-slate-400"
    >{{ hint }}</span>
  </label>
</template>
