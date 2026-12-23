<script setup lang="ts">
import { Input, Textarea } from "#components";

const props = defineProps<{
  field: {
    name: string;
    state: {
      value: string | undefined;
      meta: Parameters<typeof showFormFieldError>[0] & {
        errors: Array<string | { message: string } | undefined>;
      };
    };
    handleChange: (value: string) => void;
    handleBlur: () => void;
    validate: (cause: "change") => unknown;
  };
  label: string;
  disabled: boolean;
  hasSubmitAttempt: boolean;
  multiline?: boolean;
  rows?: number;
}>();

const id = useId();
const invalid = computed(() => showFormFieldError(props.field.state.meta, props.hasSubmitAttempt));
</script>

<template>
  <Field
    :data-invalid="invalid ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
  >
    <FieldLabel :for="id">
      {{ label }}
    </FieldLabel>
    <component
      :is="multiline ? Textarea : Input"
      :id="id"
      :name="field.name"
      :model-value="field.state.value ?? ''"
      :type="multiline ? undefined : 'text'"
      :rows="multiline ? rows : undefined"
      :disabled="disabled"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="invalid ? `${id}-error` : undefined"
      @blur="validateFormFieldOnBlur(field)"
      @update:model-value="field.handleChange(String($event))"
    />
    <FieldError
      v-if="invalid"
      :id="`${id}-error`"
      :errors="field.state.meta.errors"
    />
  </Field>
</template>
