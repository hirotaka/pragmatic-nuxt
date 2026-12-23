<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import type { Team } from "#layers/teams/shared/types/team";

interface RegisterFormProps {
  teams?: Team[];
}

const props = defineProps<RegisterFormProps>();
const emit = defineEmits<{
  success: [];
}>();

const chooseTeam = ref(false);
const register = useRegister();

type RegistrationDraft = Omit<RegisterFormState, "teamId" | "teamName"> & {
  teamId?: string | null;
  teamName?: string | null;
};

const defaultValues: RegistrationDraft = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  teamName: "",
};
const form = useForm({
  defaultValues,
  validators: { onChange: registerInputSchema },
  onSubmit: async ({ value }) => {
    await register(registerInputSchema.parse(value));
    emit("success");
  },
});
const isSubmitting = form.useSelector(state => state.isSubmitting);
const hasSubmitAttempt = form.useSelector(state => state.submissionAttempts > 0);

watch(chooseTeam, (joining) => {
  form.resetField("teamId");
  form.resetField("teamName");
  const options = { dontUpdateMeta: true, dontValidate: true };
  form.setFieldValue("teamId", joining ? "" : undefined, options);
  form.setFieldValue("teamName", joining ? undefined : "", options);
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

const teamOptions = computed(
  () =>
    props.teams?.map(team => ({
      label: team.name,
      value: team.id,
    })) ?? [],
);
</script>

<template>
  <form
    novalidate
    class="flex flex-col gap-3"
    @submit.prevent="handleSubmit"
  >
    <FieldGroup class="gap-3">
      <FieldGroup class="gap-3 sm:grid sm:grid-cols-2">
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
      </FieldGroup>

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

      <form.Field
        v-if="chooseTeam"
        v-slot="{ field }"
        name="teamId"
      >
        <Field
          :data-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
          :data-disabled="isSubmitting ? 'true' : undefined"
        >
          <FieldLabel for="team-id">
            Team
          </FieldLabel>
          <NativeSelect
            id="team-id"
            :model-value="field.state.value ?? ''"
            name="teamId"
            :disabled="isSubmitting"
            :aria-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
            :aria-describedby="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'team-id-error' : undefined"
            @blur="validateFormFieldOnBlur(field)"
            @update:model-value="field.handleChange(typeof $event === 'string' ? $event : '')"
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
            v-if="showFormFieldError(field.state.meta, hasSubmitAttempt)"
            id="team-id-error"
            :errors="field.state.meta.errors"
          />
        </Field>
      </form.Field>

      <form.Field
        v-else
        v-slot="{ field }"
        name="teamName"
      >
        <Field
          :data-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
          :data-disabled="isSubmitting ? 'true' : undefined"
        >
          <FieldLabel for="team-name">
            Team Name
          </FieldLabel>
          <Input
            id="team-name"
            :model-value="field.state.value ?? ''"
            name="teamName"
            :disabled="isSubmitting"
            :aria-invalid="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'true' : undefined"
            :aria-describedby="showFormFieldError(field.state.meta, hasSubmitAttempt) ? 'team-name-error' : undefined"
            @blur="validateFormFieldOnBlur(field)"
            @update:model-value="field.handleChange(String($event))"
          />
          <FieldError
            v-if="showFormFieldError(field.state.meta, hasSubmitAttempt)"
            id="team-name-error"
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
      Register
    </Button>
  </form>
</template>
