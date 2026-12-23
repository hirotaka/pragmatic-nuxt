<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";

const emit = defineEmits<{
  success: [];
}>();

const login = useLogin();

const defaultValues: LoginFormState = {
  email: "",
  password: "",
};
const form = useForm({
  defaultValues,
  validators: { onChange: loginInputSchema },
  onSubmit: async ({ value }) => {
    await login(loginInputSchema.parse(value));
    emit("success");
  },
});
const isSubmitting = form.useSelector(state => state.isSubmitting);
const hasSubmitAttempt = form.useSelector(state => state.submissionAttempts > 0);

async function handleSubmit() {
  if (form.state.isSubmitting) return;
  try {
    await form.handleSubmit();
  }
  catch {
    // The request or session owner reports the failure.
  }
}
</script>

<template>
  <form
    novalidate
    class="flex flex-col gap-6"
    @submit.prevent="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <form.Field
        v-slot="{ field }"
        name="email"
      >
        <Field
          :data-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
          :data-disabled="isSubmitting ? 'true' : undefined"
        >
          <FieldLabel for="email">
            Email Address
          </FieldLabel>
          <Input
            id="email"
            :model-value="field.state.value"
            name="email"
            type="email"
            :disabled="isSubmitting"
            :aria-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
            :aria-describedby="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'email-error' : undefined"
            @blur="validateFormFieldOnBlur(field)"
            @update:model-value="field.handleChange(String($event))"
          />
          <FieldError
            v-if="showFormFieldError(field.state.meta, hasSubmitAttempt)"
            id="email-error"
            :errors="field.state.meta.errors"
          />
        </Field>
      </form.Field>

      <form.Field
        v-slot="{ field }"
        name="password"
      >
        <Field
          :data-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
          :data-disabled="isSubmitting ? 'true' : undefined"
        >
          <FieldLabel for="password">
            Password
          </FieldLabel>
          <Input
            id="password"
            :model-value="field.state.value"
            name="password"
            type="password"
            :disabled="isSubmitting"
            :aria-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
            :aria-describedby="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'password-error' : undefined"
            @blur="validateFormFieldOnBlur(field)"
            @update:model-value="field.handleChange(String($event))"
          />
          <FieldError
            v-if="showFormFieldError(field.state.meta, hasSubmitAttempt)"
            id="password-error"
            :errors="field.state.meta.errors"
          />
        </Field>
      </form.Field>
    </FieldGroup>

    <Button
      :disabled="isSubmitting"
      :aria-busy="isSubmitting"
      type="submit"
      class="w-full"
    >
      <Spinner
        v-if="isSubmitting"
        data-icon="inline-start"
        aria-hidden="true"
      />
      Log in
    </Button>
  </form>
</template>
