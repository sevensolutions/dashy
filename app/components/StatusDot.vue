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
  <span
    class="relative flex size-2.5"
    :title="title"
    :aria-label="title"
    role="img"
  >
    <span
      v-if="enabled && status?.up"
      class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-40"
    />
    <span
      class="relative inline-flex size-2.5 rounded-full"
      :class="color"
    />
  </span>
</template>
