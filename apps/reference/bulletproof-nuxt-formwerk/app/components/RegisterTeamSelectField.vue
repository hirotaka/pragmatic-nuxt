<script setup lang="ts">
import { useFormContext, useFormField } from "@formwerk/core";
import type { Team } from "#layers/teams/shared/types/team";

const props = defineProps<{
  teams?: Team[];
  locked: boolean;
}>();

const form = useFormContext();
const { state } = useFormField<string | null>({ path: "teamId", label: "Team" });
const { fieldValue, isTouched, isValidated, errors, setValue, setTouched, setIsValidated } = state;
const showError = computed(() => isTouched.value && isValidated.value && errors.value.length > 0);
const selectId = useId();
const errorId = `${selectId}-error`;

function touch() {
  setTouched(true);
  setIsValidated(true);
  void form.validate();
}

const selected = computed({
  get: () => fieldValue.value ?? "",
  set: (value: string) => {
    setValue(value);
    touch();
  },
});

function clearInteraction() {
  setTouched(false);
  setIsValidated(false);
}

defineExpose({ clearInteraction });
</script>

<template>
  <Field
    :data-invalid="showError ? 'true' : undefined"
    :data-disabled="locked ? 'true' : undefined"
  >
    <FieldLabel :for="selectId">
      Team
    </FieldLabel>
    <NativeSelect
      :id="selectId"
      v-model="selected"
      name="teamId"
      :disabled="locked"
      :aria-invalid="showError ? 'true' : undefined"
      :aria-describedby="showError ? errorId : undefined"
      @blur="touch"
    >
      <NativeSelectOption
        value=""
        disabled
      >
        Select team
      </NativeSelectOption>
      <NativeSelectOption
        v-for="team in props.teams"
        :key="team.id"
        :value="team.id"
      >
        {{ team.name }}
      </NativeSelectOption>
    </NativeSelect>
    <FieldError
      v-if="showError"
      :id="errorId"
      :errors="errors"
    />
  </Field>
</template>
