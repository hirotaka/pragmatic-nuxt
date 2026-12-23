<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import { toast } from "vue-sonner";

const props = defineProps<{
  profile: UpdateProfileInput;
}>();
const emit = defineEmits<{
  success: [];
}>();
const updateProfile = useProfileUpdate();

const defaultValues: UpdateProfileFormState = {
  ...props.profile,
  bio: props.profile.bio ?? "",
};
const form = useForm({
  defaultValues,
  validators: { onChange: updateProfileInputSchema },
  onSubmit: async ({ value }) => {
    await updateProfile(updateProfileInputSchema.parse(value));
    toast.success("Profile Updated");
    emit("success");
  },
});
const isSubmitting = form.useSelector(state => state.isSubmitting);
const hasSubmitAttempt = form.useSelector(state => state.submissionAttempts > 0);

watch(() => props.profile, (profile) => {
  if (!form.state.isSubmitting) {
    form.reset({ ...profile, bio: profile.bio ?? "" });
  }
});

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
    id="update-profile"
    novalidate
    @submit.prevent="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <form.Field
        v-slot="{ field }"
        name="firstName"
      >
        <Field
          :data-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
          :data-disabled="isSubmitting ? 'true' : undefined"
        >
          <FieldLabel for="first-name">
            First Name
          </FieldLabel>
          <Input
            id="first-name"
            :model-value="field.state.value"
            name="firstName"
            :disabled="isSubmitting"
            :aria-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
            :aria-describedby="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'first-name-error' : undefined"
            @blur="validateFormFieldOnBlur(field)"
            @update:model-value="field.handleChange(String($event))"
          />
          <FieldError
            v-if="showFormFieldError(field.state.meta, hasSubmitAttempt)"
            id="first-name-error"
            :errors="field.state.meta.errors"
          />
        </Field>
      </form.Field>

      <form.Field
        v-slot="{ field }"
        name="lastName"
      >
        <Field
          :data-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
          :data-disabled="isSubmitting ? 'true' : undefined"
        >
          <FieldLabel for="last-name">
            Last Name
          </FieldLabel>
          <Input
            id="last-name"
            :model-value="field.state.value"
            name="lastName"
            :disabled="isSubmitting"
            :aria-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
            :aria-describedby="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'last-name-error' : undefined"
            @blur="validateFormFieldOnBlur(field)"
            @update:model-value="field.handleChange(String($event))"
          />
          <FieldError
            v-if="showFormFieldError(field.state.meta, hasSubmitAttempt)"
            id="last-name-error"
            :errors="field.state.meta.errors"
          />
        </Field>
      </form.Field>

      <form.Field
        v-slot="{ field }"
        name="email"
      >
        <Field
          :data-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
          :data-disabled="isSubmitting ? 'true' : undefined"
        >
          <FieldLabel for="email">
            Email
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
        name="bio"
      >
        <Field
          :data-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
          :data-disabled="isSubmitting ? 'true' : undefined"
        >
          <FieldLabel for="bio">
            Bio
          </FieldLabel>
          <Textarea
            id="bio"
            :model-value="field.state.value ?? ''"
            name="bio"
            :rows="4"
            :disabled="isSubmitting"
            :aria-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
            :aria-describedby="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'bio-error' : undefined"
            @blur="validateFormFieldOnBlur(field)"
            @update:model-value="field.handleChange(String($event))"
          />
          <FieldError
            v-if="showFormFieldError(field.state.meta, hasSubmitAttempt)"
            id="bio-error"
            :errors="field.state.meta.errors"
          />
        </Field>
      </form.Field>
    </FieldGroup>
  </form>
</template>
