<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import { toast } from "vue-sonner";

interface CommentCreateFormProps {
  disabled?: boolean;
  discussionId: string;
}

const props = defineProps<CommentCreateFormProps>();
const emit = defineEmits<{
  success: [];
}>();
const createComment = useCommentCreate();

const defaultValues: CreateCommentFormState = {
  body: "",
};
const form = useForm({
  defaultValues,
  validators: { onChange: createCommentInputSchema },
  onSubmit: async ({ value }) => {
    await createComment(props.discussionId, createCommentInputSchema.parse(value));
    toast.success("Comment Created");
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
    id="create-comment"
    novalidate
    @submit.prevent="handleSubmit"
  >
    <FieldGroup>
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
        />
      </form.Field>
    </FieldGroup>
  </form>
</template>
