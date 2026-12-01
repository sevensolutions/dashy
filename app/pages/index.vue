<script setup lang="ts">
const {
  groups, appsByGroup, status, error,
  createGroup, updateGroup, deleteGroup,
  createApp, updateApp, deleteApp,
  moveGroup, moveApp,
} = useDashboard();
const { statuses } = useStatus();

const editing = ref(false);
const search = ref('');

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  const result: Record<string, App[]> = {};
  for (const g of groups.value) {
    const apps = appsByGroup.value[g.id] ?? [];
    result[g.id] = q
      ? apps.filter(a => [a.name, a.description, a.url].some(s => s?.toLowerCase().includes(q)))
      : apps;
  }
  return result;
});
const visibleGroups = computed(() =>
  search.value.trim() && !editing.value ? groups.value.filter(g => filtered.value[g.id]?.length) : groups.value,
);

const summary = computed(() => {
  const list = Object.values(statuses.value ?? {});
  return { up: list.filter(s => s.up).length, down: list.filter(s => !s.up).length };
});

// --- modals ---------------------------------------------------------------
const groupModal = reactive({ open: false, group: null as Group | null });
const appModal = reactive({ open: false, app: null as App | null, groupId: '' });
const confirm = reactive({ open: false, title: '', message: '', action: async () => {} });

function openGroup(group: Group | null = null) {
  Object.assign(groupModal, { open: true, group });
}
function saveGroup(name: string) {
  return groupModal.group ? updateGroup(groupModal.group.id, name) : createGroup(name);
}

function openApp(app: App | null, groupId = '') {
  Object.assign(appModal, { open: true, app, groupId });
}
function saveApp(form: AppForm) {
  return appModal.app ? updateApp(appModal.app.id, form) : createApp(form);
}

function askDeleteGroup(group: Group) {
  const n = appsByGroup.value[group.id]?.length ?? 0;
  Object.assign(confirm, {
    open: true,
    title: `Delete “${group.name}”?`,
    message: n ? `This also deletes the ${n} app${n === 1 ? '' : 's'} in this group.` : 'The group is empty.',
    action: () => deleteGroup(group.id),
  });
}
function askDeleteApp(app: App) {
  Object.assign(confirm, {
    open: true,
    title: `Delete “${app.name}”?`,
    message: 'This cannot be undone.',
    action: () => deleteApp(app.id),
  });
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header class="mb-8 flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-2">
          <div class="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Icon
              name="lucide:layout-grid"
              class="size-5"
            />
          </div>
          <h1 class="text-xl font-semibold">
            Dashy
          </h1>
        </div>

        <div class="ml-1 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span class="flex items-center gap-1.5"><span class="size-2 rounded-full bg-emerald-500" />{{ summary.up }} up</span>
          <span class="flex items-center gap-1.5"><span class="size-2 rounded-full bg-red-500" />{{ summary.down }} down</span>
        </div>

        <div class="order-last flex w-full items-center gap-2 sm:order-none sm:ml-auto sm:w-auto">
          <div class="relative flex-1 sm:w-64 sm:flex-none">
            <Icon
              name="lucide:search"
              class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
            />
            <input
              v-model="search"
              type="search"
              placeholder="Search apps…"
              class="input pl-9"
            >
          </div>
        </div>

        <div class="ml-auto flex items-center gap-2 sm:ml-0">
          <ThemeToggle />
          <button
            v-if="editing"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            @click="openGroup()"
          >
            <Icon
              name="lucide:folder-plus"
              class="size-4"
            /> Group
          </button>
          <button
            v-if="editing"
            type="button"
            :disabled="!groups.length"
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
            @click="openApp(null)"
          >
            <Icon
              name="lucide:plus"
              class="size-4"
            /> App
          </button>
          <button
            type="button"
            :aria-pressed="editing"
            class="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium"
            :class="editing
              ? 'bg-indigo-600 text-white hover:bg-indigo-700'
              : 'border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'"
            @click="editing = !editing"
          >
            <Icon
              :name="editing ? 'lucide:check' : 'lucide:pencil'"
              class="size-4"
            />
            {{ editing ? 'Done' : 'Edit' }}
          </button>
        </div>
      </header>

      <p
        v-if="error"
        class="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
      >
        Could not load dashboard: {{ error.message }}
      </p>

      <div
        v-else-if="status !== 'pending' && !groups.length"
        class="py-20 text-center"
      >
        <Icon
          name="lucide:layout-grid"
          class="mx-auto mb-3 size-10 text-slate-300 dark:text-slate-700"
        />
        <p class="mb-4 text-slate-500 dark:text-slate-400">
          No groups yet.
        </p>
        <button
          type="button"
          class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          @click="editing = true; openGroup()"
        >
          Create your first group
        </button>
      </div>

      <div
        v-else
        class="space-y-10"
      >
        <GroupSection
          v-for="(group, i) in visibleGroups"
          :key="group.id"
          :group="group"
          :apps="filtered[group.id] ?? []"
          :statuses="statuses ?? {}"
          :editing="editing"
          :first="i === 0"
          :last="i === visibleGroups.length - 1"
          @rename="openGroup(group)"
          @delete="askDeleteGroup(group)"
          @move="(d) => moveGroup(group.id, d)"
          @add-app="openApp(null, group.id)"
          @edit-app="(a) => openApp(a)"
          @delete-app="askDeleteApp"
          @move-app="(a, d) => moveApp(a, d)"
        />
        <p
          v-if="search && !visibleGroups.length"
          class="py-10 text-center text-slate-500"
        >
          No apps match “{{ search }}”.
        </p>
      </div>
    </div>

    <GroupFormModal
      v-model:open="groupModal.open"
      :group="groupModal.group"
      :submit="saveGroup"
    />
    <AppFormModal
      v-model:open="appModal.open"
      :app="appModal.app"
      :groups="groups"
      :default-group-id="appModal.groupId"
      :submit="saveApp"
    />
    <ConfirmModal
      v-model:open="confirm.open"
      :title="confirm.title"
      :message="confirm.message"
      :submit="confirm.action"
    />
  </div>
</template>
