<script setup lang="ts">
import { Field as FormischField, Form as FormischForm, type SubmitHandler, useForm } from "@formisch/vue";
import { toast } from "vue-sonner";
import { profileFormSchema } from "#layers/users/app/utils/profileForm";

const props = defineProps<{
  profile: UpdateProfileInput;
}>();
const emit = defineEmits<{
  success: [];
}>();
const updateProfile = useProfileUpdate();
const isWriting = ref(false);
const form = useForm({
  schema: profileFormSchema,
  initialInput: { ...props.profile, bio: props.profile.bio ?? "" },
  validate: "blur",
});

const handleSubmit: SubmitHandler<typeof profileFormSchema> = async (input) => {
  if (isWriting.value) return;

  isWriting.value = true;
  try {
    await updateProfile(input);
  }
  catch {
    // The request or session owner reports the failure.
    return;
  }
  finally {
    isWriting.value = false;
  }

  toast.success("Profile Updated");
  emit("success");
};
</script>

<template>
  <FormischForm
    id="update-profile"
    :of="form"
    @submit="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <FormischField
        v-slot="field"
        :of="form"
        :path="['firstName']"
      >
        <FormischTextField
          id="first-name"
          v-model="field.input"
          label="First Name"
          :field="field"
          :disabled="isWriting"
          :submitted="form.isSubmitted"
        />
      </FormischField>
      <FormischField
        v-slot="field"
        :of="form"
        :path="['lastName']"
      >
        <FormischTextField
          id="last-name"
          v-model="field.input"
          label="Last Name"
          :field="field"
          :disabled="isWriting"
          :submitted="form.isSubmitted"
        />
      </FormischField>
      <FormischField
        v-slot="field"
        :of="form"
        :path="['email']"
      >
        <FormischTextField
          id="email"
          v-model="field.input"
          label="Email"
          type="email"
          :field="field"
          :disabled="isWriting"
          :submitted="form.isSubmitted"
        />
      </FormischField>
      <FormischField
        v-slot="field"
        :of="form"
        :path="['bio']"
      >
        <FormischTextField
          id="bio"
          v-model="field.input"
          label="Bio"
          :rows="4"
          :field="field"
          :disabled="isWriting"
          :submitted="form.isSubmitted"
        />
      </FormischField>
    </FieldGroup>
  </FormischForm>
</template>
