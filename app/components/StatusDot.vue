<script setup lang="ts">
const props = defineProps<{ status?: AppStatus; enabled: boolean }>();

const color = computed(() => {
  if (!props.enabled || !props.status)
    return 'bg-slate-300 dark:bg-slate-600';
  return props.status.up ? 'bg-emerald-500' : 'bg-red-500';
});

const title = computed(() => {
  const s = props.status;
  if (!props.enabled)
    return 'Status check disabled';
  if (!s)
    return 'Not checked yet';
  const when = new Date(s.checkedAt).toLocaleTimeString();
  if (s.up)
    return `Up · HTTP ${s.code} · ${s.ms} ms · ${when}`;
  return `Down · ${s.code ? `HTTP ${s.code}` : s.error} · ${when}`;
});
</script>

<template>
  <!-- z-10 lifts the dot above the tile's full-size link overlay so it can be hovered. -->
  <span
    class="group/dot relative z-10 -m-1.5 flex p-1.5"
    :aria-label="title"
    role="img"
  >
    <span class="relative flex size-2.5">
      <span
        v-if="enabled && status?.up"
        class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-40"
      />
      <span
        class="relative inline-flex size-2.5 rounded-full"
        :class="color"
      />
    </span>
    <span
      aria-hidden="true"
      class="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 -translate-x-1/2 rounded-md bg-slate-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover/dot:opacity-100 dark:bg-slate-700"
    >
      {{ title }}
    </span>
  </span>
</template>
