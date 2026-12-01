<script setup lang="ts">
defineProps<{ submitLabel: string; busy?: boolean; danger?: boolean; error?: string }>();
defineEmits<{ cancel: [] }>();
</script>

<template>
  <div>
    <p
      v-if="error"
      class="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm whitespace-pre-line text-red-700 dark:bg-red-950/50 dark:text-red-300"
    >
      {{ error }}
    </p>
    <div class="flex justify-end gap-2">
      <button
        type="button"
        class="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        @click="$emit('cancel')"
      >
        Cancel
      </button>
      <button
        type="submit"
        :disabled="busy"
        class="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        :class="danger ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'"
      >
        {{ busy ? 'Saving…' : submitLabel }}
      </button>
    </div>
  </div>
</template>
