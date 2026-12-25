<script setup lang="ts">
import { Field as FormischField, Form as FormischForm, type SubmitHandler, useForm } from "@formisch/vue";
import { loginFormSchema } from "#layers/auth/app/utils/loginForm";

const emit = defineEmits<{
  success: [];
}>();

const login = useLogin();
const isWriting = ref(false);
const form = useForm({
  schema: loginFormSchema,
  initialInput: { email: "", password: "" },
  validate: "blur",
});
const isSubmitting = computed(() => form.isSubmitting || isWriting.value);

const handleSubmit: SubmitHandler<typeof loginFormSchema> = async (input) => {
  if (isWriting.value) return;

  isWriting.value = true;
  try {
    await login(input);
    emit("success");
  }
  catch {
    // The request or session owner reports the failure.
  }
  finally {
    isWriting.value = false;
  }
};
</script>

<template>
  <FormischForm
    :of="form"
    class="flex flex-col gap-6"
    @submit="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <FormischField
        v-slot="field"
        :of="form"
        :path="['email']"
      >
        <FormischTextField
          id="email"
          v-model="field.input"
          label="Email Address"
          type="email"
          :field="field"
          :disabled="isWriting"
          :submitted="form.isSubmitted"
        />
      </FormischField>
      <FormischField
        v-slot="field"
        :of="form"
        :path="['password']"
      >
        <FormischTextField
          id="password"
          v-model="field.input"
          label="Password"
          type="password"
          :field="field"
          :disabled="isWriting"
          :submitted="form.isSubmitted"
        />
      </FormischField>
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
  </FormischForm>
</template>
