<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import { toast } from "vue-sonner";

const props = defineProps<{ disabled?: boolean }>();
const emit = defineEmits<{
  success: [];
}>();
const createDiscussion = useDiscussionCreate();

const defaultValues: CreateDiscussionFormState = {
  title: "",
  body: "",
};
const form = useForm({
  defaultValues,
  validators: { onChange: createDiscussionInputSchema },
  onSubmit: async ({ value }) => {
    await createDiscussion(createDiscussionInputSchema.parse(value));
    toast.success("Discussion Created");
    emit("success");
  },
});
const isSubmitting = form.useSelector(state => state.isSubmitting);
const hasSubmitAttempt = form.useSelector(state => state.submissionAttempts > 0);
const isDisabled = computed(() => props.disabled || isSubmitting.value);

async function handleSubmit() {
  if (props.disabled || form.state.isSubmitting) return;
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
    id="create-discussion"
    novalidate
    @submit.prevent="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <form.Field
        v-slot="{ field }"
        name="title"
      >
        <FormTextField
          :field="field"
          label="Title"
          :disabled="isDisabled"
          :has-submit-attempt="hasSubmitAttempt"
        />
      </form.Field>
      <form.Field
        v-slot="{ field }"
        name="body"
      >
        <FormTextField
          :field="field"
          label="Body"
          :disabled="isDisabled"
          :has-submit-attempt="hasSubmitAttempt"
          multiline
          :rows="5"
        />
      </form.Field>
    </FieldGroup>
  </form>
</template>
