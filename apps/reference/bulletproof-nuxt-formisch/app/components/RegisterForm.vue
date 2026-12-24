<script setup lang="ts">
import { Field as FormischField, Form as FormischForm, reset, type SubmitHandler, useField, useForm } from "@formisch/vue";
import type { Team } from "#layers/teams/shared/types/team";
import type { RegisterInput } from "~~/shared/utils/registration";
import { markFieldBlurred } from "~/utils/formField";
import { registerFormSchema } from "~/utils/registerForm";

interface RegisterFormProps {
  teams?: Team[];
}

const props = defineProps<RegisterFormProps>();
const emit = defineEmits<{
  success: [];
}>();

const register = useRegister();
const isWriting = ref(false);
const form = useForm({
  schema: registerFormSchema,
  initialInput: {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    chooseTeam: false,
    teamId: "",
    teamName: "",
  },
  validate: "blur",
});
const teamMode = useField(form, { path: ["chooseTeam"] });
const isSubmitting = computed(() => form.isSubmitting || isWriting.value);

function setTeamMode(value: boolean | "indeterminate") {
  const chooseTeam = value === true;
  if (chooseTeam === teamMode.input) return;

  teamMode.input = chooseTeam;
  reset(form, { path: ["teamId"] });
  reset(form, { path: ["teamName"] });
}

const handleSubmit: SubmitHandler<typeof registerFormSchema> = async ({ chooseTeam, teamId, teamName, ...account }) => {
  if (isWriting.value) return;

  const input: RegisterInput = chooseTeam
    ? { ...account, teamId, teamName: null }
    : { ...account, teamId: null, teamName };

  isWriting.value = true;
  try {
    await register(input);
    emit("success");
  }
  catch {
    // The request or session owner reports the failure.
  }
  finally {
    isWriting.value = false;
  }
};

const teamOptions = computed(
  () =>
    props.teams?.map(team => ({
      label: team.name,
      value: team.id,
    })) ?? [],
);
</script>

<template>
  <FormischForm
    :of="form"
    class="flex flex-col gap-3"
    @submit="handleSubmit"
  >
    <FieldGroup class="gap-3">
      <FieldGroup class="gap-3 sm:grid sm:grid-cols-2">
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
      </FieldGroup>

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

      <Field
        orientation="horizontal"
        :data-disabled="isWriting ? 'true' : undefined"
      >
        <Checkbox
          id="choose-team"
          :model-value="teamMode.input"
          aria-label="Join existing team"
          :disabled="isWriting"
          @update:model-value="setTeamMode"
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

      <FormischField
        v-if="teamMode.input"
        v-slot="field"
        :of="form"
        :path="['teamId']"
      >
        <Field
          :data-invalid="(field.isTouched || form.isSubmitted) && field.errors ? 'true' : undefined"
          :data-disabled="isWriting ? 'true' : undefined"
        >
          <FieldLabel for="team-id">
            Team
          </FieldLabel>
          <NativeSelect
            id="team-id"
            :ref="field.props.ref"
            v-model="field.input"
            :name="field.props.name"
            :disabled="isWriting"
            :aria-invalid="(field.isTouched || form.isSubmitted) && field.errors ? 'true' : undefined"
            :aria-describedby="(field.isTouched || form.isSubmitted) && field.errors ? 'team-id-error' : undefined"
            @blur="markFieldBlurred(field.props)"
          >
            <NativeSelectOption
              value=""
              disabled
            >
              Select team
            </NativeSelectOption>
            <NativeSelectOption
              v-for="team in teamOptions"
              :key="team.value"
              :value="team.value"
            >
              {{ team.label }}
            </NativeSelectOption>
          </NativeSelect>
          <FieldError
            v-if="(field.isTouched || form.isSubmitted) && field.errors"
            id="team-id-error"
            :errors="field.errors"
          />
        </Field>
      </FormischField>

      <FormischField
        v-else
        v-slot="field"
        :of="form"
        :path="['teamName']"
      >
        <FormischTextField
          id="team-name"
          v-model="field.input"
          label="Team Name"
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
      Register
    </Button>
  </FormischForm>
</template>
