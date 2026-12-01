<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true });
const props = defineProps<{
  app?: App | null;
  groups: Group[];
  defaultGroupId?: string;
  submit: (form: AppForm) => Promise<unknown>;
}>();

const form = reactive({
  groupId: '',
  name: '',
  url: '',
  description: '',
  iconType: 'lucide' as AppIconType | 'none',
  lucide: '',
  imageId: '',
  imageUrl: '',
  statusCheck: true,
  checkMethod: 'HEAD' as CheckMethod,
});
const error = ref('');
const busy = ref(false);

watch(open, (isOpen) => {
  if (!isOpen)
    return;
  const a = props.app;
  Object.assign(form, {
    groupId: a?.groupId || props.defaultGroupId || props.groups[0]?.id || '',
    name: a?.name ?? '',
    url: a?.url ?? '',
    description: a?.description ?? '',
    iconType: a?.icon?.type ?? (a ? 'none' : 'lucide'),
    lucide: a?.icon?.type === 'lucide' ? a.icon.value : '',
    imageId: a?.icon?.type === 'image' ? a.icon.value : '',
    imageUrl: '',
    statusCheck: a?.statusCheck ?? true,
    checkMethod: a?.checkMethod ?? 'HEAD',
  });
  error.value = '';
  iconError.value = '';
});

const icon = computed<AppIconRef | null>(() => {
  if (form.iconType === 'lucide' && form.lucide.trim())
    return { type: 'lucide', value: form.lucide.trim() };
  if (form.iconType === 'image' && form.imageId)
    return { type: 'image', value: form.imageId };
  return null;
});

const iconTabs: { value: AppIconType | 'none'; label: string }[] = [
  { value: 'lucide', label: 'Lucide' },
  { value: 'image', label: 'Image' },
  { value: 'none', label: 'None' },
];

// --- image icons: uploaded or downloaded by the server, then stored there ---
const iconBusy = ref(false);
const iconError = ref('');
const fileInput = ref<HTMLInputElement>();

async function storeIcon(request: () => Promise<{ id: string }>) {
  iconBusy.value = true;
  iconError.value = '';
  try {
    form.imageId = (await request()).id;
  }
  catch (err) {
    iconError.value = errorMessage(err);
  }
  finally {
    iconBusy.value = false;
  }
}

function uploadIcon(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = ''; // allow picking the same file again
  if (!file)
    return;
  const body = new FormData();
  body.append('file', file);
  return storeIcon(() => $fetch('/api/icons', { method: 'POST', body }));
}

function fetchIcon() {
  const url = form.imageUrl.trim();
  if (!url)
    return;
  return storeIcon(async () => {
    const result = await $fetch<{ id: string }>('/api/icons/fetch', { method: 'POST', body: { url } });
    form.imageUrl = '';
    return result;
  });
}

