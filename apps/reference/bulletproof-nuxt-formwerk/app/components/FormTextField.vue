<script setup lang="ts">
import { useFormContext, useTextField } from "@formwerk/core";

const props = defineProps<{
  name: string;
  label: string;
  type?: "text" | "email" | "password";
  multiline?: boolean;
  rows?: number;
  locked: boolean;
}>();

const form = useFormContext();
const {
  controlId,
  inputProps,
  labelProps,
  errors,
  isTouched,
  isValidated,
  setBlurred,
  setTouched,
  setIsValidated,
} = useTextField({
  name: () => props.name,
  label: () => props.label,
  type: () => props.type,
});

const showError = computed(() => isTouched.value && isValidated.value && errors.value.length > 0);
const errorId = `${controlId}-error`;
let isComposing = false;

function updateFromInput(event: Event) {
  inputProps.value.onInput?.(event);
  if (isValidated.value) void form.validate();
}

function finishComposition(event: Event) {
  if (!isComposing) return;
  isComposing = false;
  updateFromInput(event);
}

const nativeProps = computed(() => ({
  ...inputProps.value,
  "disabled": props.locked,
  "rows": props.rows,
  "aria-invalid": showError.value ? true : undefined,
  "aria-errormessage": showError.value ? errorId : undefined,
  "aria-describedby": showError.value ? errorId : undefined,
  onInput(event: Event) {
    if (!isComposing) updateFromInput(event);
  },
  onCompositionstart() {
    isComposing = true;
  },
  "onCompositionend": finishComposition,
  // Like Vue's v-model, handle browsers that end composition with change.
  "onChange": finishComposition,
}));

function clearInteraction() {
  setTouched(false);
  setBlurred(false);
  setIsValidated(false);
}

defineExpose({ clearInteraction });
</script>

<template>
  <Field
    :data-invalid="showError ? 'true' : undefined"
    :data-disabled="locked ? 'true' : undefined"
  >
    <FieldLabel
      :id="labelProps.id"
      :for="controlId"
    >
      {{ label }}
    </FieldLabel>
    <Textarea
      v-if="multiline"
      :native-props="nativeProps"
    />
    <Input
      v-else
      :native-props="nativeProps"
    />
    <FieldError
      v-if="showError"
      :id="errorId"
      :errors="errors"
    />
  </Field>
</template>
