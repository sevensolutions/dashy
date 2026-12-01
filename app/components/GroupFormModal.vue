<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true });
const props = defineProps<{
  group?: Group | null;
  submit: (name: string) => Promise<unknown>;
}>();

const name = ref('');
const error = ref('');
const busy = ref(false);

watch(open, (isOpen) => {
  if (!isOpen)
    return;
  name.value = props.group?.name ?? '';
  error.value = '';
});

async function onSubmit() {
  busy.value = true;
  error.value = '';
  try {
    await props.submit(name.value);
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
    :title="group ? 'Rename group' : 'New group'"
  >
    <form
      class="space-y-4"
      @submit.prevent="onSubmit"
    >
      <FormField label="Name">
        <input
          v-model="name"
          class="input"
          placeholder="e.g. Media"
          autofocus
          required
          maxlength="100"
        >
      </FormField>
      <FormActions
        :submit-label="group ? 'Save' : 'Create'"
        :busy="busy"
        :error="error"
        @cancel="open = false"
      />
    </form>
  </BaseModal>
</template>
