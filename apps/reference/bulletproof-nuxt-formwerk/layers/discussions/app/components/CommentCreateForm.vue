<script setup lang="ts">
import { useForm } from "@formwerk/core";
import { toast } from "vue-sonner";

const props = defineProps<{
  disabled?: boolean;
  discussionId: string;
  afterSave: () => Promise<void>;
}>();
const createComment = useCommentCreate();
const form = useForm({
  id: "create-comment",
  schema: createCommentInputSchema,
  disableHtmlValidation: true,
  scrollToInvalidFieldOnSubmit: false,
  initialValues: { body: "" },
});

const { handleSubmit, isSubmitting } = useFormSubmission(form.handleSubmit(async (data) => {
  try {
    await createComment(props.discussionId, data.toObject());
  }
  catch {
    return;
  }

  toast.success("Comment Created");
  await props.afterSave();
}));
</script>

<template>
  <form
    :id="form.formProps.id"
    novalidate
    @submit.prevent="!props.disabled && handleSubmit($event)"
  >
    <FieldGroup>
      <FormTextField
        name="body"
        label="Body"
        multiline
        :locked="props.disabled || isSubmitting"
      />
    </FieldGroup>
  </form>
</template>
