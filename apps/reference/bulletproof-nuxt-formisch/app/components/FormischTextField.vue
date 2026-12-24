<script setup lang="ts">
import type { FieldStore } from "@formisch/vue";
import { markFieldBlurred } from "~/utils/formField";

const props = defineProps<{
  field: Pick<FieldStore, "errors" | "isTouched" | "props">;
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  rows?: number;
  submitted: boolean;
  disabled: boolean;
}>();

const input = defineModel<string | undefined>({ required: true });
const errors = computed(() => props.field.isTouched || props.submitted ? props.field.errors : null);
const errorId = computed(() => `${props.id}-error`);
</script>

<template>
  <Field
    :data-invalid="errors ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
  >
    <FieldLabel :for="id">
      {{ label }}
    </FieldLabel>
    <Textarea
      v-if="rows !== undefined"
      :id="id"
      :ref="field.props.ref"
      v-model="input"
      :name="field.props.name"
      :rows="rows"
      :disabled="disabled"
      :aria-invalid="errors ? 'true' : undefined"
      :aria-describedby="errors ? errorId : undefined"
      @blur="markFieldBlurred(field.props)"
    />
    <Input
      v-else
      :id="id"
      :ref="field.props.ref"
      v-model="input"
      :name="field.props.name"
      :type="type"
      :disabled="disabled"
      :aria-invalid="errors ? 'true' : undefined"
      :aria-describedby="errors ? errorId : undefined"
      @blur="markFieldBlurred(field.props)"
    />
    <FieldError
      v-if="errors"
      :id="errorId"
      :errors="errors"
    />
  </Field>
</template>
