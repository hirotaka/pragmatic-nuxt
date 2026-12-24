<script setup lang="ts">
import { useForm } from "@formwerk/core";
import type { Team } from "#layers/teams/shared/types/team";

const props = defineProps<{ teams?: Team[] }>();
const emit = defineEmits<{ success: [] }>();

const chooseTeam = ref(false);
const teamSelect = useTemplateRef("teamSelect");
const teamName = useTemplateRef("teamName");
const register = useRegister();
const form = useForm({
  schema: registerInputSchema,
  disableHtmlValidation: true,
  scrollToInvalidFieldOnSubmit: false,
  initialValues: {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    teamId: null,
    teamName: "",
  },
});

watch(chooseTeam, (join) => {
  // Keep both paths registered; switching modes clears their values and interaction state.
  form.setValue("teamId", join ? "" : null);
  form.setValue("teamName", join ? null : "");
  form.setErrors("teamId", []);
  form.setErrors("teamName", []);
  teamSelect.value?.clearInteraction();
  teamName.value?.clearInteraction();
}, { flush: "sync" });

const { handleSubmit, isSubmitting } = useFormSubmission(form.handleSubmit(async (data) => {
  try {
    await register(data.toObject());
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
    class="flex flex-col gap-3"
    @submit="handleSubmit"
  >
    <FieldGroup class="gap-3">
      <FieldGroup class="gap-3 sm:grid sm:grid-cols-2">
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
      </FieldGroup>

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

      <Field
        orientation="horizontal"
        :data-disabled="isSubmitting ? 'true' : undefined"
      >
        <Checkbox
          id="choose-team"
          v-model="chooseTeam"
          aria-label="Join existing team"
          :disabled="isSubmitting"
        />
        <FieldContent>
          <FieldLabel for="choose-team">
            Join an existing team
          </FieldLabel>
          <FieldDescription>
            Leave this off to create a new team for your workspace.
          </FieldDescription>
        </FieldContent>
      </Field>

      <RegisterTeamSelectField
        v-show="chooseTeam"
        ref="teamSelect"
        :teams="props.teams"
        :locked="isSubmitting"
      />
      <FormTextField
        v-show="!chooseTeam"
        ref="teamName"
        name="teamName"
        label="Team Name"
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
      Register
    </Button>
  </form>
</template>
