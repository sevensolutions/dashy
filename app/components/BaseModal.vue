<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true });
defineProps<{ title: string }>();

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape')
    open.value = false;
}
const panel = ref<HTMLElement>();
// `autofocus` doesn't fire for dynamically inserted elements, so focus manually.
watch(open, async (isOpen) => {
  if (!isOpen)
    return;
  await nextTick();
  panel.value?.querySelector<HTMLElement>('[autofocus], input, select, textarea')?.focus();
});

onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 backdrop-blur-sm sm:items-center"
        @mousedown.self="open = false"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
          class="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900 dark:ring-1 dark:ring-slate-800"
        >
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {{ title }}
            </h3>
            <IconButton
              icon="x"
              label="Close"
              @click="open = false"
            />
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
