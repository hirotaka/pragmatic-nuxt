<script setup lang="ts">
import { useForm } from "@formwerk/core";
import { toast } from "vue-sonner";

const props = defineProps<{
  body: string;
  discussionId: string;
  title: string;
  afterSave: () => Promise<void>;
}>();
const updateDiscussion = useDiscussionUpdate(() => props.discussionId);
const form = useForm({
  id: "update-discussion",
  schema: updateDiscussionInputSchema,
  disableHtmlValidation: true,
  scrollToInvalidFieldOnSubmit: false,
  initialValues: { title: props.title, body: props.body },
});

watch(
  () => [props.title, props.body] as const,
  ([title, body]) => form.setValues({ title, body }),
);

const { handleSubmit, isSubmitting } = useFormSubmission(form.handleSubmit(async (data) => {
  try {
    await updateDiscussion(data.toObject());
  }
  catch {
    return;
  }

  toast.success("Discussion Updated");
  await props.afterSave();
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
        name="title"
        label="Title"
        type="text"
        :locked="isSubmitting"
      />
      <FormTextField
        name="body"
        label="Body"
        multiline
        :rows="5"
        :locked="isSubmitting"
      />
    </FieldGroup>
  </form>
</template>
