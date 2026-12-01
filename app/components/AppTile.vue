<script setup lang="ts">
defineProps<{ app: App; status?: AppStatus; editing: boolean; first: boolean; last: boolean }>();
defineEmits<{ edit: []; delete: []; move: [delta: number] }>();
</script>

<template>
  <div
    class="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
  >
    <a
      :href="app.url"
      target="_blank"
      rel="noopener noreferrer"
      class="flex min-w-0 items-center gap-3 after:absolute after:inset-0 after:content-['']"
    >
      <AppIcon
        :icon="app.icon"
        :name="app.name"
      />
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <span class="truncate font-medium text-slate-900 dark:text-slate-100">{{ app.name }}</span>
          <StatusDot
            :status="status"
            :enabled="app.statusCheck"
          />
        </div>
        <p class="truncate text-sm text-slate-500 dark:text-slate-400">
          {{ app.description || app.url.replace(/^https?:\/\//, '') }}
        </p>
      </div>
    </a>
    <div
      v-if="editing"
      class="relative z-10 -mx-3 -mb-3 mt-3 flex items-center justify-end gap-0.5 border-t border-slate-100 px-2 py-1 dark:border-slate-800"
    >
      <IconButton
        icon="chevron-left"
        label="Move earlier"
        :disabled="first"
        @click="$emit('move', -1)"
      />
      <IconButton
        icon="chevron-right"
        label="Move later"
        :disabled="last"
        @click="$emit('move', 1)"
      />
      <IconButton
        icon="pencil"
        label="Edit app"
        @click="$emit('edit')"
      />
      <IconButton
        icon="trash-2"
        label="Delete app"
        danger
        @click="$emit('delete')"
      />
    </div>
  </div>
</template>
