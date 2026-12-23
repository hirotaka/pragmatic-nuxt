<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import { toast } from "vue-sonner";

interface DiscussionUpdateFormProps {
  body: string;
  discussionId: string;
  disabled?: boolean;
  title: string;
}

const props = defineProps<DiscussionUpdateFormProps>();
const emit = defineEmits<{
  success: [];
}>();
const updateDiscussion = useDiscussionUpdate(() => props.discussionId);

const defaultValues: UpdateDiscussionFormState = {
  title: props.title,
  body: props.body,
};
const form = useForm({
  defaultValues,
  validators: { onChange: updateDiscussionInputSchema },
  onSubmit: async ({ value }) => {
    await updateDiscussion(updateDiscussionInputSchema.parse(value));
    toast.success("Discussion Updated");
    emit("success");
  },
});
const isSubmitting = form.useSelector(state => state.isSubmitting);
const hasSubmitAttempt = form.useSelector(state => state.submissionAttempts > 0);
const isDisabled = computed(() => props.disabled || isSubmitting.value);

watch(
  () => [props.discussionId, props.title, props.body] as const,
  ([, title, body]) => form.reset({ title, body }),
);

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
    id="update-discussion"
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
