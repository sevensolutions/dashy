<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true });
const props = defineProps<{ title: string; message: string; confirmLabel?: string; submit: () => Promise<unknown> }>();

const error = ref('');
const busy = ref(false);
watch(open, v => v && (error.value = ''));

async function onSubmit() {
  busy.value = true;
  try {
    await props.submit();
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
    :title="title"
  >
    <form @submit.prevent="onSubmit">
      <p class="mb-5 text-sm text-slate-600 dark:text-slate-400">
        {{ message }}
      </p>
      <FormActions
        :submit-label="confirmLabel ?? 'Delete'"
        danger
        :busy="busy"
        :error="error"
        @cancel="open = false"
      />
    </form>
  </BaseModal>
</template>
