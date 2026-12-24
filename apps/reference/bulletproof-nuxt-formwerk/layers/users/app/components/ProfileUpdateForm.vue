<script setup lang="ts">
import { useForm } from "@formwerk/core";
import { toast } from "vue-sonner";

const props = defineProps<{ profile: UpdateProfileInput }>();
const emit = defineEmits<{ success: [] }>();
const updateProfile = useProfileUpdate();
const form = useForm({
  id: "update-profile",
  schema: updateProfileInputSchema,
  disableHtmlValidation: true,
  scrollToInvalidFieldOnSubmit: false,
  initialValues: { ...props.profile, bio: props.profile.bio ?? "" },
});

watch(
  () => props.profile,
  profile => form.setValues({ ...profile, bio: profile.bio ?? "" }),
  { deep: true },
);

const { handleSubmit, isSubmitting } = useFormSubmission(form.handleSubmit(async (data) => {
  try {
    await updateProfile(data.toObject());
  }
  catch {
    // The request or session owner reports the failure.
    return;
  }

  toast.success("Profile Updated");
  emit("success");
}));
</script>

<template>
  <form
    :id="form.formProps.id"
    novalidate
    @submit="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <FormTextField
        name="firstName"
        label="First Name"
        :locked="isSubmitting"
      />
      <FormTextField
        name="lastName"
        label="Last Name"
        :locked="isSubmitting"
      />
      <FormTextField
        name="email"
        label="Email"
        type="email"
        :locked="isSubmitting"
      />
      <FormTextField
        name="bio"
        label="Bio"
        multiline
        :rows="4"
        :locked="isSubmitting"
      />
    </FieldGroup>
  </form>
</template>