async function onSubmit() {
  busy.value = true;
  error.value = '';
  try {
    await props.submit({
      groupId: form.groupId,
      name: form.name,
      url: form.url,
      description: form.description,
      icon: icon.value,
      statusCheck: form.statusCheck,
      checkMethod: form.checkMethod,
    });
    open.value = false;
  }
  catch (err) {
    error.value = errorMessage(err);
  }
  finally {
    busy.value = false;
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="app ? 'Edit app' : 'New app'"
  >
    <form
      class="space-y-4"
      @submit.prevent="onSubmit"
    >
      <FormField label="Name">
        <input
          v-model="form.name"
          class="input"
          placeholder="e.g. Jellyfin"
          autofocus
          required
          maxlength="100"
        >
      </FormField>
      <FormField label="URL">
        <input
          v-model="form.url"
          class="input"
          type="url"
          placeholder="http://192.168.1.10:8096"
          required
        >
      </FormField>
      <FormField
        label="Description"
        hint="Optional. Shown under the name; defaults to the URL."
      >
        <input
          v-model="form.description"
          class="input"
          maxlength="300"
        >
      </FormField>
      <FormField label="Group">
        <select
          v-model="form.groupId"
          class="input"
          required
        >
          <option
            v-for="g in groups"
            :key="g.id"
            :value="g.id"
          >
            {{ g.name }}
          </option>
        </select>
      </FormField>

      <div>
        <span class="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Icon</span>
        <div class="flex items-start gap-3">
          <AppIcon
            :icon="icon"
            :name="form.name || '?'"
          />
          <div class="min-w-0 flex-1 space-y-2">
            <div
              class="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
              role="tablist"
            >
              <button
                v-for="t in iconTabs"
                :key="t.value"
                type="button"
                role="tab"
                :aria-selected="form.iconType === t.value"
                class="rounded-md px-3 py-1 text-xs font-medium"
                :class="form.iconType === t.value
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'"
                @click="form.iconType = t.value"
              >
                {{ t.label }}
              </button>
            </div>
            <template v-if="form.iconType === 'lucide'">
              <input
                v-model="form.lucide"
                class="input"
                placeholder="server, film, house, shield …"
              >
              <p class="text-xs text-slate-500 dark:text-slate-400">
                Browse names at
                <a
                  href="https://lucide.dev/icons"
                  target="_blank"
                  rel="noopener"
                  class="underline"
                >lucide.dev/icons</a>
              </p>
            </template>
            <template v-else-if="form.iconType === 'image'">
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  :disabled="iconBusy"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  @click="fileInput?.click()"
                >
                  <Icon
                    name="lucide:upload"
                    class="size-4"
                  />
                  {{ form.imageId ? 'Replace file…' : 'Upload file…' }}
                </button>
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp,image/avif,image/x-icon,image/vnd.microsoft.icon,image/svg+xml,.ico,.svg"
                  class="hidden"
                  @change="uploadIcon"
                >
                <span class="text-xs text-slate-500 dark:text-slate-400">or</span>
              </div>
              <div class="flex gap-2">
                <input
                  v-model="form.imageUrl"
                  class="input"
                  type="url"
                  placeholder="https://…/logo.svg"
                  @keydown.enter.prevent="fetchIcon"
                >
                <button
                  type="button"
                  :disabled="iconBusy || !form.imageUrl.trim()"
                  class="shrink-0 rounded-lg border border-slate-300 px-3 text-sm font-medium hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  @click="fetchIcon"
                >
                  {{ iconBusy ? '…' : 'Fetch' }}
                </button>
              </div>
              <p
                v-if="iconError"
                class="text-xs text-red-600 dark:text-red-400"
              >
                {{ iconError }}
              </p>
              <p
                v-else
                class="text-xs text-slate-500 dark:text-slate-400"
              >
                PNG, JPEG, GIF, WebP, AVIF, ICO or SVG, max 1 MB. URLs are downloaded once and stored on the server.
              </p>
            </template>
          </div>
        </div>
      </div>

      <label class="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
        <input
          v-model="form.statusCheck"
          type="checkbox"
          class="size-4 rounded accent-indigo-600"
        >
        Check whether this app is online
      </label>

      <div
        v-if="form.statusCheck"
        class="flex items-center gap-3 pl-6"
      >
        <span class="text-sm text-slate-700 dark:text-slate-300">Request method</span>
        <div
          class="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
          role="radiogroup"
          aria-label="Status check request method"
        >
          <button
            v-for="m in (['HEAD', 'GET'] as const)"
            :key="m"
            type="button"
            role="radio"
            :aria-checked="form.checkMethod === m"
            class="rounded-md px-3 py-1 font-mono text-xs font-medium"
            :class="form.checkMethod === m
              ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'"
            @click="form.checkMethod = m"
          >
            {{ m }}
          </button>
        </div>
      </div>
      <p
        v-if="form.statusCheck"
        class="-mt-2 pl-6 text-xs text-slate-500 dark:text-slate-400"
      >
        HEAD is lighter. Use GET if the app rejects HEAD requests.
      </p>

      <FormActions
        :submit-label="app ? 'Save' : 'Create'"
        :busy="busy"
        :error="error"
        @cancel="open = false"
      />
    </form>
  </BaseModal>
</template>
