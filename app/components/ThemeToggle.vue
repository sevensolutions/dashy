<script setup lang="ts">
const colorMode = useColorMode();

const modes = [
  { value: 'system', label: 'System theme', icon: 'lucide:monitor' },
  { value: 'light', label: 'Light theme', icon: 'lucide:sun' },
  { value: 'dark', label: 'Dark theme', icon: 'lucide:moon' },
] as const;

const current = computed(() => modes.find(m => m.value === colorMode.preference) ?? modes[0]);
const next = computed(() => modes[(modes.indexOf(current.value) + 1) % modes.length]!);

function cycle() {
  colorMode.preference = next.value.value;
}
</script>

<template>
  <!-- The stored preference is only known in the browser, so skip SSR to avoid a mismatch. -->
  <ClientOnly>
    <button
      type="button"
      :title="`${current.label} (click for ${next.label.toLowerCase()})`"
      :aria-label="`${current.label}. Switch to ${next.label.toLowerCase()}`"
      class="inline-flex size-9 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
      @click="cycle"
    >
      <Icon
        :name="current.icon"
        class="size-4"
      />
    </button>
    <template #fallback>
      <span class="inline-block size-9" />
    </template>
  </ClientOnly>
</template>
