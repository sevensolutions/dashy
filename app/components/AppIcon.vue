<script setup lang="ts">
const props = defineProps<{ icon?: AppIconRef | null; name: string; size?: 'sm' | 'md' }>();

const failed = ref(false);
watch(() => props.icon?.value, () => (failed.value = false));

const initial = computed(() => props.name.trim().charAt(0).toUpperCase() || '?');
const box = computed(() => (props.size === 'sm' ? 'size-8 text-sm' : 'size-11 text-lg'));
</script>

<template>
  <div
    :class="box"
    class="flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
  >
    <Icon
      v-if="icon?.type === 'lucide' && icon.value"
      :name="`lucide:${icon.value}`"
      class="size-3/5"
    />
    <img
      v-else-if="icon?.type === 'image' && icon.value && !failed"
      :src="`/icons/${icon.value}`"
      :alt="name"
      class="size-4/5 object-contain"
      loading="lazy"
      @error="failed = true"
    >
    <span v-else>{{ initial }}</span>
  </div>
</template>
