<script setup lang="ts">
import { useForm } from "@formwerk/core";

const emit = defineEmits<{ success: [] }>();
const login = useLogin();
const form = useForm({
  schema: loginInputSchema,
  disableHtmlValidation: true,
  scrollToInvalidFieldOnSubmit: false,
  initialValues: { email: "", password: "" },
});

const { handleSubmit, isSubmitting } = useFormSubmission(form.handleSubmit(async (data) => {
  try {
    await login(data.toObject());
  }
  catch {
    // The request or session owner reports the failure.
    return;
  }
  emit("success");
}));
</script>

<template>
  <form
    :id="form.formProps.id"
    novalidate
    class="flex flex-col gap-6"
    @submit="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <FormTextField
        name="email"
        label="Email Address"
        type="email"
        :locked="isSubmitting"
      />
      <FormTextField
        name="password"
        label="Password"
        type="password"
        :locked="isSubmitting"
      />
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
