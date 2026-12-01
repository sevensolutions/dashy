<script setup lang="ts">
defineProps<{
  group: Group;
  apps: App[];
  statuses: StatusMap;
  editing: boolean;
  first: boolean;
  last: boolean;
}>();
defineEmits<{
  rename: [];
  delete: [];
  move: [delta: number];
  addApp: [];
  editApp: [app: App];
  deleteApp: [app: App];
  moveApp: [app: App, delta: number];
}>();
</script>

<template>
  <section>
    <header class="mb-3 flex items-center gap-2">
      <h2 class="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {{ group.name }}
      </h2>
      <span class="text-xs text-slate-400 dark:text-slate-500">{{ apps.length }}</span>
      <div
        v-if="editing"
        class="ml-auto flex items-center"
      >
        <IconButton
          icon="plus"
          label="Add app to this group"
          @click="$emit('addApp')"
        />
        <IconButton
          icon="chevron-up"
          label="Move group up"
          :disabled="first"
          @click="$emit('move', -1)"
        />
        <IconButton
          icon="chevron-down"
          label="Move group down"
          :disabled="last"
          @click="$emit('move', 1)"
        />
        <IconButton
          icon="pencil"
          label="Rename group"
          @click="$emit('rename')"
        />
        <IconButton
          icon="trash-2"
          label="Delete group"
          danger
          @click="$emit('delete')"
        />
      </div>
    </header>

    <div
      v-if="apps.length"
      class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      <AppTile
        v-for="(app, i) in apps"
        :key="app.id"
        :app="app"
        :status="statuses[app.id]"
        :editing="editing"
        :first="i === 0"
        :last="i === apps.length - 1"
        @edit="$emit('editApp', app)"
        @delete="$emit('deleteApp', app)"
        @move="(d) => $emit('moveApp', app, d)"
      />
    </div>
    <button
      v-else-if="editing"
      type="button"
      class="w-full rounded-xl border-2 border-dashed border-slate-300 p-4 text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:text-slate-300"
      @click="$emit('addApp')"
    >
      + Add the first app to this group
    </button>
    <p
      v-else
      class="text-sm text-slate-400 dark:text-slate-500"
    >
      No apps yet.
    </p>
  </section>
</template>
